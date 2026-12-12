# SecureLearn (BTL-24) — Hệ thống Hỗ trợ Giảng dạy & Học tập Môn An toàn thông tin

> **Học phần:** Phát triển Ứng dụng Web cơ bản (`CSE122`)  
> **Nhóm thực hiện:** Nhóm 3 sinh viên (SV1: Trần Xuân Bách, SV2: Nguyễn Minh Khôi, SV3: Lê Hoàng Nam)  
> **Công nghệ:** Semantic HTML5 · CSS3 Design Tokens + Responsive + Dark Mode · Vanilla JavaScript (ES Modules, Web Crypto API) · Mock API (`db.json` + Python REST Server `server.py` + `LocalStorage` fallback)

---

## 1. Giới thiệu & Điểm nhấn Sáng tạo (Mục 11 & Mục 12)
**SecureLearn** giải quyết 4 bài toán cốt lõi trong dạy – học An toàn thông tin đại học bằng **4 phương pháp truyền đạt kiến thức trực quan**:
1. **Attack Simulation (`student-attack-sim.html`):** Mô phỏng từng bước 6 loại tấn công kinh điển (SQL Injection, Phishing, Brute-Force, Stored XSS, CSRF, MitM) trên sơ đồ mạng 5 nút với dữ liệu Payload thử nghiệm an toàn (`escapeHtml`), điều khiển Tiến/Lùi/Tự động và công tắc so sánh trực tiếp **Có lỗ hổng vs Đã phòng thủ**.
2. **Security Awareness (`student-security-awareness.html`):** Giao diện hộp thư Email giả lập kèm **Link Inspector (Soi URL đích thật)**, phát hiện tên miền typosquatting, đuôi tệp kép `.pdf.exe`, chọn Red Flags, xem giải thích tức thì hoặc nộp bài cho Giảng viên chấm điểm.
3. **Crypto & Auth Lab (`student-crypto-auth.html`):** Thực hành Mã hóa đối xứng (Caesar), Bất đối xứng & Chữ ký số (sửa 1 ký tự làm hỏng chữ ký), Hàm băm **SHA-256 thật bằng Web Crypto API** đo `% bit` Hiệu ứng Tuyết lở (Avalanche Effect) + Salting, Cây mật khẩu đối chiếu `passwordPolicies`, và Ma trận Xác thực Đa yếu tố (MFA Matrix).
4. **Phòng thủ, Checklist & Flashcard 3D (`student-defense-guide.html`):** Thẻ Flashcard 3D lật mặt, Minigame đố nhanh 60 giây, Checklist phòng thủ 4 nhóm và Quy trình ứng phó sự cố 6 bước **PICERL**.

**Tích hợp đầy đủ 3 tính năng AI mô phỏng ở Frontend (Mục 12):**
- **AI-1 (`AI Password Strength & Guidance`):** Đánh giá mật khẩu, tính Entropy & sinh Passphrase mạnh tại `student-crypto-auth.html`.
- **AI-2 (`AI Attack Explainer`):** Phân tích nội dung email/SMS/payload đáng ngờ tại `student-security-awareness.html`.
- **AI-3 (`AI Defense Recommender`):** Đề xuất phòng thủ chiều sâu tại `student-attack-sim.html` và `teacher-attack-scenario-build.html`.
- Bao gồm đầy đủ trạng thái **AI lỗi / thiếu dữ liệu** với thao tác *Thử lại / Chỉnh sửa / Dùng thủ công / Chấp nhận / Từ chối* và lưu vào `aiTutorLogs`.

---

## 2. Hướng dẫn Chạy Dự án (3 Cách)

### Cách 1: Chạy kèm REST Mock API Server (Khuyên dùng – không cần cài đặt thêm)
```powershell
python server.py
```
Mở trình duyệt tại: **`http://localhost:8000`**  
*(Máy chủ phục vụ cả giao diện tĩnh lẫn RESTful API `/api/<collection>` chuẩn CRUD + `POST /api/_reset` để khôi phục dữ liệu mẫu).*

### Cách 2: Mở bằng VS Code Live Server / GitHub Pages
Mở thư mục dự án trong VS Code và chạy **Live Server** tại `index.html`. Lớp `js/api.js` tự động phát hiện chế độ tĩnh, nạp `db.json` qua `fetch()` và lưu bền vững mọi thao tác CRUD vào `LocalStorage`.

### Cách 3: Dùng với `json-server` (nếu máy có Node.js)
```bash
npx json-server --watch db.json --port 3000
```

---

## 3. Tài khoản Demo & Thanh Kiểm thử Bảo vệ (QA Demo Bar)
Bạn có thể dùng nút **Đăng nhập nhanh 1-Click** tại `pages/shared/login.html`, hoặc mở thanh **🛠️ Demo QA** ở góc dưới phải mọi màn hình để chuyển nhanh 4 vai trò & kiểm thử trạng thái **Đang tải / Rỗng / Lỗi API / Reset DB**.

| Vai trò | Email đăng nhập | Mật khẩu | Ghi chú |
|---|---|---|---|
| **Sinh viên** | `2551271124@e.tlu.edu.vn` | `Student@2026!` | Trần Xuân Bách — SV mặc định |
| **Giảng viên** | `gv.minh@tlu.edu.vn` | `Teacher@2026!` | TS. Nguyễn Quang Minh |
| **Quản trị viên** | `admin@securelearn.edu.vn` | `Admin@2026!` | Quản trị Hệ thống |
| **Tài khoản bị khóa** | `khoa.dv@e.tlu.edu.vn` | `Student@2026!` | Dùng kiểm thử trạng thái `Vô hiệu hóa` |

---

## 4. Danh mục 25 Màn hình Nghiệp vụ & Tài liệu Dự án
- **Khách (3):** `index.html`, `pages/visitor/visitor-attack-preview.html`, `pages/visitor/visitor-topic-feedback.html`
- **Sinh viên (6):** `pages/student/student-dashboard.html`, `student-lessons.html`, `student-attack-sim.html`, `student-security-awareness.html`, `student-crypto-auth.html`, `student-defense-guide.html`
- **Giảng viên (5):** `pages/teacher/teacher-dashboard.html`, `teacher-attack-scenario-build.html`, `teacher-exercise-build.html`, `teacher-grading.html`, `teacher-class-analysis.html`
- **Quản trị viên (3):** `pages/admin/admin-dashboard.html`, `admin-user-management.html`, `admin-scenario-config.html`
- **Dùng chung (8):** `pages/shared/login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`
- **Tài liệu & Thiết kế:**
  - `docs/project-proposal.md` — Đề xuất đề tài (Mục 01–07)
  - `docs/screen-list.md` — Bảng kiểm kê màn hình & DoD
  - `docs/team-assignment.md` — Phân công 3 SV, Kanban 16 Tasks, Kịch bản OBS & Bài tập bảo vệ
  - `docs/ai-usage-report.md` — Khai báo sử dụng AI minh bạch (Mục 21)
  - `design/mockups/design-showcase.html` — Trang trưng bày Sitemap, Design Tokens & Wireframe Desktop/Mobile
