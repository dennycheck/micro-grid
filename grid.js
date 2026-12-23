import { FAMILIES, familyById } from "./animations/registry.js";

const CONFIG = {
  targetCell: 80,
  minCell: 48,
  maxCell: 128,
  minCols: 3,
  minRows: 3,
  maxCells: 720,
};

const DEFAULT_COLORS = [
  { id: "red", name: "Red", value: "#e23b3b" },
  { id: "yellow", name: "Yellow", value: "#e0b400" },
  { id: "blue", name: "Blue", value: "#2f6fed" },
];

const STORAGE_KEY = "micro-grid-debug";

const grid = document.getElementById("grid");
const stage = document.getElementById("stage");
const panel = document.getElementById("debug-panel");
const debugToggle = document.getElementById("debug-toggle");
const debugClose = document.getElementById("debug-close");
const familyFilters = document.getElementById("family-filters");
const editFamily = document.getElementById("edit-family");
const familyControls = document.getElementById("family-controls");
const colorList = document.getElementById("color-list");
const addColor = document.getElementById("add-color");
const clockDuration = document.getElementById("clock-duration");
const clockDurationValue = document.getElementById("clock-duration-value");
const gridDensity = document.getElementById("grid-density");
const gridDensityValue = document.getElementById("grid-density-value");
const speedToggles = document.getElementById("speed-toggles");

const SPEEDS = [
  { id: "half", name: "Half time", factor: 2 },
  { id: "standard", name: "Standard", factor: 1 },
  { id: "double", name: "Double time", factor: 0.5 },
];

const cells = [];
const assignments = [];
let layout = { cols: 0, rows: 0, size: 0, gap: 0 };
let resizeTimer = 0;
let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clockStart = performance.now();
let batchDelays = { half: "0s", standard: "0s", double: "0s" };

const state = loadState();

function migrateParams(params) {
  const cross = { ...params.cross };
  if (cross.turn == null) cross.turn = 90;
  delete cross.swing;
  return { ...params, cross };
}

function loadState() {
  const fallback = {
    panelOpen: true,
    filter: "all",
    editFamily: FAMILIES[0].id,
    duration: 2.8,
    density: 0,
    speeds: { half: true, standard: true, double: true },
    colors: DEFAULT_COLORS.map((color) => ({ ...color })),
    params: Object.fromEntries(FAMILIES.map((family) => [family.id, { ...family.defaults }])),
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return fallback;
    return {
      ...fallback,
      ...saved,
      colors: Array.isArray(saved.colors) && saved.colors.length ? saved.colors : fallback.colors,
      duration: Number.isFinite(saved.duration) ? saved.duration : fallback.duration,
      density: Number.isFinite(saved.density) ? saved.density : fallback.density,
      speeds: { ...fallback.speeds, ...(saved.speeds || {}) },
      params: migrateParams({ ...fallback.params, ...(saved.params || {}) }),
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function permutations() {
  const families =
    state.filter === "all" ? FAMILIES : FAMILIES.filter((family) => family.id === state.filter);
  const list = [];
  for (const family of families) {
    for (const color of state.colors) {
      list.push({ family, color });
    }
  }
  return list.length ? list : [{ family: FAMILIES[0], color: state.colors[0] }];
}

function shuffle(list) {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function activeSpeeds() {
  const active = SPEEDS.filter((speed) => state.speeds[speed.id]);
  return active.length ? active : [SPEEDS[1]];
}

function shuffledSpeeds(count) {
  const ids = [];
  const pool = activeSpeeds().map((speed) => speed.id);
  while (ids.length < count) {
    ids.push(...shuffle(pool));
  }
  return ids.slice(0, count);
}

function densityMetrics() {
  const t = Math.max(-1, Math.min(1, state.density / 20));
  if (t < 0) {
    const loosen = -t;
    return {
      gap: loosen * 28,
      padding: 0,
      iconScale: 1 - loosen * 0.32,
      targetCell: CONFIG.targetCell,
      minCell: CONFIG.minCell,
      maxCell: CONFIG.maxCell,
    };
  }
  return {
    gap: 0,
    padding: 0,
    iconScale: 1 + t * 0.42,
    targetCell: CONFIG.targetCell,
    minCell: CONFIG.minCell,
    maxCell: CONFIG.maxCell,
  };
}

function resolveAssignment(entry) {
  const family = FAMILIES.find((item) => item.id === entry.familyId);
  const color = state.colors.find((item) => item.id === entry.colorId);
  const speed = SPEEDS.find((item) => item.id === entry.speedId);
  if (!family || !color || !speed || !state.speeds[speed.id]) return null;
  if (state.filter !== "all" && family.id !== state.filter) return null;
  return { family, color, speed };
}

function cloneCombo(entry) {
  return {
    familyId: entry.familyId,
    colorId: entry.colorId,
  };
}

function rebuildAssignments(count) {
  const list = permutations().map(({ family, color }) => ({
    familyId: family.id,
    colorId: color.id,
  }));
  const speeds = shuffledSpeeds(count);
  assignments.length = 0;
  while (assignments.length < count) {
    assignments.push(...shuffle(list).map(cloneCombo));
  }
  assignments.length = count;
  assignments.forEach((entry, index) => {
    entry.speedId = speeds[index];
  });
}

function ensureAssignments(count) {
  const valid = assignments.every((entry) => resolveAssignment(entry));
  if (!valid || assignments.length === 0) {
    rebuildAssignments(count);
    return;
  }
  if (assignments.length > count) {
    assignments.length = count;
    return;
  }
  const list = permutations().map(({ family, color }) => ({
    familyId: family.id,
    colorId: color.id,
  }));
  const speeds = shuffledSpeeds(count - assignments.length);
  let speedIndex = 0;
  while (assignments.length < count) {
    const batch = shuffle(list);
    for (const entry of batch) {
      if (assignments.length >= count) break;
      assignments.push({ ...cloneCombo(entry), speedId: speeds[speedIndex++] });
    }
  }
}

function comboFor(index) {
  const resolved = resolveAssignment(assignments[index] || {});
  if (resolved) return resolved;
  const list = permutations();
  return { ...list[index % list.length], speed: activeSpeeds()[0] };
}

function clockDelay(duration) {
  const elapsed = (performance.now() - clockStart) / 1000;
  const phase = elapsed % duration;
  return `${-phase}s`;
}

function beginClockBatch() {
  for (const speed of SPEEDS) {
    const duration = Math.max(0.1, state.duration * speed.factor);
    batchDelays[speed.id] = clockDelay(duration);
  }
}

function applyCell(cell, index) {
  const { family, color, speed } = comboFor(index);
  const params = { ...family.defaults, ...(state.params[family.id] || {}) };
  const duration = state.duration * speed.factor;
  cell.dataset.family = family.id;
  cell.dataset.color = color.id;
  cell.dataset.speed = speed.id;
  cell.style.setProperty("--delay", batchDelays[speed.id]);
  cell.style.setProperty("--color", color.value);
  cell.style.setProperty("--duration", `${duration}s`);
  if (params.stroke != null) cell.style.setProperty("--stroke", String(params.stroke));
  if (params.min != null) cell.style.setProperty("--pulse-min", String(params.min));
  if (params.max != null) cell.style.setProperty("--pulse-max", String(params.max));
  if (params.turn != null) cell.style.setProperty("--turn", `${params.turn}deg`);
  cell.innerHTML = family.render(params);
}

function makeCell(index) {
  const cell = document.createElement("div");
  cell.className = "cell";
  applyCell(cell, index);
  return cell;
}

function refreshCells(reshuffle = false) {
  if (reshuffle) rebuildAssignments(cells.length);
  else ensureAssignments(cells.length);
  beginClockBatch();
  cells.forEach((cell, index) => applyCell(cell, index));
}

function measure() {
  const rect = stage.getBoundingClientRect();
  return {
    width: Math.max(1, rect.width),
    height: Math.max(1, rect.height),
  };
}

function chooseLayout(width, height) {
  const metrics = densityMetrics();
  const gap = metrics.gap;
  const maxCols = Math.max(1, Math.floor((width + gap) / (metrics.minCell + gap)));
  const maxRows = Math.max(1, Math.floor((height + gap) / (metrics.minCell + gap)));
  let best = null;
  let fallback = null;

  for (let cols = 1; cols <= maxCols; cols++) {
    const sizeW = (width - gap * (cols - 1)) / cols;
    for (let rows = 1; rows <= maxRows; rows++) {
      const sizeH = (height - gap * (rows - 1)) / rows;
      const size = Math.min(sizeW, sizeH);
      if (size <= 0) continue;

      const count = cols * rows;
      const gridW = cols * size + gap * (cols - 1);
      const gridH = rows * size + gap * (rows - 1);
      const leftover = width - gridW + (height - gridH);
      const sizeError = Math.abs(size - metrics.targetCell);
      const rangePenalty =
        size < metrics.minCell
          ? (metrics.minCell - size) * 3
          : size > metrics.maxCell
            ? (size - metrics.maxCell) * 2
            : 0;
      const countPenalty = count > CONFIG.maxCells ? (count - CONFIG.maxCells) * 0.4 : 0;
      const sparsePenalty =
        (cols < CONFIG.minCols ? 24 : 0) + (rows < CONFIG.minRows ? 24 : 0);
      const score = sizeError * 1.35 + leftover * 0.18 + rangePenalty + countPenalty + sparsePenalty;
      const candidate = { cols, rows, size, gap, score };

      if (!fallback || score < fallback.score) fallback = candidate;
      if (size < metrics.minCell || size > metrics.maxCell || count > CONFIG.maxCells) {
        continue;
      }
      if (!best || score < best.score) best = candidate;
    }
  }

  return best || fallback || { cols: 1, rows: 1, size: Math.min(width, height), gap, score: 0 };
}

function applyVars(next) {
  const root = document.documentElement;
  root.style.setProperty("--cols", String(next.cols));
  root.style.setProperty("--rows", String(next.rows));
  root.style.setProperty("--cell-size", `${next.size}px`);
  const metrics = densityMetrics();
  root.style.setProperty("--gap", `${next.gap}px`);
  root.style.setProperty("--cell-pad", `${metrics.padding}px`);
  root.style.setProperty("--icon-scale", String(metrics.iconScale));
}

function syncCells(next, animate) {
  const count = next.cols * next.rows;
  const prevCount = cells.length;

  while (cells.length > count) {
    const cell = cells.pop();
    if (animate && !reduceMotion) {
      const rect = cell.getBoundingClientRect();
      const gridRect = grid.getBoundingClientRect();
      cell.classList.add("is-leaving");
      cell.style.left = `${rect.left - gridRect.left}px`;
      cell.style.top = `${rect.top - gridRect.top}px`;
      cell.style.width = `${rect.width}px`;
      cell.style.height = `${rect.height}px`;
      const finish = () => cell.remove();
      cell.addEventListener(
        "animationend",
        (event) => {
          if (event.target === cell) finish();
        },
        { once: true }
      );
      window.setTimeout(finish, 280);
    } else {
      cell.remove();
    }
  }

  ensureAssignments(count);
  beginClockBatch();

  for (let i = 0; i < count; i++) {
    let cell = cells[i];
    if (!cell) {
      cell = makeCell(i);
      if (animate && !reduceMotion) cell.classList.add("is-entering");
      grid.appendChild(cell);
      cells.push(cell);
    }
  }

  if (animate && !reduceMotion && count !== prevCount) {
    window.setTimeout(() => {
      for (const cell of cells) cell.classList.remove("is-entering");
    }, 460);
  }
}

function flip(animate) {
  const first =
    animate && !reduceMotion ? cells.map((cell) => cell.getBoundingClientRect()) : null;

  const { width, height } = measure();
  const next = chooseLayout(width, height);
  const structureChanged = next.cols !== layout.cols || next.rows !== layout.rows;

  applyVars(next);
  syncCells(next, structureChanged);
  layout = next;

  if (!first || !structureChanged) {
    grid.classList.add("is-resizing");
    return;
  }

  const last = cells.map((cell) => cell.getBoundingClientRect());
  cells.forEach((cell, i) => {
    const a = first[i];
    const b = last[i];
    if (!a || !b) return;
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    const sx = a.width / b.width;
    const sy = a.height / b.height;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) {
      return;
    }
    cell.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transform: "translate(0, 0) scale(1, 1)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  });
}

function onResize() {
  window.clearTimeout(resizeTimer);
  grid.classList.add("is-resizing");
  flip(true);
  resizeTimer = window.setTimeout(() => {
    grid.classList.remove("is-resizing");
  }, 440);
}

function setPanelOpen(open) {
  state.panelOpen = open;
  panel.hidden = !open;
  debugToggle.setAttribute("aria-expanded", String(open));
  saveState();
}

function renderFamilyFilters() {
  const options = [{ id: "all", name: "All" }, ...FAMILIES];
  familyFilters.innerHTML = "";
  for (const option of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option.name;
    button.setAttribute("aria-pressed", String(state.filter === option.id));
    button.addEventListener("click", () => {
      state.filter = option.id;
      if (option.id !== "all") state.editFamily = option.id;
      saveState();
      renderPanel();
      refreshCells(true);
    });
    familyFilters.appendChild(button);
  }
}

function renderFamilyEditor() {
  editFamily.innerHTML = FAMILIES.map(
    (family) => `<option value="${family.id}">${family.name}</option>`
  ).join("");
  editFamily.value = state.editFamily;

  const family = familyById(state.editFamily);
  const params = { ...family.defaults, ...(state.params[family.id] || {}) };
  familyControls.innerHTML = "";

  for (const control of family.controls) {
    const label = document.createElement("label");
    label.className = "slider-field";
    const value = params[control.key];
    label.innerHTML = `
      <span>${control.label}: <strong>${value}${control.unit || ""}</strong></span>
      <input type="range" min="${control.min}" max="${control.max}" step="${control.step}" value="${value}" />
    `;
    const input = label.querySelector("input");
    input.addEventListener("input", () => {
      const next = Number(input.value);
      state.params[family.id] = {
        ...family.defaults,
        ...state.params[family.id],
        [control.key]: next,
      };
      label.querySelector("strong").textContent = `${next}${control.unit || ""}`;
      saveState();
      refreshCells();
    });
    familyControls.appendChild(label);
  }
}

function renderColors() {
  colorList.innerHTML = "";
  state.colors.forEach((color, index) => {
    const row = document.createElement("div");
    row.className = "color-row";
    row.innerHTML = `
      <input type="color" value="${color.value}" aria-label="${color.name} color" />
      <input type="text" value="${color.name}" aria-label="Color name" />
      <button type="button" ${state.colors.length === 1 ? "disabled" : ""}>Remove</button>
    `;
    const [picker, name, remove] = row.querySelectorAll("input, button");
    picker.addEventListener("input", () => {
      color.value = picker.value;
      saveState();
      refreshCells();
    });
    name.addEventListener("change", () => {
      color.name = name.value.trim() || color.name;
      name.value = color.name;
      saveState();
    });
    remove.addEventListener("click", () => {
      if (state.colors.length === 1) return;
      state.colors.splice(index, 1);
      saveState();
      renderColors();
      refreshCells(true);
    });
    colorList.appendChild(row);
  });
}

function renderClock() {
  clockDuration.value = String(state.duration);
  clockDurationValue.textContent = `${state.duration}s`;
}

function densityLabel(value) {
  if (value === 0) return "0";
  return value > 0 ? `+${value}` : String(value);
}

function renderDensity() {
  gridDensity.value = String(state.density);
  gridDensityValue.textContent = densityLabel(state.density);
}

function renderSpeeds() {
  speedToggles.innerHTML = "";
  for (const speed of SPEEDS) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="checkbox" ${state.speeds[speed.id] ? "checked" : ""} /> ${speed.name}`;
    const input = label.querySelector("input");
    input.addEventListener("change", () => {
      const next = { ...state.speeds, [speed.id]: input.checked };
      if (!Object.values(next).some(Boolean)) {
        input.checked = true;
        return;
      }
      state.speeds = next;
      saveState();
      refreshCells(true);
    });
    speedToggles.appendChild(label);
  }
}

function renderPanel() {
  renderClock();
  renderSpeeds();
  renderDensity();
  renderFamilyFilters();
  renderFamilyEditor();
  renderColors();
}

function bindPanel() {
  debugToggle.addEventListener("click", () => setPanelOpen(true));
  debugClose.addEventListener("click", () => setPanelOpen(false));
  clockDuration.addEventListener("input", () => {
    state.duration = Number(clockDuration.value);
    clockDurationValue.textContent = `${state.duration}s`;
    saveState();
    refreshCells();
  });
  gridDensity.addEventListener("input", () => {
    state.density = Number(gridDensity.value);
    gridDensityValue.textContent = densityLabel(state.density);
    saveState();
    flip(false);
  });
  editFamily.addEventListener("change", () => {
    state.editFamily = editFamily.value;
    saveState();
    renderFamilyEditor();
  });
  addColor.addEventListener("click", () => {
    const n = state.colors.length + 1;
    state.colors.push({
      id: `color-${Date.now()}`,
      name: `Color ${n}`,
      value: "#888888",
    });
    saveState();
    renderColors();
    refreshCells(true);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "d" || event.key === "D") {
      if (event.target.matches("input, textarea, select")) return;
      setPanelOpen(!state.panelOpen);
    }
  });
}

for (const family of FAMILIES) family.mount();

bindPanel();
renderPanel();
setPanelOpen(state.panelOpen);
flip(false);

const observer = new ResizeObserver(() => {
  window.requestAnimationFrame(onResize);
});
observer.observe(stage);

window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (event) => {
  reduceMotion = event.matches;
});
