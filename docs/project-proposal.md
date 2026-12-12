# Đề xuất Đề tài BTL-24: SecureLearn – Hệ thống hỗ trợ giảng dạy và học tập môn An toàn thông tin

- **Mã đề tài:** BTL-24
- **Học phần:** Phát triển ứng dụng Web cơ bản (`CSE122`)
- **Nhóm thực hiện:** Nhóm 3 sinh viên (SV1: Trần Xuân Bách, SV2: Nguyễn Minh Khôi, SV3: Lê Hoàng Nam)
- **Loại sản phẩm:** Ứng dụng Web Frontend nhiều trang, nhiều vai trò, CRUD đầy đủ qua Mock API (`db.json` + Python REST Mock Server / LocalStorage), Responsive, kèm 3 mô-đun AI mô phỏng ở Frontend.

---

## 1. Lĩnh vực
**Giáo dục đại học / Khoa học Máy tính – Giảng dạy và học tập môn An toàn thông tin**, bao phủ 4 trụ cột kiến thức:
1. Mã hóa dữ liệu (đối xứng, bất đối xứng, chữ ký số, hàm băm).
2. Xác thực & Chính sách mật khẩu (độ mạnh mật khẩu, Entropy, MFA đa yếu tố).
3. Tấn công mạng & Phòng thủ ứng dụng Web (SQL Injection, Phishing, Brute-Force, XSS, CSRF, Man-in-the-Middle).
4. Nhận thức bảo mật & Quy trình ứng phó sự cố thực tế (Incident Response).

## 2. Tóm tắt sản phẩm
**SecureLearn** giúp **giảng viên** xây dựng học liệu trực quan (bài giảng bảo mật, kịch bản mô phỏng tấn công/phòng thủ từng bước, bộ bài tập tình huống nhận thức, chấm bài & phân tích năng lực lớp) và giúp **sinh viên** nâng cao năng lực thực chiến thông qua:
- **Mô phỏng tấn công/phòng thủ từng bước** với sơ đồ mạng trực quan và công tắc so sánh chế độ *Có lỗ hổng* vs *Đã phòng thủ*.
- **Bài tập nhận thức bảo mật dạng tình huống** với giao diện hộp thư Email & Trình soi URL đích giả lập.
- **Phòng thí nghiệm Mã hóa & Xác thực tương tác** (Caesar/AES, RSA & Chữ ký số, SHA-256 Avalanche Effect, Cây mật khẩu, Ma trận MFA).
- **Cẩm nang Phòng thủ, Checklist Ứng phó sự cố & Thẻ Flashcard 3D + Minigame Đố nhanh**.

## 3. Ngữ cảnh
An toàn thông tin là môn học mang tính tình huống và "ẩn" — nếu chỉ đọc giáo trình lý thuyết, sinh viên khó hình dung cách một chuỗi payload `' OR '1'='1` vượt qua cổng đăng nhập, hay cách một email lừa đảo tinh vi đánh lừa người dùng qua tên miền giả mạo (typosquatting). Giảng viên cần công cụ trực quan hóa diễn biến tấn công/phòng thủ và tổ chức chấm bài tình huống nhất quán.

## 4. Phát biểu vấn đề
- **P1.** Sinh viên khó hình dung diễn biến từng bước của một cuộc tấn công (SQL Injection, Brute-Force, Phishing, XSS) nếu không có mô phỏng trực quan.
- **P2.** Khả năng nhận thức bảo mật (phân biệt email lừa đảo, link độc hại, mật khẩu yếu) còn hạn chế do thiếu bài tập tình huống sát thực tế.
- **P3.** Kiến thức mật mã học và xác thực trừu tượng, sinh viên dễ nhầm lẫn giữa mã hóa đối xứng/bất đối xứng, chữ ký số và hàm băm một chiều.
- **P4.** Giảng viên khó tạo, giao và chấm các bài tập phân tích tấn công/phòng thủ một cách đồng bộ, có thống kê năng lực lớp.

## 5. Mục tiêu
- **O1.** Biến bài toán dạy – học An toàn thông tin thành sản phẩm Web Frontend có hành trình người dùng khép kín, rõ ràng.
- **O2.** Thiết kế đầy đủ giao diện cho 4 vai trò (Khách, Sinh viên, Giảng viên, Quản trị viên) cùng nhóm màn hình dùng chung — tổng cộng **25 màn hình nghiệp vụ + 1 trang trưng bày Mockup**.
- **O3.** Thể hiện đầy đủ CRUD và trạng thái nghiệp vụ: khóa học, chương, bài giảng, kịch bản tấn công, câu hỏi nhận thức, bài lab mã hóa, bài nộp, chấm điểm, chính sách mật khẩu, tài khoản.
- **O4.** Dùng JavaScript/DOM thuần & Web Crypto API xây dựng 4 cách truyền đạt kiến thức trực quan, dễ giải thích và dễ tùy biến.
- **O5.** Xây dựng dữ liệu chuẩn qua Mock API (`db.json` + `server.py` tương thích JSON Server + tự động dự phòng `LocalStorage`).
- **O6.** Tích hợp đầy đủ 3 tính năng AI mô phỏng ở Frontend (AI-1 Password Strength & Guidance, AI-2 Attack Explainer, AI-3 Defense Recommender) kèm luồng xử lý lỗi/không đủ dữ liệu.
- **O7.** Áp dụng quy trình làm việc nhóm chuyên nghiệp bằng Git Flow (`main` / `dev` / `feature/*`), Conventional Commits, bảng Kanban và kịch bản Video OBS.

## 6. Các vai trò người dùng
| Vai trò | Trách nhiệm chính |
| :--- | :--- |
| **Khách (Visitor)** | Khám phá giới thiệu khóa học, xem thử mô phỏng tấn công mẫu (Phishing, Brute-Force), gửi góp ý & bình chọn chủ đề bảo mật cần bổ sung. |
| **Sinh viên (Student)** | Theo dõi tiến độ & điểm số, học bài giảng theo chương, thực hành mô phỏng tấn công/phòng thủ, làm & nộp bài nhận thức bảo mật, thực hành Lab Mã hóa & Xác thực, ôn tập Flashcard/Minigame & hỏi AI. |
| **Giảng viên (Teacher)** | Quản lý lớp học, xây dựng kịch bản tấn công/phòng thủ, tạo ngân hàng bài tập nhận thức & bài giảng, chấm bài nộp & gửi phản hồi, xem báo cáo phân tích năng lực lớp. |
| **Quản trị viên (Admin)** | Giám sát tổng quan hệ thống & nhật ký bảo mật, quản lý tài khoản & phân quyền (khóa/mở khóa), cấu hình bộ tình huống mẫu, khung chương trình học và chính sách mật khẩu toàn hệ thống. |

## 7. Hành trình người dùng tổng quát
```text
Khám phá Trang chủ / Xem mô phỏng mẫu (Khách) → Đăng ký / Đăng nhập theo vai trò
↓
Thực hiện nghiệp vụ cốt lõi:
  • Sinh viên: Học bài giảng → Chạy Attack Simulation → Làm Security Awareness → Thực hành Crypto & Auth Lab → Nộp bài
  • Giảng viên: Dựng kịch bản tấn công & câu hỏi nhận thức → Duyệt & Chấm bài nộp → Xem phân tích lớp
  • Quản trị viên: Quản lý tài khoản & quyền → Cấu hình bộ tình huống mẫu & Chính sách mật khẩu
↓
Tương tác Trợ lý AI mô phỏng (AI-1 / AI-2 / AI-3) với trải nghiệm kiểm soát đầy đủ (Chấp nhận / Sửa / Từ chối / Lưu)
↓
Đồng bộ trạng thái qua Mock API / LocalStorage → Nhận thông báo phản hồi → Cập nhật Bảng điều khiển & Báo cáo
```
