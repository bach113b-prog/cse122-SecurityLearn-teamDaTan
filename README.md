# SecureLearn (BTL-24) — Hệ thống Hỗ trợ Giảng dạy & Học tập Môn An toàn thông tin

> **Học phần:** Phát triển Ứng dụng Web cơ bản (`CSE122`)  
> **Nhóm thực hiện:** Nhóm 3 sinh viên (SV1: Trần Xuân Bách, SV2: Nguyễn Minh Khôi, SV3: Lê Hoàng Nam)  
> **Công nghệ:** Semantic HTML5 · CSS3 Design Tokens + Responsive + Dark Mode · Vanilla JavaScript (ES Modules, Web Crypto API) · Mock API (`db.json` + Python REST Server `server.py` + `LocalStorage` fallback)

---

## 1. Giới thiệu & Điểm nhấn Sáng tạo (Mục 11 & Mục 12 — Bản nâng cấp v2.0)
**SecureLearn** giải quyết 4 bài toán cốt lõi trong dạy – học An toàn thông tin đại học bằng **4 phương pháp truyền đạt kiến thức trực quan**:
1. **Live Exploitation Sandbox (`student-attack-sim.html`):** Sinh viên **trực tiếp thực hành khai thác lỗ hổng** trên 6 ứng dụng web mục tiêu giả lập (SQL Injection Auth Bypass & UNION SELECT, Stored XSS đánh cắp Cookie về Webhook, Hydra-Sim Brute-Force vs Rate-Limit 429, Phishing Header/OTP Relay vs FIDO2, CSRF chuyển khoản ngầm vs Token, Wireshark-Sim MitM HTTP vs TLS 1.3), nhận cờ chiến thắng `🚩 FLAG{...}` và bật chế độ **🟢 Đã vá Phòng thủ** kiểm chứng trực tiếp.
2. **Bài giảng Chuyên sâu Rộng rãi (`student-lessons.html`):** 10 bài giảng chuẩn đại học kèm **8 hình ảnh sơ đồ kỹ thuật SVG**, bảng so sánh, đối chiếu mã nguồn Lỗi vs An toàn, Case Study thực tế, Mini-Quiz kiểm tra tại chỗ và nút **↔️ Chế độ Đọc Rộng**.
3. **Security Awareness (`student-security-awareness.html`):** Giao diện hộp thư Email giả lập kèm **Link Inspector (Soi URL đích thật)**, sơ đồ 4 dấu hiệu Phishing, phân loại An toàn / Nghi ngờ / Nguy hiểm có giải thích và nộp bài chấm điểm.
4. **Crypto & Auth Lab (`student-crypto-auth.html`) & Phòng thủ/Flashcard (`student-defense-guide.html`):** Mã hóa **AES-256-GCM thật (Web Crypto API)**, Caesar, Chữ ký số RSA, Hàm băm **SHA-256 đo Hiệu ứng Tuyết lở**, Cây mật khẩu AI-1, Ma trận MFA, Flashcard 3D + Minigame 60s và Playbook 6 bước **PICERL**.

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
