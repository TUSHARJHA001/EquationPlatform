// Global test setup for Equation Playground V3

// Provide a minimal window.matchMedia stub
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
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

// Stub ResizeObserver
(window as unknown as Record<string, unknown>)["ResizeObserver"] =
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

// Stub canvas context
HTMLCanvasElement.prototype.getContext = () => null;
