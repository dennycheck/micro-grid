const STYLE_ID = "family-cross";

const CSS = `
.cell[data-family="cross"] .cross {
  transform-box: fill-box;
  transform-origin: center;
  animation: cross-swing var(--duration, 2.8s) var(--delay, 0s) ease-in-out infinite;
}

.cell[data-family="cross"] .cross line {
  stroke: var(--color);
  stroke-width: var(--stroke, 3.2);
  stroke-linecap: round;
}

@keyframes cross-swing {
  0%, 10%, 100% { transform: rotate(0deg); }
  28% { transform: rotate(var(--swing, 40deg)); }
  46%, 54% { transform: rotate(0deg); }
  72% { transform: rotate(calc(var(--swing, 40deg) * -1)); }
  90% { transform: rotate(0deg); }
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
    swing: 40,
  },
  controls: [
    { key: "duration", label: "Duration", min: 0.8, max: 8, step: 0.1, unit: "s" },
    { key: "stroke", label: "Stroke", min: 1.5, max: 7, step: 0.1 },
    { key: "swing", label: "Swing", min: 10, max: 90, step: 1, unit: "°" },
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
