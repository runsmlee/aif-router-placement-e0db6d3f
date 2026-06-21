import '@testing-library/jest-dom';
import { act } from 'react';
import * as React from 'react';

// React 19 compatibility: ensure act is available on React namespace
// for @testing-library/react 16.x which expects react-dom/test-utils.act
if (!(React as Record<string, unknown>).act) {
  (React as Record<string, unknown>).act = act;
}

// Polyfill matchMedia for jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

// Polyfill ResizeObserver for jsdom
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

window.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
