import { STORY, squeezes, type Squeeze } from "@/data/squeeze";
import { ARMFUL, CratePainter, SHELF, cratesFor, stackWidth, tripsFor } from "@/lib/crates";
import { find } from "@/lib/dom";
import { prefersReducedMotion, whileVisible } from "@/lib/motion";
import { Extra, PIXEL, SceneSheet, block, type Scene } from "@/lib/scene";

const FRAME_SECONDS = 1 / 12;
const TRIP_SECONDS = 1.15;
/** Words a second once nothing has to be fetched, slowed down enough to watch. */
const WORDS_PER_SECOND = 9;
const PILE_COLUMNS = 10;
const ROBOT_LOOK = 1;
/** Canvas width below which everything is drawn smaller. */
const NARROW = 620;

/** Say how far the robot has to go for each word. */
export function describeTrips(mib: number): string {
  const trips = tripsFor(mib);
  if (trips === 0) {
    return "No trips. Everything is on the chip, right beside the robot.";
  }
  return `${trips} ${trips === 1 ? "trip" : "trips"} to main memory for every single word.`;
}

/** The game where the visitor squeezes a model until all of it fits on the chip. */
export class ChipGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly size: HTMLElement;
  private readonly how: HTMLElement;
  private readonly trips: HTMLElement;
  private readonly page: HTMLElement;
  private readonly proof: HTMLElement;
  private readonly button: HTMLButtonElement;
  private readonly sheet: SceneSheet;
  private readonly crates = new CratePainter();
  private readonly robot = new Extra(ROBOT_LOOK, 1);
  private readonly words = STORY.split(" ");
  private stage = 0;
  /** Crates on screen, on the way to the number the model needs. */
  private count = cratesFor((squeezes[0] as Squeeze).mib);
  /** Progress through the current trip, from 0 to 1. */
  private trip = 0;
  private tripsMade = 0;
  private written = 0;
  private time = 0;
  private owed = FRAME_SECONDS;
  private painted = false;

  constructor(root: HTMLElement) {
    this.canvas = find(root, "[data-scene]", HTMLCanvasElement);
    this.size = find(root, "[data-size]", HTMLElement);
    this.how = find(root, "[data-how]", HTMLElement);
    this.trips = find(root, "[data-trips]", HTMLElement);
    this.page = find(root, "[data-page]", HTMLElement);
    this.proof = find(root, "[data-proof]", HTMLElement);
    this.button = find(root, "[data-squeeze]", HTMLButtonElement);
    this.sheet = new SceneSheet(this.canvas);
    this.button.addEventListener("click", () => this.squeeze());
    new ResizeObserver(() => (this.painted = false)).observe(this.canvas);
    this.show();
    whileVisible(this.canvas, (seconds) => this.step(seconds));
  }

  private get model(): Squeeze {
    return squeezes[this.stage] as Squeeze;
  }

  private get fits(): boolean {
    return tripsFor(this.model.mib) === 0;
  }

  /** Move to the next size, or back to the first after the last. */
  private squeeze(): void {
    this.stage = (this.stage + 1) % squeezes.length;
    this.tripsMade = 0;
    this.written = 0;
    if (!prefersReducedMotion()) {
      this.robot.motion.hop();
    }
    if (this.fits) {
      this.robot.motion.greet();
    }
    this.show();
  }

  /** Refresh the words around the scene. */
  private show(): void {
    this.size.textContent = this.model.mib.toFixed(this.model.mib < 100 ? 1 : 0);
    this.how.textContent = this.model.how;
    this.trips.textContent = describeTrips(this.model.mib);
    this.proof.hidden = !this.fits;
    this.button.textContent = this.fits ? "Start again" : "Squeeze the model";
    this.page.textContent = prefersReducedMotion() && this.fits ? STORY : "";
    this.painted = false;
  }

  /** Advance the crates, the robot and the story, then redraw when a frame is due. */
  private step(seconds: number): void {
    const still = prefersReducedMotion();
    const target = cratesFor(this.model.mib);
    const change = Math.sign(target - this.count) * (Math.abs(target - this.count) * 4 + 12) * seconds;
    this.count = still || Math.abs(target - this.count) <= Math.abs(change) ? target : this.count + change;
    if (!still) {
      this.time += seconds;
      this.write(seconds);
    }
    this.owed += seconds;
    if ((still && this.painted) || this.owed < FRAME_SECONDS) {
      return;
    }
    this.sheet.draw((scene) => this.paint(scene), this.time, this.owed);
    this.owed = 0;
    this.painted = true;
  }

  /** Write a word after every full round of trips, or in a stream when there are none. */
  private write(seconds: number): void {
    const before = Math.floor(this.written);
    if (this.fits && this.trip === 0) {
      this.written += seconds * WORDS_PER_SECOND;
    } else {
      this.trip += seconds / TRIP_SECONDS;
      if (this.trip >= 1) {
        this.trip = this.fits ? 0 : this.trip - 1;
        this.tripsMade += 1;
        if (!this.fits && this.tripsMade >= tripsFor(this.model.mib)) {
          this.tripsMade = 0;
          this.written += 1;
        }
      }
    }
    if (Math.floor(this.written) !== before) {
      const shown = (Math.floor(this.written) - 1) % this.words.length;
      this.page.textContent = this.words.slice(0, shown + 1).join(" ");
    }
  }

  /** Draw the chip on the left, main memory on the right and the robot in between. */
  private paint(scene: Scene): void {
    const { crates, robot, time } = this;
    const { width, height, seconds, write, soft } = scene;
    const narrow = width < NARROW;
    robot.squares = narrow ? 1 : 2;
    const size = PIXEL * (narrow ? 3 : 6);
    const floor = Math.round((height - 42) / PIXEL) * PIXEL;
    const board = stackWidth(SHELF / 2, size) + PIXEL * 4 + robot.size * 0.8;
    const pile = width - stackWidth(PILE_COLUMNS, size) - PIXEL * 2;
    const [desk, far] = [board - robot.size * 0.36, pile - robot.size * 0.4];
    const count = Math.round(this.count);
    const reading = this.fits && this.trip === 0;
    block(scene, 0, floor + PIXEL, width, PIXEL, soft);
    crates.chip(scene, 0, floor, board, size, count, reading ? Math.floor(time * 14) % count : -1);
    crates.stack(scene, pile, floor, PILE_COLUMNS, size, Math.max(0, count - SHELF), false);
    const out = this.trip < 0.5;
    const x = desk + (1 - Math.abs(this.trip * 2 - 1)) * (far - desk);
    const feet = floor + robot.size * 0.07;
    robot.draw(scene, x, feet, seconds, reading ? { lookX: -1 } : { walking: 1, stride: time * 24, lookX: out ? 1 : -1 });
    if (!reading && !out) {
      const small = PIXEL * (narrow ? 2 : 4);
      crates.stack(scene, x - stackWidth(5, small) / 2, feet - robot.size * 0.81, 5, small, ARMFUL, false);
    }
    write("the chip", board / 2, height - 8, 16, 600);
    write("main memory", pile + stackWidth(PILE_COLUMNS, size) / 2, height - 8, 16, 600);
  }
}
