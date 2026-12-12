const THEME = {
  forest: { sky0: "#8fd4ef", sky1: "#e5f7c8", grass: "#67b84e", dirt: "#c4a15a", leaf: "#2f9a45", pine: "#1d7a38" },
  cave: { sky0: "#6e8ea6", sky1: "#d5e3d2", grass: "#6d9470", dirt: "#8d7860", leaf: "#3c6e52", pine: "#243f34" },
  sun: { sky0: "#ffe39a", sky1: "#e7f6b4", grass: "#8bc34a", dirt: "#d2b06a", leaf: "#3aaa48", pine: "#2e8a3a" },
};

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawWorld(ctx, stage, arena, time) {
  const theme = THEME[arena] || THEME.forest;
  const g = stage.ground;
  const sky = ctx.createLinearGradient(0, 0, 0, stage.h);
  sky.addColorStop(0, theme.sky0);
  sky.addColorStop(1, theme.sky1);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, stage.w, stage.h);
  ctx.fillStyle = "rgba(255,244,190,.95)";
  ctx.beginPath();
  ctx.arc(stage.w * 0.8, 70, 26, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const x = ((i * 220 - time * 0.35) % (stage.w + 200)) - 40;
    ctx.fillStyle = theme.pine;
    ctx.beginPath();
    ctx.moveTo(x, g - 8);
    ctx.lineTo(x + 28, g - 130);
    ctx.lineTo(x + 56, g - 8);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = ((i * 260 - time * 0.8) % (stage.w + 180)) - 20;
    ctx.fillStyle = theme.leaf;
    ctx.beginPath();
    ctx.ellipse(x, g - 78, 40, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(x - 5, g - 40, 10, 34);
  }
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(stage.left - 18, g - 150, 14, 150);
  ctx.fillRect(stage.right + 4, g - 150, 14, 150);
  ctx.strokeStyle = "#e7c48a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(stage.left - 10, g - 120);
  ctx.lineTo(stage.right + 10, g - 120);
  ctx.moveTo(stage.left - 10, g - 78);
  ctx.lineTo(stage.right + 10, g - 78);
  ctx.stroke();
  ctx.fillStyle = theme.grass;
  ctx.fillRect(0, g - 6, stage.w, stage.h - g + 10);
  ctx.fillStyle = theme.dirt;
  ctx.fillRect(0, g + 16, stage.w, stage.h);
}

function shadow(ctx, x, y) {
  ctx.fillStyle = "rgba(0,0,0,.16)";
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poseShift(f) {
  if (f.state === "attack" && f.move) return f.frame < 7 ? -10 : 22;
  if (f.state === "hitstun") return -8;
  if (f.state === "dodge") return -12;
  if (f.ko) return 16;
  return 0;
}

export function drawFighter(ctx, f, stage, time) {
  const y = stage.ground - f.y;
  ctx.save();
  ctx.translate(f.x, y);
  ctx.scale(f.facing * 1.18, 1.18);
  const bob = f.state === "walk" ? Math.sin(time * 0.4) * 3 : Math.sin(time * 0.08) * 1.4;
  ctx.translate(poseShift(f), f.ko ? 18 : bob);
  if (f.hurt > 4) ctx.globalAlpha = 0.75;
  shadow(ctx, 0, 0);
  if (f.def.kind === "slime") drawSlime(ctx, f, time);
  else if (f.def.kind === "wolf") drawWolf(ctx, f, time);
  else if (f.def.kind === "shroom") drawShroom(ctx, f, time);
  else if (f.def.kind === "tiger") drawTiger(ctx, f, time);
  else if (f.def.kind === "rooster") drawRooster(ctx, f, time);
  else if (f.def.kind === "turtle") drawTurtle(ctx, f, time);
  else if (f.def.kind === "snake") drawSnake(ctx, f, time);
  else if (f.def.kind === "scorp") drawScorp(ctx, f, time);
  else drawBull(ctx, f, time);
  ctx.restore();
}

function drawBull(ctx, f, time) {
  const crouch = f.state === "crouch" || f.guardLow;
  const leg = f.state === "walk" ? Math.sin(time * 0.45) * 6 : 0;
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8, crouch ? -8 : -16);
  ctx.lineTo(-10 + leg, 0);
  ctx.moveTo(8, crouch ? -8 : -16);
  ctx.lineTo(10 - leg, 0);
  ctx.stroke();
  ctx.fillStyle = f.hurt > 0 ? "#fff" : f.def.coat || "#f08a3c";
  rr(ctx, -20, crouch ? -42 : -58, 40, crouch ? 30 : 40, 12);
  ctx.fill();
  ctx.fillStyle = "#fff1d6";
  ctx.beginPath();
  ctx.arc(0, crouch ? -52 : -72, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-10, crouch ? -64 : -86, 10, Math.PI, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, crouch ? -64 : -86, 10, Math.PI * 1.35, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#3a2a1a";
  ctx.beginPath();
  ctx.arc(7, crouch ? -54 : -74, 2, 0, Math.PI * 2);
  ctx.fill();
  const jab = f.state === "attack" ? Math.min(1, f.frame / 8) : 0;
  ctx.strokeStyle = "#8d6b4a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, crouch ? -34 : -48);
  ctx.lineTo(18 + jab * (f.move === "super" ? 70 : f.move === "special" ? 46 : 22), crouch ? -30 : -40);
  ctx.stroke();
  if (f.guarding) {
    ctx.fillStyle = "#d7dde6";
    rr(ctx, 8, crouch ? -40 : -58, 10, 24, 4);
    ctx.fill();
  }
}

function drawSlime(ctx, f, time) {
  const s = 1 + Math.sin(time * 0.2 + f.frame) * 0.06;
  const jab = f.state === "attack" ? 16 : 0;
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#7ed957";
  ctx.beginPath();
  ctx.ellipse(jab * 0.3, -28, (26 + jab * 0.4) * s, 24 / s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-6 + jab * 0.2, -32, 5, 0, Math.PI * 2);
  ctx.arc(10 + jab * 0.2, -32, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#223";
  ctx.beginPath();
  ctx.arc(-4 + jab * 0.2, -31, 2, 0, Math.PI * 2);
  ctx.arc(12 + jab * 0.2, -31, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWolf(ctx, f, time) {
  const leg = f.state === "walk" ? Math.sin(time * 0.5) * 5 : 0;
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#8d6b4a";
  rr(ctx, -22, -48, 36, 28, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(16, -40, 16, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2a1a";
  ctx.beginPath();
  ctx.moveTo(28, -48);
  ctx.lineTo(46 + (f.state === "attack" ? 10 : 0), -36);
  ctx.lineTo(28, -30);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(18, -48, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.lineTo(-10 + leg, 0);
  ctx.moveTo(8, -18);
  ctx.lineTo(12 - leg, 0);
  ctx.stroke();
}

function drawShroom(ctx, f) {
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#f4e2c8";
  rr(ctx, -12, -40, 24, 32, 8);
  ctx.fill();
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#d25b4a";
  ctx.beginPath();
  ctx.ellipse(0, -52, 28, 16, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-8, -56, 3, 0, Math.PI * 2);
  ctx.arc(8, -56, 3, 0, Math.PI * 2);
  ctx.fill();
  if (f.state === "attack") {
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(20, -20, 10 + f.frame, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawTiger(ctx, f, time) {
  const leg = f.state === "walk" ? Math.sin(time * 0.5) * 6 : 0;
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#e07a2f";
  rr(ctx, -24, -58, 46, 36, 12);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ctx.fillRect(-8, -50, 4, 22);
  ctx.fillRect(4, -46, 4, 18);
  ctx.fillStyle = "#fff6df";
  ctx.beginPath();
  ctx.ellipse(18, -40, 12, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -36);
  ctx.lineTo(40 + (f.state === "attack" ? 14 : 0), -28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(-8 + leg, 0);
  ctx.moveTo(10, -20);
  ctx.lineTo(12 - leg, 0);
  ctx.stroke();
}

function drawRooster(ctx, f, time) {
  const hop = f.state === "jump" ? -6 : Math.sin(time * 0.3) * 2;
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#f4e2c0";
  ctx.beginPath();
  ctx.ellipse(0, -36 + hop, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e2533a";
  ctx.beginPath();
  ctx.moveTo(-4, -54 + hop);
  ctx.lineTo(2, -68 + hop);
  ctx.lineTo(8, -52 + hop);
  ctx.fill();
  ctx.fillStyle = "#f0b429";
  ctx.beginPath();
  ctx.moveTo(12, -38 + hop);
  ctx.lineTo(28 + (f.state === "attack" ? 12 : 0), -34 + hop);
  ctx.lineTo(12, -30 + hop);
  ctx.fill();
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.lineTo(-6, 0);
  ctx.moveTo(6, -16);
  ctx.lineTo(8, 0);
  ctx.stroke();
}

function drawTurtle(ctx, f) {
  ctx.fillStyle = f.hurt > 0 ? "#fff" : f.def.coat || "#3e8f62";
  ctx.beginPath();
  ctx.ellipse(-2, -28, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6b8f62";
  ctx.beginPath();
  ctx.ellipse(0, -34, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.hurt > 0 ? "#fff" : "#d8c09a";
  ctx.beginPath();
  ctx.arc(16, -24, 9, 0, Math.PI * 2);
  ctx.fill();
  if (f.state === "attack") {
    ctx.strokeStyle = "#5a3a22";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, -20);
    ctx.lineTo(36, -12);
    ctx.stroke();
  }
}

function drawSnake(ctx, f, time) {
  const wave = Math.sin(time * 0.25) * 6;
  ctx.strokeStyle = f.hurt > 0 ? "#fff" : f.def.coat || "#3f6b32";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-30, -10);
  ctx.quadraticCurveTo(-10, -28 + wave, 10, -16);
  ctx.quadraticCurveTo(28, -4, 40 + (f.state === "attack" ? 16 : 0), -20);
  ctx.stroke();
  ctx.fillStyle = "#e7f0c8";
  ctx.beginPath();
  ctx.arc(36, -22, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawScorp(ctx, f) {
  ctx.fillStyle = f.hurt > 0 ? "#fff" : f.def.coat || "#c4511a";
  rr(ctx, -18, -36, 36, 22, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(16, -28, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7a2e10";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.quadraticCurveTo(-20, -62, 8, -58);
  ctx.lineTo(16 + (f.state === "attack" ? 14 : 0), -40);
  ctx.stroke();
}

export function drawZones(ctx, match, stage) {
  for (const z of match.zones || []) {
    const warn = z.age < z.warn;
    ctx.globalAlpha = warn ? 0.28 + (z.age / z.warn) * 0.25 : 0.5;
    ctx.fillStyle = z.kind === "fire" ? "#e25822" : z.kind === "quake" ? "#e2b43a" : "#67a33a";
    const full = z.kind === "quake";
    const x = full ? stage.left : z.x - z.w / 2;
    const w = full ? stage.right - stage.left : z.w;
    ctx.fillRect(x, stage.ground - (warn ? 6 : 14), w, warn ? 8 : 18);
    ctx.globalAlpha = 1;
  }
}

export function drawFx(ctx, list) {
  for (const p of list) {
    ctx.globalAlpha = Math.max(0, p.life / 12);
    if (p.kind === "block") {
      ctx.strokeStyle = "#fff6df";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.kind === "super" ? "#f4c542" : "#fff6df";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.kind === "super" ? 28 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e85d4c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - 18, p.y);
      ctx.lineTo(p.x + 18, p.y - 8);
      ctx.moveTo(p.x - 10, p.y + 10);
      ctx.lineTo(p.x + 16, p.y + 4);
      ctx.stroke();
      if (p.text) {
        ctx.fillStyle = "#fff6df";
        ctx.font = "800 16px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y - 16);
      }
    }
    ctx.globalAlpha = 1;
  }
}

export function drawHud(ctx, match, stage) {
  const barW = Math.min(280, stage.w * 0.28);
  bar(ctx, 16, 14, barW, match.p1.hp / match.p1.def.hp, match.p1.super / 100, match.p1.def.name, false);
  bar(ctx, stage.w - 16 - barW, 14, barW, match.p2.hp / match.p2.def.hp, match.p2.super / 100, match.p2.def.name, true);
  const sec = Math.max(0, Math.ceil(match.timer / 60));
  ctx.fillStyle = "#163024";
  rr(ctx, stage.w / 2 - 28, 14, 56, 32, 10);
  ctx.fill();
  ctx.fillStyle = "#fff6df";
  ctx.font = "800 20px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(match.mode === "train" ? "∞" : String(sec), stage.w / 2, 30);
  if (match.hint && match.tickN < 240) {
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.fillStyle = "#163024";
    ctx.fillText(match.hint, stage.w / 2, 58);
  }
  if (match.banner) {
    ctx.font = "800 28px Segoe UI, sans-serif";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#163024";
    ctx.strokeText(match.banner, stage.w / 2, 78);
    ctx.fillText(match.banner, stage.w / 2, 78);
  }
  const combo = match.p1.combo > 1 ? match.p1 : match.p2.combo > 1 ? match.p2 : null;
  if (combo) {
    ctx.font = "800 18px Segoe UI, sans-serif";
    ctx.fillStyle = "#f4c542";
    ctx.fillText(`${combo.combo} nhịp`, stage.w / 2, 108);
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.fillStyle = "#163024";
    ctx.fillText(combo.comboText, stage.w / 2, 128);
  }
  ctx.textAlign = "left";
}

function bar(ctx, x, y, w, hp, superMeter, name, flip) {
  ctx.fillStyle = "#163024";
  rr(ctx, x, y, w, 22, 8);
  ctx.fill();
  ctx.fillStyle = "#5a201c";
  rr(ctx, x + 3, y + 3, w - 6, 16, 6);
  ctx.fill();
  ctx.fillStyle = hp > 0.35 ? "#e85d4c" : "#f4c542";
  const fill = (w - 6) * Math.max(0, Math.min(1, hp));
  if (flip) rr(ctx, x + 3 + (w - 6 - fill), y + 3, fill, 16, 6);
  else rr(ctx, x + 3, y + 3, fill, 16, 6);
  ctx.fill();
  ctx.fillStyle = "#163024";
  rr(ctx, x, y + 26, w, 6, 3);
  ctx.fill();
  ctx.fillStyle = superMeter >= 1 ? "#f4c542" : "#7ec8f0";
  rr(ctx, x, y + 26, w * Math.max(0, Math.min(1, superMeter)), 6, 3);
  ctx.fill();
  ctx.fillStyle = "#fff6df";
  ctx.font = "700 12px Segoe UI, sans-serif";
  ctx.textAlign = flip ? "right" : "left";
  ctx.textBaseline = "middle";
  ctx.fillText(name, flip ? x + w - 8 : x + 8, y + 11);
}
