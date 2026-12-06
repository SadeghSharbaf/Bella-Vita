import {
  t,
  db,
  state,
  dual,
  cap,
  amount,
  date,
  esc,
  link,
  btn,
  icon,
  chips,
  categoryRail,
  empty,
} from "./ui.js";
import {
  treatments,
  branches,
  staff,
  getService,
  descriptions,
  categories,
} from "./catalogue.js";
import { chronological, clock } from "./model.js";
import { picture } from "./photographs.js";
import { renderPortrait } from "./portraits.js";
const art = (id, options = {}) => picture(id, db.lang, options);
const dayName = (iso) =>
  cap(date(iso, { weekday: "long", day: "numeric", month: "long" }));
function favorite(s) {
  const on = db.favorites.includes(s.id);
  return btn(
    "favorite",
    icon("heart", 20),
    "save-mark " + (on ? "saved" : ""),
    `data-id="${s.id}" aria-label="${esc(t(on ? "favRemove" : "favAdd") + " · " + s[db.lang])}" aria-pressed="${on}"`,
  );
}
function imageLink(s, large = false) {
  return `<article class="ritual-image-link ${large ? "lead" : ""}"><a href="#service/${s.id}">${art(s.photo, { decorative: true, sizes: large ? "(min-width:800px) 55vw, 95vw" : "(min-width:800px) 24vw, 48vw" })}<div class="ritual-caption"><span>${t(s.cat)}</span><h3>${s[db.lang]}</h3><div>${s.duration} min <i>·</i> ${amount(s.cents)}</div></div></a>${favorite(s)}</article>`;
}
function treatmentRow(s) {
  return `<div class="price-line"><a href="#service/${s.id}"><strong>${s[db.lang]}</strong><small>${s.duration} min</small><b>${amount(s.cents)}</b></a>${favorite(s)}</div>`;
}
function listing(favorites = false) {
  const list = treatments.filter(
    (s) =>
      (!favorites || db.favorites.includes(s.id)) &&
      (state.cat === "all" || s.cat === state.cat) &&
      s[db.lang].toLocaleLowerCase().includes(state.search.toLocaleLowerCase()),
  );
  const groups = categories
    .map((cat) => ({ cat, items: list.filter((s) => s.cat === cat) }))
    .filter((g) => g.items.length);
  const families = groups
    .map(
      ({ cat, items }, index) =>
        `<section class="family-spread"><div class="family-cover">${art(cat, { priority: index === 0, sizes: "(min-width:850px) 34vw, 100vw" })}<h2>${t(cat)}</h2></div><div class="family-list">${items.map(treatmentRow).join("")}</div></section>`,
    )
    .join("");
  return `<div class="catalog-head"><div class="folio-label">${t(favorites ? "personal" : "maison")}</div><h1>${t(favorites ? "savedTreatments" : "discoverTitle")}</h1><label class="catalog-search">${icon("search")}<input type="search" id="search" value="${esc(state.search)}" placeholder="${t("search")}" aria-label="${t("search")}"></label></div>${categoryRail(chips(state.cat))}<div class="family-book">${families || empty(favorites && !db.favorites.length ? "emptyFav" : "empty", favorites && !db.favorites.length ? link("services", "services") : btn("clear", t("clear"), "button"))}</div>`;
}
function portrait(p) {
  return renderPortrait(p, db.lang);
}
function factRows(pairs) {
  return `<dl class="facts">${pairs.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}
function detail(id) {
  const s = getService(id);
  if (!s) return listing();
  const desc = descriptions[s.cat];
  const people = staff.filter((p) => p.cats.includes(s.cat));
  const suggested = categories
    .filter((cat) => cat !== s.cat)
    .slice(0, 3)
    .map((cat) => treatments.find((x) => x.cat === cat));
  return `<article class="treatment-story"><section class="story-top"><div class="story-image">${art(s.photo, { priority: true, sizes: "(min-width:850px) 52vw, 100vw" })}<a class="image-back" href="#services" aria-label="${t("back")}">${icon("back")}</a>${favorite(s)}</div>
  <div class="story-intro"><span class="folio-label">${t(s.cat)} <i></i> Bella Vita</span><h1>${s[db.lang]}</h1><div class="story-meta"><span>${icon("clock", 17)} ${s.duration} min</span><b>${amount(s.cents)}</b></div><p>${dual(desc[0])}</p>${link("book/" + s.id, "bookRitual", "button desktop-book", "calendar")}</div></section>
  <div class="story-notes"><section><h2>${t("benefits")}</h2><ul class="benefit-list">${desc
    .slice(1)
    .map((pair) => `<li>${icon("leaf", 18)}${dual(pair)}</li>`)
    .join(
      "",
    )}</ul></section><section><h2>${t("specialists")}</h2>${people.map((p) => `<div class="specialist-line">${portrait(p)}<div><strong>${p.name}</strong><small>${branches[p.branch]} · ${p.cats.map(t).join(", ")}</small></div></div>`).join("")}</section></div>
  <section class="related-block"><h2>${t("related")}</h2><div class="related-rituals">${suggested.map((x) => imageLink(x)).join("")}</div></section><div class="treatment-dock"><div><strong>${amount(s.cents)}</strong><small>${s.duration} min</small></div>${link("book/" + s.id, "bookRitual", "button", "calendar")}</div></article>`;
}
const visitGroups = {
  confirmed: "nextAppointments",
  completed: "pastAppointments",
  cancelled: "cancelledAppointments",
};
function visits(filter = "confirmed") {
  if (!Object.hasOwn(visitGroups, filter)) filter = "confirmed";
  const mine = db.appointments.filter((a) => a.customer === 0);
  const items = mine.filter((a) => a.status === filter).sort(chronological);
  if (filter !== "confirmed") items.reverse();
  const tabs = Object.entries(visitGroups)
    .map(
      ([key, label]) =>
        `<a href="#visits/${key}" ${key === filter ? 'aria-current="page"' : ""}>${t(label)} <b>${mine.filter((a) => a.status === key).length}</b></a>`,
    )
    .join("");
  return `<div class="folio-head"><div class="folio-label">${t("personal")}</div><h1>${t("myVisits")}</h1></div><nav class="diary-tabs" aria-label="${t("visits")}">${tabs}</nav>
    <div class="visits-list">${
      items
        .map((a) => {
          const s = getService(a.service);
          return `<article class="visit-record"><div class="record-date"><time datetime="${a.date}">${dayName(a.date)}</time><span>${t(a.status === "cancelled" ? "wasCancelled" : a.status)}</span></div>
        <div class="record-ritual">${art(s.photo, { sizes: "(max-width:760px) 36vw, 128px", decorative: true })}<div><small>${clock(a.start)} · ${s.duration} min</small><h2>${s[db.lang]}</h2><b>${amount(s.cents)}</b></div></div>
        <div class="record-place">${icon("pin", 17)} ${branches[a.branch]}<span>${icon("user", 17)} ${staff[a.staff].name}</span></div>
        <div class="record-tools">${link("visit/" + a.id, "details", "button secondary")}${filter === "confirmed" ? link("book/" + s.id + "/calendar/" + a.id, "moveBooking", "underlink") : link("book/" + s.id, "repeatBooking", "underlink")}</div>${filter==="confirmed" ? btn("add-calendar",icon("calendar",17)+t("addCal"),"record-export",`data-id="${a.id}"`) : ""}</article>`;
        })
        .join("") ||
      empty(
        filter === "completed"
          ? "pastEmpty"
          : filter === "cancelled"
            ? "cancelledEmpty"
            : "noVisits",
        link("services", "services", "underlink"),
      )
    }</div>`;
}
function visit(id, success = false) {
  const a = db.appointments.find((x) => x.id === id && x.customer === 0);
  if (!a) return visits();
  const active = a.status === "confirmed";
  success = active && success;
  const s = getService(a.service);
  const rows = [
    [t("date"), dayName(a.date)],
    [t("time"), clock(a.start) + " · " + s.duration + " min"],
    [t("branch"), branches[a.branch]],
    [t("specialist"), staff[a.staff].name],
    [t("paySalon"), amount(s.cents)],
  ];
  return `<article class="receipt"><div class="receipt-photo">${art(s.photo, { priority: true, sizes: "(min-width:850px) 42vw,100vw" })}</div><div class="receipt-body"><span class="receipt-confirmed">${icon("check", 16)} ${t(success ? "booked" : a.status === "cancelled" ? "wasCancelled" : a.status)}</span><h1>${t(success ? "confirmedTitle" : "bookingDetail")}</h1><h2>${s[db.lang]}</h2>${factRows(rows)}<p class="receipt-demo">${t("demoPay")}</p><div class="receipt-actions">${success ? link("visit/" + a.id, "manage", "button") : !active ? link("book/" + s.id, "repeatBooking", "button") : link("book/" + s.id + "/calendar/" + a.id, "moveBooking", "button") + btn("cancel-q", t("cancel"), "button secondary", `data-id="${a.id}"`)}${active ? btn("add-calendar", icon("calendar", 17) + t("addCal"), "underlink", `data-id="${a.id}"`) : ""}</div>${link("home", "returnHome", "back-home")}</div></article>`;
}
function welcome(step) {
  const second = step === "2";
  return `<section class="welcome-cover">${art(second ? "lifestyle" : "venezia", { priority: true, sizes: "(max-aspect-ratio:3/4) 135vh, 100vw" })}<div class="welcome-tools"><span class="intro-signature">Bella Vita.</span>${link("home", "skipIntro", "skip-intro")}</div><div class="welcome-copy"><span class="folio-label">Milano · Beauty &amp; Wellness</span><h1>${t(second ? "welcomeB" : "welcomeA")}</h1><p>${t(second ? "introB" : "introA")}</p><div class="welcome-foot">${link(second ? "home" : "welcome/2", second ? "enter" : "nextStep", "button")}<span aria-hidden="true">${second ? "02" : "01"} / 02</span><span class="sr-only">${t("step")} ${second ? 2 : 1} ${t("of")} 2</span></div></div></section>`;
}
function branchesView() {
  return `<div class="folio-head"><span class="folio-label">${t("maison")}</span><h1>${t("locations")}</h1><p>${t("locationsText")}</p></div><div class="branch-gallery">${branches.map((name, i) => `<article>${art(i ? "venezia" : "hero", { sizes: "(min-width:800px) 46vw, 100vw", priority: i === 0 })}<h2>${name}</h2><p>${i ? "Via dei Giardini 24" : "Via della Seta 8"} · Milano</p>${btn("set-branch", db.branch === i ? icon("check", 16) + t("selected") : t("chooseBranch"), "underlink", `data-id="${i}" aria-pressed="${db.branch === i}"`)}</article>`).join("")}</div>`;
}

export {
  listing,
  detail,
  visits,
  visit,
  welcome,
  branchesView,
  portrait,
  factRows,
};
