/** Dữ liệu đòn, tính theo khung hình 60fps. */
export const MOVE_NAME = {
  light: "Đánh",
  heavy: "Mạnh",
  clight: "Đánh thấp",
  cheavy: "Quét",
  jlight: "Nhảy đánh",
  jheavy: "Đạp",
  special: "Húc",
  super: "Nộ",
};

export const MOVES = {
  light: { startup: 5, active: 3, recovery: 9, dmg: 70, kb: 4, hitstun: 18, blockstun: 9, reach: 58, high: 78, low: 46, height: "mid" },
  heavy: { startup: 9, active: 4, recovery: 16, dmg: 130, kb: 14, hitstun: 22, blockstun: 14, reach: 78, high: 86, low: 40, height: "mid" },
  clight: { startup: 6, active: 3, recovery: 10, dmg: 60, kb: 3, hitstun: 17, blockstun: 9, reach: 54, high: 42, low: 8, height: "low" },
  cheavy: { startup: 11, active: 4, recovery: 18, dmg: 140, kb: 20, hitstun: 22, blockstun: 15, reach: 82, high: 36, low: 4, height: "low" },
  jlight: { startup: 6, active: 5, recovery: 8, dmg: 80, kb: 10, hitstun: 14, blockstun: 10, reach: 52, high: 70, low: 36, height: "high" },
  jheavy: { startup: 9, active: 4, recovery: 12, dmg: 150, kb: 16, hitstun: 18, blockstun: 12, reach: 66, high: 78, low: 28, height: "high" },
  special: { startup: 13, active: 5, recovery: 20, dmg: 190, kb: 30, hitstun: 22, blockstun: 16, reach: 118, high: 80, low: 28, height: "mid" },
  super: { startup: 9, active: 8, recovery: 22, dmg: 340, kb: 42, hitstun: 28, blockstun: 18, reach: 168, high: 96, low: 16, height: "mid", super: true },
};

/** Đòn được phép hủy vào sau khi đã trúng. */
export const CANCEL = {
  light: ["light", "heavy"],
  clight: ["clight", "cheavy"],
  heavy: ["special", "super"],
  cheavy: ["special", "super"],
  special: ["super"],
  jlight: [],
  jheavy: [],
  super: [],
};
