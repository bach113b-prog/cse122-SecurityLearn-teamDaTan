# Bảng Kiểm Kê Màn Hình (Screen Inventory) – SecureLearn (BTL-24)

> Nguyên tắc phạm vi: **ĐỘ ĐẦY ĐỦ CỦA NGHIỆP VỤ > SỐ LƯỢNG GIAO DIỆN**. Toàn bộ 25 màn hình nghiệp vụ + 1 trang trưng bày thiết kế Mockup được xây dựng đầy đủ, kết nối xuyên suốt bằng Mock API & LocalStorage.

## 1. Bảng kiểm kê chi tiết 25 màn hình nghiệp vụ

| STT | Vai trò | Mục tiêu | Nhiệm vụ chính | Tên màn hình | Đường dẫn tệp | CRUD & Trạng thái | Phụ trách |
|---:|---|---|---|---|---|---|---|
| 1 | Khách | Giới thiệu & xem thử | Xem khóa học ATTT, thống kê, widget kiểm tra nhanh, lọc chương | Trang chủ | `index.html` | `R` (Tải/Rỗng/Lỗi) | SV1 |
| 2 | Khách | Trải nghiệm mô phỏng | Xem minh họa tấn công mẫu (Phishing & Brute-Force) | Xem mô phỏng mẫu | `pages/visitor/visitor-attack-preview.html` | `R` (Tải/Rỗng/Lỗi) | SV1 |
| 3 | Khách | Đóng góp chủ đề | Đề xuất chủ đề bảo mật mới, tìm kiếm, bình chọn Upvote | Góp ý chủ đề | `pages/visitor/visitor-topic-feedback.html` | `C/R/U` (Đang chờ/Đã duyệt) | SV1 |
| 4 | Sinh viên | Theo dõi tiến độ | Xem KPI điểm, biểu đồ năng lực 4 mảng, lịch sử bài nộp & phản hồi | Bảng điều khiển SV | `pages/student/student-dashboard.html` | `R` (Tải/Rỗng/Lỗi) | SV1 |
| 5 | Sinh viên | Học lý thuyết trực quan | Đọc bài giảng theo chương, lưu ghi chú, đánh dấu hoàn thành | Bài giảng bảo mật | `pages/student/student-lessons.html` | `R/U` (Hoàn thành/Chưa học) | SV1 |
| 6 | Sinh viên | Hiểu tấn công/phòng thủ | Mô phỏng từng bước 6 kịch bản, chọn payload, bật/tắt Phòng thủ, AI-3 | Attack Simulation | `pages/student/student-attack-sim.html` | `C/R` (Lỗ hổng/Phòng thủ/Nộp) | SV1 |
| 7 | Sinh viên | Tăng nhận thức bảo mật | Soi email/URL giả lập, chọn An toàn/Nghi ngờ/Nguy hiểm, nộp bài, AI-2 | Security Awareness | `pages/student/student-security-awareness.html` | `C/R/U` (Bản nháp/Đang chờ/Đạt) | SV1 |
| 8 | Sinh viên | Hiểu mã hóa & xác thực | Thử Caesar/AES, RSA/Chữ ký số, SHA-256, Cây mật khẩu AI-1, Ma trận MFA | Crypto & Auth Lab | `pages/student/student-crypto-auth.html` | `C/R/U` (Lưu thực hành) | SV2 |
| 9 | Sinh viên | Ôn tập & ứng phó | Checklist phòng thủ, Playbook 6 bước IR, Flashcard 3D + Minigame 60s | Phòng thủ & Checklist | `pages/student/student-defense-guide.html` | `R/U` (Tiến độ checklist) | SV1 |
| 10 | Giảng viên | Quản lý tổng quan lớp | Xem KPI lớp, tiến độ 6 chương, bài nộp chờ chấm, cảnh báo SV | Bảng điều khiển GV | `pages/teacher/teacher-dashboard.html` | `R` (Tải/Rỗng/Lỗi) | SV2 |
| 11 | Giảng viên | Dựng kịch bản mô phỏng | Tạo/sửa kịch bản & từng bước tấn công/phòng thủ, AI-3, Vô hiệu hóa | Xây tình huống mô phỏng | `pages/teacher/teacher-attack-scenario-build.html` | `C/R/U` (Hoạt động/Vô hiệu hóa) | SV2 |
| 12 | Giảng viên | Dựng bài tập & bài giảng | Tạo/sửa/vô hiệu hóa/lưu trữ câu hỏi nhận thức & bài giảng | Xây bài tập & học liệu | `pages/teacher/teacher-exercise-build.html` | `C/R/U/D` (Hoạt động/Vô hiệu hóa/Lưu trữ) | SV2 |
| 13 | Giảng viên | Chấm & phản hồi | Xem bài nộp SV, chấm điểm 0–100, duyệt Đạt/Chưa đạt, gửi nhận xét | Chấm bài | `pages/teacher/teacher-grading.html` | `R/U` (Đang chờ/Đạt/Chưa đạt) | SV2 |
| 14 | Giảng viên | Phân tích lớp học | Biểu đồ năng lực theo chương, điểm mù nhận thức, xuất CSV | Phân tích lớp | `pages/teacher/teacher-class-analysis.html` | `R` (Tải/Rỗng/Lỗi) | SV3 |
| 15 | Quản trị viên | Giám sát hệ thống | KPI toàn hệ thống, biểu đồ người dùng/học liệu, Audit Log bảo mật | Bảng điều khiển Admin | `pages/admin/admin-dashboard.html` | `R` (Tải/Rỗng/Lỗi) | SV3 |
| 16 | Quản trị viên | Quản lý tài khoản | Tạo/sửa người dùng, phân quyền vai trò, khóa/mở khóa tài khoản | Quản lý người dùng | `pages/admin/admin-user-management.html` | `C/R/U/D` (Hoạt động/Vô hiệu hóa) | SV3 |
| 17 | Quản trị viên | Cấu hình chương trình | Cấu hình bộ tình huống mẫu, khóa học/chương, chính sách mật khẩu, quyền | Cấu hình tình huống | `pages/admin/admin-scenario-config.html` | `C/R/U` (Hoạt động/Đóng/Lưu trữ) | SV3 |
| 18 | Dùng chung | Xác thực người dùng | Đăng nhập email/mật khẩu, chống Brute-Force, chọn nhanh Demo 1-Click | Đăng nhập | `pages/shared/login.html` | `R` (Thành công/Lỗi/Vô hiệu hóa) | SV3 |
| 19 | Dùng chung | Tạo tài khoản SV | Đăng ký mới kèm kiểm tra độ mạnh mật khẩu theo `passwordPolicies` | Đăng ký | `pages/shared/register.html` | `C` (Validate/Thành công/Lỗi) | SV3 |
| 20 | Dùng chung | Khôi phục mật khẩu | Quy trình 3 bước: Email → OTP mô phỏng → Đặt mật khẩu mới | Quên mật khẩu | `pages/shared/forgot-password.html` | `U` (3 trạng thái bước) | SV3 |
| 21 | Dùng chung | Quản lý cá nhân | Xem/sửa hồ sơ, huy hiệu năng lực ATTT, đổi mật khẩu | Hồ sơ cá nhân | `pages/shared/profile.html` | `R/U` (Thành công/Lỗi) | SV3 |
| 22 | Dùng chung | Tùy chỉnh hệ thống | Sáng/Tối, 2FA mô phỏng, cấu hình thông báo, Xuất/Reset dữ liệu DB | Cài đặt | `pages/shared/settings.html` | `R/U` (Lưu cấu hình) | SV3 |
| 23 | Dùng chung | Nhận phản hồi | Xem thông báo theo vai trò, lọc Chưa đọc, đánh dấu đã đọc, lưu trữ | Thông báo | `pages/shared/notifications.html` | `R/U` (Chưa đọc/Đã đọc/Lưu trữ) | SV3 |
| 24 | Dùng chung | Kiểm soát truy cập | Thông báo từ chối truy cập sai vai trò + chuyển nhanh vai trò hợp lệ | Lỗi 403 Forbidden | `pages/shared/403.html` | `R` (Bị từ chối) | SV3 |
| 25 | Dùng chung | Xử lý đường dẫn sai | Giao diện 404 chủ đề ATTT + liên kết quay về hợp lệ | Lỗi 404 Not Found | `pages/shared/404.html` | `R` (Không tìm thấy) | SV3 |

> **Tài liệu thiết kế trực quan bổ trợ (Mục 19):** `design/mockups/design-showcase.html` (trình bày Sitemap, User Flow, Design Tokens, Wireframe Attack Simulation & Security Awareness Quiz).

## 2. Bao phủ trạng thái bắt buộc
Mọi màn hình dữ liệu đều tích hợp đầy đủ các trạng thái (có thể kiểm thử trực tiếp trên **Thanh QA Demo Bar** góc dưới phải màn hình):
- `Đang tải (Loading)`: Skeleton shimmer đồng bộ.
- `Rỗng (Empty)`: Khung trạng thái rỗng kèm hướng dẫn thao tác hoặc nút xóa bộ lọc.
- `Thành công (Success)`: Hiển thị dữ liệu + Toast thông báo hành động.
- `Lỗi (Error)`: Khung cảnh báo lỗi kết nối API + nút **Thử lại**.
- `Vô hiệu hóa / Lưu trữ / Đang chờ / Đạt / Chưa đạt / Bị từ chối`: Thẻ badge màu ngữ nghĩa rõ ràng.

## 3. Định nghĩa hoàn thành mỗi màn hình (Definition of Done – DoD)
- [x] Bản thiết kế Wireframe / Design Showcase (`design/mockups/`)
- [x] HTML5 ngữ nghĩa (`header`, `nav`, `main`, `aside`, `section`, `article`, `footer`)
- [x] CSS hoàn chỉnh (`css/style.css`) + Responsive (`css/responsive.css`) + Dark Mode
- [x] Tương tác JavaScript DOM có ý nghĩa (mô phỏng, lọc, tìm kiếm, sắp xếp, modal, tabs)
- [x] Kiểm tra hợp lệ biểu mẫu (inline error messages + `aria-invalid`)
- [x] Dữ liệu Mock API (`db.json` + `server.py` + `LocalStorage` fallback)
- [x] Trạng thái Tải / Rỗng / Lỗi đầy đủ
- [x] Khả năng tiếp cận cơ bản (`aria-label`, `aria-live`, focus visible, label gắn input)
- [x] Quy trình Git Flow (nhánh `feature/*` → PR/merge `dev` → `main`)
- [x] Kịch bản Video OBS giảng giải + hướng dẫn "làm lại được" (`docs/team-assignment.md`)
- [x] README & bảng kiểm kê cập nhật đầy đủ
