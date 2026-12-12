import { createAi, dummyInput } from "./ai.js";
import { createFighter, layout, resolveHit, separate, stepFighter } from "./fighter.js";
import { sfx } from "./audio.js";
import { ORDER, ROSTER } from "./roster.js";

export { ROSTER, ORDER };

const LADDER = ["slime", "rooster", "wolf", "tiger", "turtle", "boss"];

export function createMatch(opts) {
  const mode = opts.mode;
  const round = opts.round || 0;
  const streak = opts.streak || 0;
  const selfId = ROSTER[opts.self] ? opts.self : "bull";
  const self = ROSTER[selfId];
  let foe = ROSTER.slime;
  let level = opts.level || "medium";
  let arena = "forest";
  const levels = ["easy", "easy", "medium", "medium", "hard", "hard"];
  if (mode === "arcade") {
    const slot = Math.min(round, LADDER.length - 1);
    foe = ROSTER[LADDER[slot]];
    level = levels[slot];
    arena = foe.kind === "shroom" ? "cave" : round % 2 ? "sun" : "forest";
  } else if (mode === "boss") {
    foe = ROSTER.boss;
    level = "hard";
    arena = "cave";
  } else if (mode === "survival") {
    const foes = ORDER.filter((id) => id !== selfId);
    const id = foes[streak % foes.length];
    foe = { ...ROSTER[id], hp: Math.round(ROSTER[id].hp * (1 + streak * 0.05)), power: ROSTER[id].power + streak * 0.03 };
    level = streak < 2 ? "easy" : streak < 5 ? "medium" : "hard";
    arena = foe.kind === "shroom" ? "cave" : streak % 2 ? "sun" : "forest";
  } else if (mode === "versus") {
    foe = ROSTER[opts.who] && opts.who !== selfId ? ROSTER[opts.who] : ROSTER.tiger;
    arena = "sun";
  } else if (mode === "story" && opts.who && ROSTER[opts.who]) {
    foe = ROSTER[opts.who];
    level = opts.level || "medium";
    arena = opts.arena || "forest";
  } else if (opts.who && ROSTER[opts.who]) {
    foe = ROSTER[opts.who];
    arena = foe.kind === "shroom" ? "cave" : "forest";
  }

  const stage0 = layout(960, 540);
  const p1 = createFighter(self, stage0.left + 160);
  const p2 = createFighter(foe, stage0.right - 160);
  p1.facing = 1;
  p2.facing = -1;
  const ai = mode === "versus" || mode === "train" ? null : createAi(level);
  const match = {
    mode,
    level,
    arena,
    round,
    streak,
    p1,
    p2,
    ai,
    human2: mode === "versus",
    dummy: "stand",
    timer: (opts.seconds || 60) * 60,
    intro: 70,
    over: null,
    pause: false,
    banner: "Sẵn sàng",
    fx: [],
    tickN: 0,
    bestCombo: 0,
    stage: stage0,
    shake: 0,
    mute: opts.mute,
    hint: opts.hint || "",
    zones: [],
    armorBreak: 0,
  };
  return match;
}

export function tickMatch(match, inputs, view) {
  match.stage = layout(view.w, view.h);
  if (match.pause || match.over) return;
  match.tickN += 1;
  for (const p of match.fx) p.life -= 1;
  match.fx = match.fx.filter((p) => p.life > 0);

  if (match.intro > 0) {
    match.intro -= 1;
    match.banner = match.intro > 24 ? "Sẵn sàng" : "Chiến!";
    if (match.intro === 0) match.banner = "";
    return;
  }

  const p2in = match.script
    ? scripted(match.script)
    : match.human2
      ? inputs[1]
      : match.mode === "train"
        ? dummyInput(match.dummy, match.tickN)
        : match.ai.decide(match.p2, match.p1, match.tickN);
  stepFighter(match.p1, inputs[0], match.p2, match.stage);
  stepFighter(match.p2, p2in, match.p1, match.stage);
  const h1 = resolveHit(match.p1, match.p2, match.stage, match.fx);
  const h2 = resolveHit(match.p2, match.p1, match.stage, match.fx);
  if (h1 === "hit" || h2 === "hit") {
    sfx(match.p1.move === "super" || match.p2.move === "super" ? "super" : "hit", match.mute);
    match.shake = 11;
  } else if (h1 === "block" || h2 === "block") {
    sfx("block", match.mute);
    match.shake = 4;
  }
  if (match.shake > 0) match.shake *= 0.82;
  separate(match.p1, match.p2, match.stage);
  tickHazards(match);
  match.bestCombo = Math.max(match.bestCombo, match.p1.combo, match.p2.combo);

  if (match.mode !== "train" && match.mode !== "versus") {
    /* timer below */
  }
  if (match.mode !== "train") {
    match.timer -= 1;
    if (match.p1.ko || match.p2.ko || match.timer <= 0) finish(match);
  } else if (match.p2.hp < match.p2.def.hp * 0.35 || match.p1.hp < match.p1.def.hp * 0.35) {
    match.p1.hp = match.p1.def.hp;
    match.p2.hp = match.p2.def.hp;
    match.p1.ko = false;
    match.p2.ko = false;
    match.p1.x = match.stage.left + 180;
    match.p2.x = match.stage.right - 180;
  }
}

function tickHazards(match) {
  const kind = match.p2.def.hazard;
  if (match.bannerT > 0) {
    match.bannerT -= 1;
    if (match.bannerT === 0) match.banner = "";
  }
  match.p2.breakArmor = match.armorBreak > 0;
  if (match.armorBreak > 0) match.armorBreak -= 1;
  if (!kind) return;
  for (const z of match.zones) z.age += 1;
  match.zones = match.zones.filter((z) => z.age < z.life);
  const every = kind === "roots" ? 190 : kind === "fire" ? 150 : 210;
  if (match.tickN % every === 0) {
    const z = { age: 0, x: match.p1.x, w: 120, warn: 46, life: 92, kind: "root" };
    if (kind === "fire") Object.assign(z, { w: 100, warn: 28, life: 170, kind: "fire" });
    if (kind === "quake") Object.assign(z, { w: 9999, warn: 26, life: 40, kind: "quake" });
    match.zones.push(z);
    match.banner = kind === "quake" ? "Nhảy!" : kind === "fire" ? "Rời vệt lửa!" : "Ra khỏi rễ!";
    match.bannerT = z.warn;
  }
  for (const z of match.zones) {
    const on = Math.abs(match.p1.x - z.x) < z.w / 2 || z.kind === "quake";
    if (!on || match.p1.ko) continue;
    if (z.kind === "quake" && z.age === z.warn) {
      if (match.p1.onGround) nick(match, 110);
      else {
        match.armorBreak = 200;
        match.banner = "Giáp nứt!";
        match.bannerT = 50;
      }
    } else if (z.kind === "root" && z.age === z.warn) nick(match, 80);
    else if (z.kind === "fire" && z.age > z.warn && z.age % 24 === 0) nick(match, 36);
  }
}

function nick(match, dmg) {
  const f = match.p1;
  if (f.invuln > 0 || f.ko || f.state === "dodge") return;
  f.hp = Math.max(0, f.hp - dmg);
  f.hurt = 8;
  f.invuln = 18;
  match.shake = 8;
  if (f.hp <= 0) {
    f.hp = 0;
    f.ko = true;
    f.state = "ko";
  }
}

function scripted(held) {
  const base = { left: false, right: false, up: false, down: false, light: false, heavy: false, dodge: false, block: false, special: false, super: false };
  return { held: { ...base, ...held }, edge: { ...base } };
}

function finish(match) {
  let winner = "tie";
  if (match.p1.ko && !match.p2.ko) winner = "p2";
  else if (match.p2.ko && !match.p1.ko) winner = "p1";
  else if (match.timer <= 0) {
    if (match.p1.hp > match.p2.hp) winner = "p1";
    else if (match.p2.hp > match.p1.hp) winner = "p2";
  }
  match.over = winner;
  match.banner = winner === "p1" ? "Thắng" : winner === "p2" ? "Thua" : "Hòa";
  if (match.mode === "versus") match.banner = winner === "tie" ? "Hòa" : winner === "p1" ? "Người chơi 1 thắng" : "Người chơi 2 thắng";
  sfx("ko", match.mute);
}

export function resetTrain(match) {
  match.p1.hp = match.p1.def.hp;
  match.p2.hp = match.p2.def.hp;
  match.p1.ko = false;
  match.p2.ko = false;
  match.p1.state = "idle";
  match.p2.state = "idle";
  match.p1.x = match.stage.left + 180;
  match.p2.x = match.stage.right - 180;
  match.p1.combo = 0;
  match.p1.comboText = "";
}
