# Bò Chiến Sĩ

Đấu trường 2D chơi ngang, offline. Tám võ sĩ, mỗi người một nhịp đòn. Có đấu AI, arcade, sinh tồn, boss, luyện combo và hai người một máy.

Mã nguồn nằm trong `web/`. Nhạc nền được dựng khi đóng APK.

## Cài trên Android

1. Mở mục **Releases** và tải `BoChienSi.apk`.
2. Cho phép cài từ nguồn này.
3. Xoay ngang máy. Android 7.0 trở lên.

Cài đè bản cũ thì thành tích vẫn giữ.

## Điều khiển

Trái phải, nhảy, ngồi. Đánh, Mạnh, Né, Đỡ, Chiêu, Nộ.

Đánh có thể nối thêm một Đánh rồi sang Mạnh. Mạnh nối chiêu riêng của võ sĩ. Chiêu nối Nộ khi thanh đầy. Ngồi mới đỡ đòn thấp. Đứng mới đỡ đòn nhảy.

Người 1: A D, W nhảy, S ngồi, J đánh, K mạnh, L né, giữ Shift để đỡ, U chiêu, I nộ.
Người 2: phím mũi tên, phím 1 đến 5, phím 0 để đỡ.

## Dựng lại APK

```bash
npm ci
npm run apk
```
