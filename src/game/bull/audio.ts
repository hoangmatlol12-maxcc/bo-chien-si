let ctx: AudioContext | null = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function setMuted(value: boolean) {
  muted = value;
}

export function unlockAudio() {
  try {
    ac();
  } catch {
    /* ignore */
  }
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
  if (muted) return;
  try {
    const audio = ac();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    /* ignore */
  }
}

export const sfx = {
  swing() {
    tone(220 + Math.random() * 40, 0.08, "triangle", 0.05, 80);
  },
  hit() {
    tone(140 + Math.random() * 30, 0.09, "square", 0.04, -70);
  },
  heavy() {
    tone(90, 0.18, "sawtooth", 0.06, -40);
    tone(320, 0.12, "triangle", 0.04, 40);
  },
  dodge() {
    tone(420, 0.1, "sine", 0.04, 180);
  },
  skill() {
    tone(260, 0.22, "square", 0.05, 140);
  },
  ult() {
    tone(160, 0.35, "sawtooth", 0.06, 90);
  },
  coin() {
    tone(660, 0.08, "square", 0.04, 200);
  },
  hurt() {
    tone(180, 0.14, "sawtooth", 0.05, -100);
  },
  win() {
    tone(523, 0.12, "triangle", 0.05);
    setTimeout(() => tone(659, 0.12, "triangle", 0.05), 120);
    setTimeout(() => tone(784, 0.2, "triangle", 0.05), 240);
  },
  lose() {
    tone(200, 0.25, "triangle", 0.05, -80);
  },
};
