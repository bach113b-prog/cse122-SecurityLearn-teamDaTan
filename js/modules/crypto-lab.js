/**
 * SecureLearn (BTL-24 – CSE122)
 * Điểm nhấn sáng tạo 3: Crypto & Auth Lab (student-crypto-auth.html)
 *  - Tab 1: Mã hóa đối xứng (Caesar/XOR), Bất đối xứng RSA & Chữ ký số mô phỏng,
 *           Hàm băm SHA-256 thật (Web Crypto API) đo % bit Avalanche Effect + Salt.
 *  - Tab 2: Cây mật khẩu đối chiếu passwordPolicies + AI-1 Password Strength & Guidance.
 *  - Tab 3: Ma trận Xác thực Đa yếu tố (MFA Matrix) chống 5 kịch bản tấn công.
 */

import { api, escapeHtml, getUiStateOverride, url } from '../api.js';
import { requireRole } from '../auth.js';
import { analyzePasswordWithAI, evaluatePasswordMetrics, logAiDecision } from '../ai-assistant.js';
import {
  initAppShell,
  renderErrorState,
  renderLoadingState,
  showToast
} from '../main.js';

function caesarTransform(text, shift) {
  const s = ((Number(shift) % 26) + 26) % 26;
  return String(text || '').replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

async function sha256Hex(str) {
  const bytes = new TextEncoder().encode(String(str || ''));
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash nếu môi trường không có crypto.subtle
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function hexDiffBitPercent(hexA, hexB) {
  if (!hexA || !hexB || hexA.length !== hexB.length) return 0;
  let diffBits = 0;
  const totalBits = hexA.length * 4;
  for (let i = 0; i < hexA.length; i++) {
    const x = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    diffBits += x.toString(2).replace(/0/g, '').length;
  }
  return Math.round((diffBits / totalBits) * 1000) / 10;
}

async function initCryptoLab(user) {
  const root = document.getElementById('crypto-root');
  const saveLabBtn = document.getElementById('crypto-save-lab');
  let activeTab = 'tab-crypto';
  let activePolicy = null;
  let lastLabSummary = 'Đã thực hành mã hóa Caesar, kiểm chứng chữ ký số, đo Avalanche SHA-256 và đánh giá ma trận MFA.';

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeTab = btn.getAttribute('data-tab');
      renderActiveTab();
    });
  });

  saveLabBtn.addEventListener('click', async () => {
    await api.createItem('submissions', {
      userId: user.id,
      studentName: user.name,
      studentCode: user.code || '',
      type: 'crypto-lab',
      title: 'Thực hành Crypto & Auth Lab (Mã hóa, SHA-256, Cây mật khẩu & MFA)',
      chapterId: 3,
      answersSummary: lastLabSummary,
      studentNote: 'Đã lưu kết quả thí nghiệm trực tiếp từ phòng Crypto & Auth Lab.',
      score: null,
      status: 'pending',
      teacherFeedback: '',
      gradedBy: '',
      submittedAt: new Date().toISOString(),
      gradedAt: null
    });
    showToast('Đã lưu & nộp kết quả Crypto & Auth Lab cho Giảng viên!', 'safe');
  });

  async function loadInitial() {
    renderLoadingState(root, 2);
    if (getUiStateOverride() === 'loading') return;
    try {
      const policies = await api.getCollection('passwordPolicies', {}, { respectUiOverride: true });
      activePolicy = policies.find((p) => p.isActive) || policies[0] || {
        name: 'Chính sách Chuẩn (12 ký tự)',
        minLength: 12,
        requireUpper: true,
        requireLower: true,
        requireNumber: true,
        requireSpecial: true,
        blockCommonWords: true
      };
      renderActiveTab();
    } catch (err) {
      renderErrorState(root, err.message, loadInitial);
    }
  }

  function renderActiveTab() {
    if (activeTab === 'tab-crypto') renderCryptoTab();
    else if (activeTab === 'tab-password') renderPasswordTab();
    else renderMfaTab();
  }

  /* ---------- TAB 1: MÃ HÓA & HÀM BĂM SHA-256 ---------- */
  function renderCryptoTab() {
    root.innerHTML = `
      <figure class="lesson-figure" style="margin-top:0">
        <img src="${url('assets/images/crypto-sym-asym.svg')}" alt="Sơ đồ Mã hóa Đối xứng AES và Bất đối xứng RSA">
        <figcaption>Sơ đồ trực quan: Mã hóa Đối xứng (AES-256-GCM) vs Bất đối xứng (RSA) &amp; Chữ ký số</figcaption>
      </figure>

      <!-- Real AES-256-GCM Web Crypto Live Encrypt/Decrypt -->
      <section class="card mb-2">
        <span class="badge badge-safe mb-1">1.0 Mã hóa Hiện đại AES-256-GCM thật (Web Crypto API)</span>
        <h2 class="card-title">Thử nghiệm Mã hóa &amp; Giải mã AES-256-GCM Trực tiếp</h2>
        <p class="text-sm text-muted">Sinh khóa AES 256-bit và Vector khởi tạo ngẫu nhiên (IV 96-bit) ngay trên trình duyệt, mã hóa bản rõ ra chuỗi Base64/Hex và giải mã ngược kiểm chứng toàn vẹn.</p>
        <div class="grid-2 mt-1">
          <div class="form-grid" style="gap:.65rem">
            <div class="field">
              <label for="aes-plain">Thông điệp cần mã hóa:</label>
              <input id="aes-plain" type="text" class="input" value="Diem thi CSE122: Tran Xuan Bach - 9.5">
            </div>
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm btn-primary" id="aes-enc-btn">🔐 Mã hóa AES-256-GCM</button>
              <button type="button" class="btn btn-sm btn-safe" id="aes-dec-btn">🔓 Giải mã ngược</button>
            </div>
          </div>
          <div id="aes-out" class="terminal-window">
            <div class="terminal-head"><span>AES-256-GCM Output</span><span class="badge badge-safe">Web Crypto</span></div>
            <div class="terminal-body" id="aes-out-body" style="max-height:140px">Bấm <strong>Mã hóa AES-256-GCM</strong> để sinh khóa &amp; bản mã trực tiếp!</div>
          </div>
        </div>
      </section>

      <div class="grid-2">
        <!-- Symmetric Caesar -->
        <section class="card">
          <span class="badge badge-info mb-1">1A. Mã hóa Đối xứng (Symmetric)</span>
          <h2 class="card-title">Thử nghiệm Dịch chuyển Caesar Cipher</h2>
          <p class="text-sm text-muted">Cùng một khóa bí mật k dùng để mã hóa và giải mã ngược.</p>
          <div class="form-grid mt-1">
            <div class="field">
              <label for="c-plain">Bản rõ (Plaintext):</label>
              <input id="c-plain" type="text" class="input" value="SecureLearn CSE122">
            </div>
            <div class="field">
              <label for="c-shift">Khóa bí mật k (1 – 25): <strong id="c-shift-val">5</strong></label>
              <input id="c-shift" type="range" min="1" max="25" value="5">
            </div>
            <div class="alert alert-info">
              <strong>Bản mã (Ciphertext):</strong>
              <div id="c-cipher" class="mono mt-1" style="font-size:1rem"></div>
              <div class="text-sm text-muted mt-1">Giải mã ngược bằng (-k): <span id="c-decoded" class="mono"></span></div>
            </div>
          </div>
        </section>

        <!-- Asymmetric Digital Signature Demo -->
        <section class="card">
          <span class="badge badge-ai mb-1">1B. Bất đối xứng (RSA) &amp; Chữ ký số</span>
          <h2 class="card-title">Ký số &amp; Kiểm chứng Toàn vẹn Thông điệp</h2>
          <p class="text-sm text-muted">Ký bằng <strong>Private Key</strong>, sau đó thử sửa 1 ký tự trong thông điệp để thấy bước xác minh bằng <strong>Public Key</strong> phát hiện giả mạo!</p>
          <div class="form-grid mt-1">
            <div class="field">
              <label for="sig-msg">Thông điệp gốc cần ký:</label>
              <input id="sig-msg" type="text" class="input" value="Chuyển 5.000.000đ cho SV Trần Xuân Bách">
            </div>
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm btn-primary" id="sig-sign-btn">✍️ Ký bằng Private Key</button>
              <button type="button" class="btn btn-sm btn-safe" id="sig-verify-btn">✓ Xác minh bằng Public Key</button>
              <button type="button" class="btn btn-sm btn-danger" id="sig-tamper-btn">⚠️ Giả lập sửa lén 1 ký tự</button>
            </div>
            <div id="sig-result" class="alert alert-info text-sm">Bấm <strong>Ký bằng Private Key</strong> để tạo chữ ký số cho thông điệp trên.</div>
          </div>
        </section>
      </div>

      <!-- SHA-256 Avalanche Effect + Salt -->
      <section class="card mt-2">
        <span class="badge badge-safe mb-1">1C. Hàm băm Một chiều SHA-256 (Web Crypto API thật)</span>
        <h2 class="card-title">Trực quan hóa Hiệu ứng Tuyết lở (Avalanche Effect) &amp; Salting</h2>
        <p class="text-sm text-muted">Thay đổi duy nhất 1 ký tự giữa Chuỗi A và Chuỗi B để quan sát tỷ lệ bit thay đổi (~50%) trong mã băm SHA-256.</p>
        <div class="grid-2 mt-1">
          <div class="field">
            <label for="h-a">Chuỗi A:</label>
            <input id="h-a" type="text" class="input mono" value="AnToanThongTin2026">
            <div id="h-out-a" class="code-block" style="font-size:.74rem"></div>
          </div>
          <div class="field">
            <label for="h-b">Chuỗi B (thử sửa 1 ký tự):</label>
            <input id="h-b" type="text" class="input mono" value="AnToanThongTin2027">
            <div id="h-out-b" class="code-block" style="font-size:.74rem"></div>
          </div>
        </div>
        <div class="flex flex-wrap justify-between items-center gap-1 mt-2">
          <div id="h-avalanche" class="alert alert-safe" style="flex:1;margin:0"></div>
          <button type="button" class="btn btn-sm" id="h-salt-btn">🧂 Thêm Salt ngẫu nhiên vào Chuỗi A</button>
        </div>
      </section>
    `;

    // Real AES-256-GCM Web Crypto Demo
    let aesKey = null;
    let aesIv = null;
    let aesCipherBuf = null;
    const aesOutBody = root.querySelector('#aes-out-body');
    const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

    root.querySelector('#aes-enc-btn').addEventListener('click', async () => {
      const text = root.querySelector('#aes-plain').value;
      if (!window.crypto?.subtle) {
        aesOutBody.innerHTML = '<span class="tok-warn">Môi trường không hỗ trợ Web Crypto Subtle.</span>';
        return;
      }
      aesKey = await window.crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
      aesIv = window.crypto.getRandomValues(new Uint8Array(12));
      aesCipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv: aesIv }, aesKey, new TextEncoder().encode(text));
      const rawKey = await window.crypto.subtle.exportKey('raw', aesKey);
      aesOutBody.innerHTML = `
        <div><span class="tok-kw">KEY (256-bit):</span> ${toHex(rawKey).slice(0, 44)}...</div>
        <div><span class="tok-warn">IV (96-bit):</span> ${toHex(aesIv)}</div>
        <div><span class="tok-ok">CIPHERTEXT (Hex):</span> ${toHex(aesCipherBuf)}</div>
      `;
      showToast('Đã mã hóa thành công bằng AES-256-GCM thật!', 'safe');
    });

    root.querySelector('#aes-dec-btn').addEventListener('click', async () => {
      if (!aesKey || !aesCipherBuf) {
        showToast('Hãy bấm Mã hóa AES-256-GCM trước!', 'warn');
        return;
      }
      const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: aesIv }, aesKey, aesCipherBuf);
      const decoded = new TextDecoder().decode(plainBuf);
      aesOutBody.innerHTML += `<div class="mt-1"><span class="tok-ok">✅ GIẢI MÃ THÀNH CÔNG:</span> "${escapeHtml(decoded)}"</div>`;
    });

    // Caesar
    const cPlain = root.querySelector('#c-plain');
    const cShift = root.querySelector('#c-shift');
    const updateCaesar = () => {
      const k = Number(cShift.value);
      root.querySelector('#c-shift-val').textContent = k;
      const enc = caesarTransform(cPlain.value, k);
      root.querySelector('#c-cipher').textContent = enc;
      root.querySelector('#c-decoded').textContent = caesarTransform(enc, -k);
    };
    cPlain.addEventListener('input', updateCaesar);
    cShift.addEventListener('input', updateCaesar);
    updateCaesar();

    // Digital Signature
    let signedHash = '';
    let signedSig = '';
    const sigMsg = root.querySelector('#sig-msg');
    const sigRes = root.querySelector('#sig-result');

    root.querySelector('#sig-sign-btn').addEventListener('click', async () => {
      signedHash = await sha256Hex(sigMsg.value + '|RSA_PRIVATE_KEY_DEMO');
      signedSig = 'SIG-' + signedHash.slice(0, 28).toUpperCase();
      sigRes.className = 'alert alert-safe text-sm';
      sigRes.innerHTML = `<strong>✓ Đã ký số thành công!</strong><br>Chữ ký số: <code>${signedSig}</code><br>Hãy thử sửa 1 số tiền hoặc bấm "Giả lập sửa lén 1 ký tự" rồi bấm Xác minh lại!`;
    });

    root.querySelector('#sig-tamper-btn').addEventListener('click', () => {
      sigMsg.value = sigMsg.value.replace('5.000.000', '50.000.000') + (sigMsg.value.includes('50.000.000') ? '!' : '');
      sigRes.className = 'alert alert-warn text-sm';
      sigRes.innerHTML = '⚠️ Thông điệp đã bị kẻ tấn công chỉnh sửa trên đường truyền! Bấm <strong>Xác minh bằng Public Key</strong> để kiểm tra.';
    });

    root.querySelector('#sig-verify-btn').addEventListener('click', async () => {
      if (!signedSig) {
        showToast('Hãy bấm Ký bằng Private Key trước!', 'warn');
        return;
      }
      const checkHash = await sha256Hex(sigMsg.value + '|RSA_PRIVATE_KEY_DEMO');
      if (checkHash === signedHash) {
        sigRes.className = 'alert alert-safe text-sm';
        sigRes.innerHTML = `<strong>✅ CHỮ KÝ HỢP LỆ!</strong> Thông điệp còn nguyên vẹn 100% và đúng nguồn gốc người gửi.`;
      } else {
        sigRes.className = 'alert alert-danger text-sm';
        sigRes.innerHTML = `<strong>❌ CẢNH BÁO: CHỮ KÝ KHÔNG HỢP LỆ!</strong> Giá trị băm đã thay đổi — thông điệp đã bị sửa đổi trái phép sau khi ký!`;
      }
    });

    // SHA-256 Avalanche
    const hA = root.querySelector('#h-a');
    const hB = root.querySelector('#h-b');
    const updateHash = async () => {
      const [ha, hb] = await Promise.all([sha256Hex(hA.value), sha256Hex(hB.value)]);
      root.querySelector('#h-out-a').textContent = `SHA-256: ${ha}`;
      root.querySelector('#h-out-b').textContent = `SHA-256: ${hb}`;
      const diffPct = hexDiffBitPercent(ha, hb);
      root.querySelector('#h-avalanche').innerHTML = `<strong>⚡ Hiệu ứng Tuyết lở (Avalanche):</strong> Khác biệt <strong>${diffPct}%</strong> số bit (trên 256 bit). ${diffPct >= 40 ? 'Rất mạnh — không thể suy đoán đầu vào!' : diffPct === 0 ? 'Hai chuỗi giống hệt nhau (0% khác biệt).' : 'Đang thay đổi.'}`;
      lastLabSummary = `Thử nghiệm SHA-256 Avalanche đạt ${diffPct}% bit thay đổi · Mã hóa Caesar & xác minh chữ ký số thành công.`;
    };
    hA.addEventListener('input', updateHash);
    hB.addEventListener('input', updateHash);
    root.querySelector('#h-salt-btn').addEventListener('click', () => {
      const salt = Math.random().toString(36).slice(2, 10);
      hA.value = `${hA.value.split('$salt:')[0]}$salt:${salt}`;
      updateHash();
      showToast(`Đã ghép Salt ngẫu nhiên (${salt}) chống Rainbow Table!`, 'safe');
    });
    updateHash();
  }

  /* ---------- TAB 2: CÂY MẬT KHẨU & AI-1 GUIDANCE ---------- */
  function renderPasswordTab() {
    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
            <h2 class="card-title">🌳 Cây Kiểm định Mật khẩu theo Chính sách Hệ thống</h2>
            <span class="badge badge-info">${escapeHtml(activePolicy.name)}</span>
          </div>
          <p class="text-sm text-muted">Nhập một mật khẩu thử nghiệm để kiểm tra Entropy (bits), thời gian Brute-Force và đối chiếu từng tiêu chí của <code>passwordPolicies</code>.</p>

          <div class="field mt-1">
            <label for="pw-test-input">Mật khẩu thử nghiệm (Không nhập mật khẩu thật của bạn):</label>
            <input id="pw-test-input" type="text" class="input mono" value="Student@2026!" autocomplete="off">
          </div>

          <div class="mt-2">
            <div class="flex justify-between text-sm">
              <strong id="pw-level-text">Độ mạnh</strong>
              <span id="pw-entropy-text" class="mono">0 bits</span>
            </div>
            <div class="meter mt-1" style="height:12px"><span id="pw-bar" style="width:0%"></span></div>
            <div id="pw-crack-time" class="text-sm text-muted mt-1"></div>
          </div>

          <div id="pw-tree-checks" class="grid-2 mt-2" style="gap:.5rem"></div>
        </section>

        <aside class="ai-box">
          <h2 class="card-title">✨ AI-1: Password Strength &amp; Guidance</h2>
          <p class="text-sm text-muted mt-1">Nhờ AI-1 phân tích thói quen đặt mật khẩu và sinh cụm mật khẩu (Passphrase) dễ nhớ nhưng chống Brute-Force mạnh.</p>
          <div class="flex flex-wrap gap-1 mt-1">
            <button type="button" class="btn btn-sm btn-ai" id="ai1-run">✨ Đánh giá &amp; Gợi ý bằng AI-1</button>
            <button type="button" class="btn btn-sm" id="ai1-fail-test">Test AI lỗi</button>
          </div>
          <div id="ai1-output"></div>
        </aside>
      </div>
    `;

    const input = root.querySelector('#pw-test-input');
    const out = root.querySelector('#ai1-output');

    const updateTree = () => {
      const m = evaluatePasswordMetrics(input.value, activePolicy);
      root.querySelector('#pw-level-text').innerHTML = `Mức độ: <span class="badge ${m.badgeClass}">${escapeHtml(m.level)} (${m.score}/100)</span>`;
      root.querySelector('#pw-entropy-text').textContent = `${m.entropyBits} bits entropy`;
      const bar = root.querySelector('#pw-bar');
      bar.style.width = `${m.score}%`;
      bar.className = m.score >= 65 ? 'is-safe' : m.score >= 45 ? 'is-warn' : 'is-danger';
      root.querySelector('#pw-crack-time').innerHTML = `⏱ Thời gian dò vét ước tính: <strong>${escapeHtml(m.crackTime)}</strong>`;
      root.querySelector('#pw-tree-checks').innerHTML = m.checks.map((c) => `
        <div class="alert ${c.pass ? 'alert-safe' : 'alert-danger'}" style="padding:.55rem .75rem">
          ${c.pass ? '✅' : '❌'} ${escapeHtml(c.label)}
        </div>
      `).join('');
      lastLabSummary = `Kiểm định mật khẩu đạt ${m.score}/100 (${m.entropyBits} bits entropy, mức ${m.level}) theo chính sách ${activePolicy.name}.`;
    };

    input.addEventListener('input', updateTree);
    updateTree();

    async function runAi1(simulateFailure) {
      out.innerHTML = `<div class="ai-result-card"><div class="skeleton" style="width:75%;margin-bottom:.5rem"></div><div class="skeleton" style="width:90%"></div></div>`;
      const res = await analyzePasswordWithAI(input.value, activePolicy, { simulateFailure });
      if (!res.ok) {
        out.innerHTML = `
          <div class="alert alert-danger mt-1">
            <strong>⚠️ AI-1 không khả dụng / thiếu dữ liệu:</strong> ${escapeHtml(res.message)}
            <div class="flex gap-1 mt-1">
              <button type="button" class="btn btn-sm btn-primary" id="ai1-retry">🔄 Thử lại</button>
              <button type="button" class="btn btn-sm" id="ai1-clear">Dùng bảng tiêu chí thủ công</button>
            </div>
          </div>
        `;
        out.querySelector('#ai1-retry')?.addEventListener('click', () => runAi1(false));
        out.querySelector('#ai1-clear')?.addEventListener('click', () => { out.innerHTML = ''; });
        return;
      }

      out.innerHTML = `
        <div class="ai-result-card">
          <p class="text-sm" style="margin:0 0 .5rem">${escapeHtml(res.explanation)}</p>
          <ul class="text-sm" style="margin:0 0 .6rem;padding-left:1.2rem">
            ${res.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
          <div class="alert alert-safe text-sm">
            <strong>Gợi ý Passphrase mạnh:</strong> <code class="mono">${escapeHtml(res.samplePassphrase)}</code>
          </div>
          <div class="flex flex-wrap gap-1 mt-2">
            <button type="button" class="btn btn-sm btn-safe" id="ai1-apply">✓ Áp dụng Passphrase &amp; Lưu log</button>
            <button type="button" class="btn btn-sm btn-ghost" id="ai1-reject">✕ Từ chối</button>
          </div>
        </div>
      `;
      out.querySelector('#ai1-apply')?.addEventListener('click', async () => {
        input.value = res.samplePassphrase;
        updateTree();
        await logAiDecision({ feature: 'AI-1 Password Guidance', inputSummary: `Đánh giá mật khẩu (${res.metrics.level})`, resultSummary: res.explanation, decision: 'accepted' });
        showToast('Đã áp dụng Passphrase mạnh và lưu nhật ký AI-1!', 'safe');
      });
      out.querySelector('#ai1-reject')?.addEventListener('click', async () => {
        await logAiDecision({ feature: 'AI-1 Password Guidance', inputSummary: 'Đánh giá mật khẩu', resultSummary: res.explanation, decision: 'rejected' });
        out.innerHTML = '';
        showToast('Đã từ chối gợi ý AI-1.', 'warn');
      });
    }

    root.querySelector('#ai1-run').addEventListener('click', () => runAi1(false));
    root.querySelector('#ai1-fail-test').addEventListener('click', () => runAi1(true));
  }

  /* ---------- TAB 3: MA TRẬN XÁC THỰC MFA ---------- */
  function renderMfaTab() {
    const factors = [
      { id: 'pwd', group: 'Thứ bạn BIẾT', label: 'Mật khẩu mạnh (≥ 12 ký tự)', checked: true },
      { id: 'sms', group: 'Thứ bạn CÓ', label: 'Mã OTP qua SMS', checked: false },
      { id: 'totp', group: 'Thứ bạn CÓ', label: 'Ứng dụng Authenticator (TOTP)', checked: true },
      { id: 'fido2', group: 'Thứ bạn CÓ (Gắn tên miền)', label: 'Khóa cứng FIDO2 / Passkey', checked: false },
      { id: 'bio', group: 'ĐẶC ĐIỂM của bạn', label: 'Sinh trắc học (Vân tay / FaceID)', checked: false }
    ];

    root.innerHTML = `
      <section class="card">
        <h2 class="card-title mb-1">🧩 Ma trận Xác thực Đa yếu tố (Authentication Matrix)</h2>
        <p class="text-sm text-muted">Tích chọn các yếu tố xác thực bạn muốn triển khai cho hệ thống để xem khả năng phòng vệ trước 5 kiểu tấn công phổ biến:</p>

        <div class="grid-3 mt-2 mb-2" id="mfa-factors">
          ${factors.map((f) => `
            <label class="card" style="box-shadow:none;padding:.75rem;cursor:pointer;display:flex;gap:.5rem;align-items:flex-start">
              <input type="checkbox" data-mfa="${f.id}" ${f.checked ? 'checked' : ''} style="margin-top:.25rem">
              <span>
                <span class="badge badge-info" style="font-size:.68rem">${escapeHtml(f.group)}</span>
                <div style="font-weight:700;font-size:.86rem;margin-top:.2rem">${escapeHtml(f.label)}</div>
              </span>
            </label>
          `).join('')}
        </div>

        <div id="mfa-matrix-out"></div>
      </section>
    `;

    const updateMatrix = () => {
      const on = new Set([...root.querySelectorAll('[data-mfa]:checked')].map((el) => el.getAttribute('data-mfa')));
      const hasAnySecond = on.has('sms') || on.has('totp') || on.has('fido2') || on.has('bio');
      const rows = [
        { attack: 'Brute-Force / Dò mật khẩu', status: hasAnySecond && on.has('pwd') ? 'An toàn' : on.has('pwd') ? 'Nghi ngờ' : 'Nguy hiểm', note: hasAnySecond ? 'Cần vượt qua cả yếu tố thứ 2.' : 'Chỉ 1 yếu tố dễ bị tấn công nếu mật khẩu yếu.' },
        { attack: 'Phishing trang đăng nhập giả mạo', status: on.has('fido2') ? 'An toàn' : on.has('totp') ? 'Nghi ngờ' : 'Nguy hiểm', note: on.has('fido2') ? 'FIDO2/Passkey kiểm chứng mật mã đúng tên miền gốc!' : 'SMS/TOTP vẫn có thể bị lừa nhập lên trang giả theo thời gian thực.' },
        { attack: 'Tấn công chiếm SIM (SIM Swap)', status: on.has('fido2') || on.has('totp') || on.has('bio') ? 'An toàn' : on.has('sms') ? 'Nguy hiểm' : 'Nghi ngờ', note: on.has('sms') && !on.has('totp') && !on.has('fido2') ? 'OTP SMS dễ bị đánh cắp nếu kẻ xấu chiếm SIM.' : 'Không phụ thuộc vào mạng di động SMS.' },
        { attack: 'Lộ CSDL mật khẩu (Credential Stuffing)', status: hasAnySecond ? 'An toàn' : 'Nguy hiểm', note: hasAnySecond ? 'Lộ mật khẩu vẫn bị chặn tại bước xác thực thứ 2.' : 'Kẻ tấn công đăng nhập thẳng bằng mật khẩu bị lộ.' },
        { attack: 'Keylogger / Ghi lại phím gõ', status: on.has('fido2') || on.has('bio') ? 'An toàn' : on.has('totp') ? 'Nghi ngờ' : 'Nguy hiểm', note: on.has('fido2') || on.has('bio') ? 'Không cần gõ mã tĩnh qua bàn phím.' : 'Mật khẩu tĩnh dễ bị ghi lại.' }
      ];

      const score = Math.round(rows.reduce((sum, r) => sum + (r.status === 'An toàn' ? 20 : r.status === 'Nghi ngờ' ? 10 : 0), 0));
      lastLabSummary = `Thiết kế Ma trận MFA (${[...on].join(' + ')}) đạt ${score}/100 điểm phòng thủ trước 5 kiểu tấn công.`;

      root.querySelector('#mfa-matrix-out').innerHTML = `
        <div class="alert ${score >= 80 ? 'alert-safe' : score >= 50 ? 'alert-warn' : 'alert-danger'} mb-2">
          <strong>Điểm an toàn tổ hợp MFA: ${score}/100</strong> (${on.size} yếu tố được kích hoạt).
        </div>
        <div class="table-wrap">
          <table class="sl-table">
            <thead><tr><th>Kịch bản Tấn công</th><th>Mức độ chống chịu</th><th>Giải thích kỹ thuật</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${escapeHtml(r.attack)}</strong></td>
                  <td><span class="badge ${r.status === 'An toàn' ? 'badge-safe' : r.status === 'Nghi ngờ' ? 'badge-warn' : 'badge-danger'}">${escapeHtml(r.status)}</span></td>
                  <td class="text-sm text-muted">${escapeHtml(r.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    };

    root.querySelectorAll('[data-mfa]').forEach((cb) => cb.addEventListener('change', updateMatrix));
    updateMatrix();
  }

  await loadInitial();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  await initCryptoLab(user);
}

bootstrap();
