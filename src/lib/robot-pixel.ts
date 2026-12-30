import { BOARD, GROUND, INK, tintOf, type Pose, type Tint } from "@/lib/robot";

/** Cells along one side of the picture. */
const GRID = 26;
/** Drawing units along one side of a cell. */
export const CELL = BOARD / GRID;
const FLOOR = Math.round(GROUND / CELL);
/** Colour of a robot's lights while its eyes are shut. */
const LIT = "#ee5a2c";

interface Sprite {
  /** One string per row: h light, o shell, s shade, g light, c cheek. */
  rows: readonly string[];
  /** Columns of the two eyes and the row of their tops. */
  eyes: readonly [number, number, number];
  /** Rows above the body that belong to whatever stands on its head. */
  crown: number;
  /** Row of the shoulders. */
  shoulder: number;
}

export const SPRITES: readonly Sprite[] = [
  {
    rows: [
      ".......gg.......",
      "......gggg......",
      ".......gg.......",
      ".......ss.......",
      ".hhhhhhhhhhhhhh.",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hoooooooooooooos",
      "occoooooooooccos",
      "ooooooooooooooos",
      "ooooooossooooooo",
      ".ssssssssssssss.",
    ],
    eyes: [3, 11, 7],
    crown: 4,
    shoulder: 9,
  },
  {
    rows: [
      "gg........gg",
      "gg........gg",
      ".s........s.",
      ".hhhhhhhhhh.",
      "hooooooooooo",
      "hooooooooooo",
      "hooooooooooo",
      "hooooooooooo",
      "hooooooooooo",
      "hoooooooooos",
      "ccoooooooocc",
      "ooooooooooos",
      "oooossssooos",
      "ooooooooooos",
      "ooooggggooos",
      ".ssssssssss.",
    ],
    eyes: [2, 8, 7],
    crown: 3,
    shoulder: 10,
  },
  {
    rows: [
      ".....ggg..ggg.....",
      "......gggggg......",
      "........ss........",
      "..hhhhhhhhhhhhhh..",
      ".hooooooooooooooo.",
      "hooooooooooooooooo",
      "hooooooooooooooooo",
      "hooooooooooooooooo",
      "hoooooooooooooooos",
      "occoooooooooooccos",
      "ooooooosssooooooos",
      ".ssssssssssssssss.",
    ],
    eyes: [4, 12, 6],
    crown: 3,
    shoulder: 8,
  },
  {
    rows: [
      ".......gg.......",
      ".......ss.......",
      ".....hhhhhh.....",
      "...hhoooooooo...",
      "..hoooooooooooo.",
      ".hooooooooooooo.",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hoooooooooooooos",
      "occoooooooooccos",
      "ssssssssssssssss",
      "sgssgssgssgssgss",
      ".ssssssssssssss.",
    ],
    eyes: [4, 10, 7],
    crown: 2,
    shoulder: 10,
  },
  {
    rows: [
      ".hh..........hh.",
      "hggo........oggo",
      "hgoohhhhhhhhoogo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hoooooooooooooos",
      "occoooooooooccos",
      "ooooooossoooooos",
      "ooooooooooooooos",
      ".ssssssssssssss.",
    ],
    eyes: [3, 11, 5],
    crown: 0,
    shoulder: 8,
  },
  {
    rows: [
      "..gg........gg..",
      "..gg........gg..",
      "....s......s....",
      ".....ss..ss.....",
      "hhhhhhhhhhhhhhhh",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hooooooooooooooo",
      "hoooooooooooooos",
      "occoooooooooccos",
      "ooooooossoooooos",
      "ooooooooooooooos",
      "ssssssssssssssss",
    ],
    eyes: [3, 11, 7],
    crown: 4,
    shoulder: 9,
  },
];

/** Fill cells of the picture; fractions are allowed for the faint shadow only. */
type Fill = (column: number, row: number, width: number, height: number, colour: string) => void;

/** Colours for the letters of a sprite. */
function inkFor(tint: Tint, lit: boolean): Record<string, string> {
  return { h: tint.light, o: tint.shell, s: tint.shade, g: lit ? LIT : tint.glow, c: "#ec9c8a" };
}

/** Draw one eye: open with a glint, half shut, a closed line, or a happy arch. */
function drawEye(fill: Fill, column: number, row: number, { lid, happy }: Pose): void {
  if (happy) {
    fill(column - 1, row + 1, 1, 1, INK);
    fill(column, row, 2, 1, INK);
    fill(column + 2, row + 1, 1, 1, INK);
  } else if (lid > 0.7) {
    fill(column, row, 2, 3, INK);
    fill(column, row, 1, 1, "#ffffff");
  } else if (lid > 0.3) {
    fill(column, row + 1, 2, 2, INK);
  } else {
    fill(column - 1, row + 2, 4, 1, INK);
  }
}

/** Draw one arm in one of three positions. */
function drawArm(fill: Fill, edge: number, row: number, side: -1 | 1, raise: number, tint: Tint): void {
  const near = side < 0 ? edge - 2 : edge;
  if (raise < 0.3) {
    fill(near, row, 2, 2, tint.shade);
  } else if (raise < 0.8) {
    fill(side < 0 ? edge - 3 : edge, row - 1, 3, 2, tint.shade);
  } else {
    fill(near, row - 1, 2, 2, tint.shade);
    fill(near + side, row - 4, 2, 3, tint.shade);
  }
}

/** How far down its board the top of a robot's head is, from 0 to 1. */
export function headTop(index: number): number {
  const { rows } = SPRITES[index % SPRITES.length] as Sprite;
  return (FLOOR - 2 - rows.length) / GRID;
}

/**
 * Draw a robot whose parts move a whole cell at a time.
 *
 * @param context - Scaled so that the robot's board is `BOARD` units square.
 * @param index - Which robot.
 * @param pose - What it is doing.
 */
export function paintRobot(context: CanvasRenderingContext2D, index: number, pose: Pose): void {
  const sprite = SPRITES[index % SPRITES.length] as Sprite;
  const tint = tintOf(index);
  const letters = inkFor(tint, pose.lid < 0.6 && !pose.happy);
  const width = (sprite.rows[0] as string).length;
  const { a: scale, e: originX, f: originY } = context.getTransform();
  const size = Math.max(1, Math.round(CELL * scale));
  const slack = (GRID * (CELL * scale - size)) / 2;
  context.setTransform(1, 0, 0, 1, Math.round(originX + slack), Math.round(originY + slack * 2));
  const fill: Fill = (column, row, across, down, colour) => {
    context.fillStyle = colour;
    context.fillRect(Math.round(column) * size, Math.round(row) * size, across * size, down * size);
  };
  const left = Math.round((GRID - width) / 2 + pose.x / CELL);
  const lift = Math.round(pose.lift / CELL);
  const stepping = pose.walking > 0.25;
  const beat = Math.sin(pose.stride) > 0;
  const crouch = pose.stretch < 0.93 ? 1 : 0;
  const breath = !stepping && Math.sin(pose.clock * 2.4) > 0.55 ? 1 : 0;
  const top = FLOOR - 2 - sprite.rows.length - lift + Math.max(crouch, breath) - (stepping && beat ? 1 : 0);

  context.globalAlpha = 0.12;
  fill(left + 1 + Math.min(3, lift), FLOOR, width - 2 - Math.min(3, lift) * 2, 1, INK);
  context.globalAlpha = 1;

  const legs = FLOOR - 3 - lift;
  [Math.round(width * 0.2), width - Math.round(width * 0.2) - 3].forEach((offset, leg) => {
    const raised = stepping && beat === (leg === 0) ? 1 : 0;
    fill(left + offset, legs, 3, 3 - raised, tint.shade);
  });
  drawArm(fill, left, top + sprite.shoulder, -1, pose.left, tint);
  drawArm(fill, left + width, top + sprite.shoulder, 1, pose.right, tint);

  const lean = Math.max(-1, Math.min(1, Math.round(pose.sway * 3)));
  sprite.rows.forEach((row, line) => {
    const shift = line < sprite.crown - 1 ? lean : 0;
    for (let column = 0; column < row.length; column += 1) {
      const colour = letters[row[column] as string];
      if (colour) {
        fill(left + column + shift, top + line, 1, 1, colour);
      }
    }
  });
  const [first, second, row] = sprite.eyes;
  const [glanceX, glanceY] = [Math.round(pose.lookX * 1.3), Math.round(pose.lookY * 0.9)];
  drawEye(fill, left + first + glanceX, top + row + glanceY, pose);
  drawEye(fill, left + second + glanceX, top + row + glanceY, pose);
}
