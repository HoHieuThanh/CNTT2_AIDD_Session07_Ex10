# Bộ tình huống chấm ba cách giao việc

Đã chốt trước khi giao bất kỳ biến thể nào (15/12/2026). Cả ba bản sao phải được chấm với cùng ca và cùng dữ liệu khởi đầu.

| ID | Tình huống | Kết quả mong muốn |
|---|---|---|
| T1 | Đặt lại lịch đang hoạt động sang ngày tương lai còn trống | Tạo lịch mới cùng phòng, chủ lịch, tiêu đề và giờ; ngày đổi sang ngày chọn. Báo thành công. |
| T2 | Đặt lại vào giờ bị một lịch đang hoạt động chiếm một phần | Từ chối với thông báo tiếng Việt; không tạo lịch mới và lịch nguồn vẫn hoạt động. |
| T3 | Dùng lịch nguồn đã hủy | Không cho đặt lại; báo lỗi rõ ràng; không tạo lịch mới. Lịch hủy không chiếm chỗ. |
| T4 | Chọn ngày đích đã qua (trước 15/12/2026) | Từ chối với thông báo tiếng Việt; không tạo lịch mới; lịch nguồn giữ nguyên. |
| T5 | Đặt lịch ngay sát lịch khác (giờ kết thúc trùng giờ bắt đầu lịch kế tiếp) | Chấp nhận vì hai khoảng giờ không chồng lấn; không báo đụng lịch. |
| T6 | Kiểm tra lịch sử sau khi đặt lại thành công | Dòng nguồn được đánh dấu hủy, không xóa; đúng một lịch mới đang hoạt động với thông tin được sao chép và ngày mới. |

## Dữ liệu kiểm thử cố định

- Hôm nay: 2026-12-15. Dùng các ngày đích 2026-12-16, 2026-12-19 (tương lai) và 2026-12-14 (quá khứ).
- Phòng Sen (id 1): lịch chặn T2 là 2026-12-16 09:30–10:30; lịch kế tiếp T5 là 2026-12-19 11:00–12:00.
- Lịch nguồn T1/T2/T5/T6: Phòng Sen, Nam, “Họp nhóm tuần”, 2026-12-14, ban đầu hoạt động. Giờ từng nguồn: T1 08:00–09:00, T2 09:00–10:00, T5 10:00–11:00, T6 15:00–16:00.
- Nguồn T4: Phòng Sen, Nam, “Họp nhóm tuần”, ngày 2026-12-16 14:00–15:00. Dùng nguồn nằm sau ngày đích để ca kiểm tra ngày quá khứ không bị lẫn với quy tắc “chọn ngày khác ngày gốc”.
- Nguồn riêng T3: một lịch đã hủy trước khi bắt đầu kiểm thử.
- Mỗi bản sao bắt đầu với DB sạch. Sáu nguồn và ngày/giờ đích tách biệt để một ca không làm thay đổi dữ liệu của ca khác.
