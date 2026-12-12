import type { Save } from "./types";

const KEY = "bull-warrior-v1";

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function blank(): Save {
  return {
    petName: "Bò Nâu",
    level: 1,
    xp: 0,
    gold: 0,
    weapon: 0,
    petRank: 0,
    potions: 1,
    totalKills: 0,
    bosses: 0,
    tutorial: false,
    mute: false,
    shake: true,
    day: today(),
    q: { kills: 0, skills: 0, rides: 0, boss: 0, gold: 0, claimed: [] },
    achievements: [],
  };
}

export function xpNeed(level: number) {
  return 36 + level * 22;
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = { ...blank(), ...JSON.parse(raw) } as Save;
    parsed.q = { ...blank().q, ...parsed.q };
    if (parsed.day !== today()) {
      parsed.day = today();
      parsed.q = { kills: 0, skills: 0, rides: 0, boss: 0, gold: 0, claimed: [] };
    }
    return parsed;
  } catch {
    return blank();
  }
}

export function writeSave(save: Save) {
  localStorage.setItem(KEY, JSON.stringify(save));
}

export function playerMaxHp(save: Save) {
  return 100 + (save.level - 1) * 10;
}

export function playerAtk(save: Save) {
  return 12 + (save.level - 1) * 2 + save.weapon * 3;
}

export function petDamage(save: Save) {
  return 6 + save.petRank * 3 + Math.floor((save.level - 1) / 2);
}
