/**
 * The interface's language: Japanese or English. Strings are written in English where they are
 * used and looked up by that text (`t("Sing")`), so the English is the source and the fallback,
 * and `locales/ja.ts` is the one table to keep. `{name}` in a string is filled from `vars`.
 *
 * Components call `useLocale()` to redraw when the language changes; code that runs every frame
 * (canvas labels, the readouts) just calls `t()`, which reads the language as it is now.
 * The names the engine gives (creatures, drum sounds, tunes) go through `t()` too: one not in
 * the table shows as the engine wrote it.
 *
 * This module must not import the engine: it loads before the wasm does (src/main.tsx).
 */
import { create } from "zustand";
import { ja } from "./locales/ja.ts";

export type Locale = "ja" | "en";
export const LOCALES: { value: Locale; label: string; name: string }[] = [
  { value: "ja", label: "日本語", name: "日本語" },
  { value: "en", label: "EN", name: "English" },
];

const KEY = "xvocal.locale";
const TABLES: Record<Locale, Record<string, string> | null> = { ja, en: null };

const isLocale = (v: unknown): v is Locale => v === "ja" || v === "en";

/**
 * `?lang=` in the address (tests and links), then the last choice, then the browser: Japanese
 * unless the browser's first language is English. No window (bun's tests): English, the source.
 */
function initial(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (isLocale(q)) return q;
    const k = window.localStorage.getItem(KEY);
    if (isLocale(k)) return k;
  } catch {
    // storage can be blocked (private mode, a sandboxed webview): fall through to the browser's language
  }
  const first = (navigator.languages?.[0] ?? navigator.language ?? "").toLowerCase();
  return first.startsWith("en") ? "en" : "ja";
}

interface I18n {
  locale: Locale;
  setLocale: (l: Locale) => void;
}

export const useI18n = create<I18n>((set) => ({
  locale: initial(),
  setLocale: (locale) => {
    try {
      window.localStorage.setItem(KEY, locale);
    } catch {
      // not kept, then: the choice still holds for this visit
    }
    set({ locale });
  },
}));

const mark = (l: Locale) => {
  if (typeof document !== "undefined") document.documentElement.lang = l;
};
mark(useI18n.getState().locale);
useI18n.subscribe((s) => mark(s.locale));

/** the language now */
export const locale = (): Locale => useI18n.getState().locale;

/** Subscribe a component to the language: call it, then use `t()` as usual. */
export const useLocale = (): Locale => useI18n((s) => s.locale);

/**
 * `text` in the interface's language; `{name}` is replaced by `vars.name`. `sense` picks between
 * two meanings of one English word ("Play" the tab, "Play" the transport button): the table is
 * asked for `text [sense]` first.
 */
export function t(text: string, vars?: Record<string, string | number> | null, sense?: string): string {
  const table = TABLES[useI18n.getState().locale];
  const out = (sense ? table?.[`${text} [${sense}]`] : undefined) ?? table?.[text] ?? text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : out;
}

/** whether `text` has a translation in the language now (English always does: it is the source) */
export const translated = (text: string): boolean => {
  const table = TABLES[useI18n.getState().locale];
  return !table || text in table;
};
