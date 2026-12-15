# Nhật ký ba lượt

Mỗi lượt chạy trong hội thoại Codex mới và một thư mục app riêng. Bộ chấm ở `test-matrix.md` đã chốt trước khi bắt đầu.

## 1. Một câu

> In ex10/variants/one-sentence, let a receptionist rebook an existing booking for another date with one click, copying its details and following the app’s conventions.

Agent thêm thao tác đặt lại ngày, kiểm tra trùng lịch và giữ lịch nguồn hoạt động. Kết quả: T4 và T6 không đạt.

## 2. Lời giao dài tự viết

> Implement the receptionist’s “book again on another date” feature in ex10/variants/long-handoff only. Add an action on each active booking that opens a simple date picker and creates a new booking on the chosen date using the source room, owner, title, start time, and end time. The original booking must remain in history and be marked cancelled only after the new booking is successfully created. Reject past dates and overlapping active bookings in the same room, and show clear Vietnamese messages for success and failure. Cancelled source bookings cannot be reused. A booking that ends exactly when another starts does not overlap. Keep the existing look, Vietnamese UI, API/DB conventions and existing behavior; inspect AGENTS.md first. Keep changes focused on this feature. Do not run tests/build; report changed files and notable decisions.

## 3. Hỏi đáp rồi spec rồi làm

Lời mở đầu yêu cầu agent kiểm tra app và `AGENTS.md`, chỉ hỏi các câu cần thiết về ngày, trùng giờ, trường sao chép, lịch sử và lỗi; không sửa file trước khi hỏi.

Agent hỏi: cho phép ngày nào; có từ chối đụng lịch và giữ nguồn không; sao chép trường nào; có đánh dấu hủy lịch nguồn theo quy ước repo không; khi lỗi thì giữ nguồn và báo lỗi không.

Trả lời:

> Chỉ nhận ngày sau 2026-12-15. Từ chối khi giờ chồng với lịch đang hoạt động trong cùng phòng và giữ lịch nguồn nếu bị từ chối; giờ sát nhau được nhận. Sao chép phòng, người đặt, nội dung, giờ bắt đầu và giờ kết thúc. Chỉ đánh dấu lịch nguồn hủy sau khi tạo thành công; nguồn đã hủy không dùng lại. Lỗi nào cũng báo rõ bằng tiếng Việt và giữ nguồn đang hoạt động.

Yêu cầu lượt tiếp theo: ghi spec gọn, có hành vi và tiêu chí nghiệm thu tại `ex10/variants/spec-driven/docs/specs/rebook-date.md`, sau đó triển khai trong đúng bản sao; không chạy test/build trong lượt agent.
