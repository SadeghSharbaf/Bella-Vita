import {
  db,
  state,
  t,
  date,
  cap,
  amount,
  btn,
  link,
  tool,
  icon,
  avatar,
  empty,
  esc,
  serviceCard,
  appointmentTile,
  clubTile,
} from "./ui.js";
import {
  TODAY,
  NOW,
  addDays,
  clock,
  chronological,
  customers,
  clientVisits,
} from "./model.js";
import { branches, staff, getService } from "./catalogue.js";
import { renderPortrait } from "./portraits.js";
import { clientWorkspace, op, schedule, weekDates } from "./ops-records.js";
export { appointmentSheet } from "./ops-records.js";

function branchSelect() {
  const options = branches.map(
    (name, i) =>
      `<option value="${i}" ${String(i) === state.adminBranch ? "selected" : ""}>${name}</option>`,
  );
  return `<label class="ops-filter">${icon("pin", 16)}
    <select id="admin-branch" aria-label="${t("branch")}"><option value="all">${t("branchAll")}</option>${options.join("")}</select>
    ${icon("chev", 14)}</label>`;
}
const atSelectedBranch = (record) =>
  state.adminBranch === "all" || String(record.branch) === state.adminBranch;
const rows = () =>
  db.appointments.filter(
    (a) => a.status !== "cancelled" && atSelectedBranch(a),
  );
const roster = () => staff.filter(atSelectedBranch);
const totalPaid = (appointments) =>
  appointments.reduce((sum, a) => sum + a.paid, 0);
const shortDate = (day) => date(day, { day: "numeric", month: "short" });

function heading(key, quickAction = "") {
  return `<header class="ops-heading"><div><p>${t("todayDate")} · ${clock(NOW)}</p><h1>${t(key)}</h1></div>
    <div class="ops-actions">${branchSelect()}${quickAction}</div></header>`;
}
function bookingAction() {
  return `<a href="#book/s1" class="button ops-book" aria-label="${t("bookingFor")}" title="${t("bookingFor")}">
    ${icon("calendar", 17)}<span class="ops-book-wide">${t("bookingFor")}</span><span class="ops-book-small">${t("book")}</span></a>`;
}

function metrics(all, today, people) {
  const existingClients = new Set(
    all.filter((a) => a.date < TODAY).map((a) => a.customer),
  );
  const newClients = new Set(
    today
      .filter((a) => !existingClients.has(a.customer))
      .map((a) => a.customer),
  );
  const bookedMinutes = today.reduce(
    (sum, a) => sum + getService(a.service).duration,
    0,
  );
  // 09:00 to 19:00 with a one-hour break for each scheduled specialist.
  const availableMinutes = people.length * 9 * 60;
  const occupancy = availableMinutes
    ? Math.round((bookedMinutes * 100) / availableMinutes)
    : 0;
  const returning = new Set(today.filter(a => existingClients.has(a.customer)).map(a => a.customer));
  const due = today.filter(a => a.status === "confirmed" && a.start >= NOW).length;
  const items = [
    ["rev", "todayRev", amount(totalPaid(today)), "wallet", today.filter(a => a.paid > 0).length + " " + op("paidVisits")],
    ["visits", "count", today.length, "calendar", op("due") + " · " + due],
    ["occupancy", "occupancy", occupancy + "%", "chart", bookedMinutes + " min " + op("occupied")],
    ["newCustomers", "newCustomers", newClients.size, "team", returning.size + " " + op("known")],
  ];
  return `<dl class="ops-metrics">${items
    .map(
      ([id, label, value, glyph, context]) =>
        `<div class="ops-metric ops-metric-${id}"><dt>${icon(glyph, 16)}${t(label)}</dt><dd>${value}<small>${context}</small></dd></div>`,
    )
    .join("")}</dl>`;
}

function timeline(appointments) {
  if (!appointments.length) return empty("noRows");
  return `<ol class="ops-agenda">${appointments
    .map((a) => {
      const service = getService(a.service);
      const paid = a.status === "completed";
      const day = a.date === TODAY ? t("today") : shortDate(a.date);
      const end = clock(a.start + service.duration);
      return `<li><details class="ops-event"><summary>
      <span class="ops-time"><b>${clock(a.start)}</b><small>${day}</small></span>
      <span class="ops-event-main"><strong>${service[db.lang]}</strong><span>${customers[a.customer]} · ${staff[a.staff].name}</span></span>
      <span class="ops-event-status ${paid ? "is-paid" : ""}">${t(paid ? "completed" : "confirmed")}</span>
      ${icon("chev", 16)}</summary>
      <dl class="ops-event-details"><div><dt>${t("specialist")}</dt><dd>${staff[a.staff].name}</dd></div>
      <div><dt>${t("branch")}</dt><dd>${branches[a.branch]}</dd></div>
      <div><dt>${t("time")}</dt><dd>${clock(a.start)} – ${end}</dd></div>
      <div><dt>${t(paid ? "paid" : "price")}</dt><dd>${amount(paid ? a.paid : service.cents)}</dd></div></dl>
      <div class="ops-record-action"><a href="#crm/${a.customer}">${icon("user",15)}${op("openRecord")}</a>
      <button type="button" data-action="ops-appt" data-id="${esc(a.id)}" aria-haspopup="dialog">${t("bookingDetail")}</button></div>
      </details></li>`;
    })
    .join("")}</ol>`;
}

function financialChart(days, values, previous) {
  const max = Math.max(...values, ...previous, 10000);
  const ceiling = Math.ceil(max / 10000) * 10000;
  const x = (i) => 3 + (i * 594) / Math.max(1, days.length - 1);
  const y = (v) => 124 - (v * 120) / ceiling;
  const line = values.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const priorLine = previous.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const points = values
    .map(
      (value, i) =>
        `<circle class="ops-point" cx="${x(i)}" cy="${y(value)}" r="${days.length === 7 ? 3 : 2}"><title>${date(days[i])} · ${amount(value)}</title></circle>`,
    )
    .join("");
  const labels =
    days.length === 7
      ? days.map((d) => date(d, { weekday: "short" }))
      : Array.from({length:5}, (_,i) => shortDate(days[Math.round(i * (days.length - 1) / 4)]));
  return `<figure class="ops-plot" role="img" aria-label="${t("revenueChart")} · ${shortDate(days[0])} – ${shortDate(TODAY)}">
    <div class="ops-scale" aria-hidden="true">${[ceiling, ceiling / 2, 0].map((v) => `<span>€${v / 100}</span>`).join("")}</div>
    <svg viewBox="0 0 600 128" preserveAspectRatio="none" aria-hidden="true">
      ${[0, ceiling / 2, ceiling].map((v) => `<line class="ops-gridline" x1="0" x2="600" y1="${y(v)}" y2="${y(v)}"/>`).join("")}
      <polygon class="ops-area" points="3,124 ${line} 597,124"/>${previous.length ? `<polyline class="ops-prior-series" points="${priorLine}"/>` : ""}<polyline class="ops-series" points="${line}"/>${points}
    </svg><div class="ops-x-axis" aria-hidden="true">${labels.map((l) => `<span>${l}</span>`).join("")}</div></figure>
    ${previous.length ? `<div class="ops-chart-key"><span>${op("currentLine")}</span><span>${op("priorLine")}</span></div>` : ""}`;
}

function finances(all) {
  const windowDays = Array.from({ length: state.period }, (_, i) =>
    addDays(TODAY, i + 1 - state.period),
  );
  const firstRecord = db.appointments.reduce((first,a) => a.date < first ? a.date : first, TODAY);
  const days = windowDays.filter(day => day >= firstRecord);
  const values = days.map((day) =>
    totalPaid(all.filter((a) => a.date === day)),
  );
  const priorStart = addDays(windowDays[0], -state.period);
  const prior = all.filter((a) => a.date >= priorStart && a.date < windowDays[0]);
  const coverage = db.appointments.some((a) => a.date <= priorStart);
  const previous = coverage ? days.map(day => totalPaid(prior.filter(a => a.date === addDays(day, -state.period)))) : [];
  const month = all.filter(
    (a) => a.date.slice(0, 7) === TODAY.slice(0, 7) && a.date <= TODAY,
  );
  return `<section class="ops-block ops-finances"><header class="ops-section-head"><h2>${t("revenueChart")}</h2>
    <label class="ops-filter"><select id="period" aria-label="${t("period")}">
    ${[7, 30].map((n) => `<option value="${n}" ${state.period === n ? "selected" : ""}>${t(n === 7 ? "week" : "month")}</option>`).join("")}
    </select>${icon("chev", 14)}</label></header>
    <p class="ops-range">${shortDate(windowDays[0])} – ${date(TODAY, { day: "numeric", month: "short", year: "numeric" })}</p>
    <strong class="ops-revenue">${amount(values.reduce((sum, value) => sum + value, 0))}</strong>
    ${financialChart(days, values, previous)}
    ${days.length < windowDays.length ? `<p class="ops-history-note">${op("chartNote")} ${shortDate(firstRecord)}</p>` : ""}
    <dl class="ops-totals"><div><dt>${t("previousPeriod")}<small>${shortDate(priorStart)} – ${shortDate(addDays(windowDays[0], -1))}</small></dt>
    <dd>${coverage ? amount(totalPaid(prior)) : t("comparisonUnavailable")}</dd></div>
    <div><dt>${t("monthRev")}<small>${cap(date(TODAY, { month: "long" }))}</small></dt><dd>${amount(totalPaid(month))}</dd></div></dl>
    <details class="ops-values"><summary>${t("details")}</summary><dl>${days.map((day, i) => `<div><dt>${shortDate(day)}</dt><dd>${amount(values[i])}</dd></div>`).join("")}</dl>
    ${coverage ? `<h3>${op("priorLine")}</h3><dl>${days.map((day, i) => `<div><dt>${shortDate(addDays(day, -state.period))}</dt><dd>${amount(previous[i])}</dd></div>`).join("")}</dl>` : ""}</details></section>`;
}

function specialistIdentity(person) {
  return `<span class="ops-portrait" aria-hidden="true">${renderPortrait(person, db.lang, { sizes: "36px", decorative: true })}</span>`;
}

function staffStatus(person, today) {
  const busy = today.some(
    (a) =>
      a.staff === person.id &&
      a.status !== "completed" &&
      a.start <= NOW &&
      a.start + getService(a.service).duration + 10 > NOW,
  );
  return `<span class="ops-availability ${busy ? "is-busy" : ""}">${t(busy ? "busy" : "available")}</span>`;
}

function teamSummary(people, today) {
  const nextByStaff = new Map();
  for (const visit of [...today].sort(chronological)) {
    if (visit.status === "confirmed" && visit.start >= NOW && !nextByStaff.has(visit.staff)) nextByStaff.set(visit.staff, clock(visit.start));
  }
  return `<section class="ops-block ops-availability-panel staff-panel"><header class="ops-section-head">
    <h2>${t("staffAvail")}</h2>${link("team", "team", "ops-link")}</header>
    <ul class="ops-people">${people
      .map(
        (person) =>
          `<li class="person">${specialistIdentity(person)}<div><strong>${person.name}</strong><small>${branches[person.branch]}${nextByStaff.has(person.id) ? " · " + t("nextVisit") + " " + nextByStaff.get(person.id) : ""}</small></div>
      ${staffStatus(person, today)}</li>`,
      )
      .join("")}</ul></section>`;
}

function recentActivity(all) {
  const recent = all
    .filter((a) => a.status === "completed")
    .sort((a, b) => chronological(b, a))
    .slice(0, 3);
  return `<section class="ops-block ops-activity"><header class="ops-section-head"><h2>${t("recent")}</h2></header>
    ${
      recent.length
        ? `<ul class="ops-payments">${recent
            .map(
              (a) =>
                `<li>${icon("wallet", 18)}<div><strong>${customers[a.customer]}</strong><small>${shortDate(a.date)} · ${clock(a.start)} · ${t("paid")}</small></div><b>${amount(a.paid)}</b></li>`,
            )
            .join("")}</ul>`
        : empty("noRows")
    }</section>`;
}

export function dashboard() {
  const all = rows();
  const today = all.filter((a) => a.date === TODAY);
  const upcoming = all
    .filter(
      (a) =>
        a.status === "confirmed" &&
        (a.date > TODAY || (a.date === TODAY && a.start >= NOW)),
    )
    .sort(chronological)
    .slice(0, 5);
  const people = roster();
  return `<div class="ops"><div class="ops-dashboard">
    ${heading("adminTitle", bookingAction())}
    ${metrics(all, today, people)}
    <section class="ops-block ops-diary"><header class="ops-section-head"><h2>${t("upcoming")}</h2>${link("calendar", "seeCalendar", "ops-link")}</header>
    ${timeline(upcoming)}</section>${finances(all)}${teamSummary(people, today)}${recentActivity(all)}
    </div></div>`;
}

function weekStrip(selected) {
  const buttons = weekDates(selected).map(day => {
    return `<button type="button" data-ops-date="${day}" class="ops-day"
      aria-label="${cap(date(day, { dateStyle: "full" }))}" aria-pressed="${day === selected}">
      <span>${date(day, { weekday: "short" })}</span><b>${day.slice(-2)}</b></button>`;
  });
  return `<div class="ops-week">${buttons.join("")}</div>`;
}

// The native date field and the week strip share the existing date-change path.
document.addEventListener("click", (event) => {
  const choice = event.target.closest("[data-ops-date]");
  if (!choice) return;
  const field = document.getElementById("admin-date");
  if (!field) return;
  field.value = choice.dataset.opsDate;
  field.dispatchEvent(new Event("change", { bubbles: true }));
  document
    .querySelector(".ops-day[aria-pressed=true]")
    ?.focus({ preventScroll: true });
});

export function calendarPage(view = "day") {
  const day = state.calendarDate;
  const weekly = view === "week";
  const days = weekDates(day);
  return `<div class="ops ops-calendar">${heading("calendar", bookingAction())}
    <section class="ops-block"><header class="ops-section-head"><div class="ops-calendar-title"><h2>${weekly ? shortDate(days[0]) + " – " + shortDate(days[6]) : cap(date(day, { dateStyle: "full" }))}</h2>
    <nav class="ops-mode" aria-label="${t("calendar")}">${["day","week"].map(k => `<a href="#calendar/${k}" ${k === (weekly ? "week" : "day") ? 'aria-current="page"' : ""}>${op(k)}</a>`).join("")}</nav></div>
    <div class="ops-week-controls"><label class="ops-date-field">${icon("calendar", 16)}<span aria-hidden="true">${date(day, { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
    <input type="date" id="admin-date" aria-label="${t("chooseDay")}" value="${esc(day)}"></label>
    <div class="ops-week-arrows"><button type="button" data-ops-date="${addDays(day, -7)}" class="ops-week-jump"
    aria-label="${t("previousWeek")}">${icon("back", 18)}</button><button type="button" data-ops-date="${addDays(day, 7)}" class="ops-week-jump"
    aria-label="${t("nextWeek")}">${icon("next", 18)}</button></div></div></header>
    ${weekly ? "" : weekStrip(day)}${schedule(view, day, roster(), rows(), specialistIdentity, timeline)}</section></div>`;
}

export function crm(id) {
  return `<div class="ops ops-crm">${heading("crm")}${clientWorkspace(id)}</div>`;
}

export function team() {
  const people = roster();
  const today = rows().filter((a) => a.date === TODAY);
  const groups = branches.map((branch, index) => {
    const members = people.filter((p) => p.branch === index);
    if (!members.length) return "";
    return `<section class="ops-block ops-roster"><header class="ops-section-head"><h2>${branch}</h2>
      ${icon("pin", 18)}</header><ul>${members
        .map(
          (person) => `<li>${specialistIdentity(person)}
      <div class="ops-staff-info"><strong>${person.name}</strong><p>${person.cats.map(t).join(" · ")}</p></div>
      ${staffStatus(person, today)}<div class="ops-shift"><small>${t("weekAvail")}</small><b>09:00 – 19:00</b></div></li>`,
        )
        .join("")}</ul></section>`;
  });
  return `<div class="ops ops-team">${heading("team")}${groups.join("")}</div>`;
}

export function settings() {
  return (
    '<div class="page-head"><span class="eyebrow">' +
    t("personal") +
    "</span><h1>" +
    t("profile") +
    '</h1></div><div class="panel settings"><div class="person">' +
    avatar("Giulia Rossi") +
    "<div><strong>Giulia Rossi</strong><small>" +
    t("memberSince") +
    "</small></div></div><h2>" +
    t("settings") +
    "</h2><label>" +
    t("language") +
    '<select id="lang"><option value="it">Italiano</option><option value="en" ' +
    (db.lang === "en" ? "selected" : "") +
    ">English</option></select></label><label>" +
    t("theme") +
    '<select id="theme"><option value="light">' +
    t("light") +
    '</option><option value="dark" ' +
    (db.theme === "dark" ? "selected" : "") +
    ">" +
    t("dark") +
    '</option></select></label><div class="data-row"><span>' +
    t("timeZone") +
    '</span><b>Europe/Rome</b></div><div class="data-row"><span>' +
    t("demoDate") +
    "</span><b>" +
    date(TODAY, { dateStyle: "short" }) +
    "</b></div><p>" +
    t("demoInfo") +
    "</p>" +
    btn("reset-q", t("resetDemo"), "button secondary") +
    "</div>"
  );
}
function fieldSpecimen() {
  const demoState = state.fieldState || "normal";
  const inputId = "sample-name";
  const stateMessage =
    demoState === "error"
      ? t("fieldError")
      : demoState === "success"
        ? t("success")
        : "";
  return (
    '<section class="panel"><div class="section-head"><h2>' +
    t("formTitle") +
    '</h2><select aria-label="' +
    t("interfaceState") +
    '" id="field-state">' +
    ["normal", "loading", "error", "success"]
      .map(
        (s) =>
          '<option value="' +
          s +
          '" ' +
          (demoState === s ? "selected" : "") +
          ">" +
          t(s) +
          "</option>",
      )
      .join("") +
    '</select></div><label for="' +
    inputId +
    '">' +
    t("input") +
    '</label><input id="' +
    inputId +
    '" class="sample-input" aria-describedby="sample-msg" aria-invalid="' +
    (demoState === "error") +
    '" ' +
    (demoState === "loading" ? "disabled" : "") +
    ' value="' +
    (demoState === "success" ? "Giulia Rossi" : "") +
    '"><small id="sample-msg" class="' +
    (demoState === "error" ? "field-error" : "") +
    '">' +
    stateMessage +
    "</small>" +
    btn(
      "validate-field",
      demoState === "loading" ? t("loading") : t("confirm"),
      "button",
      'aria-busy="' +
        (demoState === "loading") +
        '" ' +
        (demoState === "loading" ? "disabled" : ""),
    ) +
    "</section>"
  );
}
export function designSystem() {
  const colors = [
    ["Avorio", "Ivory", "ivory"],
    ["Travertino", "Travertine", "sand"],
    ["Champagne", "Champagne", "champagne"],
    ["Salvia", "Sage", "sage"],
    ["Foresta", "Forest", "olive"],
    ["Inchiostro", "Ink", "ink"],
  ];
  return (
    '<div class="section-head"><div class="page-head"><span class="eyebrow">Bella Vita Milano</span><h1>' +
    t("system") +
    '</h1></div></div><div class="concept-menu"><h2>' +
    t("phaseStudies") +
    "</h2>" +
    ["Immersive Editorial", "Contemporary Wellness", "Private Luxury Club"]
      .map(
        (n, i) =>
          '<a class="underlink" href="#concept-' +
          ["a", "b", "c"][i] +
          '">' +
          n +
          "</a>",
      )
      .join("") +
    '</div><section class="panel"><h2>' +
    t("colors") +
    '</h2><div class="swatches">' +
    colors
      .map(
        ([it, en, k]) =>
          '<div><i style="background:var(--' +
          k +
          ')"></i>' +
          (db.lang === "it" ? it : en) +
          "</div>",
      )
      .join("") +
    '</div></section><div class="two-panels"><section class="panel"><h2>' +
    t("type") +
    '</h2><p class="display-sample">' +
    t("sample") +
    '</p><p>Cormorant Garamond · Manrope</p><div class="data-row"><span>' +
    t("price") +
    "</span><strong>" +
    amount(8500) +
    '</strong></div></section><section class="panel"><h2>' +
    t("components") +
    '</h2><div class="form-actions">' +
    btn("sample-toast", t("save"), "button") +
    btn("sample-dialog", t("view"), "button secondary") +
    btn("sample-toast", t("confirm"), "button", "disabled") +
    "</div><label>" +
    t("input") +
    '<input autocomplete="off" placeholder="Giulia Rossi"></label></section></div><section class="panel"><h2>' +
    t("states") +
    '</h2><div class="sample-states">' +
    ["loading", "empty", "error", "success", "warn", "info"]
      .map(
        (k, i) =>
          '<div class="sample st' +
          i +
          '">' +
          (i === 0
            ? '<i class="skeleton"></i>'
            : icon(i === 3 ? "check" : "leaf", 17)) +
          (k === "info" ? t("demo") : t(k)) +
          "</div>",
      )
      .join("") +
    '</div></section><div class="two-panels">' +
    fieldSpecimen() +
    '<section class="panel"><h2>' +
    t("payment") +
    '</h2><div class="data-row"><span>' +
    t("total") +
    "</span><b>" +
    amount(8500) +
    '</b></div><div class="data-row"><span>' +
    t("deposit") +
    "</span><b>" +
    amount(0) +
    '</b></div><div class="data-row"><span>' +
    t("paySalon") +
    "</span><b>" +
    amount(8500) +
    '</b></div></section></div><div class="section-head pattern-head"><h2>' +
    t("patterns") +
    '</h2></div><div class="cards pattern-cards">' +
    serviceCard(getService("s1")) +
    appointmentTile(clientVisits(db)[0]) +
    clubTile() +
    '</div><section class="panel system-links"><h2>' +
    t("components") +
    "</h2>" +
    [
      ["home", "home"],
      ["service/s1", "service"],
      ["book/s1", "calendar"],
      ["club", "member"],
      ["dashboard", "dashboard"],
    ]
      .map(([r, k]) => link(r, k, "button secondary"))
      .join("") +
    "</section>"
  );
}
