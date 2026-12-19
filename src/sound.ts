import type { CampusEvent } from "./events";
type Cue =
  | CampusEvent["id"]
  | "tap"
  | "tick"
  | "switch"
  | "save"
  | "remove"
  | "open"
  | "close"
  | "print"
  | "apply"
  | "download"
  | "shred"
  | "invalid";
const rate = 44100;
function render(cue: Cue) {
  const buffer = new AudioBuffer({
    numberOfChannels: 1,
    length: Math.ceil(
      rate *
        (cue === "print" || cue === "apply"
          ? 1.8
          : cue === "shred"
            ? 1.18
            : 0.63),
    ),
    sampleRate: rate,
  });
  const data = buffer.getChannelData(0);
  function layer(
    at: number,
    ms: number,
    play: (t: number, i: number) => number,
  ) {
    const start = Math.round((at * rate) / 1000),
      count = Math.floor((ms * rate) / 1000);
    for (let i = 0; i < count; i++)
      data[start + i] +=
        play(i / count, i) * Math.min(1, i / 38, (count - i) / 50);
  }
  // Subtract two low-pass responses to shape the texture of an impact or drag.
  function texture(
    at: number,
    ms: number,
    level: number,
    cut = 0.25,
    drag = false,
  ) {
    let hi = 0,
      lo = 0;
    layer(at, ms, (t) => {
      hi += cut * (Math.random() * 2 - 1 - hi);
      lo += cut * 0.21 * (hi - lo);
      return (
        (hi - lo) * level * (drag ? Math.sin(Math.PI * t) ** 1.6 : (1 - t) ** 3)
      );
    });
  }
  function body(
    at: number,
    ms: number,
    level: number,
    hz: number,
    drop = 0.35,
  ) {
    let phase = 0;
    layer(at, ms, (t) => {
      phase += (2 * Math.PI * hz * (1 - t * drop)) / rate;
      return (
        level * (Math.sin(phase) + 0.19 * Math.sin(phase * 2.13)) * (1 - t) ** 4
      );
    });
  }
  function latch(at: number, gain = 1) {
    texture(at, 16, 0.27 * gain, 0.45);
    body(at, 36, 0.12 * gain, 485);
    texture(at + 9, 20, 0.18 * gain, 0.29);
  }
  function paper(at: number, ms: number, gain: number) {
    texture(at, ms, gain, 0.19, true);
    texture(at + ms * 0.35, ms * 0.6, gain * 0.52, 0.38, true);
  }
  switch (cue) {
    case "recruit": {
      let phase = 0,
        air = 0;
      layer(0, 535, (t) => {
        const speed = Math.sin(Math.PI * t) ** 0.65;
        phase += (2 * Math.PI * (28 + 52 * speed)) / rate;
        air += 0.145 * (Math.random() * 2 - 1 - air);
        const blades = (0.5 + 0.5 * Math.sin(phase * 2)) ** 2;
        return (
          speed *
          (air * (0.16 + 0.32 * blades) +
            0.045 * Math.sin(phase * 2) +
            0.019 * Math.sin(phase * 4.08))
        );
      });
      break;
    }
    case "build":
      latch(0, 0.9);
      body(13, 150, 0.13, 126, 0.15);
      texture(25, 240, 0.2, 0.09, true);
      latch(345, 0.45);
      break;
    case "pixel":
      latch(0, 0.75);
      texture(52, 22, 0.19, 0.52);
      latch(270, 0.95);
      break;
    case "mic":
      texture(0, 45, 0.23, 0.13);
      body(15, 235, 0.12, 173, 0.06);
      body(18, 180, 0.06, 345, 0.02);
      paper(88, 135, 0.11);
      break;
    case "kick":
      texture(0, 82, 0.52, 0.28);
      body(3, 178, 0.31, 138, 0.52);
      body(18, 130, 0.09, 215);
      texture(407, 55, 0.28, 0.16);
      body(405, 116, 0.17, 116, 0.42);
      break;
    case "flag":
      for (const [i, time] of [0, 27, 83, 262, 302, 321, 334].entries()) {
        let held = 0;
        layer(time, 27, (t, n) => {
          if (n % (8 + i) === 0) held = Math.random() - 0.5;
          return 0.15 * held * (1 - t) ** 3;
        });
      }
      latch(356, 0.55);
      break;
    case "sound":
      texture(0, 37, 0.19, 0.34);
      body(3, 72, 0.12, 157);
      texture(4, 404, 0.15, 0.28, true);
      for (const at of [53, 92, 106, 180, 248, 297, 365])
        texture(at, 7, 0.14, 0.65);
      break;
    case "open":
    case "sky":
      paper(0, 135, 0.26);
      break;
    case "close":
      paper(0, 99, 0.17);
      body(60, 55, 0.075, 238);
      break;
    case "tick":
      texture(0, 18, 0.145, 0.38);
      body(0, 27, 0.053, 580);
      break;
    case "tap":
      latch(0, 0.72);
      break;
    case "switch":
      latch(0, 0.58);
      latch(34, 0.84);
      break;
    case "save":
      texture(0, 65, 0.13, 0.27, true);
      latch(38);
      body(42, 62, 0.1, 311);
      break;
    case "remove":
      latch(0, 0.54);
      paper(9, 78, 0.16);
      break;
    case "download":
      paper(0, 110, 0.18);
      latch(83, 0.84);
      break;
    case "invalid":
      body(0, 89, 0.14, 186);
      texture(0, 50, 0.21, 0.16);
      break;
    case "shred": {
      latch(0, 0.7);
      body(135, 125, 0.16, 128);
      let phase = 0;
      layer(173, 771, (t) => {
        phase += (2 * Math.PI * (64 + 20 * Math.sin(t * Math.PI))) / rate;
        return (
          Math.min(1, t * 12, (1 - t) * 8) *
          (0.08 * Math.sin(phase) + 0.036 * Math.sin(phase * 2.07))
        );
      });
      for (let i = 0; i < 26; i++) {
        texture(198 + i * 26, 49, 0.25 + (i % 3) * 0.04, 0.27);
        body(196 + i * 26, 34, 0.06, 185 + (i % 4) * 27);
      }
      paper(251, 590, 0.38);
      paper(799, 335, 0.26);
      latch(895, 0.73);
      break;
    }
    case "apply":
    case "print": {
      // Latch, pinch rollers, cutter, then the rubber face hits at 1.37 s.
      const form = cue === "apply";
      latch(0, 0.62);
      latch(202, 0.85);
      body(215, 145, 0.14, 117);
      texture(254, 93, 0.19, 0.34, true);
      let phase = 0;
      layer(346, 716, (t) => {
        const speed = Math.min(1, t * 10, (1 - t) * 8);
        phase +=
          (2 * Math.PI * (63 + speed * 54 + 3 * Math.sin(31 * t))) / rate;
        return (
          speed * (0.035 * Math.sin(phase) + 0.013 * Math.sin(phase * 3.1))
        );
      });
      for (let i = 0; i < 3; i++) {
        const at = 380 + i * 159;
        paper(at, 159, 0.29);
        latch(at + 130, 0.38);
      }
      paper(849, 214, 0.25);
      for (let i = 0; i < 30; i++) {
        texture(370 + i * 23, 22, 0.105, 0.37);
      }
      texture(1060, 96, 0.49, 0.58);
      body(1069, 84, 0.17, 244);
      latch(1088, 1.2);
      paper(1100, 138, 0.25);
      texture(1370, 114, 0.52, 0.28);
      body(1370, 198, 0.46, form ? 123 : 107, 0.53);
      body(1372, 69, 0.18, 277);
      latch(1393, 0.81);
      texture(1450, 46, 0.2, 0.4);
      body(1490, 300, 0.095, 659.25, 0);
      body(1491, 139, 0.028, 1324, 0);
      body(1546, 254, 0.075, form ? 880 : 987.77, 0);
      break;
    }
  }
  return buffer;
}
class Effects {
  private ctx?: AudioContext;
  private sleepTimer?: ReturnType<typeof setTimeout>;
  private player?: HTMLAudioElement;
  private output?: AudioNode;
  private sounds = new Map<Cue, AudioBuffer>();
  private voice?: { source: AudioBufferSourceNode; gain: GainNode };
  private music?: { track: AudioBufferSourceNode; level: GainNode };
  private loading = false;
  private previewing = false;
  private volume = 0;
  private current?: Cue;
  // Prepare one illustration's samples per idle period. This never starts
  // playback or opens an audio device. A click can still render on demand.
  prepare(cues: Cue[]) {
    if (
      typeof requestIdleCallback !== "function" ||
      !window.AudioContext ||
      !window.AudioBuffer
    )
      return;
    let handle = 0;
    const next = () => {
      if (!this.volume || document.hidden || !cues.length) return;
      handle = requestIdleCallback(() => {
        const cue = cues.pop()!;
        if (!this.sounds.has(cue)) {
          try {
            this.sounds.set(cue, render(cue));
          } catch {
            return;
          }
        }
        next();
      });
    };
    next();
    return () => cancelIdleCallback(handle);
  }
  cancel(cue: Cue) {
    if (this.current === cue && this.voice) {
      this.stop();
      this.sleepTimer = setTimeout(() => this.idle(), 350);
    }
  }
  configure({ muted, volume }: { muted: boolean; volume: number }) {
    this.volume = muted ? 0 : volume / 100;
    this.mix();
    if (!this.volume) this.pause();
    else if (this.ctx)
      this.voice?.gain.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.008,
      );
  }
  preview(active: boolean) {
    if (this.previewing === active) return;
    this.previewing = active;
    this.mix();
    if (active) this.listen();
    else if (!this.voice) {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = setTimeout(() => this.idle(), 500);
    }
  }
  private mix() {
    if (!this.music || !this.ctx) return;
    this.music.level.gain.setTargetAtTime(
      this.previewing ? this.volume * 0.36 : 0,
      this.ctx.currentTime,
      this.previewing ? 0.12 : 0.075,
    );
  }
  // A new visit may require a click before the browser permits hover audio.
  // Reuse the loop and its playhead as the card hands off to the dialog.
  listen() {
    if (
      !this.previewing ||
      !this.volume ||
      document.hidden ||
      !window.AudioContext
    )
      return;
    try {
      const ctx = this.start();
      this.mix();
      if (!this.music && !this.loading) void this.loadMusic(ctx);
    } catch {
      // Feedback is optional when the browser blocks playback.
    }
  }
  private async loadMusic(ctx: AudioContext) {
    this.loading = true;
    try {
      const response = await fetch(import.meta.env.BASE_URL + "soundcheck.mp3");
      if (!response.ok) return;
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (ctx !== this.ctx) return;
      const track = ctx.createBufferSource();
      const level = ctx.createGain();
      track.buffer = buffer;
      track.loop = true;
      level.gain.value = 0;
      track.connect(level).connect(this.output!);
      track.start();
      this.music = { track, level };
      this.mix();
    } catch {
      // A missing track or unsupported codec must not interrupt UI cues.
    } finally {
      this.loading = false;
    }
  }
  private stop() {
    const voice = this.voice;
    if (!voice || !this.ctx) return;
    this.voice = undefined;
    const now = this.ctx.currentTime;
    voice.gain.gain.setTargetAtTime(0, now, 0.004);
    voice.source.stop(now + 0.022);
  }
  // In Chromium, opening the system mixer synchronously can block the first
  // click. Render into a local stream and let a media element open it asynchronously.
  // Older engines use their native Web Audio destination.
  private start() {
    clearTimeout(this.sleepTimer);
    if (!this.ctx) {
      const streamOutput =
        "sinkId" in AudioContext.prototype &&
        "srcObject" in HTMLMediaElement.prototype &&
        "createMediaStreamDestination" in AudioContext.prototype;
      const options = {
        latencyHint: "interactive" as const,
        sampleRate: rate,
        ...(streamOutput ? { sinkId: { type: "none" as const } } : {}),
      };
      const ctx = (this.ctx = new AudioContext(options));
      this.output = ctx.destination;
      if (streamOutput) {
        const stream = ctx.createMediaStreamDestination();
        const player = (this.player = new Audio());
        player.srcObject = stream.stream;
        this.output = stream;
      }
    }
    if (this.ctx.state !== "running") void this.ctx.resume().catch(() => {});
    if (this.player?.paused) void this.player.play().catch(() => {});
    return this.ctx;
  }
  play(cue: Cue) {
    if (
      !this.volume ||
      document.hidden ||
      !window.AudioContext ||
      !navigator.userActivation?.hasBeenActive
    )
      return;
    try {
      const ctx = this.start();
      this.stop();
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      const buffer = this.sounds.get(cue) ?? render(cue);
      this.sounds.set(cue, buffer);
      source.buffer = buffer;
      gain.gain.value = this.volume;
      source.connect(gain).connect(this.output!);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (this.voice?.source === source) {
          this.voice = undefined;
          this.sleepTimer = setTimeout(() => this.idle(), 2200);
        }
      };
      this.current = cue;
      this.voice = { source, gain };
      source.start();
    } catch {
      /* Sound is optional, including in restricted browser contexts. */
    }
  }
  pause() {
    if (this.music && this.ctx) {
      this.music.level.gain.cancelScheduledValues(0);
      this.music.level.gain.value = 0;
    }
    this.stop();
    this.idle(true);
  }
  private idle(force = false) {
    clearTimeout(this.sleepTimer);
    if (!force && (this.previewing || this.voice)) return;
    this.player?.pause();
    if (this.ctx?.state === "running") void this.ctx.suspend().catch(() => {});
  }
  dispose() {
    clearTimeout(this.sleepTimer);
    this.stop();
    this.music?.track.stop();
    this.music = undefined;
    this.previewing = false;
    if (this.ctx) void this.ctx.close().catch(() => {});
    if (this.player) {
      this.player.pause();
      const stream = this.player.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      this.player.srcObject = null;
    }
    this.output = undefined;
    this.player = undefined;
    this.ctx = undefined;
    this.sounds.clear();
  }
}
export const audio = new Effects();
