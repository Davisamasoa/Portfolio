/**
 * Turns a stream of wheel events into single steps. A trackpad keeps sending events after
 * the fingers lift, ever smaller; those must not count as a new gesture. Pure, so testable.
 */
const QUIET_MS = 140; // a pause this long ends a gesture
const LONG_MS = 450; // and one this long does so whatever comes next
const THRESHOLD = 12; // travel, in pixels, that counts as intent

export function createWheelGesture() {
  let last = -Infinity;
  let spent = false; // this gesture already made its step
  let sign = 0;
  let size = 0;
  let sum = 0;
  let steady = 0;

  return {
    /** Events spent elsewhere (a panel scrolling): what is left of the gesture does nothing. */
    hold(delta: number, now: number) {
      sign = Math.sign(delta);
      size = Math.abs(delta);
      last = now;
      spent = true;
      steady = 0;
    },
    /** The step this event asks for, if any. `busy`: the camera is already flying. */
    push(delta: number, now: number, busy: boolean): 1 | -1 | 0 {
      if (!delta) return 0;
      const s = Math.sign(delta) as 1 | -1;
      const abs = Math.abs(delta);
      // A stalled page leaves gaps in the inertia too: weaker than before, it is still the same one
      const gap = now - last;
      if (gap > LONG_MS || (gap > QUIET_MS && abs >= size) || s !== sign) {
        spent = busy && s === sign;
        sum = 0;
        steady = 0;
      }
      // Inertia only fades: strong events that do not are a wheel still turning
      steady = !busy && abs >= 20 && abs >= size ? steady + 1 : 0;
      if (spent && steady >= 3) {
        spent = false;
        sum = 0;
      }
      last = now;
      sign = s;
      size = abs;
      if (spent) return 0;
      sum += abs;
      if (sum < THRESHOLD) return 0;
      spent = true;
      steady = 0;
      return s;
    },
  };
}
