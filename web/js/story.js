/** Hành trình ba miền đầu. Mỗi bước là một việc người chơi làm, không phải một trang truyện. */
export const QUEST = [
  { kind: "talk", title: "Đêm Đại Hội Sừng Vàng", place: "Làng Rừng Xanh", lines: [
    ["Mầm", "Tớ nghe thấy tiếng gì đó dưới chân!"],
    ["Bắp", "Nếu là quái vật thì cậu cứ đứng sau tớ."],
    ["Mầm", "Nếu là đồ ăn thì sao?"],
    ["Bắp", "Thì cậu vẫn đứng sau tớ. Cổng làng đang rung."],
    ["Lão Sấm", "Có trẻ trong kho. Đừng bỏ chạy."],
  ]},
  { kind: "fight", title: "Cổng làng", foe: "vine", level: "easy", arena: "forest", seconds: 75, hint: "Đánh, né, đỡ. Hạ dây độc để mở cổng." },
  { kind: "talk", title: "Khăn choàng sáng", place: "Làng Rừng Xanh", lines: [
    ["Lão Sấm", "Chiếc khăn ấy là dấu ấn đã ngủ hàng trăm năm."],
    ["Bắp", "Con chỉ quay lại vì nghe tiếng trẻ con."],
    ["Lão Sấm", "Vì thế Tâm Mạch mới chọn con. Đi đến Cây Tổ."],
  ]},
  { kind: "talk", title: "Chương 1 · Tiếng gọi từ Cây Tổ", place: "Rừng Xanh", lines: [
    ["Mầm", "Mộc Giáp đứng trước rễ, mắt tím. Cây đang kêu."],
    ["Bắp", "Đánh cho anh ấy tỉnh. Không kết liễu."],
  ]},
  { kind: "fight", title: "Mộc Giáp bị khống chế", foe: "moc", level: "medium", arena: "forest", seconds: 75, hint: "Anh ta đỡ khỏe. Chờ lúc đòn vừa xong rồi hãy đánh." },
  { kind: "talk", title: "Một nhịp đã lạc", place: "Rễ Cây Tổ", lines: [
    ["Mộc Giáp", "Người giáp đen lấy Ấn Mộc. Con rắn dưới rễ không còn là thú của rừng."],
    ["Mầm", "Bảy nhịp đập… một nhịp đã lạc đường."],
  ]},
  { kind: "fight", title: "Mãng Xà Rễ", foe: "mangxa", level: "medium", arena: "forest", seconds: 90, boss: true, hint: "Vệt rễ sáng trước khi siết. Bước ra rồi hãy đánh." },
  { kind: "gift", title: "Ấn Mộc", who: "moc", seal: "Ấn Mộc", text: "Cây Tổ nảy một nhánh non. Mộc Giáp về trại. Nhà Hội Ngộ mở." },
  { kind: "talk", title: "Chương 2 · Tiếng búa dưới lòng đất", place: "Thạch Tâm", lines: [
    ["Thạch Ngưu", "Mỏ không phải chỗ cho khách. Các người sẽ làm sập thành phố."],
    ["Bắp", "Đấu một trận. Nếu tớ đứng được, dẫn bọn tớ xuống mạch sâu."],
  ]},
  { kind: "fight", title: "Cửa mỏ", foe: "thach", level: "medium", arena: "cave", seconds: 75, hint: "Thạch Ngưu chậm, giáp dày. Đòn thấp và chiêu mới làm anh ta nhích." },
  { kind: "talk", title: "Phù điêu sáu người", place: "Mỏ sâu", lines: [
    ["Thạch Ngưu", "Dưới ấy có cửa khắc sáu Hộ Tâm. Một dòng bị đục mất."],
    ["Mầm", "Thạch Giáp Tê hút mạch đá. Nó dậm đất trước khi sóng chạy."],
  ]},
  { kind: "fight", title: "Thạch Giáp Tê", foe: "thachgiap", level: "hard", arena: "cave", seconds: 90, boss: true, hint: "Nhảy khi đất rung. Né được sóng thì giáp nứt, đánh ngay lúc đó." },
  { kind: "gift", title: "Ấn Thạch", who: "thach", seal: "Ấn Thạch", text: "Lò Rèn đỏ lửa trở lại. Thạch Ngưu đi cùng." },
  { kind: "talk", title: "Chương 3 · Lời thề giữa biển lửa", place: "Đồng Nắng", lines: [
    ["Hỏa Sừng", "Danh dự là không lùi. Ai không đấu thì rời ốc đảo."],
    ["Bắp", "Dân không phải đối thủ. Tớ không đuổi họ."],
  ]},
  { kind: "fight", title: "Ốc đảo", foe: "hoa", level: "hard", arena: "sun", seconds: 75, hint: "Hỏa Sừng lao nhanh. Đỡ đòn giữa, đừng đuổi theo cú húc." },
  { kind: "talk", title: "Quay lại", place: "Lò lửa cổ", lines: [
    ["Mầm", "Bọ cạp chúa đốt ốc đảo! Hỏa Sừng kẹt trong lửa."],
    ["Bắp", "Ấn để sau. Người đang cháy thì phải quay lại."],
    ["Hỏa Sừng", "Ngươi có cơ hội lấy ấn… mà ngươi quay lại."],
  ]},
  { kind: "fight", title: "Hỏa Vương Bọ Cạp", foe: "scorp", level: "hard", arena: "sun", seconds: 90, boss: true, hint: "Đuôi để vệt lửa. Đứng trên lửa là mất máu. Đánh ở đất còn lành." },
  { kind: "gift", title: "Ấn Hỏa", who: "hoa", seal: "Ấn Hỏa", text: "Ba ấn đã về. Đồng Nắng có nước. Hỏa Sừng mở đấu trường danh dự." },
  { kind: "talk", title: "Ba nhịp đã về", place: "Trại Ngưu Binh", lines: [
    ["Lão Sấm", "Rừng, đá và lửa đã thở lại. Phía đầm vẫn còn sương."],
    ["Bắp", "Tớ không cần ngai. Cứ mở cổng trại cho người cần chỗ đứng."],
    ["Mầm", "Hôm nay trại được ăn mừng. Mai mình đi tiếp."],
  ]},
];

export function mamLine(at) {
  if (at <= 2) return "Mầm đang kéo tay áo Bắp. Cổng làng chưa yên.";
  if (at <= 7) return "Mầm nghe Cây Tổ thì thầm. Rừng Xanh còn một nhịp lạc.";
  if (at <= 12) return "Mầm thấy búa dưới đất. Thạch Tâm không cho khách đi xuống.";
  if (at <= 17) return "Mầm ngửi thấy khói. Đồng Nắng đang hết nước.";
  return "Mầm tuyên bố quầy đồ ăn là công trình quan trọng nhất trại.";
}
