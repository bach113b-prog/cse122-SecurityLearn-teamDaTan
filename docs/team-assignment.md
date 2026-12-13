# Phân Công Nhóm 3 Sinh Viên, Bảng Kanban & Kịch Bản Video OBS – SecureLearn (BTL-24)

## 1. Phân công theo vai trò & Lát cắt dọc (Vertical Slice)
Mỗi thành viên chịu trách nhiệm trọn vẹn lát cắt dọc: `Mockup → HTML → CSS → JavaScript → Dữ liệu Mock API → Responsive → Nhánh Git → Commit → Merge dev → Video OBS giảng giải`.

| Thành viên | Phụ trách chính | Trách nhiệm chéo bắt buộc | Các màn hình sở hữu |
|---|---|---|---|
| **SV1 – Trần Xuân Bách** (`2551271124@e.tlu.edu.vn`) | **Khách + Sinh viên (Mô phỏng & Nhận thức)** | JavaScript/DOM mô phỏng tấn công từng bước, bài tập nhận thức bảo mật, Flashcard 3D & Responsive | `index.html`, `visitor-attack-preview.html`, `visitor-topic-feedback.html`, `student-dashboard.html`, `student-lessons.html`, `student-attack-sim.html`, `student-security-awareness.html`, `student-defense-guide.html` |
| **SV2 – Nguyễn Minh Khôi** | **Giảng viên + Crypto Lab & Mock API** | Thiết kế `db.json`, `server.py`, `js/api.js`, Crypto & Auth Lab (Web Crypto SHA-256, RSA, MFA), luồng CRUD & Chấm bài, Review PR | `student-crypto-auth.html`, `teacher-dashboard.html`, `teacher-attack-scenario-build.html`, `teacher-exercise-build.html`, `teacher-grading.html` |
| **SV3 – Lê Hoàng Nam** | **Quản trị viên + Hệ thống thiết kế & Dùng chung** | Design System (`css/style.css`, `css/responsive.css`), Dark Mode, Điều hướng chung (`js/main.js`), Xác thực (`js/auth.js`), AI mô phỏng (`js/ai-assistant.js`), Bao phủ trạng thái & Phát hành | `teacher-class-analysis.html`, `admin-dashboard.html`, `admin-user-management.html`, `admin-scenario-config.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` |

---

## 2. Bảng Công Việc Kanban & Đồng bộ 18 GitHub Issues (Trello / GitHub Projects)
- **Kho mã nguồn & Issues chính thức:** https://github.com/bach113b-prog/cse122-SecurityLearn-teamDaTan/issues
- **Chi tiết đầy đủ 18 Issues (chia đều 6 Issues cho SV1, 6 Issues cho SV2, 6 Issues cho SV3 theo 6 bước logic):** xem tại [docs/github-issues-backlog.md](./github-issues-backlog.md) và dữ liệu JSON [assets/data/github-issues.json](../assets/data/github-issues.json).

Luồng cột: **TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH**

| Mã Task | Tên công việc | Tệp / Giao diện liên quan | Phụ trách | Nhánh Git | Trạng thái | Quy ước Video OBS |
|---|---|---|---|---|---|---|
| `TASK-01` | Phân tích đề tài, bảng kiểm kê 25 màn hình & thiết kế Mockup | `docs/*`, `design/mockups/*` | Cả nhóm | `feature/docs-and-design` | HOÀN THÀNH | Mở trong mục (2) mỗi video |
| `TASK-02` | Thiết kế `db.json`, `server.py`, `js/api.js`, `js/auth.js` | `db.json`, `server.py`, `js/api.js`, `js/auth.js` | SV2 | `feature/mock-api-and-data` | HOÀN THÀNH | `SV2-00-mock-api.mp4` |
| `TASK-03` | Hệ thống thiết kế CSS, Responsive, Dark Mode, Shell & AI mô phỏng | `css/*`, `js/main.js`, `js/ai-assistant.js` | SV3 | `feature/design-system-and-ai` | HOÀN THÀNH | `SV3-00-design-system.mp4` |
| `TASK-04` | Cụm 3 màn hình Khách (Trang chủ, Mô phỏng mẫu, Góp ý chủ đề) | `index.html`, `pages/visitor/*`, `js/modules/visitor.js` | SV1 | `feature/visitor-and-shared-screens` | HOÀN THÀNH | `SV1-01-index.mp4` .. `SV1-03` |
| `TASK-05` | Cụm 8 màn hình Dùng chung (Auth, Profile, Settings, Notifications, 403/404) | `pages/shared/*`, `js/modules/shared.js` | SV3 | `feature/visitor-and-shared-screens` | HOÀN THÀNH | `SV3-01-login.mp4` .. `SV3-08` |
| `TASK-06` | Dashboard Sinh viên & Bài giảng bảo mật trực quan | `student-dashboard.html`, `student-lessons.html` | SV1 | `feature/student-learning-modules` | HOÀN THÀNH | `SV1-04-student-dashboard.mp4` |
| `TASK-07` | Điểm nhấn 1: Attack Simulation từng bước + AI-3 Defense Recommender | `student-attack-sim.html`, `js/modules/attack-sim.js` | SV1 | `feature/student-learning-modules` | HOÀN THÀNH | `SV1-05-attack-sim.mp4` |
| `TASK-08` | Điểm nhấn 2: Security Awareness + Link Inspector + AI-2 Explainer | `student-security-awareness.html`, `js/modules/awareness.js` | SV1 | `feature/student-learning-modules` | HOÀN THÀNH | `SV1-06-security-awareness.mp4` |
| `TASK-09` | Điểm nhấn 3: Crypto & Auth Lab (AES/RSA/SHA-256/MFA + AI-1) | `student-crypto-auth.html`, `js/modules/crypto-lab.js` | SV2 | `feature/student-learning-modules` | HOÀN THÀNH | `SV2-01-crypto-auth.mp4` |
| `TASK-10` | Điểm nhấn 4: Phòng thủ, Playbook IR 6 bước & Flashcard 3D/Minigame | `student-defense-guide.html`, `js/modules/defense-guide.js` | SV1 | `feature/student-learning-modules` | HOÀN THÀNH | `SV1-07-defense-guide.mp4` |
| `TASK-11` | Dashboard GV & Xây dựng tình huống mô phỏng tấn công | `teacher-dashboard.html`, `teacher-attack-scenario-build.html` | SV2 | `feature/teacher-management-modules` | HOÀN THÀNH | `SV2-02-teacher-scenario.mp4` |
| `TASK-12` | Xây bài tập nhận thức/học liệu & Chấm bài nộp + phản hồi | `teacher-exercise-build.html`, `teacher-grading.html` | SV2 | `feature/teacher-management-modules` | HOÀN THÀNH | `SV2-03-teacher-grading.mp4` |
| `TASK-13` | Báo cáo phân tích năng lực lớp & xuất CSV | `teacher-class-analysis.html` | SV3 | `feature/teacher-management-modules` | HOÀN THÀNH | `SV3-09-class-analysis.mp4` |
| `TASK-14` | Cụm 3 màn hình Quản trị viên (Dashboard, Users, Config/Policies) | `pages/admin/*`, `js/modules/admin.js` | SV3 | `feature/admin-system-modules` | HOÀN THÀNH | `SV3-10-admin-dashboard.mp4` .. `SV3-12` |
| `TASK-15` | Kiểm thử tích hợp đa trình duyệt, Responsive, trạng thái & API | Toàn dự án | Cả nhóm | `feature/qa-verification-and-readme` | HOÀN THÀNH | Kiểm thử trước khi quay OBS |
| `TASK-16` | Hoàn thiện README, Báo cáo AI & Phát hành nhánh `main` | `README.md`, `docs/ai-usage-report.md` | Cả nhóm | `main` | HOÀN THÀNH | Nộp bài cuối kỳ |

---

## 3. Quy trình Git & Quy ước Commit
- **Nhánh chính:** `main` (bản phát hành ổn định), `dev` (tích hợp tính năng), `feature/<ten-tinh-nang>` (phát triển).
- **Conventional Commits:** `feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `test:`. Không dùng `update`, `done`, `final`.

---

## 4. Kịch bản Chuẩn Quay Video OBS Giảng Giải (Mục 18)
Mỗi màn hình đã duyệt tương ứng **1 video OBS** đặt tên theo mẫu `SV1-01-index.mp4`, `SV2-01-crypto-auth.mp4`, `SV3-10-admin-dashboard.mp4` gồm 7 bước bắt buộc:
1. **Xuất hiện khuôn mặt + giọng nói** giới thiệu tên SV, mã SV, màn hình đang trình bày.
2. **Mở Mockup** (`design/mockups/design-showcase.html`) giải thích bố cục, luồng người dùng và lý do chọn thành phần UI.
3. **Mở đúng tệp HTML, CSS, JS** của màn hình trên VS Code.
4. **Giải thích mã nguồn:** cấu trúc HTML ngữ nghĩa, quy tắc CSS responsive, và luồng gọi `api.getCollection / createItem / updateItem` trong JS.
5. **Chỉnh sửa nhỏ tại chỗ (Live Edit 1–2 phút):** thay đổi trực tiếp 1 chi tiết (màu chủ đạo trong `:root`, thêm tùy chọn lọc, đổi bố cục bảng/thẻ hoặc thêm 1 trường kiểm tra hợp lệ) rồi tải lại trình duyệt chứng minh kết quả.
6. **Commit Git ngay trên video:** chạy `git status`, `git add`, `git commit -m "feat(...): ..."` và nói rõ nhánh/task.
7. **Làm lại 1 thao tác nghiệp vụ end-to-end:** ví dụ chạy lại mô phỏng SQLi từ Bước 1 → 4 ở cả 2 chế độ *Lỗ hổng* và *Phòng thủ*, hoặc tạo 1 câu hỏi nhận thức mới rồi chuyển sang vai trò Sinh viên kiểm chứng câu hỏi đó hiện lên ngay lập tức.

## 5. Bộ 6 Bài Tập "Bảo vệ / Chỉnh sửa Ngẫu nhiên 5–10 phút" (Gợi ý ôn tập)
1. **Thêm bộ lọc loại tấn công mới (VD: `Ransomware`)** → thêm `<option>` trong `pages/student/student-attack-sim.html` và 1 bản ghi mẫu trong `db.json`.
2. **Đổi danh sách bài tập từ dạng Bảng sang dạng Thẻ (Card Grid)** → chuyển class `.table-wrap` sang `.card-grid` trong `js/modules/teacher.js`.
3. **Thêm trường `phone` + kiểm tra hợp lệ 10 chữ số** → bổ sung `<input name="phone">` trong `pages/shared/register.html` và thêm rule regex `/^0\d{9}$/` trong `js/modules/shared.js`.
4. **Kiểm chứng xử lý API trả về rỗng hoặc lỗi mạng** → mở thanh **🛠️ Kiểm thử & Vai trò** góc dưới phải, chọn `Rỗng (Empty)` hoặc `Lỗi (Error)` và giải thích hàm `renderEmptyState` / `renderErrorState` trong `js/main.js`.
5. **Điều chỉnh Responsive cho màn hình điện thoại `< 480px`** → sửa media query `@media (max-width: 480px)` trong `css/responsive.css`.
6. **Thêm trạng thái `Cần bổ sung` cho bài nộp** → thêm key trạng thái vào `STATUS_META` trong `js/main.js` và `<option>` trong `pages/teacher/teacher-grading.html`.
