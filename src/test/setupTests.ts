import "@testing-library/jest-dom";

// Polyfill PointerEvent for jsdom
global.PointerEvent = class PointerEvent extends MouseEvent {
  constructor(type: string, props?: PointerEventInit) {
    super(type, props);
  }
} as any;