import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Ticket,
  Compass,
  CirclePlay,
  Volume2,
  VolumeX,
  Settings2,
  AudioLines,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Brand } from "./Discovery";
import { read, write } from "./events";
import { audio } from "./sound";

const appearances = ["Light", "Dark", "System"] as const;
const motions = ["Full", "Reduced", "System"] as const;
type Preferences = {
  theme: (typeof appearances)[number];
  motion: (typeof motions)[number];
  muted: boolean;
  volume: number;
};
function media(query: string) {
  const media = matchMedia(query);
  return function useMedia() {
    const [matches, set] = useState(media.matches);
    useEffect(() => {
      const sync = () => set(media.matches);
      sync();
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    }, []);
    return matches;
  };
}
const useDark = media("(prefers-color-scheme: dark)");
const useReduce = media("(prefers-reduced-motion: reduce)");
function initial(): Preferences {
  const value = read("volume");
  const settings = {
    theme:
      appearances.find((t) => t.toLowerCase() === read("theme")) ?? "System",
    motion: motions.find((t) => t === read("motion")) ?? "System",
    muted: read("muted") === "true",
    volume:
      value && Number.isFinite(+value)
        ? Math.min(100, Math.max(0, +value))
        : 24,
  };
  audio.configure(settings);
  return settings;
}
export function usePreferences() {
  const [prefs, setPrefs] = useState(initial);
  const systemDark = useDark(),
    systemReduced = useReduce();
  const dark = prefs.theme === "System" ? systemDark : prefs.theme === "Dark";
  const reduced =
    prefs.motion === "System" ? systemReduced : prefs.motion === "Reduced";
  function change(patch: Partial<Preferences>) {
    const next = { ...prefs, ...patch };
    for (const [key, value] of Object.entries(patch))
      write(key, key === "theme" ? String(value).toLowerCase() : String(value));
    audio.configure(next);
    setPrefs(next);
    if (patch.theme || patch.motion || patch.muted === false)
      audio.play("switch");
  }
  return { prefs, change, dark, reduced };
}
type SettingsProps = ReturnType<typeof usePreferences>;
function Speaker({ silent }: { silent: boolean }) {
  return silent ? <VolumeX /> : <Volume2 className="speaker" />;
}
export function Header({
  mine,
  demo,
  settings,
  active,
  count,
  prefs,
  change,
  reduced,
}: SettingsProps & {
  mine: () => void;
  demo: () => void;
  settings: () => void;
  active?: string;
  count: number;
}) {
  const marker = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = header.current!;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle("pinned", !entry.isIntersecting),
    );
    observer.observe(marker.current!);
    return () => observer.disconnect();
  }, []);
  function home() {
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    audio.play("tick");
  }
  const muted = prefs.muted || !prefs.volume;
  return (
    <>
      <div className="sentinel" ref={marker} />
      <header ref={header}>
        <div className="wrap nav">
          <button className="home" onClick={home} aria-label="Afterclass home">
            <Brand />
          </button>
          <span className="campus">
            <MapPin />
            MITAOE, Pune
          </span>
          <nav aria-label="Main" className={active === "mine" ? "onMine" : ""}>
            <button
              className="discoverLink"
              aria-current={active !== "mine" ? "page" : undefined}
              onClick={home}
            >
              <Compass />
              Discover
            </button>
            <button
              className="mine"
              aria-haspopup="dialog"
              aria-expanded={active === "mine"}
              onClick={mine}
            >
              <Ticket />
              My Events{count > 0 && <b key={count}>{count}</b>}
            </button>
          </nav>
          <div className="utilities">
            <button
              className="demoButton"
              aria-label="Demo"
              aria-haspopup="dialog"
              aria-expanded={active === "demo"}
              title="Demo"
              onClick={demo}
            >
              <CirclePlay />
              <span>Demo</span>
            </button>
            <button
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              className="round sound"
              title={muted ? "Unmute sound" : "Mute sound"}
              onClick={() =>
                change({ muted: !muted, volume: prefs.volume || 24 })
              }
            >
              <Speaker silent={muted} />
            </button>
            <button
              className="round settingsButton"
              aria-label="Settings"
              title="Settings"
              aria-expanded={active === "settings"}
              aria-haspopup="dialog"
              onClick={settings}
            >
              <Settings2 />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
export function Settings({ prefs, change }: SettingsProps) {
  const silent = prefs.muted || !prefs.volume;
  return (
    <div className="preferences scrollArea">
      <h2 id="dialog-title">Settings</h2>
      <fieldset>
        <legend>Appearance</legend>
        <div className="segments">
          {appearances.map((theme, i) => {
            const Icon = [Sun, Moon, Monitor][i];
            return (
              <label key={theme}>
                <input
                  type="radio"
                  name="appearance"
                  checked={prefs.theme === theme}
                  onChange={() => change({ theme })}
                />
                <Icon />
                {theme}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="audioSettings">
        <div className="soundRow">
          <strong>Music & effects</strong>
          <button
            className="toggle"
            role="switch"
            aria-label="Music & effects"
            aria-checked={!silent}
            onClick={() =>
              change({ muted: !silent, volume: prefs.volume || 24 })
            }
          >
            {silent ? "Muted" : "Enabled"}
            <span />
          </button>
        </div>
        <div className="level">
          <Speaker silent={silent} />
          <input
            aria-label="Volume"
            type="range"
            min="0"
            max="100"
            value={prefs.volume}
            aria-valuetext={prefs.volume + "%"}
            onChange={(e) => change({ volume: e.currentTarget.valueAsNumber })}
          />
          <span>{prefs.volume}%</span>
          <button disabled={silent} onClick={() => audio.play("save")}>
            <AudioLines />
            Preview
          </button>
        </div>
      </div>
      <fieldset>
        <legend>Motion</legend>
        <div className="segments">
          {motions.map((motion) => (
            <label key={motion}>
              <input
                type="radio"
                name="motion"
                checked={prefs.motion === motion}
                onChange={() => change({ motion })}
              />
              {motion}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
