type Cue =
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
  | "invalid";
const rate = 44100;
// Render short envelopes on demand. A filtered noise transient supplies the
// paper texture and a pitched decay supplies the mechanical attack.
function render(ctx: AudioContext, cue: Cue) {
  const seconds = cue === "print" ? 1.1 : cue === "apply" ? 0.85 : 0.42;
  const buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate);
  const samples = buffer.getChannelData(0);
  function pulse(
    ms: number,
    duration: number,
    hz: number,
    gain: number,
    end = hz,
  ) {
    let phase = 0,
      low = 0,
      body = 0;
    const start = Math.round((ms * rate) / 1000),
      n = Math.round((duration * rate) / 1000);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const envelope = Math.min(1, i / Math.min(170, n * 0.12)) * (1 - t) ** 3;
      phase += (2 * Math.PI * (hz + (end - hz) * t)) / rate;
      low += 0.22 * (Math.random() * 2 - 1 - low);
      body += 0.055 * (low - body);
      samples[start + i] +=
        gain * envelope * (hz ? Math.sin(phase) : low - body);
    }
  }
  function tap(at = 0, hz = 640) {
    pulse(at, 38, hz, 0.21, hz * 0.42);
    pulse(at, 23, 0, 0.29);
  }
  function chord(start: number, a: number, b: number) {
    pulse(start, 215, a, 0.17);
    pulse(start + 68, 285, b, 0.155);
    pulse(start + 72, 186, b * 2, 0.026);
  }
  switch (cue) {
    case "tap":
      tap();
      break;
    case "tick":
      tap(0, 960);
      break;
    case "switch":
      tap(0, 550);
      tap(32, 820);
      break;
    case "save":
      chord(0, 587, 880);
      break;
    case "remove":
      pulse(0, 115, 587, 0.12);
      pulse(48, 145, 440, 0.11);
      break;
    case "open":
      pulse(0, 176, 0, 0.36);
      pulse(28, 120, 0, 0.22);
      tap(44, 385);
      break;
    case "close":
      pulse(0, 128, 0, 0.3);
      tap(58, 298);
      break;
    case "invalid":
      pulse(0, 125, 293, 0.17, 245);
      break;
    case "download":
      tap();
      chord(39, 659, 988);
      break;
    case "apply":
      tap();
      pulse(90, 248, 0, 0.3);
      tap(376, 380);
      chord(405, 440, 659);
      break;
    case "print":
      tap();
      pulse(138, 370, 0, 0.21);
      for (let i = 0; i < 8; i++)
        pulse(153 + 36 * i, 51, 340 + 12 * i, 0.064, 168);
      pulse(490, 144, 0, 0.38);
      tap(636, 315);
      chord(654, 587, 880);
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
  private volume = 0;
  configure({ muted, volume }: { muted: boolean; volume: number }) {
    this.volume = muted ? 0 : volume / 100;
    if (!this.volume) this.pause();
    else if (this.ctx)
      this.voice?.gain.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.008,
      );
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
      const buffer = this.sounds.get(cue) ?? render(ctx, cue);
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
      this.voice = { source, gain };
      source.start();
    } catch {
      /* Sound is optional, including in restricted browser contexts. */
    }
  }
  pause() {
    this.stop();
    this.idle();
  }
  private idle() {
    clearTimeout(this.sleepTimer);
    this.player?.pause();
    if (this.ctx?.state === "running") void this.ctx.suspend().catch(() => {});
  }
  dispose() {
    clearTimeout(this.sleepTimer);
    this.stop();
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
