export type Kind = "player" | "bull" | "slime" | "wolf" | "shroom" | "boss" | "spore";
export type Mode = "follow" | "fight" | "ride";
export type Pose = "idle" | "run" | "attack" | "dodge" | "skill" | "ult" | "hurt" | "die" | "dash" | "slam" | "charge";

export interface Ent {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  atk: number;
  r: number;
  pose: Pose;
  st: number;
  iframes: number;
  flash: number;
  cd: number;
  skillCd: number;
  energy: number;
  combo: number;
  hit: number[];
  elite: boolean;
  alive: boolean;
}

export interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

export interface Hold {
  left: boolean;
  right: boolean;
  attack: boolean;
  dodge: boolean;
  skill: boolean;
  ult: boolean;
  ride: boolean;
  potion: boolean;
}

export interface World {
  t: number;
  cam: number;
  trauma: number;
  hitstop: number;
  ents: Ent[];
  bits: Bit[];
  texts: Floater[];
  nextId: number;
  mode: Mode;
  wave: number;
  banner: string;
  bannerT: number;
  pending: number;
  gold: number;
  xp: number;
  kills: number;
  skills: number;
  rides: number;
  bossDown: boolean;
  over: "play" | "win" | "lose";
  shake: boolean;
  keys: Set<string>;
  hold: Hold;
  edges: string[];
  atk: number;
  petAtk: number;
  petRank: number;
  potions: number;
  log: string[];
}

export interface Save {
  petName: string;
  level: number;
  xp: number;
  gold: number;
  weapon: number;
  petRank: number;
  potions: number;
  totalKills: number;
  bosses: number;
  tutorial: boolean;
  mute: boolean;
  shake: boolean;
  day: string;
  q: { kills: number; skills: number; rides: number; boss: number; gold: number; claimed: string[] };
  achievements: string[];
}
