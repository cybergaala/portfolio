// Windows 3.1-style "zoom rect": a bare outline grows in steps from `from` (or shrinks back to `to` on close).
let active: (() => void) | null = null;

document.addEventListener('astro:before-preparation', () => active?.());
document.addEventListener('astro:before-swap', () => active?.());

export const isZooming = () => active !== null;

const rectOf = (el: Element | null, fallback: DOMRect) => {
  const r = el?.getBoundingClientRect();
  return r && (r.width || r.height)
    ? r
    : new DOMRect(fallback.left + fallback.width / 2, fallback.top + fallback.height / 2, 0, 0);
};

function animate(start: DOMRect, end: DOMRect, onDone?: () => void) {
  const box = document.body.appendChild(document.createElement('div'));
  box.className = 'zoom-rect';
  const steps = 8;
  let i = 1;
  const draw = () => {
    const t = i++ / steps;
    const at = (a: number, b: number) => `${a + (b - a) * t}px`;
    Object.assign(box.style, {
      left: at(start.left, end.left),
      top: at(start.top, end.top),
      width: at(start.width, end.width),
      height: at(start.height, end.height),
    });
  };
  const stop = () => {
    clearInterval(tick);
    box.remove();
    active = null;
  };
  draw();
  // setInterval, not CSS transitions: the jumpy steps are the point
  const tick = setInterval(() => {
    if (i > steps) {
      stop();
      onDone?.();
      return;
    }
    draw();
  }, 35);
  active = stop;
}

export function zoomOpen(dialog: HTMLDialogElement, from: Element | null, onOpen?: () => void) {
  if (active) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dialog.showModal();
    onOpen?.();
    return true;
  }
  // measure the final box; nothing paints between show and close
  dialog.showModal();
  const to = dialog.getBoundingClientRect();
  dialog.close();
  animate(rectOf(from, to), to, () => {
    dialog.showModal();
    onOpen?.();
  });
  return true;
}

export function zoomClose(dialog: HTMLDialogElement, to: Element | null) {
  if (active || !dialog.open) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dialog.close();
  const start = dialog.getBoundingClientRect();
  const end = rectOf(to, start);
  dialog.close();
  animate(start, end);
}
