export const ORDER = ["bull", "moc", "thach", "hoa", "redbull", "slime", "wolf", "tiger", "rooster", "turtle", "boss"];

const base = (extra) => ({
  weight: 1, armor: 0, reach: 1, startup: 0, dash: 7, jump: 12.2, power: 1, speed: 3.4, hp: 1000, story: false, hazard: "",
  ...extra,
});

export const ROSTER = {
  bull: base({ id: "bull", name: "Bắp", kind: "bull", coat: "#c4844a", blurb: "Giữ nhịp, húc thẳng", special: "Húc Khai Đường", superName: "Tâm Ngưu", bio: "Bò trẻ của Rừng Xanh. Cậu được chọn vì đã quay lại mở cổng làng." }),
  moc: base({ id: "moc", name: "Mộc Giáp", kind: "bull", coat: "#6e8f45", blurb: "Canh Cây Tổ", story: true, hp: 1180, speed: 3, power: 1.05, armor: 0.12, startup: 1, special: "Rễ trói", superName: "Cây Tổ", bio: "Người giữ Cây Tổ. Tỉnh lại sau khi sương tím rút." }),
  thach: base({ id: "thach", name: "Thạch Ngưu", kind: "turtle", coat: "#8d8478", blurb: "Bức tường biết nghĩ", story: true, hp: 1400, speed: 2.3, power: 1.1, weight: 1.6, armor: 0.18, startup: 2, dash: 3, special: "Tường đá", superName: "Nền vững", bio: "Vệ binh Thạch Tâm. Ít nói, nhưng giữ đúng lời hứa." }),
  hoa: base({ id: "hoa", name: "Hỏa Sừng", kind: "tiger", coat: "#d4532b", blurb: "Lửa không chịu tắt", story: true, hp: 1020, speed: 4.1, power: 1.12, dash: 12, startup: -1, special: "Húc lửa", superName: "Danh dự", bio: "Đấu sĩ Đồng Nắng. Từng bị chê vì quay lại cứu đối thủ." }),
  redbull: base({ id: "redbull", name: "Bò Đỏ", kind: "bull", coat: "#c4452d", blurb: "Khách trại, đòn nặng", hp: 1260, speed: 2.55, power: 1.28, weight: 1.5, armor: 0.14, startup: 2, dash: 4, jump: 10.5, special: "Húc nặng", superName: "Địa chấn" }),
  slime: base({ id: "slime", name: "Slime", kind: "slime", coat: "#7ed957", blurb: "Khách trại, rất nhanh", hp: 860, speed: 4.3, power: 0.84, weight: 0.72, reach: 0.82, startup: -1, dash: 11, jump: 13, special: "Bật", superName: "Vỡ nát" }),
  wolf: base({ id: "wolf", name: "Sói Xám", kind: "wolf", coat: "#8d6b4a", blurb: "Khách trại, lao tới", hp: 940, speed: 4.45, power: 0.96, weight: 0.88, startup: -1, dash: 13, special: "Cắn xé", superName: "Săn mồi" }),
  tiger: base({ id: "tiger", name: "Hổ Vằn", kind: "tiger", coat: "#e07a2f", blurb: "Khách trại, vuốt dài", hp: 990, speed: 3.85, power: 1.06, reach: 1.1, dash: 9, special: "Vuốt", superName: "Xé gió" }),
  rooster: base({ id: "rooster", name: "Gà Trống", kind: "rooster", coat: "#e2533a", blurb: "Khách trại, đá trên không", hp: 900, speed: 3.6, power: 0.94, weight: 0.78, reach: 0.96, dash: 6, jump: 15.2, special: "Đá mỏ", superName: "Gáy vang" }),
  turtle: base({ id: "turtle", name: "Rùa Đá", kind: "turtle", coat: "#3e8f62", blurb: "Khách trại, giáp dày", hp: 1420, speed: 2.25, power: 1.12, weight: 1.75, armor: 0.2, reach: 0.9, startup: 3, dash: 3, jump: 9.2, special: "Mai đâm", superName: "Núi đá" }),
  boss: base({ id: "boss", name: "Nấm Chúa", kind: "shroom", coat: "#d25b4a", blurb: "Khách trại, tầm dài", hp: 1360, speed: 2.45, power: 1.18, weight: 1.45, armor: 0.08, reach: 1.28, startup: 2, dash: 5, jump: 10, special: "Bào tử", superName: "Nổ mũ" }),
  vine: base({ id: "vine", name: "Dây Độc", kind: "slime", coat: "#5c8a32", blurb: "Quái cổng làng", hp: 700, speed: 2.4, power: 0.75, reach: 0.9, special: "Siết", superName: "Quấn" }),
  mangxa: base({ id: "mangxa", name: "Mãng Xà Rễ", kind: "snake", coat: "#3f6b32", blurb: "Boss Rừng Xanh", hazard: "roots", hp: 1500, speed: 2.5, power: 1.05, reach: 1.2, weight: 1.3, armor: 0.06, special: "Rễ siết", superName: "Mê cung" }),
  thachgiap: base({ id: "thachgiap", name: "Thạch Giáp Tê", kind: "turtle", coat: "#6e6458", blurb: "Boss Thạch Tâm", hazard: "quake", hp: 1700, speed: 2.1, power: 1.15, weight: 1.8, armor: 0.62, startup: 2, dash: 3, reach: 1.05, special: "Địa chấn", superName: "Tường đá" }),
  scorp: base({ id: "scorp", name: "Hỏa Vương Bọ Cạp", kind: "scorp", coat: "#c4511a", blurb: "Boss Đồng Nắng", hazard: "fire", hp: 1550, speed: 3.3, power: 1.12, dash: 10, reach: 1.15, special: "Đuôi lửa", superName: "Nung chảy" }),
};
