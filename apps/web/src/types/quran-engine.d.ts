declare module '@quran.ws/engine' {
  export const wasmUrl: URL
  export const T: { word(index: number): unknown }
  export const LAYER: { SELECTION: number }
  export const DEFAULTS: { ASPECT_SLACK: number }
  export function rgba(color: string, alpha: number): string
  export const QvpEngine: { init(bytes: Uint8Array): Promise<any> }
  export const CanvasRenderer: new (canvas: HTMLCanvasElement) => any
}
