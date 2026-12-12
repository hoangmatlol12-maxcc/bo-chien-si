let ctx = null;

export function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume();
}

export function sfx(kind, mute) {
  if (mute || !ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.connect(g);
  g.connect(ctx.destination);
  const now = ctx.currentTime;
  const map = {
    hit: [480, 0.06, "square"],
    block: [220, 0.05, "triangle"],
    special: [320, 0.12, "sawtooth"],
    super: [180, 0.22, "sawtooth"],
    ko: [140, 0.28, "square"],
    land: [90, 0.04, "sine"],
  };
  const [f, d, type] = map[kind] || [400, 0.04, "square"];
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.045, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + d);
  o.start(now);
  o.stop(now + d);
}
