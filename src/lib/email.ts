import "server-only";

// Sends sign-up emails through Resend (resend.com). If RESEND_API_KEY isn't set, emails are skipped
// and sign-ups still save normally. Email problems never block a sign-up.

const FROM = process.env.EMAIL_FROM || "Locked and Stocked <info@lockedandstocked.com>";
const NOTIFY = process.env.NOTIFY_EMAIL || "lockedandstockedinc@gmail.com";
const REPLY_TO = process.env.EMAIL_REPLY_TO || "lockedandstockedinc@gmail.com";
const SITE = "https://www.lockedandstocked.com";

type Row = Record<string, unknown>;

const esc = (v: unknown) =>
  String(Array.isArray(v) ? v.join(", ") : v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const programNames: Record<string, string> = {
  tutoring: "Tutoring",
  mentorship: "Mentorship",
  boarding: "Boarding school applications",
  summer: "Summer Program",
};
const programs = (v: unknown) => (Array.isArray(v) ? v.map((p) => programNames[p] ?? p).join(", ") : "");

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f4ee;font-family:Arial,Helvetica,sans-serif;color:#161616">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4ee;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="background:#f4d35e;padding:22px 28px;font-family:Georgia,serif;font-size:22px;font-weight:bold;letter-spacing:1px">LOCKED AND STOCKED</td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.6">${body}</td></tr>
<tr><td style="background:#161616;color:#ffffff;padding:18px 28px;font-size:12px;letter-spacing:1px">
UNLOCKING POTENTIAL. STOCKING THE FUTURE.<br><a href="${SITE}" style="color:#f4d35e">lockedandstocked.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

function table(rows: [string, unknown][]) {
  return `<table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:14px;width:100%">${rows
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="border-bottom:1px solid #eee;color:#595959;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="border-bottom:1px solid #eee">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

async function send(to: string[], subject: string, html: string, replyTo = REPLY_TO) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email] RESEND_API_KEY not set; skipped "${subject}"`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to, subject, html, reply_to: replyTo }),
    });
    if (!res.ok) console.error(`[email] "${subject}" failed: ${res.status} ${await res.text()}`);
  } catch (err) {
    console.error(`[email] "${subject}" failed`, err);
  }
}

export async function sendStudentEmails(r: Row) {
  const student = `${r.student_first_name} ${r.student_last_name}`;
  const to = [r.guardian_email, r.student_email].filter((e): e is string => typeof e === "string" && e.length > 0);

  const thanks = layout(`
<p style="margin-top:0">Hi ${esc(r.guardian_name)},</p>
<p>Thank you for signing up <strong>${esc(student)}</strong> with Locked and Stocked! We're so glad to have you in our family.</p>
<p>We received the sign-up for <strong>${esc(programs(r.programs))}</strong>. A member of our team will reach out within a few days to talk about next steps and match ${esc(r.student_first_name)} with a tutor or mentor.</p>
<p>All of our programs are always free. If you have any questions in the meantime, just reply to this email.</p>
<p style="margin-bottom:0">With gratitude,<br><strong>The Locked and Stocked Team</strong></p>`);

  const alert = layout(`
<p style="margin-top:0"><strong>New student sign-up:</strong> ${esc(student)}</p>
${table([
  ["Submitted by", r.submitted_by],
  ["Grade", r.grade],
  ["School", r.school],
  ["City", r.city],
  ["Programs", programs(r.programs)],
  ["Subjects / goals", r.subjects],
  ["Languages", r.languages],
  ["Parent / guardian", r.guardian_name],
  ["Guardian email", r.guardian_email],
  ["Guardian phone", r.guardian_phone],
  ["Student email", r.student_email],
  ["Heard about us", r.referral_source],
  ["Notes", r.notes],
])}
<p><a href="${SITE}/admin" style="color:#161616;font-weight:bold">Open the staff dashboard →</a></p>`);

  await Promise.all([
    to.length ? send(to, "Thank you for signing up with Locked and Stocked!", thanks) : Promise.resolve(),
    send([NOTIFY], `New student sign-up: ${student}`, alert, typeof r.guardian_email === "string" ? r.guardian_email : REPLY_TO),
  ]);
}

export async function sendTutorEmails(r: Row) {
  const name = `${r.first_name} ${r.last_name}`;
  const formats: Record<string, string> = { in_person: "In person", virtual: "Virtual", either: "Either" };

  const thanks = layout(`
<p style="margin-top:0">Hi ${esc(r.first_name)},</p>
<p>Thank you for applying to become a Locked and Stocked tutor and mentor! We're grateful that you want to help students reach their next milestone.</p>
<p>We received your application for <strong>${esc(programs(r.programs))}</strong>. Our team will email you soon about next steps, including our interview and verification process.</p>
<p>If you have any questions in the meantime, just reply to this email.</p>
<p style="margin-bottom:0">With gratitude,<br><strong>The Locked and Stocked Team</strong></p>`);

  const alert = layout(`
<p style="margin-top:0"><strong>New tutor / mentor application:</strong> ${esc(name)}</p>
${table([
  ["Email", r.email],
  ["Phone", r.phone],
  ["School", r.school],
  ["Graduation year", r.grad_year],
  ["City", r.city],
  ["Format", formats[String(r.format)] ?? r.format],
  ["Hours per week", r.hours_per_week],
  ["Programs", programs(r.programs)],
  ["Subjects", r.subjects],
  ["Languages", r.languages],
  ["Why they want to help", r.motivation],
  ["Heard about us", r.referral_source],
])}
<p><a href="${SITE}/admin?tab=tutors" style="color:#161616;font-weight:bold">Open the staff dashboard →</a></p>`);

  await Promise.all([
    typeof r.email === "string" ? send([r.email], "Thank you for applying to mentor with Locked and Stocked!", thanks) : Promise.resolve(),
    send([NOTIFY], `New mentor application: ${name}`, alert, typeof r.email === "string" ? r.email : REPLY_TO),
  ]);
}

const portalRole: Record<string, string> = { student: "Student", guardian: "Parent / guardian", tutor: "Tutor / mentor" };

/** Tells the team a new portal account is waiting for approval. */
export async function sendAccountPendingAlert(p: { full_name: string; email: string; role: string; details: string | null }) {
  const html = layout(`
<p style="margin-top:0"><strong>New portal account waiting for approval:</strong> ${esc(p.full_name)}</p>
${table([
  ["Role", portalRole[p.role] ?? p.role],
  ["Email", p.email],
  ["Details they gave", p.details],
])}
<p><a href="${SITE}/admin/accounts" style="color:#161616;font-weight:bold">Review and approve →</a></p>`);
  await send([NOTIFY], `Portal account to approve: ${p.full_name}`, html);
}

/** Tells someone their portal account is ready. */
export async function sendAccountApprovedEmail(p: { full_name: string; email: string }) {
  const html = layout(`
<p style="margin-top:0">Hi ${esc(p.full_name)},</p>
<p>Good news: your Locked and Stocked portal account has been approved. You can now log in to see pairings, assignments, documents and feedback.</p>
<p><a href="${SITE}/portal" style="display:inline-block;background:#161616;color:#ffffff;padding:12px 20px;text-decoration:none;font-weight:bold;letter-spacing:1px">LOG IN TO THE PORTAL</a></p>
<p style="margin-bottom:0">With gratitude,<br><strong>The Locked and Stocked Team</strong></p>`);
  await send([p.email], "Your Locked and Stocked portal account is ready", html);
}

type PairStudent = {
  id: string;
  student_first_name: string;
  student_last_name: string;
  grade: string;
  school: string | null;
  city: string;
  programs: string[];
  subjects: string | null;
  languages: string | null;
  guardian_name: string;
  guardian_email: string;
  guardian_phone: string | null;
  student_email: string | null;
};
type PairTutor = { first_name: string; last_name: string; email: string; school: string; subjects: string | null; languages: string | null };

/** Introduces a newly paired student (and their family) and tutor to each other. */
export async function sendPairingEmails(s: PairStudent, t: PairTutor) {
  const student = `${s.student_first_name} ${s.student_last_name}`;
  const tutor = `${t.first_name} ${t.last_name}`;
  const family = [s.guardian_email, s.student_email].filter((e): e is string => !!e && e.includes("@"));

  const toFamily = layout(`
<p style="margin-top:0">Hi ${esc(s.guardian_name || s.student_first_name)}${s.guardian_name ? ` and ${esc(s.student_first_name)}` : ""},</p>
<p>Great news: <strong>${esc(s.student_first_name)}</strong> has been matched with a Locked and Stocked tutor and mentor!</p>
${table([
  ["Tutor / mentor", tutor],
  ["School", t.school],
  ["Email", t.email],
  ["Subjects", t.subjects],
  ["Languages", t.languages],
])}
<p>${esc(t.first_name)} will reach out soon to set up your first session. You can also email them directly at <a href="mailto:${esc(t.email)}" style="color:#161616">${esc(t.email)}</a>.</p>
<p>Assignments, documents and feedback will live in the Locked and Stocked portal. If you don't have an account yet, create one and we'll approve it.</p>
<p><a href="${SITE}/portal" style="display:inline-block;background:#161616;color:#ffffff;padding:12px 20px;text-decoration:none;font-weight:bold;letter-spacing:1px">OPEN THE PORTAL</a></p>
<p style="margin-bottom:0">With gratitude,<br><strong>The Locked and Stocked Team</strong></p>`);

  const toTutor = layout(`
<p style="margin-top:0">Hi ${esc(t.first_name)},</p>
<p>Thank you for mentoring with Locked and Stocked! You've been paired with a new student: <strong>${esc(student)}</strong>.</p>
${table([
  ["Grade", s.grade],
  ["School", s.school],
  ["City", s.city],
  ["Programs", programs(s.programs)],
  ["Subjects / goals", s.subjects],
  ["Languages", s.languages],
  ["Parent / guardian", s.guardian_name],
  ["Family email", s.guardian_email],
  ["Family phone", s.guardian_phone],
  ["Student email", s.student_email],
])}
<p>Please reach out to the family within the next few days to introduce yourself and schedule your first session. Remember to include the parent or guardian on messages.</p>
<p><a href="${SITE}/portal/students/${s.id}" style="display:inline-block;background:#161616;color:#ffffff;padding:12px 20px;text-decoration:none;font-weight:bold;letter-spacing:1px">OPEN ${esc(s.student_first_name.toUpperCase())}'S PORTAL PAGE</a></p>
<p style="margin-bottom:0">With gratitude,<br><strong>The Locked and Stocked Team</strong></p>`);

  await Promise.all([
    family.length ? send(family, `${s.student_first_name} has been matched with a tutor!`, toFamily) : Promise.resolve(),
    send([t.email], `You've been paired with ${student}`, toTutor),
  ]);
}
