// Isolated Chromium screenshot and interaction regression against the local build.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
  rm,
  access,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
const base = "http://127.0.0.1:" + Number(process.env.PORT || 4173) +
  (process.env.PREVIEW_BASE_PATH || "").replace(/\/$/, "") + "/";
const baseline = process.argv.includes("--capture-baseline");
const output = resolve(
  "design/previews/phase-01-3",
  baseline ? "baseline" : process.env.PREVIEW_BASE_PATH ? "release-qa" : ".",
);
if (baseline) {
  const served = await fetch(base + "studio.js");
  assert.ok(served.ok);
  const digest = createHash("sha256")
    .update(Buffer.from(await served.arrayBuffer()))
    .digest("hex");
  assert.equal(
    digest,
    "8d6e8027cbe440f629f8be3e4808ec94a02827607724fcf9029c224ecd307d1d",
    "The baseline requires the original phase 01.2 build",
  );
}
await mkdir(join(output, "layouts"), { recursive: true });
const report = {
  captures: [],
  layouts: [],
  audits: [],
  checks: [],
  performance: {},
  errors: [],
  geometryIssues: [],
};
const profile = await mkdtemp(join(tmpdir(), "bella-vita-qa-"));
const chrome =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
await access(chrome);
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--disable-background-networking",
    "--no-default-browser-check",
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  { stdio: "ignore", windowsHide: true },
);
let ws;
try {
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    try {
      port = Number(
        (await readFile(join(profile, "DevToolsActivePort"), "utf8")).split(
          "\n",
        )[0],
      );
    } catch {
      await delay(100);
    }
  }
  assert.ok(port, "Isolated Chrome did not start");
  const page = await (
    await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", {
      method: "PUT",
    })
  ).json();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, fail) => {
    ws.onopen = ok;
    ws.onerror = fail;
  });
  let seq = 0;
  const pending = new Map();
  const errors = report.errors;
  ws.onclose = () => {
    for (const p of pending.values()) p.reject(Error("Chrome disconnected"));
    pending.clear();
  };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result);
    } else if (m.method === "Runtime.exceptionThrown")
      errors.push(
        m.params.exceptionDetails.exception?.description ||
          m.params.exceptionDetails.text,
      );
    else if (
      m.method === "Network.responseReceived" &&
      m.params.response.status >= 400
    )
      errors.push(m.params.response.url + " " + m.params.response.status);
  };
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      pending.set(++seq, { resolve, reject });
      ws.send(JSON.stringify({ id: seq, method, params }));
    });
  }
  async function js(expression) {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails)
      throw Error(
        r.exceptionDetails.exception?.description || r.exceptionDetails.text,
      );
    return r.result.value;
  }
  async function waitFor(expression) {
    for (let i = 0; i < 100; i++) {
      if (await js(expression)) return;
      await delay(40);
    }
    throw Error("Timed out: " + expression);
  }
  const expr = JSON.stringify;
  const action = (name, id) =>
    '[data-action="' +
    name +
    '"]' +
    (id === undefined ? "" : '[data-id="' + id + '"]');
  const routeIs = (hash) => waitFor("location.hash === " + expr("#" + hash));
  const select = (selector) => "document.querySelector(" + expr(selector) + ")";
  const data = () =>
    js('JSON.parse(localStorage.getItem("bella-vita.design.1"))');
  const checkpoint = (message) => {
    report.checks.push(message);
    console.log(message);
  };
  let width, height;

  async function viewport(w, h) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: w < 760,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: w < 760 });
    width = w;
    height = h;
  }

  async function ready() {
    await js(
      "document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))",
    );
    await delay(350);
    await js(
      "Promise.all(Array.from(document.images).filter(i=>{const r=i.getBoundingClientRect();return r.width && r.height && r.top < innerHeight && r.bottom > 0}).map(i=>i.decode()))",
    );
  }

  async function route(hash) {
    await js("location.hash = " + expr(hash));
    await routeIs(hash);
    await js("scrollTo({top:0,behavior:'instant'})");
    await ready();
  }

  async function click(selector, pointer = "mouse") {
    const point = await js(
      "(() => {const e = Array.from(document.querySelectorAll(" +
        expr(selector) +
        ")).find(x => x.getClientRects().length && !x.disabled); if(!e) return null;" +
        "e.scrollIntoView({block:'center', inline:'nearest',behavior:'instant'});" +
        "const r=e.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const hit=document.elementFromPoint(x,y);" +
        "return {x,y,hit:e.contains(hit),top:hit?.outerHTML.slice(0,160)};})()",
    );
    assert.ok(
      point,
      "Missing visible enabled control " +
        selector +
        " on " +
        (await js("location.hash")),
    );
    assert.ok(point.hit, "Obstructed control " + selector + " by " + point.top);
    const { x, y } = point;
    if (pointer === "touch") {
      await send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      await send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await send("Input.dispatchMouseEvent", {
        type: "mousePressed",
        x,
        y,
        button: "left",
        clickCount: 1,
      });
      await send("Input.dispatchMouseEvent", {
        type: "mouseReleased",
        x,
        y,
        button: "left",
        clickCount: 1,
      });
    }
    await delay(90);
  }

  async function change(selector, value, event = "change") {
    assert.ok(await js("!!" + select(selector)), selector);
    await js(
      "(() => {const e=" +
        select(selector) +
        ";e.value=" +
        expr(value) +
        ";e.dispatchEvent(new Event(" +
        expr(event) +
        ",{bubbles:true}))})()",
    );
    await delay(70);
  }

  async function key(keyName) {
    const keyCode = { Tab: 9, Enter: 13, Escape: 27, ArrowDown: 40 }[keyName];
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type,
        key: keyName,
        code: keyName,
        windowsVirtualKeyCode: keyCode,
        nativeVirtualKeyCode: keyCode,
        ...(type === "keyDown" && keyName === "Enter"
          ? { text: "\r", unmodifiedText: "\r" }
          : {}),
      });
  }

  async function inspectLayout(label) {
    const layout = await js(
      "({ pageWidth:document.documentElement.scrollWidth, viewport:innerWidth, " +
        "smallVisibleTargets:Array.from(document.querySelectorAll('main a[href], main button:not([disabled]), main select, main summary')).filter(e=>{const r=e.getBoundingClientRect();return r.width && r.height && r.top>=0 && r.bottom<=innerHeight && (r.width < 24 || r.height < 24)}).map(e=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,70))," +
        "headings:Array.from(document.querySelectorAll('main h1'),h=>h.textContent.trim())," +
        "visibleImages:Array.from(document.images).filter(i=>{const r=i.getBoundingClientRect();return r.width && r.height && r.top<innerHeight && r.bottom>0}).map(i=>({file:i.currentSrc.split('/').pop(),loaded:i.complete&&i.naturalWidth>0,alt:i.hasAttribute('alt')})) })",
    );
    report.layouts.push({ page: label, width, height, ...layout });
    assert.equal(layout.viewport, width, "CSS viewport mismatch");
    if (layout.pageWidth > width + 1)
      report.geometryIssues.push({
        page: label,
        width,
        actual: layout.pageWidth,
      });
    assert.ok(
      layout.visibleImages.every((i) => i.loaded && i.alt),
      label + " image/alt failure",
    );
  }

  async function shot(name) {
    // Let UI feedback finish and move the automation pointer off the content.
    // Frame the unaltered page without a hover left by a previous navigation.
    await waitFor("!document.querySelector('#toast.visible')");
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
    await ready();
    await inspectLayout(name);
    const { data: bytes } = await send("Page.captureScreenshot", {
      format: "webp",
      quality: 94,
      captureBeyondViewport: false,
    });
    await writeFile(join(output, name + ".webp"), Buffer.from(bytes, "base64"));
    report.captures.push({
      file: name + ".webp",
      width,
      height,
      route: await js("location.hash"),
    });
  }

  const axe = await readFile(
    new URL("../node_modules/axe-core/axe.min.js", import.meta.url),
    "utf8",
  );
  async function audit(name) {
    if (!(await js("!!window.axe"))) await js(axe);
    const item = await js(
      "axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})" +
        ".then(r=>({passed:r.passes.length,manualReview:r.incomplete.map(x=>x.id)," +
        "violations:r.violations.map(x=>({rule:x.id,impact:x.impact,targets:x.nodes.map(n=>n.target),detail:x.nodes[0]?.failureSummary}))}))",
    );
    report.audits.push({
      screen: name,
      width,
      theme: await js("document.documentElement.dataset.theme"),
      lang: await js("document.documentElement.lang"),
      ...item,
    });
  }

  async function captureRoute(name, hash, examine = true) {
    await route(hash);
    await shot(name);
    if (examine) await audit(name);
  }

  await send("Runtime.enable");
  await send("Network.enable");
  await send("Page.enable");
  await send("Page.bringToFront");
  await viewport(390, 844);
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source:
      "window.__qaPaint={lcp:null,shiftTotal:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qaPaint.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});" +
      "new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__qaPaint.shiftTotal+=e.value}).observe({type:'layout-shift',buffered:true});",
  });
  await send("Page.navigate", { url: base + "#home" });
  await waitFor("!!document.querySelector('main h1')");
  await ready();
  report.browser = (await send("Browser.getVersion")).product;
  report.performance = await js(
    "(()=>{const n=performance.getEntriesByType('navigation')[0];return {context:'Cold fresh Chrome profile, local loopback, mobile viewport 390x844, DPR 1, no network/CPU throttling'," +
      "domContentLoadedMs:n.domContentLoadedEventEnd,loadEventMs:n.loadEventEnd,observedMs:Math.round(performance.now()), lcpAtObservationMs:window.__qaPaint.lcp,layoutShiftSumAtObservation:window.__qaPaint.shiftTotal," +
      "paint:performance.getEntriesByType('paint').map(p=>({name:p.name,ms:p.startTime})),resources:performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname,encodedBytes:e.encodedBodySize,durationMs:+e.duration.toFixed(1),kind:e.initiatorType}))}})()",
  );
  if (baseline) {
    await viewport(1440, 900);
    await captureRoute("staff-calendar-desktop", "calendar", false);
    await viewport(390, 844);
    await route("club");
    await click(action("member-code"));
    await shot("membership-card-mobile");
  } else {
    // Capture the initial seeded experience before transactional and appearance tests.
    for (const [name, hash] of [
      ["layouts/onboarding-mobile", "welcome"],
      ["home-mobile", "home"],
      ["treatments-mobile", "services"],
      ["treatment-details-mobile", "service/s1"],
      ["membership-mobile", "club"],
      ["appointments-mobile", "visits"],
      ["dashboard-mobile", "dashboard"],
    ])
      await captureRoute(name, hash);
    await route("welcome");
    await click('a[href="#welcome/2"]');
    await click('main a[href="#home"].button');
    await routeIs("home");
    checkpoint("Two onboarding steps reached the customer home.");
    for (const hash of ["services", "visits", "club", "profile", "home"]) {
      await click('.bottom-nav a[href="#' + hash + '"]', "touch");
      await routeIs(hash);
      assert.ok(
        await js(
          select('.bottom-nav a[href="#' + hash + '"]') +
            ".getAttribute('aria-current')==='page'",
        ),
      );
    }
    await click(action("slide", "1"), "touch");
    assert.ok(
      await js(
        "!!document.querySelector('.lh-cover img[src$=\"massage.webp\"]')",
      ),
    );
    await click(action("slide", "2"), "touch");
    await click(action("slide", "0"), "touch");
    checkpoint(
      "Five mobile destinations and editorial photo advance activated with emulated touch.",
    );

    await route("services");
    await click(action("more-categories"), "touch");
    await waitFor(
      "document.querySelector('.category-rail > :first-child').scrollLeft>0",
    );
    // Let the horizontal rail finish its native smooth scroll before tapping a chip.
    await js(
      "new Promise(done=>{const rail=document.querySelector('.category-rail > :first-child');let x=rail.scrollLeft,stable=0;function frame(){stable=x===rail.scrollLeft ? stable+1 : 0;x=rail.scrollLeft;if(stable>=4)done();else requestAnimationFrame(frame)}requestAnimationFrame(frame)})",
    );
    await click(action("filter", "hair"), "touch");
    await waitFor(
      select(action("filter", "hair")) +
        ".getAttribute('aria-pressed')==='true'",
    );
    assert.equal(
      await js("document.querySelectorAll('.price-line').length"),
      4,
    );
    await click(action("favorite", "s3"));
    await route("favorites");
    assert.ok(
      await js("!!document.querySelector('main a[href=\"#service/s3\"]')"),
    );
    await send("Page.reload");
    await waitFor("!!document.querySelector('main a[href=\"#service/s3\"]')");
    assert.ok((await data()).favorites.includes("s3"));
    await click(action("favorite", "s3"));
    assert.equal((await data()).favorites.length, 0);
    await route("services");
    await change("#search", "Pietre", "input");
    assert.equal(
      await js("document.querySelectorAll('.price-line').length"),
      1,
    );
    await change("#search", "xyzz-demo", "input");
    assert.equal(
      await js("document.querySelectorAll('.price-line').length"),
      0,
    );
    await click(action("clear"));
    assert.equal(
      await js("document.querySelectorAll('.price-line').length"),
      24,
    );
    checkpoint(
      "Category, text search, add/remove favourite and reload persistence.",
    );

    await route("locations");
    await click(action("set-branch", "1"));
    assert.equal((await data()).branch, 1);
    await route("home");
    assert.ok(
      await js(
        "Array.from(document.querySelectorAll('main img')).some(i=>i.src.includes('/venezia.webp'))",
      ),
    );
    await route("locations");
    await click(action("set-branch", "0"));
    checkpoint(
      "Branch switch updates the active atelier and its customer cover.",
    );

    await route("service/s1");
    await waitFor("!document.querySelector('#toast.visible')");
    await click('main a[href^="#book/s1"]');
    await ready();
    await inspectLayout("branch-selection-mobile");
    await audit("booking-branch");
    await click(action("book-location", "0"));
    async function nextStep(hash) {
      if ((await js("location.hash")) !== "#" + hash)
        await click('main a[href="#' + hash + '"]');
      await routeIs(hash);
      await ready();
    }
    await nextStep("book/s1/specialist");
    await shot("specialist-selection-mobile");
    await audit("booking-specialist");
    await click(action("staff-profile", "0"));
    await waitFor("document.querySelector('dialog').open");
    assert.match(
      await js("document.querySelector('dialog').innerText"),
      /Sofia Bianchi/,
    );
    await shot("specialist-profile-mobile");
    await audit("specialist-profile-mobile");
    await key("Escape");
    assert.ok(
      await js("document.activeElement.dataset.action==='staff-profile'"),
    );
    await js(select(action("book-staff", "any")) + ".focus()");
    await key("ArrowDown");
    await waitFor(select(action("book-staff", "0")) + ".checked");
    checkpoint(
      "Specialist profile opens and restores focus; native radio group selects Sofia using the arrow key.",
    );
    await nextStep("book/s1/calendar");
    assert.ok(await js(select(action("continue")) + ".disabled"));
    await click(action("show-month"));
    await waitFor("document.querySelector('dialog').open");
    await click(action("month-next"));
    await click(action("month-prev"));
    await click("dialog " + action("pick-day") + ":not(:disabled)");
    await waitFor("!document.querySelector('dialog').open");
    await click(action("week-next"));
    await click(action("week-prev"));
    await click('[data-action="pick-day"]:not(:disabled)');
    await click('[data-action="pick-time"]:not(:disabled)');
    await js("scrollTo({top:0,behavior:'instant'})");
    await shot("booking-calendar-mobile");
    await nextStep("book/s1/summary");
    const dockAtViewport = await js(
      "(()=>{const b=document.querySelector('[data-action=confirm]').getBoundingClientRect();return b.top>=0 && b.bottom<=innerHeight+1})()",
    );
    assert.ok(
      dockAtViewport,
      "Mobile confirmation action should remain visible",
    );
    await shot("booking-summary-mobile");
    await audit("booking-summary");
    const countBefore = (await data()).appointments.length;
    await click(action("confirm"));
    await waitFor('location.hash.startsWith("#success/")');
    await shot("booking-confirmation-mobile");
    const bookingId = (await js("location.hash")).split("/")[1];
    const confirmed = (await data()).appointments;
    assert.equal(confirmed.length, countBefore + 1);
    const appointment = confirmed.find((a) => a.id === bookingId);
    assert.ok(
      appointment &&
        appointment.staff === 0 &&
        appointment.branch === 0 &&
        appointment.status === "confirmed",
    );
    await audit("booking-confirmation-mobile");
    const download = join(profile, "calendar-export");
    await mkdir(download);
    await send("Browser.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: download,
    });
    await click(action("add-calendar", bookingId));
    let eventText = "";
    for (let i = 0; i < 50 && !eventText; i++) {
      eventText = await readFile(
        join(download, "bella-vita-" + appointment.date + ".ics"),
        "utf8",
      ).catch(() => "");
      if (!eventText) await delay(60);
    }
    assert.ok(
      eventText.includes("BEGIN:VCALENDAR") &&
        eventText.includes("UID:" + bookingId + "@") &&
        eventText.includes("DTSTART:"),
    );
    checkpoint(
      "Customer calendar export downloaded from the receipt, with matching appointment identifier and start time.",
    );
    await click('main a[href="#visit/' + bookingId + '"]');
    const revision = "book/s1/calendar/" + bookingId;
    await click('main a[href="#' + revision + '"]');
    await routeIs(revision);
    await click('[data-action="week-next"]:not(:disabled)');
    await click('[data-action="pick-day"]:not(:disabled)');
    await click('[data-action="pick-time"]:not(:disabled)');
    await nextStep("book/s1/summary/" + bookingId);
    await click(action("confirm"));
    await waitFor(
      'location.hash.startsWith("#success/") || location.hash.startsWith("#visit/")',
    );
    const moved = (await data()).appointments.filter((a) => a.id === bookingId);
    assert.equal(moved.length, 1);
    assert.notEqual(moved[0].date, appointment.date);
    assert.equal((await data()).appointments.length, countBefore + 1);
    await route("visit/" + bookingId);
    checkpoint(
      "Rescheduling preserves the appointment ID and changes the selected date.",
    );
    await click(action("cancel-q", bookingId));
    assert.ok(await js("document.querySelector('dialog').open"));
    await key("Escape");
    assert.ok(await js("!document.querySelector('dialog').open"));
    await click(action("cancel-q", bookingId));
    await click(action("cancel", bookingId));
    await waitFor('location.hash.startsWith("#visits")');
    assert.ok(
      (await data()).appointments.some(
        (a) => a.id === bookingId && a.status === "cancelled",
      ),
    );
    await route("visits/cancelled");
    assert.match(
      await js("document.querySelector('main').innerText"),
      /Rituale Viso Luminosità/,
    );
    await click('main a[href="#book/s1"]');
    await routeIs("book/s1");
    await route("visits/completed");
    assert.ok(
      await js("document.querySelector('main').innerText.trim().length>20"),
    );
    checkpoint(
      "Real branch/staff/calendar/summary/confirmation flow, saved record, appointment detail, Escape and cancellation.",
    );

    await route("club");
    await click(action("member-code"));
    await waitFor("document.querySelector('dialog').open");
    assert.match(
      await js("document.querySelector('dialog').innerText"),
      /Giulia Rossi/,
    );
    await shot("membership-card-mobile");
    await audit("membership-card-mobile");
    await key("Escape");
    const earnedBefore = await js(
      "document.querySelector('#lifetime-earned').textContent",
    );
    const progressBefore = await js(
      "document.querySelector('#club-progress').value",
    );
    await click(action("reward", "r1"));
    await click(action("redeem", "r1"));
    assert.equal(
      await js("document.querySelector('#points-balance').textContent.trim()"),
      "900",
    );
    await send("Page.reload");
    await waitFor(
      "document.querySelector('#points-balance')?.textContent.trim()==='900'",
    );
    assert.ok(await js(select(action("reward", "r1")) + ".disabled"));
    assert.equal((await data()).ledger.filter((t) => t.key === "r1").length, 1);
    assert.equal(
      await js("document.querySelector('#lifetime-earned').textContent"),
      earnedBefore,
    );
    assert.equal(
      await js("document.querySelector('#club-progress').value"),
      progressBefore,
    );
    assert.equal(progressBefore, 1250);
    assert.equal(
      await js("document.querySelector('#club-progress').max"),
      2500,
    );
    checkpoint(
      "Reward redemption decrements the displayed balance once and persists after reload.",
    );

    await route("profile");
    await change("#lang", "en");
    await change("#theme", "dark");
    await route("home");
    await send("Page.reload");
    await waitFor(
      "document.documentElement.lang==='en' && document.documentElement.dataset.theme==='dark' && !!document.querySelector('main h1')",
    );
    assert.match(
      await js("document.querySelector('main h1').textContent"),
      /your moment/i,
    );
    await shot("dark-theme-mobile");
    await audit("home-en-dark");
    for (const hash of [
      "service/s1",
      "club",
      "dashboard",
      "book/s1/calendar",
      "visits/cancelled",
      "calendar/week",
      "crm/0",
    ]) {
      await route(hash);
      await audit(hash + "-en-dark");
    }
    await route("profile");
    await change("#lang", "it");
    await change("#theme", "light");
    checkpoint(
      "English and dark theme survive reload; treatment, club, calendar and dashboard checked in the alternate appearance.",
    );

    await route("system");
    await click(action("sample-dialog"));
    assert.ok(
      await js(
        "document.querySelector('dialog').contains(document.activeElement)",
      ),
    );
    await key("Tab");
    assert.ok(
      await js(
        "document.querySelector('dialog').contains(document.activeElement)",
      ),
    );
    await key("Escape");
    assert.ok(await js("!document.querySelector('dialog').open"));
    await click(action("validate-field"));
    assert.ok(
      await js(
        "document.querySelector('#sample-name').getAttribute('aria-invalid')==='true'",
      ),
    );
    await change("#sample-name", "Giulia", "input");
    await click(action("validate-field"));
    assert.ok(
      await js(
        "document.querySelector('#sample-name').getAttribute('aria-invalid')==='false'",
      ),
    );
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await route("home");
    assert.ok(
      await js("matchMedia('(prefers-reduced-motion: reduce)').matches"),
    );
    const motion = await js(
      "Array.from(document.getAnimations()).filter(a=>a.playState==='running').length",
    );
    assert.equal(motion, 0);
    await send("Emulation.setEmulatedMedia", { features: [] });
    checkpoint(
      "Dialog focus and Escape, invalid/valid field states and reduced-motion home.",
    );

    // Restore the seeded presentation after proving that the transactions persist.
    await route("profile");
    await click(action("reset-q"));
    await click(action("reset"));
    assert.equal((await data()).ledger.length, 1);
    await viewport(1440, 900);
    await captureRoute("layouts/customer-desktop", "home");
    await captureRoute("dashboard-desktop", "dashboard");
    await click(".ops-event summary");
    assert.ok(
      await js(
        "!!document.querySelector('.ops-event[open] .ops-event-details')",
      ),
    );
    const appointments = (await data()).appointments;
    const { getService, staff } = await import("../apps/web/catalogue.js");
    for (const branch of ["all", "0", "1"]) {
      await change("#admin-branch", branch);
      const selected = appointments.filter(
        (a) =>
          a.status !== "cancelled" &&
          (branch === "all" || String(a.branch) === branch),
      );
      const today = selected.filter((a) => a.date === "2026-12-03");
      const revenue = today.reduce((sum, a) => sum + a.paid, 0);
      const displayed = await js(
        "document.querySelector('.ops-metric-rev dd').firstChild.textContent.trim()",
      );
      const euro = (cents) =>
        "€" +
        (cents / 100).toLocaleString("it-IT", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      assert.equal(displayed, euro(revenue));
      assert.equal(
        await js(
          "document.querySelector('.ops-metric-visits dd').firstChild.textContent.trim()",
        ),
        String(today.length),
      );
      const members = staff.filter(
        (p) => branch === "all" || String(p.branch) === branch,
      );
      const occupied = today.reduce(
        (sum, a) => sum + getService(a.service).duration,
        0,
      );
      const knownCustomers = new Set(
        selected.filter((a) => a.date < "2026-12-03").map((a) => a.customer),
      );
      const newCustomers = new Set(
        today
          .filter((a) => !knownCustomers.has(a.customer))
          .map((a) => a.customer),
      );
      assert.equal(
        await js(
          "document.querySelector('.ops-metric-occupancy dd').firstChild.textContent.trim()",
        ),
        Math.round((occupied * 100) / (members.length * 540)) + "%",
      );
      assert.equal(
        await js(
          "document.querySelector('.ops-metric-newCustomers dd').firstChild.textContent.trim()",
        ),
        String(newCustomers.size),
      );
      if (branch !== "all")
        assert.ok(
          await js(
            "Array.from(document.querySelectorAll('.staff-panel .person')).every(p=>p.textContent.includes(" +
              expr(branch === "0" ? "Milano Brera" : "Milano Porta Venezia") +
              "))",
          ),
        );
      for (const period of ["7", "30"]) {
        await change("#period", period);
        const amounts = await js(
          "Array.from(document.querySelectorAll('.ops-values dl'),group=>Array.from(group.querySelectorAll('dd'),v=>v.textContent))",
        );
        const earliest = appointments.map((a) => a.date).sort()[0];
        const days = Number(period);
        const relative = (offset) =>
          new Date(Date.UTC(2026, 11, 3 + offset)).toISOString().slice(0, 10);
        const sumForDay = (day) =>
          euro(
            selected
              .filter((a) => a.date === day)
              .reduce((sum, a) => sum + a.paid, 0),
          );
        const offsets = Array.from(
          { length: days },
          (_, index) => index - days + 1,
        );
        const expected = [
          offsets
            .filter((k) => relative(k) >= earliest)
            .map((k) => sumForDay(relative(k))),
        ];
        if (relative(1 - days * 2) >= earliest)
          expected.push(offsets.map((k) => sumForDay(relative(k - days))));
        assert.deepEqual(amounts, expected);
      }
    }
    await change("#admin-branch", "all");
    await change("#period", "7");
    checkpoint(
      "All branches and both chart periods reconcile to appointment records; event detail expands.",
    );
    await route("calendar/day");
    await change("#admin-branch", "0");
    const expectedDay = appointments
      .filter(
        (a) =>
          a.date === "2026-12-03" && a.branch === 0 && a.status !== "cancelled",
      )
      .map((a) => a.id)
      .sort();
    assert.deepEqual(
      await js(
        "Array.from(document.querySelectorAll('.ops-day-grid .ops-slot'),e=>e.dataset.id).sort()",
      ),
      expectedDay,
    );
    await shot("staff-calendar-desktop");
    await audit("staff-calendar-desktop");
    await click(".ops-day-grid " + action("ops-appt"));
    await waitFor("document.querySelector('dialog').open");
    assert.ok(
      await js("document.querySelector('dialog').innerText.trim().length>25"),
    );
    await key("Escape");
    await click('main a[href="#calendar/week"]');
    await routeIs("calendar/week");
    await inspectLayout("calendar-week");
    await audit("calendar-week");
    await change("#admin-branch", "all");
    await route("crm");
    await change(".crm-search", "Giulia", "input");
    assert.ok(
      await js("!!document.querySelector('.crm-list a[href=\"#crm/0\"]')"),
    );
    await click('a[href="#crm/0"]');
    await routeIs("crm/0");
    assert.match(
      await js("document.querySelector('main').innerText"),
      /Giulia Rossi/,
    );
    await change(".crm-search", "", "input");
    assert.equal(
      await js("document.querySelectorAll('.crm-list a').length"),
      50,
    );
    assert.deepEqual(
      await js(
        "Array.from(document.querySelectorAll('.crm-points dd'),e=>e.textContent.replace(/[^0-9]/g,''))",
      ),
      ["1250", "1250"],
    );
    await shot("customer-management-desktop");
    await audit("customer-management-desktop");
    checkpoint(
      "Reception day/week calendar, branch filter, appointment detail, CRM search and customer profile.",
    );
    await route("home");
    for (const name of ["menu", "branch", "notifications"]) {
      const opener = select(action(name));
      await js(opener + ".focus()");
      assert.ok(
        await js("document.activeElement===" + opener),
        name + " opener did not receive focus",
      );
      await key("Enter");
      await delay(100);
      assert.ok(
        await js("document.querySelector('dialog').open"),
        name + " did not open on Enter",
      );
      assert.ok(
        await js(
          "document.querySelector('dialog').contains(document.activeElement)",
        ),
      );
      await key("Tab");
      assert.ok(
        await js(
          "document.querySelector('dialog').contains(document.activeElement)",
        ),
      );
      await key("Escape");
      await waitFor("!document.querySelector('dialog').open");
      assert.ok(
        await js("document.activeElement===" + opener),
        name + " must restore keyboard focus",
      );
      assert.ok(
        await js("document.activeElement.matches(':focus-visible')"),
        name + " must show keyboard focus",
      );
    }
    checkpoint(
      "Keyboard Enter, Tab and Escape on customer menu, branch switcher and notification panel return visible focus to their openers.",
    );
    await route("services");
    for (const [w, h] of [
      [320, 740],
      [390, 844],
      [393, 852],
      [430, 932],
      [768, 1024],
      [1024, 1366],
      [1440, 900],
      [1920, 1080],
    ]) {
      await viewport(w, h);
      for (const hash of [
        "home",
        "services",
        "service/s1",
        "book/s1/specialist",
        "book/s1/calendar",
        "visits",
        "club",
        "dashboard",
        "calendar/day",
        "calendar/week",
        "crm/0",
      ]) {
        await route(hash);
        if (hash === "home") {
          await shot("layouts/home-" + w + "x" + h);
          if (w <= 430) {
            const links =
              await js(`Array.from(document.querySelectorAll('.bottom-nav a'),a=>{
              const target=a.getBoundingClientRect();
              const range=document.createRange();range.selectNodeContents(a.querySelector('span'));
              const text=range.getBoundingClientRect();
              return {label:a.innerText.trim(),width:Math.round(target.width),height:Math.round(target.height),
                icon:Math.round(a.querySelector('svg').getBoundingClientRect().width),
                textFits:text.left>=target.left-1 && text.right<=target.right+1};
            })`);
            (report.mobileNavigation ??= []).push({ width: w, links });
            assert.equal(links.length, 5);
            assert.ok(
              links.every(
                (link) =>
                  link.width >= 44 &&
                  link.height >= 44 &&
                  link.icon >= 22 &&
                  link.textFits,
              ),
              "Mobile navigation target/icon/label at " +
                w +
                "px: " +
                JSON.stringify(links),
            );
          }
        } else await inspectLayout(hash);
      }
    }
    await viewport(390, 844);
    for (const hash of [
      "book/s1/branch",
      "book/s1/specialist",
      "book/s1/calendar",
      "system",
    ]) {
      await route(hash);
      await audit(hash + "-it-light");
    }
    // Focus the product asset in its actual view for the photography usage sheet.
    async function assetView(name, hash, slug) {
      await route(hash);
      await js(
        "(() => {const i=Array.from(document.querySelectorAll('main img')).find(i=>i.src.endsWith(" +
          expr("/" + slug + ".webp") +
          "));if(!i)throw new Error('Photo missing');i.scrollIntoView({block:'center',behavior:'instant'})})()",
      );
      await shot("layouts/photo-" + name);
    }
    for (const [key, hash] of [
      ["hair", "service/s3"],
      ["nails", "service/s5"],
      ["massage", "service/s2"],
      ["body", "service/s4"],
      ["gift", "club"],
      ["product", "service/s8"],
      ["lifestyle", "welcome/2"],
    ])
      await assetView(key, hash, key);
    await captureRoute("layouts/team-fallback", "team", false);
    checkpoint(
      "Responsive geometry and visible image decode/alt checks at eight viewport sizes.",
    );

    if (!process.env.PREVIEW_BASE_PATH)
      execFileSync(
        process.env.PYTHON || "python",
        [resolve("scripts/review-sheets.py"), output],
        { stdio: "inherit" },
      );
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.geometryIssues, []);
    assert.deepEqual(
      report.audits.flatMap((a) =>
        a.violations.map((v) => ({ screen: a.screen, ...v })),
      ),
      [],
    );
    console.log(
      "Review complete: " +
        report.captures.length +
        " actual viewport captures, " +
        report.layouts.length +
        " layout checks, " +
        report.audits.length +
        " axe runs.",
    );
  }
} catch (error) {
  report.failure = error.message;
  throw error;
} finally {
  await writeFile(
    join(output, "qa-results.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  ws?.close();
  browser.kill();
  await delay(400);
  if (dirname(resolve(profile)) === resolve(tmpdir()))
    await rm(profile, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    }).catch(() => {});
}
