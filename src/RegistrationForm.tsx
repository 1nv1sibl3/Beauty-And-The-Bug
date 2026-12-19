import { useState, useRef, type FormEvent, type RefObject } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Poster } from "./Art";
import {
  day,
  deadline,
  shortDate,
  years,
  type CampusEvent,
  type Domain,
} from "./events";

export type Contact = { name: string; email: string };
export type Submission = {
  name: string;
  application?: { domain: Domain; year: string };
};
type Field = "name" | "email" | "year" | "domain";
type Errors = Partial<Record<Field, string>>;
type Props = {
  event: CampusEvent;
  contact: RefObject<Contact>;
  back: () => void;
  onSubmit: (submission: Submission) => void;
};

export function RegistrationForm({ event, contact, back, onSubmit }: Props) {
  const [values, setValues] = useState({
    ...contact.current,
    year: "",
    domain: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const sent = useRef(false);
  const recruit = event.id === "recruit";
  function change(field: Field, value: string) {
    setValues({ ...values, [field]: value });
    if (field === "name" || field === "email") contact.current[field] = value;
    setErrors({ ...errors, [field]: undefined });
  }
  function sample() {
    contact.current = { name: "Aarav Sharma", email: "aarav@example.com" };
    setValues({
      ...contact.current,
      year: years[1],
      domain: recruit ? event.domains[0] : "",
    });
    setErrors({});
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sent.current) return;
    const name = values.name.trim().replace(/\s+/g, " ");
    const issues: Errors = {};
    if (!name || !/[\p{L}]/u.test(name))
      issues.name = "Enter your name as you’d like it to appear.";
    const email = values.email.trim();
    if (
      !email ||
      !/^\S+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ||
      e.currentTarget.querySelector<HTMLInputElement>("#email")!.validity
        .typeMismatch
    )
      issues.email = "Enter an email like aarav@example.com.";
    const domain = recruit
      ? event.domains.find((d) => d === values.domain)
      : undefined;
    if (recruit && !values.year) issues.year = "Choose your year of study.";
    if (recruit && !domain)
      issues.domain = "Choose the team you’d like to join.";
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>("#" + first)?.focus();
      return;
    }
    sent.current = true;
    onSubmit({
      name,
      application: domain ? { domain, year: values.year } : undefined,
    });
  }
  function field(id: Field, label: string, options?: readonly string[]) {
    const error = errors[id];
    const shared = {
      id,
      name: id,
      required: true,
      value: values[id],
      "aria-invalid": !!error,
      "aria-describedby": error ? id + "-error" : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {options ? (
          <select {...shared} onChange={(e) => change(id, e.target.value)}>
            <option value="">
              {id === "year" ? "Select year" : "Select a domain"}
            </option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input
            {...shared}
            autoComplete={id}
            maxLength={id === "name" ? 120 : 254}
            type={id === "name" ? "text" : "email"}
            placeholder={id === "name" ? "Your full name" : "you@example.com"}
            onChange={(e) => change(id, e.target.value)}
          />
        )}
        {error && (
          <span id={id + "-error"} role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
  return (
    <form noValidate onSubmit={submit}>
      <div className="scrollArea formBody">
        <h2 id="dialog-title">
          {recruit ? "Apply to Drone Club" : "Register for " + event.title}
        </h2>
        <div className="summary">
          <Poster event={event} />
          <div>
            <strong>{event.club}</strong>
            <p>
              {recruit ? "Orientation · " : ""}
              {day(event)} · {event.time}
            </p>
            <p>{event.venue}</p>
          </div>
        </div>
        <div className="sample">
          <span>
            {recruit
              ? "Apply by " + shortDate(deadline(event))
              : event.capacity - event.registered + " spots left"}
          </span>
          <button type="button" onClick={sample}>
            Use sample details
          </button>
        </div>
        {field("name", "Full name")}
        {field("email", "Email address")}
        {recruit && (
          <>
            {field("year", "Year of study", years)}
            {field("domain", "Preferred domain", event.domains)}
          </>
        )}
        <p className="fine">
          Demo {recruit ? "application" : "registration"}. No information is
          sent to the organiser.
        </p>
      </div>
      <div className="actions sticky">
        <button className="btn back" type="button" onClick={back}>
          <ArrowLeft />
          Back
        </button>
        <button className="btn primary" type="submit">
          {recruit ? "Submit application" : "Confirm registration"}
          <ArrowRight />
        </button>
      </div>
    </form>
  );
}
