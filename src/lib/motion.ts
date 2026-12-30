const MAX_FRAME_SECONDS = 1 / 30;
const SPRING_STEP_SECONDS = 1 / 240;

/** A damped spring that chases `target`; call `step` once per frame. */
export class Spring {
  velocity = 0;
  target: number;

  constructor(
    public value: number,
    private readonly stiffness: number,
    private readonly damping: number,
  ) {
    this.target = value;
  }

  /**
   * Advance the spring.
   *
   * @param seconds - Time since the previous call.
   * @returns The new value.
   */
  step(seconds: number): number {
    for (let left = seconds; left > 0; left -= SPRING_STEP_SECONDS) {
      const slice = Math.min(left, SPRING_STEP_SECONDS);
      const pull = (this.target - this.value) * this.stiffness - this.velocity * this.damping;
      this.velocity += pull * slice;
      this.value += this.velocity * slice;
    }
    return this.value;
  }
}

/** Whether the visitor has asked their system for less motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Call `frame` on every animation frame while `element` is on screen.
 *
 * @param element - Element whose visibility starts and stops the loop.
 * @param frame - Receives the seconds since the last frame, capped after a pause, and the clock.
 */
export function whileVisible(
  element: Element,
  frame: (seconds: number, now: number) => void,
): void {
  let handle = 0;
  let previous = 0;
  const loop = (now: number): void => {
    const seconds = Math.min((now - previous) / 1000, MAX_FRAME_SECONDS);
    previous = now;
    frame(seconds, now / 1000);
    handle = requestAnimationFrame(loop);
  };
  new IntersectionObserver((entries) => {
    const visible = entries.some((entry) => entry.isIntersecting);
    if (visible && handle === 0) {
      previous = performance.now();
      handle = requestAnimationFrame(loop);
    } else if (!visible && handle !== 0) {
      cancelAnimationFrame(handle);
      handle = 0;
    }
  }).observe(element);
}

/** Resolve after a number of milliseconds. */
export function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Play a one-off animation, or jump to its end when motion is reduced.
 *
 * @param element - Element to animate.
 * @param frames - Web Animations keyframes.
 * @param options - Web Animations timing.
 * @returns A promise that resolves when the element has arrived.
 */
export async function play(
  element: Element,
  frames: Keyframe[],
  options: KeyframeAnimationOptions,
): Promise<void> {
  const timing = prefersReducedMotion() ? { ...options, duration: 1, delay: 0 } : options;
  await element.animate(frames, { fill: "both", ...timing }).finished;
}
