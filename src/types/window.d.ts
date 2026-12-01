import type Lenis from "lenis";

export {};

declare global {
  interface Window {
    __restoreY?: number;
    __lenis?: Lenis;
  }
}
