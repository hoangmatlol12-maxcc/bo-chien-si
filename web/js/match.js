import { createAi, dummyInput } from "./ai.js";
import { createFighter, layout, resolveHit, separate, stepFighter } from "./fighter.js";
import { sfx } from "./audio.js";

export const ROSTER = {
  bull: { id: "bull", name: "Bò Chiến Sĩ", kind: "bull", hp: 1000, speed: 3.5, power: 1 },
  slime: { id: "slime", name: "Slime", kind: "slime", hp: 900, speed: 2.7, power: 0.9 },
  wolf: { id: "wolf", name: "Sói", kind: "wolf", hp: 980, speed: 4.1, power: 1 },
  boss: { id: "boss", name: "Nấm Chúa", kind: "shroom", hp: 1300, speed: 2.5, power: 1.15 },
};

const ARCADE = [
  { who: "slime", level: "easy" },
  { who: "wolf", level: "medium" },
  { who: "boss", level: "hard" },
];

export function createMatch(opts) {
  const mode = opts.mode;
  const round = opts.round || 0;
  const streak = opts.streak || 0;
  let foe = ROSTER.slime;
  let level = opts.level || "medium";
  let arena = "forest";
  if (mode === "arcade") {
    const slot = ARCADE[Math.min(round, ARCADE.length - 1)];
    foe = ROSTER[slot.who];
    level = slot.level;
    arena = round === 2 ? "cave" : "forest";
  } else if (mode === "boss") {
    foe = ROSTER.boss;
    level = "hard";
    arena = "cave";
  } else if (mode === "survival") {
    foe = ROSTER[streak % 5 === 4 ? "boss" : streak % 2 ? "wolf" : "slime"];
    level = streak < 2 ? "easy" : streak < 4 ? "medium" : "hard";
    foe = { ...foe, hp: Math.round(foe.hp * (1 + streak * 0.06)), power: foe.power + streak * 0.04 };
    arena = streak % 2 ? "sun" : "forest";
  } else if (mode === "versus") {
    foe = { ...ROSTER.bull, name: "Bò Đỏ", kind: "bull" };
    foe.color = "#e25b3a";
  } else if (opts.who) {
    foe = ROSTER[opts.who] || foe;
    arena = opts.who === "boss" ? "cave" : "forest";
  }

  const stage0 = layout(960, 540);
  const p1 = createFighter(ROSTER.bull, stage0.left + 160);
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
    timer: 60 * 60,
    intro: 70,
    over: null,
    pause: false,
    banner: "Sẵn sàng",
    fx: [],
    tickN: 0,
    bestCombo: 0,
    stage: stage0,
    mute: opts.mute,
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
  if (h1 === "hit" || h2 === "hit") sfx(match.p1.move === "super" || match.p2.move === "super" ? "super" : "hit", match.mute);
  else if (h1 === "block" || h2 === "block") sfx("block", match.mute);
  separate(match.p1, match.p2, match.stage);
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
