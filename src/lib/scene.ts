import { pageColours } from "@/lib/dom";
import type { Point, Stroke } from "@/lib/ink";
import { PixelSheet, type Surface } from "@/lib/pixels";
import { BOARD, RobotMotion, type Pose } from "@/lib/robot";
import { CELL, paintRobot } from "@/lib/robot-pixel";

/** Side of one square of a scene in CSS pixels. */
export const PIXEL = 3;
const FONT = '"Anek Latin Variable", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';

/** One frame of a pixel drawing, measured in CSS pixels. */
export interface Scene extends Surface {
  ink: string;
  accent: string;
  /** For guide lines and anything at rest. */
  soft: string;
  paper: string;
  /** Seconds on screen so far, and since the last frame. */
  time: number;
  seconds: number;
  /** Write centred words over the squares. */
  write(text: string, x: number, y: number, size: number, weight?: number): void;
}

export type Painter = (scene: Scene) => void;

/** A canvas that draws scenes in the page's colours. */
export class SceneSheet {
  private readonly sheet: PixelSheet;
  private readonly colours = pageColours(["page-ink", "mark", "faint", "paper"]);

  constructor(canvas: HTMLCanvasElement) {
    this.sheet = new PixelSheet(canvas, PIXEL);
  }

  /**
   * Draw one frame.
   *
   * @param paint - Draws the scene.
   * @param time - Seconds on screen so far.
   * @param seconds - Seconds since the last frame.
   */
  draw(paint: Painter, time: number, seconds: number): void {
    const { colours } = this;
    const words: ((context: CanvasRenderingContext2D) => void)[] = [];
    const { context } = this.sheet.draw((layer) =>
      paint({
        ...layer,
        ink: colours["page-ink"],
        accent: colours.mark,
        soft: colours.faint,
        paper: colours.paper,
        time,
        seconds,
        write: (text, x, y, size, weight = 560) =>
          words.push((page) => {
            page.font = `${weight} ${size}px ${FONT}`;
            page.textAlign = "center";
            page.fillStyle = colours["page-ink"];
            page.fillText(text, x, y);
          }),
      }),
    );
    words.forEach((write) => write(context));
  }
}

/** Fill a rectangle aligned to the squares. */
export function block({ context }: Surface, x: number, y: number, width: number, height: number, colour: string): void {
  const snap = (value: number): number => Math.round(value / PIXEL) * PIXEL;
  context.fillStyle = colour;
  context.fillRect(snap(x), snap(y), snap(width), snap(height));
}

/** Join points with a line one square thick. */
export function trace(surface: Surface, points: Stroke, colour: string): void {
  points.slice(1).forEach((to, index) => {
    const from = points[index] as Point;
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / PIXEL));
    for (let step = 0; step <= count; step += 1) {
      const share = step / count;
      block(surface, from.x + (to.x - from.x) * share, from.y + (to.y - from.y) * share, PIXEL, PIXEL, colour);
    }
  });
}

/** Points on an ellipse; angles in turns. */
export function ellipse(x: number, y: number, rx: number, ry: number, from = 0, to = 1): Stroke {
  return Array.from({ length: 41 }, (_, index) => {
    const angle = (from + ((to - from) * index) / 40) * Math.PI * 2;
    return { x: x + Math.cos(angle) * rx, y: y + Math.sin(angle) * ry };
  });
}

/**
 * Draw a grid of numbers as squares of four shades.
 *
 * @param scene - Where to draw.
 * @param left - Left edge.
 * @param top - Top edge.
 * @param columns - Squares in a row.
 * @param size - Side of one square.
 * @param values - One number in [0, 1) per square, row by row; null leaves a square empty.
 */
export function drawNumbers(
  scene: Scene,
  left: number,
  top: number,
  columns: number,
  size: number,
  values: readonly (number | null)[],
): void {
  const rows = Math.ceil(values.length / columns);
  const shades = [scene.paper, scene.soft, scene.accent, scene.ink];
  block(scene, left - PIXEL, top - PIXEL, columns * size + PIXEL * 2, rows * size + PIXEL * 2, scene.ink);
  block(scene, left, top, columns * size, rows * size, scene.paper);
  values.forEach((value, index) => {
    if (value !== null) {
      const [x, y] = [left + (index % columns) * size, top + Math.floor(index / columns) * size];
      block(scene, x, y, size, size, shades[Math.floor(value * shades.length)] as string);
    }
  });
}

/** A robot inside a scene, blinking now and then. */
export class Extra {
  readonly motion = new RobotMotion();
  private untilBlink: number;

  /**
   * @param look - Which robot.
   * @param squares - Squares of the scene for each cell of the robot.
   */
  constructor(
    private readonly look: number,
    public squares: number,
  ) {
    this.untilBlink = 1 + look * 0.6;
  }

  /** Side of the robot's board in CSS pixels. */
  get size(): number {
    return (BOARD * this.squares * PIXEL) / CELL;
  }

  /**
   * Draw the robot standing at a point.
   *
   * @param surface - Where to draw.
   * @param x - Middle of the robot.
   * @param floor - Bottom of its board.
   * @param seconds - Time since the last frame.
   * @param change - Parts of the pose to override.
   */
  draw(surface: Surface, x: number, floor: number, seconds: number, change: Partial<Pose> = {}): void {
    this.untilBlink -= seconds;
    if (this.untilBlink <= 0) {
      this.untilBlink = 2.6 + ((this.look * 7) % 3);
      this.motion.blink();
    }
    const { context } = surface;
    const scale = this.size / BOARD;
    context.save();
    context.translate(x - this.size / 2, floor - this.size);
    context.scale(scale, scale);
    paintRobot(context, this.look, { ...this.motion.step(Math.min(seconds, 0.1)), ...change });
    context.restore();
  }
}
