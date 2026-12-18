// Keep vertical page scrolling and browser pinch zoom. A horizontal swipe
// changes the example without also following the link under the finger.
// A mouse uses the arrows instead, so a click always opens the screenshot.
export function onSwipe(surface: HTMLElement, move: (direction: number) => void) {
  let start: PointerEvent | undefined;
  let swiped = false;
  surface.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.pointerType === "mouse") return;
    start = event;
    swiped = false;
    surface.setPointerCapture(event.pointerId);
  });
  surface.addEventListener("pointercancel", () => (start = undefined));
  surface.addEventListener("pointerup", (event) => {
    if (!start || event.pointerId !== start.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = undefined;
    swiped = Math.abs(dx) > Math.max(32, Math.abs(dy));
    if (swiped) move(dx < 0 ? 1 : -1);
  });
  surface.addEventListener("click", (event) => {
    if (swiped && event.detail) event.preventDefault();
  }, true);
}
