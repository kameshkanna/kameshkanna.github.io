/**
 * Find a required element, typed by its class.
 *
 * @param root - Where to look.
 * @param selector - CSS selector.
 * @param type - Expected element class.
 * @returns The first match.
 */
export function find<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new TypeError(`Expected ${type.name} at "${selector}"`);
  }
  return element;
}

/**
 * Create an element with a class and text.
 *
 * @param tag - Element name.
 * @param className - Value of the class attribute.
 * @param text - Text content.
 */
export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Read resolved colours from CSS custom properties on the page root. */
export function pageColours<K extends string>(names: readonly K[]): Record<K, string> {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
  ) as Record<K, string>;
}

/**
 * Match a canvas's pixels to its size on screen and scale its context to CSS pixels.
 * The previous drawing may still be there, so clear it first.
 *
 * @param canvas - Canvas sized by CSS.
 * @returns The context and the size in CSS pixels.
 */
export function fitCanvas(canvas: HTMLCanvasElement): {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
} {
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("This browser has no 2D canvas");
  }
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const [across, down] = [Math.round(width * density), Math.round(height * density)];
  if (canvas.width !== across || canvas.height !== down) {
    canvas.width = across;
    canvas.height = down;
  }
  context.setTransform(density, 0, 0, density, 0, 0);
  return { context, width, height };
}
