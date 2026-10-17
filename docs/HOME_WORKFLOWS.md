# ByteLab landing page and workflows

The top of the landing page explains ByteLab as a virtual electronics lab for
circuit design, Arduino programming and analog analysis. An actual circuit
preview introduces the workspace. A concise capability strip covers design,
firmware, analysis and measurements/exports. The introduction identifies
students, educators, makers and engineers as its intended audiences.

**Start designing** opens a blank circuit with Components ready. **Explore
what you can build** jumps to the workflow chooser. The preview links to
the working ultrasonic example.

An illustrated Design → Code → Measure sequence highlights the circuit,
code and example distance reading. Visitors can select any step or pause
the animation. The sample reading is labeled as illustrative. Automatic
cycling stops off-screen, in hidden browser tabs and under reduced-motion
preferences; listeners and timers are removed on leaving the home page.

Below the introduction, one workflow is presented at a time. Examples stay
paginated and detailed instructions open in a step-by-step dialog.

| Workflow | Start your own | Design guidance |
| --- | --- | --- |
| Arduino | Choose Uno, Nano or Mega; create a project with the board and Components open | Find parts, wire a D13 LED circuit, write a blink sketch, build and inspect results |
| Analog analysis | Open an empty workspace with supported analog components filtered | Configure parts, ground and wire an RC circuit, choose analysis, inspect and export results |
| DC circuits | Open a blank circuit with Components ready | Build a battery/switch/motor circuit, configure loads, run live controls and use Instruments |
| Other boards | Choose ESP32, Pico or STM32 for a layout project | Place parts, wire a schematic, prepare PCB routing and export; firmware execution is unavailable |

Each workflow has a brief capability summary and a primary create action.
Examples show three cards at a time on desktop and two on phones. Search
or Previous/Next finds the remaining examples without expanding the page.
All 23 wired examples remain available across Arduino, DC and analog tabs.

**How to build your own** opens a native modal dialog. Five numbered steps
show one piece of guidance at a time; Back/Next and numbered buttons navigate
between them. The Arduino guide includes a blink sketch to copy into Code;
analog and DC guides include exact pin-to-pin wiring. Modal focus stays inside
the dialog and Escape closes it.

**Projects** opens saved local projects without adding another home-page
section. **Open workspace** resumes the current project. Audience-specific
learning paths remain accessible from the footer, on demand.

The selected workflow is remembered for the browser session. Arrow keys,
Home and End navigate the workflow tabs. Board choices and create actions
are available on mobile; model coverage and unsupported board execution are
identified alongside the relevant workflow.

## Verification

- `npm.cmd run test:home`: Chrome/Edge checks of all four workflows, all
  twenty guide steps, keyboard navigation, Escape, pagination/search, three
  custom Arduino boards, three layout boards, blank DC creation, saved project
  access and layouts at 320/390/768/1440 px.
- `npm.cmd run test:home-analog`: all seven analog example launches and the
  custom component-to-wiring-to-analysis workflow, including the analytical
  RC reading at one time constant.
- `node scripts/verify-audiences.mjs`: retained audience paths and keyboard tabs.
- TypeScript checks and production web build.

The home acceptance check verifies the platform introduction and capabilities
fit the first desktop viewport at 1440×1000. On phones, the product description
and intended audiences appear before the workflow controls. The preview is
omitted at narrow widths; the create and explore actions remain available.
Detailed design instructions do not contribute to home-page height.

Evidence: [home checks](evidence/bytelab-e2e.json),
[desktop](evidence/bytelab-home-chrome.png),
[mobile](evidence/bytelab-mobile-chrome.png),
[Arduino guide](evidence/bytelab-guide-mobile-chrome.png).

The featured project showcase restores the live DC motor demonstration and
provides direct choices for alternating LEDs, ultrasonic object testing, an LCD
dashboard and RC analysis. The motor uses the workspace DC model; its visual
rotation is slowed. LED animation and the RC curve are labeled visual previews;
open the project to run the full simulation or analysis. Reduced-motion settings
stop automatic animation. Motor simulation suspends off-screen and in hidden tabs.

**Browse all examples** opens a searchable library of all 16 original projects
and seven analog examples, independent of the selected workflow. The library
uses a scrollable dialog so the home page stays compact. Existing workflow
examples and custom-circuit guides remain available.

Validation: `node scripts/verify-project-showcase.mjs` checks Chrome and Edge,
live motor readings, switch operation, featured choices, all 23 library entries,
search, reduced motion, mobile overflow and project launch.
On narrow screens, the animated showcase opens with a dedicated expand button;
the initial home page remains compact. Capability titles stay visible and their
details are available in the desktop introduction and workflow guidance.

## Managing saved projects

Home > Projects lists the saved copies with Open, Export JSON and Delete controls.
The counter shows usage of the 20-project browser-storage limit. Deletion requires
an inline confirmation; Cancel preserves the copy. Export JSON downloads the
selected saved project. A project-limit message links directly to this manager.
Deleting the open project's saved copy preserves its editor contents without
silently saving it again when switching projects. Editing or explicitly saving
that project allows it to be saved again. A failed storage write leaves the list
unchanged and reports the error.

Validation: `node scripts/verify-project-management.mjs` covers full storage,
backup contents, cancel/confirm deletion, recovery, and deleting the current copy
in Chrome and Edge. Storage unit tests also cover atomic rejection at the limit,
updating existing projects at capacity and freeing a slot.
