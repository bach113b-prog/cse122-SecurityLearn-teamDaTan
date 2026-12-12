/**
 * SecureLearn (BTL-24 – CSE122)
 * Mô-đun 3 tính năng AI mô phỏng ở Frontend (Mục 12):
 *  - AI-1: AI Password Strength & Guidance
 *  - AI-2: AI Attack Explainer
 *  - AI-3: AI Defense Recommender
 * Tuân thủ luồng: Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save
 * Bao gồm trạng thái lỗi / không đủ dữ liệu (Mục §) để người dùng kiểm soát hoàn toàn.
 */

import { api } from './api.js';
import { getCurrentUser } from './auth.js';

const COMMON_PASSWORDS = [
  '123456', '12345678', 'password', 'qwerty', 'admin123', 'letmein', '111111',
  'iloveyou', 'student', 'sinhvien', 'abc123', 'pass1234', '2025', '2026'
];

export function evaluatePasswordMetrics(password, policy = null) {
  const pwd = String(password || '');
  const activePolicy = policy || {
    minLength: 12,
    requireUpper: true,
    requireLower: true,
    requireNumber: true,
    requireSpecial: true,
    blockCommonWords: true
  };

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasNumber = /\d/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
  const hasCommon = COMMON_PASSWORDS.some((w) => pwd.toLowerCase().includes(w));
  const hasSequential = /(0123|1234|2345|3456|abcd|qwer)/i.test(pwd);

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasNumber) charsetSize += 10;
  if (hasSpecial) charsetSize += 32;

  const entropyBits = pwd.length && charsetSize ? Math.round(pwd.length * Math.log2(charsetSize)) : 0;

  const checks = [
    { label: `Độ dài tối thiểu ${activePolicy.minLength} ký tự`, pass: pwd.length >= activePolicy.minLength },
    { label: 'Có chữ hoa (A-Z)', pass: !activePolicy.requireUpper || hasUpper },
    { label: 'Có chữ thường (a-z)', pass: !activePolicy.requireLower || hasLower },
    { label: 'Có chữ số (0-9)', pass: !activePolicy.requireNumber || hasNumber },
    { label: 'Có ký tự đặc biệt (!@#$...)', pass: !activePolicy.requireSpecial || hasSpecial },
    { label: 'Không chứa từ khóa phổ biến dễ đoán', pass: !activePolicy.blockCommonWords || (!hasCommon && !hasSequential) }
  ];

  let score = Math.min(100, Math.round((entropyBits / 90) * 100));
  if (hasCommon) score = Math.min(score, 28);
  if (hasSequential) score = Math.max(0, score - 20);
  if (pwd.length < activePolicy.minLength) score = Math.min(score, 55);

  let level = 'Rất yếu';
  let badgeClass = 'badge-danger';
  let crackTime = 'Dưới 1 giây (GPU phổ thông)';
  if (score >= 85) {
    level = 'Rất mạnh';
    badgeClass = 'badge-safe';
    crackTime = 'Hàng triệu năm (rất an toàn)';
  } else if (score >= 65) {
    level = 'Mạnh';
    badgeClass = 'badge-safe';
    crackTime = 'Hàng trăm đến hàng nghìn năm';
  } else if (score >= 45) {
    level = 'Trung bình';
    badgeClass = 'badge-warn';
    crackTime = 'Vài ngày đến vài tháng';
  } else if (score >= 25) {
    level = 'Yếu';
    badgeClass = 'badge-danger';
    crackTime = 'Vài phút đến vài giờ';
  }

  return { score, entropyBits, level, badgeClass, crackTime, checks, hasCommon, hasSequential };
}

/**
 * AI-1: Phân tích mật khẩu & đưa gợi ý cải thiện theo chuẩn NIST
 */
export async function analyzePasswordWithAI(password, policy, { simulateFailure = false } = {}) {
  await new Promise((r) => setTimeout(r, 380));
  if (simulateFailure) {
    return {
      ok: false,
      errorType: 'service_unavailable',
      message: 'Trợ lý AI-1 tạm thời không phản hồi (mô phỏng lỗi AI). Bạn có thể thử lại hoặc tự đối chiếu bảng tiêu chí thủ công.'
    };
  }
  if (!password || password.length < 3) {
    return {
      ok: false,
      errorType: 'insufficient_data',
      message: 'Dữ liệu đầu vào quá ngắn (< 3 ký tự) nên AI không đủ ngữ cảnh để đánh giá nhịp điệu mật khẩu.'
    };
  }

  const metrics = evaluatePasswordMetrics(password, policy);
  const suggestions = [];
  if (password.length < (policy?.minLength || 12)) {
    suggestions.push(`Tăng độ dài lên ít nhất ${policy?.minLength || 12} ký tự bằng cách ghép 3–4 từ ngẫu nhiên (Passphrase).`);
  }
  if (!/[A-Z]/.test(password)) suggestions.push('Bổ sung ít nhất 1–2 chữ in hoa ở vị trí không phải ký tự đầu tiên.');
  if (!/[^A-Za-z0-9]/.test(password)) suggestions.push('Chèn thêm ký tự đặc biệt như #, !, %, @ làm dấu phân tách giữa các từ.');
  if (metrics.hasCommon || metrics.hasSequential) {
    suggestions.push('Loại bỏ chuỗi dễ đoán (1234, qwerty, admin, password) vì nằm đầu từ điển tấn công Brute-Force.');
  }
  if (!suggestions.length) {
    suggestions.push('Mật khẩu đạt chuẩn an toàn cao! Hãy bật thêm 2FA/Passkey và không dùng lại mật khẩu này ở trang web khác.');
  }

  const samplePassphrase = `TraDa#HaNoi!${Math.floor(100 + Math.random() * 899)}@TLU`;
  return {
    ok: true,
    metrics,
    suggestions,
    samplePassphrase,
    explanation: `AI-1 đánh giá mật khẩu đạt ${metrics.score}/100 điểm (${metrics.entropyBits} bits entropy), mức "${metrics.level}". Thời gian dò vét ước tính: ${metrics.crackTime}.`
  };
}

/**
 * AI-2: Phân tích tình huống email/tin nhắn/payload và giải thích dấu hiệu tấn công
 */
export async function explainAttackWithAI(text, { simulateFailure = false } = {}) {
  await new Promise((r) => setTimeout(r, 420));
  if (simulateFailure) {
    return {
      ok: false,
      errorType: 'uncertain',
      message: 'AI-2 không chắc chắn về ngữ cảnh hoặc gặp sự cố mô phỏng. Hãy chỉnh sửa mô tả rõ hơn, thử lại hoặc đánh giá thủ công bằng Checklist 5 bước.'
    };
  }
  const raw = String(text || '').trim();
  if (raw.length < 12) {
    return {
      ok: false,
      errorType: 'insufficient_data',
      message: 'Vui lòng mô tả tình huống chi tiết hơn (tối thiểu 12 ký tự, ví dụ nội dung email, đường link hoặc hành vi đáng ngờ).'
    };
  }

  const lower = raw.toLowerCase();
  const indicators = [];
  let threatType = 'Nghi ngờ Kỹ thuật Xã hội (Cần xác minh)';
  let riskLevel = 'Trung bình';
  let confidence = 74;
  let defenses = [
    'Không bấm trực tiếp vào đường dẫn lạ; tự gõ địa chỉ trang chủ chính thức.',
    'Xác minh lại với người gửi qua kênh liên lạc độc lập (điện thoại/LMS chính thức).'
  ];

  if (/(sql|' or|1=1|union select|drop table|--)/.test(lower)) {
    threatType = 'SQL Injection (Khai thác CSDL)';
    riskLevel = 'Cao';
    confidence = 95;
    indicators.push('Chứa cú pháp điều kiện hoặc chú thích SQL (nháy đơn, OR 1=1, --).');
    defenses = [
      'Dùng Prepared Statements / Parameterized Queries thay vì nối chuỗi SQL.',
      'Bật kiểm tra đầu vào theo Allowlist và hạn chế quyền tài khoản CSDL.'
    ];
  } else if (/(<script|onerror=|onload=|javascript:|document\.cookie)/.test(lower)) {
    threatType = 'Cross-Site Scripting (XSS)';
    riskLevel = 'Cao';
    confidence = 94;
    indicators.push('Phát hiện thẻ HTML hoặc sự kiện JavaScript có khả năng thực thi mã độc trên trình duyệt.');
    defenses = [
      'Thực hiện Output Encoding (escapeHtml) hoặc dùng textContent thay cho innerHTML.',
      'Thiết lập Header Content-Security-Policy (CSP) và gắn cờ HttpOnly cho Cookie.'
    ];
  } else if (/(trúng thưởng|otp|khóa tài khoản|mật khẩu|khẩn cấp|ngân hàng|cvv|\.tk|\.xyz|\.exe|nhận việc|thẻ cào)/.test(lower)) {
    threatType = 'Phishing / Lừa đảo đánh cắp thông tin';
    riskLevel = 'Cao';
    confidence = 92;
    if (/(otp|mật khẩu|cvv)/.test(lower)) indicators.push('Yêu cầu cung cấp thông tin bí mật (mật khẩu, mã OTP hoặc mã CVV).');
    if (/(khẩn cấp|khóa tài khoản|15 phút|30 phút|gấp)/.test(lower)) indicators.push('Tạo áp lực tâm lý khẩn cấp nhằm khiến nạn nhân mất bình tĩnh.');
    if (/(\.tk|\.xyz|\.top|\.exe|http:\/\/|bit\.ly)/.test(lower)) indicators.push('Chứa tên miền lạ, link rút gọn hoặc tệp thực thi nguy hiểm.');
    if (/(trúng thưởng|nhận việc|thẻ cào)/.test(lower)) indicators.push('Dùng mồi nhử tài chính / phần thưởng bất thường.');
    defenses = [
      'Tuyệt đối không cung cấp mật khẩu, mã OTP hoặc thông tin thẻ qua đường link lạ.',
      'Kiểm tra kỹ tên miền gốc sau ký tự @ và soi URL đích trước khi bấm.',
      'Báo cáo thư lừa đảo cho bộ phận IT và bật xác thực 2 lớp FIDO2/TOTP.'
    ];
  } else if (/(brute|thử mật khẩu|nhập sai|tự động dò|credential)/.test(lower)) {
    threatType = 'Brute-Force / Credential Stuffing';
    riskLevel = 'Cao';
    confidence = 89;
    indicators.push('Dấu hiệu thử đăng nhập lặp lại mật độ cao hoặc tái sử dụng mật khẩu lộ lọt.');
    defenses = [
      'Áp dụng Rate-Limiting (HTTP 429) và khóa tạm tài khoản sau 5 lần sai.',
      'Đặt mật khẩu mạnh ≥ 12 ký tự duy nhất cho từng dịch vụ và bật 2FA.'
    ];
  } else {
    indicators.push('Chưa xuất hiện mẫu tấn công kỹ thuật đặc trưng, nhưng vẫn cần thận trọng với nguồn gửi lạ.');
  }

  return {
    ok: true,
    threatType,
    riskLevel,
    confidence,
    indicators,
    defenses,
    explanation: `AI-2 phân tích ngữ nghĩa tình huống và xếp loại "${threatType}" (mức rủi ro: ${riskLevel}, độ tin cậy mô phỏng ${confidence}%).`
  };
}

/**
 * AI-3: Gợi ý bộ biện pháp phòng thủ phân lớp theo loại tấn công
 */
export async function recommendDefensesWithAI(attackType, scenarioTitle = '', { simulateFailure = false } = {}) {
  await new Promise((r) => setTimeout(r, 360));
  if (simulateFailure) {
    return {
      ok: false,
      errorType: 'service_unavailable',
      message: 'AI-3 không thể sinh gợi ý phòng thủ lúc này (mô phỏng lỗi). Bạn có thể thử lại hoặc tự chọn biện pháp từ cẩm nang Phòng thủ.'
    };
  }

  const catalog = {
    'SQL Injection': [
      { layer: 'Mã nguồn', measure: 'Prepared Statements (Parameterized Queries)', reason: 'Tách biệt hoàn toàn lệnh SQL và dữ liệu người dùng.' },
      { layer: 'Đầu vào', measure: 'Input Validation (Allowlist)', reason: 'Chặn sớm dữ liệu sai định dạng email/số trước khi vào tầng xử lý.' },
      { layer: 'Cơ sở dữ liệu', measure: 'Least Privilege DB User', reason: 'Giới hạn thiệt hại ngay cả khi có lỗ hổng ở tầng ứng dụng.' },
      { layer: 'Hạ tầng', measure: 'WAF Rule & Ẩn lỗi SQL', reason: 'Phát hiện mẫu tấn công tự động và không để lộ cấu trúc bảng.' }
    ],
    Phishing: [
      { layer: 'Email Gateway', measure: 'Cấu hình SPF + DKIM + DMARC (p=reject)', reason: 'Ngăn kẻ tấn công mạo danh tên miền chính thống của tổ chức.' },
      { layer: 'Xác thực', measure: 'Xác thực FIDO2 / Passkey chống Phishing', reason: 'Khóa bảo mật từ chối đăng nhập trên tên miền giả mạo.' },
      { layer: 'Con người', measure: 'Đào tạo nhận thức & Diễn tập định kỳ', reason: 'Rèn phản xạ soi URL đích và không chia sẻ OTP.' },
      { layer: 'Ứng phó', measure: 'Kênh báo cáo nhanh & Thu hồi phiên', reason: 'Chặn tên miền lừa đảo toàn hệ thống trong vài phút.' }
    ],
    'Brute-Force': [
      { layer: 'API / Auth', measure: 'Rate-Limiting (HTTP 429) + Khóa tạm lũy tiến', reason: 'Làm chậm và chặn đứng công cụ dò mật khẩu tự động.' },
      { layer: 'Mật khẩu', measure: 'Chính sách ≥ 12 ký tự + Băm Argon2id/bcrypt', reason: 'Tăng chi phí bẻ khóa lên mức bất khả thi.' },
      { layer: 'Xác thực', measure: 'Bắt buộc 2FA/MFA cho tài khoản đặc quyền', reason: 'Mật khẩu bị lộ vẫn không thể đăng nhập nếu thiếu yếu tố thứ hai.' },
      { layer: 'Giám sát', measure: 'Cảnh báo đăng nhập bất thường & Chống User Enumeration', reason: 'Không tiết lộ email hợp lệ và báo động sớm cho quản trị.' }
    ],
    XSS: [
      { layer: 'Frontend / Render', measure: 'Output Encoding (escapeHtml) & textContent', reason: 'Biến ký tự HTML thành văn bản thuần vô hại.' },
      { layer: 'HTTP Header', measure: 'Content-Security-Policy (CSP)', reason: 'Chặn thực thi script nội tuyến và ngăn gửi dữ liệu ra tên miền lạ.' },
      { layer: 'Phiên đăng nhập', measure: 'Cookie HttpOnly + Secure + SameSite', reason: 'Ngăn JavaScript đọc được Session Cookie qua document.cookie.' }
    ],
    CSRF: [
      { layer: 'Biểu mẫu / API', measure: 'Anti-CSRF Token ngẫu nhiên theo phiên', reason: 'Trang web độc hại bên ngoài không thể đoán hoặc đọc được token.' },
      { layer: 'Cookie', measure: 'Thuộc tính SameSite=Lax hoặc Strict', reason: 'Trình duyệt không gửi kèm cookie trong yêu cầu xuyên trang trái phép.' },
      { layer: 'Nghiệp vụ', measure: 'Xác thực lại (Re-auth / 2FA) thao tác nhạy cảm', reason: 'Bảo vệ đổi email, mật khẩu và giao dịch tài chính.' }
    ],
    MitM: [
      { layer: 'Kênh truyền', measure: 'Bắt buộc HTTPS / TLS 1.3 toàn hệ thống', reason: 'Mã hóa toàn bộ dữ liệu trên đường truyền chống nghe lén.' },
      { layer: 'HTTP Header', measure: 'Strict-Transport-Security (HSTS)', reason: 'Chống tấn công hạ cấp từ HTTPS xuống HTTP.' },
      { layer: 'Người dùng', measure: 'VPN tin cậy trên Wi-Fi công cộng & Không bỏ qua cảnh báo SSL', reason: 'Bảo vệ lưu lượng khi dùng mạng không tin cậy.' }
    ]
  };

  const items = catalog[attackType] || catalog['SQL Injection'];
  return {
    ok: true,
    attackType: attackType || 'Bảo mật tổng quát',
    items,
    explanation: `AI-3 đề xuất ${items.length} lớp phòng thủ chiều sâu cho tình huống "${scenarioTitle || attackType}". Bạn có thể Chấp nhận, Chỉnh sửa hoặc Từ chối trước khi lưu nhật ký.`
  };
}

export async function logAiDecision({ feature, inputSummary, resultSummary, decision }) {
  const user = getCurrentUser();
  return api.createItem('aiTutorLogs', {
    userId: user ? user.id : 0,
    feature,
    inputSummary,
    resultSummary,
    decision
  });
}
