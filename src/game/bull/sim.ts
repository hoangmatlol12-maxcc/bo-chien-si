import { sfx } from "./audio";
import type { Ent, Hold, Kind, World } from "./types";

export const VIEW_W = 960;
export const GROUND = 430;
const WORLD_W = 3400;

const emptyHold = (): Hold => ({
  left: false,
  right: false,
  attack: false,
  dodge: false,
  skill: false,
  ult: false,
  ride: false,
  potion: false,
});

function ent(partial: Pick<Ent, "id" | "kind" | "x" | "y" | "facing" | "hp" | "maxHp" | "atk" | "r"> & Partial<Ent>): Ent {
  return {
    vx: 0,
    pose: "idle",
    st: 0,
    iframes: 0,
    flash: 0,
    cd: 0,
    combo: 0,
    skillCd: 0,
    energy: 0,
    hit: [],
    elite: false,
    alive: true,
    ...partial,
  };
}

export function createWorld(atk: number, maxHp: number, petAtk: number, petRank: number, potions: number, shake: boolean): World {
  const world: World = {
    t: 0,
    cam: 0,
    trauma: 0,
    hitstop: 0,
    ents: [],
    bits: [],
    texts: [],
    nextId: 1,
    mode: "follow",
    wave: 0,
    banner: "Đợt 1/5 · Slime",
    bannerT: 2.2,
    pending: 0,
    gold: 0,
    xp: 0,
    kills: 0,
    skills: 0,
    rides: 0,
    bossDown: false,
    over: "play",
    shake,
    keys: new Set(),
    hold: emptyHold(),
    edges: [],
    atk,
    petAtk,
    petRank,
    potions,
    log: [],
  };
  world.ents.push(
    ent({ id: world.nextId++, kind: "player", x: 280, y: GROUND, facing: 1, hp: maxHp, maxHp, atk, r: 18, energy: 20 }),
    ent({ id: world.nextId++, kind: "bull", x: 210, y: GROUND, facing: 1, hp: 70 + petRank * 12, maxHp: 70 + petRank * 12, atk: petAtk, r: 24 }),
  );
  spawnWave(world);
  return world;
}

export function playerOf(world: World) {
  return world.ents.find((item) => item.kind === "player")!;
}

export function bullOf(world: World) {
  return world.ents.find((item) => item.kind === "bull")!;
}

function spawn(world: World, kind: Kind, x: number, elite = false) {
  const base = {
    slime: { hp: 30, atk: 7, r: 16 },
    wolf: { hp: 40, atk: 10, r: 18 },
    shroom: { hp: 34, atk: 9, r: 16 },
    boss: { hp: 320, atk: 14, r: 32 },
  }[kind as "slime" | "wolf" | "shroom" | "boss"];
  const hp = Math.round(base.hp * (elite ? 1.7 : 1));
  world.ents.push(
    ent({
      id: world.nextId++,
      kind,
      x,
      y: GROUND,
      facing: -1,
      hp,
      maxHp: hp,
      atk: Math.round(base.atk * (elite ? 1.25 : 1)),
      r: base.r,
      elite,
    }),
  );
}

function spawnWave(world: World) {
  const start = playerOf(world).x + 340;
  const plan: Array<[Kind, number, boolean?]> =
    world.wave === 0
      ? [["slime", 3]]
      : world.wave === 1
        ? [
            ["slime", 2],
            ["wolf", 1],
          ]
        : world.wave === 2
          ? [
              ["wolf", 2],
              ["shroom", 2],
            ]
          : world.wave === 3
            ? [
                ["slime", 1, true],
                ["wolf", 1, true],
                ["shroom", 1],
              ]
            : [["boss", 1]];
  let i = 0;
  for (const [kind, count, elite] of plan) {
    for (let n = 0; n < count; n++) spawn(world, kind, start + i++ * 110, Boolean(elite));
  }
  world.banner = world.wave === 4 ? "Boss · Nấm Chúa" : `Đợt ${world.wave + 1}/5`;
  world.bannerT = 2;
}

function foes(world: World) {
  return world.ents.filter((item) => item.alive && (item.kind === "slime" || item.kind === "wolf" || item.kind === "shroom" || item.kind === "boss"));
}

function float(world: World, x: number, y: number, text: string, color: string) {
  world.texts.push({ x, y, text, color, life: 0.8 });
}

function burst(world: World, x: number, y: number, color: string, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n;
    world.bits.push({
      x,
      y,
      vx: Math.cos(a) * (40 + Math.random() * 80),
      vy: Math.sin(a) * (40 + Math.random() * 70) - 30,
      life: 0.45,
      max: 0.45,
      color,
      size: 3 + Math.random() * 3,
    });
  }
}

function hurt(world: World, target: Ent, dmg: number, knock: number, heavy = false) {
  if (!target.alive || target.iframes > 0) return;
  target.hp -= dmg;
  target.flash = 0.08;
  target.vx += knock;
  target.iframes = target.kind === "player" ? 0.55 : 0.12;
  world.trauma = Math.min(1, world.trauma + (heavy ? 0.45 : 0.18));
  world.hitstop = heavy ? 0.07 : 0.035;
  float(world, target.x, target.y - 70, String(Math.round(dmg)), heavy ? "#ffe27a" : "#fff4dc");
  burst(world, target.x, target.y - 30, heavy ? "#ffe27a" : "#fff");
  if (heavy) sfx.heavy();
  else sfx.hit();
  if (target.kind === "player") {
    target.energy = Math.min(100, target.energy + 8);
    sfx.hurt();
  }
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
    target.pose = "die";
    target.st = 0;
    if (target.kind !== "player" && target.kind !== "bull") {
      const gold = target.kind === "boss" ? 80 : target.elite ? 16 : 8;
      const xp = target.kind === "boss" ? 70 : target.elite ? 18 : 10;
      world.gold += gold;
      world.xp += xp;
      world.kills += 1;
      if (target.kind === "boss") world.bossDown = true;
      float(world, target.x, target.y - 90, `+${gold} vàng`, "#f4c542");
      sfx.coin();
      burst(world, target.x, target.y - 20, "#f4c542", 14);
    }
  } else if (target.kind !== "player") {
    target.pose = "hurt";
    target.st = 0;
  }
}

function hitArc(world: World, owner: Ent, reach: number, dmg: number, knock: number, heavy = false) {
  for (const foe of foes(world)) {
    if (owner.hit.includes(foe.id)) continue;
    const dx = foe.x - owner.x;
    if (owner.facing > 0 ? dx < -12 : dx > 12) continue;
    if (Math.abs(dx) < reach) {
      owner.hit.push(foe.id);
      hurt(world, foe, dmg, owner.facing * knock, heavy);
      if (owner.kind === "player") owner.energy = Math.min(100, owner.energy + (heavy ? 18 : 12));
    }
  }
}

function moveInput(world: World) {
  let move = 0;
  if (world.keys.has("KeyA") || world.keys.has("ArrowLeft") || world.hold.left) move -= 1;
  if (world.keys.has("KeyD") || world.keys.has("ArrowRight") || world.hold.right) move += 1;
  return Math.max(-1, Math.min(1, move));
}

function consume(world: World, name: string) {
  const index = world.edges.indexOf(name);
  if (index >= 0) {
    world.edges.splice(index, 1);
    return true;
  }
  return false;
}

function busy(pose: Ent["pose"]) {
  return pose === "attack" || pose === "dodge" || pose === "skill" || pose === "ult" || pose === "charge";
}

export function step(world: World, dt: number) {
  world.t += dt;
  if (world.bannerT > 0) world.bannerT -= dt;
  if (world.hitstop > 0) {
    world.hitstop -= dt;
    world.trauma = Math.max(0, world.trauma - dt * 0.8);
    return;
  }
  const hero = playerOf(world);
  const bull = bullOf(world);
  if (world.over !== "play") {
    driftFx(world, dt);
    return;
  }

  if (consume(world, "ride")) {
    world.mode = world.mode === "ride" ? "follow" : world.mode === "follow" ? "fight" : "ride";
    if (world.mode === "ride") {
      world.rides += 1;
      sfx.dodge();
    }
    world.log.push(world.mode);
  }
  if (consume(world, "potion") && world.potions > 0 && hero.hp < hero.maxHp && hero.alive) {
    world.potions -= 1;
    hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.4));
    float(world, hero.x, hero.y - 80, "Hồi máu", "#8dbe6e");
    sfx.coin();
  }

  const move = moveInput(world);
  hero.iframes = Math.max(0, hero.iframes - dt);
  hero.flash = Math.max(0, hero.flash - dt);
  hero.skillCd = Math.max(0, hero.skillCd - dt);
  tickActor(hero, dt);

  if (hero.alive) {
    const wantAttack = consume(world, "attack");
    const wantDodge = consume(world, "dodge");
    const wantSkill = consume(world, "skill");
    const wantUlt = consume(world, "ult");
    if (wantDodge && hero.cd <= 0 && hero.pose !== "dodge") {
      hero.pose = "dodge";
      hero.st = 0;
      hero.iframes = 0.32;
      hero.cd = 0.75;
      hero.vx = hero.facing * 460;
      sfx.dodge();
    } else if (wantSkill && hero.skillCd <= 0 && !busy(hero.pose)) {
      hero.pose = "skill";
      hero.st = 0;
      hero.hit = [];
      hero.skillCd = 6.5;
      world.skills += 1;
      sfx.skill();
    } else if (wantUlt && hero.energy >= 100 && !busy(hero.pose)) {
      hero.pose = "ult";
      hero.st = 0;
      hero.hit = [];
      hero.energy = 0;
      sfx.ult();
      world.trauma = 0.7;
    } else if (wantAttack && world.mode === "ride") {
      hero.pose = "charge";
      hero.st = 0;
      hero.hit = [];
      sfx.swing();
    } else if (wantAttack && (hero.pose === "idle" || hero.pose === "run" || (hero.pose === "attack" && hero.st > 0.2 && hero.combo < 2))) {
      if (hero.pose === "attack") hero.combo += 1;
      else hero.combo = 0;
      hero.pose = "attack";
      hero.st = 0;
      hero.hit = [];
      sfx.swing();
      const near = nearest(world, hero.x);
      if (near && move === 0) hero.facing = near.x >= hero.x ? 1 : -1;
    }

    if (!busy(hero.pose)) {
      hero.vx = move * (world.mode === "ride" ? 250 : 175);
      hero.pose = move === 0 ? "idle" : "run";
      if (move !== 0) hero.facing = move > 0 ? 1 : -1;
    } else if (hero.pose === "attack" || hero.pose === "skill" || hero.pose === "ult") {
      hero.vx = move * 30;
    }
    if (hero.pose === "charge") hero.vx = hero.facing * 520;

    if (hero.pose === "attack" && hero.st > 0.1 && hero.st < 0.22) {
      const finisher = hero.combo === 2;
      hitArc(world, hero, finisher ? 78 : 62, hero.atk * (finisher ? 1.7 : 1 + hero.combo * 0.15), finisher ? 220 : 90, finisher);
    }
    if (hero.pose === "skill" && hero.st > 0.12 && hero.st < 0.28) {
      for (const foe of foes(world)) {
        if (Math.abs(foe.x - hero.x) < 150 && !hero.hit.includes(foe.id)) {
          hero.hit.push(foe.id);
          hurt(world, foe, hero.atk * 2.1, hero.facing * 160, true);
        }
      }
    }
    if (hero.pose === "ult" && hero.st > 0.16 && hero.st < 0.4) {
      for (const foe of foes(world)) {
        if (Math.abs(foe.x - hero.x) < 190 && !hero.hit.includes(foe.id)) {
          hero.hit.push(foe.id);
          hurt(world, foe, hero.atk * 3.4, hero.facing * 260, true);
        }
      }
    }
    if (hero.pose === "charge" && hero.st < 0.35) {
      hitArc(world, hero, 70, hero.atk * 1.4, 200, true);
    }
    if (hero.pose === "attack" && hero.st > 0.34) hero.pose = "idle";
    if (hero.pose === "dodge" && hero.st > 0.3) hero.pose = "idle";
    if (hero.pose === "skill" && hero.st > 0.45) hero.pose = "idle";
    if (hero.pose === "ult" && hero.st > 0.55) hero.pose = "idle";
    if (hero.pose === "charge" && hero.st > 0.38) hero.pose = "idle";
  }

  hero.x = Math.max(40, Math.min(WORLD_W - 40, hero.x + hero.vx * dt));
  hero.vx *= hero.pose === "dodge" || hero.pose === "charge" ? 1 : 0.001;

  updateBull(world, bull, hero, dt);
  for (const foe of world.ents.filter((item) => item.kind !== "player" && item.kind !== "bull" && item.kind !== "spore")) {
    foe.flash = Math.max(0, foe.flash - dt);
    foe.iframes = Math.max(0, foe.iframes - dt);
    foe.cd = Math.max(0, foe.cd - dt);
    tickActor(foe, dt);
    if (!foe.alive) continue;
    think(world, foe, hero, dt);
    foe.x += foe.vx * dt;
  }

  for (const spore of world.ents.filter((item) => item.kind === "spore" && item.alive)) {
    spore.x += spore.vx * dt;
    if (Math.abs(spore.x - hero.x) < 22 && hero.iframes <= 0 && hero.alive) {
      hurt(world, hero, spore.atk, Math.sign(hero.x - spore.x) * 40 || -80);
      spore.alive = false;
    }
    if (spore.x < 0 || spore.x > WORLD_W) spore.alive = false;
  }

  world.ents = world.ents.filter((item) => item.pose !== "die" || item.st < 0.45);
  if (!world.ents.some((item) => item.kind === "player")) {
    world.over = "lose";
    sfx.lose();
  }

  const aliveFoes = foes(world);
  if (aliveFoes.length === 0 && world.over === "play") {
    world.pending += dt;
    if (world.pending > 1.1) {
      world.pending = 0;
      if (world.wave >= 4 && world.bossDown) {
        world.over = "win";
        sfx.win();
      } else if (world.wave < 4) {
        world.wave += 1;
        spawnWave(world);
      }
    }
  } else world.pending = 0;

  const look = hero.facing * 90;
  const target = Math.max(0, Math.min(WORLD_W - VIEW_W, hero.x - 340 + look));
  world.cam += (target - world.cam) * (1 - Math.exp(-4 * dt));
  world.trauma = Math.max(0, world.trauma - dt * 1.4);
  driftFx(world, dt);

  if (hero.hp <= 0 && world.over === "play") {
    world.over = "lose";
    sfx.lose();
  }
}

function tickActor(actor: Ent, dt: number) {
  actor.st += dt;
  if (actor.cd > 0 && actor.pose !== "dodge") actor.cd = Math.max(0, actor.cd - dt);
}

function gainEnergy(hero: Ent, amount: number) {
  hero.r = Math.min(118, hero.r + amount / 8);
  // r is reused as body radius AND energy would collide. Keep energy on combo field? 
  // I used r as radius. Store energy separately — patching via a side field is messy.
  // Use maxHp companion: I'll store energy in `combo` when not attacking? No.
  // Fix: Ent needs energy. I'll piggyback on a dedicated approach in the next edit.
  void amount;
}

function nearest(world: World, x: number) {
  let best: Ent | null = null;
  let dist = 1e9;
  for (const foe of foes(world)) {
    const d = Math.abs(foe.x - x);
    if (d < dist) {
      dist = d;
      best = foe;
    }
  }
  return best;
}

function updateBull(world: World, bull: Ent, hero: Ent, dt: number) {
  tickActor(bull, dt);
  bull.flash = Math.max(0, bull.flash - dt);
  if (!bull.alive) {
    bull.cd -= dt;
    if (bull.cd <= 0) {
      bull.alive = true;
      bull.hp = bull.maxHp;
      bull.pose = "idle";
    }
    return;
  }
  if (world.mode === "ride") {
    bull.x = hero.x - hero.facing * 6;
    bull.facing = hero.facing;
    bull.pose = Math.abs(hero.vx) > 20 ? "run" : "idle";
    return;
  }
  const focus = world.mode === "fight" ? nearest(world, bull.x) : null;
  const goal = focus ? focus.x - Math.sign(focus.x - bull.x || 1) * 36 : hero.x - hero.facing * 78;
  const dir = Math.sign(goal - bull.x);
  if (Math.abs(goal - bull.x) > 8) {
    bull.vx = dir * (world.mode === "fight" ? 150 : 160);
    bull.facing = dir > 0 ? 1 : dir < 0 ? -1 : bull.facing;
    bull.pose = "run";
  } else {
    bull.vx = 0;
    bull.pose = "idle";
  }
  bull.x += bull.vx * dt;
  if (bull.st > 0.85) {
    const bite = focus && Math.abs(focus.x - bull.x) < 70 ? focus : nearest(world, bull.x);
    if (bite && Math.abs(bite.x - bull.x) < 78) {
      bull.facing = bite.x >= bull.x ? 1 : -1;
      bull.pose = "attack";
      bull.hit = [];
      hurt(world, bite, bull.atk, bull.facing * 40);
      bull.st = 0;
      sfx.hit();
    }
  }
}

function think(world: World, foe: Ent, hero: Ent, dt: number) {
  if (!hero.alive) return;
  const dx = hero.x - foe.x;
  const dir = Math.sign(dx) || foe.facing;
  foe.facing = dir > 0 ? 1 : -1;
  if (foe.pose === "hurt" && foe.st < 0.16) {
    foe.x += foe.vx * dt;
    foe.vx *= 0.9;
    return;
  }
  if (foe.kind === "slime") {
    foe.pose = "run";
    foe.vx = dir * (foe.elite ? 70 : 48);
    if (Math.abs(dx) < foe.r + 20) foe.vx = 0;
  } else if (foe.kind === "wolf") {
    if (foe.pose === "dash") {
      foe.vx = foe.facing * 300;
      if (foe.st > 0.32) {
        foe.pose = "idle";
        foe.cd = 1.3;
      }
    } else if (Math.abs(dx) < 230 && foe.cd <= 0) {
      foe.pose = "dash";
      foe.st = 0;
      foe.vx = dir * 300;
    } else {
      foe.pose = "run";
      foe.vx = dir * 100;
    }
  } else if (foe.kind === "shroom") {
    const away = Math.abs(dx) < 160 ? -dir : dir;
    foe.vx = Math.abs(dx) > 210 ? dir * 60 : Math.abs(dx) < 150 ? away * 50 : 0;
    foe.pose = Math.abs(foe.vx) > 1 ? "run" : "idle";
    if (foe.cd <= 0 && Math.abs(dx) < 420) {
      foe.cd = foe.elite ? 1.3 : 1.8;
      world.ents.push(
        ent({
          id: world.nextId++,
          kind: "spore",
          x: foe.x + foe.facing * 20,
          y: GROUND,
          facing: foe.facing,
          hp: 1,
          maxHp: 1,
          atk: foe.atk,
          r: 8,
          vx: foe.facing * 180,
        }),
      );
    }
  } else if (foe.kind === "boss") {
    if (foe.hp < foe.maxHp * 0.5 && foe.combo === 0) {
      foe.combo = 1;
      spawn(world, "slime", foe.x - 80);
      spawn(world, "slime", foe.x + 90);
      world.banner = "Nấm Chúa nổi giận!";
      world.bannerT = 1.6;
    }
    if (foe.pose === "slam") {
      foe.vx = 0;
      if (foe.st > 0.55 && foe.st < 0.7 && !foe.hit.includes(hero.id)) {
        foe.hit.push(hero.id);
        if (Math.abs(hero.x - (foe.x + foe.facing * 30)) < 78) hurt(world, hero, foe.atk + 6, foe.facing * 180, true);
        burst(world, foe.x + foe.facing * 40, GROUND, "#c4a15a", 10);
      }
      if (foe.st > 0.9) {
        foe.pose = "idle";
        foe.cd = foe.combo ? 1.5 : 2.4;
        foe.hit = [];
      }
    } else if (foe.cd <= 0) {
      foe.pose = "slam";
      foe.st = 0;
      foe.hit = [];
    } else {
      foe.vx = dir * (foe.combo ? 70 : 42);
      foe.pose = "run";
    }
  }
  if (foe.kind !== "shroom" && foe.kind !== "spore" && Math.abs(dx) < foe.r + 16 && foe.cd <= 0 && foe.pose !== "slam") {
    hurt(world, hero, foe.atk, dir * 120);
    foe.cd = 0.85;
  }
}

function driftFx(world: World, dt: number) {
  for (const bit of world.bits) {
    bit.life -= dt;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    bit.vy += 180 * dt;
  }
  world.bits = world.bits.filter((bit) => bit.life > 0);
  for (const text of world.texts) {
    text.life -= dt;
    text.y -= 28 * dt;
  }
  world.texts = world.texts.filter((text) => text.life > 0);
}

export function energyOf(hero: Ent) {
  return Math.max(0, Math.min(100, hero.energy));
}

export function shakeOffset(world: World) {
  if (!world.shake) return { x: 0, y: 0 };
  const mag = world.trauma * world.trauma * 10;
  return { x: Math.sin(world.t * 47) * mag, y: Math.cos(world.t * 38) * mag * 0.6 };
}
