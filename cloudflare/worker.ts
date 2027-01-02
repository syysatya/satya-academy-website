import { handleReports } from "./reports";
import { handlePayroll } from "./payroll";
import { handleTeacherPayment } from "./teacher-payment";
import { handleTeacherFeedback } from "./teacher-feedback";
import { handleRevenue } from "./revenue";
import { handleKpis } from "./kpis";
import { classAiQueue, handleClassAi } from "./class-ai";
import { cleanClassVideos, handleClassVideo } from "./class-video";
import { handleInkMath } from "./ink-math";
import { handleFrameCheck, handleGdocPdf } from "./frame-check";
import { handleNotebook } from "./notebook";
import { handleOffers } from "./offers";
import { handleParentPortal } from "./parent-portal";
import { handleReport } from "./student-profile";
import { handlePlanTemplates } from "./plan-templates";
import { homeworkReminders } from "./notifications";
import { classReminders, adminDailySummary, handlePush } from "./reminders";
import { handleClassPrep } from "./class-prep";
import { handleChat } from "./chat";
import { handleBugs } from "./bugs";
import { handleProduct } from "./product";
import { handleWorksheets } from "./worksheets";
import { handleWorksheetLibrary } from "./worksheet-library";
import { handleLearnSheets, sheetsOn } from "./learn-sheets";
import { handleSessionLinks } from "./session-links";
import { handleClassOptions } from "./class-options";
import { handleQuickSessions } from "./quick-sessions";
import { autoNoShows } from "./attendance";
import { classMirror } from "./class-mirror";
import { handleLibrary } from "./library";
import { handlePlatform } from "./platform";
import { handleHome } from "./home";
import { cleanSignupLinks, handleSignup } from "./signup";
import { handlePractice } from "./practice";
import { handleCurriculum } from "./curriculum";
import { handleLearn } from "./learn";
import { handleStudy } from "./study";
import { handleLessonActivity } from "./lesson-activity";
import { handleCourseWork } from "./course-work";
import { handleLabs } from "./labs";
import { handleBuilder } from "./builder";
import { handleCoursePacks } from "./course-packs";
import { handleCourseCopy } from "./course-copy";
import { handleClasses } from "./classes";
import { handleReschedule } from "./reschedule";
import { handleBank } from "./bank";
import { handleFlags } from "./flags";
import { handleQuiz } from "./quiz";
import { handleSat } from "./sat-api";
import { handleClassBoard } from "./class-board";
import { handleTeachers } from "./teachers";
import { handleTeacherProfile } from "./teacher-profile";
import { handleAvailability } from "./availability";
import { handleClassLog } from "./classlog";
import { handleTopicHomework } from "./topic-homework";
import { handleHomework } from "./homework";
import { handleNotifications } from "./notifications";
import { handleBookings } from "./bookings";
import { handleBilling } from "./billing";
import { handlePayments, lowBalanceAlerts } from "./payments";
import { handleReviews } from "./reviews";
import { handleRooms } from "./rooms";
import { teacherAlert, parentEmail } from "./notify";
import { handleTrials } from "./trials";
import { handleStudentManage } from "./student-manage";
import { handleEnroll } from "./enroll";
import { handleViewAs, viewAsBlocked } from "./viewas";
// The live study rooms for Math Tools. Cloudflare needs the room class exported from this file.
export { ToolRoom } from "./rooms";
// Live class boards: one shared whiteboard per class (cloudflare/class-board.ts).
export { ClassBoard } from "./class-board";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  FILES: R2Bucket;
  ROOMS: DurableObjectNamespace; // live study rooms for Math Tools (cloudflare/rooms.ts)
  BOARDS: DurableObjectNamespace; // live class boards (cloudflare/class-board.ts)
  TURNSTILE_SECRET: string;
  SETUP_TOKEN?: string;
  ALLOWED_ORIGIN?: string;
  AI?: Ai; // Workers AI: class summaries from a pasted transcript, and class recording transcription/analysis (class-ai.ts)
  ANTHROPIC_API_KEY?: string; // secret: switches on AI marking of written practice answers
  AI_MODEL?: string;          // optional: which Claude model marks answers
  AI_DAILY_LIMIT?: string;    // optional: AI markings per student per day (default 20)
  GOOGLE_CLIENT_ID?: string;  // Google sign-in client id (public, not a secret). Empty: the Google button is hidden (signup.ts)
  SIGNUP_EMAIL?: SendEmail;   // test site only: sign-up emails, while every other email there stays off
  EMAIL?: SendEmail;          // Cloudflare Email Service: alert emails (cloudflare/notify.ts)
  RAZORPAY_KEY_ID?: string;          // secret: Razorpay API key id (payments.ts)
  RAZORPAY_KEY_SECRET?: string;      // secret: Razorpay API key secret
  RAZORPAY_WEBHOOK_SECRET?: string;  // secret: Razorpay webhook secret
  REALTIME_APP_ID?: string;          // secret: Cloudflare Realtime SFU app id (live-av.ts)
  REALTIME_APP_SECRET?: string;      // secret: Cloudflare Realtime SFU app secret
  REALTIME_TURN_KEY_ID?: string;     // optional secret: Realtime TURN key id (strict school/office networks)
  REALTIME_TURN_KEY_TOKEN?: string;  // optional secret: Realtime TURN key token
  CF_ACCOUNT_ID?: string;     // optional secret: Cloudflare account id (admin System health usage numbers)
  CF_API_TOKEN?: string;      // optional secret: token with "Account Analytics: Read" (health.ts)
  LEARN_SHEETS?: string;      // "on" switches on interactive lesson sheets (learn-sheets.ts); staging only for now
  VERSION?: { id: string };   // the running deployment (version_metadata)
  SHEETS_OPEN?: string;       // "on" opens every interactive sheet to every student, for testing (learn-sheets.ts); staging only
  PARENT_EMAILS?: string;     // "on" sends confirmation emails to parents (needs Workers Paid)
}
const allowedOrigins = ["https://satyaacademy.org", "https://www.satyaacademy.org"];
function corsHeaders(origin: string, allowed: string): HeadersInit {
  return {"Access-Control-Allow-Origin": origin || allowed,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
}
function json(body: unknown, status=200, origin="", allowed="https://satyaacademy.org") {
  return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...corsHeaders(origin,allowed)}});
}
function clean(value: unknown,max: number): string { return typeof value==="string"?value.trim().slice(0,max):""; }
async function verifyTurnstile(token: string,secret: string): Promise<boolean> {
  if(!token||!secret)return false;
  const form=new FormData();form.set("secret",secret);form.set("response",token);
  const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:form});
  if(!response.ok)return false;
  const result=await response.json<{success?:boolean}>();return result.success===true;
}
export default {
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    // Every 5 minutes: upcoming-class reminders (cloudflare/reminders.ts). The daily run does the rest.
    if (event.cron === "*/5 * * * *") { ctx.waitUntil(classReminders(env).catch((e) => console.error("Class reminders failed", e)));
      ctx.waitUntil(classAiQueue(env).catch((e) => console.error("Class AI queue failed", e)));
      ctx.waitUntil(classMirror(env).then(() => autoNoShows(env)).catch((e) => console.error("Class mirror / auto no-shows failed", e))); return; }
    ctx.waitUntil(adminDailySummary(env).catch((e) => console.error("Admin summary failed", e)));
    ctx.waitUntil(cleanSignupLinks(env).catch((e) => console.error("Sign-up link cleanup failed", e)));
    ctx.waitUntil(cleanClassVideos(env).catch((e) => console.error("Class video cleanup failed", e)));
    ctx.waitUntil(homeworkReminders(env.DB).catch((e) => console.error("Homework reminders failed", e)));
    ctx.waitUntil(lowBalanceAlerts(env).catch((e) => console.error("Low balance alerts failed", e)));
  },
  async fetch(request: Request,env: Env,ctx: ExecutionContext): Promise<Response> {
    const url=new URL(request.url),origin=request.headers.get("Origin")||"";
    const allowed=env.ALLOWED_ORIGIN||"https://satyaacademy.org";
    const originAllowed=!origin||origin===allowed||allowedOrigins.includes(origin);
    // Admin "view as" a teacher or student: read-only (cloudflare/viewas.ts).
    const viewOnly=viewAsBlocked(request);
    if(viewOnly)return viewOnly;
    const viewAs=await handleViewAs(request,env);
    if(viewAs)return viewAs;
    if(url.pathname==="/api/health"&&request.method==="GET")return json({ok:true,service:"satya-academy-worker"},200,origin,allowed);
    // Site switches for the pages (public/features.js): interactive sheets are hidden unless LEARN_SHEETS is "on".
    if(url.pathname==="/api/features"&&request.method==="GET")return json({sheets:sheetsOn(env)},200,origin,allowed);
    // Study rooms for Math Tools (start, join with a code, live connection). Before handlePlatform.
    const rooms=await handleRooms(request,env);
    if(rooms)return rooms;
    const home=await handleHome(request,env);
    if(home)return home;
    // Open sign-up: Google or email (website learners), and Admin -> Website sign-ups.
    const signup=await handleSignup(request,env);
    if(signup)return signup;
    // Practice question bank (free units for visitors, progress, AI marking). Returns null for other routes.
    const practice=await handlePractice(request,env);
    if(practice)return practice;
    // Teacher question bank (browse, add, edit, import, coverage). Teacher only.
    const bank=await handleBank(request,env);
    if(bank)return bank;
    // Students flag a question that looks wrong or unclear (logged in only).
    const flags=await handleFlags(request,env);
    if(flags)return flags;
    // Student quiz builder: build, take, resume and review quizzes from the question bank (logged in).
    const quiz=await handleQuiz(request,env);
    if(quiz)return quiz;
    // Digital SAT Math: adaptive practice tests and progress insights.
    const sat=await handleSat(request,env);
    if(sat)return sat;
    // Live class board for the teacher and the students of a class.
    const board=await handleClassBoard(request,env,ctx);
    if(board)return board;
    // Teacher accounts (admin: manage teachers; teachers: their own classes).
    // Class logs (glimpses) and class notes. Before handleTeachers (both use /api/teach/).
    // Notifications for students and parents, and admin announcements.
    const push=await handlePush(request,env); // phone/desktop alerts for class reminders
    if(push)return push;
    const notes=await handleNotifications(request,env);
    if(notes)return notes;
    const report=await handleReport(request,env);
    if(report)return report;
    const plansT=await handlePlanTemplates(request,env);
    if(plansT)return plansT;
    const prep=await handleClassPrep(request,env);
    if(prep)return prep;
    const tfb=await handleTeacherFeedback(request,env); // teacher feedback and photos (before the teacher and parent routes)
    if(tfb)return tfb;
    const tprof=await handleTeacherProfile(request,env); // teaching profiles (before handleTeachers: /api/teach/ and /api/admin/)
    if(tprof)return tprof;
    const lib=await handleLibrary(request,env);
    if(lib)return lib;
    const bugs=await handleBugs(request,env);
    if(bugs)return bugs;
    const product=await handleProduct(request,env);
    if(product)return product;
    const sl=await handleSessionLinks(request,env);
    if(sl)return sl;
    const classOptions=await handleClassOptions(request,env);
    if(classOptions)return classOptions;
    const qs=await handleQuickSessions(request,env);
    if(qs)return qs;
    const ws=await handleWorksheets(request,env);
    if(ws)return ws;
    const wsl=await handleWorksheetLibrary(request,env);
    if(wsl)return wsl;
    const lsh=await handleLearnSheets(request,env,ctx);
    if(lsh)return lsh;
    const chat=await handleChat(request,env);
    if(chat)return chat;
    const ghw=await handleHomework(request,env); // homework a teacher gave, with its status
    if(ghw)return ghw;
    const thw=await handleTopicHomework(request,env); // homework from a course topic (before the teacher and student routes)
    if(thw)return thw;
    const classlog=await handleClassLog(request,env);
    if(classlog)return classlog;
    // Teacher availability (weekly hours, time off, extra hours). Before handleTeachers (both use /api/teach/).
    const availability=await handleAvailability(request,env);
    if(availability) return availability;
    // Trial requests and demo classes (/api/admin/trials, /api/teach/demos). Before handleTeachers (both use /api/teach/).
    // Student enrollment forms (/api/admin/enrollments, /api/enrollment/<token>).
    // Admin → Students → Manage (one screen per student), delete, duplicate check.
    const manage=await handleStudentManage(request,env);
    if(manage)return manage;
    const enroll=await handleEnroll(request,env);
    if(enroll)return enroll;
    const trials=await handleTrials(request,env);
    if(trials)return trials;
    // Teacher payroll and payslips. Before handleTeachers (both use /api/teach/).
    const payroll=await handlePayroll(request,env);
    if(payroll)return payroll;
    const tpay=await handleTeacherPayment(request,env); // UPI or bank details of hired teachers
    if(tpay)return tpay;
    const teachers=await handleTeachers(request,env);
    if(teachers)return teachers;
    // Curriculum planning and progress share the existing student/course records.
    const curriculum=await handleCurriculum(request,env);
    if(curriculum)return curriculum;
    // Lesson pages and topic mastery quizzes.
    const learn=await handleLearn(request,env,ctx);
    if(learn)return learn;
    // Notes, bookmarks, quiz history and search on lesson pages.
    const study=await handleStudy(request,env);
    if(study)return study;
    // Calculus II: lesson activity, chapter progress and the content status page.
    const activity=await handleLessonActivity(request,env);
    if(activity)return activity;
    // Weighted grades, assessments and certificates; DAX and Power Query practice labs.
    const work=await handleCourseWork(request,env);
    if(work)return work;
    const labs=await handleLabs(request,env);
    if(labs)return labs;
    // Teacher course builder (units, lesson editor, images, archive) and lesson images.
    const packs=await handleCoursePacks(request,env);
    if(packs) return packs;
    const copied=await handleCourseCopy(request,env);
    if(copied) return copied;
    const builder=await handleBuilder(request,env);
    if(builder)return builder;
    // Students asking to move a class, teacher approval, and the Google script moving it. Before handleClasses.
    // Make-up and extra classes students book (teacher approves, the Google script creates the event).
    // Billing, invoices and parent accounts.
    // Parent feedback links and homepage reviews.
    const reviews=await handleReviews(request,env);
    if(reviews)return reviews;
    // Admin → Class AI: recordings' AI analyses, transcripts, possible violations.
    // Class board: handwriting -> LaTeX (Workers AI vision).
    const inkMath=await handleInkMath(request,env);
    if(inkMath)return inkMath;
    const frameCheck=await handleFrameCheck(request,env);
    if(frameCheck)return frameCheck;
    const gdocPdf=await handleGdocPdf(request,env);
    const notebook=await handleNotebook(request,env);
    if(notebook)return notebook;
    if(gdocPdf)return gdocPdf;
    // Class video for revision. Before the parent routes (shares /api/parent/).
    const classVideo=await handleClassVideo(request,env,ctx);
    if(classVideo)return classVideo;
    const classAi=await handleClassAi(request,env);
    if(classAi)return classAi;
    const reports=await handleReports(request,env);
    if(reports)return reports;
    const revenue=await handleRevenue(request,env);
    if(revenue)return revenue;
    const kpis=await handleKpis(request,env);
    if(kpis)return kpis;
    const offers=await handleOffers(request,env);
    if(offers)return offers;
    // Payments: packages, quotes, Razorpay, receipts, class balances. Before the parent routes (shares /api/parent/).
    const payments=await handlePayments(request,env);
    if(payments) return payments;
    const parentPortal=await handleParentPortal(request,env);
    if(parentPortal)return parentPortal;
    const billing=await handleBilling(request,env);
    if(billing)return billing;
    const bookings=await handleBookings(request,env);
    if(bookings)return bookings;
    const reschedule=await handleReschedule(request,env);
    if(reschedule)return reschedule;
    // Class schedule synced from Google Calendar (sync script, teacher Classes tab, student Classes page).
    const classes=await handleClasses(request,env);
    if(classes)return classes;
    // Learning platform (login, courses, homework, files). Returns null for routes handled below.
    const platform=await handlePlatform(request,env);
    if(platform)return platform;
    if(url.pathname!=="/api/trial"&&url.pathname!=="/api/feedback")return env.ASSETS.fetch(request);
    if(!originAllowed)return json({error:"Origin not allowed."},403,origin,allowed);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers:corsHeaders(origin,allowed)});
    if(request.method!=="POST")return json({error:"Method not allowed."},405,origin,allowed);
    if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"Expected JSON."},415,origin,allowed);
    let body: Record<string,unknown>;
    try{body=await request.json();}catch{return json({error:"Invalid request."},400,origin,allowed);}
    if(clean(body.website,200)||clean(body.botField,200))return json({success:true},200,origin,allowed);
    const token=clean(body.turnstileToken,2048);
    if(!(await verifyTurnstile(token,env.TURNSTILE_SECRET)))return json({error:"Spam verification failed. Please retry."},400,origin,allowed);
    try{
      if(url.pathname==="/api/trial"){
        const parentName=clean(body.parent_name,100),email=clean(body.email,200).toLowerCase();
        const phone=clean(body.phone,30),studentName=clean(body.student_name,80),grade=clean(body.grade,80);
        const subject=clean(body.subject,100),curriculum=clean(body.curriculum,100);
        const preferredDate=clean(body.preferred_date,30),preferredWindow=clean(body.preferred_time,100),timezone=clean(body.timezone,80);
        const preferredTime=[preferredDate,preferredWindow,timezone].filter(Boolean).join(" | ").slice(0,200);
        const message=clean(body.message??body.notes,1500),consent=clean(body.parent_consent,10);
        if(!parentName||!/^\S+@\S+\.\S+$/.test(email)||!phone||!studentName||!grade||!subject||consent!=="Yes") // curriculum, date, time and time zone are optional
          return json({error:"Please complete all required fields correctly."},400,origin,allowed);
        const notes=[message,"Parent/guardian consent: Yes"].filter(Boolean).join("\n").slice(0,2000);
        await env.DB.prepare("INSERT INTO trial_requests (parent_name,email,phone,student_name,grade,subject,curriculum,preferred_time,notes) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(parentName,email,phone,studentName,grade,subject,curriculum,preferredTime,notes).run();
        await teacherAlert(env,`New trial request: ${studentName} (${subject})`,[
          "A new free-trial request came in from the website.","",
          `Parent: ${parentName}`,`Email: ${email}`,`WhatsApp / phone: ${phone}`,
          `Student: ${studentName}`,`Grade / level: ${grade}`,`Subject: ${subject}`,
          curriculum?`Curriculum: ${curriculum}`:"",preferredTime?`Preferred time: ${preferredTime}`:"",
          message?`\nNotes:\n${message}`:"","","Reply to this email to write to the parent directly."],email);
        await parentEmail(env,email,"Your free trial request – Satya Academy",
          `Dear ${parentName},\n\nThank you for requesting a free 30-minute trial class for ${studentName} (${subject}).\n\nI will contact you within one working day to confirm a suitable time. If you have any questions, simply reply to this email or message me on WhatsApp at +91 98483 83468.\n\nWarm regards,\nSatya\nSatya Academy`);
        return json({success:true,message:"Trial request received."},201,origin,allowed);
      }
      const name=clean(body.name,100),role=clean(body.role,30),course=clean(body.course,100);
      const rating=Number(body.rating),feedback=clean(body.feedback,3000),permission=body.publish_permission===true;
      if(!name||!feedback||!["Student","Parent"].includes(role)||!Number.isInteger(rating)||rating<1||rating>5)
        return json({error:"Please complete all required feedback fields."},400,origin,allowed);
      await env.DB.prepare("INSERT INTO feedback (name,role,course,rating,feedback,publish_permission) VALUES (?,?,?,?,?,?)")
        .bind(name,role,course,rating,feedback,permission?1:0).run();
      await teacherAlert(env,`New ${role.toLowerCase()} feedback: ${rating}/5`,[`From: ${name} (${role})`,course?`Course: ${course}`:"",`Rating: ${rating}/5`,"",feedback]);
      return json({success:true,message:"Feedback received."},201,origin,allowed);
    }catch(error){
      console.error("Satya Academy API error",error);
      return json({error:"We could not save your request right now. Please try again shortly."},500,origin,allowed);
    }
  }
};
