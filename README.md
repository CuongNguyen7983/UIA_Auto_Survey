# UIA Auto Survey

Tiện ích trình duyệt giúp sinh viên UIT điền khảo sát giảng dạy theo từng môn hoặc xử lý lần lượt các phiếu còn lại. Hỗ trợ phiếu có nhiều giảng viên và tự kiểm tra lại các câu bị bỏ trống khi trang cập nhật.

**[Tải UIT-Survey.zip · v1.1.3](https://github.com/CuongNguyen7983/UIA_Auto_Survey/releases/download/v1.1.3/UIT-Survey.zip)** · [Ghi chú phát hành](https://github.com/CuongNguyen7983/UIA_Auto_Survey/releases/tag/v1.1.3) · [Mở danh sách khảo sát UIT](https://portal.uit.edu.vn/sinh-vien/khao-sat-giang-day)

## Cài đặt

Tải và giải nén **UIT-Survey.zip**. Thư mục sau khi giải nén chứa `manifest.json`, `survey.js` và `background.js`. Nếu tải từ mục **Assets**, chọn đúng tệp trên để có bản cài sẵn.

### Zen và Firefox

1. Dán `about:debugging#/runtime/this-firefox` vào thanh địa chỉ.
2. Chọn **Load Temporary Add-on…** rồi mở tệp `manifest.json` vừa giải nén.
3. Sau mỗi lần khởi động lại trình duyệt, nạp lại tiện ích tạm bằng hai bước trên.

### Chrome và Edge

1. Mở `chrome://extensions` hoặc `edge://extensions`.
2. Bật **Developer mode**, chọn **Load unpacked**.
3. Chọn cả thư mục chứa `manifest.json`.

## Sử dụng

Đăng nhập UIT, mở [danh sách khảo sát giảng dạy](https://portal.uit.edu.vn/sinh-vien/khao-sat-giang-day) và bấm **UIT · Điền nhanh** ở góc dưới bên phải. Nếu trang đã mở trước khi cài, hãy tải lại trang.

### Điền từng môn

Mở phiếu của môn cần đánh giá. Chọn tỷ lệ lên lớp, mức đạt chuẩn đầu ra và mức đánh giá chung. Chọn **Bỏ qua** ở mục muốn tự trả lời. Bấm **Điền câu còn trống**, kiểm tra từng câu, thêm góp ý và tự nộp.

### Tự nộp các môn còn lại

> [!IMPORTANT]
> **Bắt đầu tự nộp** sẽ gửi phiếu thật sau khi bạn xác nhận. Chế độ này dùng cùng một mẫu cho mọi giảng viên, độc lập với các lựa chọn điền từng môn. Chỉ tiếp tục nếu mẫu dưới đây phản ánh đúng trải nghiệm của bạn.

| Mục | Giá trị tự nộp |
| --- | --- |
| Tỷ lệ lên lớp | Trên 80% |
| Mức đạt chuẩn đầu ra | Trên 90% |
| Tiêu chí giảng dạy | Rất tốt/Rất hài lòng |
| Hài lòng nhất | Giảng viên giảng dạy dễ hiểu. |
| Chưa hài lòng | Không có. |
| Đề xuất | Không có đề xuất thêm. |

Giữ tab mở trong khi chạy. **Dừng tự nộp** dừng các bước tiếp theo. Phiếu đã gửi vẫn được lưu trên UIT. Nếu tiện ích dừng do câu trả lời khác mẫu hoặc chưa xác minh được kết quả, kiểm tra danh sách đã nộp trước khi tiếp tục.

## Khi gặp sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| Không thấy bảng điền nhanh | Kiểm tra tiện ích đã được nạp và mở lại trang danh sách giảng dạy từ liên kết ở trên. |
| Phiếu dừng ở 96% | Đợi tiện ích điền bù. Nếu vẫn dừng, kiểm tra tỷ lệ lên lớp và các câu còn trống trên từng thẻ giảng viên. |
| Chưa xác nhận được kết quả nộp | Kiểm tra trạng thái **Đã gửi** trên UIT trước khi bắt đầu lại để tránh nộp trùng. |
| Cần cập nhật phiên bản | Giải nén bản mới, nạp lại tiện ích và tải lại trang sau khi đã xử lý xong phiếu đang mở. |

## Dữ liệu và mã nguồn

Tiện ích hoạt động trên các trang khảo sát thuộc `portal.uit.edu.vn` và sử dụng phiên đăng nhập hiện tại. Lựa chọn điền nhanh được lưu trong phiên của tab. Bạn có thể xem [mã nguồn tiện ích](extension) trước khi cài.

## Phát triển

Dùng Node.js 24 trở lên, npm và lệnh zip. Không cần cài Node.js nếu chỉ sử dụng tiện ích.

```sh
npm ci
npm test
npm run package
```

Các bài kiểm thử dùng jsdom để mô phỏng phiếu, bao gồm tình huống mất lựa chọn, nhiều giảng viên và chuyển môn. Không gửi dữ liệu đến UIT. Sau khi sửa mã, nạp lại tiện ích và tải lại tab khảo sát.

Giấy phép [Apache 2.0](LICENSE).
