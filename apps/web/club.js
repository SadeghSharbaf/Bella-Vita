import { amount, branchArt, btn, db, dual, esc, icon, t, tierLabel } from "./ui.js";
import { customers, rewards } from "./model.js";
import { picture } from "./photographs.js";
import { loyaltySnapshot, platinumThreshold } from "./loyalty.js";
import { clubCopy } from "./club-copy.js";

const member = { name: customers[0], number: "BV · 0024" };
const c = key => dual(clubCopy[key]);
const number = value => value.toLocaleString(db.lang === "en" ? "en-GB" : "it-IT");

function cardFace(account, presenting = false) {
  const tier = tierLabel(account);
  const field = presenting ? t("balance") : c("number");
  const value = presenting ? number(account.spendable) + " " + t("points") : member.number;
  return `<span class="bv-card">
    <span class="bv-engraving" aria-hidden="true">${branchArt}</span>
    <span class="bv-card-top"><span class="bv-wordmark">Bella Vita.</span><span class="bv-card-tier">${icon("crown",15)}${tier}</span></span>
    <span class="bv-card-script">Club</span>
    <span class="bv-card-foot"><span><small>${t("holder")}</small><strong>${esc(member.name)}</strong></span>
    <span><small>${field}</small><strong>${value}</strong></span></span>
  </span>`;
}

function accountSummary(account) {
  const progress = account.platinum ? c("reached") : number(account.remaining) + " " + c("remaining");
  return `<section class="bv-account" aria-labelledby="bv-account-heading">
    <h2 id="bv-account-heading">${c("pointsTitle")}</h2>
    <dl><div class="bv-spendable"><dt>${c("spendable")}</dt><dd id="points-balance">${number(account.spendable)}</dd></div>
      <div class="bv-earned"><dt>${c("lifetime")}</dt><dd id="lifetime-earned">${number(account.earned)}</dd></div></dl>
    <progress id="club-progress" max="${platinumThreshold}" value="${Math.min(platinumThreshold, account.earned)}"
       aria-label="${esc(c("lifetime"))}" aria-valuetext="${esc(progress)}"></progress>
    <p class="bv-remaining">${progress}</p>
  </section>`;
}

function rewardList(account) {
  const rewardIcons = {r1:"massage", r2:"face", r3:"leaf"};
  return `<section class="bv-rewards"><h2>${c("rewardTitle")}</h2><ul>${rewards.map(reward => {
    const used = db.ledger.some(tx => tx.key === reward.key);
    const available = !used && account.spendable >= reward.cost;
    const label = t(used ? "used" : available ? "redeem" : "unavailable");
    const name = t(reward.key);
    const attributes = `data-id="${reward.key}" aria-label="${esc(label + " · " + name)}"${available ? "" : " disabled"}`;
    return `<li><span class="bv-reward-mark">${icon(rewardIcons[reward.key],21)}</span>
      <div><h3>${name}</h3><span>${number(reward.cost)} ${t("points")}</span></div>
      ${btn("reward",label,"bv-reward-action",attributes)}</li>`;
  }).join("")}</ul></section>`;
}

function movements() {
  const rows = [...db.ledger].reverse().map(tx => {
    const value = (tx.points > 0 ? "+" : "") + number(tx.points);
    return `<div><dt>${esc(t(tx.key))}</dt><dd>${value}</dd></div>`;
  });
  return `<details class="bv-history"><summary>${t("history")}${icon("chev",17)}</summary><dl>${rows.join("")}</dl></details>`;
}

export function membership() {
  const account = loyaltySnapshot(db);
  const label = esc(c("viewCard") + " · " + member.name + " · " + member.number);
  return `<article class="bv-club"><header class="bv-club-title"><span class="folio-label">${t("personal")}</span><h1>Bella Vita <em>Club.</em></h1></header>
    <div class="bv-club-spread">
      <div class="bv-card-entry"><button class="bv-pass-trigger" type="button" data-action="member-code" aria-haspopup="dialog" aria-label="${label}">
        ${cardFace(account)}<span class="bv-present">${icon("wallet",18)}${c("viewCard")}${icon("next",15)}</span></button></div>
      <div class="bv-point-column">${accountSummary(account)}${movements()}</div></div>
    <div class="bv-club-benefits">${rewardList(account)}
      <aside class="bv-club-extras"><section class="bv-gift"><div class="bv-gift-image">
        ${picture("gift", db.lang, { sizes:"(min-width:800px) 18vw, 35vw" })}</div>
        <div><span class="folio-label">${t("gift")}</span><h2>${t("giftTitle")}</h2><p>${t("credit")}<br><b>${amount(5000)}</b></p></div></section>
        <section class="bv-offer"><h3>${t("yourBenefits")}</h3><p>${t("offerText")}</p></section>
      </aside></div>
  </article>`;
}

export function credentialBody() {
  const account = loyaltySnapshot(db);
  return `<div class="bv-credential">
    ${cardFace(account, true)}
    <div class="bv-code-block"><span>${c("number")}</span><strong>${member.number}</strong></div>
    <p class="bv-demo-label">${icon("user",16)}${c("localCredential")}</p><p class="bv-demo-note">${c("previewHint")}</p>
  </div>`;
}
