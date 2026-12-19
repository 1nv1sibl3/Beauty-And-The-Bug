import type { CampusEvent } from "./events";
import { audio } from "./sound";

export type Flight = {
  cancel: () => void;
  release: () => void;
  finished: Promise<void>;
  rewind: () => Promise<void>;
};
const ns = "http://www.w3.org/2000/svg";
const ease = "cubic-bezier(.33,0,.19,1)";
const glide = "cubic-bezier(.36,0,.64,1)";
const land = "cubic-bezier(.21,.72,.26,1)";

// Only the subject is copied. Its outer SVG supplies coordinates and any
// document-local paint definitions (including the unique record gradient).
function isolate(subject: SVGGraphicsElement, bounds: DOMRect, split: boolean) {
  const matrix = subject.ownerSVGElement!.getScreenCTM()!;
  const layer = document.createElementNS(ns, "svg");
  layer.setAttribute("aria-hidden", "true");
  layer.classList.add("courier");
  Object.assign(layer.style, {
    left: bounds.left + "px",
    top: bounds.top + "px",
    width: bounds.width + "px",
    height: bounds.height + "px",
  });
  layer.setAttribute(
    "viewBox",
    [
      (bounds.x - matrix.e) / matrix.a,
      (bounds.y - matrix.f) / matrix.d,
      bounds.width / matrix.a,
      bounds.height / matrix.d,
    ].join(" "),
  );
  for (let i = 0; i < (split ? 4 : 1); i++) {
    const group = subject.cloneNode(true) as SVGGraphicsElement;
    if (split) {
      const part = document.createElementNS(ns, "svg");
      part.setAttribute("x", String(layer.viewBox.baseVal.x));
      part.setAttribute("y", String(layer.viewBox.baseVal.y));
      part.setAttribute("viewBox", layer.getAttribute("viewBox")!);
      part.style.clipPath =
        "inset(" +
        [i > 1 ? 47 : 0, i % 2 ? 0 : 50, i > 1 ? 0 : 53, i % 2 ? 50 : 0]
          .map((n) => n + "%")
          .join(" ") +
        ")";
      part.append(group);
      layer.append(part);
    } else layer.append(group);
  }
  return layer;
}

export function fly(
  dialog: HTMLDialogElement,
  trigger: HTMLElement | null,
  event: CampusEvent,
  returning = false,
): Flight | undefined {
  if (
    !dialog.animate ||
    dialog.closest(".reduced") ||
    !trigger?.matches(".cover") ||
    innerHeight < 365
  )
    return;
  const card = trigger.closest<HTMLElement>(".card,.featured");
  const source = card?.querySelector<SVGGraphicsElement>("[data-subject]");
  const target = dialog.querySelector<SVGGraphicsElement>(
    ".artSlot [data-subject]",
  );
  const panel = dialog.querySelector<HTMLElement>(".panel")!;
  const scroller = target?.closest(".scrollArea");
  if (!source || !target || !card || !scroller || scroller.scrollTop > 1)
    return;
  const a = source.getBoundingClientRect();
  if (!a.width || a.bottom < 65 || a.top > innerHeight - 6) return;
  dialog.classList.add("flying");
  const b = target.getBoundingClientRect();
  if (
    !b.width ||
    !target.ownerSVGElement?.getScreenCTM() ||
    b.top >= innerHeight
  ) {
    dialog.classList.remove("flying");
    return;
  }
  const { id } = event;
  const layer = isolate(target, b, id === "flag");
  const dx = a.x + a.width / 2 - b.x - b.width / 2,
    dy = a.y + a.height / 2 - b.y - b.height / 2;
  const ratio = a.width / b.width;
  const duration = returning
    ? 270
    : id === "recruit"
      ? 550
      : id === "kick"
        ? 535
        : 465;
  const direction = dx > 0 ? -1 : 1;
  const lift = Math.min(
    86,
    Math.max(24, a.top * 0.4),
    Math.max(25, b.top + dy * 0.5 - 12),
  );
  const frame = (
    progress: number,
    offset: number,
    up = 0,
    angle = 0,
    side = 0,
    easing = land,
    extra = 1,
  ): Keyframe => {
    const x = dx * (1 - progress) + side,
      y = dy * (1 - progress) - up;
    const scale = (ratio + (1 - ratio) * progress) * extra;
    return {
      offset,
      easing,
      transform:
        "translate(" +
        x +
        "px," +
        y +
        "px) rotate(" +
        angle +
        "deg) scale(" +
        scale +
        ")",
    };
  };
  const start = frame(0, 0, 0, 0, 0, glide),
    end = frame(1, 1);
  let path = [
    start,
    frame(0.08, 0.18, 14, direction * 5, 0, ease),
    frame(0.74, 0.6, lift * 0.55, -direction * 3),
    end,
  ];
  switch (id) {
    case "recruit":
      path = [
        start,
        frame(0.015, 0.18, 18, direction * 3, 0, glide),
        frame(
          0.52,
          0.53,
          lift,
          direction * 9,
          14 * direction,
          "cubic-bezier(.25,.45,.24,1)",
        ),
        frame(0.98, 0.87, 6, -direction * 2),
        end,
      ];
      break;
    case "kick": {
      const spin = 360 * direction;
      path = [
        frame(0, 0, 0, 0, 0, "cubic-bezier(.23,.58,.6,1)"),
        frame(0.48, 0.41, lift, spin * 0.44, 0, "cubic-bezier(.48,0,.72,.5)"),
        frame(0.9, 0.76, -3, spin * 0.88),
        frame(0.96, 0.86, 7, spin * 0.96, 0, "ease-in"),
        frame(1, 1, 0, spin),
      ];
      break;
    }
    case "sound":
      path = [
        start,
        frame(0.12, 0.23, 16, 12, 0, ease),
        frame(0.8, 0.66, lift * 0.35, -4),
        end,
      ];
      break;
    case "pixel":
      path = [
        start,
        frame(0, 0.16, 14, -4, -12, ease),
        frame(0.9, 0.62, 15, 5, -12),
        end,
      ];
      break;
    case "mic":
      path = [
        start,
        frame(0.06, 0.2, 18, -12, 0, ease),
        frame(0.79, 0.67, lift * 0.35, 5),
        end,
      ];
      break;
    case "flag":
      path = [
        start,
        frame(0.06, 0.19, 6, 0, 0, ease),
        frame(0.79, 0.65, 16),
        end,
      ];
      break;
  }
  if (returning)
    path = [
      frame(0, 0, 0, 0, 0, ease),
      frame(0.73, 0.59, lift * 0.36, direction * 4),
      end,
    ];
  const animations: Animation[] = [];
  function play(node: Element, keys: Keyframe[]) {
    animations.push(
      node.animate(keys, {
        duration,
        fill: "both",
        direction: returning ? "reverse" : "normal",
      }),
    );
  }
  // Place the moving SVG beside the panel, in the native dialog top layer.
  dialog.append(layer);
  card.classList.add("inTransit");
  play(layer, path);
  // The mic stand runs past the edge of the print. Reveal it as it lifts
  // and tuck it back under the destination edge before the handoff.
  if (id === "mic") {
    const trim = (subject: SVGGraphicsElement, box: DOMRect, scale: number) => {
      const bottom = subject.closest(".poster")!.getBoundingClientRect().bottom;
      return "inset(-60px -60px " + (box.bottom - bottom) / scale + "px -60px)";
    };
    play(layer, [
      { clipPath: trim(source, a, ratio) },
      { clipPath: "inset(-60px)", offset: 0.22 },
      { clipPath: "inset(-60px)", offset: 0.76 },
      { clipPath: trim(target, b, 1) },
    ]);
  }
  if (id === "sound")
    play(layer.querySelector(".disc")!, [
      { transform: "rotate(-195deg)", easing: land },
      { transform: "rotate(0deg)" },
    ]);
  if (id === "flag")
    Array.from(layer.children).forEach((piece, i) => {
      const x = i % 2 ? 1 : -1,
        y = i > 1 ? 1 : -1;
      play(piece, [
        { transform: "none" },
        {
          transform: "translate(" + x * 13 + "px," + y * 9 + "px)",
          offset: 0.24,
        },
        {
          transform: "translate(" + x * 8 + "px," + y * 5 + "px)",
          offset: 0.62,
        },
        { transform: "none" },
      ]);
    });
  if (id === "recruit") {
    const shadow = card.querySelector(".shadow")!;
    play(shadow, [
      { opacity: 0.22, scale: 1, visibility: "visible" },
      { opacity: 0, scale: 0.46, offset: 0.24, visibility: "visible" },
      { opacity: 0 },
    ]);
  }
  const reveal: Keyframe[] = [
    { opacity: 0 },
    { opacity: 0, offset: returning ? 0.22 : 0.27, easing: land },
    { opacity: 1, offset: returning ? 1 : 0.88 },
    { opacity: 1 },
  ];
  if (id === "pixel") {
    reveal[0].clipPath = reveal[1].clipPath = "inset(0 90% 94% 0 round 18px)";
    reveal[2].clipPath = reveal[3].clipPath = "inset(0 round 18px)";
  }
  play(panel, reveal);
  const controller = new AbortController();
  function release() {
    card!.classList.remove("inTransit");
  }
  let reversed = false;
  function clean() {
    if (controller.signal.aborted) return;
    controller.abort();
    animations.forEach((a) => a.cancel());
    layer.remove();
    dialog.classList.remove("flying");
    if (returning || reversed) release();
    if (dialog.dataset.entry === "details") dialog.dataset.arrived = "";
  }
  function cancel() {
    audio.cancel(id);
    clean();
  }
  const options = { signal: controller.signal };
  window.addEventListener("resize", cancel, options);
  window.visualViewport?.addEventListener("resize", cancel, options);
  scroller.addEventListener("scroll", cancel, options);
  document.addEventListener("visibilitychange", cancel, options);
  const finished = Promise.allSettled(animations.map((a) => a.finished)).then(
    clean,
  );
  return {
    finished,
    cancel,
    release,
    rewind() {
      reversed = true;
      for (const a of animations) a.playbackRate = -2.1;
      return finished;
    },
  };
}
