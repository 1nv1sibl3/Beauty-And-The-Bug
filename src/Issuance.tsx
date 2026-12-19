import { art } from "./Art";
import { audio } from "./sound";
import type { Booking, CampusEvent } from "./events";
import { useEffectEvent, useLayoutEffect, useId, type ReactNode } from "react";
import "./issuance.css";

// Faceplate, pinch rollers and paper throat share a single contact line at y=98.
function Dispenser() {
  return (
    <svg aria-hidden="true" className="dispenser" viewBox="0 0 520 110">
      <defs>
        <linearGradient id="housing" x2="0" y2="1">
          <stop stopColor="#62635e" />
          <stop offset=".15" stopColor="#41423f" />
          <stop offset=".2" stopColor="#262726" />
          <stop offset=".8" stopColor="#191a19" />
          <stop offset="1" stopColor="#090a09" />
        </linearGradient>
        <linearGradient id="fascia" x2=".21" y2="1">
          <stop stopColor="#424340" />
          <stop offset="1" stopColor="#262725" />
        </linearGradient>
        <linearGradient id="roller" x2="0" y2="1">
          <stop stopColor="#121313" />
          <stop offset=".3" stopColor="#999b96" />
          <stop offset=".56" stopColor="#4e514f" />
          <stop offset="1" stopColor="#171817" />
        </linearGradient>
        <pattern
          id="knurls"
          width="5"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path stroke="#0b0c0a" strokeWidth="1.8" d="M2 0V12" />
          <path stroke="#b3b4ad" strokeWidth=".55" d="M4 0V12" />
        </pattern>
      </defs>
      <path
        d="M6 31Q6 24 11 18L22 6Q26 2 35 2H485Q494 2 498 6L510 19Q514 24 514 31V93Q514 107 500 107H20Q6 107 6 93Z"
        fill="url(#housing)"
        stroke="#141512"
        strokeWidth="3"
      />
      <path d="M27 7H492M15 20H504" stroke="#ffffff" strokeOpacity=".19" />
      <path d="M56 4H88L80 20H44Z" fill="#ffd83b" />
      <path d="M93 4H100L93 20H85Z" fill="#ffd83b" />
      <rect
        x="10"
        y="22"
        width="500"
        height="79"
        rx="12"
        fill="url(#fascia)"
        stroke="#111210"
        strokeWidth="2"
      />
      <path d="M17 26H503M16 73H504" stroke="#ffffff" strokeOpacity=".16" />
      <path d="M12 71H508" stroke="#121310" strokeWidth="2" />
      <rect x="31" y="31" width="38" height="34" rx="7" fill="#151612" />
      <rect x="32" y="31" width="36" height="32" rx="6" fill="#ffda36" />
      <image
        href={import.meta.env.BASE_URL + "mark.svg"}
        x="38"
        y="35"
        width="24"
        height="24"
      />
      <g fontFamily="DM, sans-serif">
        <text
          x="80"
          y="47"
          fill="#111210"
          stroke="#0e0f0d"
          strokeWidth="1.7"
          fontSize="13"
          fontWeight="800"
          letterSpacing="1.35"
        >
          AFTERCLASS TICKET CO.
        </text>
        <text
          x="80"
          y="46"
          fill="#efeee6"
          fontSize="13"
          fontWeight="800"
          letterSpacing="1.35"
        >
          AFTERCLASS TICKET CO.
        </text>
        <text
          x="81"
          y="60"
          fill="#bbbcb4"
          letterSpacing=".55"
          fontSize="10.5"
          fontWeight="600"
        >
          Powered by BlitzHack
        </text>
      </g>
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d={`M${308 + i * 7} 38l-6 19`}
          stroke="#141512"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      ))}
      <rect
        x="396"
        y="35"
        width="54"
        height="24"
        rx="12"
        fill="#161714"
        stroke="#53544f"
      />
      <path d="M425 43h15l-7.5 8Z" fill="#ffdb39" />
      <circle cx="409" cy="47" r="7" fill="#070907" />
      <circle className="pilot" cx="409" cy="47" r="4.5" fill="#526150" />
      {[20, 500].map((x) => (
        <g key={x}>
          <circle cx={x} cy="48" r="4.5" fill="#171815" stroke="#565854" />
          <path d={`M${x - 2} 50l4-4`} stroke="#757773" strokeWidth="1.6" />
        </g>
      ))}
      <rect
        x="19"
        y="77"
        width="482"
        height="26"
        rx="8"
        fill="#080907"
        stroke="#50514e"
        strokeWidth="1.3"
      />
      <rect x="30" y="80" width="460" height="14" rx="5" fill="url(#roller)" />
      {[47, 150, 253, 356, 425].map((x, i) => (
        <g key={x} transform={`translate(${x} 80)`}>
          <rect width="48" height="14" rx="3" fill="#343635" />
          <rect width="48" height="14" fill="url(#knurls)" />
          <rect
            className="rollerBand"
            width="48"
            height="2"
            fill="#f5f2d3"
            opacity=".38"
          />
          {i < 4 && <path d="M51 0v14" stroke="#070706" strokeWidth="3" />}
        </g>
      ))}
      <path d="M27 96H493" stroke="#151715" strokeWidth="2" />
      <path
        d="M13 85v7q0 10 10 10h6M507 85v7q0 10-10 10h-6"
        stroke="#ffda34"
        strokeWidth="5"
        fill="none"
      />
    </svg>
  );
}

function Stamp() {
  return (
    <svg className="stampTool" aria-hidden="true" viewBox="0 0 200 164">
      <defs>
        <linearGradient id="walnut">
          <stop stopColor="#442012" />
          <stop offset=".17" stopColor="#984a25" />
          <stop offset=".34" stopColor="#d7894d" />
          <stop offset=".54" stopColor="#a35429" />
          <stop offset=".82" stopColor="#733417" />
          <stop offset="1" stopColor="#39180d" />
        </linearGradient>
        <linearGradient id="brass">
          <stop stopColor="#744117" />
          <stop offset=".22" stopColor="#ffd488" />
          <stop offset=".6" stopColor="#c48639" />
          <stop offset="1" stopColor="#744117" />
        </linearGradient>
      </defs>
      <g stroke="#271910" strokeWidth="2.4" strokeLinejoin="round">
        <rect x="9" y="127" width="182" height="35" rx="6" fill="#301717" />
        <rect x="10" y="128" width="180" height="28" rx="5" fill="#8c3730" />
        <rect x="5" y="120" width="190" height="24" rx="5" fill="#252621" />
        <rect x="3" y="106" width="194" height="28" rx="5" fill="#82401e" />
        <path d="M4 107l16-20h160l16 20Z" fill="#ca8048" />
        <ellipse cx="100" cy="96" rx="43" ry="6" fill="#542913" opacity=".6" />
        <path
          d="M60 93C52 83 92 72 68 50C46 30 54 4 100 4S154 30 132 50C108 72 148 83 140 93Q100 100 60 93Z"
          fill="url(#walnut)"
        />
        <path
          d="M65 80Q100 85 135 80L140 91Q100 98 60 91Z"
          fill="url(#brass)"
        />
        <rect x="11" y="112" width="178" height="15" rx="3" fill="#ffda37" />
      </g>
      <path
        d="M69 27Q72 14 94 13"
        stroke="#ffdda6"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".68"
        fill="none"
      />
      <path
        d="M62 41q36 12 76 0M70 51q31 10 60 0M77 62q24 7 46 0M75 72q21 7 50 0"
        fill="none"
        stroke="#512a13"
        opacity=".5"
      />
      <path
        d="M18 120h164"
        stroke="#262420"
        strokeWidth="8"
        strokeDasharray="3 5"
      />
    </svg>
  );
}

// Fixed pinholes keep the same worn rubber impression on screen and in the PNG.
const flecks = Array.from({ length: 420 }, (_, i) => {
  const x = (((i * 149.31) % 195) + 2).toFixed(1);
  const y = (Math.abs(Math.sin(i * 431.9)) * 49 + 1).toFixed(1);
  const size = (0.45 + (i % 7) * 0.23).toFixed(1);
  return `M${x} ${y}l${size} -.4v${size}h-${size}Z`;
}).join("");

export function Ink({
  application = false,
  issuing,
}: {
  application?: boolean;
  issuing: boolean;
}) {
  const mask = useId();
  const label = application ? "APPLICATION RECEIVED" : "REGISTERED";
  return (
    <span className={application ? "inkBox blueInk" : "inkBox"}>
      <svg
        className="imprint"
        role="img"
        aria-label={label}
        viewBox="0 0 200 52"
      >
        <mask id={mask}>
          <rect width="200" height="52" fill="white" />
          <path d={flecks} fill="black" />
        </mask>
        <g mask={`url(#${mask})`} fill="currentColor">
          <g stroke="currentColor" fill="none">
            <rect
              x="2.5"
              y="2.5"
              width="195"
              height="47"
              rx="5"
              strokeWidth="4"
            />
            <rect
              x="8"
              y="8"
              width="184"
              height="36"
              rx="2"
              strokeWidth="1.6"
            />
          </g>
          <text
            x="100"
            y={application ? 34 : 37}
            fontSize={application ? 20 : 28}
            textAnchor="middle"
            textLength={application ? 167 : 158}
            lengthAdjust="spacingAndGlyphs"
            fontFamily="Anton,sans-serif"
          >
            {label}
          </text>
        </g>
      </svg>
      {issuing && <Stamp />}
    </span>
  );
}

export function Paper({
  issuing,
  children,
}: {
  issuing: boolean;
  children: ReactNode;
}) {
  return (
    <div className="press">
      {issuing && <Dispenser />}
      <div className="paperSlot">
        <div className="ticketPass">{children}</div>
      </div>
    </div>
  );
}

export function Shredder({
  event,
  booking,
  finish,
  reduced,
}: {
  event: CampusEvent;
  booking: Booking;
  finish: () => void;
  reduced: boolean;
}) {
  const id = useId();
  const Design = art[event.id];
  const done = useEffectEvent(finish);
  useLayoutEffect(() => {
    if (reduced) {
      done();
      return;
    }
    audio.play("shred");
    const stop = () => done();
    const timer = setTimeout(stop, 1260);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", stop);
      audio.cancel("shred");
    };
  }, [reduced]);
  const ref = booking.application?.ref ?? booking.pass;
  return (
    <div className="shredBody">
      <h2 id="dialog-title">
        {booking.application
          ? "Application withdrawn"
          : "Registration cancelled"}
      </h2>
      {!reduced && (
        <>
          <div className="shredStage" aria-hidden="true">
            <svg viewBox="0 0 520 500" className="shredArt">
              <defs>
                <clipPath id={id + "edge"}>
                  <rect width="260" height="240" rx="9" />
                </clipPath>
                <g id={id} clipPath={`url(#${id}edge)`}>
                  <rect width="260" height="240" fill="#fffaf0" />
                  <rect width="260" height="117" fill={event.color} />
                  {event.id === "sound" ? (
                    <g fontFamily="Anton" fill="#191917">
                      <text x="11" y="69" fontSize="25">
                        SOUNDCHECK
                      </text>
                      <svg x="133" width="133" height="117">
                        <Design />
                      </svg>
                    </g>
                  ) : (
                    <svg
                      viewBox="0 0 480 216"
                      width="260"
                      height="117"
                      fontFamily="Anton"
                    >
                      <Design />
                    </svg>
                  )}
                  <g fill="#191917" fontFamily="DM" fontWeight="800">
                    <text x="14" y="145" fontSize="16">
                      {event.title}
                    </text>
                    <text x="14" y="170" fontSize="13" fontWeight="600">
                      {booking.application?.domain ??
                        booking.attendee?.slice(0, 23)}
                    </text>
                    <path
                      d="M0 188H260"
                      stroke="#99968c"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                    />
                    <path
                      d="M13 214H114"
                      stroke="#151512"
                      strokeWidth="26"
                      strokeDasharray="1 1 4 2 1 2 3 1 2 1"
                    />
                    <text x="130" y="218" fontSize="13">
                      {ref}
                    </text>
                  </g>
                </g>
              </defs>
              <svg x="130" y="0" width="260" height="262" overflow="hidden">
                <g className="intoBlades">
                  <use href={"#" + id} />
                </g>
              </svg>
              {/* Each ribbon is a different slice of the same sheet, fed at the same rate. */}
              <svg x="0" y="291" width="520" height="209" overflow="hidden">
                <g className="strips">
                  {Array.from({ length: 13 }, (_, i) => (
                    <g
                      key={i}
                      style={
                        {
                          "--curl": (i - 6) * 0.98 + Math.sin(i) * 2 + "deg",
                          "--fall": ((i * 13) % 43) + "px",
                        } as React.CSSProperties
                      }
                      className="ribbon"
                    >
                      <svg
                        x={130 + i * 20}
                        width="18.8"
                        height="240"
                        viewBox={`${20 * i} 0 18.8 240`}
                        overflow="hidden"
                      >
                        <use href={"#" + id} />
                      </svg>
                    </g>
                  ))}
                </g>
              </svg>
            </svg>
            <Dispenser />
          </div>
          <button className="skipPrint" onClick={finish}>
            <span>Skip</span>
          </button>
        </>
      )}
    </div>
  );
}
