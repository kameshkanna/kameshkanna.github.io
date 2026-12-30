import { readings, rebuilt, type Reading } from "@/data/readings";
import { find, make } from "@/lib/dom";
import { prefersReducedMotion, wait, whileVisible } from "@/lib/motion";
import { seeded, shuffled, type Random } from "@/lib/random";
import { RobotActor } from "@/lib/robot-actor";
import { PIXEL, SceneSheet, drawNumbers } from "@/lib/scene";

const DESCRIBER_LOOK = 2;
const WORD_MILLISECONDS = 45;
const FRAME_SECONDS = 1 / 12;
const ROWS = 6;
/** Seconds the numbers take to settle at the start of a round. */
const SETTLE_SECONDS = 0.9;

/** Sum up a finished game, and compare it with the model that plays it for real. */
export function sumUp(right: number): { title: string; body: string } {
  return {
    title: `${right} of ${readings.length} on your first try`,
    body: `My second model plays this too. From the note alone it rebuilds the numbers, and out of ${rebuilt.among} texts it lands on the right one ${rebuilt.percent}% of the time.`,
  };
}

/** The game where the visitor works out what a model was reading from a description of its activation. */
export class GuessGame {
  private readonly random: Random = seeded(Date.now());
  private readonly sentence: HTMLElement;
  private readonly note: HTMLElement;
  private readonly choices: HTMLElement;
  private readonly count: HTMLElement;
  private readonly title: HTMLElement;
  private readonly after: HTMLElement;
  private readonly next: HTMLButtonElement;
  private readonly robot: RobotActor;
  private readonly sheet: SceneSheet;
  private readonly numbers: HTMLCanvasElement;
  private round = 0;
  private right = 0;
  private firstTry = true;
  private age = 0;
  private owed = 0;
  private finished = false;

  constructor(root: HTMLElement) {
    this.sentence = find(root, "[data-sentence]", HTMLElement);
    this.note = find(root, "[data-note]", HTMLElement);
    this.choices = find(root, "[data-choices]", HTMLElement);
    this.count = find(root, "[data-count]", HTMLElement);
    this.title = find(root, "[data-title]", HTMLElement);
    this.after = find(root, "[data-after]", HTMLElement);
    this.next = find(root, "[data-next]", HTMLButtonElement);
    this.numbers = find(root, "[data-numbers]", HTMLCanvasElement);
    this.sheet = new SceneSheet(this.numbers);
    this.robot = new RobotActor(find(root, ".robot canvas", HTMLCanvasElement), DESCRIBER_LOOK);
    this.next.addEventListener("click", () => this.advance());
    whileVisible(this.numbers, (seconds) => this.step(seconds));
    this.begin(0);
  }

  private get reading(): Reading {
    return readings[this.round] as Reading;
  }

  /** Show a round's note and three sentences to choose from. */
  private begin(round: number): void {
    const { answer, others } = readings[round] as Reading;
    this.round = round;
    this.right = round === 0 ? 0 : this.right;
    this.firstTry = true;
    this.finished = false;
    this.age = 0;
    this.owed = FRAME_SECONDS;
    this.sentence.textContent = "?";
    this.sentence.classList.remove("known");
    this.count.textContent = `${round + 1} of ${readings.length}`;
    this.title.textContent = "Which sentence was it?";
    this.after.textContent = "";
    this.next.hidden = true;
    this.choices.hidden = false;
    this.choices.replaceChildren(
      ...shuffled(this.random, [answer, ...others]).map((option) => {
        const button = make("button", "choice notched", option);
        button.type = "button";
        button.addEventListener("click", () => this.guess(button, option));
        return button;
      }),
    );
    void this.dictate(round);
  }

  /** Write the describer's note a word at a time. */
  private async dictate(round: number): Promise<void> {
    const { note } = readings[round] as Reading;
    this.note.setAttribute("aria-label", note);
    this.note.textContent = "";
    await wait(prefersReducedMotion() ? 0 : SETTLE_SECONDS * 1000);
    for (const word of note.split(/(?<=\s)/)) {
      if (this.round !== round || this.note.textContent === note) {
        return;
      }
      this.note.textContent += word;
      this.robot.motion.gaze(-0.6 + (this.note.textContent.length % 40) / 30, 0.4);
      await wait(prefersReducedMotion() ? 0 : WORD_MILLISECONDS);
    }
  }

  /** Check a pick; a wrong one is crossed out and the visitor tries again. */
  private guess(button: HTMLButtonElement, option: string): void {
    const { answer, verdict, note } = this.reading;
    if (option !== answer) {
      this.firstTry = false;
      button.disabled = true;
      button.classList.add("wrong");
      this.after.textContent = "Not that one. Have another look at the note.";
      this.robot.motion.blink(0.9);
      return;
    }
    this.right += this.firstTry ? 1 : 0;
    this.note.textContent = note;
    this.sentence.textContent = answer;
    this.sentence.classList.add("known");
    button.classList.add("right");
    this.choices.querySelectorAll("button").forEach((other) => (other.disabled = true));
    this.title.textContent = "That's the one";
    this.after.textContent = verdict;
    this.next.textContent = this.round === readings.length - 1 ? "See how you did" : "Next one";
    this.next.hidden = false;
    this.next.focus({ preventScroll: true });
    this.robot.motion.greet();
    this.robot.motion.hop();
  }

  /** Go to the next round, the summary, or back to the start. */
  private advance(): void {
    if (this.finished) {
      this.begin(0);
    } else if (this.round < readings.length - 1) {
      this.begin(this.round + 1);
    } else {
      const { title, body } = sumUp(this.right);
      this.finished = true;
      this.count.textContent = "";
      this.title.textContent = title;
      this.after.textContent = body;
      this.choices.hidden = true;
      this.next.textContent = "Play again";
      this.robot.motion.greet();
    }
  }

  /** Move the robot, and flicker the numbers until they settle. */
  private step(seconds: number): void {
    this.robot.step(seconds);
    this.owed += seconds;
    if (this.owed < FRAME_SECONDS) {
      return;
    }
    this.age += this.owed;
    this.owed = 0;
    const settled = prefersReducedMotion() || this.age > SETTLE_SECONDS;
    const random = seeded(settled ? this.round + 40 : Math.floor(this.age * 12) + 90);
    this.sheet.draw(
      (scene) => {
        const size = Math.floor(scene.height / ROWS / PIXEL - 0.5) * PIXEL;
        const columns = Math.floor((scene.width - PIXEL * 2) / size);
        const values = Array.from({ length: columns * ROWS }, () => random());
        drawNumbers(scene, PIXEL, PIXEL, columns, size, values);
      },
      this.age,
      seconds,
    );
  }
}
