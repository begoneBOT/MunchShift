function createSheet(host, onExit) {
  const teams = [
    ["Operations", "Weekend coverage"],
    ["Studio", "Review on Friday"],
    ["Client services", "Intake in progress"],
    ["Engineering", "Release support"],
    ["Research", "Interviews booked"],
    ["Finance", "Month-end close"],
    ["People", "New hire training"],
    ["Partnerships", "Partner briefing"],
    ["Analytics", "Quarterly report"],
    ["Support", "Extended hours"],
    ["Marketing", "Launch planning"],
    ["Facilities", "Site walkthrough"],
  ];
  const labels = ["Team", "Plan", "Actual", "Delta", "Confidence", "Note"];
  const letters = "ABCDEF";
  const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const icon = (path) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>';
  const gridIcon = icon("M3 4H21V20H3Z M3 9H21 M3 14H21 M9 9V20 M15 9V20");
  host.hidden = true;
  host.innerHTML = `
    <section class="sheet-app" aria-label="Capacity workbook">
      <div class="book-title">
        <button type="button" class="sheet-path" aria-label="Back to desk">${icon("M20 12H4 M11 5L4 12L11 19")}<span>Back to desk</span></button>
        <div class="book-file">${gridIcon} Capacity review.xlsx</div>
        <span class="sheet-credit">by Munch</span>
      </div>
      <div class="book-tools">
        <button type="button" data-op="undo" title="Undo (Ctrl+Z)" aria-label="Undo">${icon("M9 4L3 10L9 16 M4 10H15A5 5 0 0 1 15 20H11")}</button>
        <button type="button" data-op="redo" title="Redo (Ctrl+Y)" aria-label="Redo">${icon("M15 4L21 10L15 16 M20 10H9A5 5 0 0 0 9 20H13")}</button>
        <span class="tool-rule"></span>
        <button type="button" data-op="edit" title="Edit cell (F2)">${icon("M4 16L16 4Q18 2 21 6L8 19L3 20Z M14 6L18 10")} Edit cell</button>
        <span class="book-unit">Hours</span>
        <span class="book-calc">${icon("M18 7V3L21 7H18A8 8 0 1 0 20 15 M8 12L11 15L16 9")} Auto-calculate</span>
      </div>
      <div class="formula-row">
        <span class="namebox"></span>
        <button type="button" data-op="cancel" title="Cancel edit" aria-label="Cancel edit">${icon("M6 6L18 18 M18 6L6 18")}</button>
        <button type="button" data-op="apply" title="Apply edit" aria-label="Apply edit">${icon("M4 12L10 18L20 6")}</button>
        <label class="formula-wrap"><i aria-hidden="true">ƒx</i><input class="formula-text" aria-label="Formula bar" spellcheck="false" autocomplete="off"></label>
      </div>
      <div class="book-view">
        <table aria-label="Team capacity in hours">
          <colgroup><col class="row-index"><col class="team-col"><col class="value-col"><col class="value-col"><col class="value-col"><col class="confidence-col"><col></colgroup>
          <thead>
            <tr class="book-axis"><th></th>${Array.from(letters, (l) => "<th>" + l + "</th>").join("")}</tr>
            <tr class="book-head"><th>1</th>${labels.map((l) => '<th scope="col">' + l + "</th>").join("")}</tr>
          </thead>
          <tbody></tbody>
          <tfoot></tfoot>
        </table>
      </div>
      <div class="sheet-tabs">
        <span class="sheet-tab">${gridIcon} Capacity</span>
        <span class="sheet-status" role="status"></span>
        <span class="sheet-keys">F2 to edit &nbsp; · &nbsp; Enter to move down &nbsp; · &nbsp; Esc to return</span>
      </div>
    </section>`;

  const find = (selector) => host.querySelector(selector);
  const back = find(".sheet-path");
  const namebox = find(".namebox");
  const formula = find(".formula-text");
  const status = find(".sheet-status");
  const view = find(".book-view");
  const axis = find(".book-axis");
  const button = (op) => find('[data-op="' + op + '"]');
  const count = teams.length;
  const rows = Array.from({ length: count + 1 }, (_, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      '<th scope="row">' +
      (i + 2) +
      "</th>" +
      '<td tabindex="-1"></td>'.repeat(6);
    find(i === count ? "tfoot" : "tbody").append(tr);
    return tr;
  });
  let data, r, c, draft, savedFocus;
  const history = [],
    future = [];
  const selected = () => rows[r].cells[c + 1];
  const numeric = () => c > 0 && c < 5;
  const address = () => letters[c] + (r + 2);
  const deltaExpr = (i) => "=C" + (i + 2) + "-B" + (i + 2);
  const delta = (row) => row[3] ?? row[2] - row[1];
  function raw() {
    if (r === count) {
      if (c === 0) return "Total";
      if (c === 5) return count + " teams";
      return (
        (c === 4 ? "=AVERAGE(" : "=SUM(") +
        letters[c] +
        "2:" +
        letters[c] +
        (count + 1) +
        ")"
      );
    }
    return c === 3 && data[r][c] == null ? deltaExpr(r) : String(data[r][c]);
  }

  function paint() {
    const totals = ["Total", 0, 0, 0, 0, count + " teams"];
    for (const row of data) {
      totals[1] += row[1];
      totals[2] += row[2];
      totals[3] += delta(row);
      totals[4] += row[4] / count;
    }
    [...data, totals].forEach((row, i) => {
      row.forEach((value, j) => {
        const cell = rows[i].cells[j + 1];
        if (j === 3) value = Math.round(delta(row) * 100) / 100;
        let text = typeof value === "number" ? number.format(value) : value;
        if (j === 4) {
          text += "%";
          cell.style.setProperty("--confidence", value + "%");
        }
        cell.textContent = text;
        cell.title = text;
        cell.classList.toggle("loss", j === 3 && value < 0);
        cell.classList.toggle("gain", j === 3 && value > 0);
        cell.classList.toggle(
          "override",
          j === 3 && i !== count && row[3] != null,
        );
        if (cell.classList.contains("override"))
          cell.title += " · Delete to restore formula";
      });
    });
  }

  function reflect(error) {
    const editing = draft !== null;
    namebox.textContent = address();
    formula.readOnly = r === count;
    formula.inputMode = numeric() ? "decimal" : "text";
    const text = editing ? draft : raw();
    if (formula.value !== text) formula.value = text;
    if (editing) selected().textContent = draft;
    formula.setAttribute("aria-invalid", String(!!error));
    button("apply").disabled = button("cancel").disabled = !editing;
    button("edit").disabled = r === count;
    button("undo").disabled = !editing && history.length === 0;
    button("redo").disabled = editing || future.length === 0;
    status.classList.toggle("has-error", !!error);
    status.textContent =
      error ||
      (editing
        ? "Editing " + address()
        : r === count
          ? "Calculated total"
          : c === 3 && data[r][3] !== null
            ? "Manual delta · Delete to restore"
            : "Ready");
  }

  function reveal() {
    if (host.hidden) return;
    const box = view.getBoundingClientRect();
    const cell = selected().getBoundingClientRect();
    const left = rows[r].cells[0].getBoundingClientRect().right;
    const top = find("thead").getBoundingClientRect().bottom;
    if (cell.right > box.left + view.clientWidth)
      view.scrollLeft += cell.right - box.left - view.clientWidth + 3;
    if (cell.left < left) view.scrollLeft -= left - cell.left + 3;
    if (cell.bottom > box.top + view.clientHeight)
      view.scrollTop += cell.bottom - box.top - view.clientHeight + 3;
    if (cell.top < top) view.scrollTop -= top - cell.top + 3;
  }
  function focus(node) {
    if (host.hidden) return;
    node.focus({ preventScroll: true });
    reveal();
  }
  function mark(active) {
    selected().classList.toggle("selected", active);
    selected().tabIndex = active ? 0 : -1;
    rows[r].cells[0].classList.toggle("current", active);
    axis.cells[c + 1].classList.toggle("current", active);
  }
  function select(i, j) {
    mark(false);
    r = Math.min(count, Math.max(0, i));
    c = Math.min(5, Math.max(0, j));
    mark(true);
    reflect();
    focus(selected());
  }

  function startEdit() {
    if (r === count) return;
    focus(formula);
    formula.select();
  }

  function finish() {
    draft = null;
    paint();
    reflect();
  }
  function commit() {
    if (draft === null) return true;
    let value = draft;
    if (
      c === 3 &&
      (!draft.trim() || draft.trim().toUpperCase() === deltaExpr(r))
    )
      value = null;
    else if (numeric()) {
      const s = c === 4 ? draft.trim().replace(/%$/, "") : draft.trim();
      value = Number(s);
      const valid = !s || /^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(s);
      if (
        !valid ||
        Math.abs(value) > 9999999 ||
        (c === 4 && (value > 100 || value < 0))
      ) {
        reflect(
          c === 4 ? "Use 0 to 100%" : "Enter a number with up to 2 decimals",
        );
        focus(formula);
        return false;
      }
    }
    if (value !== data[r][c]) {
      history.push({ r, c, before: data[r][c], after: value });
      if (history.length > 300) history.shift();
      future.length = 0;
      data[r][c] = value;
    }
    finish();
    return true;
  }
  function undo(redo) {
    if (draft !== null) {
      finish();
      focus(selected());
      return;
    }
    const change = (redo ? future : history).pop();
    if (!change) return;
    (redo ? history : future).push(change);
    data[change.r][change.c] = redo ? change.after : change.before;
    paint();
    select(change.r, change.c);
  }

  back.addEventListener("click", onExit);
  button("undo").onclick = () => undo(false);
  button("redo").onclick = () => undo(true);
  button("edit").onclick = () => startEdit();
  button("cancel").onclick = () => {
    finish();
    focus(selected());
  };
  button("apply").onclick = () => {
    if (commit()) focus(selected());
  };
  formula.addEventListener("input", () => {
    draft = formula.value;
    reflect();
  });
  view.addEventListener("click", (e) => {
    const td = e.target.closest("td");
    if (!td) return;
    const same = td === selected();
    if (!commit()) return;
    select(rows.indexOf(td.parentNode), td.cellIndex - 1);
    if (same && (e.detail >= 2 || e.pointerType === "touch")) startEdit();
  });
  host.addEventListener("keydown", (e) => {
    if (e.isComposing || e.key === "Escape" || e.altKey) return;
    const key = e.key;
    const input = e.target === formula;
    if (e.ctrlKey || e.metaKey) {
      if (
        ["z", "y"].includes(key.toLowerCase()) &&
        !(input && draft !== null)
      ) {
        e.preventDefault();
        undo(e.shiftKey || key.toLowerCase() === "y");
      }
      return;
    }
    if (e.target === back && key === "Tab" && e.shiftKey) {
      e.preventDefault();
      focus(selected());
      return;
    }
    if (!input && e.target !== selected()) return;
    if (key === "Enter" || key === "Tab") {
      e.preventDefault();
      if (!commit()) return;
      const step = e.shiftKey ? -1 : 1;
      if (key === "Enter") select(r + step, c);
      else if (e.target === formula) {
        const previous =
          r === count || window.innerHeight <= 460 ? back : button("edit");
        focus(e.shiftKey ? previous : selected());
      } else if (c + step > 5) focus(back);
      else if (c + step < 0) focus(formula);
      else select(r, c + step);
      return;
    }
    if (input) return;
    const moves = {
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    if (Object.hasOwn(moves, key)) {
      e.preventDefault();
      if (commit()) select(r + moves[key][0], c + moves[key][1]);
    } else if (key === "F2") {
      e.preventDefault();
      startEdit();
    } else if (key === "Delete" || key === "Backspace") {
      e.preventDefault();
      if (r === count) return;
      if (key === "Backspace" && draft !== null) {
        draft = Array.from(draft).slice(0, -1).join("");
        reflect();
      } else {
        draft = "";
        commit();
        focus(selected());
      }
    } else if (key.length === 1) {
      e.preventDefault();
      if (r === count) return;
      draft = (draft ?? "") + key;
      reflect();
    }
  });

  function reset() {
    if (data) mark(false);
    data = teams.map(([team, note]) => {
      const plan = 80 + Math.floor(Math.random() * 25) * 8;
      return [
        team,
        plan,
        plan + Math.floor(Math.random() * 39) - 20,
        null,
        65 + Math.floor(Math.random() * 36),
        note,
      ];
    });
    r = 2;
    // Start on Plan on phones so the team names remain in view.
    c = window.innerWidth < 540 ? 1 : 3;
    history.length = future.length = 0;
    savedFocus = null;
    finish();
    mark(true);
    view.scrollLeft = view.scrollTop = 0;
    focus(selected());
  }
  function close() {
    if (host.hidden) return;
    savedFocus = document.activeElement === formula ? formula : selected();
    host.hidden = true;
  }
  function open() {
    host.hidden = false;
    focus(savedFocus || selected());
    requestAnimationFrame(reveal);
  }
  window.addEventListener("resize", reveal);
  reset();
  return { open, close, reset };
}
