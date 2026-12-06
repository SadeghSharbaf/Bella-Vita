import { points } from "./model.js";

// The demo club starts with Gold membership and unlocks Platinum at the
// existing 2,500-point target. Using a reward spends credit, not seniority.
export const platinumThreshold = 2500;

export function loyaltySnapshot(db) {
  const earned = db.ledger.reduce((total, tx) => total + Math.max(0, tx.points), 0);
  return {
    spendable: points(db),
    earned,
    remaining: Math.max(0, platinumThreshold - earned),
    platinum: earned >= platinumThreshold,
  };
}
