import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  Clock3,
  CodeXml,
  Download,
  MapPin,
  Moon,
  Palette,
  Search,
  SearchX,
  Star,
  Sun,
  Ticket,
  Trophy,
  UsersRound,
  Music2,
  X,
  ChevronRight,
  LayoutGrid,
  TicketCheck,
} from "lucide-react";
import {
  categories,
  day,
  getEvents,
  getSaved,
  matches,
  read,
  write,
  type Booking,
  type CampusEvent,
  type Category,
} from "./events";
import { Poster, RecordArt } from "./Art";
import "./style.css";

const events = getEvents();
const icons = {
  All: LayoutGrid,
  Tech: CodeXml,
  Design: Palette,
  Cultural: Music2,
  Sports: Trophy,
};
type Overlay =
  | { kind: "mine" }
  | { kind: "details" | "pass" | "success" | "cancel"; event: CampusEvent };

function Brand() {
  return (
    <span className="brand">
      <img
        src={import.meta.env.BASE_URL + "mark.svg"}
        width="36"
        height="36"
        alt=""
      />
      Afterclass.
    </span>
  );
}
function CategoryName({ event }: { event: CampusEvent }) {
  const Icon = icons[event.category];
  return (
    <span className={"category " + event.category}>
      <Icon />
      {event.category}
    </span>
  );
}
function SaveButton({
  event,
  booking,
  toggle,
  compact = false,
}: {
  event: CampusEvent;
  booking: Booking;
  toggle: () => void;
  compact?: boolean;
}) {
  return (
    <button
      className={compact ? "round save" : "btn secondary"}
      aria-label={"Interested in " + event.title}
      title={
        booking.interested ? "Remove from interested" : "Mark as interested"
      }
      aria-pressed={!!booking.interested}
      onClick={toggle}
    >
      <Bookmark fill={booking.interested ? "currentColor" : "none"} />
      {!compact && "Interested"}
    </button>
  );
}
function Register({ booking, open }: { booking: Booking; open: () => void }) {
  return (
    <button className="btn primary" onClick={open}>
      {booking.pass ? (
        <>
          <TicketCheck />
          View pass
        </>
      ) : (
        <>
          Register <ArrowUpRight />
        </>
      )}
    </button>
  );
}
function Meta({
  event,
  featured = false,
}: {
  event: CampusEvent;
  featured?: boolean;
}) {
  return (
    <div className="meta">
      {!featured && (
        <span>
          <CalendarDays />
          {day(event)}
        </span>
      )}
      <span>
        <Clock3 />
        {event.time}
      </span>
      <span>
        <MapPin />
        {event.venue}
      </span>
    </div>
  );
}

function Featured({ booking, event, details, toggle, register }: EventProps) {
  return (
    <section aria-label="Featured event" className="featured print">
      <div className="featureInfo">
        <div className="eyebrow">
          <Star fill="currentColor" />
          Featured event
        </div>
        <h1>
          <button className="cover" onClick={details}>
            {event.title}
          </button>
        </h1>
        <p>
          {event.topic} <span>by</span> <b>{event.club}</b>
        </p>
        <Meta event={event} featured />
        <div className="actions">
          <Register booking={booking} open={register} />
          <SaveButton event={event} booking={booking} toggle={toggle} />
        </div>
      </div>
      <RecordArt />
      <div className="stub">
        <span>
          {event.date.toLocaleDateString("en-US", { weekday: "long" })}
        </span>
        <strong>{String(event.date.getDate()).padStart(2, "0")}</strong>
        <b>
          {event.date.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          })}
        </b>
        <div className="barcode" />
      </div>
    </section>
  );
}
type EventProps = {
  event: CampusEvent;
  booking: Booking;
  details: () => void;
  toggle: () => void;
  register: () => void;
};
function Card({ event, booking, details, toggle, register }: EventProps) {
  return (
    <article className="card">
      <Poster event={event} />
      <SaveButton event={event} booking={booking} toggle={toggle} compact />
      <div className="cardInfo">
        <div className="byline">
          <CategoryName event={event} />
          <span>{event.club}</span>
        </div>
        <h3>
          <button className="cover" onClick={details}>
            {event.title}
          </button>
        </h3>
        <p>{event.topic}</p>
        <Meta event={event} />
        <div className="cardBottom">
          <span>
            <UsersRound />
            {event.registered + Number(!!booking.pass)} registered
          </span>
          {booking.pass ? (
            <button className="link registered" onClick={register}>
              <Check /> View pass
            </button>
          ) : (
            <span className="link">
              Details <ArrowUpRight />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Detail({ event, booking, toggle, register }: EventProps) {
  const registered = event.registered + Number(!!booking.pass);
  return (
    <>
      <div className="scrollArea">
        <Poster event={event} />
        <div className="sheetBody">
          <div className="byline">
            <CategoryName event={event} />
            {event.club}
          </div>
          <h2 id="dialog-title">{event.title}</h2>
          <p className="description">{event.description}</p>
          <div className="facts">
            <span>
              <CalendarDays />
              {day(event)}
            </span>
            <span>
              <Clock3 />
              {event.time} · {event.duration}
            </span>
            <span>
              <MapPin />
              {event.venue}
            </span>
            <span>
              <Ticket />
              {event.capacity - registered} spots left
            </span>
          </div>
          <div className="numbers">
            <UsersRound /> {registered} registered <span>·</span>{" "}
            {event.interested + Number(!!booking.interested)} interested
          </div>
        </div>
      </div>
      <div className="actions sticky">
        <SaveButton event={event} booking={booking} toggle={toggle} />
        <Register booking={booking} open={register} />
      </div>
    </>
  );
}

function Pass({
  event,
  pass,
  fresh,
  mine,
  cancel,
  close,
}: {
  event: CampusEvent;
  pass: string;
  fresh: boolean;
  mine: () => void;
  cancel: () => void;
  close: () => void;
}) {
  const [error, setError] = useState(false);
  async function download() {
    try {
      const { downloadTicket } = await import("./download");
      await downloadTicket(event, pass);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="passScreen scrollArea">
      <h2 id="dialog-title">{fresh ? "You’re in!" : "Your event pass"}</h2>
      <p>
        {fresh
          ? "Your spot is saved in My Events."
          : "Find this pass in My Events."}
      </p>
      <div className="ticketPass">
        <Poster event={event} />
        <div className="passInfo">
          <span className="registered">
            <Check /> Registered
          </span>
          <h3>{event.title}</h3>
          <p>{event.club}</p>
          <Meta event={event} />
        </div>
        <div className="passStub">
          <div className="barcode" />
          <b>{pass}</b>
        </div>
      </div>
      <p className="fine">Demo pass · No campus registration was submitted.</p>
      {error && (
        <p role="alert">Couldn’t download. Try again or take a screenshot.</p>
      )}
      <div className="actions">
        <button className="btn secondary" onClick={fresh ? mine : cancel}>
          {fresh ? "My Events" : "Cancel registration"}
        </button>
        <button className="btn primary" onClick={download}>
          <Download />
          Download pass
        </button>
      </div>
      <button className="done" onClick={close}>
        Done
      </button>
    </div>
  );
}

function App() {
  const [dark, setDark] = useState(() => read("theme") === "dark");
  const [saved, setSaved] = useState(() => getSaved(events));
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [notice, setNotice] = useState("");
  const [memoryOnly, setMemoryOnly] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = !!overlay;
  const myEvents = events
    .filter((e) => saved[e.id]?.pass || saved[e.id]?.interested)
    .sort((a, b) => +a.date - +b.date);
  const filtering = !!query.trim() || category !== "All";
  const visible = filtering
    ? events
        .filter((e) => matches(e, category, query))
        .sort((a, b) => +a.date - +b.date)
    : events.slice(1);
  useLayoutEffect(() => {
    // When the ticket collapses above a scrolled page, keep the controls in reach.
    if (filtering && window.scrollY > 0)
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [filtering]);
  useEffect(() => {
    const element = dialog.current!;
    if (open) element.showModal();
    else element.close();
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !open &&
        document.activeElement !== search.current &&
        !e.altKey &&
        !e.metaKey &&
        !e.ctrlKey
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [open]);
  useEffect(() => {
    if (overlay) {
      dialog.current
        ?.querySelector<HTMLElement>(".close")
        ?.focus({ preventScroll: true });
      dialog.current?.querySelector(".scrollArea")?.scrollTo(0, 0);
    }
  }, [overlay]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);
  function update(event: CampusEvent, change: Booking) {
    const next = {
      ...saved,
      [event.id]: { ...saved[event.id], ...change, day: event.date.getTime() },
    };
    setSaved(next);
    setMemoryOnly(!write("saved", JSON.stringify(next)));
  }
  function props(event: CampusEvent): EventProps {
    const booking = saved[event.id] || {};
    return {
      event,
      booking,
      details: () => setOverlay({ kind: "details", event }),
      toggle: () => {
        update(event, { interested: !booking.interested });
        if (!open)
          setNotice(
            !booking.interested
              ? "Added to My Events"
              : booking.pass
                ? "Interest removed · Pass kept"
                : "Removed from My Events",
          );
      },
      register: () => {
        if (!booking.pass)
          update(event, {
            pass:
              "AC-" +
              crypto
                .getRandomValues(new Uint32Array(1))[0]
                .toString(16)
                .toUpperCase()
                .padStart(8, "0"),
          });
        setOverlay({ kind: booking.pass ? "pass" : "success", event });
      },
    };
  }
  function close() {
    setOverlay(null);
  }
  function reset() {
    setQuery("");
    setCategory("All");
    search.current?.focus();
  }
  function mine() {
    setOverlay({ kind: "mine" });
  }
  function content() {
    if (!overlay) return null;
    if (overlay.kind === "mine")
      return (
        <>
          <div className="drawerHead">
            <h2 id="dialog-title">My Events</h2>
            <p>
              {memoryOnly ? "Saved until you reload" : "Saved on this device"}
            </p>
          </div>
          {!myEvents.length ? (
            <div className="empty">
              <Ticket />
              <h3>No events saved yet</h3>
              <p>
                Mark an event as interested or register to keep your passes
                here.
              </p>
              <button className="btn primary" onClick={close}>
                Explore events
              </button>
            </div>
          ) : (
            <div className="scrollArea savedList">
              {myEvents.map((event) => (
                <button
                  key={event.id}
                  onClick={() =>
                    setOverlay({
                      kind: saved[event.id].pass ? "pass" : "details",
                      event,
                    })
                  }
                >
                  <Poster event={event} />
                  <span>
                    <b>{event.title}</b>
                    {day(event)} · {event.time}
                    <strong
                      className={saved[event.id].pass ? "registered" : ""}
                    >
                      {saved[event.id].pass ? "View pass" : "Interested"}
                    </strong>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
        </>
      );
    const { event } = overlay;
    if (overlay.kind === "details") return <Detail {...props(event)} />;
    if (overlay.kind === "cancel")
      return (
        <div className="cancel">
          <h2 id="dialog-title">Cancel registration?</h2>
          <p>You’ll give up your spot for {event.title} and lose this pass.</p>
          <div className="actions">
            <button
              className="btn secondary"
              onClick={() => setOverlay({ kind: "pass", event })}
            >
              Keep pass
            </button>
            <button
              className="btn danger"
              onClick={() => {
                update(event, { pass: undefined });
                setNotice("Registration cancelled");
                close();
              }}
            >
              Yes, cancel
            </button>
          </div>
        </div>
      );
    return (
      <Pass
        event={event}
        pass={saved[event.id].pass!}
        fresh={overlay.kind === "success"}
        close={close}
        mine={mine}
        cancel={() => setOverlay({ kind: "cancel", event })}
      />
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
            Storage is unavailable. Changes last until you reload.
          </p>
        )}
        <div
          inert={filtering}
          className={"featureSlot" + (filtering ? " collapsed" : "")}
        >
          <div>
            <Featured {...props(events[0])} />
          </div>
        </div>
        <section aria-label="Discover events" className="discover">
          <div className="tools">
            <div className="heading">
              {filtering ? <h1>Results</h1> : <h2>What’s happening</h2>}
              <span role="status">
                {visible.length} {visible.length === 1 ? "event" : "events"}
              </span>
            </div>
            <div
              className="search"
              onClick={(e) => {
                if (e.currentTarget === e.target) search.current?.focus();
              }}
            >
              <Search />
              <input
                ref={search}
                aria-label="Search events, clubs or venues"
                placeholder="Search events, clubs, venues"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (query) setQuery("");
                    else e.currentTarget.blur();
                  }
                }}
              />
              {query ? (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    search.current?.focus();
                  }}
                >
                  <X />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
          </div>
          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((c) => {
              const Icon = icons[c];
              return (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  <Icon />
                  {c}
                </button>
              );
            })}
          </div>
          {visible.length ? (
            <div className="grid" key={category + String(filtering)}>
              {visible.map((event) => (
                <Card key={event.id} {...props(event)} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <SearchX />
              <h3>No events found</h3>
              <p>
                Try a different event, club or venue, or explore all categories.
              </p>
              <button className="btn primary" onClick={reset}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className="wrap">
        <Brand />
        <span>MIT Academy of Engineering, Pune</span>
      </footer>
      <div className={"toast" + (notice && !open ? " show" : "")} role="status">
        {notice}
      </div>
      <dialog
        ref={dialog}
        className={
          overlay?.kind === "mine"
            ? "drawer"
            : overlay?.kind === "cancel"
              ? "cancelDialog"
              : overlay?.kind
        }
        aria-labelledby="dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="panel">
          <button className="round close" aria-label="Close" onClick={close}>
            <X />
          </button>
          {content()}
        </div>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
