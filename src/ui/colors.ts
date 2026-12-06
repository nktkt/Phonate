/**
 * The drawing palette, for canvases on a white card. Violet is the body and structure, orange is
 * sound, and green/red/magenta/ink are the four control slots: each screen maps its own four
 * controls onto them and draws what they move in the same colour. CSS mirrors these as custom
 * properties in styles.css.
 *
 * The names (`blue`, `white`, `amber`) are the upstream vector display's, kept so the renderers
 * read the same: `blue` is the structure colour whatever its hue, `white` the neutral fourth slot.
 * Lines are drawn by multiplying onto the surface (vector.ts), so where they cross they get darker,
 * and a "dim" line is one nearer the surface, not nearer black.
 */

/** what every canvas is cleared to: the card it sits on */
export const SURFACE = "#ffffff";
/** the darkest ink: the neutral slot, and what a hot line's core is mixed towards */
export const INK = "#1b1340";

export const V = {
  blue: "#6d4aff",
  blueMid: "#8f7bf5",
  blueDim: "#b3a5f2",
  frame: "#ddd7f3",
  green: "#0c7f62",
  red: "#dc3251",
  pink: "#c9288f",
  white: INK,
  amber: "#d2500c",
};
/** the four control slots, in order */
export const SLOTS = [V.green, V.red, V.pink, V.white] as const;
/**
 * Canvas text, kept separate from the line palette (mirrors --text / --text-weak / --text-hint in
 * styles.css). Line colours (blueDim, blueMid, frame) are never used for text: label() maps them
 * to TEXT.label.
 */
export const TEXT = {
  primary: "#0c0c14",
  secondary: "#3b3747",
  label: "#5c5958",
  quiet: "#75726f",
} as const;

/** mix two #rrggbb colours */
export function mix(hex: string, to: string, u: number): string {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u);
  return "#" + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("");
}
/** the inked core of a strong line in this colour */
export const core = (hex: string): string => mix(hex, INK, 0.45);

const HEAT: [number, string][] = [[0, "#fbefe3"], [0.35, "#f7b267"], [0.6, "#ee7a1b"], [0.82, "#c9400a"], [1, "#7a1f06"]];
/** sound level 0..1 → barely there → orange → deep rust */
export function heat(level: number): string {
  const v = Math.max(0, Math.min(1, level));
  for (let i = 1; i < HEAT.length; i++) if (v <= HEAT[i][0]) return mix(HEAT[i - 1][1], HEAT[i][1], (v - HEAT[i - 1][0]) / (HEAT[i][0] - HEAT[i - 1][0]));
  return HEAT[HEAT.length - 1][1];
}

/** Map acoustic pressure RMS (dyn/cm²) to 0..1 on a log scale. */
export const pressureLevel = (rms: number): number => {
  if (!(rms > 0)) return 0;
  const lo = Math.log10(40), hi = Math.log10(4000);
  return Math.max(0, Math.min(1, (Math.log10(rms) - lo) / (hi - lo)));
};
