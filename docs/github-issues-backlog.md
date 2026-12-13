# Danh mục 18 GitHub Issues & Phân công Nhóm 3 Sinh viên — SecureLearn (BTL-24)

- **Kho mã nguồn GitHub:** https://github.com/bach113b-prog/cse122-SecurityLearn-teamDaTan
- **Tổng số Issues:** **18 Issues** chia theo **6 giai đoạn logic tuần tự** (từ Phân tích/Mockup → Dữ liệu/Design System → Xác thực/Bài giảng → 6 Lab Khai thác Trực tiếp → Giảng viên/Admin → AI/QA/OBS).
- **Phân bổ cân bằng tuyệt đối 6–6–6:**
  - **SV1 (6 Issues):** `#1`, `#6`, `#8`, `#10`, `#11`, `#18` — Khách, Sinh viên, 6 Live Exploit Labs, Security Awareness, Flashcard 3D & Tổng hợp phát hành.
  - **SV2 (6 Issues):** `#2`, `#4`, `#9`, `#12`, `#13`, `#14` — Kiểm kê màn hình, `db.json`/`server.py`/`api.js`, 10 Bài giảng chuyên sâu, Crypto Lab (AES-256-GCM/SHA-256/RSA/MFA), Giảng viên & Chấm bài.
  - **SV3 (6 Issues):** `#3`, `#5`, `#7`, `#15`, `#16`, `#17` — Sitemap & 8 ảnh SVG, CSS v2.0/Dark Mode/App Shell, Auth RBAC & 8 màn hình Dùng chung, Phân tích lớp & 3 màn hình Admin, 3 Trợ lý AI & Kiểm thử QA.

---

## Bảng Tổng quan 18 Issues theo 6 Bước

| # | Giai đoạn | Mã Task | Phụ trách | Tiêu đề Issue | Nhánh Git |
|---:|---|---|---|---|---|
| #1 | Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup | `TASK-01` | **SV1** | [Bước 1 - TASK-01][SV1] Phân tích đề tài BTL-24, hành trình người dùng & Wireframe Attack Simulation / Security Awareness | `feature/docs-and-design` |
| #2 | Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup | `TASK-02` | **SV2** | [Bước 1 - TASK-02][SV2] Lập Bảng kiểm kê 25 màn hình nghiệp vụ, Ma trận CRUD & Thiết kế Schema dữ liệu ATTT | `feature/docs-and-design` |
| #3 | Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup | `TASK-03` | **SV3** | [Bước 1 - TASK-03][SV3] Thiết kế Sitemap 4 vai trò, Design Tokens, Trang Design Showcase & Bộ 8 hình minh họa SVG | `feature/docs-and-design` |
| #4 | Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách | `TASK-04` | **SV2** | [Bước 2 - TASK-04][SV2] Xây dựng db.json (14 collections), Máy chủ REST server.py & Lớp js/api.js chế độ kép | `feature/mock-api-and-data` |
| #5 | Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách | `TASK-05` | **SV3** | [Bước 2 - TASK-05][SV3] Xây dựng Design System CSS v2.0 rộng thoáng (1580px), Dark Mode, Responsive & App Shell js/main.js | `feature/design-system-and-ai` |
| #6 | Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách | `TASK-06` | **SV1** | [Bước 2 - TASK-06][SV1] Hiện thực Cụm 3 màn hình Khách: Trang chủ, Xem mô phỏng mẫu & Góp ý chủ đề (+1 Upvote) | `feature/visitor-and-shared-screens` |
| #7 | Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu | `TASK-07` | **SV3** | [Bước 3 - TASK-07][SV3] Hiện thực Lớp Xác thực RBAC (Chống Brute-Force) & Cụm 8 màn hình Dùng chung | `feature/visitor-and-shared-screens` |
| #8 | Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu | `TASK-08` | **SV1** | [Bước 3 - TASK-08][SV1] Hiện thực Dashboard Sinh viên (Biểu đồ vòng SVG, Cờ CTF) & Trình đọc Bài giảng Chế độ Rộng | `feature/student-learning-modules` |
| #9 | Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu | `TASK-09` | **SV2** | [Bước 3 - TASK-09][SV2] Biên soạn Nội dung Chuyên sâu 10 Bài giảng Đại học ATTT (Sơ đồ, Bảng so sánh, Code Diff & Mini-Quiz) | `feature/interactive-labs-and-ui-v2` |
| #10 | Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp | `TASK-10` | **SV1** | [Bước 4 - TASK-10][SV1] Xây dựng Phòng Thực hành Khai thác Lỗ hổng Trực tiếp (6 Live Sandbox Targets + Cờ CTF FLAG) | `feature/interactive-labs-and-ui-v2` |
| #11 | Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp | `TASK-11` | **SV1** | [Bước 4 - TASK-11][SV1] Xây dựng Bài tập Nhận thức Bảo mật (Link Inspector) & Cẩm nang Phòng thủ / Flashcard 3D / Minigame 60s | `feature/student-learning-modules` |
| #12 | Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp | `TASK-12` | **SV2** | [Bước 4 - TASK-12][SV2] Xây dựng Crypto & Auth Lab (AES-256-GCM thật, Caesar, Chữ ký số, SHA-256 Avalanche & Ma trận MFA) | `feature/student-learning-modules` |
| #13 | Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên | `TASK-13` | **SV2** | [Bước 5 - TASK-13][SV2] Hiện thực Phân hệ Giảng viên: Dashboard Lớp, Xây tình huống mô phỏng & Xây bài tập nhận thức / bài giảng | `feature/teacher-management-modules` |
| #14 | Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên | `TASK-14` | **SV2** | [Bước 5 - TASK-14][SV2] Hiện thực Màn hình Chấm bài & Phản hồi (`teacher-grading.html`) kết nối Thông báo tự động SV ↔ GV | `feature/teacher-management-modules` |
| #15 | Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên | `TASK-15` | **SV3** | [Bước 5 - TASK-15][SV3] Hiện thực Phân tích Năng lực Lớp (Xuất CSV) & Cụm 3 màn hình Quản trị viên (Audit Log, Users, Policies) | `feature/admin-system-modules` |
| #16 | Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành | `TASK-16` | **SV3** | [Bước 6 - TASK-16][SV3] Tích hợp 3 Trợ lý AI Mô phỏng (AI-1, AI-2, AI-3) kèm Trải nghiệm AI Lỗi/Thiếu dữ liệu & Nhật ký aiTutorLogs | `feature/design-system-and-ai` |
| #17 | Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành | `TASK-17` | **SV3** | [Bước 6 - TASK-17][SV3] Kiểm thử Tích hợp Đa trình duyệt, Bao phủ Trạng thái, An toàn XSS & Responsive Mobile 375px | `feature/qa-verification-and-readme` |
| #18 | Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành | `TASK-18` | **SV1** | [Bước 6 - TASK-18][SV1] Hoàn thiện README, Báo cáo AI Usage Disclosure, Đồng bộ GitHub & Quay Video OBS Bảo vệ | `main` |

---

## Chi tiết Nội dung Từng Issue (Sẵn sàng sao chép / đồng bộ GitHub)

### Issue #1: [Bước 1 - TASK-01][SV1] Phân tích đề tài BTL-24, hành trình người dùng & Wireframe Attack Simulation / Security Awareness
> **Labels:** `SV1`, `Step-1-Design`, `documentation`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup
- **Mã công việc:** `TASK-01`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `feature/docs-and-design` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện tài liệu phân tích ngữ cảnh, vấn đề P1–P4, mục tiêu O1–O7, hành trình 4 vai trò theo đề cương BTL-24 và bản thiết kế Wireframe Desktop + Mobile cho 2 màn hình điểm nhấn cốt lõi.

## 📂 Tệp & Màn hình Liên quan
- `docs/project-proposal.md`
- `design/mockups/attack-sim-wireframe.svg`
- `design/mockups/awareness-quiz-wireframe.svg`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Biên soạn đầy đủ `docs/project-proposal.md` bám sát Mục 01–07 của BTL-24 (Lĩnh vực, Tóm tắt, Ngữ cảnh, P1–P4, O1–O7, 4 Vai trò, Hành trình tổng quát).
- [ ] Thiết kế Wireframe Desktop (1280px) & Mobile (375px) cho **Attack Simulation Canvas** (`design/mockups/attack-sim-wireframe.svg`).
- [ ] Thiết kế Wireframe Desktop & Mobile cho **Security Awareness Quiz** (`design/mockups/awareness-quiz-wireframe.svg`).
- [ ] Đảm bảo bố cục thể hiện rõ công tắc Lỗ hổng vs Phòng thủ, Link Inspector và vùng AI hỗ trợ.
- [ ] Tạo PR vào nhánh `dev` và gửi SV2/SV3 review trước khi bước sang lập trình.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `Mở trình bày ở Bước (2) trong chuỗi video SV1-01..SV1-07`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Giải thích rõ 4 vấn đề P1–P4 môn An toàn thông tin và lý do thiết kế tách đôi khung Tấn công/Phòng thủ trên Wireframe.

---

### Issue #2: [Bước 1 - TASK-02][SV2] Lập Bảng kiểm kê 25 màn hình nghiệp vụ, Ma trận CRUD & Thiết kế Schema dữ liệu ATTT
> **Labels:** `SV2`, `Step-1-Design`, `documentation`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup
- **Mã công việc:** `TASK-02`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/docs-and-design` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Khởi tạo bảng kiểm kê đầy đủ toàn bộ 25 màn hình nghiệp vụ (Khách, Sinh viên, Giảng viên, Quản trị viên, Dùng chung) kèm cột CRUD, trạng thái bao phủ, Definition of Done (DoD) và cấu trúc thực thể dữ liệu theo Mục 08–10.

## 📂 Tệp & Màn hình Liên quan
- `docs/screen-list.md`
- `db.json (đặc tả schema 14 thực thể)`
- `assets/data/glossary.json`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Lập bảng kiểm kê đầy đủ 25 màn hình + 1 trang Design Showcase trong `docs/screen-list.md` đúng tên tệp quy định.
- [ ] Ánh xạ rõ quyền CRUD (`C/R/U/D`, thay Xóa bằng Vô hiệu hóa/Lưu trữ/Đóng) cho từng màn hình.
- [ ] Liệt kê đủ 10+ thực thể dữ liệu cốt lõi (`users`, `courses`, `chapters`, `lessons`, `attackScenarios`, `awarenessQuestions`, `cryptoLabs`, `submissions`, `passwordPolicies`, `aiTutorLogs`, `topicFeedbacks`, `notifications`, `auditLogs`, `modulePermissions`).
- [ ] Chuẩn bị kho thuật ngữ Flashcard, Minigame 60s, Checklist phòng thủ & Playbook 6 bước PICERL trong `assets/data/glossary.json`.
- [ ] Cập nhật DoD 11 tiêu chí hoàn thành cho từng màn hình.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-00-screen-inventory-and-schema.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Chứng minh nguyên tắc 'Độ đầy đủ nghiệp vụ > Số lượng giao diện' và giải thích mối quan hệ khóa ngoại (`chapterId`, `userId`) giữa các collection.

---

### Issue #3: [Bước 1 - TASK-03][SV3] Thiết kế Sitemap 4 vai trò, Design Tokens, Trang Design Showcase & Bộ 8 hình minh họa SVG
> **Labels:** `SV3`, `Step-1-Design`, `documentation`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 1: Phân tích, Kiểm kê & Thiết kế Mockup
- **Mã công việc:** `TASK-03`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/docs-and-design` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Xây dựng bộ nhận diện hình ảnh trực quan cho SecureLearn gồm Logo khiên bảo mật, Sitemap 4 vai trò, trang trưng bày Mockup phục vụ quay OBS và 8 sơ đồ kỹ thuật SVG chuyên ngành An toàn thông tin.

## 📂 Tệp & Màn hình Liên quan
- `design/figma-link.txt`
- `design/mockups/sitemap-userflow.svg`
- `design/mockups/design-showcase.html`
- `assets/icons/logo.svg`
- `assets/images/*.svg (8 sơ đồ kỹ thuật ATTT)`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Thiết kế `assets/icons/logo.svg` và sơ đồ trang `design/mockups/sitemap-userflow.svg`.
- [ ] Xây dựng trang `design/mockups/design-showcase.html` tổng hợp bảng màu Design Tokens, Sitemap, Wireframes & 4 trạng thái chuẩn.
- [ ] Thiết kế đủ 8 hình ảnh sơ đồ SVG tiếng Việt trong `assets/images/`: `hero-cyber-lab.svg`, `cia-triad-diagram.svg`, `crypto-sym-asym.svg`, `hash-avalanche-mfa.svg`, `sqli-exploit-diagram.svg`, `xss-csrf-diagram.svg`, `phishing-bruteforce-diagram.svg`, `defense-picerl-diagram.svg`.
- [ ] Ghi rõ bảng màu & breakpoints trong `design/figma-link.txt`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-00-design-system-and-svg.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Giải thích ý nghĩa bảng màu ngữ nghĩa bảo mật (Xanh dương hệ thống, Xanh ngọc phòng thủ, Vàng nghi ngờ, Đỏ tấn công, Tím AI).

---

### Issue #4: [Bước 2 - TASK-04][SV2] Xây dựng db.json (14 collections), Máy chủ REST server.py & Lớp js/api.js chế độ kép
> **Labels:** `SV2`, `Step-2-Core`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách
- **Mã công việc:** `TASK-04`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/mock-api-and-data` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện tầng dữ liệu giả lập chuẩn JSON Server kết hợp máy chủ Python REST không phụ thuộc ngoài và bộ chuyển đổi tự động sang LocalStorage để chạy mượt cả trên Live Server lẫn `python server.py`.

## 📂 Tệp & Màn hình Liên quan
- `db.json`
- `server.py`
- `js/api.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Tạo `db.json` hợp lệ 100% JSON với 14 collection (6–10 bản ghi thực tế mỗi collection, có tài khoản `disabled` và đủ trạng thái bài nộp `pending`/`passed`/`failed`).
- [ ] Viết `server.py` phục vụ tệp tĩnh và đầy đủ REST CRUD `/api/<entity>`, `/api/<entity>/<id>` (`GET/POST/PUT/PATCH/DELETE`), lọc `?q=`, `POST /api/_reset` và redirect URL tắt.
- [ ] Viết `js/api.js` tự phát hiện chế độ REST `/api` vs dự phòng `fetch('db.json') + LocalStorage` (`securelearn_db_v2`).
- [ ] Xây dựng hàm `escapeHtml()` trong `js/api.js` chống lỗ hổng XSS khi hiển thị payload tấn công ra DOM.
- [ ] Hỗ trợ ghi đè trạng thái kiểm thử `uiState` (`normal | loading | empty | error`).

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-00-mock-api-and-db.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Chứng minh trực tiếp gọi `POST /api/topicFeedbacks`, `PATCH`, `DELETE`, `POST /api/_reset` và giải thích cách `escapeHtml()` ngăn tự dính XSS.

---

### Issue #5: [Bước 2 - TASK-05][SV3] Xây dựng Design System CSS v2.0 rộng thoáng (1580px), Dark Mode, Responsive & App Shell js/main.js
> **Labels:** `SV3`, `Step-2-Core`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách
- **Mã công việc:** `TASK-05`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/design-system-and-ai` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Xây dựng bộ giao diện hiện đại, rộng rãi, hỗ trợ Sáng/Tối, Responsive 4 mốc (`1200/992/768/480px`), khung điều hướng đồng nhất theo vai trò và Thanh QA Demo Bar cho mọi trang.

## 📂 Tệp & Màn hình Liên quan
- `css/style.css`
- `css/responsive.css`
- `js/main.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Thiết kế `css/style.css` với Design Tokens (`--bg`, `--surface`, `--primary`, `--safe`, `--warn`, `--danger`, `--ai`), Header kính mờ, nền cyber-grid, mở rộng `--shell-max: 1580px` & `.sl-container: 1460px`.
- [ ] Xây dựng component chuyên dụng: `.browser-window`, `.terminal-window`, `.flag-banner`, `.payload-chip`, `.lesson-layout` (hỗ trợ `.is-expanded`), `.code-diff-grid`, `.flashcard-scene` 3D.
- [ ] Viết `css/responsive.css` dùng `minmax(0, 1fr)` trên mọi lưới mobile đảm bảo **0 tràn ngang ở `375x812`** và hỗ trợ `@media print`.
- [ ] Xây dựng `js/main.js`: tự dựng Header/Sidebar/Footer theo vai trò, đổi Dark/Light Mode, `showToast`, `openModal`, `validateForm`, `renderLoadingState`/`renderEmptyState`/`renderErrorState`, và Thanh **🛠️ Demo QA**.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-00-design-system-and-shell.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Thử đổi trực tiếp biến màu `--primary` trong `:root` hoặc chuyển bố cục Table sang Card Grid trong 2 phút khi bảo vệ.

---

### Issue #6: [Bước 2 - TASK-06][SV1] Hiện thực Cụm 3 màn hình Khách: Trang chủ, Xem mô phỏng mẫu & Góp ý chủ đề (+1 Upvote)
> **Labels:** `SV1`, `Step-2-Core`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 2: Hạ tầng Dữ liệu Mock API, CSS v2.0 & Màn hình Khách
- **Mã công việc:** `TASK-06`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `feature/visitor-and-shared-screens` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện toàn bộ hành trình trải nghiệm cho vai trò Khách (Visitor): khám phá khóa học, thử đo Entropy mật khẩu, tương tác mô phỏng mẫu Phishing/Brute-Force và đề xuất/bình chọn chủ đề bảo mật mới.

## 📂 Tệp & Màn hình Liên quan
- `index.html`
- `pages/visitor/visitor-attack-preview.html`
- `pages/visitor/visitor-topic-feedback.html`
- `js/modules/visitor.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Trang chủ `index.html`: Hero kèm hình minh họa `hero-cyber-lab.svg`, widget đo Entropy mật khẩu trực tiếp, 4 KPI động từ API, 4 trụ cột sáng tạo, bộ lọc chương học theo khóa học và nút chọn nhanh 4 vai trò.
- [ ] Trang `visitor-attack-preview.html`: Cho phép Khách tương tác trực tiếp Live Sandbox mẫu (Phishing & Brute-Force) + điều khiển tiến/lùi từng bước và CTA đăng nhập mở khóa 6 lab.
- [ ] Trang `visitor-topic-feedback.html`: Biểu mẫu đề xuất chủ đề có kiểm tra hợp lệ (`authorName`, `authorEmail`, `title >= 6`, `description >= 15`), tìm kiếm/lọc danh mục & trạng thái, nút bình chọn `+1 Upvote` (`PATCH`).
- [ ] Đảm bảo đủ 3 trạng thái Loading / Empty / Error trên cả 3 màn hình.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV1-01-index.mp4, SV1-02-visitor-preview.mp4, SV1-03-visitor-feedback.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo gửi góp ý chủ đề mới, bấm Upvote `+1`, tải lại trang chứng minh dữ liệu lưu bền vững qua Mock API.

---

### Issue #7: [Bước 3 - TASK-07][SV3] Hiện thực Lớp Xác thực RBAC (Chống Brute-Force) & Cụm 8 màn hình Dùng chung
> **Labels:** `SV3`, `Step-3-Auth-Lessons`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu
- **Mã công việc:** `TASK-07`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/visitor-and-shared-screens` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Xây dựng đầy đủ hệ thống đăng nhập, đăng ký kiểm tra chính sách mật khẩu, khôi phục OTP 3 bước, quản lý hồ sơ/cài đặt 2FA, trung tâm thông báo và trang phân quyền 403/404.

## 📂 Tệp & Màn hình Liên quan
- `js/auth.js`
- `js/modules/shared.js`
- `pages/shared/login.html`
- `pages/shared/register.html`
- `pages/shared/forgot-password.html`
- `pages/shared/profile.html`
- `pages/shared/settings.html`
- `pages/shared/notifications.html`
- `pages/shared/403.html`
- `pages/shared/404.html`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Viết `js/auth.js`: đăng nhập theo `users`, chặn tài khoản `status === 'disabled'`, mô phỏng khóa tạm 15s sau 5 lần nhập sai liên tiếp (Anti-Brute-Force), `requireRole()` chuyển hướng về `403.html`.
- [ ] `login.html`: Form đăng nhập + 3 nút Demo 1-Click (Sinh viên / Giảng viên / Admin) + danh sách tài khoản mẫu.
- [ ] `register.html`: Kiểm tra trùng email và đối chiếu mật khẩu trực tiếp theo chính sách đang bật trong `passwordPolicies`.
- [ ] `forgot-password.html`: Quy trình 3 bước Email → Mã OTP 6 số sandbox → Đặt mật khẩu mới lưu vào `users`.
- [ ] `profile.html`, `settings.html` (Dark Mode, 2FA TOTP mô phỏng, Xuất/Reset DB), `notifications.html` (lọc, đánh dấu đã đọc, lưu trữ), `403.html` & `404.html`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-01-login.mp4 .. SV3-08-error-pages.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo nhập sai mật khẩu 5 lần để kích hoạt khóa tạm 15s, đăng nhập tài khoản `khoa.dv@e.tlu.edu.vn` để thấy trạng thái bị vô hiệu hóa.

---

### Issue #8: [Bước 3 - TASK-08][SV1] Hiện thực Dashboard Sinh viên (Biểu đồ vòng SVG, Cờ CTF) & Trình đọc Bài giảng Chế độ Rộng
> **Labels:** `SV1`, `Step-3-Auth-Lessons`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu
- **Mã công việc:** `TASK-08`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `feature/student-learning-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Xây dựng trung tâm học tập cá nhân trực quan cho Sinh viên và trình đọc giáo trình rộng rãi có nút ẩn/hiện mục lục, hiển thị hình ảnh SVG, bảng so sánh, code diff, Mini-Quiz và ghi chú cá nhân.

## 📂 Tệp & Màn hình Liên quan
- `pages/student/student-dashboard.html`
- `pages/student/student-lessons.html`
- `js/modules/student-dashboard.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] `student-dashboard.html`: 4 KPI (Tiến độ %, Điểm TB, Cờ CTF `X/6`, Lượt hỏi AI), Biểu đồ vòng tròn tiến độ SVG, 6 thẻ lối tắt vào 6 Live Exploit Labs và bảng lịch sử bài nộp + nhận xét Giảng viên.
- [ ] `student-lessons.html`: Nút **↔️ Chế độ Đọc Rộng** ẩn/hiện mục lục trái, lọc bài giảng theo chương & từ khóa, thanh tiến độ hoàn thành.
- [ ] Hiển thị đầy đủ Mục tiêu, Hình sơ đồ SVG lớn, các mục lý thuyết, Bảng đối chiếu, Khung Code Lỗi vs Code An toàn, Case Study thực tế, Mini-Quiz tự chấm ngay tại chỗ.
- [ ] Lưu ghi chú cá nhân từng bài (`localStorage`), nút Đánh dấu hoàn thành bài giảng (`PATCH users/:id`), nút nhảy thẳng sang Phòng Thực hành tương ứng và điều hướng Bài trước/Bài tiếp.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV1-04-student-dashboard-and-lessons.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo bật Chế độ Đọc Rộng, trả lời Mini-Quiz cuối bài và bấm chuyển thẳng từ Bài 4.1 sang Phòng Thực hành SQL Injection.

---

### Issue #9: [Bước 3 - TASK-09][SV2] Biên soạn Nội dung Chuyên sâu 10 Bài giảng Đại học ATTT (Sơ đồ, Bảng so sánh, Code Diff & Mini-Quiz)
> **Labels:** `SV2`, `Step-3-Auth-Lessons`, `documentation`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 3: Xác thực RBAC, Màn hình Dùng chung & Bài giảng Chuyên sâu
- **Mã công việc:** `TASK-09`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/interactive-labs-and-ui-v2` → PR vào `dev` → `main`
- **Mức ưu tiên:** Trung bình

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Xây dựng kho nội dung học thuật chi tiết cho 3 khóa học, 6 chương và trọn bộ 10 bài giảng sát giáo trình An toàn thông tin đại học để sinh viên tự học sâu trước khi vào Lab.

## 📂 Tệp & Màn hình Liên quan
- `db.json (courses, chapters, 10 lessons chuyên sâu)`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Chương 1–2 (Bài 1.1, 2.1, 2.2): Tam giác CIA & Rủi ro, Mã hóa Đối xứng AES vs Bất đối xứng RSA & Mã hóa lai TLS, Chữ ký số & PKI.
- [ ] Chương 3 (Bài 3.1, 3.2): Hàm băm SHA-256, Hiệu ứng Tuyết lở, Salting Argon2id/bcrypt, Entropy NIST SP 800-63B & so sánh SMS/TOTP/FIDO2.
- [ ] Chương 4 (Bài 4.1, 4.2): Giải phẫu SQL Injection (Auth Bypass + UNION SELECT) vs Prepared Statement; Stored/Reflected XSS & CSRF vs Output Encoding/CSP/HttpOnly/Token.
- [ ] Chương 5–6 (Bài 5.1, 5.2, 6.1): Nhận diện Phishing/Typosquatting/SPF-DKIM-DMARC, Brute-Force/Credential Stuffing vs Rate-Limit 429, Phòng thủ chiều sâu & 6 bước PICERL.
- [ ] Mỗi bài giảng gắn đúng `diagram` SVG, `objectives`, `sections`, `caseStudy`, `miniQuiz` và `practiceLink`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-01-curriculum-content.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Kiểm chứng tính chính xác học thuật: phân biệt rạch ròi Mã hóa vs Hàm băm, Ký số bằng Private Key vs Mã hóa bằng Public Key.

---

### Issue #10: [Bước 4 - TASK-10][SV1] Xây dựng Phòng Thực hành Khai thác Lỗ hổng Trực tiếp (6 Live Sandbox Targets + Cờ CTF FLAG)
> **Labels:** `SV1`, `Step-4-Live-Labs`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp
- **Mã công việc:** `TASK-10`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `feature/interactive-labs-and-ui-v2` → PR vào `dev` → `main`
- **Mức ưu tiên:** Rất cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Điểm nhấn sáng tạo số 1 của môn ATTT: Cho phép sinh viên trực tiếp gõ/chọn payload tấn công vào 6 ứng dụng mục tiêu giả lập (Mini-Browser + Live Backend Console), thấy kết quả khai thác ngay lập tức và kiểm chứng chặn đứng khi bật bản vá phòng thủ.

## 📂 Tệp & Màn hình Liên quan
- `pages/student/student-attack-sim.html`
- `js/modules/live-exploit-engine.js`
- `js/modules/attack-sim.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] **Lab 1 — SQL Injection (`TLU-Bank`):** 2 thử thách trực tiếp (Auth Bypass `' OR '1'='1' --` & `UNION SELECT` đổ bảng ẩn `admin_vault`), SQL Query Inspector tô màu phần tiêm nhiễm thời gian thực vs Prepared Statement (`?`).
- [ ] **Lab 2 — Stored XSS (`Diễn đàn lớp học`):** Đăng payload `<script>`/`<img onerror>` → bật cảnh báo Sandbox + Attacker Webhook bắt `gv_sess` Cookie vs `escapeHtml + CSP + HttpOnly`.
- [ ] **Lab 3 — Brute-Force (`Hydra-Sim`):** Chạy từ điển mật khẩu tự động từng dòng trên Terminal → bẻ khóa thành công vs Rate-Limit `HTTP 429` sau lần thứ 5.
- [ ] **Lab 4 — Phishing (`Evilginx-Sim`):** Soi `SPF=FAIL` & thử nhập tài khoản/OTP vào trang giả xem C2 thu thập real-time vs `FIDO2 Origin Check`.
- [ ] **Lab 5 — CSRF (`Ví điện tử 2 Tab`):** Kích hoạt form ẩn trừ số dư `10.000.000 đ → 5.000.000 đ` vs `403 Anti-CSRF Token + SameSite=Strict`.
- [ ] **Lab 6 — MitM (`Wireshark-Sim`):** Bắt gói tin Wi-Fi công cộng soi bản rõ `HTTP` vs bản mã `TLSv1.3`.
- [ ] Bảng tiến độ chinh phục cờ `🚩 FLAG{...}` (6 cờ), 3 Tab xem (Live Sandbox / Sơ đồ SVG & Code Diff / Luồng 5 nút từng bước), tích hợp AI-3 và form nộp báo cáo vào `submissions`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV1-05-live-exploit-sandbox.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo trực tiếp khai thác SQLi vượt đăng nhập nhận `FLAG{SQLI_AUTH_BYPASS_2026}`, sau đó gạt sang chế độ Đã vá Phòng thủ chạy lại đúng payload đó chứng minh bị chặn!

---

### Issue #11: [Bước 4 - TASK-11][SV1] Xây dựng Bài tập Nhận thức Bảo mật (Link Inspector) & Cẩm nang Phòng thủ / Flashcard 3D / Minigame 60s
> **Labels:** `SV1`, `Step-4-Live-Labs`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp
- **Mã công việc:** `TASK-11`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `feature/student-learning-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện Điểm nhấn sáng tạo số 2 & số 4: Rèn phản xạ nhận diện email/liên kết lừa đảo qua hộp thư giả lập và củng cố kiến thức ôn thi qua Flashcard 3D, Minigame bấm giờ và Checklist PICERL.

## 📂 Tệp & Màn hình Liên quan
- `pages/student/student-security-awareness.html`
- `js/modules/awareness.js`
- `pages/student/student-defense-guide.html`
- `js/modules/defense-guide.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] `student-security-awareness.html`: Hộp thư Email giả lập (10 tình huống thật), nút **🔍 Soi URL đích thật (Link Inspector)**, hiển thị tệp đính kèm nguy hiểm (`.pdf.exe`), sơ đồ tham khảo `phishing-bruteforce-diagram.svg`.
- [ ] 3 nút phân loại **An toàn / Nghi ngờ / Nguy hiểm**, checklist chọn Red Flags, 2 chế độ (Luyện tập xem giải thích ngay vs Nộp bài chấm điểm), lưu nháp (`localStorage`), nộp bài vào `submissions` và tích hợp AI-2.
- [ ] `student-defense-guide.html`: 3 Tab — (1) Thẻ **Flashcard 3D lật mặt** lọc theo chương + **Minigame Đố nhanh 60 giây** lưu kỷ lục; (2) **Checklist Phòng thủ 4 nhóm** lưu tiến độ %; (3) **Playbook 6 bước PICERL**.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV1-06-security-awareness.mp4, SV1-07-defense-flashcard.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Chứng minh sinh viên nộp bài trên Security Awareness xong chuyển sang vai Giảng viên sẽ thấy bài nộp hiện ngay trong hàng chờ chấm.

---

### Issue #12: [Bước 4 - TASK-12][SV2] Xây dựng Crypto & Auth Lab (AES-256-GCM thật, Caesar, Chữ ký số, SHA-256 Avalanche & Ma trận MFA)
> **Labels:** `SV2`, `Step-4-Live-Labs`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 4: Điểm nhấn Sáng tạo — Phòng Thực hành Khai thác Trực tiếp
- **Mã công việc:** `TASK-12`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/student-learning-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện Điểm nhấn sáng tạo số 3: Biến kiến thức mật mã & xác thực trừu tượng thành phòng thí nghiệm tương tác trực tiếp sử dụng Web Crypto API thật ngay trên trình duyệt.

## 📂 Tệp & Màn hình Liên quan
- `pages/student/student-crypto-auth.html`
- `js/modules/crypto-lab.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Tab 1 — Sơ đồ `crypto-sym-asym.svg`, **Mã hóa & Giải mã AES-256-GCM thật** (`crypto.subtle` hiện Key 256-bit, IV 96-bit, Ciphertext Hex), Dịch chuyển Caesar, Ký số RSA & giả lập sửa 1 ký tự làm hỏng chữ ký.
- [ ] Tab 1 — **Hàm băm SHA-256 thật** so sánh 2 chuỗi khác 1 ký tự tính chính xác `% bit` Hiệu ứng Tuyết lở (Avalanche Effect) + nút ghép Salt ngẫu nhiên chống Rainbow Table.
- [ ] Tab 2 — **Cây kiểm định Mật khẩu** đối chiếu trực tiếp `passwordPolicies` đang kích hoạt từ Mock API, tính Entropy (bits), thời gian bẻ khóa & tích hợp **AI-1 Password Guidance**.
- [ ] Tab 3 — **Ma trận Xác thực Đa yếu tố (MFA Matrix)** chấm điểm chống chịu trước 5 kịch bản tấn công + nút Lưu & Nộp kết quả Lab vào `submissions`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-02-crypto-auth-lab.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo ký số một giao dịch, bấm 'Giả lập sửa lén 1 ký tự' rồi bấm Xác minh để giảng viên thấy ngay cảnh báo chữ ký không hợp lệ.

---

### Issue #13: [Bước 5 - TASK-13][SV2] Hiện thực Phân hệ Giảng viên: Dashboard Lớp, Xây tình huống mô phỏng & Xây bài tập nhận thức / bài giảng
> **Labels:** `SV2`, `Step-5-Teacher-Admin`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên
- **Mã công việc:** `TASK-13`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/teacher-management-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Cung cấp bộ công cụ đầy đủ CRUD cho Giảng viên xây dựng học liệu ATTT; mọi kịch bản, câu hỏi nhận thức và bài giảng mới tạo đều xuất hiện ngay lập tức ở giao diện Sinh viên.

## 📂 Tệp & Màn hình Liên quan
- `pages/teacher/teacher-dashboard.html`
- `pages/teacher/teacher-attack-scenario-build.html`
- `pages/teacher/teacher-exercise-build.html`
- `js/modules/teacher.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] `teacher-dashboard.html`: 4 KPI lớp học, tiến độ hoàn thành theo 6 chương, bảng bài nộp chờ chấm mới nhất (bấm sang đúng bài đó để chấm) và cảnh báo sinh viên chưa đạt.
- [ ] `teacher-attack-scenario-build.html`: Tìm kiếm/lọc kịch bản, Form Tạo/Sửa kịch bản tấn công & danh sách các bước diễn biến có validation, nút **✨ AI-3 gợi ý code phòng thủ**, nút **Vô hiệu hóa / Kích hoạt**.
- [ ] `teacher-exercise-build.html`: 2 Tab quản lý CRUD `awarenessQuestions` (Tạo/Sửa/Vô hiệu hóa câu hỏi email/URL lừa đảo kèm đáp án & giải thích) và `lessons` (Thêm mới & Lưu trữ/Khôi phục bài giảng).

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-03-teacher-dashboard-and-builders.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo Giảng viên tạo 1 câu hỏi Phishing mới trên `teacher-exercise-build.html`, chuyển sang Sinh viên mở `student-security-awareness.html` chứng minh câu hỏi mới xuất hiện ngay!

---

### Issue #14: [Bước 5 - TASK-14][SV2] Hiện thực Màn hình Chấm bài & Phản hồi (`teacher-grading.html`) kết nối Thông báo tự động SV ↔ GV
> **Labels:** `SV2`, `Step-5-Teacher-Admin`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên
- **Mã công việc:** `TASK-14`
- **Người phụ trách chính:** **SV2**
- **Nhánh Git đề xuất:** `feature/teacher-management-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Khép kín vòng đời nghiệp vụ nộp bài – chấm điểm – phản hồi: Giảng viên duyệt bài nộp của sinh viên, nhập điểm 0–100, duyệt Đạt/Chưa đạt và tự động bắn thông báo tới tài khoản Sinh viên.

## 📂 Tệp & Màn hình Liên quan
- `pages/teacher/teacher-grading.html`
- `js/modules/teacher.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Danh sách bài nộp `submissions` hỗ trợ tìm kiếm theo tên/MSSV/tên bài và lọc theo trạng thái (`Tất cả`, `Đang chờ`, `Đạt`, `Chưa đạt`).
- [ ] Khung xem chi tiết bài làm (tóm tắt kết quả, ghi chú của sinh viên) và form chấm điểm có kiểm tra hợp lệ (`0 <= score <= 100`, nhận xét >= 8 ký tự).
- [ ] Nút chèn nhanh mẫu nhận xét sư phạm ATTT.
- [ ] Khi lưu chấm điểm (`PATCH submissions/:id`), tự động tạo bản ghi mới trong `notifications` (`POST notifications`) gửi tới đúng `userId` của sinh viên đó.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV2-04-teacher-grading.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo luồng end-to-end: SV nộp bài → GV chấm 95/100 (Đạt) → Chuyển lại vai SV thấy ngay chuông thông báo `+1` và điểm cập nhật trên Dashboard SV.

---

### Issue #15: [Bước 5 - TASK-15][SV3] Hiện thực Phân tích Năng lực Lớp (Xuất CSV) & Cụm 3 màn hình Quản trị viên (Audit Log, Users, Policies)
> **Labels:** `SV3`, `Step-5-Teacher-Admin`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 5: Phân hệ Giảng viên, Chấm bài & Quản trị viên
- **Mã công việc:** `TASK-15`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/admin-system-modules` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Hoàn thiện góc nhìn quản trị & báo cáo phân tích: thống kê năng lực bảo mật cả lớp xuất CSV, quản lý tài khoản/phân quyền có ghi Audit Log và cấu hình tập trung chính sách mật khẩu / kịch bản mẫu.

## 📂 Tệp & Màn hình Liên quan
- `pages/teacher/teacher-class-analysis.html`
- `pages/admin/admin-dashboard.html`
- `pages/admin/admin-user-management.html`
- `pages/admin/admin-scenario-config.html`
- `js/modules/admin.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] `teacher-class-analysis.html`: Biểu đồ năng lực trung bình theo chương, hộp điểm mù bảo mật lớp, bảng xếp hạng sinh viên, xuất báo cáo CSV (UTF-8 BOM) & In báo cáo.
- [ ] `admin-dashboard.html`: 4 KPI toàn hệ thống, biểu đồ cơ cấu vai trò, bảng Nhật ký Kiểm toán Bảo mật (`auditLogs`) và danh sách góp ý chủ đề mới từ Khách.
- [ ] `admin-user-management.html`: CRUD tài khoản (`users`) với lọc vai trò/trạng thái, kiểm tra trùng email, khóa/mở khóa tài khoản (chặn tự khóa chính Admin đang đăng nhập) kèm ghi `auditLogs`.
- [ ] `admin-scenario-config.html`: 4 Tab — Cấu hình quyền Khách xem thử kịch bản, Quản lý & kích hoạt `passwordPolicies` toàn hệ thống, Quản lý Khóa học/Chương, và Ma trận phân quyền `modulePermissions`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-09-class-analysis.mp4, SV3-10-admin-dashboard.mp4, SV3-11-admin-users.mp4, SV3-12-admin-config.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Demo Admin kích hoạt chính sách mật khẩu 14 ký tự rồi mở trang `register.html` hoặc `student-crypto-auth.html` chứng minh chính sách mới lập tức có hiệu lực!

---

### Issue #16: [Bước 6 - TASK-16][SV3] Tích hợp 3 Trợ lý AI Mô phỏng (AI-1, AI-2, AI-3) kèm Trải nghiệm AI Lỗi/Thiếu dữ liệu & Nhật ký aiTutorLogs
> **Labels:** `SV3`, `Step-6-AI-QA-OBS`, `enhancement`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành
- **Mã công việc:** `TASK-16`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/design-system-and-ai` → PR vào `dev` → `main`
- **Mức ưu tiên:** Trung bình

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Triển khai trọn vẹn Mục 12 (tùy chọn nâng cao) cùng nguyên tắc kiểm soát AI tại Mục §: `Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save`.

## 📂 Tệp & Màn hình Liên quan
- `js/ai-assistant.js`
- `js/modules/crypto-lab.js`
- `js/modules/awareness.js`
- `js/modules/attack-sim.js`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] **AI-1 (`analyzePasswordWithAI`):** Đánh giá độ mạnh mật khẩu theo Entropy & chính sách, sinh gợi ý cải thiện + Passphrase mẫu tại `student-crypto-auth.html`.
- [ ] **AI-2 (`explainAttackWithAI`):** Phân tích ngữ nghĩa email/SMS/payload nhận diện loại mối đe dọa, độ tin cậy, dấu hiệu & phòng thủ tại `student-security-awareness.html`.
- [ ] **AI-3 (`recommendDefensesWithAI`):** Đề xuất biện pháp phòng thủ đa lớp tại `student-attack-sim.html` và `teacher-attack-scenario-build.html`.
- [ ] Hỗ trợ đầy đủ **Trạng thái AI thất bại / thiếu dữ liệu** kèm nút *Thử lại / Dùng thủ công / Bỏ qua* và ghi nhận quyết định người dùng (`accepted`/`edited`/`rejected`) vào `aiTutorLogs`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-13-ai-assistants-and-fallback.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Bấm nút 'Test AI lỗi' / 'Test AI thiếu dữ liệu' trong video OBS để chứng minh trải nghiệm fallback khi AI không chắc chắn.

---

### Issue #17: [Bước 6 - TASK-17][SV3] Kiểm thử Tích hợp Đa trình duyệt, Bao phủ Trạng thái, An toàn XSS & Responsive Mobile 375px
> **Labels:** `SV3`, `Step-6-AI-QA-OBS`, `bug`, `accessibility`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành
- **Mã công việc:** `TASK-17`
- **Người phụ trách chính:** **SV3**
- **Nhánh Git đề xuất:** `feature/qa-verification-and-readme` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Đảm bảo chất lượng toàn dự án trước khi phát hành lên nhánh `main`: 0 lỗi JavaScript Console, 0 liên kết gãy, 0 tràn ngang trên màn hình điện thoại `375x812` và toàn bộ trạng thái nghiệp vụ hoạt động đúng.

## 📂 Tệp & Màn hình Liên quan
- `Toàn bộ 26 tệp HTML`
- `css/style.css`
- `css/responsive.css`
- `js/api.js`
- `server.py`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Kiểm tra đủ 26 tệp HTML + 8 tệp SVG tồn tại đúng vị trí, trả HTTP 200 và **0 broken links**.
- [ ] Kiểm thử REST API (`GET/POST/PATCH/DELETE/_reset`) và chế độ dự phòng `LocalStorage` khi mở qua VS Code Live Server.
- [ ] Kiểm thử toàn bộ trạng thái qua Thanh **🛠️ Demo QA**: `Đang tải (Loading)`, `Rỗng (Empty)`, `Lỗi API (Error + nút Thử lại)`, `Vô hiệu hóa (Disabled)`.
- [ ] Kiểm thử an toàn XSS: nhập `<script>alert(1)</script>` và `<img src=x onerror=alert(1)>` vào các form & sandbox xác nhận không chạy mã độc thật.
- [ ] Kiểm thử khung hình Mobile `375x812` và chế độ Dark Mode trên các trang trọng tâm (`index.html`, `student-attack-sim.html`, `student-lessons.html`, `admin-user-management.html`).

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `SV3-14-qa-responsive-and-states.mp4`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Mở DevTools (F12 → Console + Device Toolbar 375x812) chứng minh 0 lỗi đỏ và giao diện mobile không xuất hiện thanh cuộn ngang.

---

### Issue #18: [Bước 6 - TASK-18][SV1] Hoàn thiện README, Báo cáo AI Usage Disclosure, Đồng bộ GitHub & Quay Video OBS Bảo vệ
> **Labels:** `SV1`, `Step-6-AI-QA-OBS`, `documentation`

## 📋 Thông tin Nhiệm vụ
- **Giai đoạn:** Bước 6: 3 Trợ lý AI, Kiểm thử QA & Minh chứng OBS / Phát hành
- **Mã công việc:** `TASK-18`
- **Người phụ trách chính:** **SV1**
- **Nhánh Git đề xuất:** `main` → PR vào `dev` → `main`
- **Mức ưu tiên:** Cao

## 🎯 Mục tiêu & Ngữ cảnh (BTL-24 SecureLearn – CSE122)
Tổng hợp toàn bộ hồ sơ nộp bài BTL-24 đúng tiêu chí duyệt đề Mục 23 (`Ngữ cảnh → Vấn đề → ... → Video OBS → Làm lại được → Sản phẩm`) và phát hành bản ổn định trên nhánh `main`.

## 📂 Tệp & Màn hình Liên quan
- `README.md`
- `docs/ai-usage-report.md`
- `docs/team-assignment.md`
- `docs/github-issues-backlog.md`

## ✅ Checklist Công việc & Tiêu chí Hoàn thành (DoD)
- [ ] Hoàn thiện `README.md` gồm hướng dẫn chạy 3 cách (`python server.py`, Live Server, `json-server`), bảng tài khoản Demo và danh mục 25 màn hình.
- [ ] Hoàn thiện `docs/ai-usage-report.md` khai báo minh bạch công cụ, prompt chính, phần AI gợi ý vs phần tự sửa, lỗi đã khắc phục và phân biệt Mock vs Thật (Mục 21).
- [ ] Đẩy toàn bộ nhánh `main`, `dev` và lịch sử Conventional Commits lên `https://github.com/bach113b-prog/cse122-SecurityLearn-teamDaTan`.
- [ ] Cả 3 thành viên (SV1, SV2, SV3) hoàn tất quay Video OBS 7 bước (có mặt + giọng nói + mở Mockup + giải thích code + chỉnh sửa nhỏ tại chỗ + commit Git + chạy lại luồng nghiệp vụ).
- [ ] Luyện tập 6 bài tập 'Chỉnh sửa ngẫu nhiên 5–10 phút khi bảo vệ' trong `docs/team-assignment.md`.

## 🎥 Minh chứng Video OBS & Chuẩn bị Bảo vệ
- **Quy ước Video OBS:** `Tổng hợp đủ video SV1-01..07, SV2-00..04, SV3-00..14 theo đúng bảng kiểm kê`
- **Gợi ý câu hỏi / chỉnh sửa nhanh khi bảo vệ:** Đảm bảo mỗi sinh viên đều thuộc vị trí mã nguồn HTML/CSS/JS của các màn hình mình phụ trách để tự tin sửa live trước hội đồng.

---
