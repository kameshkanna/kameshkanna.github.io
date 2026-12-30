import type { PictureId } from "@/data/projects";
import { CratePainter, SHELF, stackWidth } from "@/lib/crates";
import { wobble, type Point, type Stroke } from "@/lib/ink";
import { prefersReducedMotion, whileVisible } from "@/lib/motion";
import { push } from "@/lib/push";
import { seeded } from "@/lib/random";
import { Extra, PIXEL, SceneSheet, block, drawNumbers, ellipse, trace, type Painter } from "@/lib/scene";

const FRAME_SECONDS = 1 / 12;
/** Moment to show when nothing may move. */
const STILL_SECONDS: Record<PictureId, number> = {
  steps: 4.4,
  relay: 3.9,
  shelf: 9,
  push: 7.6,
  loop: 4.4,
  drift: 4.4,
  thoughts: 4.4,
};

/** Five blocks arrive one at a time; three of them turn out to belong together. */
function steps(): Painter {
  const robot = new Extra(0, 2);
  const together = [1, 3, 4];
  const cycle = 7.5;
  let hopped = false;
  return (scene) => {
    const { width, height, time, seconds, ink, accent } = scene;
    const at = time % cycle;
    const floor = height * 0.93;
    const size = Math.round((width * 0.085) / PIXEL) * PIXEL;
    const start = width * 0.46;
    const gap = (width * 0.96 - start - size) / 4;
    const linked = at > 3.4 && at < cycle - 0.5;
    if (linked && !hopped) {
      robot.motion.hop();
    }
    hopped = linked;
    robot.motion.gaze(1, linked ? -0.5 : 0.4);
    robot.draw(scene, width * 0.2, floor, seconds);
    const top = height * 0.62;
    const spots = Array.from({ length: 5 }, (_, index) => {
      const arrived = Math.min(1, Math.max(0, (at - 0.4 - index * 0.5) * 4));
      const leaving = Math.min(1, Math.max(0, (at - cycle + 0.5) * 2));
      const raised = linked && together.includes(index) ? size * 0.9 : 0;
      return {
        x: start + index * gap,
        y: top - raised + (1 - arrived) * height * 0.5 + leaving * height * 0.5,
        part: raised > 0,
      };
    });
    spots.forEach(({ x, y, part }) => {
      block(scene, x, y, size, size, part ? accent : ink);
      block(scene, x + PIXEL, y + PIXEL, size - PIXEL * 2, size - PIXEL * 2, part ? accent : scene.paper);
      block(scene, x + PIXEL * 3, y + size / 2 - PIXEL, size - PIXEL * 6, PIXEL, part ? scene.paper : scene.soft);
      block(scene, x + PIXEL * 3, y + size / 2 + PIXEL, size - PIXEL * 9, PIXEL, part ? scene.paper : scene.soft);
    });
    if (linked) {
      const parts = spots.filter(({ part }) => part);
      parts.slice(1).forEach(({ x, y }, index) => {
        const from = (parts[index] as Point).x + size;
        for (let dot = from + PIXEL * 2; dot < x - PIXEL; dot += PIXEL * 4) {
          block(scene, dot, y + size / 2, PIXEL * 2, PIXEL * 2, accent);
        }
      });
    }
  };
}

/** One robot turns numbers into words, and another turns the words back into numbers. */
function relay(): Painter {
  const [teller, builder] = [new Extra(2, 1), new Extra(4, 1)];
  const [columns, rows] = [5, 4];
  const beat = 4.4;
  return (scene) => {
    const { width, height, time, seconds, ink, write } = scene;
    const progress = (time % beat) / beat;
    const random = seeded(Math.floor(time / beat) + 11);
    const numbers = Array.from({ length: columns * rows }, () => random());
    const size = Math.round((width * 0.036) / PIXEL) * PIXEL;
    const top = height * 0.17;
    const rebuilt = numbers.map((value, index) => {
      const wrong = random() < 0.15;
      const shown = index < (progress - 0.5) * 3 * numbers.length;
      return shown ? (wrong ? (value + 0.5) % 1 : value) : null;
    });
    const half = (columns * size) / 2;
    drawNumbers(scene, width * 0.17 - half, top, columns, size, numbers);
    drawNumbers(scene, width * 0.83 - half, top, columns, size, rebuilt);
    write("numbers in", width * 0.17, top + rows * size + 24, 14);
    write("numbers back", width * 0.83, top + rows * size + 24, 14);
    teller.motion.gaze(progress < 0.25 ? -1 : 1, -0.4);
    builder.motion.gaze(progress < 0.5 ? -1 : 1, -0.4);
    const floor = height * 0.97;
    teller.draw(scene, width * 0.385, floor, seconds);
    builder.draw(scene, width * 0.625, floor, seconds);
    for (let word = 0; word < 6; word += 1) {
      const flight = (progress - 0.18 - word * 0.055) * 4;
      if (flight > 0 && flight < 1) {
        const x = width * (0.37 + flight * 0.23);
        const y = height * (0.42 - Math.sin(flight * Math.PI) * 0.2);
        block(scene, x, y, PIXEL * (3 + ((word * 5) % 4) * 2), PIXEL * 2, ink);
      }
    }
    if (progress > 0.2 && progress < 0.7) {
      write("words", width * 0.505, height * 0.13, 14);
    }
  };
}

/** A robot runs to main memory for every word, until the model shrinks and fits on the chip. */
function shelf(): Painter {
  const robot = new Extra(1, 1);
  const crates = new CratePainter();
  const [many, few] = [26, 8];
  const [cycle, shrinkAt, trip] = [10.5, 5, 1.25];
  return (scene) => {
    const { width, height, time, seconds, ink, write } = scene;
    const at = time % cycle;
    const count = Math.round(many + (few - many) * Math.min(1, Math.max(0, (at - shrinkAt) / 0.7)));
    const fits = at > shrinkAt + 0.7;
    const size = Math.max(3, Math.round(width / 74)) * PIXEL;
    const floor = Math.round((height * 0.84) / PIXEL) * PIXEL;
    const board = stackWidth(5, size) + PIXEL * 4 + robot.size * 0.8;
    const pile = width - stackWidth(4, size);
    const desk = board - robot.size * 0.36;
    crates.chip(scene, 0, floor, board, size, count, fits ? Math.floor(at * 12) % few : -1);
    crates.stack(scene, pile, floor, 4, size, Math.max(0, count - SHELF), false);
    const phase = (at % trip) / trip;
    const out = phase < 0.5;
    const travelled = at < shrinkAt ? 1 - Math.abs(phase * 2 - 1) : 0;
    const x = desk + travelled * (pile - robot.size * 0.42 - desk);
    const feet = floor + robot.size * 0.07;
    robot.draw(scene, x, feet, seconds, at < shrinkAt ? { walking: 1, stride: time * 22, lookX: out ? 1 : -1 } : { happy: fits });
    if (at < shrinkAt && !out) {
      crates.stack(scene, x - PIXEL * 5, feet - robot.size * 0.81, 2, PIXEL * 3, 2, false);
    }
    const words = at < shrinkAt ? Math.floor(at / trip) : 4 + Math.max(0, Math.floor((at - shrinkAt - 0.7) * 11));
    let [column, line] = [0, 0];
    for (let word = 0; word < words && line < 3; word += 1) {
      const long = PIXEL * (4 + ((word * 7) % 5) * 2);
      if (column + long > width * 0.96) {
        [column, line] = [0, line + 1];
      }
      if (line < 3) {
        block(scene, column, PIXEL * 2 + line * PIXEL * 5, long, PIXEL * 2, ink);
      }
      column += long + PIXEL * 3;
    }
    write("chip", board / 2, height * 0.985, 14);
    write("main memory", Math.min(width - 42, pile + stackWidth(4, size) / 2), height * 0.985, 14);
  };
}

/** A block that goes round one loop three times, waking two of eight experts per pass. */
function loop(): Painter {
  const passes = 3;
  const lane = 1.1;
  return (scene) => {
    const { width, height, time, ink, accent, write } = scene;
    const centre = { x: width / 2, y: height * 0.44 };
    const radius = Math.min(width * 0.24, height * 0.34);
    const bottom = centre.y + radius;
    const cycle = passes + lane * 2;
    const at = (time * 0.62) % cycle;
    const where = (progress: number): Point => {
      if (progress < lane) {
        return { x: centre.x * (progress / lane), y: bottom };
      }
      if (progress < lane + passes) {
        const angle = Math.PI / 2 - (progress - lane) * Math.PI * 2;
        return { x: centre.x + Math.cos(angle) * radius, y: centre.y + Math.sin(angle) * radius };
      }
      return { x: centre.x + centre.x * ((progress - lane - passes) / lane), y: bottom };
    };
    trace(scene, [{ x: 0, y: bottom }, { x: width, y: bottom }], scene.soft);
    trace(scene, ellipse(centre.x, centre.y, radius, radius), scene.soft);
    const pass = Math.floor(at - lane);
    const inside = at >= lane && pass < passes;
    const run = Math.floor((time * 0.62) / cycle);
    const awake = [((pass + run) * 3 + 1) % 8, ((pass + run) * 5 + 4) % 8];
    for (let expert = 0; expert < 8; expert += 1) {
      const angle = (expert / 8) * Math.PI * 2;
      const lit = inside && awake.includes(expert);
      const size = PIXEL * (lit ? 5 : 3);
      const [x, y] = [centre.x + Math.cos(angle) * radius * 0.58, centre.y + Math.sin(angle) * radius * 0.58];
      block(scene, x - size / 2, y - size / 2, size, size, lit ? accent : scene.soft);
    }
    for (let tail = 4; tail >= 0; tail -= 1) {
      const progress = at - tail * 0.045;
      if (progress > 0) {
        const { x, y } = where(progress);
        const size = PIXEL * (5 - tail);
        block(scene, x - size / 2, y - size / 2, size, size, ink);
      }
    }
    write(inside ? `pass ${pass + 1} of ${passes}` : at < lane ? "one token in" : "and out", centre.x, height * 0.95, 14);
  };
}

/** A face retold three times, each copy further from the first. */
function drift(): Painter {
  const faces = 4;
  return (scene) => {
    const { width, height, time, ink, accent, write } = scene;
    const radius = Math.min(width / (faces * 2.45), height * 0.24);
    const beat = Math.floor(time * 2.5);
    for (let copy = 0; copy < faces; copy += 1) {
      const x = width * (0.13 + copy * 0.247);
      const y = height * 0.42;
      const error = ((copy * copy) / 9) * radius * 0.42;
      const colour = copy === 0 ? ink : accent;
      const bend = (stroke: Stroke, seed: number): Stroke =>
        stroke.map((point, index) => ({
          x: point.x + wobble(seed + copy * 4, index * 0.17 + beat * 0.3) * error,
          y: point.y + wobble(seed + copy * 4 + 9, index * 0.17 + beat * 0.3) * error,
        }));
      const outline = bend(ellipse(x, y, radius, radius), 1);
      scene.context.fillStyle = scene.paper;
      scene.context.beginPath();
      outline.forEach((point) => scene.context.lineTo(point.x, point.y));
      scene.context.fill();
      trace(scene, [...outline, outline[0] as Point], colour);
      trace(scene, bend(ellipse(x, y + radius * 0.06, radius * 0.5, radius * 0.46, 0.08, 0.42), 2), colour);
      [-1, 1].forEach((side) => {
        const [eye] = bend([{ x: x + side * radius * 0.34, y: y - radius * 0.3 }], 3 + side);
        block(scene, (eye as Point).x - PIXEL, (eye as Point).y - PIXEL, PIXEL * 2, PIXEL * 2, colour);
      });
    }
    write("what happened", Math.max(46, width * 0.2), height * 0.9, 14);
    write("what it recalls", width * 0.76, height * 0.9, 14);
  };
}

/** Two robots thinking the words each model surfaces for one English prompt. */
function thoughts(): Painter {
  const models = [
    { name: "Qwen", robot: new Extra(3, 1), words: ["时间", "总共", "距离"] },
    { name: "Llama", robot: new Extra(5, 1), words: ["physics", "distances"] },
  ];
  return (scene) => {
    const { width, height, time, seconds, ink, write } = scene;
    models.forEach(({ name, robot, words }, side) => {
      const x = width * (side === 0 ? 0.27 : 0.73);
      const [wide, tall] = [width * 0.4, height * 0.3];
      const top = height * 0.06;
      block(scene, x - wide / 2, top + PIXEL * 2, wide, tall - PIXEL * 4, ink);
      block(scene, x - wide / 2 + PIXEL, top + PIXEL, wide - PIXEL * 2, tall - PIXEL * 2, ink);
      block(scene, x - wide / 2 + PIXEL * 2, top, wide - PIXEL * 4, tall, ink);
      block(scene, x - wide / 2 + PIXEL, top + PIXEL * 2, wide - PIXEL * 2, tall - PIXEL * 4, scene.paper);
      block(scene, x - wide / 2 + PIXEL * 2, top + PIXEL, wide - PIXEL * 4, tall - PIXEL * 2, scene.paper);
      block(scene, x, top + tall + PIXEL * 2, PIXEL * 3, PIXEL * 3, ink);
      block(scene, x + PIXEL, top + tall + PIXEL * 7, PIXEL * 2, PIXEL * 2, ink);
      robot.motion.gaze(0, -0.8);
      robot.draw(scene, x, height * 0.88, seconds);
      const word = words[Math.floor(time * 0.5 + side * 0.5) % words.length] as string;
      write(word, x, top + tall / 2 + 6, side === 0 ? 20 : 17, 650);
      write(name, x, height * 0.97, 14);
    });
  };
}

const PAINTERS: Record<PictureId, () => Painter> = { steps, relay, shelf, push, loop, drift, thoughts };

/** Whether a string names one of the pictures. */
function isPicture(name: string | undefined): name is PictureId {
  return name !== undefined && name in PAINTERS;
}

/**
 * Animate a picture on its canvas while it's on screen.
 *
 * @param canvas - Canvas whose `data-picture` names the picture.
 */
export function startPicture(canvas: HTMLCanvasElement): void {
  const { picture } = canvas.dataset;
  if (!isPicture(picture)) {
    throw new RangeError(`Unknown picture "${picture}"`);
  }
  const paint = PAINTERS[picture]();
  const sheet = new SceneSheet(canvas);
  let time = 0;
  let owed = FRAME_SECONDS;
  let painted = false;
  new ResizeObserver(() => (painted = false)).observe(canvas);
  whileVisible(canvas, (seconds) => {
    const still = prefersReducedMotion();
    owed += seconds;
    if ((still && painted) || owed < FRAME_SECONDS) {
      return;
    }
    painted = true;
    time = still ? STILL_SECONDS[picture] : time + owed;
    sheet.draw(paint, time, still ? 1 : owed);
    owed = 0;
  });
}
