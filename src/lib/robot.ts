import { Spring } from "@/lib/motion";

/** Everything a drawing style needs to know about a robot at one moment. */
export interface Pose {
  /** Sideways offset from its starting place, in drawing units. */
  x: number;
  /** Height above the ground, in drawing units. */
  lift: number;
  /** Lean in radians. */
  tilt: number;
  /** Vertical stretch; 1 at rest. */
  stretch: number;
  /** Direction of the gaze, each part in [-1, 1]. */
  lookX: number;
  lookY: number;
  /** How open the eyes are, from 0 to 1. */
  lid: number;
  /** How far each arm is raised: 0 hangs down, 1 points up. */
  left: number;
  right: number;
  /** Phase of the walk in radians, and how much the robot is walking. */
  stride: number;
  walking: number;
  /** Lean of whatever stands on its head, in radians. */
  sway: number;
  happy: boolean;
  /** Seconds since the robot woke up. */
  clock: number;
}

export interface Tint {
  light: string;
  shell: string;
  shade: string;
  glow: string;
}

export const BOARD = 200;
/** Extra room on each side of the board, so a wave or a step never gets cut off. */
export const MARGIN = 30;
export const GROUND = 186;
export const INK = "#3b3741";

const BLINK_SECONDS = 0.6;
const GRAVITY = 900;
const TINTS: readonly Tint[] = [
  { light: "#fbdccd", shell: "#f3b99f", shade: "#d9957b", glow: "#efc063" },
  { light: "#d5e5f2", shell: "#a9c8e1", shade: "#7ea6c7", glow: "#f0a987" },
  { light: "#dae8cf", shell: "#afcc9f", shade: "#87aa78", glow: "#eec07c" },
  { light: "#fcedc9", shell: "#f1d797", shade: "#d3b26b", glow: "#7ea6c7" },
  { light: "#e6def4", shell: "#c7b9e4", shade: "#a08fc8", glow: "#eec07c" },
  { light: "#f8dde4", shell: "#e9b5c4", shade: "#c98a9e", glow: "#8fb3d1" },
];

/** Colours of robot number `index`. */
export function tintOf(index: number): Tint {
  return TINTS[index % TINTS.length] as Tint;
}

/**
 * How open the eyes are at a point in a blink.
 *
 * @param progress - 0 at the start of the blink, 1 once it's over.
 */
export function lidOpening(progress: number): number {
  const ease = (value: number): number => value * value * (3 - 2 * value);
  if (progress < 0.26) {
    return 1 - ease(Math.max(0, progress) / 0.26);
  }
  return progress < 0.6 ? 0 : ease(Math.min(1, (progress - 0.6) / 0.4));
}

/** The body language of one robot, independent of how it is drawn. */
export class RobotMotion {
  private readonly place = new Spring(0, 24, 9);
  private readonly tilt = new Spring(0, 95, 9);
  private readonly stretch = new Spring(1, 320, 13);
  private readonly sway = new Spring(0, 130, 5);
  private readonly lookX = new Spring(0, 120, 18);
  private readonly lookY = new Spring(0, 120, 18);
  private readonly left = new Spring(0, 130, 13);
  private readonly right = new Spring(0, 130, 13);
  private lift = 0;
  private rise = 0;
  private stride = 0;
  private blinkLeft = 0;
  private blinkLength = BLINK_SECONDS;
  private waveLeft = 0;
  private happyLeft = 0;
  private clock = 0;

  /** Close both eyes, hold, and open them again. */
  blink(seconds = BLINK_SECONDS): void {
    this.blinkLength = seconds;
    this.blinkLeft = seconds;
  }

  /** Jump, by default a small hop. */
  hop(speed = 230): void {
    if (this.lift === 0) {
      this.rise = speed;
      this.stretch.velocity += 2.4;
    }
  }

  /** Wave one arm and look pleased. */
  greet(): void {
    this.waveLeft = 1.5;
    this.happyLeft = 1.5;
  }

  /** Walk to an offset from the starting place. */
  walk(offset: number): void {
    this.place.target = offset;
  }

  /** Point the eyes along a direction, each part in [-1, 1]. */
  gaze(x: number, y: number): void {
    this.lookX.target = Math.max(-1, Math.min(1, x));
    this.lookY.target = Math.max(-1, Math.min(1, y));
  }

  /**
   * Advance the robot.
   *
   * @param seconds - Time since the previous call.
   * @returns The pose to draw.
   */
  step(seconds: number): Pose {
    this.clock += seconds;
    this.blinkLeft = Math.max(0, this.blinkLeft - seconds);
    this.waveLeft = Math.max(0, this.waveLeft - seconds);
    this.happyLeft = Math.max(0, this.happyLeft - seconds);
    this.fall(seconds);
    const before = this.place.value;
    const x = this.place.step(seconds);
    this.stride += Math.abs(x - before) * 0.3;
    this.tilt.target = this.place.velocity * 0.0022;
    this.sway.velocity -= (this.tilt.velocity * 8 + this.place.velocity * 0.4 + this.rise * 0.02) * seconds;
    this.right.target = this.waveLeft > 0 ? 0.85 + Math.sin(this.waveLeft * 15) * 0.22 : 0;
    this.left.target = this.lift > 0 ? 0.45 : 0;
    return {
      x,
      lift: this.lift,
      tilt: this.tilt.step(seconds),
      stretch: this.stretch.step(seconds),
      lookX: this.lookX.step(seconds),
      lookY: this.lookY.step(seconds),
      lid: this.blinkLeft > 0 ? lidOpening(1 - this.blinkLeft / this.blinkLength) : 1,
      left: this.left.step(seconds),
      right: this.right.step(seconds),
      stride: this.stride,
      walking: Math.min(1, Math.abs(this.place.velocity) / 14),
      sway: this.sway.step(seconds),
      happy: this.happyLeft > 0,
      clock: this.clock,
    };
  }

  /** Carry a jump through the air and squash on landing. */
  private fall(seconds: number): void {
    if (this.lift === 0 && this.rise <= 0) {
      return;
    }
    this.lift += this.rise * seconds;
    this.rise -= GRAVITY * seconds;
    if (this.lift <= 0) {
      this.stretch.velocity += this.rise * 0.016;
      this.lift = 0;
      this.rise = 0;
    }
  }
}
