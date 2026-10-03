# Canvas wiring acceptance

Date: 2026-10-02. Local WSL2 app: http://127.0.0.1:8787.

## Change

Canvas wiring now supports click-to-click and drag-to-connect with screen-space
nearest-pin targeting, pin name tooltips, source/target rings and breadboard tie
strip highlighting. Covered pins cannot be selected through a component above
them. Invalid drag drops retain the source for click completion. Escape,
right-click, pointer cancellation and window blur cancel a draft.

A dedicated foreground cable layer renders shaded jumper cables, plugs, bend
markers and selection halos above component bodies. Picking uses the same sampled
path as drawing, including both endpoints. Moving and rotating parts moves the
cable ends; world-coordinate bends remain in place. Default curves sag like jumper
leads. Crossings are visual only; electrical identity is still endpoint based.

Wire points (up to 128 integer bends) and six optional cable colors are bounded by
the schema, round-trip through import/export/storage, and participate in history.
A contextual toolbar provides color, cancel/undo-bend and selected-wire deletion;
usage details remain behind its information icon. Existing files need no migration.

## Evidence

- Unit tests cover dense-pin nearest selection, full-path picking, style round-trip,
  and invalid/oversized geometry.
- Chrome and Edge browser checks exercise real pointer/touch interactions, nearest
  dense pins, click and drag connection, bends, color, history, foreground selection,
  movement, rotation, zoom, duplicate prevention, reused pins, save/reload, cancellation,
  and occluded pins.
- [Browser results](evidence/canvas-wiring-e2e.json).
- [Chrome screenshot](evidence/wiring-chrome.png).
- [Edge screenshot](evidence/wiring-edge.png).

Command: `npm run test:canvas-wiring`.
