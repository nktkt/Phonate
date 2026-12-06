import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useStore, type Mode } from "../store.ts";
import { useSing, TUNES } from "../singing.ts";
import { BEAT_PRESETS, CREATURES } from "../../wasm/engine.ts";
import { PRESETS, SHORT_LABEL } from "../body.ts";
import type { BodyName } from "../../worklet/protocol.ts";
import { t, useLocale } from "../i18n.ts";
import { Icon, type IconName } from "./Icons.tsx";
import { MODES } from "../modes.ts";

interface Command {
  id: string;
  /** what kind of thing it is, shown beside it */
  group: string;
  label: string;
  /** the English it is also found by, whatever the interface's language */
  en: string;
  icon: IconName;
  run: () => void;
}

const VIEWS: { key: "threeD" | "pressure" | "particles" | "calipers" | "grid"; label: string }[] = [
  { key: "threeD", label: "3D" },
  { key: "pressure", label: "Sound pressure" },
  { key: "particles", label: "Airflow" },
  { key: "calipers", label: "Measurements" },
  { key: "grid", label: "Grid" },
];

/** Everything the search finds: the tabs, and the named things inside them (a tune, a beat, a creature). */
function commands(): Command[] {
  const st = useStore.getState();
  const go = (m: Mode) => st.setMode(m);
  return [
    ...MODES.map((m) => ({ id: `mode:${m.value}`, group: t("Mode"), label: t(m.label), en: m.label, icon: m.icon, run: () => go(m.value) })),
    ...TUNES.map((tu) => ({
      id: `tune:${tu.id}`,
      group: t("Tune"),
      label: t(tu.name),
      en: tu.name,
      icon: "sing" as const,
      run: () => {
        go("sing");
        useSing.getState().setTune(tu.id);
      },
    })),
    ...BEAT_PRESETS.map((p) => ({
      id: `beat:${p.name}`,
      group: t("Pattern"),
      label: t(p.name),
      en: p.name,
      icon: "beatbox" as const,
      run: () => {
        go("beatbox");
        useStore.getState().loadBeatPreset(p.name);
      },
    })),
    ...CREATURES.map((c) => ({
      id: `creature:${c.id}`,
      group: t("Creatures"),
      label: t(c.name),
      en: `${c.name} ${c.latin}`,
      icon: "bestiary" as const,
      run: () => {
        go("bestiary");
        useStore.getState().setCreature(c.id);
      },
    })),
    ...(Object.keys(PRESETS) as BodyName[]).map((b) => ({ id: `body:${b}`, group: t("Voice type"), label: t(SHORT_LABEL[b]), en: SHORT_LABEL[b], icon: "voice" as const, run: () => useStore.getState().setBody(PRESETS[b]) })),
    ...VIEWS.map((v) => ({
      id: `view:${v.key}`,
      group: t("View"),
      label: t(v.label),
      en: v.label,
      icon: "view" as const,
      run: () => {
        const s = useStore.getState();
        s.setView({ [v.key]: !s.view[v.key] });
      },
    })),
  ];
}

/**
 * The search field in the top bar: finds a tab, a tune, a beat pattern, a creature, a voice type
 * or a view option by name (in the interface's language or in English) and goes there.
 * "/" focuses it; the arrows move through the results, Enter takes one, Escape closes.
 */
export function SearchBar() {
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  // rebuilt when it opens: what it lists (and their names) can change between visits
  const all = useMemo(() => (open ? commands() : []), [open, locale]);
  const q = query.trim().toLowerCase();
  const found = q ? all.filter((c) => `${c.label} ${c.en} ${c.group}`.toLowerCase().includes(q)) : all;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const take = (c: Command | undefined) => {
    if (!c) return;
    c.run();
    setQuery("");
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div className={`search${open ? " open" : ""}`} role="search">
      <Icon name="search" size={18} className="search-icon" />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label={t("Search")}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && found[at] ? `${listId}-${at}` : undefined}
        placeholder={t("Search tabs, tunes, beats and creatures")}
        value={query}
        autoComplete="off"
        spellCheck={false}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setAt(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          // typing here plays no keys and presses no pads
          e.stopPropagation();
          // Enter while the input method is still composing (Japanese) picks its candidate, not a result
          if (e.nativeEvent.isComposing) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            if (found.length) setAt((i) => (i + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            take(found[at]);
          } else if (e.key === "Escape") {
            setQuery("");
            setOpen(false);
            input.current?.blur();
          }
        }}
      />
      <kbd className="search-key" aria-hidden="true">
        /
      </kbd>
      {open && (
        <ul id={listId} className="search-results" role="listbox" aria-label={t("Search results")}>
          {found.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === at}
              className={`search-item${i === at ? " on" : ""}`}
              // before the input's blur closes the list
              onPointerDown={(e) => {
                e.preventDefault();
                take(c);
              }}
              onPointerEnter={() => setAt(i)}
            >
              <Icon name={c.icon} size={18} />
              <span className="search-label">{c.label}</span>
              <span className="search-group">{c.group}</span>
            </li>
          ))}
          {!found.length && <li className="search-empty">{t("Nothing found")}</li>}
        </ul>
      )}
    </div>
  );
}
