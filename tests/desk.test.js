import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { JSDOM, VirtualConsole } from "jsdom";

const html = readFileSync(
  new URL("../MunchShift.html", import.meta.url),
  "utf8",
);

async function until(predicate, message) {
  const end = Date.now() + 2500;
  while (!predicate()) {
    if (Date.now() > end) assert.fail(message);
    await pause(10);
  }
}

async function desk(t, { width = 1280, reducedMotion = false } = {}) {
  const errors = [];
  const dom = new JSDOM(html, {
    url: "file:///MunchShift.html",
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole: new VirtualConsole().on("jsdomError", (e) =>
      errors.push(e.message),
    ),
  });
  const w = dom.window;
  t.after(() => {
    w.close();
    assert.deepEqual(errors, []);
  });
  w.innerWidth = width;
  w.matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion")
      ? reducedMotion
      : query.includes("max-width") && width <= 1100,
  });
  const intervals = new Set();
  const start = w.setInterval.bind(w);
  const stop = w.clearInterval.bind(w);
  w.setInterval = (...args) => {
    const id = start(...args);
    intervals.add(id);
    return id;
  };
  w.clearInterval = (id) => {
    intervals.delete(id);
    stop(id);
  };
  const d = w.document;
  const q = (s) => d.querySelector(s);
  const all = (s) => [...d.querySelectorAll(s)];
  const button = (name) =>
    all("button").find((b) => b.textContent.trim() === name);
  // Run the single-file application after instrumenting timers.
  w.eval(q("script").textContent);
  await until(() => d.documentElement.dataset.theme, "Desk did not initialize");
  async function key(key, options = {}, target = d.activeElement) {
    target.dispatchEvent(
      new w.KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
        ...options,
      }),
    );
    await pause(0);
  }
  async function click(el) {
    el.click();
    await pause(0);
  }
  async function type(el, value) {
    // Simulate the value change and input event produced by browser editing.
    const setter = Object.getOwnPropertyDescriptor(
      w.HTMLInputElement.prototype,
      "value",
    ).set;
    setter.call(el, value);
    el.dispatchEvent(new w.Event("input", { bubbles: true }));
    await pause(0);
  }
  return { d, q, all, button, key, click, type, intervals };
}

test("Offline desk changes roles by keyboard and button", async (t) => {
  const { d, q, all, key, click } = await desk(t);
  assert.equal(q("script[src], link[rel=stylesheet], iframe"), null);
  assert.equal(all("[role=radio]").length, 3);
  for (const [i, role] of ["CEO", "Engineer", "Analyst"].entries()) {
    await key(String(i + 1));
    await until(
      () => d.documentElement.dataset.theme === role.toLowerCase(),
      role,
    );
    assert.equal(all("[role=radio][aria-checked=true]").length, 1);
    assert.ok(
      q("[role=radio][aria-checked=true]").textContent.trim().startsWith(role),
    );
  }
  await click(q("[role=radio]"));
  await until(() => d.documentElement.dataset.theme === "ceo", "CEO click");
  q("[role=radio]").focus();
  await key("ArrowRight");
  assert.equal(d.documentElement.dataset.theme, "engineer");
  assert.equal(d.activeElement, q("[role=radio][aria-checked=true]"));
});

test("Activity responds to typing and ignores modifiers and file search", async (t) => {
  const { d, q, key, type, click } = await desk(t);
  const stress = () => Number(q("[role=meter]").getAttribute("aria-valuenow"));
  const start = stress();
  const search = q("input[type=search]");
  const name = q(".file-name").textContent;
  search.focus();
  await key("3");
  search.blur();
  await key("2", { ctrlKey: true });
  await key("a", { metaKey: true });
  assert.equal(stress(), start);
  assert.equal(d.documentElement.dataset.theme, "ceo");
  await type(search, "missing-file-xyz");
  assert.equal(q(".file"), null);
  await type(search, name.toUpperCase());
  await click(q(".file"));
  assert.equal(q(".paper h3").textContent, name);
  await key("a");
  await key("9");
  assert.ok(stress() > start);
  assert.ok(q(".signal"));
});

test("Paused, hidden and spreadsheet views stop the clock and resume it once", async (t) => {
  const { d, q, key, click, intervals } = await desk(t);
  const clock = (count) =>
    until(
      () => intervals.size === count,
      `Expected ${count} running intervals`,
    );
  const visibility = (value) => {
    Object.defineProperty(d, "visibilityState", { value, configurable: true });
    d.dispatchEvent(new d.defaultView.Event("visibilitychange"));
  };
  await clock(1);
  await click(q(".pause"));
  await clock(0);
  await key("a");
  assert.equal(q(".signal"), null);
  await key("Escape");
  await key("Escape");
  await clock(0);
  await click(q(".pause"));
  await clock(1);
  visibility("hidden");
  await clock(0);
  visibility("visible");
  await clock(1);
  await key("Escape");
  await clock(0);
  await key("Escape");
  await clock(1);
});

test("Reduced motion presents a complete draft immediately", async (t) => {
  const { q } = await desk(t, { reducedMotion: true });
  await until(() => q(".draft").textContent.length > 0, "No draft");
  assert.ok(q(".draft").textContent.length > 100);
});

test("Draft and meeting countdown advance without input", async (t) => {
  const { q } = await desk(t);
  const initial = q(".clock").textContent;
  await until(() => q(".draft").textContent.length > 1, "Draft never started");
  await until(
    () => q(".clock").textContent !== initial,
    "Meeting timer stalled",
  );
});

test("Mail moves between inbox and later, chat mutes and restores", async (t) => {
  const { q, button, click } = await desk(t);
  const subject = q(".subject").textContent;
  await click(q(".mail-open"));
  assert.ok(q(".preview"));
  await click(button("Snooze"));
  await click(button("Later"));
  assert.equal(q(".subject").textContent, subject);
  await click(button("Restore"));
  assert.equal(q(".mail-open"), null);
  await click(button("Now"));
  assert.equal(q(".subject").textContent, subject);
  await click(button("Hush"));
  assert.equal(q(".ping"), null);
  await click(button("Listen"));
  assert.ok(q(".ping"));
});

test("Escape toggles the sheet, editing and navigation preserve values", async (t) => {
  const { q, key } = await desk(t);
  await key("Escape");
  assert.ok(q("#sheet:not([hidden]) .sheet-app"));
  assert.ok(q(".floor").hasAttribute("inert"));
  assert.equal(q(".namebox").textContent, "D4");
  await key("ArrowLeft");
  await key("ArrowLeft");
  assert.equal(q(".namebox").textContent, "B4");
  await key("1");
  await key("2");
  await key("Backspace");
  await key("5");
  await key("Tab");
  assert.equal(q(".namebox").textContent, "C4");
  await key("2");
  await key("0");
  await key("ArrowRight");
  assert.equal(q("td.selected").textContent, "5");
  assert.equal(q(".formula-text").value, "=C4-B4");
  await key("7");
  await key("ArrowLeft");
  await key("ArrowRight");
  assert.equal(q("td.selected").textContent, "7");
  await key("Delete");
  await key("ArrowLeft");
  await key("ArrowRight");
  assert.equal(q("td.selected").textContent, "5");
  await key("Escape");
  assert.equal(q("#sheet").hidden, true);
  assert.ok(!q(".floor").hasAttribute("inert"));
  await key("Escape");
  await key("ArrowLeft");
  await key("Tab", { shiftKey: true });
  assert.equal(q("td.selected").textContent, "15");
});

test("Narrow screens can select a cell, edit and return without keyboard shortcuts", async (t) => {
  const { q, click, type } = await desk(t, { width: 375 });
  assert.equal(q("#sheet table"), null);
  await click(q("#shuffle"));
  assert.equal(q("#sheet table"), null);
  await click(q(".boss"));
  assert.equal(q(".namebox").textContent, "B4");
  const table = q("#sheet table");
  await click(q("tbody td"));
  assert.equal(q(".namebox").textContent, "A2");
  const editor = q("input.formula-text");
  editor.focus();
  await type(editor, "West");
  editor.blur();
  await click(q("tbody td:nth-of-type(2)"));
  assert.equal(q("tbody td").textContent, "West");
  await click(q(".sheet-path"));
  assert.equal(q("#sheet").hidden, true);
  await click(q(".boss"));
  assert.equal(q("#sheet table"), table);
  assert.equal(q("tbody td").textContent, "West");
});

test("The sheet returns keyboard focus and preserves an unfinished edit", async (t) => {
  const { d, q, key, type } = await desk(t);
  const search = q("input[type=search]");
  search.focus();
  await key("Escape");
  assert.equal(d.activeElement, q("td.selected"));
  await key("ArrowRight");
  await key("ArrowRight");
  await key("Tab");
  assert.equal(d.activeElement, q(".sheet-path"));
  await key("Tab", { shiftKey: true });
  assert.equal(d.activeElement, q("td.selected"));
  await key("F2");
  assert.equal(d.activeElement, q(".formula-text"));
  await type(d.activeElement, "Updated note");
  await key("Escape");
  assert.equal(d.activeElement, search);
  await key("Escape");
  assert.equal(q("td.selected").textContent, "Updated note");
});

test("Reshuffling keeps the desk but resets activity, filters, chat and sheet", async (t) => {
  const { d, q, button, key, click, type } = await desk(t);
  await key("2");
  await key("x");
  await click(button("Hush"));
  await type(q("input[type=search]"), "missing");
  await key("Escape");
  await key("x");
  await key("Escape");
  await click(button("Reshuffle the day"));
  assert.equal(d.documentElement.dataset.theme, "engineer");
  assert.equal(q("input[type=search]").value, "");
  assert.ok(q(".file"));
  assert.equal(q(".signal"), null);
  assert.ok(q(".ping"));
  await key("Escape");
  assert.equal(q(".formula-text").value, "=C4-B4");
});

test("Sheet undo and redo restore formulas, totals, and cell focus", async (t) => {
  const { d, q, key, click } = await desk(t);
  await key("Escape");
  const shown = () => q("td.selected").textContent;
  const grandDelta = () =>
    Number(q("tfoot td:nth-of-type(4)").textContent.replace(/,/g, ""));
  const original = shown();
  const before = grandDelta();
  const after = before - Number(original) + 45;
  await key("4");
  await key("5");
  await key("Enter");
  assert.equal(grandDelta(), after);
  await key("z", { ctrlKey: true });
  assert.equal(d.activeElement, q("td.selected"));
  assert.equal(q(".namebox").textContent, "D4");
  assert.equal(q(".formula-text").value, "=C4-B4");
  assert.equal(shown(), original);
  assert.equal(grandDelta(), before);
  await key("z", { metaKey: true, shiftKey: true });
  assert.equal(shown(), "45");
  assert.equal(grandDelta(), after);
  await key("Delete");
  assert.equal(grandDelta(), before);
  await click(q('[data-op="undo"]'));
  assert.equal(shown(), "45");
  await click(q('[data-op="redo"]'));
  assert.equal(shown(), original);
  assert.equal(q(".formula-text").value, "=C4-B4");
  assert.equal(grandDelta(), before);
  assert.ok(q('[data-op="redo"]').disabled);
});

test("Black and light settings stay independent from job and sheet changes", async (t) => {
  const { d, q, key, click } = await desk(t);
  const light = () => d.documentElement.classList.contains("light");
  assert.equal(light(), false);
  await click(q("#appearance"));
  assert.equal(light(), true);
  await key("3");
  await key("Escape");
  assert.equal(light(), true);
  await key("Escape");
  await click(q("#appearance"));
  assert.equal(light(), false);
});

test("Changing desks keeps the active draft, inbox and chat settings per role", async (t) => {
  const { q, button, click, key } = await desk(t);
  await click(q("#next"));
  const doc = q(".paper h3").textContent;
  const subject = q(".subject").textContent;
  await click(button("Snooze"));
  await click(button("Later"));
  await click(button("Hush"));
  await key("3");
  assert.notEqual(q(".paper h3").textContent, doc);
  assert.ok(q(".ping"));
  await key("1");
  assert.equal(q(".paper h3").textContent, doc);
  assert.equal(q(".subject").textContent, subject);
  assert.equal(q(".ping"), null);
  await click(button("Show full draft"));
  assert.ok(q(".draft").textContent.length > 150);
  await click(button("Replay draft"));
  assert.ok(q(".draft").textContent.length < 40);
});
