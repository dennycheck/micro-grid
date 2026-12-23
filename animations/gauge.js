const STYLE_ID = "family-gauge";

const CSS = `
.cell[data-family="gauge"] .gauge-track,
.cell[data-family="gauge"] .gauge-fill {
  fill: none;
  stroke-width: var(--stroke, 3.2);
}

.cell[data-family="gauge"] .gauge-track {
  stroke: var(--color);
  stroke-linecap: round;
  opacity: 0.22;
}

.cell[data-family="gauge"] .gauge-fill {
  stroke: var(--color);
  stroke-linecap: butt;
  stroke-dasharray: 1 1;
  stroke-dashoffset: 1;
  opacity: 0;
  animation: gauge-fill var(--duration, 2.8s) var(--delay, 0s) cubic-bezier(0.45, 0, 0.55, 1) infinite;
}

@keyframes gauge-fill {
  0% { stroke-dashoffset: 1; opacity: 0; }
  4% { opacity: 1; }
  50% { stroke-dashoffset: 0; opacity: 1; }
  96% { opacity: 1; }
  100% { stroke-dashoffset: 1; opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .cell[data-family="gauge"] .gauge-fill {
    animation: none;
    stroke-dashoffset: 0.28;
    opacity: 1;
  }
}
`;

function polar(cx, cy, r, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(sweep) {
  const clamped = Math.min(0.95, Math.max(0.35, sweep));
  const gap = (1 - clamped) * 360;
  const start = 90 + gap / 2;
  const end = start + clamped * 360;
  const [x1, y1] = polar(32, 32, 18, start);
  const [x2, y2] = polar(32, 32, 18, end);
  const large = clamped > 0.5 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A 18 18 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export default {
  id: "gauge",
  name: "Gauge",
  defaults: {
    duration: 2.8,
    stroke: 3.2,
    sweep: 0.8,
  },
  controls: [
    { key: "duration", label: "Duration", min: 0.8, max: 8, step: 0.1, unit: "s" },
    { key: "stroke", label: "Stroke", min: 1.5, max: 7, step: 0.1 },
    { key: "sweep", label: "Arc", min: 0.5, max: 0.95, step: 0.01 },
  ],
  mount() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  },
  render(params) {
    const d = arcPath(params.sweep);
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path class="gauge-track" pathLength="1" d="${d}"/>
        <path class="gauge-fill" pathLength="1" d="${d}"/>
      </svg>
    `;
  },
};
