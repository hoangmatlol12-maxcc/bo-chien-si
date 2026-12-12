let ctx = null;
let music = null;

export function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume();
}

export function playMusic(kind, mute) {
  const file = kind === "boss" || kind === "cave" ? "boss.wav" : kind === "menu" ? "menu.wav" : "fight.wav";
  if (music) {
    music.pause();
    music.src = "";
  }
  music = new Audio(`audio/${file}`);
  music.loop = true;
  music.volume = kind === "menu" ? 0.4 : 0.5;
  music.muted = !!mute;
  if (!mute) music.play().catch(() => {});
}

export function setMusicMute(mute) {
  if (music) music.muted = !!mute;
}

export function sfx(kind, mute) {
  if (mute || !ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.connect(g);
  g.connect(ctx.destination);
  const now = ctx.currentTime;
  const map = {
    hit: [420, 0.07, "square"],
    block: [180, 0.06, "triangle"],
    special: [300, 0.14, "sawtooth"],
    super: [140, 0.26, "sawtooth"],
    ko: [110, 0.32, "square"],
    land: [90, 0.04, "sine"],
  };
  const [f, d, type] = map[kind] || [400, 0.04, "square"];
  o.type = type;
  o.frequency.setValueAtTime(f * 1.2, now);
  o.frequency.exponentialRampToValueAtTime(f, now + d);
  g.gain.setValueAtTime(0.05, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + d);
  o.start(now);
  o.stop(now + d + 0.02);
}
