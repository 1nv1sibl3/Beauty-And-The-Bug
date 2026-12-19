import {
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { Headphones, X } from "lucide-react";
import {
  events,
  featured,
  getSaved,
  write,
  completed,
  reference,
  type CampusEvent,
  type Booking,
} from "./events";
import { Brand, Discovery, Featured, type EventProps } from "./Discovery";
import { Detail, Pass, Application, MyEvents, Cancel } from "./EventViews";
import {
  RegistrationForm,
  type Contact,
  type Submission,
} from "./RegistrationForm";
import { Demo } from "./Demo";
import { Header, Settings, usePreferences } from "./Preferences";
import { audio } from "./sound";
import { Shredder } from "./Issuance";
import { fly, type Flight } from "./flight";
import "./style.css";
import "./motion.css";

type Overlay =
  | { kind: "mine" }
  | { kind: "demo" }
  | { kind: "shred"; event: CampusEvent; booking: Booking }
  | { kind: "settings" }
  | {
      kind: "details" | "form" | "confirm" | "ticket" | "cancel";
      event: CampusEvent;
    };
function VolumeTip({ enabled }: { enabled: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const open = setTimeout(() => setShow(true), 850);
    const dismiss = () => {
      clearTimeout(open);
      setShow(false);
    };
    const close = setTimeout(dismiss, 5600);
    const controller = new AbortController();
    for (const type of ["pointerdown", "keydown", "scroll"])
      window.addEventListener(type, dismiss, {
        signal: controller.signal,
        once: true,
      });
    return () => {
      clearTimeout(open);
      clearTimeout(close);
      controller.abort();
    };
  }, []);
  if (!enabled) return null;
  return (
    <div
      className={"toast volumeTip" + (show ? " show" : "")}
      aria-hidden={!show}
    >
      <Headphones aria-hidden="true" />
      Turn up your volume for the full experience.
    </div>
  );
}

function App() {
  const preferences = usePreferences();
  const { dark, reduced } = preferences;
  const [intro, setIntro] = useState(!reduced);
  useEffect(() => {
    if (!intro) return;
    if (reduced) {
      setIntro(false);
      return;
    }
    const t = setTimeout(() => setIntro(false), 1100);
    return () => clearTimeout(t);
  }, [reduced, intro]);
  useEffect(() => {
    if (!intro && !reduced && !preferences.prefs.muted)
      return audio.prepare(events.map((event) => event.id));
  }, [intro, reduced, preferences.prefs.muted]);
  useEffect(() => {
    const pause = () => audio.pause();
    const sync = () => (document.hidden ? pause() : audio.listen());
    const unlock = (event: Event) => {
      if (event.isTrusted) audio.listen();
    };
    document.addEventListener("click", unlock);
    document.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", pause);
    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("keydown", unlock);
      audio.dispose();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", pause);
    };
  }, []);
  useLayoutEffect(() => {
    if (reduced) {
      flight.current?.cancel();
      if (dialog.current?.open) dialog.current.dataset.instant = "";
    }
  }, [reduced]);
  const [saved, setSaved] = useState(() => getSaved(events));
  const latest = useRef(saved);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [overSoundcheck, setOverSoundcheck] = useState(false);
  const previewing = overlay
    ? overlay.kind === "details" && overlay.event.id === "sound"
    : overSoundcheck;
  useLayoutEffect(() => audio.preview(previewing), [previewing]);
  useEffect(() => {
    if (!reduced && overlay?.kind === "form")
      return audio.prepare([
        overlay.event.id === "recruit" ? "apply" : "print",
      ]);
    if (!reduced && overlay?.kind === "cancel") return audio.prepare(["shred"]);
  }, [overlay, reduced]);
  const [notice, setNotice] = useState("");
  const [visible, showNotice] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const issuingNow = issuing && overlay?.kind === "confirm" && !reduced;
  useLayoutEffect(() => {
    if (!issuingNow) {
      setPrinting(false);
      setIssuing(false);
      return;
    }
    const cue = overlay.event.id === "recruit" ? "apply" : "print";
    audio.play(cue);
    function finish() {
      setPrinting(false);
      setIssuing(false);
    }
    const timer = setTimeout(finish, 1800);
    window.addEventListener("pagehide", finish);
    document.addEventListener("visibilitychange", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", finish);
      document.removeEventListener("visibilitychange", finish);
      audio.cancel(cue);
    };
  }, [issuingNow, overlay]);

  const [memoryOnly, setMemoryOnly] = useState(false);
  const contact = useRef<Contact>({ name: "", email: "" });
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const flight = useRef<Flight | undefined>(undefined);
  const origin = useRef<HTMLElement | null>(null);
  const myEvents = events
    .filter((e) => saved[e.id]?.interested || completed(saved[e.id] ?? {}))
    .sort((a, b) => +a.date - +b.date);

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!overlay) {
      el.close();
      return;
    }
    delete el.dataset.arrived;
    const opening = !el.open;
    if (opening) {
      origin.current = document.activeElement as HTMLElement;
      el.dataset.entry = overlay.kind;
      el.toggleAttribute("data-instant", el.closest(".reduced") !== null);
      showNotice(false);
      setOverSoundcheck(false);
      el.showModal();
    } else delete el.dataset.entry;
    el.querySelector<HTMLElement>(".close")?.focus({ preventScroll: true });
    el.querySelector(".scrollArea:not(form[inert] *)")?.scrollTo(0, 0);
    el.querySelector(".panel")?.scrollTo(0, 0);
    if (overlay.kind === "details")
      audio.play(opening && !el.closest(".reduced") ? overlay.event.id : "tap");
    if (opening && overlay.kind === "details") {
      const enter = fly(el, origin.current, overlay.event);
      if (enter) {
        flight.current = enter;
        void enter.finished.then(() => {
          if (flight.current === enter) flight.current = undefined;
        });
        return () => {
          enter.release();
          if (flight.current === enter) {
            enter.cancel();
            flight.current = undefined;
          }
        };
      }
    }
  }, [overlay]);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (overlay?.kind !== "form" || !viewport) return;
    const el = dialog.current!;
    // iOS may resize only the visual viewport while the keyboard is open.
    function fit() {
      const v = window.visualViewport!;
      el.style.setProperty("--available", v.height - 12 + "px");
      el.style.bottom =
        Math.max(0, window.innerHeight - v.height - v.offsetTop) + "px";
    }
    fit();
    viewport.addEventListener("resize", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      el.style.removeProperty("--available");
      el.style.removeProperty("bottom");
    };
  }, [overlay]);
  useEffect(() => {
    if (!notice || dialog.current?.open) return;
    showNotice(true);
    const timer = setTimeout(() => showNotice(false), 2300);
    return () => clearTimeout(timer);
  }, [notice, saved]);

  const update = useCallback((event: CampusEvent, change: Booking) => {
    const saved = latest.current;
    const next = {
      ...saved,
      [event.id]: { ...saved[event.id], ...change, day: +event.date },
    };
    latest.current = next;
    setSaved(next);
    setMemoryOnly(!write("saved", JSON.stringify(next)));
  }, []);
  const props = useCallback(
    (event: CampusEvent, booking: Booking = {}): EventProps => {
      return {
        event,
        booking,
        details: () => {
          setOverlay({ kind: "details", event });
        },
        toggle: () => {
          audio.play(booking.interested ? "remove" : "save");
          update(event, { interested: !booking.interested });
          if (!dialog.current?.open)
            setNotice(
              !booking.interested
                ? "Added to My Events"
                : completed(booking)
                  ? "Interest removed"
                  : "Removed from My Events",
            );
        },
        register: () => {
          audio.play("tap");
          setOverlay({ kind: completed(booking) ? "ticket" : "form", event });
        },
      };
    },
    [update],
  );
  function mine() {
    audio.play("open");
    setOverlay({ kind: "mine" });
  }
  async function close() {
    const el = dialog.current!;
    if (closing.current) return;
    closing.current = true;
    audio.play("close");
    // Preserve the exact composited state if Escape interrupts the entrance.
    const style = getComputedStyle(el);
    el.style.setProperty("--exit-opacity", style.opacity);
    el.style.setProperty("--exit-transform", style.transform);
    el.style.setProperty("--shade", getComputedStyle(el, "::backdrop").opacity);
    const travel =
      flight.current?.rewind() ??
      (overlay?.kind === "details" && el.dataset.entry === "details"
        ? fly(el, origin.current, overlay.event, true)?.finished
        : undefined);
    if (travel) el.dataset.travelling = "";
    el.classList.add("leaving");
    await Promise.allSettled([
      travel,
      ...el
        .getAnimations({ subtree: true })
        .filter(
          (a) =>
            a instanceof CSSAnimation &&
            ["dismiss", "slideOut", "backdropOut"].includes(a.animationName),
        )
        .map((a) => a.finished),
    ]);
    el.close();
    delete el.dataset.travelling;
    el.classList.remove("leaving");
    for (const name of ["--shade", "--exit-opacity", "--exit-transform"])
      el.style.removeProperty(name);
    const trigger = origin.current;
    const fallback = trigger
      ?.closest("article")
      ?.querySelector<HTMLElement>(".cover");
    trigger?.focus({ preventScroll: true });
    if (overlay?.kind === "shred" && fallback)
      fallback.focus({ preventScroll: true });
    origin.current = null;
    closing.current = false;
    setOverlay(null);
    if (overlay?.kind === "shred")
      setNotice(
        overlay.booking.application
          ? "Application withdrawn"
          : "Registration cancelled",
      );
  }
  function content() {
    if (!overlay) return null;
    if (overlay.kind === "demo")
      return (
        <Demo
          muted={preferences.prefs.muted}
          volume={preferences.prefs.volume}
        />
      );
    if (overlay.kind === "settings") return <Settings {...preferences} />;
    if (overlay.kind === "mine")
      return (
        <MyEvents
          items={myEvents.map((e) => props(e, saved[e.id]))}
          close={() => close()}
          memoryOnly={memoryOnly}
        />
      );
    if (overlay.kind === "shred")
      return (
        <Shredder
          event={overlay.event}
          booking={overlay.booking}
          finish={close}
          reduced={reduced}
        />
      );
    const { event, kind } = overlay;
    const actions = props(event, saved[event.id]);
    const { booking } = actions;
    function submit(data: Submission) {
      if (completed(latest.current[event.id] ?? {}) || closing.current) return;
      const el = dialog.current!;
      if (!reduced) {
        const form = el.querySelector("form")!.getBoundingClientRect();
        for (const [key, value] of Object.entries({
          top: form.top,
          left: form.left,
          width: form.width,
          height: form.height,
        }))
          el.style.setProperty("--form-" + key, value + "px");
        setPrinting(true);
        setIssuing(true);
      } else audio.play("save");
      if (data.application) {
        update(event, {
          application: { ...data.application, ref: reference("DC") },
        });
      } else {
        update(event, { pass: reference("AC"), attendee: data.name });
      }
      setOverlay({ kind: "confirm", event });
    }
    if (kind === "details") return <Detail {...actions} />;
    const form = (kind === "form" || (kind === "confirm" && printing)) && (
      <RegistrationForm
        printing={kind === "confirm"}
        event={event}
        contact={contact}
        onSubmit={submit}
        back={actions.details}
      />
    );
    if (kind === "form") return <>{form}</>;
    if (kind === "cancel")
      return (
        <Cancel
          event={event}
          keep={() => setOverlay({ kind: "ticket", event })}
          remove={() => {
            if (closing.current || !completed(latest.current[event.id] ?? {}))
              return;
            // Only the paper keeps a snapshot. The cancellation is already final.
            update(event, {
              pass: undefined,
              attendee: undefined,
              application: undefined,
            });
            setOverlay({ kind: "shred", event, booking });
          }}
        />
      );
    const controls = {
      event,
      booking,
      fresh: kind === "confirm",
      issuing: issuingNow,
      mine,
      close: () => close(),
      cancel: () => setOverlay({ kind: "cancel", event }),
    };
    return (
      <>
        {form}
        {event.id === "recruit" ? (
          <Application {...controls} />
        ) : (
          <Pass {...controls} />
        )}
      </>
    );
  }
  return (
    <div
      className={
        "app" +
        (dark ? " dark" : "") +
        (reduced ? " reduced" : "") +
        (intro ? " intro" : "")
      }
      onClickCapture={(e) => {
        if (intro) setIntro(false);
        if (!dialog.current?.open) {
          const button = (e.target as Element).closest("button");
          if (button) button.focus({ preventScroll: true });
        }
      }}
    >
      <Header
        {...preferences}
        mine={mine}
        demo={() => {
          audio.play("open");
          setOverlay({ kind: "demo" });
        }}
        settings={() => {
          audio.play("switch");
          setOverlay({ kind: "settings" });
        }}
        active={overlay?.kind}
        count={myEvents.length}
      />

      <main className="wrap">
        {memoryOnly && (
          <p role="alert">
            Storage unavailable. Changes last until you reload.
          </p>
        )}
        <Featured
          {...props(featured, saved[featured.id])}
          onHover={setOverSoundcheck}
        />
        <Discovery props={props} saved={saved} />
      </main>
      <footer className="wrap">
        <Brand />
        <span>MIT Academy of Engineering, Pune</span>
        <span className="credit">
          <svg viewBox="0 0 22 26" aria-hidden="true">
            <path
              d="M11 2H20L13 11H20L4 24L8 15H2Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              fill="var(--yellow)"
            />
          </svg>
          Made by{" "}
          <a
            href="https://blitzhack.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            Team BlitzHack
          </a>
        </span>
      </footer>
      <VolumeTip
        enabled={!preferences.prefs.muted && preferences.prefs.volume > 0}
      />
      <div
        role="status"
        className={"toast" + (visible && !overlay ? " show" : "")}
      >
        {notice}
      </div>
      <dialog
        ref={dialog}
        data-issuing={issuingNow ? "" : undefined}
        onAnimationEnd={(e) => {
          if (e.animationName === "formOut") setPrinting(false);
        }}
        className={overlay?.kind === "mine" ? "drawer" : overlay?.kind}
        aria-labelledby="dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          className="panel"
          onClickCapture={(e) => {
            if (closing.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <button
            className="round close"
            aria-label="Close"
            onClick={() => close()}
          >
            <X />
          </button>
          {content()}
          {issuingNow && (
            <button
              className="skipPrint"
              onClick={() => {
                setPrinting(false);
                setIssuing(false);
              }}
            >
              <span>Skip</span>
            </button>
          )}
        </div>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
