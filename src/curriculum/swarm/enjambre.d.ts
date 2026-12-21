export function createScene(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext): {
  draw(signals: Int8Array, time: number, angle: number): void;
  dispose(): void;
};
