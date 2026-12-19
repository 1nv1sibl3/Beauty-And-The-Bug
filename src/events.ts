export const categories = [
  "All",
  "Tech",
  "Design",
  "Cultural",
  "Sports",
  "Recruitment",
] as const;
export type Category = (typeof categories)[number];
export const domains = [
  "AI and Computer Vision",
  "Embedded Systems",
  "Mechanical Design",
  "Flight Operations",
  "Media and Management",
] as const;
export type Domain = (typeof domains)[number];
export const years = [
  "First year",
  "Second year",
  "Third year",
  "Fourth year",
  "Postgraduate",
] as const;
const lineup = [
  {
    id: "sound",
    title: "Soundcheck",
    topic: "Campus music festival",
    club: "MITAOE Music Club",
    category: "Cultural",
    venue: "Open Air Theatre",
    offset: 7,
    time: "6:00 PM",
    duration: "3 hr",
    capacity: 600,
    registered: 438,
    interested: 526,
    color: "#ffda36",
    description:
      "Catch the campus bands on one stage, from acoustic opening sets to a headline rock show. Bring your friends and a picnic mat. Gates open at 5:30 PM.",
  },
  {
    id: "build",
    title: "Build with AI",
    topic: "Hands-on AI workshop",
    club: "GDG on Campus MITAOE",
    category: "Tech",
    venue: "Computer Lab 3",
    offset: 1,
    time: "10:00 AM",
    duration: "2 hr",
    capacity: 80,
    registered: 68,
    interested: 124,
    color: "#244cff",
    description:
      "Turn your class notes into a study assistant. Work through a guided build with GDG mentors, then test your prototype with a partner. Bring a laptop. Beginners welcome.",
  },
  {
    id: "pixel",
    title: "Pixel Perfect",
    topic: "UI/UX design challenge",
    club: "Design Club",
    category: "Design",
    venue: "Design Studio",
    offset: 2,
    time: "2:00 PM",
    duration: "90 min",
    capacity: 60,
    registered: 39,
    interested: 85,
    color: "#c1a4fa",
    description:
      "Redesign a campus app screen against the clock in Figma. Enter solo or pair up at the studio. Bring your laptop and stay for live critiques from the design team.",
  },
  {
    id: "recruit",
    title: "Drone Club Recruitment",
    club: "MITAOE Drone Club",
    category: "Tech",
    topic: "Drone Club recruitment",
    venue: "Innovation Centre",
    offset: 6,
    time: "9:30 AM",
    duration: "90 min",
    registered: 32,
    interested: 64,
    color: "#075054",
    domains,
    description:
      "We build and fly quadcopters at MITAOE. Learn to wire a flight controller, train a vision model or plan a test flight alongside student mentors.",
  },
  {
    id: "mic",
    title: "The Open Mic",
    topic: "Poetry, comedy & live music",
    club: "Literary & Cultural Club",
    category: "Cultural",
    venue: "Café Courtyard",
    offset: 3,
    time: "5:30 PM",
    duration: "2 hr",
    capacity: 120,
    registered: 96,
    interested: 164,
    color: "#ff6244",
    description:
      "Try a new verse, a five-minute set or an acoustic cover in the courtyard. Your pass covers audience entry. To perform, sign up at the sound desk from 5 PM.",
  },
  {
    id: "kick",
    title: "Campus Kickoff",
    topic: "Five-a-side football tournament",
    club: "Sports Club",
    category: "Sports",
    venue: "Football Ground",
    offset: 4,
    time: "4:00 PM",
    duration: "3 hr",
    capacity: 100,
    registered: 75,
    interested: 112,
    color: "#b4ef62",
    description:
      "Join the interdepartmental five-a-side cup. Register individually and meet your teammates at the ground 20 minutes before kickoff. Wear boots and shin guards.",
  },
  {
    id: "flag",
    title: "Capture the Flag",
    topic: "Cybersecurity competition",
    club: "Cybersecurity Club",
    category: "Tech",
    venue: "Network Lab",
    offset: 5,
    time: "11:00 AM",
    duration: "3 hr",
    capacity: 64,
    registered: 48,
    interested: 93,
    color: "#181921",
    description:
      "Team up for a beginner-friendly series of logic puzzles and digital scavenger hunts. Form teams of two on arrival. Lab computers are provided.",
  },
  {
    id: "sky",
    title: "Beyond the Sky",
    topic: "Drone demo & club recruitment",
    club: "Drone Club",
    category: "Tech",
    venue: "Innovation Centre",
    offset: 6,
    time: "9:30 AM",
    duration: "90 min",
    capacity: 50,
    registered: 32,
    interested: 64,
    color: "#8cd2ff",
    description:
      "See a live quadcopter demo and meet the students behind its airframe and flight controls. Explore the build teams and find out how to join this semester.",
  },
] as const;
export type CampusEvent = (typeof lineup)[number] & { date: Date };
export type Booking = {
  day?: number;
  interested?: boolean;
  pass?: string;
  attendee?: string;
  application?: { ref: string; domain: Domain; year: string };
};
export const completed = (b: Booking) => !!(b.pass || b.application);
export const count = (event: CampusEvent, b: Booking) =>
  event.registered + Number(completed(b));
export function reference(prefix: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return (
    prefix +
    "-" +
    Array.from(bytes, (n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
export type Saved = Record<string, Booking>;
export function read(key: string) {
  try {
    return localStorage.getItem("afterclass." + key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string) {
  try {
    localStorage.setItem("afterclass." + key, value);
    return true;
  } catch {
    return false;
  }
}
// Keep tickets tied to a specific event date, including across midnight.
export function getEvents(): CampusEvent[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return lineup
    .filter((event) => event.id !== "sky" || read("date.sky") !== null)
    .map((event) => {
      const date = new Date(Number(read("date." + event.id)));
      if (!Number.isFinite(date.getTime()) || date < today) {
        date.setTime(today.getTime());
        date.setDate(date.getDate() + event.offset);
        write("date." + event.id, String(date.getTime()));
      }
      return { ...event, date };
    });
}
export function getSaved(events: CampusEvent[]): Saved {
  try {
    const saved = JSON.parse(read("saved") || "{}");
    return Object.fromEntries(
      events
        .filter((e) => saved[e.id]?.day === e.date.getTime())
        .map((e) => [e.id, saved[e.id]]),
    );
  } catch {
    return {};
  }
}
const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
export const day = (event: CampusEvent) => dateFormat.format(event.date);
export const shortDate = (date: Date) => dateFormat.format(date);
export function deadline(event: CampusEvent) {
  const due = new Date(event.date);
  due.setDate(due.getDate() - 3);
  due.setHours(23, 59, 59, 999);
  return due;
}
export function matches(event: CampusEvent, category: Category, term: string) {
  const recruit = event.id === "recruit";
  if (
    category !== "All" &&
    category !== event.category &&
    !(category === "Recruitment" && recruit)
  )
    return false;
  const fields = [
    event.title,
    event.category,
    event.topic,
    event.venue,
    event.club,
    day(event),
    event.time,
  ];
  if (recruit)
    fields.push(
      ...event.domains,
      "apply application recruitment orientation club hiring",
      shortDate(deadline(event)),
    );
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, "and");
  return normalize(fields.join(" ")).includes(normalize(term.trim()));
}
// Keep the former drone demo available to holders of existing passes only.
export const events = getEvents();
export const featured = events[0];
export const cards = events.filter((e) => e.id !== "sound" && e.id !== "sky");
