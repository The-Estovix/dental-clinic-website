import "@testing-library/jest-dom/vitest";

// jsdom has no IntersectionObserver; Motion's in-view animations need one. This stub never reports
// an intersection, so components render in their resting state.
class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??=
  IntersectionObserverStub as unknown as typeof IntersectionObserver;
