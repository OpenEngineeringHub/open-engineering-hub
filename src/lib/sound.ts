/**
 * Sound architecture — interface only.
 *
 * No audio is loaded or played yet. Future implementations register a driver
 * with `setSoundDriver`; every call site can already emit semantic cues.
 */

export type SoundCue =
  | "terminal.keypress"
  | "terminal.bell"
  | "command.success"
  | "command.error"
  | "mission.complete"
  | "achievement.unlocked"
  | "notification";

export type SoundDriver = {
  play: (cue: SoundCue) => void;
  preload?: (cues: SoundCue[]) => Promise<void>;
};

let driver: SoundDriver | null = null;
let enabled = false;

export function setSoundDriver(next: SoundDriver | null) {
  driver = next;
}

export function setSoundEnabled(next: boolean) {
  enabled = next;
}

export function isSoundEnabled() {
  return enabled;
}

/** No-op until a driver is registered. Safe to call anywhere, incl. SSR. */
export function playSound(cue: SoundCue) {
  if (!enabled || !driver) return;
  driver.play(cue);
}
