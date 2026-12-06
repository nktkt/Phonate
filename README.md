# Xvocal

**English** | [日本語](README.ja.md)

A physical-modeling voice synthesizer in the browser. Every sound comes from a simulated airway
(lungs, vocal folds or syrinx, a branched vocal tract, lips, nose), not from samples.

Xvocal starts from [CHIMERA](https://github.com/jamesondh/chimera-vocal-synth) (by Jameson Hodge,
MIT licensed), with the interface redesigned and shown in Japanese or English. The voice engine
(Rust, compiled to WebAssembly for an AudioWorklet in the browser) is CHIMERA's, unchanged.

## What's different from CHIMERA

- **The interface**: a light dashboard in place of the vector display on black. A sidebar holds
  the modes, the voice type, the engine's load and each mode's main action; a top bar holds the
  search, the volume and the interface language; the screens are white cards. The drawings (the
  cutaway of the head, the spectrum and the rest) are redrawn on white.
- **Japanese and English**: every string on screen switches between the two. The first visit
  follows the browser (English if its first language is English, Japanese otherwise), and
  `?lang=en` or `?lang=ja` picks one.
- **Search**: press `/` to reach the search box and find a mode, a tune, a beat, a creature, a
  voice type or a display by name, in either language.
- **Not included**: CHIMERA's plugin download page, its installer and its release workflow. The
  plugin's source (CLAP, VST3 and AU) is still in `crates/chimera-plugin/`, but it has not been
  built or tested with the new interface.

Imported from CHIMERA at commit `bd269c5`.

## What it does

- **Play**: drag the tongue, lips and jaw in a live cutaway of the head; vowel pad, encoders,
  computer keyboard and Web MIDI.
- **Speak**: English, Turkish or Finnish text, or IPA, turned into gestures and prosody, with the
  gestural score and a consonant chart on screen.
- **Sing**: type words and they are sung to the tune you pick; the keys sing them a syllable at a
  time. Lyrics can be English, Turkish, Finnish, Korean (Hangul), Japanese (kana, one mora per
  note) or Russian. **Record video** makes a 9:16 clip.
- **Beatbox**: pads and a step sequencer, every drum an articulatory gesture.
- **Bestiary**: songbird (two-voice syrinx), seal, alligator and elephant.
- **Duet** (`?show=<id>`): two 3D heads replay a pre-rendered song.

Male, female and child bodies blend continuously. Everything on screen animates from live engine
state: pressure in the airway, airflow, the vocal folds, spectra and formants.

### Japanese

- The interface can be in Japanese, but **Speak has no Japanese speech** (English, Turkish,
  Finnish and IPA only).
- **Write Japanese lyrics in hiragana or katakana.** Kanji are read as Chinese.
- In Japanese, Sing starts on さくら さくら, whose lyrics are kana.
- The translations are in one table: [src/ui/locales/ja.ts](src/ui/locales/ja.ts).

## Run it

Needs Rust with the `wasm32-unknown-unknown` target, and Bun.

```sh
bun install
bun run dev        # builds the wasm, then Vite on 127.0.0.1:5317
```

The AudioWorklet needs a secure context, so open it on localhost or over HTTPS.

On macOS, if `cc` fails with "You have not agreed to the Xcode license agreements", accept it with
`sudo xcodebuild -license`, or point the build at the Command Line Tools:

```sh
DEVELOPER_DIR=/Library/Developer/CommandLineTools bun run dev
```

### Checks

```sh
bun run test         # wasm build, cargo test --workspace, bun test tests
bun run typecheck
bun run lint:layout  # the layout at each screen size (headless Chromium)
bun run build && bun run preview   # then, in another terminal: bun tools/e2e.ts
```

The two browser tools use Playwright's Chromium (`bunx playwright-core install chromium`); set
`PW_CHANNEL=chrome` to run an installed Chrome instead. Both read the interface in English.

Offline renders and measurement (CHIMERA's CLI, as it was):

```sh
cargo run --release -p chimera-cli -- render speech|text|song|notes|beatbox|creature|vowels …
cargo run --release -p chimera-cli -- diagnose
bun tools/spectrogram.ts in.wav out.png
```

## Vision & scope

What gets added is decided against this list ([AGENTS.md](AGENTS.md),
[CONTRIBUTING.md](CONTRIBUTING.md)). It is CHIMERA's, with the items on the interface and its
language changed.

1. **One instrument**: a physically modeled voice (lungs, vocal folds, throat, mouth). No
   samples, no neural audio.
2. **The web app is the primary surface**: anyone should be able to make songs in it without an
   LLM's help. The plugin is secondary.
3. **As realistic as we can make it**: the main push is to see how close the simulation gets to
   a real voice.
4. **Languages enter through one shared front-end design**, not one-off hacks. Each needs a
   native speaker's check and must leave English unchanged
   ([docs/language-front-ends.md](docs/language-front-ends.md)).
5. **The interface is a light dashboard**: a sidebar, a top bar, cards. The look within it can
   still evolve.
6. **The interface is in Japanese and English**: every string on screen goes through the
   translation table.
7. **Nothing copyrighted in git**; MIT; a deterministic, real-time-safe engine.
8. **The 3D head can be worn by a body** ([docs/rig.md](docs/rig.md)): a small library, not
   animation software.
9. **Not now**: a DAW or sequencer, multi-voice dialogue.

## Docs

`docs/` comes from CHIMERA.

- [docs/architecture.md](docs/architecture.md): the acoustic model (FDTD airway, sources,
  anatomy, gestures), and its [references and credits](docs/architecture.md#references-and-credits).
- [docs/rust-engine.md](docs/rust-engine.md): the engine's real-time and determinism contract,
  and the browser boundary.
- [docs/language-front-ends.md](docs/language-front-ends.md): how a language plugs in.
  [Russian](docs/russian.md), [Turkish](docs/turkish.md), [Finnish](docs/finnish.md).
- [docs/csd-comparison.md](docs/csd-comparison.md) and
  [docs/speech-comparison.md](docs/speech-comparison.md): scoring the voice against real singing
  and speech. [docs/hill-climb/](docs/hill-climb/): the rules and log for tuning the voice.
- [docs/rig.md](docs/rig.md): the body the 3D head can be worn on.
  [docs/plugin.md](docs/plugin.md): the plugin.
- [docs/ui-redesign.md](docs/ui-redesign.md) and [docs/mockups/](docs/mockups/): CHIMERA's
  vector display. Xvocal's interface is a different one; these are kept as history.

Contributing: see [CONTRIBUTING.md](CONTRIBUTING.md). Agents: see [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE). The original copyright notice (Copyright (c) 2026 Jameson Hodge) is kept.

Bundled third-party files keep their own licenses: the CMU Pronouncing Dictionary
([public/data/CMUDICT-LICENSE.txt](public/data/CMUDICT-LICENSE.txt)), the Mandarin reading
dictionary ([public/data/MANDARIN-PINYIN-LICENSE.txt](public/data/MANDARIN-PINYIN-LICENSE.txt)),
the fonts (Archivo and AV Hershey in [public/fonts/](public/fonts/), and Inter from npm's
`@fontsource-variable/inter`: the SIL Open Font License or as each package states) and the body
rig's mesh (CC0, MakeHuman and MPFB2: [docs/rig.md](docs/rig.md#provenance)).
