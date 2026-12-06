import { useEffect, useRef, type ReactNode } from "react";
import { useStore } from "../store.ts";
import { usePrimaryAction } from "../primaryAction.ts";
import { t, useLocale } from "../i18n.ts";

/**
 * The top of each tab's right column: the one bright button for what the tab is for, in the same
 * place on every tab, and the few settings that belong beside it. Its button starts the audio too
 * (there's no separate start step), and failing to start shows here, as does a device too slow
 * to run the voice in real time. Space presses it, unless the focus is in a field or on another
 * control. `primary` describes that button for the sidebar, whose big button presses it too.
 */
export function ActionBar(props: { label: string; onSpace: () => void; primary?: { label: string; playing: boolean; busy?: string | null }; children: ReactNode }) {
  useLocale();
  const err = useStore((s) => s.startError);
  const overloaded = useStore((s) => s.overloaded);
  const onSpace = useRef(props.onSpace);
  onSpace.current = props.onSpace;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      // Space belongs to whatever has the focus: typing, a button, a dial, the body pad
      const el = e.target as Element | null;
      if (el && el !== document.body && el.closest("input, textarea, select, button, a, [contenteditable], [tabindex]")) return;
      e.preventDefault();
      onSpace.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // the sidebar's button: the same press, with what this tab's button reads
  const { label, playing, busy } = props.primary ?? { label: "", playing: false, busy: null };
  const has = !!props.primary;
  useEffect(() => {
    if (!has) return;
    usePrimaryAction.setState({ action: { label, playing, busy: busy ?? null, press: () => onSpace.current() } });
  }, [has, label, playing, busy]);
  useEffect(() => () => usePrimaryAction.setState({ action: null }), []);
  return (
    <section className="screen action-bar" aria-label={props.label}>
      <div className="screen-body">
        <div className="act-row">{props.children}</div>
        {err && (
          <p className="act-error" role="alert">
            {t("Audio could not start: {err}. Press again to retry.", { err })}
          </p>
        )}
        {overloaded && (
          <p className="act-error" role="status">
            {t("This device can't keep up, so the voice breaks up or goes silent. Plugging in, or closing other tabs, may help.")}
          </p>
        )}
      </div>
    </section>
  );
}

/**
 * The bright button (it makes sound). While its sound plays it reads Stop. While the audio
 * starts, every main button waits, and the one pressed (`pressed`, default all) says so.
 */
export function PrimaryButton(props: { label: string; playing?: boolean; busy?: string | null; pressed?: boolean; icon?: "play" | "breath"; className?: string; title?: string; onClick: () => void }) {
  useLocale();
  const starting = useStore((s) => s.starting);
  const text = starting && props.pressed !== false ? t("Starting…") : props.busy ? props.busy : props.playing ? t("Stop") : props.label;
  return (
    <button type="button" className={`act-primary${props.playing ? " on" : ""}${props.className ? " " + props.className : ""}`} onClick={props.onClick} disabled={starting || !!props.busy} title={props.title}>
      <span className={`act-icon ${props.playing ? "stop" : (props.icon ?? "play")}`} aria-hidden="true" />
      {text}
    </button>
  );
}
