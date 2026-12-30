export interface Level {
  robots: number;
  /** Lone blinks by other robots between one signal and the next. */
  decoys: number;
  prompt: string;
  found: string;
}

/** Seconds between a blink and its answer. */
export const REPLY_SECONDS = 0.75;

/** Seconds of quiet after an answer or a lone blink, long enough not to look like a reply. */
export const QUIET_SECONDS = 1.7;

export const INVITATION =
  "Two of these robots are secretly signalling to each other. Can you find them?";

export const levels: readonly Level[] = [
  {
    robots: 5,
    decoys: 0,
    prompt: "Your turn. Only two robots blink in this round. Click both of them.",
    found: "That's them. One blinked and the other answered.",
  },
  {
    robots: 5,
    decoys: 1,
    prompt: "Now the others blink too, but nobody answers them. Click the two that blink one right after the other.",
    found: "Got them. The other blinks meant nothing.",
  },
  {
    robots: 6,
    decoys: 2,
    prompt: "Last round, with six robots. It's the same signal.",
    found:
      "You found all three pairs. Real AI agents won't light up when they signal, and nobody tells you what to look for. That's the problem I'm starting on at Witt Lab.",
  },
];
