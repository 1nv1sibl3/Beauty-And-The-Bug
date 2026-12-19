import { audio } from "./sound";
import { memo, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Star,
  TicketCheck,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Check,
  Search,
  X,
} from "lucide-react";
import {
  categories,
  day,
  shortDate,
  deadline,
  completed,
  count,
  featured,
  cards,
  matches,
  type Category,
  type Booking,
  type Saved,
  type CampusEvent,
} from "./events";
import { RecordArt, Poster, EmptyArt } from "./Art";
export function Brand() {
  return (
    <span className="brand">
      <img
        src={import.meta.env.BASE_URL + "mark.svg"}
        width="36"
        height="36"
        alt=""
      />
      <span>Afterclass.</span>
    </span>
  );
}
export function CategoryName({ event }: { event: CampusEvent }) {
  return (
    <span
      className={
        "category " + (event.id === "recruit" ? "Recruitment" : event.category)
      }
    >
      {event.id === "recruit" ? "Recruitment" : event.category}
    </span>
  );
}
export function SaveButton({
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
export function Register({
  event,
  booking,
  open,
}: {
  event: CampusEvent;
  booking: Booking;
  open: () => void;
}) {
  const apply = event.id === "recruit";
  const closed =
    apply && !booking.application && deadline(event).getTime() < Date.now();
  return (
    <button className="btn primary" disabled={closed} onClick={open}>
      {completed(booking) ? (
        <>
          <TicketCheck />
          {apply ? "View application" : "View pass"}
        </>
      ) : closed ? (
        "Applications closed"
      ) : (
        <>
          {apply ? "Apply now" : "Register"}
          <ArrowUpRight />
        </>
      )}
    </button>
  );
}
export function Meta({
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

export function Featured({
  booking,
  event,
  details,
  toggle,
  register,
  onHover,
}: EventProps & { onHover: (active: boolean) => void }) {
  return (
    <section
      aria-label="Featured event"
      className="featured print"
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHover(true);
      }}
      onPointerLeave={() => onHover(false)}
      onPointerCancel={() => onHover(false)}
    >
      <div className="featureInfo">
        <div className="eyebrow">
          <Star fill="currentColor" />
          Featured event
        </div>
        <h1>
          <button className="cover" onClick={details}>
            <span>{event.title}</span>
          </button>
        </h1>
        <p>
          {event.topic} <span>by</span> <b>{event.club}</b>
        </p>
        <Meta event={event} featured />
        <div className="actions">
          <Register event={event} booking={booking} open={register} />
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
export type EventProps = {
  event: CampusEvent;
  booking: Booking;
  details: () => void;
  toggle: () => void;
  register: () => void;
};

const month = new Intl.DateTimeFormat("en-US", { month: "short" });
const Card = memo(function Card({
  event,
  resolve,
  entry,
  hidden,
}: {
  event: CampusEvent;
  resolve: (event: CampusEvent, booking?: Booking) => EventProps;
  hidden: boolean;
  entry?: Booking;
}) {
  const { booking, details, toggle, register } = resolve(event, entry);
  const recruit = event.id === "recruit";
  const date = recruit ? deadline(event) : event.date;
  const open = +date > Date.now();
  const name = event.title;
  return (
    <article className="card" hidden={hidden} data-event={event.id}>
      <Poster event={event} />
      <SaveButton event={event} booking={booking} toggle={toggle} compact />
      <div className="cardInfo">
        <div className="when">
          <div className="dateBlock">
            <b>{date.getDate()}</b>
            <span>{month.format(date)}</span>
          </div>
          <div>
            <strong>
              {recruit ? (open ? "Apply by " : "Closed ") : ""}
              {shortDate(date).split(",")[0]} ·{" "}
              {recruit ? "11:59 PM" : event.time}
            </strong>
            <span>{recruit ? "Orientation · " + day(event) : event.venue}</span>
          </div>
        </div>
        <h3>
          <button className="cover" aria-label={name} onClick={details}>
            {recruit
              ? booking.application
                ? "Application saved"
                : open
                  ? "Applications open"
                  : "Applications closed"
              : event.topic}
            <ArrowUpRight />
          </button>
        </h3>
        <p>{event.club}</p>
        <div className="cardBottom">
          {completed(booking) ? (
            <button className="link registered" onClick={register}>
              <Check />
              {recruit ? "View application" : "View pass"}
            </button>
          ) : (
            <CategoryName event={event} />
          )}
          <span>
            {count(event, booking)} {recruit ? "applications" : "registered"}
          </span>
        </div>
      </div>
    </article>
  );
});

function slide(button: HTMLButtonElement) {
  const old = button.parentElement?.querySelector("[aria-pressed=true]");
  if (
    !old ||
    button.closest(".reduced") ||
    !button.animate ||
    !window.KeyframeEffect ||
    !("pseudoElement" in KeyframeEffect.prototype)
  )
    return;
  const a = old.getBoundingClientRect(),
    b = button.getBoundingClientRect();
  if (Math.abs(a.top - b.top) > 1) return;
  const dx = a.left - b.left + (a.width - b.width) / 2;
  button.animate(
    [
      {
        transform: "translateX(" + dx + "px) scaleX(" + a.width / b.width + ")",
      },
      { transform: "none" },
    ],
    {
      duration: 230,
      easing: "cubic-bezier(.2,.8,.23,1)",
      pseudoElement: "::after",
    },
  );
}
export const Discovery = memo(function Discovery({
  props,
  saved,
}: {
  saved: Saved;
  props: (event: CampusEvent, booking?: Booking) => EventProps;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const search = useRef<HTMLInputElement>(null);
  const filtering = !!query.trim() || category !== "All";
  const showFeatured = filtering && matches(featured, category, query);
  const visible = cards.filter((e) => matches(e, category, query));
  const total = visible.length + Number(showFeatured);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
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
  }, []);
  function clear() {
    setQuery("");
    search.current?.focus();
  }
  return (
    <section aria-label="Discover events" className="discover">
      <div className="tools">
        <div className="heading">
          <h2>What’s happening</h2>
          <span role="status">
            {total} {filtering ? "result" : "event"}
            {total !== 1 ? "s" : ""}
          </span>
        </div>
        <div
          className="search"
          onClick={(e) => {
            if (e.target === e.currentTarget) search.current?.focus();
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
                if (query) clear();
                else e.currentTarget.blur();
              }
            }}
          />
          {query ? (
            <button aria-label="Clear search" onClick={clear}>
              <X />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        <div className="filters" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={(e) => {
                if (category !== c) {
                  slide(e.currentTarget);
                  audio.play("tick");
                  setCategory(c);
                }
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {showFeatured && (
        <button
          className="featureMatch"
          onClick={props(featured, saved[featured.id]).details}
        >
          <Star fill="currentColor" />
          Featured match · Soundcheck
          <ArrowUpRight />
        </button>
      )}
      <div className="grid">
        {cards.map((event) => (
          <Card
            key={event.id}
            hidden={!visible.includes(event)}
            resolve={props}
            entry={saved[event.id]}
            event={event}
          />
        ))}
      </div>
      {!total && (
        <div className="empty">
          <EmptyArt />
          <h3>No events found</h3>
          <p>
            {query.trim()
              ? "No matches for “" +
                query.trim() +
                "”" +
                (category === "All" ? "" : " in " + category) +
                ". "
              : ""}
            Try another club, venue or topic.
          </p>
          <button
            className="btn primary"
            onClick={() => {
              setCategory("All");
              clear();
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
});
