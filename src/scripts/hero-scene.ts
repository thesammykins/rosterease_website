import { phoneMotion } from "./hero-rotation";

export function mountHeroScene(host: HTMLElement) {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "")) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const phones = [...host.querySelectorAll<HTMLElement>(".re-phone")];
  const screens = [...host.querySelectorAll<HTMLImageElement>(".re-hero-screen")];
  const shadows = [...host.querySelectorAll<HTMLElement>(".re-phone-shadow")];
  const buttons = [...host.querySelectorAll("button")];
  let visible = false;
  let surfaces: Promise<void> | undefined;
  let listeners: AbortController | undefined;
  let frame = 0;

  // The front is the page image. Only fetch the model's other faces for motion.
  async function prepare() {
    const layers = phones.map((phone) => document.importNode(phone.querySelector("template")!.content, true));
    await Promise.all(layers.flatMap((layer) => [...layer.querySelectorAll("img")].map((image) => image.decode())));
    phones.forEach((phone, index) => phone.append(layers[index]));
  }

  async function sync() {
    if (!visible || document.hidden || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      listeners?.abort();
      listeners = undefined;
      for (const layer of [...phones, ...shadows]) layer.style.removeProperty("transform");
      for (const phone of phones) phone.removeAttribute("data-back");
      delete host.dataset.scene;
      host.dataset.renderState = "suspended";
      return;
    }
    if (listeners || screens.some((screen) => !screen.complete || !screen.naturalWidth)) return;
    listeners = new AbortController();
    const { signal } = listeners;
    try {
      surfaces ??= prepare();
      await surfaces;
    } catch (error) {
      console.info("3D hero unavailable; retaining static screenshots.", error);
      return;
    }
    if (signal.aborted) return;

    const motion = phoneMotion(buttons, wake, signal);
    let lastRender = performance.now();
    function render(now: number) {
      const moving = motion.advance(Math.min(0.08, (now - lastRender) / 1000));
      lastRender = now;
      phones.forEach((phone, index) => {
        const { x, y, pitch, roll, yaw } = motion.pose(index);
        const facing = Math.cos(yaw);
        const position = `translate(${x}em, ${y}em) rotate(${roll}rad)`;
        // WebKit's software renderer can paint the rim over both faces.
        phone.toggleAttribute("data-back", facing < 0);
        phone.style.transform = `${position} rotateY(${yaw}rad) rotateX(${pitch}rad)`;
        shadows[index].style.transform = `${position} scaleX(${0.17 + 0.83 * Math.abs(facing)})`;
      });
      frame = moving ? requestAnimationFrame(render) : 0;
      if (!moving) host.dataset.renderState = "idle";
    }
    function wake() {
      if (frame) return;
      lastRender = performance.now();
      host.dataset.renderState = "active";
      frame = requestAnimationFrame(render);
    }
    render(lastRender);
    host.dataset.scene = "ready";
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  // A resize can replace a responsive source mid-load and abort its decode().
  for (const screen of screens) screen.addEventListener("load", sync);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
}
