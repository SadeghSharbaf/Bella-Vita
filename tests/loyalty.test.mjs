import test from "node:test";
import assert from "node:assert/strict";
import { seed, redeem } from "../apps/web/model.js";
import { loyaltySnapshot, platinumThreshold } from "../apps/web/loyalty.js";
import { employeePortraits, portraitAsset, renderPortrait } from "../apps/web/portraits.js";
import { staff } from "../apps/web/catalogue.js";

test("redemption changes spendable points while keeping lifetime earnings and tier progress", () => {
  const db = seed();
  const before = loyaltySnapshot(db);
  assert.deepEqual(before, {spendable:1250, earned:1250, remaining:1250, platinum:false});
  assert.equal(redeem(db, "r1"), true);
  const restored = JSON.parse(JSON.stringify(db));
  assert.deepEqual(loyaltySnapshot(restored), {...before, spendable:900});
  assert.equal(redeem(restored, "r1"), false);
  assert.equal(redeem(restored, "r3"), false);
  assert.deepEqual(loyaltySnapshot(restored), {...before, spendable:900});
});

test("earning enough for Platinum keeps the tier when credit is spent", () => {
  const db = seed();
  db.ledger.push({key:"earned-demo",points:1250});
  assert.equal(redeem(db, "r3"), true);
  assert.deepEqual(loyaltySnapshot(db), {spendable:700, earned:platinumThreshold, remaining:0, platinum:true});
});

test("catalogue staff have a unique actual portrait or an explicit initials fallback", () => {
  assert.equal(staff.length, Object.keys(employeePortraits).length);
  const used = new Set();
  for (const person of staff) {
    const asset = portraitAsset(person.id);
    const markup = renderPortrait(person, "it", {decorative:false});
    if (asset) {
      assert.equal(used.has(asset), false);
      used.add(asset);
      assert.match(markup, /<img /);
    } else {
      assert.match(markup, /Ritratto non disponibile/);
      assert.doesNotMatch(markup, /src=/);
    }
  }
  assert.equal(portraitAsset(0), "specialist");
});
