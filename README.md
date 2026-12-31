# UIA Auto Survey

Tiện ích điền khảo sát giảng dạy trên [Cổng thông tin UIT](https://portal.uit.edu.vn/sinh-vien/khao-sat-giang-day). Mã nguồn nằm trong thư mục [extension](extension). Có thể tải [bản ZIP](UIT-Survey.zip) và giải nén để cài trực tiếp.

## Cài đặt

- **Zen và Firefox** — Mở `about:debugging#/runtime/this-firefox`, chọn **Load Temporary Add-on** rồi chọn `manifest.json` trong thư mục tiện ích. Cần nạp lại khi khởi động lại trình duyệt.
- **Chrome và Edge** — Mở `chrome://extensions` hoặc `edge://extensions`, bật **Developer mode**, chọn **Load unpacked** rồi chọn thư mục chứa `manifest.json`.

Đăng nhập UIT, tải lại trang khảo sát và mở **UIT · Điền nhanh** ở góc dưới bên phải.

## Cách dùng

**Điền câu còn trống** trên từng phiếu dùng các mức bạn chọn trong menu. Bạn tự kiểm tra, viết góp ý và nộp.

**Bắt đầu tự nộp** sẽ gửi phiếu thật cho tất cả môn giảng dạy còn lại sau khi bạn xác nhận. Chế độ này dùng mẫu cố định cho mọi giảng viên, độc lập với các menu điền nhanh. Chỉ dùng khi mẫu phản ánh đúng trải nghiệm của bạn.

| Mục | Giá trị tự nộp |
| --- | --- |
| Tỷ lệ lên lớp | Trên 80% |
| Mức đạt chuẩn đầu ra | Trên 90% |
| Tiêu chí giảng dạy | Rất tốt/Rất hài lòng |
| Hài lòng nhất | Giảng viên giảng dạy dễ hiểu. |
| Chưa hài lòng | Không có. |
| Đề xuất | Không có đề xuất thêm. |

Giữ tab mở trong khi chạy. **Dừng tự nộp** dừng các bước tiếp theo. Phiếu đã gửi vẫn được lưu trên UIT. Nếu tiện ích dừng do câu trả lời khác mẫu hoặc chưa xác minh được kết quả, kiểm tra danh sách đã nộp trước khi tiếp tục.

## Phát triển

Dùng Node.js 24 trở lên, npm và lệnh zip. Không cần cài Node.js nếu chỉ sử dụng tiện ích.

```sh
npm ci
npm test
npm run package
```

Các bài kiểm thử dùng jsdom để mô phỏng phiếu, bao gồm tình huống mất lựa chọn, nhiều giảng viên và chuyển môn. Không gửi dữ liệu đến UIT. Sau khi sửa mã, nạp lại tiện ích và tải lại tab khảo sát.

Giấy phép [Apache 2.0](LICENSE).
