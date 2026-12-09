"use client";

/**
 * Global experience state: the machine's state, behind a tiny external store. React reads
 * it with `useExperience`; the render loop reads `getState()` directly. Per-frame values
 * (camera, scroll) never go through here: they live in `frame`, a mutable object.
 */
import { useSyncExternalStore } from "react";
import { initialState, transition, type ExperienceEvent, type ExperienceState } from "./machine";

let state: ExperienceState = initialState;
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function dispatch(e: ExperienceEvent) {
  const next = transition(state, e);
  if (next === state) return false;
  state = next;
  listeners.forEach((l) => l());
  return true;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useExperience() {
  return useSyncExternalStore(subscribe, getState, () => initialState);
}

/** High-frequency values shared between the scroll, the camera and the HTML overlays. */
export const frame = {
  /** Journey progress the camera is easing towards, in segments. */
  goal: 0,
  /** Journey progress the camera is at. */
  t: 0,
  /** Pointer, -1..1. */
  px: 0,
  py: 0,
  /** 0..1 while a universe is collapsing back into its portal. */
  exit: 0,
  /** 0..1 progress of the dive into portal `diveIndex` (entering a universe). */
  dive: 0,
  diveIndex: -1,
  /** Portal under the pointer, or -1. */
  hover: -1,
  /** Portals lit from outside the space (a technology hovered in About), by index. */
  lit: [] as number[],
  /** Technology lit in the constellation (index into its items), or -1. */
  litTech: -1,
};
