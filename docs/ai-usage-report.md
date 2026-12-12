# Báo Cáo Khai Báo Sử Dụng Công Cụ AI (AI Usage Disclosure) – BTL-24 SecureLearn

Theo yêu cầu tại **Mục 14 & Mục 21** của đặc tả học phần **CSE122 – Phát triển ứng dụng Web cơ bản**, nhóm khai báo minh bạch toàn bộ quá trình sử dụng công cụ AI hỗ trợ trong dự án **SecureLearn**.

---

## 1. Công cụ hỗ trợ đã sử dụng
- **Google Gemini / Antigravity Assistant:** Hỗ trợ rà soát kiến trúc dự án, sinh bản nháp dữ liệu mẫu `db.json`, gợi ý cấu trúc CSS Design Tokens, viết mô-đun kiểm thử tự động và rà soát lỗ hổng XSS trong mã nguồn Frontend.
- **VS Code + Git + Python 3.14:** Môi trường lập trình, quản lý phiên bản, chạy máy chủ Mock API cục bộ và kiểm thử trực tiếp trên trình duyệt.

## 2. Các nhóm Prompt chính đã sử dụng
1. **Prompt thiết kế cấu trúc dữ liệu `db.json`:**
   > *"Tạo file db.json (chuẩn JSON Server) cho hệ thống SecureLearn môn An toàn thông tin gồm các thực thể users, courses, chapters, lessons, attackScenarios, awarenessQuestions, cryptoLabs, submissions, passwordPolicies, aiTutorLogs, topicFeedbacks, notifications. Dữ liệu tiếng Việt học thuật, sát môn ATTT."*
2. **Prompt gợi ý trực quan hóa mô phỏng tấn công/phòng thủ:**
   > *"Thiết kế sơ đồ mạng 4–5 nút bằng HTML/CSS/JS thuần để mô phỏng từng bước cuộc tấn công SQL Injection, Phishing, Brute-Force và XSS với công tắc chuyển giữa chế độ Có lỗ hổng và Đã phòng thủ, đảm bảo escape toàn bộ payload XSS để không thực thi mã độc trên trình duyệt."*
3. **Prompt xây dựng phòng thí nghiệm Mã hóa & Xác thực:**
   > *"Hướng dẫn dùng Web Crypto API (crypto.subtle.digest SHA-256) kết hợp JS thuần để minh họa hiệu ứng tuyết lở (Avalanche Effect), mã hóa đối xứng Caesar/AES, cặp khóa RSA/Chữ ký số mô phỏng và Ma trận xác thực MFA."*

## 3. Phân định rõ: Phần AI hỗ trợ nháp vs Phần nhóm tự thiết kế, chỉnh sửa & kiểm chứng
| Hạng mục | Phần AI gợi ý bản nháp | Phần nhóm tự chỉnh sửa & làm chủ |
|---|---|---|
| Dữ liệu `db.json` | Sinh khung cấu trúc JSON và các kịch bản phổ biến | Kiểm tra tính chính xác học thuật môn ATTT (Prepared Statement, OWASP, NIST SP 800-63B, PICERL), chuẩn hóa ID quan hệ giữa `chapters`, `lessons`, `submissions`, `users`. |
| Giao diện & CSS Responsive | Gợi ý biến màu Design Tokens và lưới Flexbox/Grid | Tinh chỉnh trải nghiệm Mobile (`375px`), bổ sung Dark Mode, chuẩn hóa bảng trạng thái (`Loading / Empty / Error / Disabled`), thiết kế sơ đồ SVG Mockup trong `design/mockups/`. |
| Logic JavaScript & Bảo mật | Gợi ý hàm xử lý DOM và thuật toán tính entropy mật khẩu | Rà soát toàn bộ `innerHTML`, áp dụng `escapeHtml()` chống tự dính XSS khi hiển thị payload tấn công, nối liền luồng dữ liệu 4 vai trò (GV tạo kịch bản → SV chạy ngay; SV nộp bài → GV chấm → SV nhận thông báo). |
| Kiểm thử & Tài liệu | Hỗ trợ viết kịch bản kiểm tra broken links và REST API | Tự chạy kiểm thử trên trình duyệt thật ở cả Desktop và Mobile, ghi lại kịch bản OBS & bài tập chỉnh sửa tại chỗ khi bảo vệ. |

## 4. Lỗi gặp phải & Cách khắc phục
1. **Rủi ro XSS khi hiển thị payload mô phỏng:** Kịch bản Stored XSS chứa `<script>alert('XSS')</script>`. Nếu gán trực tiếp vào `innerHTML`, trình duyệt có thể hỏng bố cục hoặc chạy mã. **Cách sửa:** Xây dựng hàm `escapeHtml()` trong `js/api.js` và dùng bắt buộc cho mọi dữ liệu động; riêng khu vực minh họa hậu quả XSS hiển thị hộp mô phỏng an toàn thay vì thực thi script thật.
2. **Đường dẫn tương đối khi mở bằng Live Server vs Python Server:** Trang `index.html` ở gốc (độ sâu 0) còn các trang vai trò nằm trong `pages/<role>/*.html` (độ sâu 2). **Cách sửa:** Dùng thẻ `<meta name="app-root" content="./">` hoặc `../../` kết hợp hàm `url()` trong `js/main.js` để mọi đường dẫn và lời gọi `db.json` hoạt động nhất quán ở mọi môi trường.
3. **Mất dữ liệu khi không chạy `json-server`:** **Cách sửa:** Xây dựng lớp `js/api.js` chế độ kép: ưu tiên gọi REST API thật tới `server.py` (`/api/*`) và tự động chuyển sang `fetch('db.json') + LocalStorage` khi chạy tĩnh trên VS Code Live Server hoặc GitHub Pages.

## 5. Phân biệt rõ Tính năng Mô phỏng (Mock) vs Thực tế (Real)
- **Thực tế ở trình duyệt (Real Client-Side):**
  - Tính hàm băm **SHA-256** thật bằng `window.crypto.subtle.digest` (kèm tính toán % bit thay đổi Avalanche Effect thật).
  - Mã hóa/giải mã **Caesar Cipher** & **XOR/AES mô phỏng có thể giải mã ngược**, tính **Entropy mật khẩu (bits)** thật bằng công thức toán học $E = L \times \log_2(N)$.
  - Kiểm tra hợp lệ biểu mẫu (Form Validation), lưu trữ CRUD bền vững qua **REST Mock Server (`server.py`)** và **LocalStorage**.
- **Mô phỏng phục vụ sư phạm (Simulated / Mock):**
  - Xác thực đăng nhập, OTP khôi phục mật khẩu, 2FA TOTP, gửi email, và kiểm soát phiên là mô phỏng ở Frontend (không có máy chủ xác thực backend thật).
  - Các cuộc tấn công mạng (SQL Injection, Phishing, Brute-Force, XSS, CSRF, MitM) hoàn toàn là **mô phỏng an toàn (Sandbox Educational Simulation)**, không thực hiện tấn công thật vào bất kỳ hệ thống nào.
  - 3 tính năng **AI-1 (Password Guidance)**, **AI-2 (Attack Explainer)**, **AI-3 (Defense Recommender)** là **AI mô phỏng theo bộ quy tắc (Rule-Based + Heuristic Engine)** ở Frontend, có đầy đủ trạng thái xử lý, giải thích, lỗi/không đủ dữ liệu và lưu nhật ký `aiTutorLogs`.

## 6. Điều học được sau dự án
- Hiểu sâu cách tổ chức một ứng dụng Web nhiều vai trò bằng HTML5 ngữ nghĩa, CSS Design Tokens/Responsive và Vanilla JavaScript ES Modules mà không phụ thuộc framework nặng.
- Biết cách áp dụng tư duy **An toàn thông tin ngay trong mã nguồn Frontend** (phòng chống XSS bằng output encoding, kiểm tra dữ liệu đầu vào, nguyên tắc phân quyền giao diện và chính sách mật khẩu).
- Thành thạo quy trình làm việc nhóm với Git Flow, Conventional Commits và thiết kế trải nghiệm đầy đủ trạng thái (Loading, Empty, Error, Disabled).
