# Đổi ngày cho lịch đặt phòng hiện có

## Hành vi

- Trong **Lịch của tôi**, người dùng có thể chọn **Đổi ngày** cho một lịch đang hoạt động.
- Ngày mới phải hợp lệ và sau ngày `2026-12-15` (từ `2026-12-16` trở đi).
- Giữ nguyên phòng, người đặt, nội dung, giờ bắt đầu và giờ kết thúc; chỉ đổi ngày.
- Từ chối nếu có lịch đang hoạt động khác cùng phòng trong ngày mới mà giờ bị chồng lấp. Hai khoảng giờ tiếp giáp được phép.
- Khi đổi thành công, thêm dòng lịch mới và đánh dấu dòng cũ đã hủy. Lịch cũ vẫn được lưu trong lịch sử nhưng không còn hiện trong danh sách hoạt động/giữ chỗ.
- Không cho đổi từ lịch đã hủy.
- Nếu ngày không hợp lệ, bị trùng, không tìm thấy lịch, hoặc có lỗi lưu, hiển thị lỗi tiếng Việt rõ ràng và giữ lịch nguồn hoạt động. Việc thêm lịch mới và hủy lịch nguồn phải nguyên tử.

## Tiêu chí nghiệm thu

1. Với lịch hoạt động, biểu mẫu đổi ngày khởi tạo ngày hiện tại của lịch; ngày trước hoặc bằng `2026-12-15` bị từ chối ở giao diện và API.
2. Khi chọn ngày hợp lệ không có xung đột, API trả về lịch mới; giao diện thay lịch cũ bằng lịch mới và sắp xếp lại theo ngày/giờ.
3. Khi lịch cùng phòng chồng lấp, API từ chối; giờ kết thúc bằng giờ bắt đầu của lịch khác hoặc giờ bắt đầu bằng giờ kết thúc của lịch khác vẫn được chấp nhận.
4. Sau thành công, bản ghi nguồn có `cancelled_at`, bản ghi mới giữ nguyên mọi trường ngoại trừ ngày và ID; nguồn không xuất hiện trong truy vấn lịch hoạt động.
5. Lịch nguồn đã hủy không thể đổi ngày. Mọi lỗi trước khi hoàn tất để nguyên lịch nguồn hoạt động và giao diện báo lỗi bằng tiếng Việt.
