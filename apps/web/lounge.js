import { branches, categories, getService, staff, treatments } from "./catalogue.js";
import { clientVisits, clock, points } from "./model.js";
import { amount, btn, catIcon, categoryRail, date, db, dual, esc, icon, state, t, tierLabel } from "./ui.js";
import { loungeCopy } from "./lounge-copy.js";
import { picture } from "./photographs.js";

const l = (key) => dual(loungeCopy[key]);
const imageKey = (family) => family === "wellness" ? "lifestyle" : family;
const image = (id, opts = {}) => picture(id, db.lang, opts);
const balance = () => points(db).toLocaleString(db.lang === "en" ? "en-GB" : "it-IT");
const nextVisit = () => clientVisits(db)[0];

function favorite(service) {
  const saved = db.favorites.includes(service.id);
  const label = esc(t(saved ? "favRemove" : "favAdd") + " · " + service[db.lang]);
  return btn("favorite", icon("heart", 19), "lh-save" + (saved ? " is-saved" : ""),
    `data-id="${service.id}" aria-pressed="${saved}" aria-label="${label}"`);
}

function treatmentEntry(service, prominent) {
  const name = esc(service[db.lang]);
  return `<article class="lh-treatment ${prominent ? "lh-lead" : ""}">
    <a class="lh-treatment-link" href="#service/${service.id}">
      <span class="lh-treatment-photo">${image(service.photo, { decorative: true })}</span>
      <div class="lh-treatment-info"><span class="lh-caption">${t(service.cat)}</span>
        <h3>${name}</h3>
        <span class="lh-price">${service.duration} min<span aria-hidden="true">·</span><strong>${amount(service.cents)}</strong></span>
      </div>
    </a>
    ${favorite(service)}
  </article>`;
}

function treatmentRows(list) {
  // All variants of a family share one photograph. Group these into a price
  // list so that filtering never produces a strip of identical photographs.
  return `<div class="lh-family">
    <div class="lh-family-photo">${image(imageKey(list[0].cat))}</div>
    <div class="lh-family-list">${list.map(s => `<article class="lh-line">
      <a href="#service/${s.id}"><h3>${esc(s[db.lang])}</h3>
      <span class="lh-price">${s.duration} min<span aria-hidden="true">·</span>${amount(s.cents)}</span></a>
      ${favorite(s)}</article>`).join("")}</div></div>`;
}

function categoryPicker(visual = false) {
  return `<div class="lh-categories ${visual ? "lh-visual-categories" : ""}" role="group" aria-label="${t("filter")}">
    ${["all", ...categories].map(id => {
      const current = state.cat === id;
      const symbol = visual && id !== "all"
        ? image(imageKey(id), { decorative: true })
        : icon(catIcon[id], visual ? 23 : 17);
      return btn("filter", `<span class="lh-filter-icon">${symbol}</span><span>${t(id)}</span>`,
        "lh-filter" + (current ? " is-current" : ""), `data-id="${id}" aria-pressed="${current}"`);
    }).join("")}</div>`;
}

function discovery(variant) {
  const isWellness = variant === "b";
  const list = state.cat === "all"
    ? (isWellness ? ["s2", "s3", "s5"].map(getService) : treatments.slice(0, 3))
    : treatments.filter(s => s.cat === state.cat);
  return `<section class="lh-discovery" aria-labelledby="lh-edit">
    <div class="lh-section-top"><h2 id="lh-edit">${l(isWellness ? "browse" : variant === "c" ? "privateEdit" : "edit")}</h2>
      <a class="lh-discreet" href="#services">${t("allTreat")}${icon("next", 16)}</a></div>
    ${isWellness ? categoryPicker(true) : categoryRail(categoryPicker(false))}
    ${state.cat === "all" ? `<div class="lh-treatments">${list.map((s, i) => treatmentEntry(s, i === 0)).join("")}</div>` : treatmentRows(list)}
  </section>`;
}

function dateBlock(appointment) {
  return `<time class="lh-date" datetime="${appointment.date}"><b>${appointment.date.slice(-2)}</b><span>${date(appointment.date, {month:"short"})}</span></time>`;
}

function visitStrip() {
  const a = nextVisit();
  if (!a) return `<aside class="lh-appointment lh-empty"><div>${icon("calendar", 20)}<span>${t("noVisits")}</span></div>
    <a class="lh-discreet" href="#services">${l("ritual")}${icon("next", 16)}</a></aside>`;
  const s = getService(a.service);
  return `<aside class="lh-appointment">
    ${dateBlock(a)}
    <div class="lh-appointment-name"><span class="lh-caption">${t("nextVisit")}</span><h2>${esc(s[db.lang])}</h2></div>
    <div class="lh-appointment-meta"><span>${icon("clock",16)}${clock(a.start)} · ${s.duration} min</span>
      <span>${icon("pin",16)}${branches[a.branch]}</span></div>
    <div class="lh-practitioner">${icon("user",16)}${t("byName")} ${staff[a.staff].name}</div>
    <a class="lh-manage" href="#visit/${a.id}" aria-label="${esc(l("manage"))}"><span>${l("manage")}</span>${icon("next",16)}</a>
  </aside>`;
}

function clubStrip() {
  return `<a href="#club" class="lh-clubstrip"><span class="lh-club-icon">${icon("wallet",24)}</span>
    <div><span class="lh-caption">${tierLabel()}</span><h2>Bella Vita <em>Club</em></h2></div>
    <span class="lh-club-balance">${balance()} ${t("points")}</span>${icon("next",18)}</a>`;
}

function reading() {
  return `<div class="lh-footnotes"><a class="lh-journal" href="#service/s7">
    <span class="lh-journal-photo">${image("product", {decorative:true})}</span>
    <div><span class="lh-caption">${l("productSub")}</span><h2>${l("product")}</h2></div>${icon("next",18)}
    </a>${clubStrip()}</div>`;
}

function bookLink() {
  return `<a class="lh-cta" href="#services">${icon("calendar",17)}${l("ritual")}</a>`;
}

function editorial() {
  const slides = [[db.branch === 1 ? "venezia" : "hero", branches[db.branch]], ["massage",t("massage")], ["lifestyle",l("calm")]];
  const selected = Math.min(slides.length - 1, Math.max(0, Number(state.slide) || 0));
  const [id, caption] = slides[selected];
  const photoControl = btn("slide", `<span>${selected + 1}<i>/</i>${slides.length}</span>${icon("next",15)}`, "lh-turn",
    `data-id="${(selected + 1) % slides.length}" aria-label="${esc(l("nextPhoto"))}"`);
  return `<div class="lounge lounge-a">
    <section class="lh-opener">
      <div class="lh-letter"><div><p class="lh-greeting">${t("greeting")}</p>
        <h1>${t("hero1")}<br><em>${t("hero2")}</em></h1>
        <p class="lh-invitation">${l("invitation")}</p>${bookLink()}</div></div>
      <figure class="lh-cover">${image(id, {priority:true, sizes:"(max-width: 47rem) 100vw, 55vw"})}
        <figcaption class="lh-cover-caption"><span>${id === "hero" || id === "venezia" ? icon("pin",14) : ""}${caption}</span>${photoControl}</figcaption>
      </figure>
    </section>
    ${visitStrip()}${discovery("a")}${reading()}
  </div>`;
}

function wellness() {
  const a = nextVisit();
  const s = a ? getService(a.service) : getService("s1");
  return `<div class="lounge lounge-b">
    <section class="lh-welcome"><div class="lh-b-heading"><span class="lh-caption">${t("todayDate")}</span><h1>${t("greeting")}</h1></div>
      <div class="lh-wellcard">
        <div class="lh-wellphoto">${image(a?.staff === 0 ? "specialist" : imageKey(s.cat), {priority:true, sizes:"(max-width: 47rem) 38vw, 23vw"})}</div>
        <div class="lh-wellcopy"><span class="lh-caption">${a ? l("next") : l("edit")}</span><h2>${esc(s[db.lang])}</h2>
        ${a ? `<p>${date(a.date, {weekday:"short",day:"numeric",month:"short"})} · ${clock(a.start)}</p>
          <p>${branches[a.branch]} · ${staff[a.staff].name}</p><a class="lh-discreet" href="#visit/${a.id}">${t("details")}${icon("next",14)}</a>`
          : `<p>${s.duration} min · ${amount(s.cents)}</p><a class="lh-discreet" href="#service/${s.id}">${t("details")}${icon("next",14)}</a>`}
        </div></div>
      <nav class="lh-quick" aria-label="${t("actions")}">${bookLink()}<a href="#favorites">${icon("heart",18)}${t("favorites")}</a></nav>
    </section>
    ${discovery("b")}${reading()}
  </div>`;
}

function privateClub() {
  return `<div class="lounge lounge-c">
    <section class="lh-private"><div class="lh-private-intro"><span class="lh-greeting">${t("greeting")}</span>
      <h1>Bella Vita <em>Club</em></h1><p>${l("clubInvitation")}</p></div>
      <a href="#club" class="lh-pass" aria-label="${l("wallet")}">
        <div class="lh-pass-image">${image("gift",{priority:true,decorative:true,sizes:"(max-width: 47rem) 55vw, 28vw"})}</div>
        <div class="lh-pass-info"><span class="lh-caption">${tierLabel()}</span><span class="lh-signature" aria-hidden="true">B<i>V</i></span>
        <span>${l("memberName")}</span><span class="lh-number">BV · 0024</span></div>
      </a>
      <nav class="lh-passnav" aria-label="${t("club")}"><a href="#club">${icon("wallet",18)}${balance()} ${t("points")}</a><a href="#services">${l("ritual")}${icon("next",15)}</a></nav>
    </section>
    ${visitStrip()}${discovery("c")}
  </div>`;
}

export function lounge(direction = "a") {
  if (direction === "b") return wellness();
  if (direction === "c") return privateClub();
  return editorial();
}
