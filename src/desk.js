// Local desk simulation. No keystrokes, file contents or names are stored.
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const paths = {
  sun: "M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12M12 2V4 M12 20V22 M2 12H4 M20 12H22 M5 5L6.5 6.5 M17.5 17.5L19 19 M19 5L17.5 6.5 M6.5 17.5L5 19",
  moon: "M10 3A9.2 9.2 0 1 0 21 14A9 9 0 0 1 10 3Z",
  case: "M3 8H21V20H3Z M8 8V5H16V8 M3 12Q12 16 21 12M12 13V16",
  code: "M7 6L2 12L7 18M17 6L22 12L17 18M14 4L10 20",
  bars: "M4 19V12M10 19V5M16 19V9M22 19V3",
  grid: "M3 4H21V20H3Z M3 9H21M3 14H21M10 9V20",
  pause: "M8 5V19 M16 5V19",
  play: "M7 4V20L20 12Z",
  pulse: "M2 13H7L10 4L14 20L17 10L19 13H22",
  calendar: "M3 6H21V21H3Z M8 3V8 M16 3V8 M3 11H21 M8 15H10",
  folder: "M3 5H10L12 8H21V20H3Z M3 11H21",
  search: "M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 0 1 18 10.5M16 16L22 22",
  file: "M5 3H14L19 8V21H5Z M13 3V9H19M9 13H15M9 17H13",
  next: "M4 12H19 M13 5L20 12L13 19",
  mail: "M2 5H22V19H2Z M2 6L12 13L22 6",
  chat: "M21 11Q21 18 12 18H10L4 21L5 16Q3 14 3 11Q3 4 12 4Q21 4 21 11Z M8 10H16 M8 13H12",
  shield: "M12 3L20 6V12Q20 18 12 22Q4 18 4 12V6Z M8 12L11 15L16 9",
  shuffle:
    "M3 6H6C12 6 12 18 18 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9",
};
function icon(name) {
  return (
    '<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
for (const i of $$("[data-icon]")) i.outerHTML = icon(i.dataset.icon);
const roles = $$("[data-role]"),
  paper = $(".paper"),
  search = $("input[type=search]");
const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const seed = () => Math.floor(Math.random() * 2147483646) + 1;
const profiles = {
  ceo: ["CEO", "Riders per hour"],
  engineer: ["Engineer", "Queued requests"],
  analyst: ["Analyst", "Fare revenue · USD"],
};
let role = "ceo",
  day = seed(),
  studio,
  seconds,
  energy,
  doc,
  position,
  chatIndex,
  chatMuted,
  folder,
  expanded,
  mailbox;
let clockTimer,
  typingTimer,
  noticeTimer,
  paused = false,
  showing = false,
  returnFocus;
// Keep the workbook out of the initial render, then reuse its edits and history.
let sheet;
function stopped() {
  return paused || showing || document.visibilityState === "hidden";
}
function say(text) {
  clearTimeout(noticeTimer);
  $("#notice").textContent = text;
  noticeTimer = setTimeout(() => ($("#notice").textContent = ""), 3500);
}
function showSheet(show) {
  if (show === showing) return;
  showing = show;
  const floor = $(".floor");
  if (show) returnFocus = document.activeElement;
  floor.toggleAttribute("inert", show);
  if (show) {
    sheet ??= createSheet($("#sheet"), () => showSheet(false));
    sheet.open();
  } else {
    sheet.close();
    const target =
      returnFocus?.isConnected && returnFocus !== document.body
        ? returnFocus
        : $(".boss");
    target.focus({ preventScroll: true });
  }
  setTitle();
  sync();
}
const modeButton = $("#appearance");
let light = false;
try {
  light = localStorage.getItem("munchshift-appearance") === "light";
} catch {}
function paintTheme() {
  document.documentElement.classList.toggle("light", light);
  modeButton.innerHTML = icon(light ? "moon" : "sun");
  modeButton.title = light ? "Switch to black mode" : "Switch to light mode";
  modeButton.setAttribute("aria-pressed", String(!light));
  setTitle();
}
modeButton.onclick = () => {
  light = !light;
  paintTheme();
  try {
    localStorage.setItem("munchshift-appearance", light ? "light" : "black");
  } catch {}
};
paintTheme();
function setTitle() {
  document.title = showing
    ? "Capacity plan"
    : "MunchShift · " + profiles[role][0];
  $("meta[name=theme-color]").content = light ? "#f3f5f7" : "#000000";
}
function sync() {
  clearInterval(clockTimer);
  clearTimeout(typingTimer);
  $(".floor").classList.toggle("still", stopped() || !!motion?.matches);
  if (!stopped()) {
    clockTimer = setInterval(tick, 1000);
    writeNext();
  } else updateDraft();
}
function tick() {
  seconds++;
  if (seconds % 2 === 0) {
    energy = Math.max(0, energy - 1);
    updateMeter();
  }
  if (seconds % 5 === 0) market();
  if (seconds % 13 === 0 && energy > 15) pushChat();
  if (seconds % 11 === 0) advanceProjects();
  if (seconds % 37 === 0) receiveMail();
  agenda();
}
function market() {
  const first = !$("#quotes").children.length;
  if (first)
    $("#quotes").innerHTML = studio.quotes
      .map(() => "<div><b></b><span></span><small></small></div>")
      .join("")
      .repeat(2);
  studio.quotes.forEach((q, i) => {
    if (!first) {
      const step = (Math.random() - 0.48) * 0.35;
      q.value = Math.max(1, q.value + step);
      q.change = Math.max(-8, Math.min(8, q.change + step));
    }
    for (const index of [i, i + studio.quotes.length]) {
      const el = $("#quotes").children[index];
      if (index !== i) el.setAttribute("aria-hidden", "true");
      el.children[0].textContent = q.symbol;
      el.children[1].textContent = q.value.toFixed(2);
      el.children[2].textContent =
        (q.change >= 0 ? "+" : "") + q.change.toFixed(2) + "%";
      el.className = q.change >= 0 ? "up" : "down";
    }
  });
}
function agenda() {
  let m = studio.meetings;
  if (m[0].minutes * 60 <= seconds) {
    const next = m.shift();
    say(next.title + " has started");
    m.push({ ...next, minutes: m.at(-1).minutes + 15 });
    renderMeetings();
  }
  const n = m[0].minutes * 60 - seconds;
  $(".clock").textContent = [Math.floor(n / 60), n % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
function renderMeetings() {
  $("#schedule").innerHTML = studio.meetings
    .map((m) => {
      const n = 540 + m.minutes;
      return (
        "<div><time>" +
        String(Math.floor(n / 60) % 24).padStart(2, "0") +
        ":" +
        String(n % 60).padStart(2, "0") +
        "</time><span>" +
        m.title +
        "</span></div>"
      );
    })
    .join("");
}
function advanceProjects() {
  const item =
    studio.projects[Math.floor(Math.random() * studio.projects.length)];
  item.percent = item.percent >= 100 ? 5 : item.percent + 1;
  projects();
}
function projects() {
  $("#targets").innerHTML = studio.projects
    .map(
      (p) =>
        "<div><span>" +
        p.name +
        "</span><small>" +
        p.percent +
        '%</small><progress aria-label="' +
        p.name +
        '" max="100" value="' +
        p.percent +
        '"></progress></div>',
    )
    .join("");
  $("#projectPct").textContent =
    Math.round(
      studio.projects.reduce((s, p) => s + p.percent, 0) /
        studio.projects.length,
    ) + "% overall";
}
function updateMeter() {
  $("#energy").textContent = energy + "%";
  $(".track").setAttribute("aria-valuenow", energy);
  $(".track div").style.transform = "scaleX(" + energy / 100 + ")";
  $("#hint").textContent = paused
    ? "Simulation paused"
    : energy > 80
      ? "Inbox overload"
      : energy > 55
        ? "Full speed"
        : energy > 25
          ? "Ahead of schedule"
          : "Type to raise activity";
}
function boost() {
  if (stopped()) return;
  energy = Math.min(100, energy + 7);
  updateMeter();
  $("#hint").classList.add("signal");
  if (energy > 68 && !chatMuted && !$("#notice").textContent) {
    const p = studio.projects[chatIndex % studio.projects.length];
    say(p.owner + " is reviewing " + p.name);
  }
  if (energy % 3 === 0 || (energy === 100 && Math.random() < 0.1)) pushChat();
  if (energy % 5 === 0 && energy < 100) advanceProjects();
}
function graph() {
  const values = Array.from({ length: 23 }, (_, i) =>
    Math.round(
      60 +
        i * 2 +
        12 * Math.sin(i * 0.69 + doc) +
        (((day % 391) + i * 71 + doc * 27) % 43) / 2,
    ),
  );
  const points = values
    .map((v, i) => [(i * 520) / 22, 148 - v])
    .map(([x, y]) => x.toFixed(1) + "," + y)
    .join(" L");
  const stroke = "M" + points;
  $("#chart").innerHTML =
    '<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".31"/><stop offset="100%" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs><path d="M0 12H520 M0 46H520 M0 80H520" stroke="currentColor" opacity=".23" stroke-dasharray="3 4"/><path d="' +
    stroke +
    'V86H0Z" fill="url(#shade)"/><path d="' +
    stroke +
    '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>';
  $("#metric").textContent = profiles[role][1];
  $("#trend").textContent =
    "+" + Math.round(100 * (values.at(-1) / values[0] - 1)) + "% since open";
}
function renderFiles() {
  const query = search.value.toLowerCase().trim();
  const list = $("#files");
  list.replaceChildren();
  studio.files.forEach((file, index) => {
    if (!file.name.toLowerCase().includes(query)) return;
    const button = document.createElement("button");
    button.className = "file";
    button.innerHTML = icon("file") + '<span class="file-name"></span>';
    button.querySelector("span").textContent = file.name;
    button.setAttribute("aria-pressed", String(index === doc));
    button.onclick = () => {
      openFile(index);
      if (window.matchMedia?.("(max-width: 1100px)").matches)
        paper.scrollIntoView?.({ block: "start" });
    };
    button.dataset.index = index;
    list.append(button);
  });
  $("#fileCount").textContent =
    list.children.length + " / " + studio.files.length;
  if (!list.children.length) list.textContent = "No matching files";
}
function openFile(index, resumeAt = 0) {
  clearTimeout(typingTimer);
  doc = index;
  position = resumeAt;
  const file = studio.files[index];
  $(".paper h3").textContent = file.name;
  $("#subtitle").textContent = file.subtitle;
  $("#folio").textContent =
    String(index + 1).padStart(2, "0") + " / " + studio.files.length;
  $("#company").textContent = studio.company + "   /   " + studio.symbol;
  followDraft = true;
  paper.scrollTop = 0;
  $$(".file").forEach((b) =>
    b.setAttribute("aria-pressed", String(+b.dataset.index === doc)),
  );
  graph();
  writeNext();
}
// Follow the draft only while the reader stays at the latest line.
let followDraft = true;
paper.addEventListener(
  "scroll",
  () => {
    followDraft =
      paper.scrollTop + paper.clientHeight >= paper.scrollHeight - 40;
  },
  { passive: true },
);
if (typeof ResizeObserver !== "undefined") {
  const growth = new ResizeObserver(() => {
    if (followDraft && !stopped() && !motion?.matches)
      paper.scrollTop = paper.scrollHeight;
  });
  growth.observe($(".draft"));
}
function writeNext() {
  clearTimeout(typingTimer);
  const body = studio.files[doc].body;
  if (motion?.matches) position = body.length;
  else if (!stopped())
    position = Math.min(body.length, position + 2 + Math.floor(energy / 30));
  updateDraft();
  if (position < body.length && !stopped())
    typingTimer = setTimeout(writeNext, 125 - energy * 0.83);
}
const draftText = $(".draft"),
  wordCount = $("#words"),
  writingState = $("#writing"),
  finishButton = $("#finish");
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
function updateDraft() {
  const body = studio.files[doc].body,
    text = body.slice(0, position);
  const finished = position === body.length;
  setText(draftText, text);
  draftText.classList.toggle("typing", !finished && !stopped());
  setText(
    wordCount,
    (text.trim() ? text.trim().split(/\s+/).length : 0) + " words",
  );
  setText(
    writingState,
    finished ? "Draft complete" : stopped() ? "On hold" : "Writing…",
  );
  setText(finishButton, finished ? "Replay draft" : "Show full draft");
  if (finishButton.hidden !== !!motion?.matches)
    finishButton.hidden = !!motion?.matches;
}
function initials(name) {
  return name
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2);
}
function mail() {
  const list = $("#messages");
  list.replaceChildren();
  $("#now").setAttribute("aria-pressed", String(!folder));
  $("#later").setAttribute("aria-pressed", String(folder));
  for (const m of mailbox.filter((x) => x.later === folder)) {
    const el = document.createElement("div");
    el.className = "message";
    const open = document.createElement("button");
    open.className = "mail-open";
    open.setAttribute("aria-expanded", String(m === expanded));
    open.innerHTML =
      '<span class="avatar">' +
      initials(m.from) +
      "</span><span><b>" +
      m.from +
      '</b><span class="subject">' +
      m.subject +
      "</span></span>";
    open.onclick = () => {
      expanded = m === expanded ? null : m;
      mail();
      list.children[
        Array.from(mailbox.filter((x) => x.later === folder)).indexOf(m)
      ]?.firstElementChild.focus({ preventScroll: true });
    };
    const move = document.createElement("button");
    move.textContent = folder ? "Restore" : "Snooze";
    move.onclick = () => {
      m.later = !folder;
      expanded = null;
      mail();
      (list.querySelector("button") || $(folder ? "#later" : "#now")).focus({
        preventScroll: true,
      });
    };
    el.append(open, move);
    if (m === expanded) {
      const p = document.createElement("p");
      p.className = "preview";
      p.textContent = m.body;
      el.append(p);
    }
    list.append(el);
  }
  if (!list.children.length)
    list.textContent = folder ? "No messages saved for later." : "Inbox clear.";
}
function receiveMail() {
  if (
    mailbox.length >= studio.mail.length ||
    expanded ||
    $("#messages").contains(document.activeElement)
  )
    return;
  mailbox.unshift(studio.mail[mailbox.length]);
  if (!folder) mail();
}
function pushChat() {
  if (!chatMuted) {
    chatIndex++;
    chat();
  }
}
function chat() {
  $("#mute").textContent = chatMuted ? "Listen" : "Hush";
  $("#pings").innerHTML = chatMuted
    ? "Chat muted."
    : Array.from({ length: 4 }, (_, i) => {
        const msg =
          studio.chat[
            (chatIndex - i + studio.chat.length) % studio.chat.length
          ];
        return (
          '<div class="ping"><span class="avatar">' +
          initials(msg.from) +
          "</span><div><b>" +
          msg.from +
          "</b><p>" +
          msg.body +
          "</p></div></div>"
        );
      }).join("");
}
// Keep each desk's working state in memory throughout this shift.
const saved = new Map();
function switchDesk(next, fresh = false) {
  if (fresh) saved.clear();
  else if (studio)
    saved.set(role, {
      studio,
      seconds,
      energy,
      doc,
      position,
      chatIndex,
      chatMuted,
      folder,
      expanded,
      mailbox,
      query: search.value,
    });
  role = next;
  document.documentElement.dataset.theme = role;
  roles.forEach((b) => {
    const active = b.dataset.role === role;
    b.setAttribute("aria-checked", String(active));
    b.tabIndex = active ? 0 : -1;
  });
  setTitle();
  const previous = saved.get(role);
  if (previous) {
    ({
      studio,
      seconds,
      energy,
      chatIndex,
      chatMuted,
      folder,
      expanded,
      mailbox,
    } = previous);
  } else {
    studio = makeStudio(role, day);
    for (const m of studio.mail) m.later = false;
    mailbox = studio.mail.slice(0, 4);
    folder = false;
    expanded = null;
    chatMuted = false;
    chatIndex = 3;
    seconds = 0;
    energy = 18;
  }
  $("#hint").classList.remove("signal");
  $("#quotes").replaceChildren();
  search.value = previous?.query ?? "";
  renderMeetings();
  agenda();
  market();
  projects();
  updateMeter();
  chat();
  mail();
  openFile(previous?.doc ?? 0, previous?.position ?? 0);
  renderFiles();
  sync();
}
function pause() {
  paused = !paused;
  const label = paused ? "Resume" : "Pause";
  $(".pause").innerHTML =
    icon(paused ? "play" : "pause") + "<span>" + label + "</span>";
  $(".pause").setAttribute("aria-label", label + " simulation");
  $("#boost").disabled = paused;
  updateMeter();
  sync();
}
$(".pause").onclick = pause;
$(".boss").onclick = () => showSheet(true);
$("#boost").onclick = boost;
$("#now").onclick = () => {
  folder = false;
  expanded = null;
  mail();
};
$("#later").onclick = () => {
  folder = true;
  expanded = null;
  mail();
};
$("#mute").onclick = () => {
  chatMuted = !chatMuted;
  chat();
};
$("#finish").onclick = () => {
  clearTimeout(typingTimer);
  if (position === studio.files[doc].body.length) {
    position = 0;
    followDraft = true;
    paper.scrollTop = 0;
    writeNext();
  } else {
    position = studio.files[doc].body.length;
    updateDraft();
  }
};
$("#next").onclick = () => openFile((doc + 1) % studio.files.length);
search.oninput = renderFiles;
$("#shuffle").onclick = () => {
  day = seed();
  sheet?.reset();
  switchDesk(role, true);
  say("New shift ready");
};
for (const [i, button] of roles.entries()) {
  button.onclick = () => {
    if (role !== button.dataset.role) switchDesk(button.dataset.role);
  };
  button.onkeydown = (e) => {
    const step = ["ArrowLeft", "ArrowUp"].includes(e.key)
      ? -1
      : ["ArrowRight", "ArrowDown"].includes(e.key)
        ? 1
        : 0;
    if (!step) return;
    e.preventDefault();
    const next = roles[(i + step + 3) % 3];
    next.click();
    next.focus();
  };
}
document.addEventListener("visibilitychange", sync);
motion?.addEventListener?.("change", sync);
window.addEventListener("keydown", (e) => {
  if (
    e.defaultPrevented ||
    e.isComposing ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.repeat
  )
    return;
  if (e.key === "Escape") {
    e.preventDefault();
    showSheet(!showing);
    return;
  }
  if (showing || e.target?.closest?.("input,textarea,select,[contenteditable]"))
    return;
  if (/^[123]$/.test(e.key)) roles[+e.key - 1].click();
  else if (/^[a-z0-9]$/i.test(e.key)) boost();
});
$(".pause").innerHTML = icon("pause") + "<span>Pause</span>";
switchDesk(role);
