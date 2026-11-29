// Satya Academy Worker — intake foundation + protected admin API (preview-only; not deployed)
export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET?: string;
  ACCESS_TEAM_DOMAIN?: string; // e.g. https://team.cloudflareaccess.com
  ACCESS_AUD?: string;
  ADMIN_EMAILS?: string; // comma-separated verified email allow-list
}
const ALLOWED_ORIGIN = "https://satyaacademy.org";
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
function cors(request: Request, response: Response) {
  const origin = request.headers.get("Origin");
  const headers = new Headers(response.headers);
  if (origin === ALLOWED_ORIGIN || origin === "https://www.satyaacademy.org") {
    headers.set("Access-Control-Allow-Origin", origin); headers.set("Vary", "Origin");
  }
  headers.set("Access-Control-Allow-Methods", "POST, GET, PATCH, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  return new Response(response.body, { status: response.status, headers });
}
function clean(value: unknown, max = 2000): string { return typeof value === "string" ? value.trim().slice(0,max) : ""; }
async function verifyTurnstile(token: string, secret?: string): Promise<boolean> {
  if (!secret || !token) return false;
  const form = new FormData(); form.append("secret", secret); form.append("response", token);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:form});
  if (!result.ok) return false; const data=await result.json() as {success?:boolean}; return data.success===true;
}
function id(){return crypto.randomUUID();}
async function readJSON(request:Request,maxBytes=12000):Promise<Record<string,unknown>>{
 const ct=request.headers.get("Content-Type")||"";if(!ct.toLowerCase().includes("application/json"))throw new Error("JSON_REQUIRED");
 const length=Number(request.headers.get("Content-Length")||0);if(length>maxBytes)throw new Error("BODY_TOO_LARGE");
 const raw=await request.text();if(new TextEncoder().encode(raw).byteLength>maxBytes)throw new Error("BODY_TOO_LARGE");
 const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("INVALID_JSON");return parsed as Record<string,unknown>;
}
async function rateLimit(request:Request,env:Env,route:string,limit=8):Promise<boolean>{
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";const window=Math.floor(Date.now()/900000);const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(route+"|"+ip+"|"+window));const key=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
 // Keep the D1 table bounded by removing windows older than the previous 24 hours.
 await env.DB.prepare("DELETE FROM intake_rate_limits WHERE window_start < ?").bind(window-96).run();
 await env.DB.prepare("INSERT INTO intake_rate_limits(key_hash,window_start,hits) VALUES(?,?,1) ON CONFLICT(key_hash) DO UPDATE SET hits=hits+1").bind(key,window).run();const row=await env.DB.prepare("SELECT hits FROM intake_rate_limits WHERE key_hash=?").bind(key).first<{hits:number}>();return (row?.hits||0)<=limit;
}

function b64url(s:string){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));}
async function verifyAccessJWT(request:Request,env:Env):Promise<string|null>{
  const team=(env.ACCESS_TEAM_DOMAIN||"").replace(/\/$/,""), aud=env.ACCESS_AUD||"", allow=(env.ADMIN_EMAILS||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(!team||!aud||allow.length===0)return null;
  const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token)return null;
  try{
    const parts=token.split("."); if(parts.length!==3)return null;
    const header=JSON.parse(new TextDecoder().decode(b64url(parts[0]))) as {kid?:string;alg?:string};
    const payload=JSON.parse(new TextDecoder().decode(b64url(parts[1]))) as {iss?:string;aud?:string|string[];exp?:number;nbf?:number;email?:string};
    if(header.alg!=="RS256"||!header.kid)return null;
    const now=Math.floor(Date.now()/1000);
    if(payload.iss!==team||!payload.exp||payload.exp<=now||(payload.nbf&&payload.nbf>now))return null;
    const audiences=Array.isArray(payload.aud)?payload.aud:[payload.aud];if(!audiences.includes(aud))return null;
    const jwks=await fetch(team+"/cdn-cgi/access/certs");if(!jwks.ok)return null;
    const keys=await jwks.json() as {keys?:JsonWebKey[]};const jwk=keys.keys?.find(k=>(k as any).kid===header.kid);if(!jwk)return null;
    const pub=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    const sig=b64url(parts[2]),data=new TextEncoder().encode(parts[0]+"."+parts[1]);
    if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",pub,sig,data))return null;
    const email=(payload.email||"").toLowerCase();if(!allow.includes(email))return null;return email;
  }catch{return null;}
}
async function audit(env:Env,actor:string,action:string,type:string,entity:string){
  await env.DB.prepare("INSERT INTO audit_log (id,actor,action,entity_type,entity_id) VALUES(?,?,?,?,?)").bind(id(),actor,action,type,entity).run();
}
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  if(request.method==="OPTIONS")return cors(request,new Response(null,{status:204}));
  const origin=request.headers.get("Origin");
  if(origin&&origin!==ALLOWED_ORIGIN&&origin!=="https://www.satyaacademy.org")return cors(request,json({error:"Origin not allowed."},403));
  const url=new URL(request.url);
  try{
   if(url.pathname==="/api/health"&&request.method==="GET")return cors(request,json({status:"ok",service:"Satya Academy API",stage:"foundation"}));
   if(url.pathname==="/api/trials"&&request.method==="POST"){
    if(!await rateLimit(request,env,"trial",8))return cors(request,json({error:"Too many requests. Please try again later."},429));
    const body=await readJSON(request,12000);
    if(clean(body["bot-field"])||clean(body.honeypot))return cors(request,json({ok:true}));
    const parent=clean(body.parentName,150),email=clean(body.email,254),phone=clean(body.phone,50),student=clean(body.studentName,150),grade=clean(body.gradeLevel,100),subject=clean(body.subject,150);
    if(!parent||!email||!phone||!student||!grade||!subject||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||body.consent!==true)return cors(request,json({error:"Please complete required fields and consent."},400));
    if(!await verifyTurnstile(clean(body.turnstileToken,2000),env.TURNSTILE_SECRET))return cors(request,json({error:"Spam verification failed."},400));
    await env.DB.prepare("INSERT INTO trial_requests (id,parent_name,email,phone,student_name,grade_level,subject,curriculum,preferred_datetime,timezone,goals,notes,consent) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1)").bind(id(),parent,email,phone,student,grade,subject,clean(body.curriculum,150),clean(body.preferredDateTime,200),clean(body.timezone,100),clean(body.goals,2000),clean(body.notes,2000)).run();
    return cors(request,json({ok:true,message:"Trial request received. This is a request, not a confirmed appointment."},201));
   }
   if(url.pathname==="/api/feedback"&&request.method==="POST"){
    if(!await rateLimit(request,env,"feedback",8))return cors(request,json({error:"Too many requests. Please try again later."},429));
    const body=await readJSON(request,10000);if(clean(body["feedback-bot-field"])||clean(body.honeypot))return cors(request,json({ok:true}));
    const name=clean(body.name,150),course=clean(body.course,150),feedback=clean(body.feedback,4000),role=clean(body.role,150),rating=Number(body.rating);
    if(!name||!course||!feedback||!Number.isInteger(rating)||rating<1||rating>5)return cors(request,json({error:"Please complete required fields."},400));
    if(!await verifyTurnstile(clean(body.turnstileToken,2000),env.TURNSTILE_SECRET))return cors(request,json({error:"Spam verification failed."},400));
    await env.DB.prepare("INSERT INTO feedback_submissions (id,name,role,course,rating,feedback,publishing_consent) VALUES(?,?,?,?,?,?,?)").bind(id(),name,role,course,rating,feedback,body.publishingConsent===true?1:0).run();
    return cors(request,json({ok:true,message:"Feedback received for review."},201));
   }
   if(url.pathname.startsWith("/api/admin/")){
    const actor=await verifyAccessJWT(request,env);if(!actor)return cors(request,json({error:"Unauthorized."},401));
    if(request.method==="GET"&&url.pathname==="/api/admin/trials"){
      const limit=Math.min(50,Math.max(1,Number(url.searchParams.get("limit")||25)||25)),status=clean(url.searchParams.get("status"),40);
      const rows=status?await env.DB.prepare("SELECT id,parent_name,email,phone,student_name,grade_level,subject,curriculum,preferred_datetime,timezone,goals,notes,status,created_at,updated_at FROM trial_requests WHERE status=? ORDER BY created_at DESC LIMIT ?").bind(status,limit).all():await env.DB.prepare("SELECT id,parent_name,email,phone,student_name,grade_level,subject,curriculum,preferred_datetime,timezone,goals,notes,status,created_at,updated_at FROM trial_requests ORDER BY created_at DESC LIMIT ?").bind(limit).all();
      return cors(request,json({items:rows.results||[]}));
    }
    if(request.method==="PATCH"&&/^\/api\/admin\/trials\/[^/]+$/.test(url.pathname)){
      const entity=url.pathname.split("/").pop()!,body=await readJSON(request,2000) as {status?:unknown},status=clean(body.status,40);
      if(!["pending","contacted","scheduled","completed","closed"].includes(status))return cors(request,json({error:"Invalid status."},400));
      const result=await env.DB.prepare("UPDATE trial_requests SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,entity).run();
      if(!result.success)return cors(request,json({error:"Update failed."},500));await audit(env,actor,"status_update","trial_request",entity);return cors(request,json({ok:true}));
    }
    if(request.method==="GET"&&url.pathname==="/api/admin/audit"){\n      const limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit")||50)||50));const rows=await env.DB.prepare("SELECT actor,action,entity_type,entity_id,created_at FROM audit_log ORDER BY created_at DESC LIMIT ?").bind(limit).all();return cors(request,json({items:rows.results||[]}));\n    }\n    if(request.method==="GET"&&url.pathname==="/api/admin/feedback"){
      const limit=Math.min(50,Math.max(1,Number(url.searchParams.get("limit")||25)||25)),status=clean(url.searchParams.get("status"),40);
      const rows=status?await env.DB.prepare("SELECT id,name,role,course,rating,feedback,publishing_consent,status,created_at,updated_at FROM feedback_submissions WHERE status=? ORDER BY created_at DESC LIMIT ?").bind(status,limit).all():await env.DB.prepare("SELECT id,name,role,course,rating,feedback,publishing_consent,status,created_at,updated_at FROM feedback_submissions ORDER BY created_at DESC LIMIT ?").bind(limit).all();
      return cors(request,json({items:rows.results||[]}));
    }
    if(request.method==="PATCH"&&/^\/api\/admin\/feedback\/[^/]+$/.test(url.pathname)){
      const entity=url.pathname.split("/").pop()!,body=await readJSON(request,2000) as {status?:unknown},status=clean(body.status,40);
      if(!["pending","approved","rejected"].includes(status))return cors(request,json({error:"Invalid status."},400));
      if(status==="approved"){
       const row=await env.DB.prepare("SELECT publishing_consent FROM feedback_submissions WHERE id=?").bind(entity).first<{publishing_consent:number}>();if(!row||row.publishing_consent!==1)return cors(request,json({error:"Publishing consent required."},403));
      }
      const result=await env.DB.prepare("UPDATE feedback_submissions SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,entity).run();
      if(!result.success)return cors(request,json({error:"Update failed."},500));await audit(env,actor,"moderation_update","feedback_submission",entity);return cors(request,json({ok:true}));
    }
    return cors(request,json({error:"Not found."},404));
   }
   return cors(request,json({error:"Not found."},404));
  }catch{const message=(error as Error)?.message||"";if(message==="BODY_TOO_LARGE")return cors(request,json({error:"Request body too large."},413));if(message==="JSON_REQUIRED"||message==="INVALID_JSON")return cors(request,json({error:"Invalid JSON request."},400));return cors(request,json({error:"Unexpected server error."},500));}
 }
};
