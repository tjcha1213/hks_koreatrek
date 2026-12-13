import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { scrollToNavigationTarget } from "../lib/navigation";

function browser(t: TestContext, headerHeight: number) {
  const scrolls: unknown[] = [],
    focuses: unknown[] = [];
  const target = {
    getBoundingClientRect: () => ({ top: 240 }),
    hasAttribute: () => false,
    setAttribute: () => {},
    focus: (options: unknown) => focuses.push(options),
  };
  const documentStub = {
    documentElement: { style: { setProperty: () => {} } },
    querySelector: (selector: string) =>
      selector === ".site-header"
        ? { getBoundingClientRect: () => ({ height: headerHeight }) }
        : target,
    getElementById: (id: string) =>
      ["itinerary", "지도"].includes(id) ? target : null,
  };
  const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
  );
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "document", {
    value: documentStub,
    configurable: true,
  });
  Object.defineProperty(globalThis, "window", {
    value: {
      scrollY: 600,
      scrollTo: (options: unknown) => scrolls.push(options),
    },
    configurable: true,
  });
  t.after(() => {
    if (originalDocument)
      Object.defineProperty(globalThis, "document", originalDocument);
    else Reflect.deleteProperty(globalThis, "document");
    if (originalWindow)
      Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
  });
  return { scrolls, focuses };
}

test("page navigation resets to the exact top and focuses content without a second scroll", (t) => {
  const { scrolls, focuses } = browser(t, 106);
  assert.equal(scrollToNavigationTarget(""), true);
  assert.deepEqual(scrolls, [{ top: 0, left: 0, behavior: "instant" }]);
  assert.deepEqual(focuses, [{ preventScroll: true }]);
});
test("desktop and mobile section navigation account for actual sticky header height", (t) => {
  const { scrolls } = browser(t, 80);
  assert.equal(scrollToNavigationTarget("#itinerary"), true);
  assert.deepEqual(scrolls, [{ top: 760, left: 0, behavior: "instant" }]);
  // Re-selecting the current anchor still explicitly scrolls.
  scrollToNavigationTarget("#itinerary");
  assert.equal(scrolls.length, 2);
});
test("encoded anchors resolve, while missing or malformed anchors do not move focus", (t) => {
  const { scrolls, focuses } = browser(t, 106);
  assert.equal(scrollToNavigationTarget("#%EC%A7%80%EB%8F%84"), true);
  assert.deepEqual(scrolls, [{ top: 734, left: 0, behavior: "instant" }]);
  assert.equal(scrollToNavigationTarget("#missing"), false);
  assert.equal(scrollToNavigationTarget("#%ZZ"), false);
  assert.equal(scrolls.length, 1);
  assert.equal(focuses.length, 1);
});
