/**
 * The tab's main button, as the sidebar shows it too. Each tab's action bar says what its one
 * bright button does (its label, whether its sound is playing, what it is busy with) and how to
 * press it; the sidebar's big button mirrors that, so the same press is in the same place on
 * every tab.
 */
import { create } from "zustand";

export interface PrimaryAction {
  label: string;
  playing: boolean;
  busy: string | null;
  press: () => void;
}

export const usePrimaryAction = create<{ action: PrimaryAction | null }>(() => ({ action: null }));
