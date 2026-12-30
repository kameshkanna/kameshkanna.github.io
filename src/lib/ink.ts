export interface Point {
  x: number;
  y: number;
}

export type Stroke = Point[];

/** Smooth one-dimensional noise in [-1, 1]. */
export function wobble(seed: number, at: number): number {
  return (
    Math.sin(at * 1.3 + seed * 12.9898) * 0.5 +
    Math.sin(at * 2.7 + seed * 78.233) * 0.3 +
    Math.sin(at * 0.61 + seed * 37.719) * 0.2
  );
}
