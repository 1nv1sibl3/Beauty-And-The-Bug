import { useId, memo } from "react";
import type { CampusEvent } from "./events";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);
function Spark({
  x,
  y,
  r = 1,
  fill = "#151515",
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r})`}
      d="M0 -25 Q2 -3 20 0 Q2 2 0 25 Q-2 2 -20 0 Q-2 -2 0 -25Z"
      fill={fill}
    />
  );
}
function Burst({ teeth = 14 }: { teeth?: number }) {
  return (
    <polygon
      points={range(teeth * 2)
        .map((i) => {
          const a = (Math.PI * i) / teeth,
            r = i % 2 ? 69 : 100;
          return [r * Math.cos(a), r * Math.sin(a)].join(",");
        })
        .join(" ")}
    />
  );
}
export const RecordArt = memo(function RecordArt() {
  const uid = useId();
  return (
    <svg viewBox="0 0 490 348" className="vinyl" aria-hidden="true">
      <defs>
        <linearGradient id={uid + "shine"} x2="0.86" y2="0.5">
          {[
            "#090908",
            "#393937",
            "#121211",
            "#040404",
            "#161616",
            "#050505",
            "#292929",
            "#0a0a09",
          ].map((color, i) => (
            <stop key={i} offset={i / 7} stopColor={color} />
          ))}
        </linearGradient>
        <path
          id={uid + "rim"}
          d="M -48 0 A48 48 0 1 1 48 0 A48 48 0 1 1 -48 0"
        />
      </defs>
      <g className="waves" fill="none" stroke="#191917" strokeWidth="2.4">
        {range(6).map((i) => (
          <path
            key={i}
            transform={`translate(0 ${i * 8})`}
            pathLength="1"
            d="M0 183 Q31 210 70 159 T146 152 M350 167 Q383 112 423 146 T510 113"
          />
        ))}
      </g>
      <g data-subject="" className="record" transform="translate(243 174)">
        <circle cx="5" cy="8" r="160" fill="#311600" opacity=".21" />
        <circle
          r="160"
          fill={`url(#${uid}shine)`}
          stroke="#050505"
          strokeWidth="3"
        />
        <g className="reflections" fill="#faf8e7">
          <path
            opacity=".11"
            d="M0 0L-143 -67A158 158 0 0 1 -75 -139Z M0 0L143 67A158 158 0 0 1 75 139Z"
          />
          <path
            opacity=".08"
            d="M0 0L-112 -111A158 158 0 0 1 -86 -132Z M0 0L112 111A158 158 0 0 1 86 132Z"
          />
          <path
            opacity=".07"
            d="M0 0L135 -81A158 158 0 0 1 154 -35Z M0 0L-135 81A158 158 0 0 1 -154 35Z"
          />
        </g>
        <g className="platter">
          <g className="disc">
            <g className="grooves">
              {range(42).map((i) => (
                <circle
                  key={i}
                  r={67 + 2.16 * i}
                  fill="none"
                  stroke={i % 9 === 0 ? "#fff" : "#999"}
                  strokeWidth={i % 9 === 0 ? 1.2 : 0.7}
                  opacity={i % 9 === 0 ? 0.34 : 0.41}
                />
              ))}
            </g>
            <g className="label" transform="rotate(-13)">
              <circle r="61" fill="#ff542b" stroke="#080807" strokeWidth="4" />
              <circle r="56" fill="none" stroke="#181814" />
              <circle r="42" fill="none" stroke="#181814" strokeWidth="1.2" />
              <text
                fontFamily="Arial"
                fontSize="8"
                fontWeight="bold"
                letterSpacing="1.95"
              >
                <textPath href={"#" + uid + "rim"} textLength="300">
                  AFTERCLASS RECORDS ★ MITAOE MUSIC CLUB ★ 33 RPM ★{" "}
                </textPath>
              </text>
              <path
                d="M-4 -36H25L6 -8H31L-17 38L-7 8H-30Z"
                stroke="#141414"
                strokeWidth="3"
                fill="#ffdb33"
              />
              <circle r="6" fill="#151515" />
              <circle r="3" fill="#ffda36" />
            </g>
          </g>
        </g>
      </g>
      <g
        fill="none"
        stroke="#fffdf1"
        strokeWidth="4"
        className="orbit"
        transform="rotate(-26 244 178)"
      >
        <path d="M88 140 C-142 165 155 299 442 211 Q542 176 399 140" />
      </g>
      <g className="stars">
        <Spark x={89} y={69} r={1.4} />
        <Spark x={56} y={99} r={0.62} />
        <Spark x={413} y={288} r={1.6} />
        <Spark x={449} y={259} r={0.65} />
        <Spark x={358} y={84} r={1} fill="white" />
        <Spark x={136} y={270} r={0.74} fill="white" />
      </g>
      <g className="note">
        <g transform="translate(400 68) rotate(14)">
          <path d="M0 0V-32L36 -43V-9H31V-30L5 -22V0Z" />
          <ellipse cx="-5" rx="10" ry="7" transform="rotate(-20)" />
          <ellipse
            cx="26"
            cy="-9"
            rx="10"
            ry="7"
            transform="rotate(-20 26 -9)"
          />
        </g>
      </g>
      <path d="M50 271l24 -38 -3 25 15 -4 -27 41 6 -28z" />
    </svg>
  );
});
function Build() {
  return (
    <>
      <g stroke="#9ae1ff" opacity=".38" strokeWidth=".9">
        {range(21).map((i) => (
          <path
            key={i}
            d={`M${i * 32 - 155} 216L${230 + i * 10} 84M0 ${128 + i * i * 1.16}h480`}
          />
        ))}
      </g>
      <g
        transform="translate(42 4) skewX(-8) scale(.91 .96)"
        fontSize="99"
        fill="#fffadf"
        letterSpacing="-3"
      >
        <text y="101">BUILD</text>
        <text y="189" fontSize="92">
          WITH AI
        </text>
      </g>
      <g
        data-subject=""
        className="computer"
        transform="translate(334 109) rotate(11) scale(.92)"
        stroke="#141a40"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        <path
          d="M-80 68V-64L-69 -77H53L79 -61V60L53 83H-64Z"
          fill="#141a40"
          stroke="white"
          strokeWidth="11"
        />
        <path d="M-65 -77H53L79 -61V60L53 83V-65Z" fill="#91afff" />
        <rect x="-80" y="-77" width="134" height="160" rx="10" fill="#faf6de" />
        <rect x="-69" y="-64" width="112" height="91" rx="11" fill="#adbbcf" />
        <rect
          className="monitor"
          x="-63"
          y="-58"
          width="103"
          height="82"
          rx="12"
          fill="#101B47"
        />
        <path
          className="eyes"
          d="M-32 -34v12M4 -34v12"
          strokeLinecap="round"
          strokeWidth="7"
          fill="none"
          stroke="#acfa68"
        />
        <path
          d="M-44 -5Q-14 29 19 -5"
          stroke="#acfa68"
          strokeLinecap="round"
          strokeWidth="7"
          fill="none"
        />
        <path d="M-9 45h51M-78 65H54L79 43M62 -39v54M70 -34v44" fill="none" />
        <rect
          x="-66"
          y="39"
          width="13"
          height="12"
          fill="#ff602e"
          strokeWidth="2"
        />
      </g>
      <Spark x={255} y={44} fill="#bcff6a" />
      <g className="sparkle">
        <Spark x={430} y={158} r={1.4} fill="#bdff62" />
      </g>
      <Spark x={454} y={125} r={0.5} fill="#fff" />
    </>
  );
}

function Pixel() {
  return (
    <>
      <path
        d="M-10 55Q66 -5 64 94T186 255M270 -19Q283 76 348 21T493 92M366 228Q370 159 496 149"
        stroke="#8a59f3"
        strokeWidth="34"
        fill="none"
      />
      <g transform="translate(8 5) rotate(-5 230 107) scale(.91 .93)">
        <path
          d="M32 18H332V197H32Z"
          fill="none"
          stroke="#5537c8"
          strokeWidth="2"
        />
        {[
          [32, 18],
          [332, 18],
          [332, 197],
          [32, 197],
        ].map(([x, y]) => (
          <rect
            className="handle"
            key={x + "-" + y}
            x={x - 5}
            y={y - 5}
            width="10"
            height="10"
            fill="white"
            strokeWidth="2"
            stroke="#5537c8"
          />
        ))}
        <g
          fill="#251540"
          fontFamily="Georgia, serif"
          fontWeight="bold"
          fontStyle="italic"
          fontSize="110"
          letterSpacing="-8"
        >
          <text x="43" y="99">
            Pixel
          </text>
          <text
            x="42"
            y="186"
            fontSize="100"
            textLength="277"
            lengthAdjust="spacingAndGlyphs"
          >
            Perfect
          </text>
        </g>
      </g>
      <g
        data-subject=""
        className="pointer"
        transform="translate(347 77) rotate(-8) scale(.86)"
        stroke="#1a132f"
        strokeWidth="5"
        strokeLinejoin="round"
      >
        <path d="M7 5L104 81L64 86L83 131L55 143L35 95L7 120Z" fill="#1a132f" />
        <path d="M0 0L97 76L57 81L76 126L48 138L28 90L0 115Z" fill="#fffbec" />
        <path
          d="M-9 -20L-17 -41M12 -19L27 -37M-23 -2L-42 -7"
          strokeLinecap="round"
        />
      </g>
      <Spark x={412} y={116} r={1.16} fill="#ebff61" />
      <Spark x={439} y={95} r={0.56} />
    </>
  );
}
function Mic() {
  return (
    <>
      <g transform="translate(355 113) scale(1.4)" fill="#ffbe98">
        <Burst teeth={17} />
      </g>
      <g
        transform="translate(8 6) rotate(-7 125 104) scale(.94 .93)"
        fill="#201612"
        fontSize="102"
        letterSpacing="-2"
      >
        <text x="30" y="101">
          OPEN
        </text>
        <text x="78" y="202" fontSize="101">
          MIC
        </text>
        <path d="M25 126H65V187H25Z" fill="#201612" />
        <text
          fontSize="23"
          letterSpacing="1"
          fill="#fff2d4"
          transform="translate(55 178) rotate(-90)"
        >
          THE
        </text>
      </g>
      <g
        className="echo"
        fill="none"
        stroke="#271910"
        opacity="0"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M418 64q14 19 6 38m9-54q24 31 10 61" />
      </g>
      <g data-subject="" className="mic">
        <g
          transform="translate(340 96) rotate(22)"
          stroke="#1a1614"
          strokeWidth="5"
        >
          <path d="M-8 70V170H9V70" fill="#fdf0d2" />
          <path
            d="M-63 -11V25Q-63 80 0 80T63 25V-11"
            fill="none"
            strokeWidth="16"
          />
          <rect
            x="-48"
            y="-78"
            width="96"
            height="134"
            rx="41"
            fill="#fff0d0"
          />
          {range(7).map((i) => (
            <path
              key={i}
              d={`M${i === 0 ? -29 : -38} ${i * 12 - 52}H-10 M10 ${i * 12 - 52}H${i === 0 ? 29 : 38}`}
              strokeWidth="7"
              strokeLinecap="round"
            />
          ))}
          <path
            d="M-24 32H24M-16 42H16M-58 -4V24Q-57 74 -4 74"
            fill="none"
            strokeWidth="4"
          />
        </g>
      </g>
      <Spark x={230} y={39} r={0.83} />
      <Spark x={427} y={153} r={1.32} />
      <Spark x={451} y={120} r={0.55} />
    </>
  );
}
function Kick() {
  return (
    <>
      <path
        className="pitch"
        d="M-60 175L240 -15H306L-30 208M90 235L480 0V80L230 235"
        fill="#71d650"
      />
      <g fill="#103930" transform="translate(48 6) skewX(-10) scale(.90 .94)">
        <text y="98" fontSize="76">
          CAMPUS
        </text>
        <text y="186" fontSize="89" letterSpacing="-2">
          KICKOFF
        </text>
      </g>
      <g
        data-subject=""
        transform="translate(352 117) rotate(18) scale(.91)"
        stroke="#0a3428"
        strokeWidth="3"
      >
        <g className="ball">
          <circle r="88" fill="#fffef0" />
          <path d="M0 -35L33 -10L20 28H-20L-33 -10Z" fill="#0a3428" />
          {range(5).map((i) => (
            <path
              key={i}
              transform={`rotate(${72 * i})`}
              d="M0 -34V-63L-26 -81Q0 -93 26 -81L0 -63M26 -81L52 -71"
              fill="#0a3428"
            />
          ))}
        </g>
      </g>
    </>
  );
}
function Flag() {
  return (
    <>
      <g fill="#c3ff37">
        {range(16).map((i) => (
          <path key={i} opacity=".38" d={`M0 ${i * 15}h480v1H0z`} />
        ))}
        <g transform="translate(4 5) scale(.91 .96)">
          <text x="24" y="98" fontSize="79">
            CAPTURE
          </text>
          <text x="24" y="183" fontSize="76">
            THE FLAG
          </text>
        </g>
        <g
          data-subject=""
          fill="#c3ff37"
          transform="translate(288 43) scale(9)"
        >
          <path
            className="skull"
            fillRule="evenodd"
            d="M4 0H12V1H14V3H16V10H14V12H12V15H4V12H2V10H0V3H2V1H4ZM3 5V9H6V5ZM10 5V9H13V5ZM7 10V12H9V10ZM6 13V15H7V13ZM9 13V15H10V13Z"
          />
        </g>
        <path
          className="scan"
          d="M240 10H328V16H240ZM414 76H480V84H414ZM326 156H454V161H326ZM300 202H408V206H300Z"
        />
      </g>
    </>
  );
}
function Sky() {
  return (
    <>
      <path
        d="M0 168Q22 135 64 164Q95 122 128 161Q176 151 195 193L480 96V216H0"
        fill="#e3f5ff"
      />
      <g fill="#163454" fontSize="78" letterSpacing="-2">
        <text x="22" y="99">
          BEYOND
        </text>
        <text x="22" y="183">
          THE SKY
        </text>
      </g>
      <g
        transform="translate(346 127) rotate(-16) scale(.86)"
        stroke="#162b48"
        strokeWidth="4"
        fill="#fffaef"
      >
        {[-1, 1].map((x) =>
          [-1, 1].map((y) => (
            <g key={x + ":" + y} transform={`scale(${x} ${y})`}>
              <path d="M0 0L71 38V53L0 12Z" />
              <rect x="62" y="36" width="19" height="22" rx="4" />
              <ellipse cx="72" cy="31" rx="46" ry="7" fill="#ff6e3a" />
            </g>
          )),
        )}
        <rect x="-46" y="-29" width="92" height="58" rx="21" />
        <rect x="-25" y="-13" width="50" height="44" rx="10" fill="#173855" />
        <circle r="13" cy="8" fill="#80dcff" />
        <circle cy="8" r="5" fill="#101727" />
      </g>
    </>
  );
}
function Recruit() {
  return (
    <>
      <g stroke="#85e3c7" fill="none">
        {range(21).map((i) => (
          <path
            opacity=".22"
            key={i}
            className="blueprint"
            d={`M${i * 24} 0v216` + (i < 10 ? ` M0 ${i * 24}h480` : "")}
          />
        ))}
        <g className="target">
          <path strokeWidth="2" d="M256 113h13m160 0h13M349 19v15m0 158v14" />
          <circle cx="349" cy="113" r="86" strokeDasharray="3 5" />
        </g>
        <circle cx="349" cy="113" r="67" opacity=".6" />
        <path
          strokeWidth="2"
          className="flightLine"
          strokeDasharray="6 5"
          d="M188 216 Q267 162 249 96T379 0"
        />
        <path d="M349 0v216M227 113h254" opacity=".4" />
      </g>
      <g fill="#fff7da" fontSize="76" letterSpacing="-1.7">
        <text x="21" y="88">
          DRONE
        </text>
        <text x="21" y="159">
          CLUB
        </text>
      </g>
      <path d="M25 174h201v27H25z" fill="#ffdb39" />
      <text
        x="38"
        y="195"
        fontSize="21"
        letterSpacing="3.8"
        fill="#063739"
        textLength="175"
        lengthAdjust="spacingAndGlyphs"
      >
        RECRUITMENT
      </text>
      <ellipse
        className="shadow"
        cx="352"
        cy="183"
        rx="72"
        ry="9"
        opacity=".23"
      />
      <g data-subject="" className="drone">
        <g
          transform="translate(332 117) rotate(-11) scale(.96)"
          stroke="#102d34"
          strokeWidth="3.5"
          fill="#fff8df"
          strokeLinejoin="round"
        >
          {[-1, 1].map((x) =>
            [-1, 1].map((y) => (
              <g key={x + ":" + y} transform={`scale(${x} ${y})`}>
                <path d="M8 4L76 40L73 53L13 21Z" />
                <rect
                  x="61"
                  y="33"
                  width="24"
                  height="24"
                  rx="6"
                  fill="#ffb634"
                />
                <path d="M65 42h16M65 48h16" />
                <g className="prop">
                  <ellipse cx="73" cy="30" rx="46" ry="8" fill="#a5f4dc" />
                  <path d="M28 31h90" />
                  <circle cx="73" cy="30" r="5" fill="#fb6332" />
                </g>
              </g>
            )),
          )}
          <path
            d="M-25 14l-13 31h-9M25 14l13 31h9"
            strokeWidth="7"
            fill="none"
          />
          <path d="M-50 1l17 -29h66L50 1L33 27h-66Z" />
          <path d="M-25 -17h50M-20 -10h40" />
          <rect x="-22" y="0" width="44" height="35" rx="9" fill="#295969" />
          <circle r="14" cy="17" fill="#64cde3" />
          <circle cy="17" r="7" fill="#102d34" />
          <path d="M-39 4h10M29 4h10" stroke="#ff6938" strokeWidth="6" />
        </g>
      </g>
    </>
  );
}
export function EmptyArt({ saved = false }: { saved?: boolean }) {
  return (
    <svg aria-hidden="true" width="104" height="76" viewBox="0 0 104 76">
      <g transform="rotate(-11 48 37)" stroke="currentColor" strokeWidth="2.5">
        <path
          d="M10 14H89V28Q74 36 89 44V58H10V44Q25 36 10 28Z"
          fill="#ffda36"
          stroke="#191917"
        />
        <path d="M68 15V57" strokeDasharray="4" stroke="#191917" />
        <path d="M27 28h29M27 36h21M27 44h11" stroke="#191917" />
      </g>
      {saved ? (
        <Spark x={83} y={55} fill="currentColor" />
      ) : (
        <g stroke="#151515" strokeWidth="4">
          <circle cx="64" cy="43" r="15" fill="#fff" />
          <path d="M75 54l16 15" strokeWidth="7" />
        </g>
      )}
    </svg>
  );
}
export const art = {
  recruit: Recruit,
  build: Build,
  pixel: Pixel,
  mic: Mic,
  flag: Flag,
  kick: Kick,
  sky: Sky,
  sound: RecordArt,
};
export const Poster = memo(function Poster({ event }: { event: CampusEvent }) {
  const Design = art[event.id];
  return (
    <div
      aria-hidden="true"
      className="poster print"
      style={{ background: event.color }}
    >
      {event.id === "sound" ? (
        <>
          <span>Soundcheck</span>
          <RecordArt />
        </>
      ) : (
        <svg viewBox="0 0 480 216" aria-hidden="true">
          <Design />
        </svg>
      )}
    </div>
  );
});
