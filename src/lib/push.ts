import { residualNorms } from "@/data/residual-norms";
import { Spring } from "@/lib/motion";
import { INK, tintOf } from "@/lib/robot";
import { PIXEL, block, type Painter, type Scene } from "@/lib/scene";

/** Layers standing in the picture; a block's area follows its layer's norm, down to `SMALLEST`. */
const LAYERS = [1, 8, 20, 32] as const;
const LOOKS = [0, 1, 2, 4] as const;
/** Width of the largest block as a share of the picture. */
const WIDEST = 0.26;
/** Fewest squares across a block that still leave room for a face. */
const SMALLEST = 6;
/** Seconds for one kind of push, from the arrows appearing to everyone back upright. */
const ACT = 4.8;
const IMPACT = 1.2;
const RELEASE = 3.5;
const RETURN = 4.05;
/** Lean of every block under a push of its own size. */
const EVEN_LEAN = 0.3;
/** Lean beyond which a block loses its footing and flies off. */
const FOOTING = 1.2;

export type Mood = "open" | "shut" | "wide";

/** Mean residual-stream norm at a layer, counting from 1. */
function normAt(layer: number): number {
  const norm = residualNorms[layer - 1];
  if (norm === undefined) {
    throw new RangeError(`No norm for layer ${layer}`);
  }
  return norm;
}

/**
 * How far each layer leans when all of them get the same push.
 *
 * @returns One lean per layer in the picture: the push divided by that layer's norm.
 */
export function leansUnderOnePush(): number[] {
  const push = normAt(LAYERS[1]) * 0.5;
  return LAYERS.map((layer) => push / normAt(layer));
}

/** Draw a layer as a block with a face, sheared sideways by its lean. */
function drawLayer(scene: Scene, left: number, floor: number, cells: number, lean: number, look: number, mood: Mood): void {
  const { light, shell, shade } = tintOf(look);
  const legs = cells > 7 ? 2 : 1;
  const at = (row: number): number => left + Math.round(lean * row) * PIXEL;
  const cut = cells > 7 ? 1 : 0;
  for (let row = 0; row < cells; row += 1) {
    const inset = row === 0 || row === cells - 1 ? cut : 0;
    const x = at(row + legs) + inset * PIXEL;
    const y = floor - (row + legs + 1) * PIXEL;
    const wide = (cells - inset * 2) * PIXEL;
    block(scene, x, y, wide, PIXEL, row === 0 ? shade : row === cells - 1 ? light : shell);
    if (cells > 5 && row > 0 && row < cells - 1) {
      block(scene, x, y, PIXEL, PIXEL, light);
      block(scene, x + wide - PIXEL, y, PIXEL, PIXEL, shade);
    }
  }
  const thick = Math.max(1, Math.round(cells * 0.17)) * PIXEL;
  [0.2, 0.8].forEach((share) =>
    block(scene, left + cells * PIXEL * share - thick / 2, floor - legs * PIXEL, thick, legs * PIXEL, shade),
  );
  const eye = Math.max(1, Math.round(cells * 0.12));
  const tall = mood === "shut" ? 1 : Math.max(1, Math.round(eye * (mood === "wide" ? 2 : 1.5)));
  const row = Math.round(cells * 0.5) + legs;
  [0.27, 0.73].forEach((share) => {
    const x = at(row) + Math.round((cells - eye) * share) * PIXEL;
    block(scene, x, floor - (row + tall) * PIXEL, eye * PIXEL, tall * PIXEL, INK);
    if (eye > 1 && mood !== "shut") {
      block(scene, x, floor - (row + tall) * PIXEL, PIXEL, PIXEL, scene.paper);
    }
  });
}

/** Draw an arrow pointing right whose head is `half` squares to each side of its middle. */
function drawArrow(scene: Scene, tip: number, middle: number, length: number, half: number): void {
  const head = Math.min(length, half + 1);
  for (let back = 0; back < length; back += 1) {
    const reach = back < head ? Math.round((back / Math.max(1, head - 1)) * half) : Math.floor(half * 0.45);
    block(scene, tip - (back + 1) * PIXEL, middle - reach * PIXEL, PIXEL, (reach * 2 + 1) * PIXEL, scene.accent);
  }
}

/** Four layers get the same push, then a push sized to each of them. */
export function push(): Painter {
  const one = leansUnderOnePush();
  const springs = LAYERS.map(() => new Spring(0, 110, 9));
  return (scene) => {
    const { width, height, time, seconds, write } = scene;
    const sized = Math.floor(time / ACT) % 2 === 1;
    const at = time % ACT;
    const columns = Math.floor(width / PIXEL);
    const largest = Math.min(columns * WIDEST, (height / PIXEL) * 0.5);
    const cells = LAYERS.map((layer) =>
      Math.max(SMALLEST, Math.round(largest * Math.sqrt(normAt(layer) / normAt(LAYERS[LAYERS.length - 1] as number)))),
    );
    const gap = Math.floor((columns - Math.ceil(largest * EVEN_LEAN) - cells.reduce((sum, size) => sum + size, 0)) / LAYERS.length);
    const floor = Math.round((height - 44) / PIXEL) * PIXEL;
    const pushing = at >= IMPACT && at < RELEASE;
    block(scene, 0, floor, width, PIXEL, scene.soft);
    let left = 0;
    LAYERS.forEach((layer, index) => {
      const size = cells[index] as number;
      const spring = springs[index] as Spring;
      left += gap * PIXEL;
      const lean = sized ? EVEN_LEAN : (one[index] as number);
      const flies = lean > FOOTING;
      spring.target = pushing && !flies ? lean : 0;
      const leaning = spring.step(seconds);
      const half = sized ? Math.max(1, Math.round(size * 0.3)) : 3;
      const grown = Math.min(1, Math.max(0, (at - 0.4) / 0.35), Math.max(0, (RELEASE + 0.25 - at) / 0.25));
      const windUp = at < IMPACT ? Math.min(2, Math.max(0, (at - 0.75) * 6)) : 0;
      const length = Math.round((gap - 1) * grown);
      const middle = floor - Math.max(half + 1, Math.round(size * 0.5)) * PIXEL;
      if (length > 0) {
        drawArrow(scene, left + (Math.round(leaning * size * 0.5) - windUp) * PIXEL, middle, length, half);
      }
      const airborne = at - IMPACT;
      if (flies && at >= IMPACT && at < RETURN) {
        const x = left + airborne * width * 0.62;
        const y = floor - Math.max(0, Math.sin(Math.min(1, airborne / 1.7) * Math.PI)) * height * 0.62;
        if (x < width) {
          drawLayer(scene, x, y, size, Math.sin(airborne * 18) * 0.8, LOOKS[index] as number, "wide");
        }
      } else {
        const drop = flies && at < ACT ? Math.max(0, (RETURN + 0.4 - at) / 0.4) : 0;
        const fallen = flies && at >= RETURN ? drop * drop * floor : 0;
        const unmoved = !sized && lean < 0.15;
        const mood: Mood = unmoved ? "shut" : pushing ? "wide" : "open";
        drawLayer(scene, left, floor - fallen, size, leaning, LOOKS[index] as number, mood);
      }
      write(index === 0 ? `layer ${layer}` : String(layer), left + (size * PIXEL) / 2, floor + 17, 13);
      left += size * PIXEL;
    });
    write(sized ? "push sized to each layer" : "same push for every layer", width / 2, height - 5, 15, 640);
  };
}
