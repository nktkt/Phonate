import type { Mode } from "./store.ts";
import type { IconName } from "./components/Icons.tsx";

/** The tabs, in the order the sidebar lists them; `desc` is the line under the title in the top bar. */
export const MODES: { value: Mode; label: string; desc: string; icon: IconName }[] = [
  { value: "play", label: "Play", desc: "Drag the tongue, lips and jaw and hear the voice change.", icon: "play" },
  { value: "speak", label: "Speak", desc: "Type text and the voice says it, one gesture at a time.", icon: "speak" },
  { value: "sing", label: "Sing", desc: "Type lyrics and the voice sings them to a tune.", icon: "sing" },
  { value: "bestiary", label: "Bestiary", desc: "Animal voices from the same simulated airway.", icon: "bestiary" },
  { value: "beatbox", label: "Beatbox", desc: "Mouth drums on pads and a step sequencer.", icon: "beatbox" },
];

/** the tabs the plugin has, in its order (it opens on Sing; the host plays the notes) */
export const PLUGIN_MODES: Mode[] = ["sing", "play", "speak", "beatbox"];
