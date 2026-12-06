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
} from "./ui.js";
import {
  getService,
  treatments,
  staff,
  branches,
  specialists,
} from "./catalogue.js";
import { TODAY, NOW, addDays, clock, freeSlots } from "./model.js";
import { picture } from "./photographs.js";
import { portrait, factRows } from "./customer.js";
const steps = ["branch", "specialist", "calendar", "summary"];
const stepLabels = ["branch", "specialist", "stepDate", "summary"];
const lastDay = addDays(TODAY, 60);
const address = ["Via della Seta 8", "Via dei Giardini 24"];
const path = (d, step) =>
  "book/" + d.service + "/" + step + (d.editingId ? "/" + d.editingId : "");
const available = (d, date = d.date, person = d.person) =>
  freeSlots(db, getService(d.service), d.branch, person, date, d.editingId);
function initDraft(s) {
  return {
    service: s.id,
    branch: db.branch,
    person: "any",
    date: TODAY,
    week: TODAY,
    start: null,
    month: TODAY.slice(0, 7),
  };
}
function locationCards(d) {
  return `<div class="select-studios">${branches
    .map((name, i) => {
      const selected = i === d.branch;
      return btn(
        "book-location",
        `${picture(i ? "venezia" : "hero", db.lang, { sizes: "(min-width:900px) 25vw, 36vw", decorative: true })}<span class="choice-info"><strong>${name}</strong><small>${address[i]}</small><span>${treatments.filter((service) => specialists(service, i).length).length} ${t("servicesCount")}</span></span><i class="choice-check">${selected ? icon("check", 15) : ""}</i>`,
        "studio-choice",
        `data-id="${i}" aria-pressed="${selected}"`,
      );
    })
    .join("")}</div>`;
}
function nextOpening(d, person) {
  for (let i = 0; i <= 60; i++) {
    const day = addDays(TODAY, i),
      slots = available(d, day, person);
    if (slots.length) return { day, slots };
  }
}
function openingLabel(opening) {
  return opening
    ? (opening.day === TODAY ? t("today") : date(opening.day)) +
        " · " +
        clock(opening.slots[0].start)
    : t("noSlots");
}
function staffProfile(id) {
  const d = state.draft,
    p = staff.find((p) => String(p.id) === id);
  if (!p || !d) return "";
  const opening = nextOpening(d, p.id);
  return `<article class="staff-file"><div class="profile-identity">${portrait(p)}<div><small>${branches[p.branch]}</small><h3>${p.name}</h3></div></div>
    <p>${db.lang === "it" ? "In atelier si dedica a" : "In the studio, their focus is"} ${p.cats.map(t).join(", ").toLocaleLowerCase()}.</p>
    <h4>${t("appointmentsFor")} ${getService(d.service)[db.lang]}</h4>${
      opening
        ? `<p>${cap(date(opening.day, { dateStyle: "full" }))}</p><div class="profile-slots">${opening.slots
            .slice(0, 4)
            .map((x) =>
              btn(
                "staff-time",
                clock(x.start),
                "book-slot",
                `data-id="${p.id}/${opening.day}/${x.start}"`,
              ),
            )
            .join("")}</div>`
        : `<p>${t("noTimes")}</p>`
    }
    ${btn("use-person", t("choosePerson"), "button", `data-id="${p.id}"`)}</article>`;
}
function personnel(s, d) {
  const people = [{ id: "any", name: t("any") }, ...specialists(s, d.branch)];
  return `<fieldset class="roster"><legend class="sr-only">${t("choosePerson")}</legend>${people
    .map((p) => {
      const checked = String(d.person) === String(p.id);
      return `<div class="roster-entry ${checked ? "chosen" : ""}"><label class="roster-select">
      ${p.id === "any" ? '<span class="roster-any">' + icon("team", 24) + "</span>" : portrait(p)}
      <span><strong>${p.name}</strong><small>${p.cats ? p.cats.map(t).join(" · ") : t("anyIntro")}</small></span>
      <input type="radio" name="booking-staff" data-action="book-staff" data-id="${p.id}" ${checked ? "checked" : ""}></label>
      <div class="roster-foot"><span title="${t("freeToday")}"><span class="sr-only">${t("freeToday")}</span>${icon("clock", 15)} ${openingLabel(nextOpening(d, p.id))}</span>${p.cats ? btn("staff-profile", t("profilePreview") + icon("next", 14), "profile-open", `data-id="${p.id}" aria-haspopup="dialog" aria-label="${t("profilePreview")} · ${p.name}"`) : ""}</div></div>`;
    })
    .join("")}</fieldset>`;
}
function calendar(d) {
  const first = d.month + "-01",
    offset = (new Date(first + "T12:00Z").getUTCDay() + 6) % 7;
  const last = new Date(
    Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0),
  ).getUTCDate();
  const days = Array.from({ length: last }, (_, i) => {
    const iso = d.month + "-" + String(i + 1).padStart(2, "0"),
      disabled = iso < TODAY || iso > lastDay || !available(d, iso).length;
    return btn(
      "pick-day",
      String(i + 1),
      "month-day",
      `data-id="${iso}" aria-label="${date(iso, { dateStyle: "full" })}" aria-pressed="${iso === d.date}" ${disabled ? "disabled" : ""}`,
    );
  }).join("");
  return `<div class="calendar-head">${tool("month-prev", "back", "prevMonth", "icon-btn", d.month <= TODAY.slice(0, 7) ? "disabled" : "")}<strong>${cap(date(first, { month: "long", year: "numeric" }))}</strong>${tool("month-next", "next", "nextMonth", "icon-btn", d.month >= lastDay.slice(0, 7) ? "disabled" : "")}</div><div class="calendar-grid">${Array.from({ length: 7 }, (_, i) => `<small>${date(addDays("2026-11-30", i), { weekday: "short" })}</small>`).join("")}${"<span></span>".repeat(offset)}${days}</div>`;
}
function dayTimes(s, d) {
  const slots = available(d),
    days = [];
  for (let i = 0; i < 7; i++) {
    const day = addDays(d.week, i);
    if (day > lastDay) break;
    days.push(
      btn(
        "pick-day",
        `<small>${day===TODAY ? t("today") : date(day,{weekday:"short"})}</small><b>${Number(day.slice(-2))}</b>`,
        "rail-day",
        `data-id="${day}" aria-label="${date(day, { dateStyle: "full" })}" aria-pressed="${day === d.date}" ${day === TODAY ? 'aria-current="date"' : ""} ${available(d, day).length ? "" : "disabled"}`,
      ),
    );
  }
  const starts = Array.from({ length: 20 }, (_, i) => 540 + i * 30).filter(
    (n) => n + s.duration + 10 <= 1140,
  );
  const periods = [
    ["morning", 0, 720],
    ["afternoon", 720, 1020],
    ["evening", 1020, 1440],
  ];
  return `<div class="dates-toolbar"><b>${cap(date(d.week, { month: "long", year: "numeric" }))}</b>${btn("show-month", icon("calendar", 17) + t("fullCalendar"), "underlink")}</div>
 <div class="date-rail">${tool("week-prev", "back", "previousWeek", "rail-nav", d.week <= TODAY ? "disabled" : "")}<div class="days-scroll">${days.join("")}</div>${tool("week-next", "next", "nextWeek", "rail-nav", addDays(d.week, 7) > lastDay ? "disabled" : "")}</div>
 <div class="selected-date"><span>${t("selectSlot")}</span><strong>${cap(date(d.date, { weekday: "long", day: "numeric", month: "long" }))}</strong></div><div class="slot-periods">${periods
   .map(([label, from, to]) => {
     const times = starts.filter((n) => n >= from && n < to);
     if (!times.length) return "";
     if (!times.some((start) => slots.some((x) => x.start === start)))
       return `<section class="closed-period"><h2>${t(label)}</h2><span>${t("noTimes")}</span></section>`;
     return `<section><h2>${t(label)}</h2><div class="slot-options">${times
       .map((start) => {
         const ok = slots.some((x) => x.start === start),
           past = d.date === TODAY && start <= NOW,
           selected = start === d.start;
         const name =
           clock(start) + (ok ? "" : " · " + t(past ? "passed" : "notFree"));
         return btn(
           "pick-time",
           clock(start) +
             (selected
               ? icon("check", 14)
               : !ok
                 ? '<span aria-hidden="true"> −</span>'
                 : ""),
           "book-slot " + (past ? "elapsed" : ""),
           `data-id="${start}" aria-label="${name}" title="${name}" aria-pressed="${selected}" ${ok ? "" : "disabled"}`,
         );
       })
       .join("")}</div></section>`;
   })
   .join(
     "",
   )}</div>${slots.length ? "" : `<p role="status">${t("noSlots")} · ${t("changeDay")}</p>`}`;
}
function booking(id, requested, editingId) {
  const s = getService(id) || treatments[0];
  if (
    state.draft?.service !== s.id ||
    (state.draft?.editingId || undefined) !== editingId
  ) {
    state.draft = initDraft(s);
    if (editingId) {
      const old = db.appointments.find(
        (a) =>
          a.id === editingId &&
          a.customer === 0 &&
          a.status === "confirmed" &&
          a.service === s.id,
      );
      if (!old)
        return `<p>${t("bookFail")}</p>${link("visits", "visits", "button")}`;
      Object.assign(state.draft, {
        editingId,
        branch: old.branch,
        person: String(old.staff),
        date: old.date,
        week: old.date,
        month: old.date.slice(0, 7),
      });
    }
  }
  const d = state.draft,
    slot = available(d).find((x) => x.start === d.start);
  let step = steps.includes(requested) ? requested : "branch";
  if (step === "summary" && !slot) step = "calendar";
  const index = steps.indexOf(step),
    names = ["stepBranch", "stepPerson", "stepWhen", "stepReview"];
  const crumb = index === 0 ? "service/" + s.id : path(d, steps[index - 1]);
  const photo = picture(s.photo, db.lang, {
    sizes: "(min-width:900px) 34vw,80px",
    decorative: true,
    priority: true,
  });
  const values = [
    [t("branch"), branches[d.branch]],
    [t("specialist"), slot ? staff[slot.staff].name : t("any")],
    [t("date"), cap(date(d.date, { dateStyle: "full" }))],
    [t("time"), slot ? clock(slot.start) : "—"],
    [t("duration"), s.duration + " min"],
    [t("deposit"), amount(0)],
    [t("paySalon"), amount(s.cents)],
  ];
  const summary =
    step === "summary"
      ? `<div class="review-service">${photo}<div><small>${t(s.cat)}</small><h2>${s[db.lang]}</h2></div></div><div class="summary-facts">${factRows(values.slice(0, 5))}</div><div class="summary-money">${factRows(values.slice(5))}</div><div class="review-policy">${icon("wallet", 19)}<div><strong>${t("paySalon")}</strong><p>${t("demoPay")}</p><p>${t("policy")}</p></div></div>`
      : "";
  const content =
    step === "branch"
      ? locationCards(d)
      : step === "specialist"
        ? personnel(s, d)
        : step === "calendar"
          ? dayTimes(s, d)
          : summary;
  const continueButton =
    step === "summary"
      ? btn("confirm", t("confirm"), "button")
      : step === "calendar" && !slot
        ? btn("continue", t("nextStep"), "button", "disabled")
        : link(path(d, steps[index + 1]), "nextStep", "button");
  return `<div class="booking-page"><div class="flow-top"><a class="circle-back" href="#${crumb}" aria-label="${t("backStep")}">${icon("back")}</a><span>${t(d.editingId ? "moveBooking" : "booking")}</span><small>${String(index + 1).padStart(2, "0")} / 04</small></div>
 <div class="flow-layout"><aside class="flow-aside">${photo}<div><span class="folio-label">${t(s.cat)}</span><h2>${s[db.lang]}</h2><p>${s.duration} min · ${amount(s.cents)}</p></div></aside>
 <div class="flow-main"><ol class="step-meter">${steps.map((key, i) => `<li class="${i <= index ? "visited" : ""}" ${i === index ? 'aria-current="step"' : ""}>${i < index ? `<a href="#${path(d, key)}">${t(stepLabels[i])}</a>` : t(stepLabels[i])}</li>`).join("")}</ol>
 <h1>${t(names[index])}</h1>${step === "branch" ? `<p class="flow-deck">${t("branchDesc")}</p>` : step === "specialist" ? `<p class="flow-deck">${icon("pin", 16)} ${branches[d.branch]}</p>` : ""}${content}
 <div class="flow-dock"><div><small>${step === "summary" ? t("paySalon") : s[db.lang]}</small><b>${amount(s.cents)}${slot && step === "calendar" ? ` <small>· ${clock(slot.start)}</small>` : ""}</b></div>${continueButton}</div></div></div></div>`;
}

export { booking, calendar, staffProfile };
