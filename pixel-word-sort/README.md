# Pixel Word Sort 🐱

Game web kiểu pixel học tiếng Anh, gồm 2 chế độ:

- **Word Sort (Ảnh & Từ):** kéo thẻ từ vựng có icon vào đúng chủ đề. Có 6 trình độ A1 → C2, mỗi trình độ 10 level.
- **Tense Quest (Điền thì):** đọc đoạn văn có 3–4 chỗ trống, chọn câu đúng thì cho từng chỗ. Có 5 cấp Newbie → Fresher → Junior → Middle → Senior, mỗi cấp 5 bài.
- **Word Connect:** vuốt nối các chữ cái trên vòng tròn thành từ để điền vào ô chữ; mỗi từ có icon và nghĩa tiếng Việt gợi ý.
- **Letter Crush:** kéo đổi chỗ 2 ô chữ cạnh nhau để ghép thành từ cần tìm, theo hàng ngang hoặc cột dọc (kiểu match-3).
- **Boss Battle:** đánh quái theo lượt; trả lời nhanh và đúng thì mèo tấn công, trả lời nhanh còn ra đòn chí mạng.

Ba chế độ puzzle mỗi chế độ có 6 trình độ A1–C2 × 10 level, lấy từ vựng từ `data.js`. Ngoài ra game có: xu và cửa hàng (mũ cho mèo, mặt sau thẻ, màu nền), 19 thành tựu, Sổ từ kèm chế độ ôn nhanh 60 giây, mèo phản ứng theo cách chơi, thanh combo bốc lửa, hit-stop và cảnh lên trình độ.

## Chạy game

- **Cách nhanh:** mở file `index.html` bằng Chrome, Edge hoặc Firefox.
- **Trong VS Code:** cài extension **Live Server**, chuột phải vào `index.html` rồi chọn *Open with Live Server*. Trang sẽ tự tải lại mỗi khi bạn lưu file.

Game không cần server, không cần cài gì, không cần đăng nhập. Font pixel tải từ Google Fonts. Nếu không có mạng, game vẫn chạy, chỉ hiển thị font dự phòng.

## Cấu trúc thư mục

| File | Nội dung | Sửa khi muốn… |
| --- | --- | --- |
| `index.html` | Khung trang, nạp CSS/JS | đổi tiêu đề, font |
| `css/style.css` | Toàn bộ giao diện pixel và animation | đổi màu (biến ở `:root`), kích thước, hiệu ứng |
| `js/data.js` | **Từ vựng Word Sort (188 chủ đề, ~1.180 từ) và cấu hình 60 level** | thêm từ hoặc chủ đề, chỉnh độ khó |
| `js/tense-data.js` | **25 đoạn văn Tense Quest** (đáp án, tên thì, giải thích) | thêm bài, sửa đáp án |
| `js/tense.js` | Màn chọn chế độ, chọn cấp, chơi Tense Quest, tổng kết | đổi luật tính điểm, giao diện Tense Quest |
| `js/meta.js` | Xu, thành tựu (`ACH`), Sổ từ, cửa hàng (`HATS`, `BACKS`, `THEMES`), mèo phản ứng (`Buddy`), combo lửa, hit-stop, cảnh lên trình độ | thêm mũ, thành tựu, đổi giá |
| `js/puzzles.js` | Màn chọn chế độ, Word Connect, Letter Crush, Boss Battle, ôn nhanh | chỉnh độ khó, quái vật (`MONSTERS`) |
| `js/main.js` | Khởi động game | — |
| `js/engine.js` | Luật bàn chơi, sinh level ngẫu nhiên, bộ giải đảm bảo level luôn giải được | đổi luật (số ô chờ, cách lật thẻ) |
| `js/audio.js` | Nhạc 8-bit và hiệu ứng âm thanh (Web Audio), giọng đọc từ | đổi giai điệu (`SONGS`), âm thanh |
| `js/fx.js` | VFX: hạt pixel, sóng, pháo giấy, mưa buồn, chữ bay | thêm hoặc chỉnh hiệu ứng |
| `js/app.js` | Các màn hình, kéo thả, điểm/sao, lưu tiến trình, bảng xếp hạng | đổi UI, luật tính điểm, mở khóa |

## Thêm từ hoặc chủ đề (js/data.js)

```js
pets: ['Pets', 'Thú cưng', 'cat=🐱=con mèo; dog=🐶=con chó; ...'],
```

Mỗi từ được viết theo dạng `từ=emoji=nghĩa`, các từ ngăn cách bằng dấu `;`. Mỗi chủ đề nên có nhiều từ hơn số thẻ cần trong level, để mỗi lần chơi lại game xáo ra từ khác.

Mỗi level trong `LEVEL_SPEC` có dạng:

```js
[['food', 'drinks', 'kitchen'], 4, 2, 0, 100]
//  chủ đề                      thẻ/chủ đề, thẻ úp, cột chồng bài, giây
```

## Thêm bài Tense Quest (js/tense-data.js)

```js
{
  title: 'My Morning', vi: 'Buổi sáng của tôi',
  text: 'Every morning, {0} at six. Right now, {1} breakfast.',
  blanks: [
    B(['I wake up', 'I am waking up', 'I woke up'], 'Present simple', 'Thói quen – "every morning".'),
    B(['I am eating', 'I eat', 'I ate'], 'Present continuous', 'Đang xảy ra – "right now".'),
  ],
},
```

Đáp án đúng luôn đặt ở vị trí đầu tiên; game tự xáo thứ tự khi hiển thị. `{0}`, `{1}`… là vị trí các chỗ trống.

**Tính điểm Tense Quest:** đúng +100; mỗi lần đúng liên tiếp +20; trả lời trong 10 giây được thêm tối đa +50. Tổng điểm nhân hệ số theo cấp (×1 đến ×2,5). Đúng 100% = 3⭐, ≥ 75% = 2⭐, ≥ 50% = 1⭐ và mở bài tiếp theo.

## Lưu trữ

- **Tiến trình** (sao, kỷ lục từng level) lưu trong `sessionStorage`. Tải lại trang (F5) vẫn còn, **đóng tab thì mất**.
- **Bảng xếp hạng và danh sách người chơi** lưu trong `localStorage` của trình duyệt, nên nhiều người chơi lần lượt trên cùng một máy vẫn so được với nhau. Có nút xóa ngay trên màn bảng xếp hạng.
- Muốn có bảng xếp hạng chung qua mạng thì cần thêm backend (ví dụ Supabase hoặc Firebase). Chỉ cần thay 3 hàm `lbAll`, `lbAdd`, `lbLevel` trong `app.js`.

## Luật chính

- Kéo thẻ vào đúng thẻ chủ đề màu vàng. Kéo sai bị trừ 3 giây; ở B1–B2, sai 5 lần (hết 5 tim) là thua.
- 3 ô chờ dùng để cất tạm thẻ. Hết nước đi khi ô chờ đã đầy là thua.
- Thẻ úp lật lên khi ô bên cạnh trống. Chồng bài rơi xuống khi ô trên cùng của cột trống.
- Sao: ⭐ khi thắng. ⭐⭐ khi sai không quá 2 lần và còn ít nhất 25% thời gian. ⭐⭐⭐ khi không sai, còn ít nhất 40% thời gian và không dùng +30s.
- Level 10 mở khi có ít nhất 18⭐ từ Level 1–9. Đạt chuẩn trình độ khi qua Level 10 và có ít nhất 24/30⭐.

## Debug

Trong DevTools Console:

- `go('game','B1-3')` mở thẳng một level Word Sort.
- `go('tense','T-senior-2')` mở thẳng một bài Tense Quest.
- `go('connect',{tier:'B1',n:3})`, `go('crush',{tier:'A2',n:5})` hoặc `go('boss',{tier:'C1',n:10})` mở thẳng một màn puzzle.
- `Meta.m.coins = 1000` để thử cửa hàng.
- `window.__game.left = 3000` còn 3 giây, để thử màn thua.
- `go('leaderboard')` mở bảng xếp hạng.
