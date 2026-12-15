# Ba cách giao cùng một tính năng

## Kết quả chấm

Tính năng là đặt lại một lịch đang hoạt động sang ngày khác. Sáu tình huống đã được chốt ở [test-matrix.md](test-matrix.md) trước khi giao cho ba hội thoại mới; mỗi lượt dùng một bản sao riêng trong `ex10/variants/`.

| Tình huống | Một câu | Lời giao dài | Theo spec |
|---|---:|---:|---:|
| T1. Ngày tương lai còn trống: tạo lịch mới, giữ nguyên thông tin | ✓ | ✓ | ✓ |
| T2. Trùng một phần với lịch đang hoạt động: từ chối, giữ nguồn | ✓ | ✓ | ✓ |
| T3. Nguồn đã hủy: từ chối, không tạo lịch | ✓ | ✓ | ✓ |
| T4. Ngày đích đã qua: từ chối, giữ nguồn | ✗ | ✓ | ✓ |
| T5. Hai lịch sát nhau, không chồng giờ: chấp nhận | ✓ | ✓ | ✓ |
| T6. Sau thành công, nguồn được lưu là hủy và lịch mới hoạt động | ✗ | ✓ | ✓ |
| **Đạt** | **4/6** | **6/6** | **6/6** |

Ở T4, bản một câu vẫn tạo lịch vào ngày 14/12/2026. Ở T6, nó tạo lịch mới nhưng giữ lịch nguồn hoạt động, nên khách có thể bị giữ hai lịch. Hai bản còn lại từ chối ngày quá khứ và thay nguồn bằng lịch mới trong khi vẫn giữ dòng cũ ở lịch sử.

## Cách thử và bằng chứng

- Bộ kiểm thử API đặt cùng fixture vào từng SQLite DB, gọi endpoint đặt lại ngày của bản tương ứng rồi kiểm tra HTTP status và trạng thái các dòng lịch. Mã chạy lại nằm ở [verify.mjs](verify.mjs); mỗi bản bắt đầu từ DB sạch và sáu ca có nguồn/giờ đích tách biệt.
- `npm run build` thành công trên cả ba bản sao. Không kiểm thử giao diện bằng trình duyệt; sáu kết quả trong bảng là kiểm tra API/DB.
- Bản một câu: T1 `201`, T2 `409`, T3 `404`, T4 `201`, T5 `201`, T6 `201`. Bản dài: T1 `201`, T2 `409`, T3 `404`, T4 `400`, T5 `201`, T6 `201`. Bản spec: T1 `200`, T2 `409`, T3 `404`, T4 `400`, T5 `200`, T6 `200`.

## Thời gian, suy luận và khả năng đọc lại

| Cách | Thời gian agent theo log lượt chạy | Agent tự quyết định hoặc thêm | Người khác đọc lại được gì |
|---|---:|---|---|
| Một câu | 1:15 | Tự hiểu “đặt lại” là thêm lịch mới mà không hủy nguồn; không áp dụng quy tắc ngày quá khứ. Thêm bộ chọn ngày, giữ nguyên trường và kiểm tra trùng giờ. | Chỉ code và tóm tắt cuối lượt; ý định giữ lịch nguồn không được ghi thành quyết định hay tiêu chí để người khác duyệt. |
| Lời giao dài | 2:00 | Tự thêm kiểm tra ngày hợp lệ, không cho chọn cùng ngày với nguồn, transaction để thêm lịch mới/hủy nguồn nguyên tử, cùng trạng thái chờ/thành công/lỗi trên giao diện. | Code và tóm tắt; các yêu cầu đã nêu rõ trong prompt nhưng không có spec làm tài liệu chuẩn. |
| Hỏi đáp rồi spec | 1:32 (gồm lượt hỏi đáp 0:20 và lượt spec/triển khai 1:12) | Hỏi rõ ngày cho phép, xử lý trùng, trường cần sao chép, lịch sử và lỗi lưu. Sau trả lời, ghi rõ tiêu chí; thêm kiểm tra ngày dạng ISO và xử lý lỗi giao dịch. | Có câu hỏi, câu trả lời, và [spec triển khai](../variants/spec-driven/docs/specs/rebook-date.md) với hành vi cùng tiêu chí nghiệm thu; người khác có thể rà yêu cầu độc lập với code. |

*Thời gian là thời lượng xử lý các lượt agent được ghi trong log Codex, không gồm thời gian chuẩn bị fixture, chạy ma trận và viết báo cáo.*

## Kết luận

Với thay đổi có quy tắc dữ liệu và nhiều nhánh lỗi như tính năng này, hỏi đáp rồi chốt spec đáng công: cùng đạt 6/6 với lời giao dài nhưng bổ sung một tài liệu kiểm tra được và làm rõ các quyết định trước khi code. Lời giao dài phù hợp khi người yêu cầu đã biết đủ quy tắc và muốn tiết kiệm bước hỏi đáp, miễn là nhắc rõ các bất biến. Một câu phù hợp hơn cho thay đổi ít rủi ro, dễ đảo ngược; bằng chứng ở đây cho thấy câu ngắn để agent tự lấp khoảng trống về ngày quá khứ và trạng thái lịch cũ.
