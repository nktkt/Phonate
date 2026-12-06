# Phonate

A physical-modeling voice synthesizer: a Rust engine (wasm in an AudioWorklet, native for tests
and the CLI) under a React UI. The engine is CHIMERA's (github.com/jamesondh/chimera-vocal-synth,
imported at `bd269c5`), unchanged, and still named `chimera` in the crates; the interface is
Phonate's: a light dashboard, in Japanese and English. See the README.

## Working here

- Do what was asked, the simplest way. Side work nobody asked for (experiments, tooling, paid
  runs) is a proposal with its cost. If the work grows well past the estimate, stop and say so.
- Weigh every feature against README → Vision & scope; anything outside it is a proposal with
  its cost, not work to do.
- `README.md` is in English and is the source; `README.ja.md` is its Japanese translation.
  Change both together.
- Before repeating or reversing earlier work, read its history (`git log -- <path>`, `git log -S`).
- Commit small. The subject names what changed and the trap, in searchable words; the body gives
  the why, what you ruled out, what you ran (with numbers) and what you didn't test.
- Keep each fixed bug's reproduction as a test.
- PRs follow `CONTRIBUTING.md`: the body is written top-down, with evidence, and ends with the
  model and harness that wrote it.
- Code outranks this file: fix the file when they disagree. When something breaks unnoticed, add
  a rule here, with a check.

## Map

- `crates/chimera/`: the engine (no I/O). `crates/chimera-wasm/`: the browser's C ABI.
  `crates/chimera-cli/`: `chimera render | compare csd | compare tsp | diagnose | calibrate`.
  `crates/chimera-plugin/`: CLAP, VST3 and AU (`docs/plugin.md`).
- `src/wasm/`: the UI's facade over the engine. `src/worklet/`: the AudioWorklet. `src/ui/`: React
  and the canvas renderers. `src/song/`: Sing's tunes, fitting words to them, clip recording.
- `src/ui/i18n.ts`: the interface's language (`t()`); `src/ui/locales/ja.ts`: the Japanese table.
  `src/ui/App.tsx`: the shell (sidebar, top bar, search). `src/ui/styles.css`: CHIMERA's layout
  rules first, then the light theme (from "Phonate: the light interface"), which overrides them.
- `src/rig/`: a body the 3D head can be worn on (`docs/rig.md`); `rig.html` is its dev playground
  (wireframe and nerve x-ray), and `tools/rig/gen-body.ts` makes its mesh
  (`src/rig/body.rig.bin`: generated, never edited).
- `tests/`: bun tests on the wasm build. `tools/`: e2e, layout lint, spectrogram, speech judges
  (`asr/` Whisper, `tsp/` the real speakers' data).
- `docs/`: architecture, the engine contract (`rust-engine.md`), the singer and speech judges, the
  hill-climb rules, and how a language plugs in (`language-front-ends.md`). `ui-redesign.md` and
  `mockups/` are CHIMERA's vector display, kept as history: not this interface.

## Rules

- **The engine's contract** (`docs/rust-engine.md`): transcendental math only through
  `chimera::math`, no allocation while rendering, output independent of block size. `cargo test`
  enforces each.
- **The voice must hold at any device sample rate** (a Bluetooth headset runs the page at 16 kHz,
  and an airway simulated too slowly goes NaN: silence, no error). Check:
  `cargo test -p chimera --test engine the_voice_holds`.
- **Any change to the sound or the plans fails the golden tests, by design.** Re-bless with
  `CHIMERA_BLESS=1 cargo test --workspace --no-fail-fast`, run twice. Human-voice audio, plans
  (including the beat sounds' gestures and the beat player), the tract geometry and the human
  airway's transfer functions re-bless; see `crates/chimera/tests/golden/README.md` for the rest.
- **`*.generated.json` tables are regenerated (`chimera calibrate`, `tools/gen-*`), never edited.**
  Vowel calibration isn't bit-reproducible, so rerun it only when the formants should move.
- **`src/wasm/chimera.wasm` is a gitignored build product.** After a Rust change, `bun test tests`
  alone tests the old engine: use `bun run test`. Don't share a cargo `target/` between checkouts,
  and `cargo clean` after moving or renaming one: the binaries keep the old folder's path (the CLI
  looks for `public/data` there, and the layout lint's duet fails to render).
- **Gesture records are defined twice**, in `crates/chimera-wasm/src/lib.rs` and
  `src/wasm/wire.ts`. Change both and bump `LAYOUT_VERSION`.
- **The wasm loads before the UI.** A module that calls the engine at import must not be reachable
  from `src/main.tsx`'s static imports. Check: `bun tools/e2e.ts` against `bun run preview`.
- **DOM content flows in `.screen-body`, never absolutely positioned.** Check: `bun run lint:layout`.
- **On a phone, everything you touch comes before everything you only watch.** The head stays
  first; a screen with nothing to touch (a chart, the tube, the folds) is `<Screen watch>` and goes
  below the tab's controls in its phone layout. Check: `bun run lint:layout`.
- **Text is readable: 11 px or larger, in an ink (`--ink`, `--label`, `--label-quiet`, 4.5:1 or
  more on white), never in a border colour (`--border`, `--border-weak`, `--blue-mid`) or dimmed
  by opacity.** Check: `bun run lint:layout` fails text under 11 px.
- **Every string on screen goes through `t()` and has a Japanese entry**, canvas labels and the
  names the engine gives (creatures, drums, tunes) included; write it in English where it is used.
  A component calls `useLocale()` to redraw when the language changes. Check:
  `bun test tests/i18n.test.ts`.
- **A tab's layout asks for the main column's width (`@container main`), not the window's**: beside
  the sidebar the wall is narrower than the window, and a `@media` width there breaks at the wrong
  size. The shell itself (sidebar, rail, drawer) is `@media`. Check: `bun run lint:layout`.
- **Every tab fits a 1728 x 808 window without scrolling.** The top bar and the cards' padding are
  as small as they are for this. Check: `bun run lint:layout` (its `fit` view).
- **The browser tools read the interface in English** (`locale: "en-US"`), and reach a tab through
  the drawer in a narrow window, then wait for the drawer to be gone, not for a time (CI draws the
  slide slowly, and measured the sidebar lying over the page). A hidden name fails the lint: give
  the control an `aria-label` rather than visually hidden text.
- **No layout takes its width from a form control's own.** A text box is as wide as 20 characters
  measure on the system it runs on: wider on Linux and Android than on macOS, where the search
  box fitted a phone and CI's page was 39 px too wide. Give it `width: 0` and let it grow, or a
  set width. Check: `bun run lint:layout` (its view with a 60-character search box), on any system.
- **A canvas label drawn after its data stays inside the canvas.** Where the data ends near the
  edge it backs up or changes side; text also measures wider on Linux than on macOS, so a label
  that only just fits here is cut off on CI (the score's pitch: 2 px at 375 px). Check:
  `bun run lint:layout` (its 360 px view of Speak).
- **What is written over the face stays above the readouts.** A narrow screen has a row of them
  under the head (`SLOT_ROW`), and an overlay is told where it begins (`bottom`): the words at the
  mouth, sent under the chin, were written on top of it. Check: `bun run lint:layout` (Speak's
  long word on a phone).
- **Nothing copyrighted goes in git.** `public/shows/` is gitignored; never ship CSD audio or
  anything derived from it.
- **Voice tuning follows `docs/hill-climb/README.md`** and never edits its judges.

## Checks

| When you touch | Run |
|---|---|
| anything | `bun run test` and `bun run typecheck` |
| `crates/chimera/` sound | re-bless goldens (above); `cargo run --release -q -p chimera --example bench` against the previous commit |
| `crates/chimera-wasm/`, `src/wasm/`, `src/worklet/`, `src/main.tsx` | `bun run build && bun run preview`, then `bun tools/e2e.ts` |
| `src/ui/`, `src/show/`, CSS | `bun run lint:layout` |
| a string on screen, `src/ui/locales/` | `bun test tests/i18n.test.ts` |
| `src/rig/`, `src/ui/render/anatomy3d.ts`, `beams3d.ts` | `bun test tests/rig.test.ts`; look at `/rig.html` in `bun run dev` |
| `crates/chimera-plugin/`, `src/audio/`, `src/ui/store.ts`, `src/ui/singing.ts`, `src/ui/speech.ts`, `src/ui/pluginState.ts` | `bun run build`, `cargo build -p chimera-plugin --release --example ui_harness`, then `bun tools/plugin-e2e.ts` |
| the plugin's page or CSS | the harness (above), then `bun tools/layout-lint.ts --plugin --url http://127.0.0.1:8549/` |
| the plugin in a host | nothing here builds it on CI (CHIMERA's `plugin.yml` workflow isn't in this repository): test by hand (`docs/plugin.md`, "Testing in a host") |
