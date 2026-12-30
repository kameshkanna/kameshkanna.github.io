import { fitCanvas } from "@/lib/dom";

export interface Surface {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
}

/** Opacity below which a cell is left empty. */
const FAINTEST = 96;

/** A canvas that turns whatever is drawn on it into hard-edged squares. */
export class PixelSheet {
  private readonly sheet = document.createElement("canvas");
  private readonly context: CanvasRenderingContext2D;

  /**
   * @param canvas - Where the result appears.
   * @param cell - Side of one square in CSS pixels.
   */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly cell = 3,
  ) {
    const context = this.sheet.getContext("2d", { willReadFrequently: true });
    if (!context) {
      throw new Error("This browser has no 2D canvas");
    }
    this.context = context;
  }

  /**
   * Draw one frame.
   *
   * @param paint - Draws in CSS pixels; the result is made of squares.
   * @returns The full-resolution surface, for anything that should stay smooth, such as words.
   */
  draw(paint: (surface: Surface) => void): Surface {
    const { cell, sheet, context } = this;
    const surface = fitCanvas(this.canvas);
    const { width, height } = surface;
    surface.context.clearRect(0, 0, width, height);
    const [across, down] = [Math.ceil(width / cell), Math.ceil(height / cell)];
    if (across === 0 || down === 0) {
      return surface;
    }
    if (sheet.width !== across || sheet.height !== down) {
      sheet.width = across;
      sheet.height = down;
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, across, down);
    context.scale(1 / cell, 1 / cell);
    paint({ context, width, height });
    this.harden(across, down);
    surface.context.imageSmoothingEnabled = false;
    surface.context.drawImage(sheet, 0, 0, across * cell, down * cell);
    return surface;
  }

  /** Make every cell either empty or solid. */
  private harden(across: number, down: number): void {
    const image = this.context.getImageData(0, 0, across, down);
    for (let index = 3; index < image.data.length; index += 4) {
      image.data[index] = (image.data[index] as number) < FAINTEST ? 0 : 255;
    }
    this.context.putImageData(image, 0, 0);
  }
}
