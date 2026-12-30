import type { GameId } from "@/data/projects";
import { find } from "@/lib/dom";
import { play } from "@/lib/motion";

/** Loads each game's code the first time someone opens it. */
const STARTERS: Record<GameId, (root: HTMLElement) => Promise<unknown>> = {
  monitor: async (root) => new (await import("@/lib/monitor")).MonitorGame(root),
  guess: async (root) => new (await import("@/lib/guess")).GuessGame(root),
  chip: async (root) => new (await import("@/lib/chip")).ChipGame(root),
};

/** Whether a string names one of the games. */
function isGame(name: string | undefined): name is GameId {
  return name !== undefined && name in STARTERS;
}

/** Open each game in its window when its Play button is pressed. */
export function wireGames(): void {
  const started = new Set<GameId>();
  document.querySelectorAll<HTMLButtonElement>("[data-play]").forEach((button) => {
    const { play: game } = button.dataset;
    if (!isGame(game)) {
      throw new RangeError(`Unknown game "${game}"`);
    }
    const dialog = find(document, `#game-${game}`, HTMLDialogElement);
    find(dialog, "[data-close]", HTMLButtonElement).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
    button.addEventListener("click", () => {
      dialog.showModal();
      void play(
        dialog,
        [{ transform: "translateY(28px)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 240, easing: "steps(6)" },
      );
      if (!started.has(game)) {
        started.add(game);
        void STARTERS[game](dialog);
      }
    });
  });
}
