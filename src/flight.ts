import type { CampusEvent } from "./events";
export type Flight = {
  cancel: () => void;
  finished: Promise<void>;
  rewind: () => Promise<void>;
};

// The actual detail illustration leaves its slot briefly. We never clone SVG
// definitions, turn the page into a bitmap or use a second dialog.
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
    innerHeight < 410
  )
    return;
  const source = trigger
    .closest(".card,.featured")
    ?.querySelector<HTMLElement>(".poster,.vinyl");
  const slot = dialog.querySelector<HTMLElement>(".artSlot");
  const poster = slot?.querySelector<HTMLElement>(".poster");
  const spread = dialog.querySelector<HTMLElement>(".spread");
  if (!source || !slot || !poster || !spread) return;
  const a = source.getBoundingClientRect();
  if (!a.width || a.bottom < 64 || a.top >= innerHeight - 12) return;
  if (returning && slot.parentElement!.scrollTop > 4) return;

  dialog.classList.add("flying");
  const b = slot.getBoundingClientRect();
  const { id } = event;
  const sound = id === "sound";
  const dx = a.left + a.width / 2 - b.left - b.width / 2;
  const dy = a.top + a.height / 2 - b.top - b.height / 2;
  const originScale = a.width / b.width;
  const centerX = (innerWidth - b.width) / 2 - b.left;
  const centerY = (innerHeight - b.height) / 2 - b.top;
  const length = returning ? 225 : 510;
  const frames: Animation[] = [];
  const travel = (x: number, y: number, z: number) =>
    "translate(" + x + "px," + y + "px) scale(" + z + ")";
  const start = travel(dx, dy, originScale);
  const peak = travel(
    centerX,
    centerY,
    Math.min(1.42, (innerWidth * 1.06) / b.width),
  );
  const ease = "cubic-bezier(.26,.03,.22,1)";
  const land = "cubic-bezier(.21,.74,.24,1)";
  const play = (target: Element, keys: Keyframe[]) => {
    const animation = target.animate(keys, {
      duration: length,
      fill: "both",
      direction: returning ? "reverse" : "normal",
    });
    frames.push(animation);
  };
  const rect = {
    left: b.x + "px",
    top: b.y + "px",
    width: b.width + "px",
    height: b.height + "px",
  };

  Object.assign(spread.style, rect);
  if (sound) {
    spread.style.width = b.height + "px";
    spread.style.left = b.left + (b.width - b.height) / 2 + "px";
  }
  const wide = id === "recruit" && b.width > 2.3 * b.height;
  const ratio = wide ? (b.width * 0.45) / b.height : 1;
  const first = { transform: start + " scaleY(" + ratio + ")", easing: ease };
  const rest = { transform: travel(0, 0, 1) + " scaleY(1)" };
  play(
    poster,
    returning
      ? [first, rest]
      : [
          first,
          {
            transform: peak + " scaleY(" + (wide ? 1.2 : 1) + ")",
            offset: 0.48,
            easing: land,
          },
          rest,
        ],
  );
  if (sound) {
    const vinyl = poster.querySelector(".vinyl")!;
    const scale = Math.min(a.width, (a.height * 490) / 348) / (b.width * 0.48);
    const from = {
      transform: travel(-0.23 * b.width, 0, scale / originScale),
      easing: ease,
    };
    play(
      vinyl,
      returning
        ? [from, {}]
        : [
            from,
            {
              transform: travel(-0.23 * b.width, 0, 1.3),
              offset: 0.48,
              easing: land,
            },
            {},
          ],
    );
    play(poster, [
      { backgroundColor: "transparent" },
      { backgroundColor: "transparent", offset: 0.36 },
      { backgroundColor: event.color, offset: 0.82 },
      { backgroundColor: event.color },
    ]);
    play(poster.querySelector("span")!, [
      { opacity: 0 },
      { opacity: 0, offset: 0.48 },
      { opacity: 1 },
    ]);
  }
  if (wide) {
    const first = {
      transform: "scaleX(" + ratio + ")",
      easing: ease,
    };
    play(
      poster.querySelector("svg")!,
      returning
        ? [first, {}]
        : [first, { transform: "scaleX(1.2)", offset: 0.48, easing: land }, {}],
    );
  }
  play(source, [
    { opacity: 0 },
    { opacity: 0, offset: 0.28 },
    { opacity: 1, offset: 0.65 },
    { opacity: 1 },
  ]);
  if (!returning) {
    const cover = sound
      ? Math.hypot(innerWidth, innerHeight) / b.height
      : Math.max(innerWidth / b.width, innerHeight / b.height) * 1.12;
    play(spread, [
      { transform: start, opacity: 0 },
      { transform: start, opacity: 1, offset: 0.12, easing: ease },
      {
        transform: travel(centerX, centerY, cover),
        opacity: 1,
        offset: 0.45,
        easing: land,
      },
      { transform: travel(0, 0, 0.98), opacity: 0, offset: 0.93 },
      { opacity: 0 },
    ]);
    const accent = {
      sound: ".platter",
      recruit: ".drone",
      build: ".computer",
      kick: ".ball",
      mic: ".mic",
      pixel: ".pointer",
      flag: ".skull",
      sky: ".drone",
    }[id];
    const subject = poster.querySelector(accent);
    const motions = {
      recruit: [
        { translate: "0 -8px" },
        { translate: "-22px -54px", rotate: "-7deg", scale: "1.15" },
        { translate: "5px -19px", rotate: "3deg" },
      ],
      sound: [
        { transform: "rotate(-135deg)" },
        { transform: "rotate(-45deg)" },
      ],
      build: [{ scale: "1.06" }, { scale: "1.24", rotate: "-6deg" }],
      pixel: [{ translate: "-25px -35px" }, { translate: "27px 9px" }],
      kick: [
        { transform: "rotate(25deg)" },
        { transform: "rotate(136deg)" },
        { transform: "rotate(270deg)" },
      ],
      mic: [{ rotate: "-5deg" }, { rotate: "-16deg", scale: "1.13" }],
      flag: [
        { translate: "-1px 0", easing: "steps(4)" },
        { translate: "1px -1px", easing: "steps(3)" },
      ],
      sky: [{}],
    };
    if (subject)
      play(subject, [
        ...motions[id].map((k) => ({ easing: land, ...k })),
        id === "kick" ? { transform: "rotate(360deg)" } : {},
      ]);
  }
  const panel = dialog.querySelector<HTMLElement>(".panel")!;
  // Fade only the paper and controls. An ancestor transform would trap the fixed artwork.
  for (const target of panel.querySelectorAll(
    ".sheetBody,.sticky,.close,.paper",
  )) {
    const paper = target.matches(".paper");
    play(target, [
      { opacity: 0 },
      { opacity: 0, offset: returning ? 0.38 : paper ? 0.28 : 0.56 },
      { opacity: 1, offset: returning ? 1 : paper ? 0.58 : 0.86 },
      { opacity: 1 },
    ]);
  }
  const controller = new AbortController();
  const cancel = () => {
    if (controller.signal.aborted) return;
    controller.abort();
    for (const animation of frames) animation.cancel();

    for (const k of Object.keys(rect)) spread.style.removeProperty(k);
    dialog.classList.remove("flying");
    if (dialog.dataset.entry === "details") dialog.dataset.arrived = "";
  };
  const finish = Promise.allSettled(frames.map((a) => a.finished)).then(cancel);
  const stop = () => {
    if (document.hidden) cancel();
  };
  const options = { signal: controller.signal };
  window.addEventListener("resize", cancel, options);
  document.addEventListener("visibilitychange", stop, options);
  slot.parentElement!.addEventListener("scroll", cancel, options);
  return {
    cancel,
    finished: finish,
    rewind: () => {
      for (const a of frames) a.playbackRate = -2.4;
      return finish;
    },
  };
}
