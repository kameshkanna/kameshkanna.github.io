import { USABLE_MIB } from "@/data/squeeze";
import { pageColours } from "@/lib/dom";
import { PIXEL, block, type Scene } from "@/lib/scene";

export const CRATE_MIB = 2;
/** Crates the robot carries at once. */
export const ARMFUL = 10;
/** Crates that fit on the chip. */
export const SHELF = Math.floor(USABLE_MIB / CRATE_MIB);
const SHELF_COLUMNS = 5;

/** How many crates a model fills. */
export function cratesFor(mib: number): number {
  return Math.ceil(mib / CRATE_MIB);
}

/** Trips to main memory needed for one word: none once everything is on the chip. */
export function tripsFor(mib: number): number {
  return Math.ceil(Math.max(0, cratesFor(mib) - SHELF) / ARMFUL);
}

/** Width of a shelf or pile with this many columns of crates. */
export function stackWidth(columns: number, size: number): number {
  return columns * (size + PIXEL) + PIXEL;
}

/** Draws crates in the page's colours. */
export class CratePainter {
  private readonly colours = pageColours(["near", "near-low", "far", "far-low"]);

  /**
   * Draw one crate.
   *
   * @param scene - Where to draw.
   * @param x - Left edge.
   * @param y - Top edge.
   * @param size - Side of the crate.
   * @param near - Whether it sits on the chip.
   * @param lit - Whether it's being read right now.
   */
  crate(scene: Scene, x: number, y: number, size: number, near: boolean, lit = false): void {
    const { colours } = this;
    block(scene, x, y, size, size, lit ? scene.ink : colours[near ? "near-low" : "far-low"]);
    block(scene, x, y, size - PIXEL, size - PIXEL, lit ? scene.accent : colours[near ? "near" : "far"]);
  }

  /**
   * Draw crates stacked from the floor up, left to right.
   *
   * @param scene - Where to draw.
   * @param left - Left edge of the stack.
   * @param floor - Bottom of the stack.
   * @param columns - Crates in a row.
   * @param size - Side of one crate.
   * @param count - Number of crates.
   * @param near - Whether the stack is on the chip.
   * @param lit - Index of a crate being read, if any.
   */
  stack(
    scene: Scene,
    left: number,
    floor: number,
    columns: number,
    size: number,
    count: number,
    near: boolean,
    lit = -1,
  ): void {
    const step = size + PIXEL;
    for (let index = 0; index < count; index += 1) {
      const [column, row] = [index % columns, Math.floor(index / columns)];
      this.crate(scene, left + PIXEL + column * step, floor - (row + 1) * step, size, near, index === lit);
    }
  }

  /**
   * Draw the chip: a board on pins, with a shelf of crates on it.
   *
   * @param scene - Where to draw.
   * @param left - Left edge of the board.
   * @param floor - Top of the board.
   * @param width - Width of the board.
   * @param size - Side of one crate.
   * @param count - Crates on the shelf.
   * @param lit - Index of a crate being read, if any.
   */
  chip(scene: Scene, left: number, floor: number, width: number, size: number, count: number, lit = -1): void {
    const { ink, paper } = scene;
    const across = stackWidth(SHELF_COLUMNS, size);
    const tall = Math.ceil(SHELF / SHELF_COLUMNS) * (size + PIXEL) + PIXEL;
    block(scene, left, floor, width, PIXEL * 2, ink);
    for (let pin = left + PIXEL * 2; pin < left + width - PIXEL * 2; pin += PIXEL * 6) {
      block(scene, pin, floor + PIXEL * 2, PIXEL * 2, PIXEL * 2, ink);
    }
    block(scene, left + PIXEL, floor - tall - PIXEL, across + PIXEL * 2, tall + PIXEL, ink);
    block(scene, left + PIXEL * 2, floor - tall, across, tall, paper);
    this.stack(scene, left + PIXEL * 2, floor, SHELF_COLUMNS, size, Math.min(count, SHELF), true, lit);
  }
}
