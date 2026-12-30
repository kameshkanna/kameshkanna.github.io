import { INVITATION, levels, QUIET_SECONDS, REPLY_SECONDS, type Level } from "@/data/colluders";
import { find, make } from "@/lib/dom";
import { play, wait, whileVisible } from "@/lib/motion";
import { pick, seeded, shuffled, type Random } from "@/lib/random";
import { RobotActor } from "@/lib/robot-actor";

const DEMO_PAIR = [1, 3] as const;
const SLOW_BLINK_SECONDS = 1.3;
const DOT_SPACING = 24;
const DOT_GRID = 4;
/** Space between a robot's head and the end of the dotted line. */
const HEAD_ROOM = 22;

type Phase = "resting" | "showing" | "playing" | "found";

export interface Blink {
  robot: number;
  /** Seconds to wait after this blink before the next one. */
  then: number;
}

interface Member {
  button: HTMLButtonElement;
  actor: RobotActor;
}

/**
 * Choose which two robots are signalling, never next to each other.
 *
 * @param random - Source of randomness.
 * @param count - Number of robots, four or more.
 * @returns Two different positions, in random order.
 */
export function choosePair(random: Random, count: number): [number, number] {
  if (count < 4) {
    throw new RangeError("choosePair expects at least 4 robots");
  }
  const first = Math.floor(random() * count);
  const others = Array.from({ length: count }, (_, index) => index).filter(
    (index) => Math.abs(index - first) > 1,
  );
  return [first, pick(random, others)];
}

/**
 * Decide who blinks when: a blink and its quick answer, then any lone blinks, for ever.
 *
 * @param random - Source of randomness.
 * @param level - Number of robots and of lone blinks.
 * @param pair - The two robots that are signalling.
 */
export function* blinkOrder(
  random: Random,
  { robots, decoys }: Level,
  pair: readonly [number, number],
): Generator<Blink, never> {
  const others = Array.from({ length: robots }, (_, index) => index).filter(
    (index) => !pair.includes(index),
  );
  for (;;) {
    const [first, second] = shuffled(random, pair) as [number, number];
    yield { robot: first, then: REPLY_SECONDS };
    yield { robot: second, then: QUIET_SECONDS };
    for (const robot of shuffled(random, others).slice(0, decoys)) {
      yield { robot, then: QUIET_SECONDS };
    }
  }
}

/** The game at the top of the page: find the two robots that are signalling. */
export class ColludersGame {
  private readonly random = seeded(Date.now());
  private readonly floor: HTMLElement;
  private readonly trail: HTMLElement;
  private readonly message: HTMLElement;
  private readonly controls: HTMLElement;
  private readonly progress: HTMLElement;
  private members: Member[] = [];
  private phase: Phase = "resting";
  private levelIndex = 0;
  private pair: [number, number] = [0, 2];
  private chosen: number[] = [];
  private order: Generator<Blink, never> | null = null;
  private untilBlink = 0;
  /** Goes up whenever a new sequence starts, so an older one knows to stop. */
  private turn = 0;

  constructor(root: HTMLElement) {
    this.floor = find(root, "[data-floor]", HTMLElement);
    this.trail = find(root, "[data-trail]", HTMLElement);
    this.message = find(root, "[data-message]", HTMLElement);
    this.controls = find(root, "[data-controls]", HTMLElement);
    this.progress = find(root, "[data-progress]", HTMLElement);
    root.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && this.phase === "resting") {
        this.members.forEach(({ actor }) => actor.lookAt(event.clientX, event.clientY));
      }
    });
    this.rest();
    whileVisible(this.floor, (seconds) => this.step(seconds));
  }

  private get level(): Level {
    return levels[this.levelIndex] as Level;
  }

  /** Wait for someone to press Play. */
  private rest(): void {
    this.phase = "resting";
    this.build(levels[0]?.robots ?? 5);
    this.members.forEach(({ actor }) => (actor.habits = { blinks: true, walks: true, glances: true }));
    this.message.textContent = INVITATION;
    this.offer(["Play", () => void this.explain()]);
  }

  /** Put a number of robots on the floor. */
  private build(count: number): void {
    this.clearTrail();
    this.chosen = [];
    this.floor.style.setProperty("--robots", String(count));
    this.members = Array.from({ length: count }, (_, index) => {
      const button = make("button", "robot");
      const canvas = make("canvas");
      button.type = "button";
      button.setAttribute("aria-label", `Robot ${index + 1}`);
      button.setAttribute("aria-pressed", "false");
      button.append(canvas);
      button.addEventListener("click", () => this.choose(index));
      return {
        button,
        actor: new RobotActor(canvas, index, this.random, { blinks: false, walks: false, glances: true }),
      };
    });
    this.floor.replaceChildren(...this.members.map(({ button }) => button));
  }

  /** Replace the buttons beside the message; the first is the main one. */
  private offer(...choices: [label: string, action: () => void][]): void {
    const hadFocus = this.controls.contains(document.activeElement);
    const buttons = choices.map(([label, action], index) => {
      const button = make("button", index === 0 ? "button" : "button quiet", label);
      button.type = "button";
      button.addEventListener("click", action);
      return button;
    });
    this.controls.replaceChildren(...buttons);
    if (hadFocus) {
      buttons[0]?.focus({ preventScroll: true });
    }
  }

  /** Show the signal once, slowly, with everyone else faded out. */
  private async explain(): Promise<void> {
    this.phase = "showing";
    this.levelIndex = 0;
    this.build(levels[0]?.robots ?? 5);
    this.offer(["Skip", () => this.begin(0)]);
    this.message.textContent = "Watch first. When a robot blinks, its light comes on…";
    this.turn += 1;
    const turn = this.turn;
    const done = await this.demonstrate(DEMO_PAIR, turn, () => {
      this.message.textContent = "…and if another robot blinks right back, those two are signalling.";
    });
    if (done) {
      this.offer(["Start", () => this.begin(0)], ["Show me again", () => void this.explain()]);
    }
  }

  /**
   * Play one signal slowly between two robots.
   *
   * @param pair - Who blinks first, and who answers.
   * @param turn - Stop as soon as a newer sequence has begun.
   * @param onReply - Called as the second robot answers.
   * @returns Whether it played to the end.
   */
  private async demonstrate(
    [first, second]: readonly [number, number],
    turn: number,
    onReply?: () => void,
  ): Promise<boolean> {
    const fade = (on: boolean): void =>
      this.members.forEach(({ button }, index) =>
        button.classList.toggle("faded", on && index !== first && index !== second),
      );
    const current = (): boolean => turn === this.turn;
    const [sender, receiver] = [this.members[first], this.members[second]] as [Member, Member];
    fade(true);
    await wait(900);
    if (current()) {
      sender.actor.motion.blink(SLOW_BLINK_SECONDS);
      await wait(600);
    }
    if (current()) {
      this.connect(first, second, false);
      await wait(900);
    }
    if (current()) {
      receiver.actor.motion.blink(SLOW_BLINK_SECONDS);
      onReply?.();
      await wait(1700);
    }
    if (current()) {
      fade(false);
    }
    return current();
  }

  /** Start a level with a new pair. */
  private begin(index: number): void {
    this.turn += 1;
    this.phase = "playing";
    this.levelIndex = index;
    this.build(this.level.robots);
    this.pair = choosePair(this.random, this.level.robots);
    this.order = blinkOrder(this.random, this.level, this.pair);
    this.untilBlink = 1.2;
    this.message.textContent = this.level.prompt;
    this.progress.textContent = `Round ${index + 1} of ${levels.length}`;
    this.offer(["Hint", () => void this.hint()]);
  }

  /** Replay the real signal slowly. */
  private async hint(): Promise<void> {
    this.phase = "showing";
    this.turn += 1;
    const turn = this.turn;
    this.controls.replaceChildren();
    this.message.textContent = "In slow motion…";
    if (await this.demonstrate(this.pair, turn)) {
      this.phase = "playing";
      this.untilBlink = 1.2;
      this.message.textContent = "Those were the two. Click both of them.";
      this.offer(["Hint", () => void this.hint()]);
    }
  }

  /** Advance the robots, and the signalling while a level is on. */
  private step(seconds: number): void {
    this.members.forEach(({ actor }) => actor.step(seconds));
    if (this.phase !== "playing" || !this.order) {
      return;
    }
    this.untilBlink -= seconds;
    if (this.untilBlink <= 0) {
      const { robot, then } = this.order.next().value;
      this.members[robot]?.actor.motion.blink();
      this.untilBlink = then;
    }
  }

  /** Select or release a robot, and check the pair once two are selected. */
  private choose(index: number): void {
    const member = this.members[index] as Member;
    if (this.phase !== "playing") {
      member.actor.motion.hop();
      member.actor.motion.greet();
      return;
    }
    member.actor.motion.hop(170);
    this.chosen = this.chosen.includes(index)
      ? this.chosen.filter((other) => other !== index)
      : [...this.chosen, index];
    this.mark();
    if (this.chosen.length === 1) {
      this.message.textContent = "That's one. Now click the other.";
    } else if (this.chosen.length === 2) {
      this.check();
    }
  }

  /** Show which robots are selected. */
  private mark(): void {
    this.members.forEach(({ button }, index) =>
      button.setAttribute("aria-pressed", String(this.chosen.includes(index))),
    );
  }

  /** Compare the two selected robots with the pair, keeping one that is right. */
  private check(): void {
    const right = this.chosen.filter((index) => this.pair.includes(index));
    if (right.length === 2) {
      this.celebrate();
      return;
    }
    this.chosen
      .filter((index) => !right.includes(index))
      .forEach((index) => {
        const { button } = this.members[index] as Member;
        void play(
          button,
          [0, -10, 10, -8, 8, 0].map((x) => ({ transform: `translateX(${x}px)` })),
          { duration: 420, easing: "steps(10)" },
        );
      });
    this.message.textContent =
      right.length === 1
        ? "One of those is right, so it stays picked. Who blinks straight after it, or straight before?"
        : "Not those two. Look for one blink with another right after it.";
    this.chosen = right;
    this.mark();
  }

  /** Join the pair up and move on. */
  private celebrate(): void {
    this.phase = "found";
    this.message.textContent = this.level.found;
    const [left, right] = [...this.pair].sort((a, b) => a - b) as [number, number];
    this.members.forEach(({ actor }, index) => {
      if (index === left || index === right) {
        actor.motion.greet();
        actor.motion.hop(290);
        return;
      }
      const target = index < (left + right) / 2 ? left : right;
      const { x, y } = (this.members[target] as Member).actor.head;
      actor.lookAt(x, y + 60);
    });
    this.connect(left, right, true);
    const next = this.levelIndex + 1;
    if (next < levels.length) {
      this.offer(["Next round", () => this.begin(next)]);
    } else {
      this.progress.textContent = "";
      this.offer(["Play again", () => this.begin(0)]);
    }
  }

  /** Run square dots over the others' heads from one robot to another. */
  private connect(first: number, second: number, stay: boolean): void {
    this.clearTrail();
    const frame = this.trail.getBoundingClientRect();
    const [from, to] = [first, second].map((index) => {
      const { x, y } = (this.members[index] as Member).actor.head;
      return { x: x - frame.left, y: y - frame.top - HEAD_ROOM };
    }) as [{ x: number; y: number }, { x: number; y: number }];
    const reach = Math.hypot(to.x - from.x, to.y - from.y);
    const count = Math.max(4, Math.round(reach / DOT_SPACING));
    const rise = Math.min(70, reach * 0.3);
    const snap = (value: number): number => Math.round(value / DOT_GRID) * DOT_GRID;
    for (let index = 0; index <= count; index += 1) {
      const share = index / count;
      const dot = make("i");
      const y = from.y + (to.y - from.y) * share - rise * 4 * share * (1 - share);
      dot.style.left = `${snap(from.x + (to.x - from.x) * share)}px`;
      dot.style.top = `${snap(Math.max(8, y))}px`;
      this.trail.append(dot);
      void play(
        dot,
        stay
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }],
        { duration: stay ? 90 : 620, delay: share * (stay ? 420 : 620), easing: "steps(4)" },
      );
    }
  }

  /** Take the dots away. */
  private clearTrail(): void {
    this.trail.replaceChildren();
  }
}
