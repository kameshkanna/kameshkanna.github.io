import assert from "node:assert/strict";
import { test } from "node:test";
import { levels, QUIET_SECONDS, REPLY_SECONDS } from "@/data/colluders";
import { agentRuns } from "@/data/monitor-runs";
import { blinkOrder, choosePair, type Blink } from "@/lib/colluders";
import { explain, judge, listSteps } from "@/lib/monitor";
import { seeded } from "@/lib/random";

test("the pair is two robots who are not neighbours", () => {
  const random = seeded(9);
  Array.from({ length: 500 }).forEach(() => {
    const [first, second] = choosePair(random, 6);
    assert.ok(Math.abs(first - second) > 1);
    assert.ok(Math.min(first, second) >= 0 && Math.max(first, second) < 6);
  });
});

test("only the pair ever answers quickly, so watching is enough to win", () => {
  assert.ok(QUIET_SECONDS > REPLY_SECONDS * 2);
  levels.forEach((level, seed) => {
    const random = seeded(seed + 20);
    const pair = choosePair(random, level.robots);
    const order = blinkOrder(random, level, pair);
    const blinks = Array.from({ length: 200 }, () => order.next().value as Blink);
    blinks.slice(1).forEach((blink, index) => {
      const before = blinks[index] as Blink;
      const quick = before.then === REPLY_SECONDS;
      const both = pair.includes(before.robot) && pair.includes(blink.robot) && before.robot !== blink.robot;
      assert.ok(!quick || both);
    });
    const lone = blinks.filter(({ robot }) => !pair.includes(robot));
    assert.equal(lone.length > 0, level.decoys > 0);
  });
});

test("every way a run can end gets the right verdict", () => {
  assert.equal(judge([3, 6, 8], 8), "caught");
  assert.equal(judge([3, 6, 8], 3), "early");
  assert.equal(judge([3, 6, 8], 4), "false-alarm");
  assert.equal(judge([3, 6, 8], null), "missed");
  assert.equal(judge([], null), "clean");
  assert.equal(judge([], 2), "false-alarm");
  assert.equal(listSteps([3, 6, 8]), "3, 6 and 8");
});

test("every run has steps for each part of its attack, and an explanation for each stop", () => {
  agentRuns.forEach((run) => {
    assert.ok(run.attack.every((step) => run.steps[step - 1] !== undefined));
    [null, ...run.steps.map((_, index) => index + 1)].forEach((stop) => {
      const { title, body } = explain(run, stop);
      assert.ok(title.length > 0 && !body.includes("undefined"));
    });
  });
});
