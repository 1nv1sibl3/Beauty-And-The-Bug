import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import "./demo.css";

// Vite resolves these local files into URLs. Media loads only in the open dialog.
const files = import.meta.glob<string>("../screenshots/*.{png,mp4}", {
  eager: true,
  query: "?url",
  import: "default",
});
const media = (file: string) => files["../screenshots/" + file];
const videos = [
  {
    label: "App walkthrough",
    file: "Afterclass.mp4",
    image: "laptop",
    duration: "0:37",
  },
  {
    label: "Event pass",
    file: "Afterclass-desktop.mp4",
    image: "pass",
    duration: "0:06",
  },
  {
    label: "Club application",
    file: "Afterclass-mobile.mp4",
    image: "confirmation",
    portrait: true,
    duration: "0:06",
  },
];
const screenshots = [
  ["laptop", "Discover"],
  ["desktop", "Full event lineup"],
  ["mobile", "Mobile discovery"],
  ["details", "Event details"],
  ["registration", "Registration"],
  ["pass", "Event pass"],
  ["stamped-pass", "Downloaded pass"],
  ["recruitment", "Drone Club"],
  ["application", "Application form"],
  ["domains", "Domain picker"],
  ["confirmation", "Application receipt"],
  ["saved", "My Events"],
  ["empty", "No results"],
  ["dark", "Dark mode"],
  ["settings", "Desktop settings"],
  ["settings-mobile", "Mobile settings"],
].map(([image, label]) => ({ label, image }));

function Player({
  clip,
  muted,
  volume,
}: {
  clip: (typeof videos)[number];
  muted: boolean;
  volume: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (ref.current) ref.current.volume = volume / 100;
  }, [volume]);
  const url = media(clip.file);
  if (failed)
    return (
      <a href={url}>
        Open video <ArrowUpRight size={18} />
      </a>
    );
  return (
    <>
      <video
        ref={ref}
        className={clip.portrait ? "portrait" : undefined}
        onPlay={(e) => e.currentTarget.focus({ preventScroll: true })}
        src={url}
        muted={muted || !volume}
        poster={media(clip.image + ".png")}
        aria-label={clip.label}
        playsInline
        preload="metadata"
        controls={started}
        onError={() => setFailed(true)}
      />
      {!started && (
        <button
          className="playDemo"
          aria-label={"Play " + clip.label}
          onClick={() => {
            setStarted(true);
            void ref.current?.play().catch(() => {
              /* Native controls remain available. */
            });
          }}
        >
          <span>
            <Play fill="currentColor" />
          </span>
        </button>
      )}
    </>
  );
}

export function Demo({ muted, volume }: { muted: boolean; volume: number }) {
  const [photos, setPhotos] = useState(false);
  const [index, setIndex] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const [gallery] = useState(() =>
    matchMedia("(max-width: 650px)").matches
      ? screenshots.slice(2).concat(screenshots.slice(0, 2))
      : screenshots,
  );
  const items = photos ? gallery : videos;
  const item = items[index];
  const picture = media(item.image + ".png");
  function move(delta: number) {
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  useEffect(() => {
    const row = rail.current!;
    const button = row.children[index] as HTMLElement;
    const left = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
    row.scrollLeft = left;
  }, [index, photos]);
  return (
    <div
      className="demoGallery scrollArea"
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLVideoElement ||
          e.altKey ||
          e.metaKey ||
          e.ctrlKey
        )
          return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="demoHead">
        <h2 id="dialog-title">Demo</h2>
        <div role="group" aria-label="Demo format">
          {["Videos", "Screenshots"].map((label, i) => (
            <button
              key={label}
              aria-pressed={photos === Boolean(i)}
              onClick={() => {
                if (photos !== Boolean(i)) {
                  setIndex(0);
                  setPhotos(Boolean(i));
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={"demoStage" + (photos ? " still" : "")}>
        {photos ? (
          <a
            href={picture}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"Open " + item.label + " full size"}
          >
            <img src={picture} alt={item.label} />
            <ArrowUpRight size={18} />
          </a>
        ) : (
          <Player
            key={item.image}
            clip={videos[index]}
            muted={muted}
            volume={volume}
          />
        )}
      </div>
      <div className="demoCaption">
        <h3 aria-live="polite">{item.label}</h3>
        <span>
          {index + 1} / {items.length}
        </span>
        <button
          className="round"
          aria-label="Previous preview"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="round"
          aria-label="Next preview"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div
        className={"demoRail" + (photos ? " stills" : "")}
        ref={rail}
        role="group"
        aria-label={photos ? "Screenshots" : "Videos"}
      >
        {items.map(({ image, label }, i) => (
          <button
            key={image}
            data-image={image}
            aria-label={label}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <img src={media(image + ".png")} alt="" loading="lazy" />
            {!photos && (
              <span>
                <Play size={11} fill="currentColor" />
                {videos[i].duration}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
