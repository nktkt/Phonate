// The interface is written in English and looked up in src/ui/locales/ja.ts by that text
// (src/ui/i18n.ts). A string with no entry shows in English in the middle of a Japanese screen and
// nothing else notices: this is the check. It reads the source for `t("…")`, and asks the engine
// and the tables for the names that reach `t()` through a variable (a creature, a drum, a tune).
import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { fileURLToPath } from "node:url";
import { initEngine } from "./harness.ts";
import { ja } from "../src/ui/locales/ja.ts";

await initEngine();
const { CREATURES, BEAT_SOUNDS, BEAT_PRESETS } = await import("../src/wasm/engine.ts");
const { TUNES } = await import("../src/song/tunes.ts");
const { MODES } = await import("../src/ui/modes.ts");
const { PRESET_LABEL, SHORT_LABEL } = await import("../src/ui/body.ts");
const { CREATURE_VISUALS } = await import("../src/ui/creatureVisuals.ts");
const { t, useI18n } = await import("../src/ui/i18n.ts");

const SRC = fileURLToPath(new URL("../src/", import.meta.url));

/** every `t("…")` written out in the source; `t("Play", null, "transport")` is `Play [transport]` */
async function written(): Promise<Map<string, string>> {
  const keys = new Map<string, string>();
  for await (const f of new Glob("**/*.{ts,tsx}").scan(SRC)) {
    if (f.startsWith("ui/locales/")) continue;
    const text = await Bun.file(SRC + f).text();
    for (const m of text.matchAll(/(?<![\w.])t\(\s*"((?:[^"\\]|\\.)*)"(\s*,\s*null\s*,\s*"(\w+)")?/g)) {
      const key = JSON.parse(`"${m[1]}"`) as string;
      keys.set(m[3] ? `${key} [${m[3]}]` : key, f);
    }
  }
  return keys;
}

const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
/** only what a Japanese reader needs put into Japanese: a name already in another script stays */
const latin = (s: string) => /[A-Za-z]/.test(s);

describe("the Japanese interface", () => {
  test("every string written in the source has a Japanese entry", async () => {
    const keys = await written();
    expect(keys.size).toBeGreaterThan(200);
    const missing = [...keys].filter(([k]) => !(k in ja)).map(([k, f]) => `${f}: ${k}`);
    expect(missing).toEqual([]);
  });

  test("every name the engine and the tables give has a Japanese entry", () => {
    const names: string[] = [
      ...MODES.flatMap((m) => [m.label, m.desc]),
      ...Object.values(PRESET_LABEL),
      ...Object.values(SHORT_LABEL),
      ...CREATURES.flatMap((c) => [c.name, c.role, c.blurb, ...c.calls.flatMap((k) => [k.name, k.hint]), ...c.params.map((p) => p.label)]),
      ...Object.values(CREATURE_VISUALS).flatMap((v) => JSON.stringify(v).match(/"label":"([^"]+)"/g)?.map((x) => x.slice(9, -1)) ?? []),
      ...BEAT_SOUNDS.flatMap((s) => [s.name, s.hint]),
      ...BEAT_PRESETS.map((p) => p.name),
      ...TUNES.map((tu) => tu.name),
    ];
    expect(names.length).toBeGreaterThan(100);
    const missing = [...new Set(names)].filter((n) => n && latin(n) && !(n in ja));
    expect(missing).toEqual([]);
  });

  test("a translation fills the same blanks as its English", () => {
    const wrong = Object.entries(ja)
      .filter(([en, jp]) => holes(en).join() !== holes(jp).join())
      .map(([en]) => en);
    expect(wrong).toEqual([]);
  });

  test("t() answers in the language set, fills the blanks, and falls back to the English", () => {
    const was = useI18n.getState().locale;
    try {
      useI18n.setState({ locale: "ja" });
      expect(t("Sing")).toBe("歌う");
      expect(t("Step {n} / {total}", { n: 3, total: 16 })).toBe("ステップ 3 / 16");
      // one English word, two meanings: the tab and the transport button
      expect(t("Play")).toBe("演奏");
      expect(t("Play", null, "transport")).toBe("再生");
      expect(t("no such string")).toBe("no such string");
      useI18n.setState({ locale: "en" });
      expect(t("Sing")).toBe("Sing");
      expect(t("Play", null, "transport")).toBe("Play");
    } finally {
      useI18n.setState({ locale: was });
    }
  });
});
