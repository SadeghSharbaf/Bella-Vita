import { treatments, staff, getService, specialists } from "./catalogue.js";
// A fixed clock gives all review devices the same Italian diary and chart.
export const TODAY = "2026-12-03",
  NOW = 12 * 60;
export function addDays(iso, n) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const clock = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
export const customers = [
  "Giulia Rossi",
  ...Array.from(
    { length: 49 },
    (_, i) =>
      ["Beatrice", "Bianca", "Federica", "Anna", "Teresa", "Lucia", "Marta"][
        i % 7
      ] +
      " " +
      ["Villa", "Riva", "Bruno", "Sala", "Costa", "Serra", "Fontana"][
        Math.floor(i / 7)
      ],
  ),
];
export function seed() {
  const appointments = [];
  for (let i = 0; i < 149; i++) {
    const past = i < 124,
      j = past ? i : i - 124;
    const date = addDays(TODAY, past ? -Math.floor(j / 5) : Math.floor(j / 5));
    const person = staff[(j + Math.floor(j / 5)) % 8];
    const options = treatments.filter((x) => person.cats.includes(x.cat));
    const service = options[(i * 3 + Math.floor(i / 5)) % options.length];
    appointments.push({
      id: "a" + i,
      service: service.id,
      branch: person.branch,
      staff: person.id,
      customer: 1 + ((i * 13) % 49),
      date,
      start:
        past && date === TODAY
          ? 540
          : !past && date === TODAY
            ? 840 + 30 * (j % 5)
            : [540, 630, 690, 840, 960][j % 5],
      status: past ? "completed" : "confirmed",
      paid: past ? service.cents : 0,
    });
  }
  appointments.push({
    id: "giulia-next",
    service: "s1",
    branch: 0,
    staff: 0,
    customer: 0,
    date: addDays(TODAY, 2),
    start: 630,
    status: "confirmed",
    paid: 0,
  });
  return {
    version: 1,
    lang: "it",
    theme: "light",
    branch: 0,
    favorites: [],
    appointments,
    ledger: [{ key: "opening", points: 1250 }],
    read: false,
  };
}
export function clientVisits(db) {
  return db.appointments
    .filter((a) => a.customer === 0 && a.status === "confirmed")
    .sort(chronological);
}
export const chronological = (a, b) =>
  a.date.localeCompare(b.date) || a.start - b.start;
export function freeSlots(db, service, branch, person, date, editingId = null) {
  if (!service || date < TODAY || date > addDays(TODAY, 60)) return [];
  const people = specialists(service, branch).filter(
    (p) => person === "any" || p.id === Number(person),
  );
  const slots = [];
  for (let start = 540; start + service.duration + 10 <= 1140; start += 30) {
    const end = start + service.duration + 10;
    if ((date === TODAY && start < NOW + 60) || (start < 840 && end > 780))
      continue;
    const available = people.find(
      (p) =>
        !db.appointments.some(
          (a) =>
            a.id !== editingId &&
            a.date === date &&
            a.staff === p.id &&
            a.status !== "cancelled" &&
            a.start < end &&
            a.start + getService(a.service).duration + 10 > start,
        ),
    );
    if (available) slots.push({ start, staff: available.id });
  }
  return slots;
}
export function createBooking(db, draft) {
  const original =
    draft.editingId &&
    db.appointments.find(
      (a) =>
        a.id === draft.editingId &&
        a.customer === 0 &&
        a.status === "confirmed" &&
        a.service === draft.service,
    );
  if (draft.editingId && !original) return null;
  const slot = freeSlots(
    db,
    getService(draft.service),
    draft.branch,
    draft.person,
    draft.date,
    original?.id,
  ).find((x) => x.start === draft.start);
  if (!slot) return null;
  const a = {
    id: original?.id ?? crypto.randomUUID(),
    date: draft.date,
    start: slot.start,
    staff: slot.staff,
    service: draft.service,
    branch: draft.branch,
    customer: 0,
    status: "confirmed",
    paid: 0,
  };
  if (original) Object.assign(original, a);
  else db.appointments.push(a);
  db.read = false;
  return a;
}
export const points = (db) => db.ledger.reduce((sum, x) => sum + x.points, 0);
export const rewards = [
  { key: "r1", cost: 350 },
  { key: "r2", cost: 600 },
  { key: "r3", cost: 1800 },
];
export function redeem(db, key) {
  const reward = rewards.find((r) => r.key === key);
  if (
    !reward ||
    points(db) < reward.cost ||
    db.ledger.some((tx) => tx.key === key)
  )
    return false;
  db.ledger.push({ key, points: -reward.cost });
  return true;
}
export const dateFmt = (iso, lang, opts) =>
  new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    timeZone: "Europe/Rome",
    ...opts,
  }).format(new Date(iso + "T12:00:00Z"));
export const money = (cents, lang) =>
  "€" +
  (cents / 100).toLocaleString(lang === "it" ? "it-IT" : "en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
