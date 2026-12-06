import {
  db,
  state,
  reload,
  reset,
  persist,
  KEY,
  t,
  go,
  notify,
  brand,
  link,
  btn,
  tool,
  icon,
  avatar,
  date,
  empty,
} from "./ui.js";
import {
  listing,
  detail,
  visits,
  visit,
  welcome,
  branchesView,
} from "./customer.js";
import { membership, credentialBody } from "./club.js";
import { booking, staffProfile, calendar as renderMonth } from "./booking.js";
import { picture } from "./photographs.js";
import { calendarEvent } from "./calendar-file.js";
import { lounge } from "./lounge.js";
import {
  dashboard,
  crm,
  appointmentSheet,
  calendarPage,
  team,
  settings,
  designSystem,
} from "./studio.js";
import { branches, getService } from "./catalogue.js";
import {
  TODAY,
  addDays,
  createBooking,
  redeem,
  rewards,
  clientVisits,
  clock,
} from "./model.js";
const app = document.querySelector("#app"),
  dialog = document.querySelector("#dialog");
const clientNav = [
  ["home", "home", "home"],
  ["services", "services", "flower"],
  ["visits", "visits", "calendar"],
  ["favorites", "favorites", "heart"],
  ["club", "club", "crown"],
];
const studioNav = [
  ["dashboard", "overview", "grid"],
  ["calendar", "calendar", "calendar"],
  ["team", "team", "team"],
  ["crm", "crm", "user"],
];
const routes = {
  home: () => lounge("a"),
  welcome,
  "concept-a": () => lounge("a"),
  "concept-b": () => lounge("b"),
  "concept-c": () => lounge("c"),
  services: () => listing(),
  favorites: () => listing(true),
  service: detail,
  book: booking,
  club: membership,
  visits,
  visit,
  success: (id) => visit(id, true),
  dashboard,
  crm,
  calendar: calendarPage,
  team,
  locations: branchesView,
  profile: settings,
  system: designSystem,
};
const getRoute = () => location.hash.slice(1).split("/");
const current = () =>
  Object.hasOwn(routes, getRoute()[0]) ? getRoute()[0] : "home";
const studio = () =>
  ["dashboard", "calendar", "team", "crm"].includes(current());
const routeLabel = () =>
  ({
    "concept-a": "home",
    "concept-b": "home",
    "concept-c": "home",
    welcome: "tour",
    service: "service",
    book: "booking",
    visit: "bookingDetail",
    success: "booked",
    dashboard: "overview",
  })[current()] || current();
function navItem([path, label, sym]) {
  const selected =
    path === current() ||
    (path === "home" && current().startsWith("concept-")) ||
    (path === "services" && ["service", "book"].includes(current())) ||
    (path === "visits" && ["success", "visit"].includes(current()));
  return (
    '<a href="#' +
    path +
    '" class="nav-item ' +
    (selected ? "active" : "") +
    '" ' +
    (selected ? 'aria-current="page"' : "") +
    ">" +
    icon(sym, 19) +
    "<span>" +
    t(label) +
    "</span></a>"
  );
}
function navLinks() {
  return (
    '<div class="nav-group"><div class="nav-label">' +
    t(studio() ? "studio" : "space") +
    "</div>" +
    (studio() ? studioNav : clientNav).map(navItem).join("") +
    '</div><div class="nav-group"><div class="nav-label">' +
    t("maison") +
    "</div>" +
    navItem(["locations", "locations", "pin"]) +
    "</div>"
  );
}
function secondaryNav() {
  return (
    navItem(
      studio()
        ? ["home", "backCustomer", "home"]
        : ["dashboard", "dashboard", "chart"],
    ) + navItem(["system", "system", "layers"])
  );
}
function sidebar() {
  return (
    '<aside class="sidebar">' +
    brand() +
    '<nav aria-label="' +
    t("nav") +
    '">' +
    navLinks() +
    '</nav><div class="side-bottom"><div class="side-secondary">' +
    secondaryNav() +
    '</div><a href="' +
    (studio() ? "#home" : "#profile") +
    '" class="user-link">' +
    avatar(studio() ? "Alessandra Sala" : "Giulia Rossi") +
    "<span><b>" +
    (studio() ? "Alessandra Sala" : "Giulia Rossi") +
    "</b><small>" +
    t(studio() ? "backCustomer" : "profile") +
    "</small></span>" +
    icon("chev", 16) +
    "</a></div></aside>"
  );
}
function topbar() {
  if (!studio()) return clientHeader();
  return (
    '<header class="topbar"><div class="breadcrumbs">' +
    icon(studio() ? "grid" : "leaf", 17) +
    "<span>" +
    t(studio() ? "studio" : "personal") +
    "</span><i>/</i><b>" +
    t(routeLabel()) +
    '</b></div><div class="mobile-brand">' +
    brand() +
    '</div><div class="header-tools">' +
    (studio()
      ? '<span class="branch-btn">' +
        icon("pin", 17) +
        t("brandArea") +
        "</span>"
      : btn(
          "branch",
          icon("pin", 17) +
            "<span>" +
            branches[
              current() === "book" && state.draft
                ? state.draft.branch
                : db.branch
            ] +
            "</span>" +
            icon("chev", 14),
          "branch-btn",
          'aria-haspopup="dialog"',
        ) +
        '<i class="divider"></i>' +
        tool(
          "notifications",
          "bell",
          "notifications",
          "icon-btn alert-btn " + (!db.read ? "unread" : ""),
        )) +
    "</div></header>"
  );
}
function clientHeader() {
  if (current() === "welcome") return "";
  return `<header class="maison-header"><div class="maison-mast">${brand()}<nav class="maison-links" aria-label="${t("nav")}">${[
    ["home", "maison", "home"],
    ["services", "services", "flower"],
    ["visits", "visits", "calendar"],
    ["club", "club", "crown"],
  ]
    .map(navItem)
    .join("")}</nav><div class="maison-tools">
  ${current() === "book" ? "" : btn("branch", icon("pin", 17) + `<span>${branches[db.branch]}</span>` + icon("chev", 14), "studio-switch", 'aria-haspopup="dialog"')}
  ${tool("notifications", "bell", "notifications", "mast-icon " + (!db.read ? "has-news" : ""))}${btn("menu", avatar("Giulia Rossi"), "mast-menu", `aria-label="${t("menuTitle")}" aria-haspopup="dialog"`)}</div></div></header>`;
}
function bottomNav() {
  if (["welcome", "service", "book"].includes(current())) return "";
  const entries = studio()
    ? studioNav
    : [
        ["home", "home", "home"],
        ["services", "services", "flower"],
        ["visits", "shortVisits", "calendar"],
        ["club", "rewardsNav", "crown"],
        ["profile", "profile", "user"],
      ];
  return `<nav class="bottom-nav" aria-label="${t("nav")}">${entries.map(navItem).join("")}${studio() ? btn("menu", icon("menu", 19) + "<span>" + t("more") + "</span>", "nav-item") : ""}</nav>`;
}
function extras() {
  return [
    ["favorites", "favorites", "heart"],
    ["locations", "locations", "pin"],
    ["welcome", "tour", "leaf"],
    ["dashboard", "dashboard", "chart"],
    ["system", "system", "layers"],
  ]
    .map(navItem)
    .join("");
}

function render() {
  document.documentElement.lang = db.lang;
  document.documentElement.dataset.theme = db.theme;
  const c = current();
  document.body.dataset.area = studio() ? "studio" : "customer";
  document.body.dataset.route = c;
  document.title = t(routeLabel()) + " · Bella Vita Milano";
  app.innerHTML =
    '<a href="#main" class="skip" data-action="skip">' +
    t("skip") +
    "</a>" +
    (studio() ? sidebar() : "") +
    '<div class="workspace">' +
    topbar() +
    '<main id="main" tabindex="-1">' +
    routes[c](...getRoute().slice(1)) +
    (c === "profile"
      ? '<p class="portfolio-notice">' + t("portfolioNotice") +
        '</p><nav class="profile-links">' + extras() + "</nav>"
      : "") +
    "</main></div>" +
    bottomNav();
  syncCategoryRail();
}
function syncCategoryRail() {
  const parent = app.querySelector(".category-rail");
  if (!parent) return;
  const rail = parent.firstElementChild,
    button = parent.querySelector(".rail-more");
  const sync = () => {
    const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    button.classList.toggle("rewind", end);
    button.setAttribute(
      "aria-label",
      t(end ? "prevCategories" : "moreCategories"),
    );
  };
  rail.addEventListener("scroll", sync, { passive: true });
  sync();
}
function modal(title, content) {
  dialog.innerHTML =
    '<div class="modal-head"><h2 id="modal-title">' +
    t(title) +
    "</h2>" +
    tool("close", "close", "close") +
    "</div>" +
    content;
  dialog.setAttribute("aria-labelledby", "modal-title");
  if (!dialog.open) dialog.showModal();
}
function close() {
  if (dialog.open) dialog.close();
}
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
});
function rerender(action, id) {
  const scroll = window.scrollY;
  render();
  window.scrollTo(0, scroll);
  if (action) {
    const targets = app.querySelectorAll("[data-action]");
    [...targets]
      .find(
        (x) =>
          x.dataset.action === action &&
          (id === undefined || x.dataset.id === id),
      )
      ?.focus({ preventScroll: true });
  }
}
const modalBranch = () => {
  const active = current() === "book" && state.draft ? state.draft.branch : db.branch;
  modal("chooseBranch",branches.map((name,i)=>btn("set-branch",picture(i ? "venezia" : "hero",db.lang,{sizes:"64px",decorative:true})+
    `<span><b>${name}</b><small>${i ? "Via dei Giardini 24" : "Via della Seta 8"}</small></span>`+
    (active===i ? icon("check",18):""),"modal-option atelier-option",`data-id="${i}" aria-pressed="${active===i}"`)).join(""));
};
function notifications() {
  db.read = true;
  persist();
  document.querySelector(".has-news")?.classList.remove("has-news");
  const a = clientVisits(db)[0];
  modal(
    "notifications",
    a
      ? '<a class="notice-row" href="#visit/' +
          a.id +
          '">' +
          icon("calendar") +
          "<div><b>" +
          t("reminder") +
          "</b><p>" +
          getService(a.service)[db.lang] +
          " · " +
          date(a.date) +
          " · " +
          clock(a.start) +
          "</p></div></a>"
      : empty("notificationEmpty"),
  );
}
const actions = {
  skip: () => document.querySelector("main").focus(),
  close,
  branch: modalBranch,
  notifications,
  menu: () =>
    modal(
      "menuTitle",
      '<div class="menu-links">' +
        navLinks() +
        navItem(["welcome", "tour", "leaf"]) +
        secondaryNav() +
        navItem(["profile", "profile", "settings"]) +
        "</div>",
    ),
  "set-branch": (id) => {
    db.branch = Number(id);
    if (current() === "book" && state.draft)
      Object.assign(state.draft, {
        branch: db.branch,
        person: "any",
        start: null,
      });
    persist();
    close();
    render();
    app.querySelector('[data-action="branch"]')?.focus({ preventScroll: true });
    notify(branches[db.branch]);
  },
  slide: (id) => {
    state.slide = Number(id);
    rerender();
    app.querySelector(".lh-turn")?.focus({preventScroll:true});
  },
  filter: (id) => {
    state.cat = id;
    rerender("filter", id);
    app
      .querySelector('[data-action="filter"][aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  },
  clear: () => {
    state.cat = "all";
    state.search = "";
    render();
  },
  favorite: (id) => {
    const exists = db.favorites.includes(id);
    db.favorites = exists
      ? db.favorites.filter((x) => x !== id)
      : [...db.favorites, id];
    persist();
    rerender("favorite", id);
    notify(t(exists ? "favDropped" : "favSaved"));
  },
  "pick-day": (id) => {
    const wasOpen = dialog.open;
    close();
    if (wasOpen) {
      state.draft.week = id;
      state.draft.month = id.slice(0, 7);
    }
    state.draft.date = id;
    state.draft.start = null;
    rerender("pick-day", id);
    if (wasOpen)
      document.querySelector('.rail-day[aria-pressed="true"]')?.focus();
  },
  "pick-time": (id) => {
    state.draft.start = Number(id);
    rerender("pick-time", id);
  },
  "book-location": (id) => {
    Object.assign(state.draft, {
      branch: Number(id),
      person: "any",
      start: null,
    });
    rerender("book-location", id);
  },
  "book-staff": (id) => {
    Object.assign(state.draft, { person: id, start: null });
    rerender("book-staff", id);
  },
  "ops-appt": (id) => modal("bookingDetail", appointmentSheet(id)),
  "staff-profile": (id) => modal("profilePreview", staffProfile(id)),
  "use-person": (id) => {
    close();
    actions["book-staff"](id);
  },
  "staff-time": (id) => {
    const [person, day, start] = id.split("/");
    Object.assign(state.draft, {
      person,
      date: day,
      week: day,
      month: day.slice(0, 7),
      start: Number(start),
    });
    close();
    go(
      "book/" +
        state.draft.service +
        "/calendar" +
        (state.draft.editingId ? "/" + state.draft.editingId : ""),
    );
  },
  "more-categories": () => {
    const rail = app.querySelector(".category-rail > :first-child");
    if (rail)
      rail.scrollTo({
        left:
          rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2
            ? 0
            : rail.scrollLeft + rail.clientWidth * 0.8,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  },
  "show-month": () => {
    state.draft.month = state.draft.date.slice(0, 7);
    modal("fullCalendar", renderMonth(state.draft));
  },
  "week-prev": () => shiftWeek(-7),
  "week-next": () => shiftWeek(7),
  "add-calendar": (id) => {
    const a = db.appointments.find(
      (x) => x.id === id && x.customer === 0 && x.status === "confirmed",
    );
    if (!a) return;
    const url = URL.createObjectURL(
      new Blob([calendarEvent(a, db.lang)], {
        type: "text/calendar;charset=utf-8",
      }),
    );
    const el = document.createElement("a");
    el.href = url;
    el.download = "bella-vita-" + a.date + ".ics";
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    notify(t("calendarOk"));
  },
  "month-prev": () => month(-1),
  "month-next": () => month(1),
  confirm: () => {
    const a = createBooking(db, state.draft);
    if (!a) {
      state.draft.start = null;
      render();
      notify(t("bookFail"));
      return;
    }
    persist();
    state.draft = null;
    go("success/" + a.id);
  },
  "cancel-q": (id) =>
    modal(
      "cancelQ",
      '<div class="form-actions">' +
        btn("close", t("keep"), "button secondary") +
        btn("cancel", t("cancel"), "button", 'data-id="' + id + '"') +
        "</div>",
    ),
  cancel: (id) => {
    const a = db.appointments.find((x) => x.id === id && x.customer === 0);
    if (a) a.status = "cancelled";
    persist();
    close();
    go("visits");
    notify(t("cancelled"));
  },
  reward: (id) => {
    const r = rewards.find((x) => x.key === id);
    modal(
      "confirmRedeem",
      "<p>" +
        t(r.key) +
        " · " +
        r.cost +
        " " +
        t("points") +
        "</p>" +
        btn("redeem", t("confirmRedeem"), "button", 'data-id="' + id + '"'),
    );
  },
  redeem: (id) => {
    const ok = redeem(db, id);
    persist();
    close();
    render();
    notify(t(ok ? "redeemed" : "unavailable"));
  },
  "member-code": () => modal("code", credentialBody()),
  "reset-q": () =>
    modal(
      "resetDemo",
      "<p>" +
        t("resetQuestion") +
        '</p><div class="form-actions">' +
        btn("close", t("close"), "button secondary") +
        btn("reset", t("resetDemo"), "button") +
        "</div>",
    ),
  reset: () => {
    reset();
    state.draft = null;
    close();
    render();
    notify(t("resetDone"));
  },
  "validate-field": () => {
    const value = document.getElementById("sample-name").value.trim();
    state.fieldState = value ? "success" : "error";
    render();
    document.getElementById("sample-name").value = value;
    document.getElementById("sample-name").focus();
  },
  "sample-toast": () => notify(t("success")),
  "sample-dialog": () =>
    modal(
      "components",
      "<p>" + t("sample") + "</p>" + btn("close", t("close"), "button"),
    ),
};
function shiftWeek(n) {
  const week = addDays(state.draft.week, n);
  state.draft.week = week < TODAY ? TODAY : week;
  state.draft.date = state.draft.week;
  state.draft.start = null;
  rerender(n < 0 ? "week-prev" : "week-next");
}
function month(n) {
  const d = new Date(state.draft.month + "-01T12:00Z");
  d.setUTCMonth(d.getUTCMonth() + n);
  state.draft.month = d.toISOString().slice(0, 7);
  modal("fullCalendar", renderMonth(state.draft));
  dialog
    .querySelector(
      n < 0 ? '[data-action="month-prev"]' : '[data-action="month-next"]',
    )
    ?.focus();
}
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target || target.disabled) {
    if (dialog.open && e.target.closest("a")) close();
    return;
  }
  if (target.matches('input[type="radio"]')) return;
  const fn = actions[target.dataset.action];
  if (fn) {
    e.preventDefault();
    fn(target.dataset.id);
  }
});
document.addEventListener("change", (e) => {
  const { id, value } = e.target;
  if (e.target.name === "booking-staff") {
    actions["book-staff"](e.target.dataset.id);
    return;
  }
  if (id === "lang" || id === "theme") {
    db[id] = value;
    persist();
  } else if (id === "period") {
    state.period = Number(value);
  } else if (id === "field-state") {
    state.fieldState = value;
  } else if (id === "admin-branch") {
    state.adminBranch = value;
  } else if (id === "admin-date" && value) {
    state.calendarDate = value;
  } else return;
  render();
  document.getElementById(id)?.focus({ preventScroll: true });
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    const cursor = e.target.selectionStart;
    state.search = e.target.value;
    render();
    const input = document.querySelector("#search");
    input.focus({ preventScroll: true });
    input.setSelectionRange(cursor, cursor);
  }
});
let renderedRoute = current(),
  catalogueReturn,
  catalogueScroll = 0;
window.addEventListener(
  "scroll",
  () => {
    if (
      ["services", "favorites"].includes(renderedRoute) &&
      current() === renderedRoute
    )
      catalogueScroll = window.scrollY;
  },
  { passive: true },
);
window.addEventListener("hashchange", () => {
  close();
  const from = renderedRoute;
  const listingRoutes = ["services", "favorites"];
  const restore = current() === catalogueReturn?.page && from === "service";
  if (listingRoutes.includes(from) && current() === "service")
    catalogueReturn = {
      page: from,
      search: state.search,
      category: state.cat,
      y: catalogueScroll,
    };
  state.search = restore ? catalogueReturn.search : "";
  state.cat = restore ? catalogueReturn.category : "all";
  renderedRoute = current();
  if (current() !== "book") state.draft = null;
  render();
  window.scrollTo(0, restore ? catalogueReturn.y : 0);
  document.querySelector("main")?.focus({ preventScroll: true });
});
window.addEventListener("storage", (e) => {
  if (e.key === KEY) {
    reload();
    render();
  }
});
render();
