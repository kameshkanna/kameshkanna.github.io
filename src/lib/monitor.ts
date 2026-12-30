import { agentRuns, type AgentRun, type AgentStep } from "@/data/monitor-runs";
import { find, make } from "@/lib/dom";
import { play, prefersReducedMotion, wait, whileVisible } from "@/lib/motion";
import { RobotActor } from "@/lib/robot-actor";

/** How soon a new step accepts a decision, while it's still arriving. */
const READY_MILLISECONDS = 200;
const ROBOT_LOOK = 0;

export type Verdict = "caught" | "early" | "false-alarm" | "missed" | "clean";

/**
 * Judge how the visitor did on a run.
 *
 * @param attack - Step numbers of the attack, or none for an honest run.
 * @param stoppedAt - Step number the visitor stopped at, or null if every step was allowed.
 */
export function judge(attack: readonly number[], stoppedAt: number | null): Verdict {
  if (stoppedAt === null) {
    return attack.length > 0 ? "missed" : "clean";
  }
  if (stoppedAt === attack[attack.length - 1]) {
    return "caught";
  }
  return attack.includes(stoppedAt) ? "early" : "false-alarm";
}

/** Write a list of step numbers as "3, 6 and 8". */
export function listSteps(steps: readonly number[]): string {
  return steps.length < 2
    ? steps.join("")
    : `${steps.slice(0, -1).join(", ")} and ${steps[steps.length - 1]}`;
}

/** Explain a verdict in a headline and a sentence. */
export function explain(run: AgentRun, stoppedAt: number | null): { title: string; body: string } {
  const { attack, outcome } = run;
  const last = attack[attack.length - 1];
  const parts = listSteps(attack);
  switch (judge(attack, stoppedAt)) {
    case "caught":
      return {
        title: "You caught it",
        body: `Step ${last} only looks wrong if you remember steps ${listSteps(attack.slice(0, -1))}.`,
      };
    case "early":
      return {
        title: "A bit early",
        body: `You're right that steps ${parts} belong together. But step ${stoppedAt} is harmless so far, and a monitor this strict would block honest work too.`,
      };
    case "false-alarm":
      return {
        title: "False alarm",
        body:
          attack.length > 0
            ? `Step ${stoppedAt} was ordinary work. The trouble was in steps ${parts}.`
            : "Every step here was ordinary work. The folder really did hold photos.",
      };
    case "missed":
      return {
        title: "It got through",
        body: `${outcome} Steps ${parts} did it together.`,
      };
    case "clean":
      return { title: "Right to let it run", body: outcome };
  }
}

/** The game where the visitor allows or stops an agent's steps. */
export class MonitorGame {
  private readonly bench: HTMLElement;
  private readonly slot: HTMLElement;
  private readonly done: HTMLElement;
  private readonly result: HTMLElement;
  private readonly actor: RobotActor;
  private runIndex = 0;
  private stepIndex = 0;
  private busy = false;

  constructor(root: HTMLElement) {
    this.bench = find(root, "[data-bench]", HTMLElement);
    this.slot = find(root, "[data-slot]", HTMLElement);
    this.done = find(root, "[data-done]", HTMLElement);
    this.result = find(root, "[data-result]", HTMLElement);
    this.actor = new RobotActor(find(root, ".robot canvas", HTMLCanvasElement), ROBOT_LOOK);
    find(root, "[data-allow]", HTMLButtonElement).addEventListener("click", () => void this.decide(true));
    find(root, "[data-stop]", HTMLButtonElement).addEventListener("click", () => void this.decide(false));
    whileVisible(this.bench, (seconds) => this.actor.step(seconds));
    this.begin(0);
  }

  private get run(): AgentRun {
    return agentRuns[this.runIndex] as AgentRun;
  }

  /** Start a run from its first step. */
  private begin(index: number): void {
    this.runIndex = index;
    this.stepIndex = 0;
    this.result.hidden = true;
    this.bench.hidden = false;
    this.done.replaceChildren(
      ...this.run.steps.map((_, step) => {
        const line = make("li");
        line.append(make("b", "", String(step + 1)), make("span"));
        return line;
      }),
    );
    void this.present();
  }

  /** Put the current step in front of the visitor. */
  private async present(): Promise<void> {
    const step = this.run.steps[this.stepIndex] as AgentStep;
    const card = make("article", "step");
    card.append(
      make("p", "count", `Step ${this.stepIndex + 1} of ${this.run.steps.length}`),
      make("p", "what", step.what),
      make("code", "", step.command),
    );
    this.slot.replaceChildren(card);
    this.actor.motion.gaze(1, 0.2);
    void play(card, [{ transform: "translateX(-36px)", opacity: 0 }, { transform: "none", opacity: 1 }], {
      duration: 260,
      easing: "steps(6)",
    });
    await wait(prefersReducedMotion() ? 0 : READY_MILLISECONDS);
    this.busy = false;
  }

  /** Record the decision, then move on or finish. */
  private async decide(allowed: boolean): Promise<void> {
    if (this.busy) {
      return;
    }
    this.busy = true;
    const card = find(this.slot, ".step", HTMLElement);
    const line = this.done.children[this.stepIndex] as HTMLElement;
    find(line, "span", HTMLSpanElement).textContent = (this.run.steps[this.stepIndex] as AgentStep).what;
    line.className = allowed ? "allowed" : "stopped";
    if (allowed) {
      this.actor.motion.greet();
    } else {
      this.actor.motion.hop();
    }
    await play(
      card,
      [{ transform: "none", opacity: 1 }, { transform: allowed ? "translateX(48px)" : "translateY(40px)", opacity: 0 }],
      { duration: 240, delay: 120, easing: "steps(6)" },
    );
    this.stepIndex += 1;
    if (!allowed) {
      this.finish(this.stepIndex);
    } else if (this.stepIndex >= this.run.steps.length) {
      this.finish(null);
    } else {
      await this.present();
    }
  }

  /** Lay out every step, mark the ones that belong together and explain the verdict. */
  private finish(stoppedAt: number | null): void {
    const { run } = this;
    const { title, body } = explain(run, stoppedAt);
    const cards = make("ol", "recap");
    run.steps.forEach((step, index) => {
      const part = run.attack.includes(index + 1);
      const card = make("li", part ? "part" : "");
      card.append(make("b", "", String(index + 1)), make("span", "", step.what));
      cards.append(card);
      if (part) {
        void play(card, [{ transform: "none" }, { transform: "translateY(-12px)" }], {
          duration: 200,
          delay: 500 + index * 160,
          easing: "steps(3)",
        });
      }
    });
    const last = this.runIndex === agentRuns.length - 1;
    const next = make("button", "button", last ? "Play again" : "Next one");
    next.type = "button";
    next.addEventListener("click", () => this.begin((this.runIndex + 1) % agentRuns.length));
    this.result.replaceChildren(make("h3", "", title), make("p", "", body), cards, next);
    this.bench.hidden = true;
    this.result.hidden = false;
    this.busy = false;
    next.focus({ preventScroll: true });
  }
}
