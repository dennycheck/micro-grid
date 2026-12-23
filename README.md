# Micro Grid

A looping field of microinteractions. Each square cell plays a tiny SVG animation. The grid reflows and scales to the window.

Static HTML, CSS, and JavaScript. No build step. No dependencies.

## Live

[https://dennycheck.github.io/micro-grid/](https://dennycheck.github.io/micro-grid/)

## Animation families

Each family lives in its own file so it can be edited independently:

- `animations/gauge.js`
- `animations/pulse.js`
- `animations/cross.js`

Register new families in `animations/registry.js`.

## Debug panel

Press `D` or use the Debug button. The panel can isolate a family, edit that family's parameters, and add, remove, or change colors.

## Tweak

The density slider packs or opens the space between icons. `0` is the default look. Color, type, and panel chrome live in `styles.css`.
