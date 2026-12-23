const STYLE_ID = "family-pulse";

const CSS = `
.cell[data-family="pulse"] .pulse-dot {
  fill: var(--color);
  transform-box: view-box;
  transform-origin: 32px 32px;
  animation: pulse-scale var(--duration, 2.8s) var(--delay, 0s) cubic-bezier(0.45, 0, 0.55, 1) infinite;
}

@keyframes pulse-scale {
  0% { transform: scale(var(--pulse-min, 0.35)); }
  50% { transform: scale(var(--pulse-max, 1)); }
  100% { transform: scale(var(--pulse-min, 0.35)); }
}

@media (prefers-reduced-motion: reduce) {
  .cell[data-family="pulse"] .pulse-dot {
    animation: none;
    transform: scale(0.7);
  }
}
`;

export default {
  id: "pulse",
  name: "Pulse",
  defaults: {
    duration: 2.8,
    min: 0.35,
    max: 1,
  },
  controls: [
    { key: "duration", label: "Duration", min: 0.8, max: 8, step: 0.1, unit: "s" },
    { key: "min", label: "Min size", min: 0.1, max: 0.8, step: 0.01 },
    { key: "max", label: "Max size", min: 0.5, max: 1.2, step: 0.01 },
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
        <circle class="pulse-dot" cx="32" cy="32" r="16"/>
      </svg>
    `;
  },
};
