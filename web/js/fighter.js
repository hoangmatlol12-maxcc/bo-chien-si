import { CANCEL, MOVES } from "./moves.js";

let attackSerial = 1;

export function createFighter(def, x) {
  return {
    def,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    hp: def.hp,
    super: 0,
    state: "idle",
    move: null,
    frame: 0,
    onGround: true,
    airUsed: false,
    connected: false,
    attackId: 0,
    hitBy: 0,
    stunLen: 0,
    blockAge: 0,
    invuln: 0,
    hitstop: 0,
    hurt: 0,
    combo: 0,
    comboText: "",
    guarding: false,
    guardLow: false,
    counter: false,
    ko: false,
    buf: null,
  };
}

export function layout(w, h) {
  const u = h / 540;
  const vw = w / u;
  return { u, w: vw, h: 540, ground: 300, left: 90, right: vw - 90 };
}

function clamp(f, stage) {
  if (f.x < stage.left) f.x = stage.left;
  if (f.x > stage.right) f.x = stage.right;
}

function holdingBack(f, opp, held) {
  const away = opp.x >= f.x ? -1 : 1;
  return away < 0 ? held.left : held.right;
}

function startMove(f, name, counter) {
  f.state = "attack";
  f.move = name;
  f.frame = counter ? 2 : 0;
  f.connected = false;
  f.counter = counter;
  f.attackId = ++attackSerial;
  f.vx = 0;
  f.buf = null;
}

function startDodge(f) {
  f.state = "dodge";
  f.move = null;
  f.frame = 0;
  f.invuln = 12;
  f.vx = -f.facing * 7;
}

export function stepFighter(f, input, opp, stage) {
  const held = input.held;
  const edge = input.edge;
  f.hurt = Math.max(0, f.hurt - 1);
  f.invuln = Math.max(0, f.invuln - 1);
  f.guarding = false;
  f.guardLow = false;
  if (f.hitstop > 0) {
    f.hitstop -= 1;
    if (edge.super) f.buf = "super";
    else if (edge.special) f.buf = "special";
    else if (edge.heavy) f.buf = "heavy";
    else if (edge.light) f.buf = "light";
    return;
  }
  if (f.ko) return;

  const free = f.state === "idle" || f.state === "walk" || f.state === "crouch";
  if (free) f.facing = opp.x >= f.x ? 1 : -1;

  if (f.state === "hitstun") {
    f.frame += 1;
    f.x += f.vx;
    f.vx *= 0.72;
    physics(f, stage);
    if (f.frame >= f.stunLen && f.onGround) {
      f.state = "idle";
      f.vx = 0;
    }
    return;
  }

  if (f.state === "blockstun") {
    f.frame += 1;
    f.blockAge += 1;
    f.guarding = held.block || holdingBack(f, opp, held);
    f.guardLow = f.guarding && held.down;
    f.x += f.vx;
    f.vx *= 0.6;
    if (edge.light && f.blockAge <= 8 && f.onGround) {
      startMove(f, held.down ? "clight" : "light", true);
      return;
    }
    physics(f, stage);
    if (f.frame >= f.stunLen) f.state = held.down ? "crouch" : "idle";
    return;
  }

  if (f.state === "dodge") {
    f.frame += 1;
    f.x += -f.facing * 6.2;
    clamp(f, stage);
    if (f.frame >= 16) f.state = "idle";
    return;
  }

  if (f.state === "attack") {
    const mv = MOVES[f.move];
    f.frame += 1;
    const canCancel = f.connected && f.frame <= mv.startup + mv.active + 8;
    if (canCancel) {
      const next = cancelInto(f, {
        light: edge.light || f.buf === "light",
        heavy: edge.heavy || f.buf === "heavy",
        special: edge.special || f.buf === "special",
        super: edge.super || f.buf === "super",
      });
      if (next) {
        f.buf = null;
        if (next === "super") f.super = 0;
        startMove(f, next, false);
        return;
      }
    }
    if (f.move === "special" && f.frame < mv.startup + mv.active) f.x += f.facing * 7;
    if (f.move === "super" && f.frame < mv.startup + mv.active) f.x += f.facing * 9;
    physics(f, stage);
    if (f.frame >= mv.startup + mv.active + mv.recovery) {
      f.state = f.onGround ? (held.down ? "crouch" : "idle") : "jump";
      f.move = null;
    }
    return;
  }

  if (!f.onGround) {
    if (!f.airUsed && (edge.light || edge.heavy)) {
      f.airUsed = true;
      startMove(f, edge.heavy ? "jheavy" : "jlight", false);
    } else {
      f.state = "jump";
      if (held.left) f.vx = -f.def.speed;
      else if (held.right) f.vx = f.def.speed;
      else f.vx *= 0.92;
    }
    physics(f, stage);
    markGuard(f, held, opp);
    return;
  }

  if (edge.dodge) {
    startDodge(f);
    return;
  }
  if (edge.super && f.super >= 100) {
    f.super = 0;
    startMove(f, "super", false);
    return;
  }
  if (edge.special) {
    startMove(f, "special", false);
    return;
  }
  if (edge.light || edge.heavy) {
    const low = held.down;
    startMove(f, edge.heavy ? (low ? "cheavy" : "heavy") : (low ? "clight" : "light"), false);
    return;
  }
  if (held.up) {
    f.vy = 12.2;
    f.onGround = false;
    f.airUsed = false;
    f.state = "jump";
    f.y = 0.1;
    return;
  }

  markGuard(f, held, opp);
  if (held.down) {
    f.state = "crouch";
    f.vx = 0;
  } else if (held.left) {
    f.state = "walk";
    f.vx = -f.def.speed;
  } else if (held.right) {
    f.state = "walk";
    f.vx = f.def.speed;
  } else {
    f.state = "idle";
    f.vx = 0;
  }
  f.x += f.vx;
  clamp(f, stage);
}

function markGuard(f, held, opp) {
  const free = f.onGround && f.state !== "attack" && f.state !== "dodge" && f.state !== "hitstun" && f.state !== "ko";
  f.guarding = free && (held.block || holdingBack(f, opp, held) || f.state === "blockstun");
  f.guardLow = f.guarding && held.down;
}

function cancelInto(f, edge) {
  const list = CANCEL[f.move] || [];
  if (edge.super && list.includes("super") && f.super >= 100) return "super";
  if (edge.special && list.includes("special")) return "special";
  if (edge.heavy && (list.includes("heavy") || list.includes("cheavy"))) {
    return f.move === "clight" ? "cheavy" : "heavy";
  }
  return null;
}

function physics(f, stage) {
  if (!f.onGround) {
    f.y += f.vy;
    f.vy -= 0.58;
    f.x += f.vx;
    if (f.y <= 0) {
      f.y = 0;
      f.vy = 0;
      f.onGround = true;
      f.land = 1;
      if (f.state === "jump") f.state = "idle";
    }
  }
  clamp(f, stage);
}

export function attackBox(f, stage) {
  if (f.state !== "attack" || !f.move) return null;
  const mv = MOVES[f.move];
  if (f.frame < mv.startup || f.frame >= mv.startup + mv.active) return null;
  const foot = stage.ground - f.y;
  const x0 = f.x + f.facing * 18;
  const x1 = f.x + f.facing * (18 + mv.reach);
  return {
    x0: Math.min(x0, x1),
    x1: Math.max(x0, x1),
    y0: foot - mv.high,
    y1: foot - mv.low,
    mv,
  };
}

export function hurtBox(f, stage) {
  const foot = stage.ground - f.y;
  const low = f.state === "crouch" || f.guardLow || (f.move && f.move.startsWith("c"));
  const top = low ? 52 : 100;
  return { x0: f.x - 24, x1: f.x + 24, y0: foot - top, y1: foot };
}

function overlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

export function resolveHit(att, def, stage, fx) {
  const box = attackBox(att, stage);
  if (!box || def.ko || def.invuln > 0 || def.state === "dodge") return null;
  if (def.hitBy === att.attackId) return null;
  if (!overlap(box, hurtBox(def, stage))) return null;
  def.hitBy = att.attackId;
  att.connected = true;
  const mv = box.mv;
  const power = att.def.power || 1;
  const dmg = Math.round(mv.dmg * power * (att.counter ? 1.3 : 1));
  const blocked = def.guarding && (mv.height === "mid" || (mv.height === "low" ? def.guardLow : !def.guardLow));
  const point = { x: (Math.max(box.x0, def.x - 24) + Math.min(box.x1, def.x + 24)) / 2, y: stage.ground - 70 - def.y };
  if (blocked) {
    const chip = Math.max(1, Math.round(dmg * 0.1));
    def.hp = Math.max(1, def.hp - chip);
    def.state = "blockstun";
    def.frame = 0;
    def.blockAge = 0;
    def.stunLen = mv.blockstun;
    def.vx = att.facing * 2;
    att.super = Math.min(100, att.super + 3);
    att.hitstop = 4;
    def.hitstop = 4;
    fx.push({ kind: "block", x: point.x, y: point.y, life: 8 });
    return "block";
  }
  const chained = def.state === "hitstun";
  def.hp = Math.max(0, def.hp - dmg);
  def.state = "hitstun";
  def.frame = 0;
  def.stunLen = mv.hitstun;
  def.vx = att.facing * (mv.kb * 0.28);
  if (mv.kb >= 26) {
    def.vy = 7;
    def.onGround = false;
    def.y = Math.max(def.y, 1);
  }
  def.hurt = 8;
  att.combo = chained ? att.combo + 1 : 1;
  att.comboText = chained ? `${att.comboText} › ${label(att.move)}` : label(att.move);
  if (!mv.super) att.super = Math.min(100, att.super + 12);
  def.super = Math.min(100, def.super + 6);
  att.hitstop = mv.super ? 10 : 6;
  def.hitstop = att.hitstop;
  fx.push({ kind: mv.super ? "super" : "hit", x: point.x, y: point.y, life: mv.super ? 16 : 10, text: String(dmg) });
  if (def.hp <= 0) {
    def.hp = 0;
    def.ko = true;
    def.state = "ko";
  }
  return "hit";
}

function label(move) {
  return move === "light" || move === "clight" || move === "jlight" ? "Đánh" : move === "heavy" || move === "cheavy" || move === "jheavy" ? "Mạnh" : move === "special" ? "Húc" : "Nộ";
}

export function separate(a, b, stage) {
  const gap = 50;
  const dx = b.x - a.x;
  if (Math.abs(dx) >= gap) return;
  const sign = dx === 0 ? (a.facing || 1) : Math.sign(dx);
  const push = (gap - Math.abs(dx)) / 2;
  a.x -= sign * push;
  b.x += sign * push;
  clamp(a, stage);
  clamp(b, stage);
}
