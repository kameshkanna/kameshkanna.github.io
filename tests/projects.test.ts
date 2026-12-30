import assert from "node:assert/strict";
import { test } from "node:test";
import { readings } from "@/data/readings";
import { USABLE_MIB, speeds, squeezes } from "@/data/squeeze";
import { describeTrips } from "@/lib/chip";
import { SHELF, cratesFor, tripsFor } from "@/lib/crates";
import { sumUp } from "@/lib/guess";
import { leansUnderOnePush } from "@/lib/push";

test("every squeeze shrinks the model, and only the last one fits on the chip", () => {
  squeezes.slice(1).forEach(({ mib }, index) => assert.ok(mib < (squeezes[index]?.mib ?? 0)));
  assert.deepEqual(squeezes.map(({ mib }) => tripsFor(mib)), [7, 2, 1, 0]);
  assert.deepEqual(squeezes.map(({ mib }) => mib <= USABLE_MIB), [false, false, false, true]);
  assert.ok(cratesFor(squeezes[squeezes.length - 1]?.mib ?? Infinity) <= SHELF);
  assert.ok(speeds.chip > speeds.memory);
});

test("trips read naturally", () => {
  assert.equal(describeTrips(159.03), "7 trips to main memory for every single word.");
  assert.equal(describeTrips(29.43), "1 trip to main memory for every single word.");
  assert.match(describeTrips(15.59), /^No trips/);
});

test("each round has three different sentences and a verdict", () => {
  readings.forEach(({ note, answer, others, verdict }) => {
    assert.equal(new Set([answer, ...others]).size, 3);
    assert.ok(!note.includes(answer) && verdict.length > 0);
  });
  assert.match(sumUp(4).title, /^4 of 5/);
});

test("one push moves early layers far more than late ones", () => {
  const leans = leansUnderOnePush();
  leans.slice(1).forEach((lean, index) => assert.ok(lean < (leans[index] ?? 0)));
  assert.ok((leans[0] ?? 0) / (leans[leans.length - 1] ?? 1) > 50);
});
