import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MapPin, Moon, Sun, Ticket, X } from "lucide-react";
import {
  events,
  featured,
  getSaved,
  read,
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
import "./style.css";
import "./motion.css";

type Overlay =
  | { kind: "mine" }
  | {
      kind: "details" | "form" | "confirm" | "ticket" | "cancel";
      event: CampusEvent;
    };
function App() {
  const [dark, setDark] = useState(() => read("theme") === "dark");
  const [saved, setSaved] = useState(() => getSaved(events));
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const [memoryOnly, setMemoryOnly] = useState(false);
  const contact = useRef<Contact>({ name: "", email: "" });
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const myEvents = events
    .filter((e) => saved[e.id]?.interested || completed(saved[e.id] ?? {}))
    .sort((a, b) => +a.date - +b.date);

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!overlay) {
      el.close();
      return;
    }
    if (!el.open) el.showModal();
    el.querySelector<HTMLElement>(".close")?.focus({ preventScroll: true });
    el.querySelector(".scrollArea")?.scrollTo(0, 0);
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
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  function update(event: CampusEvent, change: Booking) {
    const next = {
      ...saved,
      [event.id]: { ...saved[event.id], ...change, day: +event.date },
    };
    setSaved(next);
    setMemoryOnly(!write("saved", JSON.stringify(next)));
  }
  function props(event: CampusEvent): EventProps {
    const booking = saved[event.id] ?? {};
    return {
      event,
      booking,
      details: () => setOverlay({ kind: "details", event }),
      toggle: () => {
        update(event, { interested: !booking.interested });
        if (!overlay)
          setNotice(
            !booking.interested
              ? "Added to My Events"
              : completed(booking)
                ? "Interest removed"
                : "Removed from My Events",
          );
      },
      register: () =>
        setOverlay({ kind: completed(booking) ? "ticket" : "form", event }),
    };
  }
  function mine() {
    setOverlay({ kind: "mine" });
  }
  async function close(after?: () => void) {
    const el = dialog.current!;
    if (closing.current) return;
    closing.current = true;
    el.classList.add("leaving");
    await Promise.allSettled(el.getAnimations().map((a) => a.finished));
    el.classList.remove("leaving");
    closing.current = false;
    setOverlay(null);
    after?.();
  }
  function content() {
    if (!overlay) return null;
    if (overlay.kind === "mine")
      return (
        <MyEvents
          items={myEvents.map(props)}
          close={() => close()}
          memoryOnly={memoryOnly}
        />
      );
    const { event, kind } = overlay;
    const actions = props(event);
    const { booking } = actions;
    function submit(data: Submission) {
      if (completed(booking)) return;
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
    if (kind === "form")
      return (
        <RegistrationForm
          event={event}
          contact={contact}
          onSubmit={submit}
          back={actions.details}
        />
      );
    if (kind === "cancel")
      return (
        <Cancel
          event={event}
          keep={() => setOverlay({ kind: "ticket", event })}
          remove={() =>
            close(() => {
              update(event, {
                pass: undefined,
                attendee: undefined,
                application: undefined,
              });
              setNotice(
                booking.application
                  ? "Application withdrawn"
                  : "Registration cancelled",
              );
            })
          }
        />
      );
    const controls = {
      event,
      booking,
      fresh: kind === "confirm",
      mine,
      close: () => close(),
      cancel: () => setOverlay({ kind: "cancel", event }),
    };
    return event.id === "recruit" ? (
      <Application {...controls} />
    ) : (
      <Pass {...controls} />
    );
  }
  return (
    <div className={"app" + (dark ? " dark" : "")}>
      <header>
        <div className="wrap nav">
          <Brand />
          <span className="campus">
            <MapPin />
            MITAOE, Pune
          </span>
          <button
            className="round theme"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            onClick={() => {
              write("theme", dark ? "light" : "dark");
              setDark(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="mine" onClick={mine}>
            <Ticket />
            My Events{myEvents.length > 0 && <b>{myEvents.length}</b>}
          </button>
        </div>
      </header>

      <main className="wrap">
        {memoryOnly && (
          <p role="alert">
            Storage unavailable. Changes last until you reload.
          </p>
        )}
        <Featured {...props(featured)} />
        <Discovery props={props} />
      </main>
      <footer className="wrap">
        <Brand />
        <span>MIT Academy of Engineering, Pune</span>
      </footer>
      <div
        role="status"
        className={"toast" + (notice && !overlay ? " show" : "")}
      >
        {notice}
      </div>
      <dialog
        ref={dialog}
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
        <div className="panel" key={overlay?.kind}>
          <button
            className="round close"
            aria-label="Close"
            onClick={() => close()}
          >
            <X />
          </button>
          {content()}
        </div>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
