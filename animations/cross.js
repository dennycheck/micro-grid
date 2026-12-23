const STYLE_ID = "family-cross";

const CSS = `
.cell[data-family="cross"] .cross {
  transform-box: fill-box;
  transform-origin: center;
  animation: cross-step var(--duration, 2.8s) var(--delay, 0s) infinite;
}

.cell[data-family="cross"] .cross line {
  stroke: var(--color);
  stroke-width: var(--stroke, 3.2);
  stroke-linecap: round;
}

@keyframes cross-step {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
  }
  25% {
    transform: rotate(var(--turn, 90deg));
    animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
  }
  50% {
    transform: rotate(calc(var(--turn, 90deg) * 2));
    animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
  }
  75% {
    transform: rotate(calc(var(--turn, 90deg) * 3));
    animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
  }
  100% {
    transform: rotate(calc(var(--turn, 90deg) * 4));
  }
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
    stroke: 3.2,
    turn: 90,
  },
  controls: [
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
