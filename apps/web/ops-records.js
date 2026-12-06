import { amount, avatar, cap, date, db, esc, icon, state, t } from "./ui.js";
import { TODAY, NOW, addDays, chronological, clock, customers } from "./model.js";
import { loyaltySnapshot } from "./loyalty.js";
import { branches, getService, staff } from "./catalogue.js";

const copy = {
  day: ["Giorno", "Day"],
  week: ["Settimana", "Week"],
  roster: ["Agenda per specialista", "Specialist schedule"],
  pause: ["Pausa", "Break"],
  visits: ["visite", "visits"],
  due: ["Da accogliere", "Still to arrive"],
  paidVisits: ["visite incassate", "paid visits"],
  occupied: ["di trattamenti", "of treatments"],
  known: ["già clienti", "returning clients"],
  priorLine: ["Periodo precedente", "Previous period"],
  currentLine: ["Periodo selezionato", "Selected period"],
  findClient: ["Cerca un cliente", "Find a client"],
  clients: ["Clienti", "Clients"],
  record: ["Scheda cliente", "Client record"],
  paidTotal: ["Totale incassato", "Total collected"],
  visitsDone: ["Visite completate", "Completed visits"],
  recorded: ["Appuntamenti registrati", "Recorded appointments"],
  recentVisit: ["Ultima visita", "Latest visit"],
  pendingFirst: ["Prima visita in programma", "First visit scheduled"],
  noCompleted: ["Nessuna visita completata", "No completed visits"],
  noLoyalty: ["Nessun conto punti associato alla scheda demo.", "No points account is linked to this demo profile."],
  noMatches: ["Nessun cliente corrisponde alla ricerca.", "No clients match your search."],
  openRecord: ["Apri scheda cliente", "Open client record"],
  directory: ["Elenco clienti", "Client directory"],
  history: ["Storico appuntamenti", "Appointment history"],
  payments: ["Pagamenti in sede", "Salon payments"],
  noBookings: ["Nessun appuntamento registrato per questa sede.", "No appointments recorded at this location."],
  chartNote: ["Storico disponibile dal", "History available from"],
  spendable: ["Punti utilizzabili", "Redeemable points"],
  earned: ["Punti accumulati nel tempo", "Lifetime points earned"],
  platinum: ["Livello Platino", "Platinum level"],
  noPrevious: ["Nessuna visita passata o annullata in questa sede.", "No past or cancelled visits at this location."],
  ledger: ["Movimenti fedeltà", "Points activity"],
};
export const op = key => copy[key][db.lang === "en" ? 1 : 0];
const shortDay = day => date(day, { day: "numeric", month: "short" });
const status = visit => t(visit.status === "cancelled" ? "cancelled" : visit.status);
const fullName = visit => customers[visit.customer];
const title = visit => getService(visit.service)[db.lang];

export function weekDates(selected) {
  const weekday = new Date(selected + "T12:00:00Z").getUTCDay();
  const first = addDays(selected, -((weekday + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}

function slot(visit, placement = "", compact = false) {
  const label = [clock(visit.start), fullName(visit), title(visit), status(visit)].join(" · ");
  const classes = ["ops-slot", "slot-" + visit.status];
  if (compact) classes.push("is-compact");
  return `<button type="button" class="${classes.join(" ")}" data-action="ops-appt"
    data-id="${esc(visit.id)}" aria-haspopup="dialog" aria-label="${esc(label)}" title="${esc(label)}" ${placement}>
    <span>${clock(visit.start)}${icon(visit.status === "completed" ? "check" : "calendar",12)}</span><strong>${title(visit)}</strong><small>${fullName(visit)}</small></button>`;
}

function dayBoard(day, people, list, personView) {
  const rows = list.filter(a => a.date === day && a.status !== "cancelled");
  const hourLabels = Array.from({ length: 11 }, (_, i) =>
    `<span style="--at:${i * 10}%">${clock(540 + i * 60)}</span>`).join("");
  return `<div class="ops-board-scroll" role="region" aria-label="${op("roster")}" tabindex="0">
    <div class="ops-day-grid" style="--people:${people.length}">
    <div class="ops-axis-head">${icon("clock",17)}<span>${t("time")}</span></div>
    ${people.map(p => {
      const active = rows.some(a => a.staff === p.id && a.status === "confirmed" && a.start <= NOW && a.start + getService(a.service).duration + 10 > NOW);
      return `<div class="ops-lane-head">${personView(p)}<strong>${p.name}</strong><small>${day === TODAY ? t(active ? "busy" : "available") : branches[p.branch]}</small></div>`;
    }).join("")}
    <div class="ops-time-axis">${hourLabels}</div>
    ${people.map(p => `<div class="ops-lane"><div class="ops-break"><span>${op("pause")}</span></div>
      ${day === TODAY ? `<div class="ops-now" style="top:${(NOW - 540) / 6}%" aria-hidden="true"></div>` : ""}
      ${rows.filter(a => a.staff === p.id).map(a => {
        const minutes = getService(a.service).duration;
        return slot(a, `style="--at:${(a.start - 540) / 6}%;--length:${minutes / 6}%"`, minutes < 40);
      }).join("")}</div>`).join("")}</div></div>`;
}

function weekBoard(days, people, list, personView) {
  return `<div class="ops-board-scroll" role="region" aria-label="${op("week")}" tabindex="0"><table class="ops-week-board">
    <thead><tr><th scope="col">${t("specialist")}</th>${days.map(d =>
      `<th scope="col" class="${d === TODAY ? "is-today" : ""}">${cap(date(d,{weekday:"short"}))}<b>${shortDay(d)}</b></th>`).join("")}</tr></thead>
    <tbody>${people.map(p => `<tr><th scope="row"><span class="ops-week-person">${personView(p)}<span>${p.name}</span></span></th>
      ${days.map(d => {
        const daily = list.filter(a => a.staff === p.id && a.date === d && a.status !== "cancelled");
        return `<td class="${d === TODAY ? "is-today" : ""}">${daily.length ? daily.map(a => slot(a)).join("") : '<span aria-hidden="true">—</span>'}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>`;
}

export function schedule(view, day, people, list, personView, renderTimeline) {
  const sorted = [...list].sort(chronological);
  const days = weekDates(day);
  const weekly = view === "week";
  const visible = weekly ? days : [day];
  const mobile = visible.map(d => `<section class="ops-pocket-day">${weekly ? `<h3>${cap(date(d,{weekday:"long",day:"numeric",month:"short"}))}</h3>` : ""}
    ${renderTimeline(sorted.filter(a => a.date === d && a.status !== "cancelled"))}</section>`).join("");
  return `<div class="ops-calendar-key"><span class="ops-slot-key confirmed">${t("confirmed")}</span><span class="ops-slot-key completed">${t("completed")}</span></div>
    ${weekly ? weekBoard(days, people, sorted, personView) : dayBoard(day, people, sorted, personView)}
    <div class="ops-pocket-schedule">${mobile}</div>`;
}

export function appointmentSheet(id) {
  const a = db.appointments.find(item => item.id === id);
  if (!a) return `<p>${t("noRows")}</p>`;
  const service = getService(a.service);
  const fields = [
    [t("customer"), fullName(a)], [t("specialist"), staff[a.staff].name],
    [t("branch"), branches[a.branch]], [t("duration"), service.duration + " min"],
    [t("status"), status(a)], [t(a.status === "completed" ? "paid" : "price"), amount(a.status === "completed" ? a.paid : service.cents)],
  ];
  return `<div class="ops-sheet"><p class="ops-sheet-time">${icon("clock",16)}${cap(shortDay(a.date))} · ${clock(a.start)} – ${clock(a.start + service.duration)}</p>
    <h3>${title(a)}</h3><dl>${fields.map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <a class="button secondary" href="#crm/${a.customer}">${icon("user",16)}${op("openRecord")}</a></div>`;
}

function scopedVisits() {
  return db.appointments.filter(a => state.adminBranch === "all" || String(a.branch) === state.adminBranch);
}
function clientRows(visits) {
  const byClient = new Map();
  for (const visit of visits) {
    if (!byClient.has(visit.customer)) byClient.set(visit.customer, []);
    byClient.get(visit.customer).push(visit);
  }
  return customers.flatMap((name,id) => {
    const history = (byClient.get(id) || []).sort((a,b) => chronological(b,a));
    if (state.adminBranch !== "all" && !history.length) return [];
    return [{ id, name, history }];
  });
}

const match = text => text.trim().normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
function directory(items, selected, query) {
  const filtered = items.filter(item => match(item.name).includes(match(query)));
  const list = filtered.map(({ id, name, history }) => {
    const last = history.find(a => a.status === "completed");
    const next = history.filter(a => a.status === "confirmed").sort(chronological)[0];
    return `<li><a href="#crm/${id}" ${id === selected ? 'aria-current="true"' : ""}>
      ${avatar(name,true)}<span><b>${name}</b><small>${last ? op("recentVisit") + " · " + shortDay(last.date) : next ? op("pendingFirst") : op("noCompleted")}</small></span>${icon("next",14)}</a></li>`;
  }).join("");
  return `<p class="crm-result-count" role="status">${filtered.length} · ${op("clients")}</p>${filtered.length ? `<ul class="crm-list">${list}</ul>` : `<p class="crm-no-match">${op("noMatches")}</p>`}`;
}

function profile(item) {
  if (!item) return `<section class="ops-block"><p>${op("noBookings")}</p></section>`;
  const { id, name, history } = item;
  const completed = history.filter(a => a.status === "completed");
  const next = history.filter(a => a.status === "confirmed").sort(chronological)[0];
  const paid = completed.reduce((sum,a) => sum + a.paid,0);
  const club = id === 0 ? loyaltySnapshot(db) : null;
  const mainStats = [[op("paidTotal"),amount(paid)],[op("visitsDone"),completed.length],[t("nextVisit"),next ? shortDay(next.date) : "—"]];
  const recordList = list => list.map(a => `<li><button type="button" data-action="ops-appt" data-id="${esc(a.id)}" aria-haspopup="dialog">
    <span class="crm-stamp"><b>${a.date.slice(-2)}</b><small>${date(a.date,{month:"short"})}</small></span>
    <span><strong>${title(a)}</strong><small>${clock(a.start)} · ${staff[a.staff].name} · ${branches[a.branch]}</small></span>
    <span class="crm-state">${status(a)}</span>${icon("next",14)}</button></li>`).join("");
  return `<article class="crm-file"><a class="ops-link crm-return" href="#crm">${icon("back",15)}${op("directory")}</a>
    <header class="crm-file-head">${avatar(name)}<div><p>${op("record")} · ${String(id+1).padStart(3,"0")}</p><h2>${name}</h2></div></header>
    <dl class="crm-stats">${mainStats.map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <section class="crm-loyalty">${icon("crown",22)}<div><h3>${t("club")}</h3><p>${club ? (club.platinum ? op("platinum") : t("level")) : op("noLoyalty")}</p></div>
    ${club ? `<dl class="crm-points"><div><dt>${op("spendable")}</dt><dd>${club.spendable.toLocaleString(db.lang)}</dd></div><div><dt>${op("earned")}</dt><dd>${club.earned.toLocaleString(db.lang)}</dd></div></dl>` : ""}</section>
    ${next ? `<section class="crm-history"><h3>${t("upcoming")}</h3><ul>${recordList(history.filter(a => a.status === "confirmed").sort(chronological))}</ul></section>` : ""}
    <section class="crm-history"><h3>${op("history")}</h3>${history.some(a => a.status !== "confirmed") ? `<ul>${recordList(history.filter(a => a.status !== "confirmed"))}</ul>` : `<p>${op("noPrevious")}</p>`}</section>
    ${club ? `<section class="crm-history"><h3>${op("ledger")}</h3><ul class="crm-ledger">${[...db.ledger].reverse().map(tx =>
      `<li><span>${t(tx.key)}</span><b>${tx.points > 0 ? "+" : ""}${tx.points.toLocaleString(db.lang)} ${t("points")}</b></li>`).join("")}</ul></section>` : ""}</article>`;
}

export function clientWorkspace(rawId) {
  const items = clientRows(scopedVisits());
  const active = items.find(item => String(item.id) === rawId) || items[0];
  const query = state.crmQuery || "";
  return `<div class="crm-workspace ${rawId && active && String(active.id) === rawId ? "crm-has-selection" : ""}" data-client="${active?.id ?? ""}">
    <section class="crm-directory"><h2>${op("directory")}</h2><label class="crm-search-box">${icon("search",18)}
    <input type="search" class="crm-search" value="${esc(query)}" aria-label="${op("findClient")}" placeholder="${op("findClient")}"></label>
    <div class="crm-results">${directory(items,active?.id,query)}</div></section>${profile(active)}</div>`;
}

document.addEventListener("input", event => {
  if (!event.target.classList.contains("crm-search")) return;
  state.crmQuery = event.target.value;
  const layout = event.target.closest(".crm-workspace");
  layout.querySelector(".crm-results").innerHTML = directory(clientRows(scopedVisits()), Number(layout.dataset.client), state.crmQuery);
});
