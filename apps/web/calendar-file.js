import { getService, branches, staff } from "./catalogue.js";
const escapeText = (value) =>
  String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
const compact = (date) =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
// Business hours are daytime in Rome, away from the ambiguous clock-change hour.
export function calendarEvent(a, lang = "it", now = new Date()) {
  const noon = new Date(a.date + "T12:00:00Z");
  const localHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(noon),
  );
  const utc =
    Date.parse(a.date + "T00:00:00Z") +
    (a.start - (localHour - 12) * 60) * 60000;
  const service = getService(a.service);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bella Vita//Design Preview//IT",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + a.id + "@bellavita.example",
    "DTSTAMP:" + compact(now),
    "DTSTART:" + compact(new Date(utc)),
    "DTEND:" + compact(new Date(utc + service.duration * 60000)),
    "SUMMARY:" + escapeText(service[lang]),
    "LOCATION:" + escapeText(branches[a.branch]),
    "DESCRIPTION:" +
      escapeText("Bella Vita · " + staff[a.staff].name + " · Demo"),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
