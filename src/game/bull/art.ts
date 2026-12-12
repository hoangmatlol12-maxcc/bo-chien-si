import type { Ent } from "./types";

const INK = "#1c2a22";

function outline(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, angry = false) {
  ctx.fillStyle = "#fffdf6";
  ctx.beginPath();
  ctx.ellipse(x, y, angry ? 5 : 6, angry ? 6 : 7, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#1c2a22";
  ctx.beginPath();
  ctx.arc(x + 1.5, y + 0.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + 1, y - 2, 1.4, 1.4);
}

export function drawForest(ctx: CanvasRenderingContext2D, cam: number, t: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, "#8fd0ef");
  sky.addColorStop(0.45, "#d7f3c8");
  sky.addColorStop(1, "#8dba62");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);

  ctx.fillStyle = "rgba(255,244,190,0.45)";
  ctx.beginPath();
  ctx.arc(760 - cam * 0.05, 78, 36, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const x = ((i * 280 - cam * 0.25) % 1400) - 200;
    ctx.fillStyle = i % 2 ? "#1e6b3a" : "#174f2e";
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x + 70, 160);
    ctx.lineTo(x + 140, 430);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 30, 360);
    ctx.lineTo(x + 70, 120);
    ctx.lineTo(x + 110, 360);
    ctx.fill();
  }

  for (let i = 0; i < 14; i++) {
    const x = i * 260 - (cam * 0.55 % 260);
    ctx.fillStyle = "#2f8a45";
    ctx.beginPath();
    ctx.ellipse(x, 300, 78, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3eaa58";
    ctx.beginPath();
    ctx.ellipse(x - 10, 270, 48, 70, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(x - 8, 340, 16, 70);
  }

  const ground = ctx.createLinearGradient(0, 390, 0, 540);
  ground.addColorStop(0, "#6eae4d");
  ground.addColorStop(0.18, "#c4a15a");
  ground.addColorStop(1, "#8b6233");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 392, 960, 148);
  ctx.strokeStyle = "#3f7d32";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 396);
  ctx.lineTo(960, 396);
  ctx.stroke();

  for (let i = 0; i < 22; i++) {
    const x = i * 150 - (cam % 150);
    const bob = Math.sin(t * 2 + i) * 2;
    ctx.fillStyle = i % 3 === 0 ? "#e2544a" : "#67b85a";
    ctx.beginPath();
    ctx.ellipse(x + 20, 430 + bob, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = "#fff4dc";
      ctx.beginPath();
      ctx.arc(x + 14, 428, 3, 0, Math.PI * 2);
      ctx.arc(x + 24, 432, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d7e7a4";
    ctx.fillRect(x + 70, 408, 3, 16);
    ctx.beginPath();
    ctx.ellipse(x + 76, 406, 8, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function shadow(ctx: CanvasRenderingContext2D, w: number) {
  ctx.fillStyle = "rgba(40,50,20,0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 0, w, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function legs(ctx: CanvasRenderingContext2D, swing: number, color: string, boot: string) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 8, -6);
    ctx.rotate(side * swing);
    ctx.fillStyle = color;
    ctx.fillRect(-4, 0, 8, 18);
    ctx.fillStyle = boot;
    ctx.beginPath();
    ctx.roundRect(-6, 14, 14, 8, 3);
    ctx.fill();
    outline(ctx);
    ctx.restore();
  }
}

export function drawHero(ctx: CanvasRenderingContext2D, ent: Ent, t: number, mounted: boolean) {
  const swing = ent.pose === "run" || ent.pose === "charge" ? Math.sin(t * 14) * 0.6 : Math.sin(t * 2) * 0.08;
  const bob = ent.pose === "idle" ? Math.sin(t * 3) * 2 : 0;
  const squash = ent.pose === "dodge" ? 1.18 : ent.pose === "attack" ? 0.94 : 1;
  ctx.save();
  ctx.translate(ent.x, ent.y + bob);
  ctx.scale(ent.facing * squash, 1 / squash);
  if (ent.pose === "dodge") ctx.rotate(-0.5);
  shadow(ctx, 22);
  if (!mounted) legs(ctx, swing, "#f0c7a2", "#6b3e22");
  ctx.fillStyle = "#3eae5b";
  ctx.beginPath();
  ctx.roundRect(-16, -46, 32, 34, 8);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(6, -30);
  ctx.lineTo(-6, -30);
  ctx.fill();
  ctx.fillStyle = "#8a4b22";
  ctx.fillRect(-14, -18, 28, 5);
  ctx.fillStyle = "#e25b3a";
  const scarf = Math.sin(t * 6) * 4;
  ctx.beginPath();
  ctx.moveTo(6, -40);
  ctx.quadraticCurveTo(22, -36 + scarf, 18, -22 + scarf);
  ctx.quadraticCurveTo(10, -30, 4, -36);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#f3c7a4";
  ctx.beginPath();
  ctx.arc(0, -58, 14, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#5a3418";
  ctx.beginPath();
  ctx.arc(-1, -64, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -66, 26, 8);
  eye(ctx, 5, -58);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(4, -52, 4, 0.1, Math.PI - 0.2);
  ctx.stroke();
  const arm = swordAngle(ent);
  ctx.save();
  ctx.translate(10, -38);
  ctx.rotate(arm);
  ctx.fillStyle = "#f3c7a4";
  ctx.fillRect(-3, -3, 8, 16);
  ctx.fillStyle = "#f4c542";
  ctx.fillRect(-4, 10, 10, 5);
  ctx.fillStyle = "#f7f1df";
  ctx.beginPath();
  ctx.moveTo(-3, 14);
  ctx.lineTo(3, 14);
  ctx.lineTo(1, 38);
  ctx.lineTo(-1, 38);
  ctx.fill();
  outline(ctx);
  ctx.restore();
  if (ent.pose === "attack" || ent.pose === "skill" || ent.pose === "ult") {
    ctx.strokeStyle = ent.pose === "ult" ? "#ffe27a" : "#fff6d0";
    ctx.lineWidth = ent.pose === "ult" ? 7 : 4;
    ctx.beginPath();
    ctx.arc(18, -30, ent.pose === "ult" ? 46 : 28, -0.2, 1.6);
    ctx.stroke();
  }
  ctx.restore();
}

function swordAngle(ent: Ent) {
  const p = Math.min(1, ent.st / 0.32);
  if (ent.pose === "ult") return -2.4 + p * 3.6;
  if (ent.pose === "skill") return -1.2 + Math.sin(ent.st * 18) * 0.8;
  if (ent.pose !== "attack") return 0.5 + Math.sin(ent.st) * 0.05;
  if (ent.combo === 2) return -2.1 + p * 3.3;
  if (ent.combo === 1) return 1.1 - p * 2.3;
  return -0.4 + p * 2.1;
}

export function drawBull(ctx: CanvasRenderingContext2D, ent: Ent, t: number, rank: number, ridden: boolean) {
  const step = Math.sin(t * (ent.pose === "run" || ent.pose === "charge" ? 14 : 3));
  ctx.save();
  ctx.translate(ent.x, ent.y);
  ctx.scale(ent.facing, 1);
  shadow(ctx, ridden ? 34 : 28);
  ctx.fillStyle = "#8a5a32";
  for (const side of [-12, 10]) {
    ctx.save();
    ctx.translate(side, -8);
    ctx.rotate(side < 0 ? step * 0.4 : -step * 0.4);
    ctx.fillRect(-4, 0, 8, 16);
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(-5, 12, 12, 6);
    ctx.fillStyle = "#8a5a32";
    ctx.restore();
  }
  ctx.fillStyle = "#a86b3c";
  ctx.beginPath();
  ctx.ellipse(0, -28, 28, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#f3ddc4";
  ctx.beginPath();
  ctx.ellipse(2, -24, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a86b3c";
  ctx.beginPath();
  ctx.ellipse(24, -40, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.moveTo(18, -50);
  ctx.lineTo(12, -38);
  ctx.lineTo(22, -40);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -50);
  ctx.lineTo(26, -38);
  ctx.lineTo(36, -40);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#2f8f4e";
  ctx.fillRect(16, -46, 18, 5);
  eye(ctx, 30, -42);
  ctx.fillStyle = "#f6e4cf";
  ctx.beginPath();
  ctx.ellipse(36, -36, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  if (rank >= 2) {
    ctx.fillStyle = "#f4c542";
    ctx.fillRect(-8, -40, 14, 4);
  }
  if (ridden) {
    ctx.fillStyle = "#8a4b22";
    ctx.beginPath();
    ctx.ellipse(-2, -40, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function monsterBase(ctx: CanvasRenderingContext2D, ent: Ent, t: number) {
  const hop = ent.kind === "slime" ? Math.abs(Math.sin(t * 6)) * 8 : 0;
  ctx.save();
  ctx.translate(ent.x, ent.y - hop);
  ctx.scale(ent.facing, 1);
  if (ent.elite) ctx.scale(1.12, 1.12);
  return hop;
}

export function drawMonster(ctx: CanvasRenderingContext2D, ent: Ent, t: number) {
  monsterBase(ctx, ent, t);
  if (ent.kind === "slime") {
    shadow(ctx, 18);
    const squash = 1 + Math.sin(t * 6) * 0.08;
    ctx.fillStyle = "#67d36d";
    ctx.beginPath();
    ctx.ellipse(0, -16, 18 * squash, 16 / squash, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(-6, -22, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, 6, -18);
    ctx.fillStyle = "#2f8f4e";
    ctx.beginPath();
    ctx.ellipse(-2, -30, 7, 4, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (ent.kind === "wolf") {
    const step = ent.pose === "dash" ? Math.sin(t * 20) : Math.sin(t * 10);
    shadow(ctx, 24);
    ctx.fillStyle = "#d7dde6";
    ctx.beginPath();
    ctx.moveTo(-20, -20);
    ctx.quadraticCurveTo(-32, -8 + step * 4, -16, -8);
    ctx.fill();
    ctx.fillStyle = "#7f8da3";
    ctx.beginPath();
    ctx.ellipse(-2, -24, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "#e7edf4";
    ctx.beginPath();
    ctx.ellipse(0, -20, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7f8da3";
    ctx.beginPath();
    ctx.ellipse(16, -32, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "#5d6b80";
    ctx.beginPath();
    ctx.moveTo(10, -40);
    ctx.lineTo(14, -30);
    ctx.lineTo(18, -40);
    ctx.fill();
    eye(ctx, 20, -34, true);
    ctx.fillStyle = "#2f8f4e";
    ctx.fillRect(12, -28, 12, 3);
  } else if (ent.kind === "shroom") {
    shadow(ctx, 16);
    ctx.fillStyle = "#e7d2b0";
    ctx.fillRect(-6, -28, 12, 22);
    ctx.fillStyle = "#e25b3a";
    ctx.beginPath();
    ctx.ellipse(0, -32, 20, 14, 0, Math.PI, 0);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "#fff4dc";
    for (const [x, y, r] of [
      [-8, -38, 3],
      [4, -42, 2.4],
      [8, -34, 2],
    ] as const) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    eye(ctx, 6, -30, true);
  } else if (ent.kind === "boss") {
    shadow(ctx, 40);
    const arm = ent.pose === "slam" ? -1.2 + Math.min(1, ent.st / 0.5) * 1.6 : Math.sin(t * 2) * 0.15;
    ctx.fillStyle = "#e7d2b0";
    ctx.fillRect(-16, -48, 32, 40);
    ctx.fillStyle = "#b7d36a";
    ctx.fillRect(-28, -36, 14, 10);
    ctx.save();
    ctx.translate(18, -40);
    ctx.rotate(arm);
    ctx.fillStyle = "#e7d2b0";
    ctx.fillRect(-6, 0, 14, 22);
    ctx.restore();
    ctx.fillStyle = "#c5362b";
    ctx.beginPath();
    ctx.ellipse(0, -58, 38, 26, 0, Math.PI, 0);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.moveTo(-8, -84);
    ctx.lineTo(0, -68);
    ctx.lineTo(8, -84);
    ctx.lineTo(0, -76);
    ctx.fill();
    ctx.fillStyle = "#2f8f4e";
    ctx.beginPath();
    ctx.ellipse(-16, -78, 10, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(16, -78, 10, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff4dc";
    ctx.beginPath();
    ctx.arc(-12, -66, 5, 0, Math.PI * 2);
    ctx.arc(10, -70, 4, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, 10, -56, true);
    eye(ctx, -6, -56, true);
    if (ent.pose === "slam" && ent.st < 0.55) {
      ctx.strokeStyle = "rgba(226,91,58,0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(30, 0, 50, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (ent.elite && ent.kind !== "boss") {
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(0, -48, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawActor(ctx: CanvasRenderingContext2D, ent: Ent, t: number, modeRide: boolean, petRank: number) {
  if (!ent.alive && ent.pose !== "die") return;
  ctx.save();
  if (ent.flash > 0) ctx.filter = "brightness(2.2)";
  if (ent.pose === "die") ctx.globalAlpha = Math.max(0, 1 - ent.st * 2);
  if (ent.kind === "player") drawHero(ctx, ent, t, modeRide);
  else if (ent.kind === "bull") drawBull(ctx, ent, t, petRank, modeRide);
  else if (ent.kind === "spore") {
    ctx.save();
    ctx.translate(ent.x, ent.y - 28);
    ctx.fillStyle = "#b6e36a";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.restore();
  } else drawMonster(ctx, ent, t);
  ctx.restore();
  if (ent.kind !== "spore" && ent.alive && ent.hp < ent.maxHp) {
    const w = ent.kind === "boss" ? 70 : 36;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(ent.x - w / 2, ent.y - (ent.kind === "boss" ? 110 : 78), w, 6);
    ctx.fillStyle = ent.kind === "player" || ent.kind === "bull" ? "#3dbe6e" : "#e25b3a";
    ctx.fillRect(ent.x - w / 2, ent.y - (ent.kind === "boss" ? 110 : 78), w * Math.max(0, ent.hp / ent.maxHp), 6);
  }
}
