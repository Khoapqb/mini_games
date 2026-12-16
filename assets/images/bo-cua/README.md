# Hướng Dẫn Tùy Chỉnh Ảnh 6 Con Vật - Bò Cua Tôm Cá

Mặc định, game **Bò Cua Tôm Cá** sử dụng bộ 6 linh vật **SVG hoạt hình đa lớp** vẽ sẵn (tách từng bộ phận đầu, mắt lồi, tai, càng, cánh, đuôi để chạy hoạt ảnh 3 nhịp mượt mà).

Nếu bạn muốn thay bằng ảnh `.png` cá nhân của riêng mình cho từng con vật, hãy thêm các file cùng tên vào thư mục này và bật chế độ dùng ảnh tùy chỉnh trong `games/bo-cua-tom-ca/animals.js` (`USE_CUSTOM_PNG = true`):

- `bo.png` - Con Bò
- `cua.png` - Con Cua
- `tom.png` - Con Tôm
- `ca.png` - Con Cá
- `ga.png` - Con Gà
- `nai.png` - Con Nai

## Lưu Ý

- Nên dùng ảnh nền trong suốt (`.png`) kích thước vuông `360x360px` để hiển thị đẹp trực tiếp trên lòng đĩa sứ.
- Nếu thiếu file hoặc ảnh bị lỗi tải, game sẽ tự động quay về hiển thị linh vật SVG hoạt hình đa lớp nên không bao giờ làm vỡ giao diện.
