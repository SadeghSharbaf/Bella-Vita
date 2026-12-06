import { picture } from "./photographs.js";
import { tr } from "./locales.js";
import { loyaltySnapshot } from "./loyalty.js";
import { clubCopy } from "./club-copy.js";
import { seed, money, dateFmt, clientVisits, clock, points } from "./model.js";
import { branches, getService, staff, categories } from "./catalogue.js";
import { icon, branchArt } from "./icons.js";
export const KEY = "bella-vita.design.1";
export function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (
      saved?.version === 1 &&
      Array.isArray(saved.appointments) &&
      Array.isArray(saved.ledger)
    )
      return saved;
  } catch {}
  return seed();
}
export let db = read();
export function reload() {
  db = read();
}
export function reset() {
  db = seed();
  persist();
}
export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    notify(t("storageFail"));
  }
}
export const t = (k) => tr(k, db.lang);
export const dual = (pair) => pair[db.lang === "en" ? 1 : 0];
export const tierLabel = (account = loyaltySnapshot(db)) =>
  account.platinum ? dual(clubCopy.platinum) : t("level");
export const amount = (c) => money(c, db.lang);
export const date = (iso, opts = { day: "numeric", month: "long" }) =>
  dateFmt(iso, db.lang, opts);
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const avatar = (name, small = false) =>
  '<span class="avatar ' +
  (small ? "mini" : "") +
  '" aria-hidden="true">' +
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("") +
  "</span>";
export const brand = () =>
  '<a href="#home" class="brand" aria-label="Bella Vita Milano"><span class="wordmark">Bella Vita<span class="brand-dot">.</span></span><span class="brand-tag">' +
  t("brand") +
  "</span></a>";
export const link = (route, label, cls = "button", sym = "") =>
  '<a class="' +
  cls +
  '" href="#' +
  route +
  '">' +
  (sym ? icon(sym, 17) : "") +
  t(label) +
  "</a>";
export const btn = (action, body, cls = "", attrs = "") =>
  '<button type="button" class="' +
  cls +
  '" data-action="' +
  action +
  '" ' +
  attrs +
  ">" +
  body +
  "</button>";
export const tool = (action, sym, label, cls = "icon-btn", extra = "") =>
  btn(
    action,
    icon(sym),
    cls,
    'aria-label="' + esc(t(label)) + '" title="' + esc(t(label)) + '" ' + extra,
  );
export const status = () =>
  '<span class="status"><i></i>' + t("confirmed") + "</span>";
export const catIcon = {
  all: "grid",
  facial: "face",
  massage: "massage",
  hair: "hair",
  body: "body",
  nails: "nails",
  wellness: "leaf",
};
export function categoryRail(content) {
  return `<div class="category-rail">${content}<button type="button" class="rail-more" data-action="more-categories" aria-label="${t("moreCategories")}">${icon("next", 17)}</button></div>`;
}
export const chips = (selected) =>
  '<div class="chips" role="group" aria-label="' +
  t("filter") +
  '">' +
  ["all", ...categories]
    .map((c) =>
      btn(
        "filter",
        icon(catIcon[c], 17) + t(c),
        "chip " + (selected === c ? "chosen" : ""),
        'data-id="' + c + '" aria-pressed="' + (selected === c) + '"',
      ),
    )
    .join("") +
  "</div>";
export function serviceCard(s) {
  const favorite = db.favorites.includes(s.id);
  return (
    '<article class="service-card"><a class="card-link" href="#service/' +
    s.id +
    '">' +
    picture(s.cat, db.lang, { decorative: true }) +
    '<div class="card-copy"><span class="eyebrow">' +
    t(s.cat) +
    "</span><h3>" +
    s[db.lang] +
    '</h3><div class="card-meta"><span>' +
    icon("clock", 15) +
    s.duration +
    " min</span><strong>" +
    amount(s.cents) +
    "</strong></div></div></a>" +
    tool(
      "favorite",
      "heart",
      favorite ? "favRemove" : "favAdd",
      "heart " + (favorite ? "saved" : ""),
      'data-id="' + s.id + '" aria-pressed="' + favorite + '"',
    ) +
    "</article>"
  );
}
export function appointmentTile(a) {
  if (!a)
    return (
      '<section class="next-tile"><div class="tile-label">' +
      icon("calendar") +
      t("nextVisit") +
      "</div><p>" +
      t("noVisits") +
      "</p>" +
      link("services", "book", "text-link") +
      "</section>"
    );
  const s = getService(a.service);
  return (
    '<section class="next-tile"><div class="tile-label">' +
    icon("calendar", 17) +
    t("nextVisit") +
    '</div><div class="next-line"><div class="date-stamp"><b>' +
    a.date.slice(-2) +
    "</b><span>" +
    date(a.date, { month: "short" }) +
    "</span></div><div><h3>" +
    s[db.lang] +
    '</h3><span class="small">' +
    clock(a.start) +
    ' <span class="mid-dot">·</span> ' +
    s.duration +
    ' min</span></div></div><div class="tile-foot"><span>' +
    icon("pin", 14) +
    branches[a.branch] +
    '</span><a href="#visit/' +
    a.id +
    '">' +
    t("details") +
    " " +
    icon("next", 13) +
    "</a></div></section>"
  );
}
export const clubTile = () =>
  '<a href="#club" class="club-tile">' +
  branchArt +
  '<div class="tile-label">' +
  icon("crown", 17) +
  t("membership") +
  '</div><h3>Bella Vita <em>Club</em></h3><div class="club-foot"><span>' +
  tierLabel() +
  "</span><i></i><b>" +
  points(db).toLocaleString(db.lang) +
  " " +
  t("points") +
  "</b></div></a>";
export const empty = (text, action = "") =>
  '<div class="empty">' +
  icon("leaf", 32) +
  "<p>" +
  t(text) +
  "</p>" +
  action +
  "</div>";
export function notify(msg) {
  const box = document.querySelector("#toast");
  box.textContent = msg;
  box.classList.add("visible");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => box.classList.remove("visible"), 2700);
}
export const go = (route) => {
  location.hash = route;
};
export const state = {
  cat: "all",
  search: "",
  slide: 0,
  draft: null,
  adminBranch: "all",
  period: 7,
  calendarDate: "2026-12-03",
};
export { icon, branchArt };
