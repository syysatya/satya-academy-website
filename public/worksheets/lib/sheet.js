// Shared engine of the interactive worksheets (public/worksheets). A sheet page only holds its questions:
//   Sheet.run({ key, parts, ready })   key: where answers are kept in the browser; ready(): draws demos after the page is built
// Question types: rows, one, multi, num, tap (3D scene), drag (point on a segment), turn (ray on a protractor),
// marks (tap to add ticks or arcs), pick (tap points). Loaded with ?embed=1 inside a lesson page.
(function(){
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const EMBED=document.documentElement.classList.contains('embed');
// ---- notation: {s:AB} segment, {r:AB} ray, {l:AB} line
const NM={s:'segment',r:'ray',l:'line'},CP={s:'M0 5H30',r:'M0 5H29M24 1L30 5L24 9',l:'M1 5H29M6 1L0 5L6 9M24 1L30 5L24 9'};
const T=s=>s.replace(/\{([srl]):([\w′]+)\}/g,(_,c,n)=>`<span class="m" role="img" aria-label="${NM[c]} ${n}"><svg viewBox="0 0 30 10" preserveAspectRatio="none" aria-hidden="true"><path d="${CP[c]}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${n}</span>`);
// ---- 2D figure helpers
const svg=(w,h,s,l='')=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}">${s}</svg>`;
const hd=(x,y,a)=>{const p=d=>`${x-11*Math.cos(a+d)} ${y-11*Math.sin(a+d)}`;return`<path d="M${p(.42)}L${x} ${y}L${p(-.42)}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`};
const ln=(a,b,c,d,e='',o='')=>{const t=Math.atan2(d-b,c-a);return`<path d="M${a} ${b}L${c} ${d}" stroke="var(--blue)" stroke-width="2.5" fill="none" ${o}/>`+(e.includes('>')?hd(c,d,t):'')+(e.includes('<')?hd(a,b,t+Math.PI):'')};
const pt=(x,y,n='',dx=0,dy=-12)=>`<circle cx="${x}" cy="${y}" r="5" fill="var(--pt)"/><text x="${x+dx}" y="${y+dy}" text-anchor="middle">${n}</text>`;
const tx=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" style="font-style:normal">${s}</text>`;
const tk=(a,b,c,d,n)=>{const L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;let s='';for(let i=0;i<n;i++){const o=(i-(n-1)/2)*7,x=(a+c)/2+u*o,y=(b+d)/2+v*o;s+=`<path d="M${x-v*9} ${y+u*9}L${x+v*9} ${y-u*9}" stroke="var(--ink)" stroke-width="2.5"/>`}return s};
const seg=(P,Q,R,a,b,w,f=.5)=>{const m=30+300*f;return svg(360,w?110:78,ln(30,40,330,40)+pt(30,40,P,0,-14)+pt(m,40,Q,0,-14)+pt(330,40,R,0,-14)+tx((30+m)/2,63,a)+tx((m+330)/2,63,b)+(w?ln(30,76,330,76,'<>','stroke-opacity=".6"')+tx(180,99,w):''),`Segment ${P}${R} with ${Q} between; ${P}${Q} is ${a}, ${Q}${R} is ${b}${w?`, ${P}${R} is ${w}`:''}`)};
// ---- turnable 3D scenes
const PL={A:[.55,1.9,.25],C:[0,0,0],E:[-.55,-1.9,-.25],B:[-1.8,0,.9],D:[1.6,0,1.2],F:[1.4,0,-1.2]};
const BX={J:[-1.7,1,-1.2],K:[1.7,1,-1.2],L:[1.7,1,1.2],M:[-1.7,1,1.2],P:[-1.7,-1,-1.2],Q:[1.7,-1,-1.2],R:[1.7,-1,1.2],S:[-1.7,-1,1.2]};
const FC=['JKLM','PQRS','JKQP','KLRQ','LMSR','MJPS'],ED=['JK','KL','LM','JM','PQ','QR','RS','PS','JP','KQ','LR','MS'];
function scene(el,o){
 let yaw=o.box?-.55:.45,pit=.42,down=null;
 el.innerHTML='<svg viewBox="0 0 440 320"></svg>';const s=el.firstChild;
 s.setAttribute('role','group');s.setAttribute('aria-label',o.box?'Rectangular box, vertices J K L M on top and P Q R S below':'Line k through A, C, E crossing plane W at C; B, D, F lie on the plane');
 const pr=([x,y,z])=>{const c=Math.cos(yaw),n=Math.sin(yaw),X=x*c+z*n,Z=-x*n+z*c;return[220+X*(o.box?74:62),(o.box?160:160)-y*Math.cos(pit)*(o.box?74:62)+Z*Math.sin(pit)*(o.box?74:62),y*Math.sin(pit)+Z*Math.cos(pit)]};
 const L=(a,b,h,e='')=>`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="var(--blue)" stroke-width="2.5" ${h?'stroke-dasharray="5 6"':''} ${e}/>`;
 const poly=(p,f='var(--face)')=>`<path d="M${p.map(a=>a[0]+' '+a[1]).join('L')}Z" fill="${f}" stroke="none"/>`;
 function draw(){
  const sel=o.sel?.()||[],P=o.box?BX:PL,q={};for(const k in P)q[k]=pr(P[k]);let h='';
  const bt=k=>`data-k="${k}" tabindex="0" role="button" aria-pressed="${sel.includes(k)}" aria-label="${k.length>1?'Edge':'Point'} ${k}"`;
  if(o.box){
   const front={};FC.forEach(f=>front[f]=[...f].reduce((a,c)=>a+q[c][2],0)>0);
   FC.forEach(f=>{const lit=o.lit?.()?.includes(f);h+=poly([...f].map(c=>q[c]),lit?'color-mix(in srgb,var(--pt) 32%,transparent)':front[f]?'var(--face)':'none')});
   ED.forEach(e=>{const hid=FC.filter(f=>f.includes(e[0])&&f.includes(e[1])).every(f=>!front[f]),a=q[e[0]],b=q[e[1]],on=sel.includes(e);h+=L(a,b,hid);if(on)h+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="var(--pt)" stroke-width="7" stroke-linecap="round"/>`;if(o.tap=='edge')h+=`<path ${bt(e)} d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="transparent" stroke-width="24"/>`});
  }else{
   const c=[[-3,0,-1.9],[3,0,-1.9],[3,0,1.9],[-3,0,1.9]].map(pr),ins=(x,y)=>{let r=0;for(let i=0,j=3;i<4;j=i++)if((c[i][1]>y)!=(c[j][1]>y)&&x<(c[j][0]-c[i][0])*(y-c[i][1])/(c[j][1]-c[i][1])+c[i][0])r^=1;return r};
   h+=poly(c)+[0,1,2,3].map(i=>L(c[i],c[(i+1)%4])).join('');
   const at=t=>pr(PL.A.map(v=>v*t));let t=0;while(t>-1.28&&ins(...at(t)))t-=.02;
   h+=L(at(0),at(1.28))+L(at(0),at(t),1)+L(at(t),at(-1.28));
   const u=at(1.28),w=at(1),x=at(-1.28),y=at(-1);h+=hd(u[0],u[1],Math.atan2(u[1]-w[1],u[0]-w[0]))+hd(x[0],x[1],Math.atan2(x[1]-y[1],x[0]-y[0]));
   const g=pr([-2.6,0,-1.55]);h+=`<text x="${g[0]}" y="${g[1]+5}" text-anchor="middle">W</text><text x="${u[0]+16}" y="${u[1]+8}">k</text>`;
  }
  for(const k in q){const[a,b]=q[k],on=sel.includes(k);let dx=k=='A'?-17:15,dy=k=='A'?3:-9;if(o.box){const r=Math.hypot(a-220,b-160)||1;dx=(a-220)/r*19;dy=(b-160)/r*19+5}
   h+=(on?`<circle cx="${a}" cy="${b}" r="13" fill="none" stroke="var(--pt)" stroke-width="4"/>`:'')+`<circle cx="${a}" cy="${b}" r="${o.box&&o.tap!='pt'?3.5:6}" fill="var(--pt)"/><text x="${a+dx}" y="${b+dy}" text-anchor="middle">${k}</text>`;if(o.tap=='pt')h+=`<circle ${bt(k)} cx="${a}" cy="${b}" r="20" fill="transparent"/>`}
  s.innerHTML=h;
 }
 const hit=k=>{if(!k)return;o.pick(k);draw();$(`[data-k="${k}"]`,s)?.focus({preventScroll:true})};
 s.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,yaw,pit,k:e.target.dataset?.k,mv:0};s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>6)down.mv=1;if(down.mv){yaw=down.yaw+dx*.009;if(e.pointerType=='mouse')pit=Math.max(.2,Math.min(1,down.pit+dy*.006));draw()}};
 s.onpointerup=()=>{const d=down;down=null;if(d&&!d.mv&&o.tap)hit(d.k)};s.onpointercancel=()=>down=null;
 s.onkeydown=e=>{const k=e.target.dataset?.k;if(k&&(e.key=='Enter'||e.key==' ')){e.preventDefault();hit(k)}else if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();yaw+=e.key=='ArrowLeft'?-.15:.15;draw();if(k)$(`[data-k="${k}"]`,s)?.focus()}};
 draw();return draw;
}
// ---- draggable point on a segment
function slide(el,o){ // min,max,get,set,draw(value,x)
 const X=v=>30+(v-o.min)/(o.max-o.min)*380;let on=0;
 el.innerHTML=`<svg viewBox="0 0 440 ${o.h||110}" tabindex="0" role="slider" aria-label="${o.label}" aria-valuemin="${o.min}" aria-valuemax="${o.max}" style="cursor:grab;touch-action:pan-y"></svg>`;const s=el.firstChild;
 const d=()=>{const v=o.get();s.setAttribute('aria-valuenow',v);s.innerHTML=o.draw(v,X)};
 const mv=e=>{const r=s.getBoundingClientRect(),v=o.min+((e.clientX-r.left)/r.width*440-30)/380*(o.max-o.min);o.set(Math.max(o.min+1,Math.min(o.max-1,Math.round(v))));d()};
 s.onpointerdown=e=>{on=1;s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>on=0;
 s.onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();o.set(Math.max(o.min+1,Math.min(o.max-1,o.get()+k)));d()}};d();return d;
}
// ---- angles: rays from one vertex, arcs between them, and a ray that turns on a protractor (degrees, anticlockwise)
const at=(cx,cy,d,r)=>[cx+r*Math.cos(d*Math.PI/180),cy-r*Math.sin(d*Math.PI/180)];
const arc=(cx,cy,a,b,r,n=1,c='var(--pt)')=>{let s='';for(let i=0;i<n;i++){const p=at(cx,cy,a,r+i*6),q=at(cx,cy,b,r+i*6);s+=`<path d="M${p}A${r+i*6} ${r+i*6} 0 ${b-a>180?1:0} 0 ${q}" fill="none" stroke="${c}" stroke-width="2.5"/>`}return s};
const sq=(cx,cy,a)=>{const p=at(cx,cy,a,16),q=at(cx,cy,a+45,16*Math.SQRT2),r=at(cx,cy,a+90,16);return`<path d="M${p}L${q}L${r}" fill="none" stroke="var(--pt)" stroke-width="2.5"/>`};
const fan=(cx,cy,V,rays,len=105)=>rays.map(([d,n])=>{const e=at(cx,cy,d,len),m=at(cx,cy,d,len*.68),o=at(...m,d+90,15);return ln(cx,cy,...e,'>')+(n?`<circle cx="${m[0]}" cy="${m[1]}" r="5" fill="var(--pt)"/><text x="${o[0]}" y="${o[1]+6}" text-anchor="middle">${n}</text>`:'')}).join('')+pt(cx,cy,V,0,22);
const lab=(cx,cy,d,r,s)=>{const p=at(cx,cy,d,r);return tx(p[0],p[1]+6,s)};
function turn(el,o){ // get,set in degrees (steps of 5), onmove
 el.innerHTML='<svg viewBox="0 0 440 250" tabindex="0" role="slider" aria-label="Size of angle ABC in degrees" aria-valuemin="5" aria-valuemax="180" style="cursor:grab;touch-action:none"></svg>';const s=el.firstChild,X=220,Y=205;let on=0;
 const d=()=>{const v=o.get();s.setAttribute('aria-valuenow',v);let h='<path d="M50 205A170 170 0 0 1 390 205" fill="var(--face)" stroke="var(--rule)"/>';
  for(let a=0;a<=180;a+=5){const p=at(X,Y,a,170),q=at(X,Y,a,a%30?a%10?163:158:150);h+=`<path d="M${p}L${q}" stroke="var(--ink)" stroke-width="${a%30?1:2}"/>`;if(a%30==0){const t=at(X,Y,a,188);h+=`<text x="${t[0]}" y="${t[1]+5}" text-anchor="middle" style="font-style:normal;font-size:14px">${a}°</text>`}}
  const e=at(X,Y,v,148),k=at(X,Y,v,105),u=at(...k,v+90,25);
  s.innerHTML=h+ln(X,Y,X+148,Y,'>')+ln(X,Y,...e,'>')+arc(X,Y,0,v,34)+pt(X,Y,'B',0,26)+pt(X+105,Y,'C',0,26)+`<circle cx="${k[0]}" cy="${k[1]}" r="13" fill="var(--pt)"/><text x="${u[0]}" y="${u[1]+6}" text-anchor="middle">A</text>`;o.onmove?.(v)};
 const put=v=>{o.set(Math.max(5,Math.min(180,v)));d()};
 const mv=e=>{const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*440-X,y=Y-(e.clientY-r.top)/r.height*250;let a=Math.atan2(y,x)*180/Math.PI;if(a<0)a=x<0?180:5;put(Math.round(a/5)*5)};
 s.onpointerdown=e=>{on=1;s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>on=0;
 s.onkeydown=e=>{const k={ArrowLeft:5,ArrowUp:5,ArrowRight:-5,ArrowDown:-5}[e.key];if(k){e.preventDefault();put(o.get()+k)}};d();return d;
}
// Step-by-step figure: frames = [[svg, caption], ...]
function steps(el,frames){let i=0;const d=()=>{el.innerHTML=`<div class="fig">${frames[i][0]}</div><p class="stepcap"><b>Step ${i+1} of ${frames.length}.</b> ${T(frames[i][1])}</p><div class="nums"><button class="pri" data-d="-1" ${i?'':'disabled'}>Back</button><button class="pri" data-d="1" ${i<frames.length-1?'':'disabled'}>Next step</button></div>`;
 $$('button',el).forEach(b=>b.onclick=()=>{const k=b.dataset.d;i+=+k;d();($(`[data-d="${k}"]:not(:disabled)`,el)||$('button:not(:disabled)',el)).focus()})};d()}
// Two lines (tilts a1, a2) cut by a transversal at angle t. Angles 1-4 at the top crossing, 5-8 at the bottom: upper left, upper right, lower left, lower right.
function trans(o){o={t:65,a1:0,a2:0,L:{},on:[],...o};const w=400,P=[[200+(o.dx??0)+90/Math.tan(o.t*Math.PI/180)/2,72],0],A=[o.a1,o.a2];P[1]=[P[0][0]-90/Math.tan(o.t*Math.PI/180),162];
 const sec=(i,k)=>{const a=A[i],t=o.t;return[[t,a+180],[a,t],[a+180,t+180],[t+180,a+360]][k]},deg=n=>{const[x,y]=sec(n>4?1:0,(n-1)%4);return Math.round(y-x)};
 let s='';P.forEach((p,i)=>{s+=ln(...at(...p,A[i]+180,170),...at(...p,A[i],170),'<>');const e=at(...p,A[i],150);s+=`<text x="${e[0]}" y="${e[1]-9}" text-anchor="middle">${i?'m':'ℓ'}</text>`;if(o.par){const q=at(...p,A[i],100);s+=`<path d="M${q[0]-5} ${q[1]-7}l9 7-9 7" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`}});
 s+=ln(...at(...P[1],o.t+180,62/Math.sin(o.t*Math.PI/180)),...at(...P[0],o.t,56/Math.sin(o.t*Math.PI/180)),'<>');const e=at(...P[0],o.t,50/Math.sin(o.t*Math.PI/180));s+=`<text x="${e[0]+16}" y="${e[1]+6}">t</text>`;
 for(let n=1;n<9;n++){const i=n>4?1:0,[x,y]=sec(i,(n-1)%4),h=(x+y)/2,wd=y-x,v=o.L[n]===undefined?(o.num===false?'':n):o.L[n],r=(String(v).length>3?46:26)+(wd<75?(75-wd)*.35:0),p=at(...P[i],h,r);
  if(o.on.includes(String(n)))s+=`<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="none" stroke="var(--pt)" stroke-width="3.5"/>`;if(String(v).length>2){const up=(n-1)%4<2,rt=n%2==0,y=P[i][1]+(up?-13:25),X=P[i][0]+(P[i][1]-y+5)/Math.tan(o.t*Math.PI/180);s+=`<text x="${X+(rt?14:-14)}" y="${y}" text-anchor="${rt?'start':'end'}" style="font-style:normal">${v}</text>`}else if(v!=='')s+=tx(p[0],p[1]+6,v);if(o.tap)s+=`<circle data-k="${n}" ${o.lock?'':'tabindex="0" role="button"'} aria-pressed="${o.on.includes(String(n))}" aria-label="Angle ${n}" cx="${p[0]}" cy="${p[1]}" r="19" fill="transparent"/>`}
 return{s,deg,fig:svg(w,235,s,'Lines l and m cut by transversal t, with angles 1 to 4 at line l and 5 to 8 at line m')}}
// ---- triangles. P = three [x,y] points in the drawing. o: names, ticks per side [AB,BC,CA], arcs per angle [A,B,C], sides and angles (labels), sq = index of a right angle
const dirs=(P,i)=>{const d=[1,2].map(k=>{const q=P[(i+k)%3];return(Math.atan2(P[i][1]-q[1],q[0]-P[i][0])*180/Math.PI+360)%360});let[a,b]=d,s=(b-a+360)%360;if(s>180){a=b;s=360-s}return[a,s]};
function tri(P,o={}){const g=[0,1].map(k=>(P[0][k]+P[1][k]+P[2][k])/3),out=(p,r)=>{const L=Math.hypot(p[0]-g[0],p[1]-g[1])||1;return[p[0]+(p[0]-g[0])/L*r,p[1]+(p[1]-g[1])/L*r]};
 let s=`<path d="M${P.join('L')}Z" fill="${o.fill||'var(--face)'}" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round"/>`;
 [0,1,2].forEach(i=>{const a=P[i],b=P[(i+1)%3],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],[d,w]=dirs(P,i);
  if(o.ticks?.[i])s+=tk(...a,...b,o.ticks[i]);
  if(o.sides?.[i]){let n=[b[1]-a[1],a[0]-b[0]];const L=Math.hypot(...n);n=n.map(v=>v/L);if((m[0]-g[0])*n[0]+(m[1]-g[1])*n[1]<0)n=n.map(v=>-v);const f=15+Math.abs(n[0])*String(o.sides[i]).length*3.6;s+=tx(m[0]+n[0]*f,m[1]+n[1]*f+6,o.sides[i])}
  if(o.sq===i)s+=sq(...a,d);else if(o.arcs?.[i])s+=arc(...a,d,d+w,20,o.arcs[i],'var(--ink)');
  if(o.angles?.[i]){const t=String(o.angles[i]),r=Math.min(74,24+t.length*3.2+(w<62?(62-w)*.75:0));s+=lab(...a,d+w/2,r,t)}
  if(o.names?.[i]){const q=out(a,17);s+=`<text x="${q[0]}" y="${q[1]+6}" text-anchor="middle">${o.names[i]}</text>`}});return s}
const triAngles=P=>{const a=[0,1,2].map(i=>dirs(P,i)[1]),r=a.map(Math.round);const e=180-r[0]-r[1]-r[2];if(e){const k=a.map((v,i)=>[(v-r[i])*e,i]).sort((x,y)=>y[0]-x[0])[0][1];r[k]+=e}return r};
// names of a triangle on the grid (whole-number points, so tests are exact)
function triType(v){const q=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2,s=[q(v[0],v[1]),q(v[1],v[2]),q(v[2],v[0])].sort((a,b)=>a-b),flat=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])==(v[2][0]-v[0][0])*(v[1][1]-v[0][1]);
 return{sq:s,flat,angle:s[0]+s[1]==s[2]?'right':s[0]+s[1]>s[2]?'acute':'obtuse',side:s[0]==s[2]?'equilateral':s[0]==s[1]||s[1]==s[2]?'isosceles':'scalene'}}
// ---- polygons. o as for tri(), plus par = arrow marks per side and diag = pairs of corners to join
function poly(P,o={}){const n=P.length,g=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/n),N=o.names||[];
 let s=`<path d="M${P.join('L')}Z" fill="var(--face)" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round"/>`;(o.diag||[]).forEach(([a,b])=>s+=ln(...P[a],...P[b]));
 P.forEach((a,i)=>{const b=P[(i+1)%n],c=P[(i+n-1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let q=[u[1],-u[0]];if((m[0]-g[0])*q[0]+(m[1]-g[1])*q[1]<0)q=q.map(v=>-v);
  if(o.ticks?.[i])s+=tk(...a,...b,o.ticks[i]);
  if(o.par?.[i]){const f=u[0]<-.01||(Math.abs(u[0])<=.01&&u[1]>0)?-1:1,w=u.map(v=>v*f);for(let k=0;k<o.par[i];k++){const x=m[0]+w[0]*(4+k*8+(o.ticks?.[i]?16:0)),y=m[1]+w[1]*(4+k*8+(o.ticks?.[i]?16:0));s+=`<path d="M${x-w[0]*9-w[1]*6} ${y-w[1]*9+w[0]*6}L${x} ${y}L${x-w[0]*9+w[1]*6} ${y-w[1]*9-w[0]*6}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`}}
  if(o.sides?.[i]){const f=15+Math.abs(q[0])*String(o.sides[i]).length*3.6;s+=tx(m[0]+q[0]*f,m[1]+q[1]*f+6,o.sides[i])}
  const deg=p=>(Math.atan2(a[1]-p[1],p[0]-a[0])*180/Math.PI+360)%360;let d=deg(b),w=(deg(c)-d+360)%360;if(w>180){d=deg(c);w=360-w}
  if(o.sq?.includes(i))s+=sq(...a,d);else if(o.arcs?.[i])s+=arc(...a,d,d+w,18,o.arcs[i],'var(--ink)');
  if(o.angles?.[i]){const t=String(o.angles[i]);s+=lab(...a,d+w/2,Math.min(74,22+t.length*3.2+(w<62?(62-w)*.75:0)),t)}
  if(N[i]){const r=Math.hypot(a[0]-g[0],a[1]-g[1])||1;s+=`<text x="${a[0]+(a[0]-g[0])/r*17}" y="${a[1]+(a[1]-g[1])/r*17+6}" text-anchor="middle">${N[i]}</text>`}});return s}
const polyAngles=P=>P.map((a,i)=>{const n=P.length,d=p=>Math.atan2(a[1]-p[1],p[0]-a[0])*180/Math.PI,w=(d(P[(i+n-1)%n])-d(P[(i+1)%n])+720)%360;return Math.round(w>180?360-w:w)});
// best name of a quadrilateral on the grid (corners in order), or '' when it is crossed, flat or dented
function quadType(v){const e=v.map((p,i)=>[v[(i+1)%4][0]-p[0],v[(i+1)%4][1]-p[1]]),x=(a,b)=>a[0]*b[1]-a[1]*b[0],t=e.map((a,i)=>Math.sign(x(a,e[(i+1)%4])));if(t[0]==0||t.some(z=>z!=t[0]))return'';
 const l=e.map(a=>a[0]**2+a[1]**2),p1=x(e[0],e[2])==0,p2=x(e[1],e[3])==0,r=e[0][0]*e[1][0]+e[0][1]*e[1][1]==0;
 if(p1&&p2)return l[0]==l[1]?(r?'square':'rhombus'):r?'rectangle':'parallelogram';if(p1||p2)return(p1?l[1]==l[3]:l[0]==l[2])?'isosceles trapezoid':'trapezoid';return(l[0]==l[1]&&l[2]==l[3])||(l[1]==l[2]&&l[3]==l[0])?'kite':'quadrilateral'}
const parFix=(v,i)=>{const w=v.map(p=>[...p]);if(i==2){const d=[w[2][0]-w[1][0],w[2][1]-w[1][1]];w[3]=[w[0][0]+d[0],w[0][1]+d[1]]}else w[2]=[w[1][0]+w[3][0]-w[0][0],w[1][1]+w[3][1]-w[0][1]];return w}; // keeps ABCD a parallelogram
const G=p=>[28+p[0]*24,226-p[1]*24];
function triBox(el,o){ // a triangle on a 16 by 8 grid; corners in o.move can be dragged or moved with the arrow keys. o.draw(px points, grid points) draws it
 el.innerHTML='<svg viewBox="0 0 440 250" role="group" aria-label="Triangle on a grid" style="touch-action:pan-y"></svg>';const s=el.firstChild;let on=-1;hold(s);
 const d=()=>{const v=o.get(),P=v.map(G);let h='';for(let x=0;x<17;x++)for(let y=0;y<9;y++)h+=`<circle cx="${28+x*24}" cy="${226-y*24}" r="1.4" fill="var(--rule)"/>`;h+=o.draw(P,v);
  (o.move||v.map((_,i)=>i)).forEach(i=>h+=`<circle cx="${P[i][0]}" cy="${P[i][1]}" r="9" fill="var(--pt)"/><circle data-k="${i}" tabindex="0" role="button" aria-label="Corner ${'ABCD'[i]} at ${v[i]}. Use the arrow keys" cx="${P[i][0]}" cy="${P[i][1]}" r="22" fill="transparent" style="cursor:grab;touch-action:none"/>`);s.innerHTML=h};
 const put=(i,x,y)=>{const v=o.get().map(p=>[...p]);v[i]=[Math.max(0,Math.min(16,x)),Math.max(0,Math.min(8,y))];if(v.length==3?triType(v).flat:!quadType(o.fix?o.fix(v,i):v))return;const w=o.fix?o.fix(v,i):v;if(w.some(p=>p[0]<0||p[0]>16||p[1]<0||p[1]>8))return;o.set(w);d()};
 s.onpointerdown=e=>{const k=e.target.dataset?.k;if(k===undefined)return;on=+k;s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(on<0)return;const r=s.getBoundingClientRect();put(on,Math.round(((e.clientX-r.left)/r.width*440-28)/24),Math.round((226-(e.clientY-r.top)/r.height*250)/24))};s.onpointerup=s.onpointercancel=()=>on=-1;
 s.onkeydown=e=>{const k=e.target.dataset?.k,m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(k===undefined||!m)return;e.preventDefault();const p=o.get()[k];put(+k,p[0]+m[0],p[1]+m[1]);$(`[data-k="${k}"]`,s)?.focus()};d();return d}
// ---- coordinate plane, x from -8 to 8 and y from -6 to 6. Points are [x,y] on the plane
const C=p=>[220+p[0]*25,170-p[1]*25],neg=n=>(n<0?'−':'')+Math.abs(n);
const plane=(s='')=>{let h='';for(let i=-8;i<9;i++)h+=`<path d="M${220+i*25} 20V320" stroke="var(--rule)" stroke-width="${i?.8:0}"/>`;for(let j=-6;j<7;j++)h+=`<path d="M20 ${170-j*25}H420" stroke="var(--rule)" stroke-width="${j?.8:0}"/>`;
 h+='<path d="M12 170H428M220 12V328" stroke="var(--ink)" stroke-width="1.6"/>';const t=(x,y,v)=>`<text x="${x}" y="${y}" text-anchor="middle" style="font-style:normal;font-size:12px;opacity:.75">${v}</text>`;
 for(let i=-8;i<9;i+=2)if(i)h+=t(220+i*25,184,neg(i));for(let j=-6;j<7;j+=2)if(j)h+=t(208,174-j*25,neg(j));return h+`<text x="432" y="164" text-anchor="middle">x</text><text x="232" y="16" text-anchor="middle">y</text>`+s};
// figure on the plane: names per corner; img 1 or 2 = dashed first or second image
function shape(V,o={}){const P=V.map(C),c=['var(--blue)','var(--pt)','var(--ok)'][o.img||0],g=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);
 return`<path d="M${P.join('L')}${P.length>2?'Z':''}" fill="${P.length>2&&!o.img?'var(--face)':'none'}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" ${o.img?'stroke-dasharray="7 5"':''}/>`+P.map((p,i)=>{const r=Math.hypot(p[0]-g[0],p[1]-g[1]),u=r?[(p[0]-g[0])/r,(p[1]-g[1])/r]:[.6,-.8],n=o.names?.[i];return`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${c}"/>`+(n?`<text x="${p[0]+u[0]*(o.img?21:17)}" y="${p[1]+u[1]*(o.img?21:17)+6}" text-anchor="middle" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${n}${"′".repeat(o.img||0)}</text>`:'')}).join('')}
// mirror line x = k, y = k or y = x
const mirror=(a,k=0,t='')=>{const[p,q]=a=='x'?[[k,6],[k,-6]]:a=='y'?[[-8,k],[8,k]]:[[-6,-6],[6,6]],l=a=='x'?[C(p)[0]+(k>6?-24:24),40]:a=='y'?[52,C(p)[1]-7]:[C(q)[0]+26,38];return ln(...C(p),...C(q)).replace('var(--blue)','var(--ink)').replace('fill="none"','fill="none" stroke-dasharray="10 5"')+`<text x="${l[0]}" y="${l[1]}" text-anchor="middle" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${t||(a=='d'?'y = x':a+' = '+neg(k))}</text>`};
// fraction in text
const frac=(a,b)=>`<span role="img" aria-label="${a} over ${b}" style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.2;margin:0 3px"><span style="border-bottom:1.5px solid;padding:0 4px">${a}</span><span>${b}</span></span>`;
// moves of a point: dilation about a point, across x = k, across y = k, across y = x, slide, turn (degrees, anticlockwise) about a point
const move={scale:(k,o=[0,0])=>p=>p.map((v,i)=>Math.round((o[i]+(v-o[i])*k)*1e6)/1e6+0),x:k=>p=>[2*k-p[0],p[1]],y:k=>p=>[p[0],2*k-p[1]],d:p=>[p[1],p[0]],by:(a,b)=>p=>[p[0]+a,p[1]+b],turn:(d,o=[0,0])=>p=>{const c=Math.cos(d*Math.PI/180),n=Math.sin(d*Math.PI/180),x=p[0]-o[0],y=p[1]-o[1],f=v=>Math.round(v*1e6)/1e6+0;return[f(o[0]+x*c-y*n),f(o[1]+x*n+y*c)]}};
// straight line through two points of the plane, cut at the edge of the grid
const line=(p,q,c='var(--blue)')=>{const d=[q[0]-p[0],q[1]-p[1]],t=[[0,8.3],[1,6.3]].flatMap(([k,m])=>d[k]?[[(-m-p[k])/d[k],(m-p[k])/d[k]].sort((a,b)=>a-b)]:[]),a=Math.max(...t.map(x=>x[0])),b=Math.min(...t.map(x=>x[1])),f=k=>C([p[0]+d[0]*k,p[1]+d[1]*k]);return ln(...f(a),...f(b),'<>').replaceAll('var(--blue)',c)};
// corners of a triangle in a w by h box: rtri(legs along the bottom and up, right angle first), fit(angles at A and B, side AB on the bottom)
const rtri=(b,a,w=230,h=140,x=60,y=180)=>{const k=Math.min(w/b,h/a);return[[x,y],[x+b*k,y],[x,y-a*k]]};
const fit=(A,B,w=260,h=145,x=50,y=185)=>{const r=Math.PI/180,m=Math.sin(B*r)/Math.sin((A+B)*r),c=[m*Math.cos(A*r),m*Math.sin(A*r)],l=Math.min(0,c[0]),W=Math.max(1,c[0])-l,k=Math.min(w/W,h/c[1]);return[[x-l*k,y],[x-l*k+k,y],[x-l*k+c[0]*k,y-c[1]*k]]};
function planeBox(el,o){ // points on the plane that can be dragged or moved with the arrow keys; o.draw(points) draws the rest
 el.innerHTML='<svg viewBox="0 0 440 340" role="group" aria-label="Coordinate plane" style="touch-action:pan-y"></svg>';const s=el.firstChild;let on=-1;hold(s);
 const d=()=>{const v=o.get();s.innerHTML=plane(o.draw(v)+v.map((p,i)=>{const[x,y]=C(p);return`<circle cx="${x}" cy="${y}" r="9" fill="var(--pt)"/>`+(o.lock?'':`<circle data-k="${i}" tabindex="0" role="button" aria-label="Point ${o.names?.[i]||i+1} at ${p}. Use the arrow keys" cx="${x}" cy="${y}" r="21" fill="transparent" style="cursor:grab;touch-action:none"/>`)}).join(''))};
 const put=(i,x,y)=>{const v=o.get().map(p=>[...p]);v[i]=[Math.max(-8,Math.min(8,x)),Math.max(-6,Math.min(6,y))];if(o.ok&&!o.ok(v[i]))return;o.set(v);d()};
 s.onpointerdown=e=>{const k=e.target.dataset?.k;if(k===undefined)return;on=+k;s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(on<0)return;const r=s.getBoundingClientRect();put(on,Math.round(((e.clientX-r.left)/r.width*440-220)/25),Math.round((170-(e.clientY-r.top)/r.height*340)/25))};s.onpointerup=s.onpointercancel=()=>on=-1;
 s.onkeydown=e=>{const k=e.target.dataset?.k,m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(k===undefined||!m)return;e.preventDefault();const p=o.get()[k];put(+k,p[0]+m[0],p[1]+m[1]);$(`[data-k="${k}"]`,s)?.focus()};d();return d}
// ---- circles. circ({x, y, r, P: {A: degrees}, O: name of the center, seg: [[from, to, label, color, side]], arc: [[from, to, label, color]]}); a point is a name, 'O' or [x, y]
function circ(o){const X=o.x??200,Y=o.y??135,R=o.r||100,A=o.P||{},pos=k=>k=='O'?[X,Y]:Array.isArray(k)?k:at(X,Y,A[k],R),d=k=>typeof k=='number'?k:A[k];
 let s=`<circle cx="${X}" cy="${Y}" r="${R}" fill="${o.fill||'var(--face)'}" stroke="var(--blue)" stroke-width="2.5"/>`;
 (o.arc||[]).forEach(([a,b,t,c='var(--pt)'])=>{const p=d(a);let w=(d(b)-p+720)%360||360;if(c)s+=w==360?'':`<path d="M${at(X,Y,p,R)}A${R} ${R} 0 ${w>180?1:0} 0 ${at(X,Y,p+w,R)}" fill="none" stroke="${c}" stroke-width="6"/>`;if(t){const m=(p+w/2)*Math.PI/180,q=R+15+Math.abs(Math.cos(m))*String(t).length*4;s+=tx(X+q*Math.cos(m),Y-(R+17)*Math.sin(m)+6,t)}});
 (o.seg||[]).forEach(([a,b,t,c,z=1])=>{const p=pos(a),q=pos(b),L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;s+=ln(...p,...q).replace('var(--blue)',c||'var(--blue)');if(t){const n=[(p[1]-q[1])/L*z,(q[0]-p[0])/L*z],f=13+Math.abs(n[0])*String(t).length*3.6;s+=tx((p[0]+q[0])/2+n[0]*f,(p[1]+q[1])/2+n[1]*f+6,t)}});
 if(o.O!==null)s+=`<circle cx="${X}" cy="${Y}" r="4" fill="var(--pt)"/>`+(o.O?`<text x="${X+(o.Od?.[0]??-11)}" y="${Y+(o.Od?.[1]??16)}" text-anchor="middle">${o.O}</text>`:'');
 for(const k in A){const p=pos(k),q=at(X,Y,A[k],R+17);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--pt)"/>`+(o.hide?.includes(k)?'':`<text x="${q[0]}" y="${q[1]+6}" text-anchor="middle">${k}</text>`)}return s}
// points that slide around the circle with center (220,145) and radius 110, in steps of 5 degrees; o.draw(degrees) draws the rest
function ringBox(el,o){el.innerHTML='<svg viewBox="0 0 440 290" role="group" aria-label="Circle" style="touch-action:pan-y"></svg>';const s=el.firstChild;let on=-1;hold(s);
 const d=()=>{const v=o.get();s.innerHTML=o.draw(v)+v.map((a,i)=>{const[x,y]=at(220,145,a,110);return`<circle cx="${x}" cy="${y}" r="10" fill="var(--pt)"/>`+(o.lock?'':`<circle data-k="${i}" tabindex="0" role="button" aria-label="Point ${o.names[i]} at ${a} degrees. Use the arrow keys" cx="${x}" cy="${y}" r="22" fill="transparent" style="cursor:grab;touch-action:none"/>`)}).join('')};
 const put=(i,a)=>{const v=[...o.get()];v[i]=(Math.round(a/5)*5+360)%360;if(o.allow&&!o.allow(v))return;o.set(v);d()};
 s.onpointerdown=e=>{const k=e.target.dataset?.k;if(k===undefined)return;on=+k;s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(on<0)return;const r=s.getBoundingClientRect();put(on,Math.atan2(145-(e.clientY-r.top)/r.height*290,(e.clientX-r.left)/r.width*440-220)*180/Math.PI)};s.onpointerup=s.onpointercancel=()=>on=-1;
 s.onkeydown=e=>{const k=e.target.dataset?.k,m={ArrowLeft:5,ArrowUp:5,ArrowRight:-5,ArrowDown:-5}[e.key];if(k===undefined||!m)return;e.preventDefault();put(+k,o.get()[k]+m);$(`[data-k="${k}"]`,s)?.focus()};d();return d}
const track=(v,X,a,b,y)=>`<path d="M${X(a)} ${y}H${X(b)}" stroke="var(--rule)" stroke-width="6" stroke-linecap="round"/><circle cx="${X(v)}" cy="${y}" r="13" fill="var(--pt)"/>`;

// phones: a finger on a draggable point moves the point, it does not scroll the page (touch-action is ignored inside an svg)
const hold=s=>s.addEventListener('touchstart',e=>{if(e.target.dataset?.k!==undefined)e.preventDefault()},{passive:false});
const sameSet=(a,b)=>a.length==b.length&&a.every(x=>b.includes(x));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// ---- state
let KEY,PARTS,QS,S={a:{}};
const st=q=>S.a[q.id]??={v:null,t:0,d:''};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const pts=q=>{const s=st(q);return s.d=='ok'?(s.t<=2?1:.5):0};
const num=s=>{s=String(s??'').replace(/^.*=/,'').replace(/−/g,'-').replace(/\s/g,'');const m=s.match(/^(-?\d*\.?\d+)(?:\/(\d+))?$/);return m?m[1]/(m[2]||1):NaN};
function judge(q){ // null incomplete, else array of booleans
 const v=st(q).v;
 if(q.type=='rows')return q.rows.some((_,i)=>v?.[i]==null)?null:q.rows.map((r,i)=>v[i]==r.ans);
 if(q.type=='one')return v==null?null:[v==q.ans];
 if(q.type=='multi')return v?.length?[sameSet(v,q.ans)]:null;
 if(q.type=='num')return q.f.some((_,i)=>isNaN(num(v?.[i])))?null:q.f.map((f,i)=>Math.abs(num(v[i])-f[1])<(f[2]||1e-6));
 if(q.type=='tap')return v?.length==q.n?[!!q.ok(v)]:null;
 if(q.type=='drag'||q.type=='turn')return v==null?null:[typeof q.goal=='function'?!!q.goal(v):v==q.goal];
 if(q.type=='ring')return v?[!!q.ok(v)]:null;
 if(q.type=='plot')return v?[q.ok?!!q.ok(v):v.every((p,i)=>p[0]==q.goal[i][0]&&p[1]==q.goal[i][1])]:null;
 if(q.type=='tri')return v?[!!q.ok(v)]:null;
 if(q.type=='order')return v?.length==q.items.length?[v.every((x,i)=>x==q.ans[i])]:null;
 if(q.type=='marks')return v?.some(Boolean)?[!!q.good(v)]:null;
 if(q.type=='pick')return v?.length?[sameSet(v,q.ans)]:null;
}
const NEED={ring:'Drag a point around the circle first.',plot:'Drag the pink points first.',tri:'Drag a corner first.',order:'Tap every step first.',num:'Type a number in every box first.',rows:'Answer every part first.',marks:'Tap the figure to add marks first.',drag:'Drag the point first.',turn:'Drag the ray first.',pick:'Tap your answer on the figure first.'};
const box=q=>$('#q-'+q.id);
function body(q){
 const s=st(q),el=$('.body',box(q)),lock=!!s.d,dis=lock?'disabled':'';
 const ob=(o,i,on,d='')=>`<button data-i="${i}" ${d} aria-pressed="${on}" ${dis}>${T(o)}</button>`;
 const set=v=>{if(st(q).d)return;st(q).v=v;st(q).r=null;save()};
 if(q.type=='one'||q.type=='multi'){
  el.innerHTML=(q.fig?`<div class="fig">${q.fig}</div>`:'')+`<div class="op ${q.col?'col':''}">${q.opts.map((o,i)=>ob(o,i,q.type=='one'?s.v===i:(s.v||[]).includes(i))).join('')}</div>`;
  $$('.op button',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,v=st(q).v;set(q.type=='one'?i:(v||[]).includes(i)?v.filter(x=>x!=i):[...(v||[]),i]);body(q);$(`[data-i="${i}"]`,el).focus()});
 }else if(q.type=='rows'){
  el.innerHTML=(q.fig?`<div class="fig">${q.fig}</div>`:'')+`<div class="rows${q.stack?' stack':''}">${q.rows.map((r,j)=>`<div>${T(r.fig)}<div class="op" role="group" aria-label="Part ${j+1}">${r.opts.map((o,i)=>ob(o,i,s.v?.[j]===i,`data-j="${j}"`)).join('')}</div>${s.r?`<span class="${s.r[j]?'yes':'no'}">${s.r[j]?'Correct':'Not yet'}</span>`:''}</div>`).join('')}</div>`;
  $$('.op button',el).forEach(b=>b.onclick=()=>{const v=[...(st(q).v||q.rows.map(()=>null))],{i,j}=b.dataset;v[j]=+i;set(v);body(q);$(`[data-j="${j}"][data-i="${i}"]`,el).focus()});
 }else if(q.type=='order'){ // tap the items in order; tap again to take one out
  const v=s.v||[];el.innerHTML=(q.fig?`<div class="fig">${q.fig}</div>`:'')+`<div class="op col">${q.items.map((o,i)=>`<button data-i="${i}" aria-pressed="${v.includes(i)}" ${dis}><b class="no">${v.includes(i)?v.indexOf(i)+1:'·'}</b> ${T(o)}</button>`).join('')}</div>`;
  $$('.op button',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,v=st(q).v||[];set(v.includes(i)?v.filter(x=>x!=i):[...v,i]);body(q);$(`[data-i="${i}"]`,el).focus()});
 }else if(q.type=='num'){
  el.innerHTML=(q.fig?`<div class="fig">${q.fig}</div>`:'')+`<div class="nums">${q.f.map((f,i)=>`<label><span>${T(f[0])}</span><input id="${q.id}-${i}" inputmode="text" autocomplete="off" maxlength="12" ${dis}></label>`).join('')}</div>`;
  $$('input',el).forEach((n,i)=>{n.value=s.v?.[i]??'';if(s.r)n.style.borderColor=s.r[i]?'var(--ok)':'var(--bad)';n.oninput=()=>{const v=[...(st(q).v||[])];v[i]=n.value;set(v);n.style.borderColor=''};n.onkeydown=e=>e.key=='Enter'&&check(q)});
 }else if(q.type=='tap'){
  el.innerHTML=`<div class="sc"></div><p class="tip">${lock?'':'Tap to select. '}Drag to turn the figure.</p>`;
  scene($('.sc',el),{box:q.box,tap:q.edge?'edge':'pt',sel:()=>st(q).v||[],lit:()=>st(q).t||st(q).d?q.lit:null,pick:k=>{const v=st(q).v||[];set(v.includes(k)?v.filter(x=>x!=k):[...v,k].slice(-q.n))}});
 }else if(q.type=='drag'){
  el.innerHTML='<div class="fig"></div>';
  slide($('.fig',el),{...q.slide,get:()=>st(q).v??q.slide.start,set});
 }else if(q.type=='tri'){
  el.innerHTML='<div class="fig"></div><p class="tip">Drag a pink corner, or select it and use the arrow keys.</p>';triBox($('.fig',el),{get:()=>st(q).v??q.start,set,move:q.move,fix:q.fix,draw:q.draw||(P=>tri(P,{names:'ABC'}))});
 }else if(q.type=='plot'){ // drag every point of the image to its place
  el.innerHTML=`<div class="fig"></div><p class="tip">Drag each pink point, or select it and use the arrow keys.</p>`;planeBox($('.fig',el),{get:()=>st(q).v??q.start,set,lock,names:[...q.names],draw:v=>(q.draw||'')+shape(v,{names:q.names,img:q.img??1})});
 }else if(q.type=='ring'){
  el.innerHTML='<div class="fig"></div><p class="tip">Drag a pink point around the circle, or select it and use the arrow keys.</p>';ringBox($('.fig',el),{get:()=>st(q).v??q.start,set,lock,names:q.names,draw:q.draw});
 }else if(q.type=='turn'){
  el.innerHTML='<div class="fig"></div><p class="tip">Drag the ray, or use the arrow keys.</p>';turn($('.fig',el),{get:()=>st(q).v??q.start??20,set});
 }else if(q.type=='marks'||q.type=='pick'){ // tap parts of a figure: marks cycle 0-3, pick selects points
  el.innerHTML=`<div class="fig">${q.draw(s.v||(q.type=='marks'?Array(q.n).fill(0):[]),lock)}</div><p class="tip">${q.tip}</p>`;
  $('svg',el).setAttribute('role','group');
  $$('[data-k]',el).forEach(e=>{const f=()=>{if(st(q).d)return;const k=e.dataset.k;if(q.type=='marks'){const v=[...(st(q).v||Array(q.n).fill(0))];v[+k]=(v[+k]+1)%4;set(v)}else{const v=st(q).v||[];set(v.includes(k)?v.filter(x=>x!=k):[...v,k])}body(q);$(`[data-k="${k}"]`,el).focus()};e.onclick=f;e.onkeydown=x=>{if(x.key=='Enter'||x.key==' '){x.preventDefault();f()}}});
 }
}
function foot(q,note){
 const s=st(q),c=box(q),fb=$('.fb',c),miss=s.t>0&&!s.d;
 c.classList.toggle('ok',s.d=='ok');
 fb.className='fb '+(s.d=='ok'?'good':miss||s.d?'bad':'');
 fb.innerHTML=note||(s.d=='ok'?(pts(q)==1?'Correct. 1 point.':'Correct. Half a point after several tries.'):s.d=='miss'?'Not correct. Read the solution below.':s.d=='shown'?'Solution shown. No point for this one.':miss?'Not yet. '+T(q.hint):'');
 $('.act',c).hidden=!!s.d;$('.act',c).style.display=s.d?'none':'';$('.see',c)&&($('.see',c).hidden=s.t<2);
 $('.sol',c).hidden=!s.d;$('.sol',c).innerHTML=s.d?T(q.sol):'';
}
function check(q){const r=judge(q),s=st(q);if(s.d)return;if(!r)return foot(q,NEED[q.type]||(q.type=='tap'?`Select ${q.n} ${q.edge?'edge':q.n>1?'points':'point'} first.`:'Choose an answer first.'));
 s.t++;s.r=r;s.d=r.every(Boolean)?'ok':q.exit?'miss':'';save();body(q);foot(q);total()}
function total(){
 const sum=a=>a.reduce((x,q)=>x+pts(q),0),n=sum(QS),p=Math.round(n/QS.length*100),left=QS.filter(q=>!st(q).d).length;
 $('#bar').style.width=p+'%';$('#score').textContent=`${n} of ${QS.length}`;$('#pct').textContent=p+'%';
 $('#msg').textContent=p>=80?'You are ready for the topic quiz.':left?`${left} of ${QS.length} questions left to try.`:'Read the solutions and the notes, then practise the parts below 100% again.';
 $('#parts').innerHTML=PARTS.map(P=>`<div class="pb"><span>${P.t}</span><div><b style="width:${sum(P.q)/P.q.length*100}%"></b></div><span>${sum(P.q)}/${P.q.length}</span></div>`).join('');
}
function run(cfg){
KEY=cfg.key;PARTS=cfg.parts;QS=PARTS.flatMap(p=>p.q);QS.forEach((q,i)=>q.n0=i+1);
// ---- page
$('#links').innerHTML=PARTS.map(p=>`<a href="#${p.id}">${p.s}</a>`).join('')+'<a href="#finish">Result</a>';
$('#main').innerHTML=PARTS.map(p=>`<section class="band" id="${p.id}"><div class="in"><h2>${p.t}</h2><p class="lead">${T(p.lead)}</p><div class="grid">${p.demo?`<div class="q wide">${T(p.demo)}</div>`:''}${p.q.map(q=>`<article class="q ${q.wide?'wide':''}" id="q-${q.id}"><h3><span>${q.n0}</span>${T(q.p)}</h3><div class="body"></div><p class="fb" role="status"></p><div class="act"><button class="go">Check</button>${p.exit?'':'<button class="see" hidden>Show solution</button>'}</div><div class="sol" hidden></div></article>`).join('')}${p.more?`<div class="q wide" id="xp-${p.id}"><h3>Extra practice, not scored</h3><div class="xfig"></div><div class="nums"><label><i>x</i> =<input id="xin-${p.id}" autocomplete="off" maxlength="12"></label><button class="pri">Check</button><button class="new" style="background:none;border:0;color:var(--blue);font-weight:700;text-decoration:underline">New numbers</button></div><p class="fb" role="status"></p></div>`:''}</div><button class="again" data-p="${p.id}">Practise this part again</button></div></section>`).join('');
$$('.again').forEach(b=>b.onclick=()=>{const P=PARTS.find(p=>p.id==b.dataset.p);P.q.forEach(q=>{delete S.a[q.id];body(q);foot(q)});save();total();$('#'+P.id).scrollIntoView({block:'start'})});
QS.forEach(q=>{$('.go',box(q)).onclick=()=>check(q);const b=$('.see',box(q));if(b)b.onclick=()=>{st(q).d='shown';save();body(q);foot(q);total()}});
PARTS.filter(p=>p.more).forEach(p=>{const b=$('#xp-'+p.id),f=$('.fb',b),n=$('input',b);let X;
 const fresh=()=>{X=p.more();$('.xfig',b).innerHTML=T(X.html);n.value='';f.textContent=''};
 const go=()=>{const v=num(n.value);f.className='fb '+(isNaN(v)?'':v==X.x?'good':'bad');f.textContent=isNaN(v)?'Type a number first.':v==X.x?'Correct. '+X.ok:'Not yet. '+X.hint};
 $('.pri',b).onclick=go;$('.new',b).onclick=fresh;n.onkeydown=e=>e.key=='Enter'&&go();fresh()});
let arm=0;$('#reset').onclick=e=>{if(!arm){arm=1;e.target.textContent='Tap again to clear all answers';setTimeout(()=>{arm=0;e.target.textContent='Practise everything again'},4000);return}arm=0;e.target.textContent='Practise everything again';S.a={};save();all();$('nav').scrollIntoView()};
function all(){QS.forEach(q=>{body(q);foot(q)});total()}
function start(d){if(d?.a)S=d;else try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.a)S=o}catch{}all()}
start();cfg.ready?.();
// Shown inside the lesson page (?embed=1): tell the page our height, follow its light/dark switch.
if(EMBED){const say=()=>parent.postMessage({saSheetHeight:Math.ceil(document.body.getBoundingClientRect().height)},location.origin);const hr=new ResizeObserver(say);hr.observe(document.body);say();
 // One part at a time, so the lesson page stays short.
 const ids=[...PARTS.map(p=>p.id),'finish'],show=id=>{ids.forEach(i=>$('#'+i).hidden=i!=id);$$('#links a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')=='#'+id))};
 $$('#links a').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.getAttribute('href').slice(1))});
 PARTS.forEach((p,i)=>{const n=document.createElement('button');n.className='again next';n.textContent=i<PARTS.length-1?'Next part: '+PARTS[i+1].t:'See practice result';n.onclick=()=>{show(ids[i+1]);$('nav').scrollIntoView();$('#links').children[i+1].scrollIntoView({block:'nearest',inline:'center'})};$('#'+p.id+' .in').append(n)});
 $('#reset').addEventListener('click',()=>{if(!arm)show(ids[0])});show(ids[0])}
addEventListener('storage',e=>{if(e.key=='sa-theme'){const t=e.newValue;t=='light'||t=='dark'?document.documentElement.setAttribute('data-theme',t):document.documentElement.removeAttribute('data-theme')}});
}
window.Sheet={$,T,svg,ln,pt,tx,tk,hd,seg,scene,slide,at,arc,sq,fan,lab,turn,steps,trans,track,tri,triAngles,triType,triBox,poly,polyAngles,quadType,parFix,rnd,C,neg,plane,shape,mirror,move,frac,line,rtri,fit,circ,ringBox,planeBox,run};
})();
