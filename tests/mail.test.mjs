import assert from "node:assert/strict";

function Mail_dedupeEmails_(emails) {
  const seen = {};
  const out = [];
  (emails || []).forEach((email) => {
    const clean = String(email || "").trim().toLowerCase();
    if (!clean || seen[clean]) return;
    seen[clean] = true;
    out.push(clean);
  });
  return out;
}

function Mail_teacherRecipientsForJob_(job, teachers) {
  const recipients = [];
  if (job && job.teacher_email) recipients.push(job.teacher_email);
  if (job && job.class) {
    (teachers || []).forEach((teacher) => {
      if (teacher.class && teacher.class === job.class) recipients.push(teacher.email);
    });
  }
  return Mail_dedupeEmails_(recipients);
}

function Mail_issueSummary_(job) {
  const issues = (job && job.issues) || [];
  if (!issues.length) return "";
  const titles = issues.slice(0, 3).map((issue) => {
    if (typeof issue === "string") return issue.replace(/_/g, " ").toLowerCase();
    if (issue && issue.title) return String(issue.title);
    if (issue && issue.code) return String(issue.code).replace(/_/g, " ").toLowerCase();
    return "";
  }).filter(Boolean);
  return titles.join("; ");
}

function Mail_linkBlock_(dashboardUrl, siteUrl) {
  const lines = [];
  if (dashboardUrl) lines.push("Dashboard: " + dashboardUrl);
  if (siteUrl) lines.push("Google Site: " + siteUrl);
  return lines.length ? lines.join("\n") : "(deploy to get a dashboard link)";
}

function Mail_templateBody_(audience, eventKey, job, dashboardUrl, siteUrl) {
  const title = job.title || job.id || "your job";
  const dashboard = Mail_linkBlock_(dashboardUrl, siteUrl);
  const issueSummary = Mail_issueSummary_(job);
  const reviewer = job.reviewer_email || "the technician";
  const studentName = job.student_name || "there";
  const studentLine = job.student_name || job.student_email || "The student";
  let subject = "";
  let body = "";

  if (audience === "student") {
    subject = "[DT Fab] " + title + " — " + eventKey;
    if (eventKey === "needs_fix") {
      body =
        "Hi " + studentName + ",\n\n" +
        reviewer + " has returned \"" + title + "\" for revision before it can move forward.\n" +
        (issueSummary ? "Main issue focus: " + issueSummary + ".\n" : "") +
        "Open the dashboard to see the marked preview, issue cards, and next steps.\n\n" +
        dashboard + "\n\n— VSA DT Workshop";
    }
    return { subject, body };
  }

  subject = "[DT Fab] " + title + " — " + eventKey;
  if (eventKey === "resubmission") {
    body =
      "Hi,\n\n" +
      studentLine + " has resubmitted \"" + title + "\" after making revisions.\n" +
      "This is a coaching update only — the workshop technicians still handle the review decision.\n\n" +
      dashboard + "\n\n— VSA DT Workshop";
  } else if (eventKey === "special_request_submitted") {
    body =
      "Hi,\n\n" +
      studentLine + " has submitted \"" + title + "\" as a Special Request and listed you as the sponsoring teacher.\n" +
      "The workshop team will still handle the technical review, but you may want to keep an eye on the student's progress.\n\n" +
      dashboard + "\n\n— VSA DT Workshop";
  }
  return { subject, body };
}

export default {
  "Mail_teacherRecipientsForJob_: includes class teacher and sponsor, de-duplicated"() {
    const teachers = [
      { email: "ms.ng@demo.school", class: "9D-DT" },
      { email: "mr.chan@demo.school", class: "10A-DT" },
    ];
    const job = { class: "9D-DT", teacher_email: "MS.NG@demo.school" };
    assert.deepEqual(Mail_teacherRecipientsForJob_(job, teachers), ["ms.ng@demo.school"]);
  },

  "Mail_teacherRecipientsForJob_: includes sponsor outside Users sheet"() {
    const teachers = [{ email: "ms.ng@demo.school", class: "9D-DT" }];
    const job = { class: "9D-DT", teacher_email: "external.teacher@partner.school" };
    assert.deepEqual(
      Mail_teacherRecipientsForJob_(job, teachers),
      ["external.teacher@partner.school", "ms.ng@demo.school"]
    );
  },

  "Mail_issueSummary_: summarizes first three issue codes safely"() {
    const job = { issues: ["LC_PIXEL_LAYER_FOUND", { code: "LC_OPEN_PATHS" }, { title: "Filename unclear" }, "EXTRA_IGNORED"] };
    assert.equal(
      Mail_issueSummary_(job),
      "lc pixel layer found; lc open paths; Filename unclear"
    );
  },

  "Mail_linkBlock_: prefers dashboard and includes optional Google Site"() {
    assert.equal(
      Mail_linkBlock_("https://dashboard.example", "https://sites.google.com/example"),
      "Dashboard: https://dashboard.example\nGoogle Site: https://sites.google.com/example"
    );
  },

  "Mail_templateBody_: student needs_fix email mentions marked preview and issue focus"() {
    const msg = Mail_templateBody_("student", "needs_fix", {
      title: "Celtic knot wall piece",
      student_name: "Maya",
      reviewer_email: "mr.okafor@demo.school",
      issues: ["LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"],
    }, "https://dashboard.example", "");
    assert.ok(msg.body.includes("marked preview"));
    assert.ok(msg.body.includes("lc pixel layer found"));
  },

  "Mail_templateBody_: teacher resubmission email does not claim teacher approval"() {
    const msg = Mail_templateBody_("teacher", "resubmission", {
      title: "Celtic knot wall piece",
      student_name: "Maya Iqbal",
    }, "https://dashboard.example", "");
    assert.ok(msg.body.includes("technicians still handle the review decision"));
    assert.ok(!msg.body.includes("awaiting your approval"));
  },

  "Mail_templateBody_: special request sponsor email frames teacher as sponsor only"() {
    const msg = Mail_templateBody_("teacher", "special_request_submitted", {
      title: "Exhibition sign",
      student_name: "Theo Lind",
    }, "https://dashboard.example", "");
    assert.ok(msg.body.includes("sponsoring teacher"));
    assert.ok(msg.body.includes("workshop team will still handle the technical review"));
  },
};
