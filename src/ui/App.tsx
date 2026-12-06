import { lazy, Suspense, useEffect, useState } from "react";
import { useStore } from "./store.ts";
import { engine } from "../audio/AudioEngine.ts";
import { inPlugin } from "../audio/pluginBridge.ts";
import { AnatomyView } from "./components/AnatomyView.tsx";
import { TubeView } from "./components/TubeView.tsx";
import { Stroboscope } from "./components/Stroboscope.tsx";
import { SpectrumView } from "./components/SpectrumView.tsx";
import { VowelMap } from "./components/VowelMap.tsx";
import { VoiceControls } from "./components/VoiceControls.tsx";
import { Keys, MidiButton } from "./components/Keys.tsx";
import { ActionBar, PrimaryButton } from "./components/ActionBar.tsx";
import { Segmented, Toggle } from "./components/Controls.tsx";
import { Chip, Screen } from "./components/Screen.tsx";
import { SpeakRight, speechInfo, speechSlots, speechWords } from "./components/SpeakPanel.tsx";
import { BestiaryRight } from "./components/BestiaryPanel.tsx";
import { CreatureView } from "./components/CreatureView.tsx";
import { BeatboxRight, BeatOverlay, beatInfo, beatSlots } from "./components/BeatboxPanel.tsx";
import { SingRight, singInfo, singWords } from "./components/SingPanel.tsx";
import type { Mode } from "./store.ts";
import type { BodyName } from "../worklet/protocol.ts";
import { BodyPad } from "./components/BodyPad.tsx";
import { ResizeGrip } from "./components/ResizeGrip.tsx";
import { bodyLabel, presetOf, PRESET_LABEL, PRESETS } from "./body.ts";
import { Icon, Logo } from "./components/Icons.tsx";
import { SearchBar } from "./components/SearchBar.tsx";
import { usePrimaryAction } from "./primaryAction.ts";
import { MODES, PLUGIN_MODES } from "./modes.ts";
import { LOCALES, t, useI18n, useLocale } from "./i18n.ts";

/** where the source lives (the sidebar's link); empty hides the link */
const REPO_URL: string = "https://github.com/nktkt/Phonate";

// three.js only loads when the 3D view is first shown
const AnatomyView3D = lazy(() => import("./components/AnatomyView3D.tsx").then((m) => ({ default: m.AnatomyView3D })));
// the duet page (`?show=<id>`): two 3D heads replaying a pre-rendered song
const DuetPage = lazy(() => import("./components/DuetPage.tsx").then((m) => ({ default: m.DuetPage })));

/** the show to play, from `?show=<id>` (a plain folder name under public/shows) */
function showId(): string | null {
  const id = new URLSearchParams(window.location.search).get("show");
  return id && /^[\w-]+$/.test(id) ? id : null;
}

/** The simulation's share of the audio thread's time, polled; and in the plugin, why it stopped. */
function useEngineLoad(): { load: number; stopped: string | null } {
  const [load, setLoad] = useState(0);
  const [stopped, setStopped] = useState<string | null>(null);
  useEffect(() => {
    const id = setInterval(() => {
      setLoad(engine.load);
      if (inPlugin) setStopped(engine.error);
    }, 500);
    return () => clearInterval(id);
  }, []);
  return { load, stopped };
}

const loadTitle = (light: boolean) =>
  t("Share of the audio thread's time budget used by the simulation") + (light ? t(". This device couldn't keep up at 48 kHz, so the voice runs at 32 kHz: lighter, a little duller. Reload to try 48 kHz again.") : "");

function Volume() {
  const volume = useStore((s) => s.volume);
  const setVolume = useStore((s) => s.setVolume);
  return (
    <label className="volume" title={t("Volume")}>
      <Icon name="volume" size={18} />
      <input type="range" aria-label={t("Volume")} min={0} max={1} step={0.01} value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ "--pos": `${volume * 100}%` } as React.CSSProperties} />
    </label>
  );
}

/** The interface's language (not the language the voice reads: that is chosen beside the words). */
function LocaleSwitch() {
  const locale = useLocale();
  const setLocale = useI18n((s) => s.setLocale);
  return (
    <div className="locale-switch" role="group" aria-label={t("Interface language")}>
      {LOCALES.map((l) => (
        <button key={l.value} type="button" className={l.value === locale ? "on" : ""} aria-pressed={l.value === locale} lang={l.value} title={l.name} onClick={() => setLocale(l.value)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The sidebar's big button: the tab's own main button again (Sing, Speak, Breathe, Play beat),
 * always in the same place. Its name says so, to tell it from the one in the tab.
 */
function SidebarAction() {
  const action = usePrimaryAction((s) => s.action);
  const starting = useStore((s) => s.starting);
  if (!action) return <div className="sb-compose-slot" />;
  const text = starting ? t("Starting…") : (action.busy ?? (action.playing ? t("Stop") : action.label));
  return (
    <button type="button" className={`sb-compose${action.playing ? " on" : ""}`} disabled={starting || !!action.busy} onClick={action.press} aria-label={t("Main action: {label}", { label: text })} title={t("Space presses it too")}>
      <span className={`act-icon ${action.playing ? "stop" : "play"}`} aria-hidden="true" />
      <span className="sb-label">{text}</span>
    </button>
  );
}

const BODY_DOT: Record<BodyName, string> = { male: "var(--primary-soft)", female: "var(--pink)", child: "var(--green)" };

function Sidebar(props: { onNavigate: () => void }) {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const body = useStore((s) => s.body);
  const setBody = useStore((s) => s.setBody);
  const started = useStore((s) => s.started);
  const light = useStore((s) => s.lightAudio);
  const { load } = useEngineLoad();
  const preset = presetOf(body);
  const pct = Math.round(load * 100);
  return (
    <aside className="sidebar" aria-label={t("Navigation")}>
      <div className="sb-brand">
        <Logo />
        <span className="wordmark">Phonate</span>
      </div>
      <SidebarAction />
      <div className="sb-scroll">
        {/* the tabs: one is on at a time, as the radios the top bar's row of them was */}
        <div className="sb-nav" role="radiogroup" aria-label={t("Mode")}>
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={mode === m.value}
              aria-label={t(m.label)}
              className={`sb-item${mode === m.value ? " on" : ""}`}
              title={t(m.desc)}
              onClick={() => {
                setMode(m.value);
                props.onNavigate();
              }}
            >
              <Icon name={m.icon} />
              <span className="sb-label">{t(m.label)}</span>
            </button>
          ))}
        </div>
        {/* the creatures have their own bodies */}
        <div className="sb-section" aria-disabled={mode === "bestiary" || undefined}>
          <h2 className="sb-heading">{t("Voice type")}</h2>
          {(Object.keys(PRESETS) as BodyName[]).map((b) => (
            <button key={b} type="button" className={`sb-item sb-tag${preset === b ? " on" : ""}`} aria-pressed={preset === b} aria-label={t(PRESET_LABEL[b])} disabled={mode === "bestiary"} title={t(PRESET_LABEL[b])} onClick={() => setBody(PRESETS[b])}>
              <span className="sb-dot" style={{ background: BODY_DOT[b] }} aria-hidden="true" />
              <span className="sb-label">{t(PRESET_LABEL[b])}</span>
            </button>
          ))}
          {!preset && mode !== "bestiary" && <p className="sb-note">{bodyLabel(body)}</p>}
        </div>
      </div>
      <div className="sb-foot">
        <div className="sb-meter" title={loadTitle(light)}>
          <div className="sb-meter-row">
            <Icon name="gauge" size={16} />
            {/* `load` once the audio runs: the e2e and the layout lint wait for it and read the engine's load from it */}
            {started ? (
              // in pieces: the narrow sidebar has no room for the words, and still has to say the number and "32 kHz"
              <span className="load">
                <span className="sb-label">{t("Engine load")} </span>
                {pct} %
                {light && (
                  <span className="load-rate">
                    <span className="sb-label"> · </span>32 kHz
                  </span>
                )}
              </span>
            ) : (
              <span className="load-off">{t("Audio is off")}</span>
            )}
          </div>
          <div className="sb-bar" role="presentation">
            <span style={{ width: `${started ? Math.min(100, pct) : 0}%` }} className={pct > 80 ? "hot" : ""} />
          </div>
        </div>
        {REPO_URL && (
          <a className="sb-link" href={REPO_URL} target="_blank" rel="noreferrer" aria-label={t("Source code")} title={t("Source code")}>
            <Icon name="github" size={16} />
            <span className="sb-label">{t("Source code")}</span>
          </a>
        )}
      </div>
    </aside>
  );
}

/** The bar over the content: where you are, the search, and the settings that belong to no one tab. */
function TopBar(props: { onMenu: () => void }) {
  const mode = useStore((s) => s.mode);
  const m = MODES.find((x) => x.value === mode)!;
  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={props.onMenu} aria-label={t("Open the menu")}>
        <Icon name="menu" />
      </button>
      <div className="tb-title">
        <h1>{t(m.label)}</h1>
        <p className="tb-desc">{t(m.desc)}</p>
      </div>
      <SearchBar />
      <div className="topbar-right">
        <Volume />
        <LocaleSwitch />
      </div>
    </header>
  );
}

/** The plugin's window has no room for a sidebar: its tabs are a row in the top bar. */
function PluginTopBar() {
  const started = useStore((s) => s.started);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const light = useStore((s) => s.lightAudio);
  const { load, stopped } = useEngineLoad();
  return (
    <header className="topbar">
      <div className="brand">
        <Logo size={22} />
        <span className="wordmark">Phonate</span>
      </div>
      <Segmented<Mode> label={t("Mode")} value={mode} onChange={setMode} options={PLUGIN_MODES.map((v) => ({ value: v, label: t(MODES.find((m) => m.value === v)!.label) }))} />
      <div className="topbar-right">
        <Volume />
        {stopped ? (
          <span className="load error">{stopped}</span>
        ) : started ? (
          <span className="load" title={loadTitle(light)}>
            {t("Engine load")} {Math.round(load * 100)} %{light && " · 32 kHz"}
          </span>
        ) : null}
        <LocaleSwitch />
      </div>
    </header>
  );
}

function ViewToggles() {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const bestiary = useStore((s) => s.mode === "bestiary");
  return (
    <div className="view-toggles">
      {!bestiary && <Toggle label={t("3D")} checked={view.threeD} onChange={(v) => setView({ threeD: v })} />}
      <Toggle label={t("Sound pressure")} checked={view.pressure} onChange={(v) => setView({ pressure: v })} />
      {!bestiary && <Toggle label={t("Airflow")} checked={view.particles} onChange={(v) => setView({ particles: v })} />}
      <Toggle label={bestiary ? t("Labels") : t("Measurements")} checked={view.calipers} onChange={(v) => setView({ calipers: v })} />
      {!bestiary && <Toggle label={t("Grid")} checked={view.grid} onChange={(v) => setView({ grid: v })} />}
    </div>
  );
}

/** The body, in the head's header: three presets and the triangle between them. */
function BodyControl() {
  const body = useStore((s) => s.body);
  const setBody = useStore((s) => s.setBody);
  return (
    <div className="body-control">
      <Segmented<BodyName>
        label={t("Body")}
        value={presetOf(body)}
        onChange={(b) => setBody(PRESETS[b])}
        options={[
          { value: "male", label: t("Male") },
          { value: "female", label: t("Female") },
          { value: "child", label: t("Child") },
        ]}
      />
      <BodyPad />
    </div>
  );
}

/** The tall left screen: the face (or the creature) with its overlays. No title: it shows itself. */
function LeftScreen() {
  const mode = useStore((s) => s.mode);
  const threeD = useStore((s) => s.view.threeD);
  const bestiary = mode === "bestiary";
  const Face = threeD ? AnatomyView3D : AnatomyView;
  return (
    <Screen className="left" focus lead={bestiary ? undefined : <BodyControl />} label={bestiary ? t("Live creature airway") : t("Live vocal tract")} tools={<ViewToggles />}>
      <Suspense fallback={null}>
        {bestiary ? <CreatureView /> : mode === "speak" ? <Face slots={speechSlots} info={speechInfo} overlay={speechWords} /> : mode === "sing" ? <Face info={singInfo} overlay={singWords} /> : mode === "beatbox" ? <Face slots={beatSlots} info={beatInfo} showFormants={false} /> : <Face />}
      </Suspense>
      {mode === "beatbox" && <BeatOverlay />}
    </Screen>
  );
}

/** Play's main button: breathe (the voice sounds while it's on), and Whisper beside it. */
function PlayActions() {
  const hold = useStore((s) => s.hold);
  const toggleBreath = useStore((s) => s.toggleBreath);
  const voiced = useStore((s) => s.source.voiced);
  const setSource = useStore((s) => s.setSource);
  return (
    <ActionBar label={t("Voice")} onSpace={() => void toggleBreath()} primary={{ label: t("Breathe"), playing: hold }}>
      <PrimaryButton label={t("Breathe")} icon="breath" playing={hold} onClick={() => void toggleBreath()} />
      <Chip on={!voiced} onClick={() => setSource({ voiced: !voiced })}>
        {t("Whisper")}
      </Chip>
    </ActionBar>
  );
}

function PlayRight() {
  const f0 = useStore((s) => s.source.f0);
  return (
    <div className="right right-play">
      <PlayActions />
      <Screen watch className="s-tube" title={t("Tube")} sub={t("Glottis to lips")}>
        <TubeView />
      </Screen>
      <Screen watch className="s-folds" title={t("Vocal folds")} sub={t("Slowed 100×")}>
        <Stroboscope />
      </Screen>
      <Screen watch className="s-spec" title={t("Spectrum")}>
        <SpectrumView />
      </Screen>
      <Screen className="s-vowels" title={t("Vowels")} sub="F1 / F2">
        <VowelMap />
      </Screen>
      <Screen className="s-voice" title={t("Voice")}>
        <VoiceControls />
      </Screen>
      <Screen className="s-keys" title={t("Keys")} sub={`${Math.round(f0)} Hz`} tools={<MidiButton />}>
        <Keys />
      </Screen>
    </div>
  );
}

export function App() {
  const show = showId();
  if (show)
    return (
      <Suspense fallback={null}>
        <DuetPage id={show} />
      </Suspense>
    );
  return <Wall />;
}

function Wall() {
  const mode = useStore((s) => s.mode);
  // the language: every string under here is read again when it changes
  useLocale();
  const [drawer, setDrawer] = useState(false);
  // the drawer (a narrow window's sidebar) closes on Escape
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);
  const wall = (
    <main className={`wall wall-${mode}`}>
      <LeftScreen />
      {mode === "play" ? <PlayRight /> : mode === "speak" ? <SpeakRight /> : mode === "sing" ? <SingRight /> : mode === "beatbox" ? <BeatboxRight /> : <BestiaryRight />}
    </main>
  );
  if (inPlugin)
    return (
      <div className={`app text-colors mode-${mode} in-plugin`}>
        <PluginTopBar />
        {wall}
        <ResizeGrip />
      </div>
    );
  return (
    <div className={`app shell text-colors mode-${mode}${drawer ? " drawer-open" : ""}`}>
      <Sidebar onNavigate={() => setDrawer(false)} />
      <div className="scrim" data-layout="overlay" onClick={() => setDrawer(false)} aria-hidden="true" />
      <div className="main">
        <TopBar onMenu={() => setDrawer(true)} />
        {wall}
      </div>
    </div>
  );
}
