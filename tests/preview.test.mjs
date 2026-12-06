import test from "node:test";
import assert from "node:assert/strict";
import {
  TODAY,
  seed,
  clientVisits,
  addDays,
  freeSlots,
  createBooking,
  points,
  redeem,
  money,
  customers,
} from "../apps/web/model.js";
import {
  getService,
  treatments,
  staff,
  branches,
} from "../apps/web/catalogue.js";
import { copy } from "../apps/web/locales.js";

test("seed is deterministic and all appointment references resolve", () => {
  const db = seed();
  assert.deepEqual(db, seed());
  assert.equal(treatments.length, 24);
  assert.equal(customers.length, 50);
  assert.equal(staff.length, 8);
  assert.equal(branches.length, 2);
  assert.equal(db.appointments.length, 150);
  for (const a of db.appointments) {
    const s = getService(a.service);
    assert.ok(customers[a.customer]);
    assert.equal(staff[a.staff].branch, a.branch);
    assert.ok(staff[a.staff].cats.includes(s.cat));
    assert.ok(Number.isInteger(s.cents));
  }
});
test("local booking rechecks the specialist and reserves the entire treatment", () => {
  const db = seed(),
    s = getService("s1"),
    date = addDays(TODAY, 7);
  const slot = freeSlots(db, s, 0, "any", date)[0];
  const draft = {
    service: s.id,
    branch: 0,
    person: slot.staff,
    date,
    start: slot.start,
  };
  const a = createBooking(db, draft);
  assert.ok(a);
  assert.ok(clientVisits(db).includes(a));
  assert.equal(createBooking(db, draft), null);
  assert.ok(
    !freeSlots(db, s, 0, slot.staff, date).some(
      (x) =>
        x.start < a.start + s.duration + 10 &&
        x.start + s.duration + 10 > a.start,
    ),
  );
  a.status = "cancelled";
  assert.ok(createBooking(db, draft));
});
test("preview respects capabilities, review horizon, notice, breaks and closing", () => {
  const db = seed(),
    s = getService("s2");
  assert.deepEqual(freeSlots(db, s, 0, 2, TODAY), []);
  assert.deepEqual(freeSlots(db, s, 0, "any", addDays(TODAY, -1)), []);
  assert.deepEqual(freeSlots(db, s, 0, "any", addDays(TODAY, 61)), []);
  for (const x of freeSlots(db, s, 0, "any", TODAY)) {
    assert.ok(x.start >= 660);
    assert.ok(x.start >= 840 || x.start + s.duration + 10 <= 780);
    assert.ok(x.start + s.duration + 10 <= 1140);
  }
});
test("ledger prevents duplicate or unaffordable redemptions", () => {
  const db = seed();
  assert.equal(redeem(db, "r3"), false);
  assert.equal(redeem(db, "r1"), true);
  assert.equal(redeem(db, "r1"), false);
  assert.equal(points(db), 900);
});
test("paired language keys and Italian money format", () => {
  for (const [key, pair] of Object.entries(copy)) {
    assert.equal(pair.length, 2, key);
    assert.ok(pair.every(Boolean), key);
  }
  assert.equal(money(4500, "it"), "€45,00");
});

test("rescheduling retains the appointment identity, rechecks staff conflicts and rejects cancelled records", () => {
  const db = seed();
  const current = clientVisits(db)[0];
  const count = db.appointments.length;
  const date = addDays(TODAY, 5);
  const service = getService(current.service);
  const open = freeSlots(db, service, current.branch, current.staff, date)[0];
  const draft = {
    editingId: current.id,
    service: current.service,
    branch: current.branch,
    person: String(current.staff),
    date,
    start: open.start,
  };
  const moved = createBooking(db, draft);
  assert.equal(moved.id, current.id);
  assert.equal(current.date, date);
  assert.equal(db.appointments.length, count);
  assert.ok(
    !freeSlots(db, service, current.branch, current.staff, date).some(
      (x) => x.start === open.start,
    ),
  );
  const before = { ...current };
  assert.equal(createBooking(db, { ...draft, start: 0 }), null);
  assert.deepEqual(current, before);
  current.status = "cancelled";
  assert.equal(createBooking(db, draft), null);
  assert.equal(current.status, "cancelled");
});
