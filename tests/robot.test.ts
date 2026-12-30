import assert from "node:assert/strict";
import { test } from "node:test";
import { lidOpening, RobotMotion, tintOf, type Pose } from "@/lib/robot";
import { SPRITES } from "@/lib/robot-pixel";

const FRAME = 1 / 60;

/** Run a robot for a while and collect its poses. */
function watch(robot: RobotMotion, seconds: number): Pose[] {
  return Array.from({ length: Math.round(seconds / FRAME) }, () => robot.step(FRAME));
}

test("eyes start open, close fully, and open again", () => {
  assert.equal(lidOpening(0), 1);
  assert.equal(lidOpening(0.45), 0);
  assert.equal(lidOpening(1), 1);
});

test("a blink holds the eyes shut long enough to notice", () => {
  const robot = new RobotMotion();
  robot.blink();
  const poses = watch(robot, 1);
  assert.ok(poses.filter(({ lid }) => lid < 0.25).length * FRAME > 0.18);
  assert.equal(poses.at(-1)?.lid, 1);
});

test("a hop leaves the ground, lands, and settles", () => {
  const robot = new RobotMotion();
  robot.hop();
  const poses = watch(robot, 3);
  assert.ok(Math.max(...poses.map(({ lift }) => lift)) > 15);
  assert.equal(poses.at(-1)?.lift, 0);
  assert.ok(Math.abs((poses.at(-1)?.stretch ?? 0) - 1) < 0.01);
});

test("a robot walks to where it is sent and stops", () => {
  const robot = new RobotMotion();
  robot.walk(20);
  const last = watch(robot, 4).at(-1);
  assert.ok(Math.abs((last?.x ?? 0) - 20) < 0.5);
  assert.ok((last?.walking ?? 1) < 0.05);
});

test("neighbouring robots have different colours", () => {
  for (let index = 0; index < 12; index += 1) {
    assert.notEqual(tintOf(index).shell, tintOf(index + 1).shell);
  }
});

test("every pixel sprite is a full rectangle of known letters", () => {
  SPRITES.forEach(({ rows }) => {
    const width = rows[0]?.length;
    rows.forEach((row) => {
      assert.equal(row.length, width);
      assert.match(row, /^[.hosgc]+$/);
    });
  });
});
