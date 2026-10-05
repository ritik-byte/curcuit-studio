# ByteLab home and project entry flow

The application opens on the ByteLab home page at `http://127.0.0.1:8787/`.
The existing editor is available at `/#studio`; existing project storage keys
and schema versions are unchanged.

## Product behavior

- Supplied green circuit B logo, ByteLab wordmark, and **Design. Code. Test.** tagline.
- Responsive home page with an authored vector circuit illustration, clear project
  starters, six editable example labs, local recent projects, a user guide,
  troubleshooting explanations, and keyboard hints.
- Blank creates zero components, wires, and source text. Uno, Nano, and Mega
  starters add only the selected board. ESP32, Pico, and STM32 are labeled layout only.
- Motor and LED labs run without code. Arduino labs include wiring and source;
  their cards explicitly say **Build sketch → Run**.
- Home preserves the open project and terminates its simulation Worker. Resume
  retains edits; reopening the current recent project cannot overwrite newer edits
  with an older saved snapshot. A save failure blocks switching to a different project
  and appears as an alert with export guidance.
- Workspace menus remain at the top. Home has its own scrolling container;
  the inactive workspace is hidden and inert. Canvas shortcuts do not fire on Home.
- Browser Back/Forward and reload support home/workspace hash navigation.
- No external fonts, analytics, account service, or image request is needed for Home.

## Verification

`npm run test:home` exercises Chrome and Edge: all board starters and all six lab
launches; actual motor and LED execution; an AVR build and two-LED run; local save,
resume and reload; Worker shutdown on Home; storage-write failure without data loss;
guide navigation; hash history; and widths 320, 390, 768 and 1440.

Evidence: `docs/evidence/bytelab-e2e.json`, plus desktop and mobile screenshots.
Verified on 2026-10-05 in Chrome 153 and Edge 154 with no page errors.
All 144 Node tests, TypeScript checking, and the production web build pass.
The DC circuit and display/IDE browser suites also pass in both browsers.
The existing DC circuit suite independently verifies manually placing and wiring
the motor circuit, pause/resume, coasting, reset, save/reload, and a battery short
diagnostic, with zero compiler requests.

## Simulation boundaries

This is a local engineering prototype with bounded nominal models, not a full
SPICE solver or a replacement for hardware validation. The DC solver uses one
ideal 9V battery and up to 64 load branches. Motor resistance, back-EMF, inertia,
and viscous drag are demonstration assumptions. LED current has a 20mA model
ceiling; the LED lab uses a 470Ω series resistor. Buzzer behavior is visual only.
The guide and component information disclose these limits and the layout-only boards.

The supplied PNG is in `apps/web/assets/bytelab-premium-logo.png`; companion
SVG files and usage notes are in `apps/web/brand`. The interface displays the PNG
without changing the static server's asset policy. Shared forest/sage theme
rules are in `src/brand-theme.css`.

## Interactive hero update

Reduced the desktop navigation-to-hero gap to 32–36px and removed the extra
illustration offset. The hero now runs an isolated instance of the existing
DC motor model: switch control, current-flow animation, motor acceleration and
coasting, and live RPM/current readings. Display rotation is slowed for clarity.
It does not modify the user's project or start a workspace simulation Worker.

Pause/Play is available; reduced-motion visitors start paused. The frame loop
suspends off-screen and in hidden tabs, and is cancelled when Home unmounts.
`node scripts/verify-home-animation.mjs` passed in Chrome and Edge, covering
switch/keyboard interaction, readings, coasting, pause, off-screen suspension,
reduced motion, cleanup, and responsive layouts. Evidence is recorded in
`docs/evidence/home-animation-e2e.json` and associated screenshots.
