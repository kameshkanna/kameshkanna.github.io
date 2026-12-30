export interface Squeeze {
  mib: number;
  /** What was done to the model to get to this size. */
  how: string;
}

/** Cache a model can use on the laptop's Ryzen 7 8845HS when its memory sits on 2 MiB pages. */
export const USABLE_MIB = 20.7;

/** Sizes of the 42M-weight story model, measured on that laptop. */
export const squeezes: readonly Squeeze[] = [
  { mib: 159.03, how: "The full model, with 32 bits for every weight." },
  { mib: 42.27, how: "Now 8 bits for every weight instead of 32." },
  { mib: 29.43, how: "Dropped 24,752 tokens that these stories almost never use." },
  { mib: 15.59, how: "Now 4 bits for every weight, and all of it fits." },
];

/** Median tokens a second for the smallest version, measured on the same laptop in December 2026. */
export const speeds = { chip: 4286, memory: 1110 } as const;

/** Perplexity on held-out stories, before any squeezing and after all of it. */
export const perplexity = { before: 2.75, after: 2.94 } as const;

export const STORY =
  "Once there was a small robot who lived by a window. Every morning she counted the birds on the wire. One day there were five. The next day there were four. \"Where did the other one go?\" asked the robot. \"I'm down here,\" said a bird on the window sill. \"I wanted to see who was counting.\" So the robot counted her too, and that made five again.";
