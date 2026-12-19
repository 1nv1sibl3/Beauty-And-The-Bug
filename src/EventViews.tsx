import { Ink, Paper } from "./Issuance";
import { audio } from "./sound";
import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Download,
  LoaderCircle,
  MapPin,
  Ticket,
  UsersRound,
} from "lucide-react";
import {
  type CampusEvent,
  type Booking,
  day,
  deadline,
  shortDate,
  count,
  completed,
} from "./events";
import { Poster, EmptyArt } from "./Art";
import {
  Meta,
  CategoryName,
  Register,
  SaveButton,
  Brand,
  type EventProps,
} from "./Discovery";
export function Detail({ event, booking, toggle, register }: EventProps) {
  const registered = count(event, booking);
  return (
    <>
      <div className="scrollArea">
        <div className="artSlot">
          <Poster event={event} />
        </div>
        <div
          className={
            "sheetBody" + (event.id === "recruit" ? " recruiting" : "")
          }
        >
          <div className="byline">
            <CategoryName event={event} />
            {event.club}
          </div>
          <h2 id="dialog-title">{event.title}</h2>
          {event.id === "recruit" && (
            <strong className="subhead">About the club</strong>
          )}
          <p className="description">{event.description}</p>
          {event.id === "recruit" ? (
            <>
              <h3 className="subhead">Choose a team</h3>
              <ul className="domains">
                {event.domains.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="description">
                Open to all MITAOE students, any year or branch. No experience
                needed.
              </p>
              <div className="schedule">
                <strong>
                  Apply by {shortDate(deadline(event))} · 11:59 PM
                </strong>
                <p>
                  Orientation · {day(event)} · {event.time}
                </p>
                <p>
                  {event.venue} · {event.duration}
                </p>
              </div>
            </>
          ) : (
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
          )}
          <div className="numbers">
            <UsersRound /> {registered}{" "}
            {event.id === "recruit" ? "applications" : "registered"}{" "}
            <span>·</span> {event.interested + Number(!!booking.interested)}{" "}
            interested
          </div>
        </div>
      </div>
      <div className="actions sticky">
        <SaveButton event={event} booking={booking} toggle={toggle} />
        <Register event={event} booking={booking} open={register} />
      </div>
    </>
  );
}

type Receipt = {
  event: CampusEvent;
  booking: Booking;
  fresh: boolean;
  issuing: boolean;
  mine: () => void;
  close: () => void;
  cancel: () => void;
};
export function Pass({
  event,
  booking,
  fresh,
  issuing,
  mine,
  close,
  cancel,
}: Receipt) {
  const [state, setState] = useState<"idle" | "working" | "error" | "done">(
    "idle",
  );
  const { attendee, pass } = booking;
  async function download() {
    setState("working");
    try {
      const { downloadTicket } = await import("./download");
      await downloadTicket(event, pass!, attendee);
      setState("done");
      audio.play("download");
    } catch {
      setState("error");
    }
  }
  const first = attendee?.split(" ")[0];
  return (
    <div className="passScreen scrollArea">
      <div className="receiptHeading">
        <h2 id="dialog-title">
          {fresh
            ? first && first.length <= 16
              ? "You’re in, " + first + "!"
              : "You’re in!"
            : "Your event pass"}
        </h2>
        <p>{fresh ? "Your pass is ready." : "Saved in My Events"}</p>
      </div>
      <Paper issuing={issuing}>
        <Poster event={event} />
        <div className="passInfo">
          <div className="ticketHead">
            <Brand />
            <Ink issuing={issuing} />
          </div>
          <h3>{event.title}</h3>
          <p>{event.club}</p>
          <Meta event={event} />
          {attendee && (
            <div
              className={
                attendee.length > 24 ? "attendee longName" : "attendee"
              }
            >
              <small>Admit one</small>
              <strong dir="auto">{attendee}</strong>
            </div>
          )}
        </div>
        <div className="passStub">
          <div className="barcode" />
          <b>{pass}</b>
        </div>
      </Paper>
      <p className="fine">Saved on this device only.</p>
      {state === "error" && (
        <p role="alert">Couldn’t download. Try again or take a screenshot.</p>
      )}
      <div className="actions">
        <button className="btn secondary" onClick={fresh ? mine : cancel}>
          {fresh ? "View My Events" : "Cancel registration"}
        </button>
        <button
          className="btn primary"
          onClick={download}
          disabled={state === "working"}
        >
          {state === "done" ? (
            <Check className="downloaded" />
          ) : state === "working" ? (
            <LoaderCircle className="working" />
          ) : (
            <Download />
          )}
          Download pass
        </button>
      </div>
      <button className="done" onClick={close}>
        Done
      </button>
    </div>
  );
}
export function Application({
  event,
  booking,
  fresh,
  issuing,
  mine,
  close,
  cancel,
}: Receipt) {
  const a = booking.application!;
  return (
    <div className="scrollArea passScreen application">
      <div className="receiptHeading">
        <h2 id="dialog-title">
          {fresh ? "Application saved" : "Your application"}
        </h2>
        <p>Your Drone Club application is saved in My Events.</p>
      </div>
      <Paper issuing={issuing}>
        <Poster event={event} />
        <div className="passInfo">
          <div className="ticketHead">
            <Brand />
            <Ink application issuing={issuing} />
          </div>
          <dl>
            <dt>Preferred domain</dt>
            <dd>{a.domain}</dd>
            <dt>Year of study</dt>
            <dd>{a.year}</dd>
            <dt>Orientation</dt>
            <dd>
              {day(event)} · {event.time}
              <br />
              {event.venue}
            </dd>
            <dt>Application reference</dt>
            <dd className="reference">
              <Check />
              {a.ref}
            </dd>
          </dl>
        </div>
      </Paper>
      <p className="fine">Saved on this device only.</p>
      <div className="actions">
        <button className="btn secondary" onClick={fresh ? mine : cancel}>
          {fresh ? "View My Events" : "Withdraw application"}
        </button>
        <button className="btn primary" onClick={close}>
          Done
        </button>
      </div>
    </div>
  );
}
export function Cancel({
  event,
  keep,
  remove,
}: {
  event: CampusEvent;
  keep: () => void;
  remove: () => void;
}) {
  const apply = event.id === "recruit";
  return (
    <div className="cancelBody scrollArea">
      <h2 id="dialog-title">
        {apply ? "Withdraw application?" : "Cancel registration?"}
      </h2>
      <p>
        {apply
          ? "Your Drone Club application and reference will be removed."
          : "You’ll give up your spot for " +
            event.title +
            " and lose this pass."}
      </p>
      <div className="actions">
        <button className="btn secondary" onClick={keep}>
          {apply ? "Keep application" : "Keep pass"}
        </button>
        <button className="btn danger" onClick={remove}>
          {apply ? "Yes, withdraw" : "Yes, cancel"}
        </button>
      </div>
    </div>
  );
}
export function MyEvents({
  items,
  close,
  memoryOnly,
}: {
  items: EventProps[];
  close: () => void;
  memoryOnly: boolean;
}) {
  const groups = [
    { label: "Registered", rows: items.filter((i) => i.booking.pass) },
    { label: "Applications", rows: items.filter((i) => i.booking.application) },
    { label: "Interested", rows: items.filter((i) => !completed(i.booking)) },
  ];
  return (
    <>
      <div className="drawerHead">
        <h2 id="dialog-title">My Events</h2>
        <p>{memoryOnly ? "Saved until you reload" : "Saved on this device"}</p>
      </div>
      {!items.length ? (
        <div className="empty scrollArea">
          <EmptyArt saved />
          <h3>No events saved yet</h3>
          <p>
            Bookmark events to keep them together with your passes and
            applications.
          </p>
          <button className="btn primary" onClick={close}>
            Explore events
          </button>
        </div>
      ) : (
        <div className="scrollArea savedList">
          {groups.map(
            ({ label, rows }) =>
              rows.length > 0 && (
                <section key={label}>
                  <h3>
                    {label} <span>{rows.length}</span>
                  </h3>
                  {rows.map(({ event, booking, register, details }) => (
                    <button
                      key={event.id}
                      onClick={completed(booking) ? register : details}
                    >
                      <Poster event={event} />
                      <span>
                        <b>{event.title}</b>
                        {day(event)} · {event.time}
                        <strong
                          className={completed(booking) ? "registered" : ""}
                        >
                          {booking.pass
                            ? "View pass"
                            : booking.application
                              ? "View application"
                              : event.id === "recruit"
                                ? "Application details"
                                : "Event details"}
                        </strong>
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
                </section>
              ),
          )}
        </div>
      )}
    </>
  );
}
