const STYLE_ID = "family-cross";

const CSS = `
.cell[data-family="cross"] .cross {
  transform-box: fill-box;
  transform-origin: center;
  animation: cross-turn var(--duration, 2.8s) var(--delay, 0s) linear infinite;
}

.cell[data-family="cross"] .cross line {
  stroke: var(--color);
  stroke-width: var(--stroke, 3.2);
  stroke-linecap: round;
}

@keyframes cross-turn {
  from { transform: rotate(0deg); }
  to { transform: rotate(var(--turn, 90deg)); }
}

@media (prefers-reduced-motion: reduce) {
  .cell[data-family="cross"] .cross {
    animation: none;
    transform: none;
  }
}
`;

export default {
  id: "cross",
  name: "Cross",
  defaults: {
    duration: 2.8,
    stroke: 3.2,
    turn: 90,
  },
  controls: [
    { key: "duration", label: "Duration", min: 0.8, max: 8, step: 0.1, unit: "s" },
    { key: "stroke", label: "Stroke", min: 1.5, max: 7, step: 0.1 },
    { key: "turn", label: "Turn", min: 15, max: 180, step: 1, unit: "°" },
  ],
  mount() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  },
  render() {
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <g class="cross">
          <line x1="32" y1="16" x2="32" y2="48"/>
          <line x1="16" y1="32" x2="48" y2="32"/>
        </g>
      </svg>
    `;
  },
};
