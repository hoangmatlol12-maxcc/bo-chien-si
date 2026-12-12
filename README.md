# Bò Chiến Sĩ

Đấu trường 2D chơi ngang, hoàn toàn offline. Đấu với AI, arcade, sinh tồn, boss, luyện combo, hoặc hai người trên cùng một máy.

Mã nguồn game nằm trong thư mục `web/`.

## Cài trên Android

1. Mở mục **Releases**.
2. Tải `BoChienSi.apk`.
3. Cho phép cài từ nguồn này, rồi mở file.
4. Xoay ngang máy. Android 7.0 trở lên.

Cài đè bản cũ. Thành tích (thắng, chuỗi sinh tồn, combo) vẫn giữ trong máy.

## Điều khiển

Bên trái: tiến, lùi, nhảy, ngồi. Bên phải: Đánh, Mạnh, Né, Đỡ, Chiêu, Nộ.

Người 1 trên bàn phím: A D, W nhảy, S ngồi, J đánh, K mạnh, L né, giữ Shift để đỡ, U chiêu, I nộ.
Người 2: phím mũi tên, phím 1 đến 5 và phím 0 để đỡ.

Đòn thường nối sang đòn mạnh, đòn mạnh nối sang Chiêu, Chiêu nối sang Nộ khi thanh năng lượng đầy. Ngồi mới đỡ được đòn thấp. Đứng mới đỡ được đòn nhảy. Vừa đỡ xong bấm Đánh để phản đòn.

## Dựng lại APK

```bash
npm ci
npm run apk
```
