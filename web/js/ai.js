/** AI chỉ nhìn trạng thái đã hiện trên sân, rồi chờ đúng số khung phản ứng. */
const REACT = { easy: 22, medium: 8, hard: 5 };

function emptyHeld() {
  return { left: false, right: false, up: false, down: false, light: false, heavy: false, dodge: false, block: false, special: false, super: false };
}

export function createAi(level) {
  let lock = 0;
  let noticed = -1;
  let attackSeen = 0;
  return {
    level,
    decide(self, opp, tick) {
      const held = emptyHeld();
      const edge = emptyHeld();
      lock = Math.max(0, lock - 1);
      const react = REACT[level] || 16;
      const dist = opp.x - self.x;
      const ad = Math.abs(dist);
      const towardLeft = dist < 0;
      const attacking = opp.state === "attack" && opp.frame >= 1;
      if (attacking && opp.attackId !== attackSeen) {
        attackSeen = opp.attackId;
        noticed = tick;
      }
      if (!attacking) noticed = -1;
      const seenFor = noticed < 0 ? 0 : tick - noticed;
      const ready = attacking && seenFor >= react;

      const tap = (name, pause) => {
        if (lock > 0) return false;
        edge[name] = true;
        lock = pause;
        return true;
      };
      const walk = () => {
        if (towardLeft) held.left = true;
        else held.right = true;
      };

      if (self.state === "hitstun" || self.state === "ko" || self.state === "attack") return { held, edge };

      if (ready && ad < 150) {
        const low = opp.move === "clight" || opp.move === "cheavy";
        const high = opp.move === "jlight" || opp.move === "jheavy";
        if (level === "hard" && (opp.move === "heavy" || opp.move === "cheavy") && seenFor < react + 4) {
          tap("dodge", 16);
          return { held, edge };
        }
        if (level === "easy") {
          if (Math.random() < 0.2) held.block = true;
        } else {
          held.block = true;
          if (low && level === "hard") held.down = true;
          if (high) held.down = false;
        }
        return { held, edge };
      }

      if (opp.state === "attack" && opp.move) {
        const mvStart = opp.frame;
        const recovering = mvStart > 18 && ad < 100 && level !== "easy";
        if (recovering && tap(level === "hard" ? "heavy" : "light", 14)) return { held, edge };
      }

      if (opp.state === "hitstun" && ad < 110 && level !== "easy") {
        tap(level === "hard" && self.combo >= 1 ? "heavy" : "light", 8);
        return { held, edge };
      }

      if (!opp.onGround && ad < 120 && level === "hard") {
        held.block = true;
        return { held, edge };
      }

      if (ad > 130) {
        walk();
        return { held, edge };
      }
      if (ad > 78) {
        if (level !== "easy" && Math.random() < 0.04) tap("special", 24);
        else walk();
        return { held, edge };
      }

      if (level === "hard" && self.super >= 100 && opp.hp < opp.def.hp * 0.55 && tap("super", 30)) return { held, edge };
      if (level !== "easy" && Math.random() < (level === "hard" ? 0.08 : 0.04)) {
        tap("special", 28);
        return { held, edge };
      }
      if (level === "easy") {
        if (Math.random() < 0.45) tap("light", 22);
        else walk();
        return { held, edge };
      }
      tap(Math.random() < 0.35 ? "heavy" : "light", level === "hard" ? 10 : 16);
      return { held, edge };
    },
  };
}

export function dummyInput(mode, tick) {
  const held = emptyHeld();
  const edge = emptyHeld();
  if (mode === "block") held.block = true;
  if (mode === "attack" && tick % 70 === 0) edge.light = true;
  return { held, edge };
}
