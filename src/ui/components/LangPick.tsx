import type { Lang } from "../../wasm/engine.ts";
import { Chip } from "./Screen.tsx";
import { t, useLocale } from "../i18n.ts";

const LANGS: { value: Lang; label: string; name: string }[] = [
  { value: "en", label: "EN", name: "English" },
  { value: "tr", label: "TR", name: "Turkish" },
  { value: "fi", label: "FI", name: "Finnish" },
];

/** The language typed words are read in: language chips for a screen's tools. `off` lights none (IPA input). */
export function LangPick(props: { value: Lang; onChange: (l: Lang) => void; off?: boolean }) {
  useLocale();
  return (
    <div className="lang-pick" role="group" aria-label={t("Language the voice reads in")}>
      {LANGS.map((l) => (
        <Chip key={l.value} on={!props.off && props.value === l.value} onClick={() => props.onChange(l.value)} title={t(l.name)} aria-label={t(l.name)}>
          {l.label}
        </Chip>
      ))}
    </div>
  );
}
