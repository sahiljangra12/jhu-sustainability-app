// Canvas deadlines from the calendar (.ics) file a student downloads from Canvas. Read on the device only.
// API is the small Netlify helper that sends deadline notifications.
(() => {
"use strict";
const API = location.hostname.endsWith("netlify.app") || location.hostname === "localhost" && location.port === "8888"
  ? "" : "https://blue-jay-buddy.netlify.app";

const unfold = ics => ics.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
const txt = s => (s || "").replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim();
// Canvas sends assignment times in UTC ("Z"). All-day items count as due at 11:59 PM that day.
function icsDate(v){
  const m = (v || "").match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/);
  if (!m) return null;
  if (!m[4]) return new Date(+m[1], m[2] - 1, +m[3], 23, 59);
  return m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}
const shortCourse = c => { const m = (c || "").match(/([A-Z]{2})\.?(\d{3})\.?(\d{3})/); return m ? `${m[1]}.${m[2]}.${m[3]}` : (c || "").split(/\s+/).slice(0, 3).join(" "); };

function parseICS(ics){
  if (!/BEGIN:VCALENDAR/.test(ics)) throw new Error("That isn't a calendar file. Open the Calendar Feed link in Canvas and choose the .ics file it downloads.");
  const out = [];
  unfold(ics).split("BEGIN:VEVENT").slice(1).forEach(block => {
    const get = k => { const m = block.match(new RegExp("^" + k + "(?:;[^:\\n]*)?:(.*)$", "m")); return m ? m[1].trim() : ""; };
    const summary = txt(get("SUMMARY")), uid = get("UID"), url = get("URL");
    const due = icsDate(get("DTSTART"));
    if (!summary || !due) return;
    const cm = summary.match(/^(.*?)\s*\[([^\]]+)\]\s*$/); // Canvas: "Homework 3 [EN.553.613.01.FA26 ...]"
    const assignment = /assignment/i.test(uid + url) || /\b(due|quiz|exam|homework|hw|project|lab|essay|report|midterm|final|problem set|pset)\b/i.test(summary);
    out.push({ uid: uid || summary + due.toISOString(), title: cm ? cm[1] : summary, course: shortCourse(cm ? cm[2] : ""), due: due.toISOString(), url, assignment, src: "canvas" });
  });
  return out.sort((a, b) => new Date(a.due) - new Date(b.due));
}

window.BJB_CANVAS = { parseICS, API };
})();
