import { fitCanvas } from "@/lib/dom";
import { prefersReducedMotion } from "@/lib/motion";
import { between, type Random } from "@/lib/random";
import { BOARD, MARGIN, RobotMotion } from "@/lib/robot";
import { headTop, paintRobot } from "@/lib/robot-pixel";

/** Frames a second; few enough to look like stop motion. */
const FRAME_RATE = 12;

/** What a robot does of its own accord. */
export interface Habits {
  blinks: boolean;
  walks: boolean;
  glances: boolean;
}

/** A robot living on a canvas of its own, 26 units wide for every 20 tall. */
export class RobotActor {
  readonly motion = new RobotMotion();
  private untilPaint = 0;
  private untilGlance: number;
  private untilBlink: number;
  private untilWalk: number;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly look: number,
    private readonly random: Random = Math.random,
    public habits: Habits = { blinks: true, walks: false, glances: true },
  ) {
    this.untilGlance = between(random, 0, 2);
    this.untilBlink = between(random, 0.5, 4);
    this.untilWalk = between(random, 1, 5);
  }

  /** Where the top of the robot's head is in the window. */
  get head(): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height * headTop(this.look) };
  }

  /** Look towards a place in the window for a while. */
  lookAt(clientX: number, clientY: number): void {
    const box = this.canvas.getBoundingClientRect();
    this.motion.gaze(
      (clientX - box.left - box.width / 2) / (box.width * 0.7 || 1),
      (clientY - box.top - box.height * 0.6) / (box.height * 0.7 || 1),
    );
    this.untilGlance = 1.6;
  }

  /** Advance the robot, and redraw it when its next frame is due. */
  step(seconds: number): void {
    this.fidget(seconds);
    const pose = this.motion.step(seconds);
    this.untilPaint -= seconds;
    if (this.untilPaint > 0) {
      return;
    }
    this.untilPaint = Math.max(0, this.untilPaint + 1 / FRAME_RATE);
    const { context, width, height } = fitCanvas(this.canvas);
    if (width === 0) {
      return;
    }
    context.clearRect(0, 0, width, height);
    const scale = height / BOARD;
    context.scale(scale, scale);
    context.translate(MARGIN, 0);
    paintRobot(context, this.look, prefersReducedMotion() ? { ...pose, clock: 0 } : pose);
  }

  /** Act on whichever habits are due. */
  private fidget(seconds: number): void {
    const { random, habits } = this;
    this.untilGlance -= seconds;
    this.untilBlink -= seconds;
    this.untilWalk -= seconds;
    if (this.untilGlance <= 0) {
      this.untilGlance = between(random, 1.2, 3.6);
      if (habits.glances) {
        this.motion.gaze(between(random, -1, 1), between(random, -0.6, 0.6));
      }
    }
    if (this.untilBlink <= 0) {
      this.untilBlink = between(random, 3, 7);
      if (habits.blinks) {
        this.motion.blink();
      }
    }
    if (this.untilWalk <= 0) {
      this.untilWalk = between(random, 2.5, 6);
      if (habits.walks && !prefersReducedMotion()) {
        this.motion.walk(between(random, -17, 17));
      }
    }
  }
}
