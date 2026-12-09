/**
 * The experience's state machine. Every change of phase goes through `transition`, so
 * there is one place that says what may follow what. Pure, and tested.
 *
 *   space → approaching → entering → universe → exiting → space
 *
 * `approaching` covers a scripted flight (a click on a portal or the index); scrolling by
 * hand moves the camera without leaving `space`.
 */

export type ExperiencePhase = "initializing" | "space" | "approaching" | "entering" | "universe" | "exiting";

export interface ExperienceState {
  phase: ExperiencePhase;
  /** Universe on screen (entering, inside, or leaving). */
  active: string | null;
  /** Where a scripted flight is heading. */
  target: string | null;
}

export type ExperienceEvent =
  | { type: "READY"; inside?: string }
  | { type: "FLY"; id: string }
  | { type: "CANCEL" }
  | { type: "ENTER"; id: string }
  | { type: "ENTERED" }
  | { type: "EXIT" }
  | { type: "EXITED" };

export const initialState: ExperienceState = { phase: "initializing", active: null, target: null };

export function transition(s: ExperienceState, e: ExperienceEvent): ExperienceState {
  switch (e.type) {
    case "READY":
      if (s.phase !== "initializing") return s;
      return e.inside ? { phase: "universe", active: e.inside, target: null } : { ...s, phase: "space" };
    case "FLY":
      // A new destination replaces any flight in progress
      if (s.phase === "space" || s.phase === "approaching") return { ...s, phase: "approaching", target: e.id };
      return s;
    case "CANCEL":
      return s.phase === "approaching" ? { ...s, phase: "space", target: null } : s;
    case "ENTER":
      if (s.phase === "space" || s.phase === "approaching") return { phase: "entering", active: e.id, target: null };
      return s;
    case "ENTERED":
      return s.phase === "entering" ? { ...s, phase: "universe" } : s;
    case "EXIT":
      return s.phase === "universe" || s.phase === "entering" ? { ...s, phase: "exiting" } : s;
    case "EXITED":
      return s.phase === "exiting" ? { phase: "space", active: null, target: null } : s;
  }
}
