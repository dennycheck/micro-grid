(() => {
  const CONFIG = {
    targetCell: 80,
    minCell: 48,
    maxCell: 128,
    minCols: 3,
    minRows: 3,
    maxCells: 720,
  };

  const MOTIFS = [
    "toggle",
    "check",
    "heart",
    "menu",
    "press",
    "spin",
    "progress",
    "slider",
    "bell",
    "search",
    "play",
    "star",
    "download",
    "radio",
    "plus",
    "eye",
    "send",
  ];

  const SVG = {
    toggle: `
      <rect class="track motif" x="14" y="24" width="36" height="16" rx="8"/>
      <circle class="thumb motif" cx="22" cy="32" r="6"/>
    `,
    check: `
      <rect class="box ink" x="18" y="18" width="28" height="28" rx="4"/>
      <path class="mark ink" pathLength="1" d="M24 33.5 29.2 39 41 25.5"/>
    `,
    heart: `
      <path class="heart-fill accent motif" d="M32 46s-14-8.4-14-18.2C18 22.2 22.2 19 26.4 19c2.5 0 4.5 1.2 5.6 3 1.1-1.8 3.1-3 5.6-3C41.8 19 46 22.2 46 27.8 46 37.6 32 46 32 46z"/>
      <path class="heart-line ink" d="M32 46s-14-8.4-14-18.2C18 22.2 22.2 19 26.4 19c2.5 0 4.5 1.2 5.6 3 1.1-1.8 3.1-3 5.6-3C41.8 19 46 22.2 46 27.8 46 37.6 32 46 32 46z"/>
    `,
    menu: `
      <line class="b1 ink motif" x1="18" y1="24" x2="46" y2="24"/>
      <line class="b2 ink motif" x1="18" y1="32" x2="46" y2="32"/>
      <line class="b3 ink motif" x1="18" y1="40" x2="46" y2="40"/>
    `,
    press: `
      <circle class="ripple muted motif" cx="32" cy="32" r="16"/>
      <rect class="btn ink motif" x="18" y="24" width="28" height="16" rx="8"/>
    `,
    spin: `
      <circle class="muted" cx="32" cy="32" r="12"/>
      <circle class="arc ink motif" cx="32" cy="32" r="12"/>
    `,
    progress: `
      <rect class="muted" x="14" y="29" width="36" height="6" rx="3"/>
      <rect class="bar fill motif" x="14" y="29" width="36" height="6" rx="3"/>
    `,
    slider: `
      <rect class="muted" x="14" y="30" width="36" height="4" rx="2"/>
      <rect class="fillbar fill motif" x="14" y="30" width="36" height="4" rx="2"/>
      <circle class="thumb fill motif" cx="18" cy="32" r="6"/>
    `,
    bell: `
      <g class="bell motif">
        <path class="ink" d="M32 18c-6 0-10 4.4-10 10.2V36l-3 4h26l-3-4v-7.8C42 22.4 38 18 32 18z"/>
        <path class="ink" d="M28 42.5c.8 2 2.2 3 4 3s3.2-1 4-3"/>
      </g>
      <circle class="badge accent motif" cx="42" cy="22" r="4"/>
    `,
    search: `
      <g class="glass motif">
        <circle class="ink" cx="29" cy="29" r="9"/>
        <line class="ink" x1="36" y1="36" x2="45" y2="45"/>
      </g>
    `,
    play: `
      <circle class="ink" cx="32" cy="32" r="14"/>
      <polygon class="play fill motif" points="28,24 42,32 28,40"/>
      <g class="pause motif">
        <rect class="fill" x="26" y="24" width="4.5" height="16" rx="1"/>
        <rect class="fill" x="33.5" y="24" width="4.5" height="16" rx="1"/>
      </g>
    `,
    star: `
      <path class="star-fill fill motif" d="M32 16.5 36.2 26l10.3.9-7.8 6.8 2.4 10.1L32 38.8 22.9 43.8l2.4-10.1-7.8-6.8 10.3-.9z"/>
      <path class="ink" d="M32 16.5 36.2 26l10.3.9-7.8 6.8 2.4 10.1L32 38.8 22.9 43.8l2.4-10.1-7.8-6.8 10.3-.9z"/>
    `,
    download: `
      <path class="ink" d="M20 42h24"/>
      <g class="arrow motif">
        <line class="ink" x1="32" y1="18" x2="32" y2="36"/>
        <path class="ink" d="M24 30.5 32 38.5 40 30.5"/>
      </g>
    `,
    radio: `
      <circle class="ink" cx="32" cy="32" r="12"/>
      <circle class="dot fill motif" cx="32" cy="32" r="6"/>
    `,
    plus: `
      <g class="plus motif">
        <line class="ink" x1="32" y1="18" x2="32" y2="46"/>
        <line class="ink" x1="18" y1="32" x2="46" y2="32"/>
      </g>
    `,
    eye: `
      <g class="lid motif">
        <path class="ink" d="M14 32s8-12 18-12 18 12 18 12-8 12-18 12-18-12-18-12z"/>
        <circle class="pupil fill motif" cx="32" cy="32" r="4.5"/>
      </g>
    `,
    send: `
      <g class="plane motif">
        <path class="ink" d="M16 32 48 18 36 46 31 35z"/>
        <path class="ink" d="M31 35 48 18"/>
      </g>
    `,
  };

  const grid = document.getElementById("grid");
  const stage = document.getElementById("stage");
  const cells = [];
  let layout = { cols: 0, rows: 0, size: 0, gap: 1 };
  let resizeTimer = 0;
  let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const params = new URLSearchParams(location.search);
  if (params.has("cell")) {
    const n = Number(params.get("cell"));
    if (Number.isFinite(n)) CONFIG.targetCell = n;
  }

  function gapSize() {
    if (params.has("gap")) {
      const n = Number(params.get("gap"));
      if (Number.isFinite(n)) return Math.max(0, n);
    }
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--gap");
    const n = parseFloat(raw);
    return Number.isFinite(n) ? n : 1;
  }

  function motifFor(index, cols) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return MOTIFS[(row * 5 + col * 3) % MOTIFS.length];
  }

  function delayFor(index) {
    return `${((index * 0.17) % 2.4).toFixed(2)}s`;
  }

  function makeCell(index, cols) {
    const motif = motifFor(index, cols);
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.motif = motif;
    cell.style.setProperty("--delay", delayFor(index));
    cell.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${SVG[motif]}</svg>`;
    return cell;
  }

  function measure() {
    const rect = stage.getBoundingClientRect();
    return {
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
    };
  }

  function chooseLayout(width, height) {
    const gap = gapSize();
    const maxCols = Math.max(1, Math.floor((width + gap) / (CONFIG.minCell + gap)));
    const maxRows = Math.max(1, Math.floor((height + gap) / (CONFIG.minCell + gap)));
    let best = null;
    let fallback = null;

    for (let cols = 1; cols <= maxCols; cols++) {
      const sizeW = (width - gap * (cols + 1)) / cols;
      if (sizeW <= 0) continue;

      for (let rows = 1; rows <= maxRows; rows++) {
        const sizeH = (height - gap * (rows + 1)) / rows;
        const size = Math.min(sizeW, sizeH);
        if (size <= 0) continue;

        const count = cols * rows;
        const gridW = cols * size + gap * (cols + 1);
        const gridH = rows * size + gap * (rows + 1);
        const leftover = width - gridW + (height - gridH);
        const sizeError = Math.abs(size - CONFIG.targetCell);
        const rangePenalty =
          size < CONFIG.minCell
            ? (CONFIG.minCell - size) * 3
            : size > CONFIG.maxCell
              ? (size - CONFIG.maxCell) * 2
              : 0;
        const countPenalty = count > CONFIG.maxCells ? (count - CONFIG.maxCells) * 0.4 : 0;
        const sparsePenalty =
          (cols < CONFIG.minCols ? 24 : 0) + (rows < CONFIG.minRows ? 24 : 0);
        const score = sizeError * 1.35 + leftover * 0.18 + rangePenalty + countPenalty + sparsePenalty;
        const candidate = { cols, rows, size, gap, score };

        if (!fallback || score < fallback.score) fallback = candidate;
        if (size < CONFIG.minCell || size > CONFIG.maxCell || count > CONFIG.maxCells) {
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
    root.style.setProperty("--gap", `${next.gap}px`);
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

    for (let i = 0; i < count; i++) {
      const motif = motifFor(i, next.cols);
      let cell = cells[i];
      if (!cell) {
        cell = makeCell(i, next.cols);
        if (animate && !reduceMotion) cell.classList.add("is-entering");
        grid.appendChild(cell);
        cells.push(cell);
      } else if (cell.dataset.motif !== motif) {
        cell.dataset.motif = motif;
        cell.style.setProperty("--delay", delayFor(i));
        cell.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${SVG[motif]}</svg>`;
      }
    }

    if (animate && !reduceMotion && count !== prevCount) {
      window.setTimeout(() => {
        for (const cell of cells) cell.classList.remove("is-entering");
      }, 460);
    }
  }

  function flip(animate) {
    const first = animate && !reduceMotion
      ? cells.map((cell) => cell.getBoundingClientRect())
      : null;

    const { width, height } = measure();
    const next = chooseLayout(width, height);
    const structureChanged =
      next.cols !== layout.cols || next.rows !== layout.rows;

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

  flip(false);

  const observer = new ResizeObserver(() => {
    window.requestAnimationFrame(onResize);
  });
  observer.observe(stage);

  window
    .matchMedia("(prefers-reduced-motion: reduce)")
    .addEventListener("change", (event) => {
      reduceMotion = event.matches;
    });
})();
