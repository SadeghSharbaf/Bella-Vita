import test from "node:test";
import assert from "node:assert/strict";
import { calendarEvent } from "../apps/web/calendar-file.js";
const visit = {
  id: "review-1",
  service: "s1",
  staff: 0,
  branch: 0,
  start: 630,
};
const now = new Date("2026-12-03T11:00:00Z");
test("calendar download preserves Rome winter time, duration and identity", () => {
  const text = calendarEvent({ ...visit, date: "2026-12-05" }, "it", now);
  assert.ok(
    text.includes("DTSTART:20261205T093000Z\r\nDTEND:20261205T102000Z"),
  );
  assert.ok(text.includes("UID:review-1@bellavita.example"));
  assert.ok(text.includes("SUMMARY:Rituale Viso Luminosità"));
  assert.ok(text.endsWith("END:VCALENDAR\r\n"));
});
test("calendar export observes the Rome summer offset and chosen language", () => {
  const text = calendarEvent({ ...visit, date: "2027-07-10" }, "en", now);
  assert.ok(text.includes("DTSTART:20270710T083000Z"));
  assert.ok(text.includes("SUMMARY:Radiance Facial Ritual"));
});
