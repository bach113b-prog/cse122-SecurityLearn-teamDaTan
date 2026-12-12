/**
 * SecureLearn (BTL-24 – CSE122)
 * Điểm nhấn sáng tạo 2: Security Awareness Quiz (student-security-awareness.html)
 * Mô phỏng hộp thư Email + Trình soi URL đích (Link Inspector) + Red Flags +
 * Lưu nháp / Nộp bài chấm điểm vào submissions + Trợ lý AI-2 (AI Attack Explainer).
 */

import { api, escapeHtml, getUiStateOverride, url } from '../api.js';
import { requireRole } from '../auth.js';
import { explainAttackWithAI, logAiDecision } from '../ai-assistant.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  showToast
} from '../main.js';

const DRAFT_KEY = 'securelearn_awareness_draft_v1';

async function initAwareness(user) {
  const root = document.getElementById('awareness-root');
  const btnPractice = document.getElementById('aw-mode-practice');
  const btnExam = document.getElementById('aw-mode-exam');

  let questions = [];
  let mode = 'practice'; // 'practice' | 'exam'
  let idx = 0;
  let inspectOpen = false;
  let answers = {}; // { [qId]: { choice, flags: [], checked: bool } }
  let ai2Text = '';
  let ai2State = { status: 'idle', result: null };

  // Nạp nháp nếu có
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
    if (saved && saved.userId === user.id && saved.answers) answers = saved.answers;
  } catch (_) {
    answers = {};
  }

  btnPractice.addEventListener('click', () => {
    mode = 'practice';
    btnPractice.className = 'is-safe';
    btnExam.className = '';
    render();
  });
  btnExam.addEventListener('click', () => {
    mode = 'exam';
    btnExam.className = 'is-vuln';
    btnPractice.className = '';
    render();
  });

  async function loadQuestions() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      const data = await api.getCollection('awarenessQuestions', {}, { respectUiOverride: true });
      questions = data.filter((q) => q.status === 'active');
      render();
    } catch (err) {
      renderErrorState(root, err.message, loadQuestions);
    }
  }

  function render() {
    if (!questions.length) {
      renderEmptyState(root, 'Chưa có câu hỏi nhận thức bảo mật nào', 'Giảng viên có thể tạo mới câu hỏi tình huống tại trang Xây bài tập.');
      return;
    }
    if (idx >= questions.length) idx = 0;
    const q = questions[idx];
    const ans = answers[q.id] || { choice: '', flags: [], checked: false };
    const answeredCount = questions.filter((item) => answers[item.id]?.choice).length;
    const correctCount = questions.filter((item) => answers[item.id]?.choice === item.answer).length;
    const pctDone = Math.round((answeredCount / questions.length) * 100);

    const commonRedFlags = [
      'Tên miền người gửi giả mạo / lạ',
      'URL đích không khớp chữ hiển thị',
      'Tạo tâm lý khẩn cấp / đe dọa khóa tài khoản',
      'Yêu cầu mật khẩu, mã OTP hoặc thẻ ngân hàng',
      'Tệp đính kèm nguy hiểm / đuôi kép (.exe)',
      'Đòi quyền truy cập quá mức (OAuth)'
    ];

    root.innerHTML = `
      <div class="grid-side">
        <div>
          <!-- Progress Bar & Question Navigator -->
          <section class="card mb-2">
            <div class="flex justify-between items-center flex-wrap gap-1">
              <strong>Tình huống ${idx + 1} / ${questions.length} · ${escapeHtml(q.category)}</strong>
              <div class="flex gap-1 items-center">
                <span class="badge badge-info">Đã làm: ${answeredCount}/${questions.length}</span>
                ${mode === 'practice' ? `<span class="badge badge-safe">Đúng tạm tính: ${correctCount}/${answeredCount || 1}</span>` : '<span class="badge badge-warn">Chế độ Nộp chấm điểm</span>'}
              </div>
            </div>
            <div class="meter mt-1"><span class="is-safe" style="width:${pctDone}%"></span></div>
            <div class="flex flex-wrap gap-1 mt-2">
              ${questions.map((item, i) => {
                const a = answers[item.id];
                let cls = '';
                if (i === idx) cls = 'btn-primary';
                else if (a?.choice && mode === 'practice' && a.checked) cls = a.choice === item.answer ? 'btn-safe' : 'btn-danger';
                else if (a?.choice) cls = 'btn-warn';
                return `<button type="button" class="btn btn-sm ${cls}" data-q-jump="${i}">${i + 1}</button>`;
              }).join('')}
            </div>
          </section>

          <!-- Simulated Email & Link Inspector -->
          <section class="email-box mb-2">
            <div class="email-head">
              <div class="flex justify-between items-center flex-wrap gap-1">
                <div><strong>Từ:</strong> ${escapeHtml(q.senderName)} &lt;<code style="color:var(--primary)">${escapeHtml(q.senderEmail)}</code>&gt;</div>
                <span class="badge badge-muted">${escapeHtml(q.difficulty)} · ${q.points || 10} điểm</span>
              </div>
              <div class="mt-1"><strong>Tiêu đề:</strong> ${escapeHtml(q.subject)}</div>
            </div>

            <div class="email-body">
              <p style="margin-top:0">${escapeHtml(q.scenario)}</p>

              ${q.displayLinkText ? `
                <div class="flex flex-wrap items-center gap-1 mt-2">
                  <span class="badge badge-info" style="padding:.35rem .7rem">🔗 Liên kết hiển thị: ${escapeHtml(q.displayLinkText)}</span>
                  <button type="button" class="btn btn-sm" id="aw-toggle-inspect">
                    ${inspectOpen ? 'Ẩn soi URL đích' : '🔍 Soi URL đích thật (Link Inspector)'}
                  </button>
                </div>
              ` : ''}

              ${inspectOpen && q.actualUrl ? `
                <div class="url-inspect-box">
                  <strong>🔍 Kết quả Link Inspector (Không mở trang ngoài):</strong>
                  <div class="mono mt-1" style="word-break:break-all;color:var(--danger)">${escapeHtml(q.actualUrl)}</div>
                  <div class="text-sm text-muted mt-1">Hãy so sánh tên miền gốc (phần ngay trước dấu <code>/</code> đầu tiên) với tổ chức chính thống!</div>
                </div>
              ` : ''}

              ${q.attachment ? `
                <div class="alert alert-warn mt-2 text-sm">
                  📎 <strong>Tệp đính kèm giả lập:</strong> <code>${escapeHtml(q.attachment)}</code>
                </div>
              ` : ''}
            </div>
          </section>

          <!-- Student Decision Panel -->
          <section class="card">
            <h2 class="card-title mb-1">1. Phân loại mức độ an toàn của tình huống này:</h2>
            <div class="choice-grid mt-1">
              <button type="button" class="choice-btn ${ans.choice === 'An toàn' ? 'is-selected-safe' : ''}" data-choose="An toàn">🟢 An toàn</button>
              <button type="button" class="choice-btn ${ans.choice === 'Nghi ngờ' ? 'is-selected-warn' : ''}" data-choose="Nghi ngờ">🟡 Nghi ngờ</button>
              <button type="button" class="choice-btn ${ans.choice === 'Nguy hiểm' ? 'is-selected-danger' : ''}" data-choose="Nguy hiểm">🔴 Nguy hiểm</button>
            </div>

            <div class="mt-2">
              <strong class="text-sm">2. Dấu hiệu nhận biết phát hiện được (Red Flags — tùy chọn):</strong>
              <div class="grid-2 mt-1" style="gap:.4rem">
                ${commonRedFlags.map((flag) => `
                  <label class="flex items-center gap-1 text-sm" style="cursor:pointer">
                    <input type="checkbox" data-flag="${escapeHtml(flag)}" ${ans.flags.includes(flag) ? 'checked' : ''}>
                    <span>${escapeHtml(flag)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            ${mode === 'practice' && ans.checked ? `
              <div class="alert ${ans.choice === q.answer ? 'alert-safe' : 'alert-danger'} mt-2">
                <strong>${ans.choice === q.answer ? '✅ Chính xác!' : `❌ Chưa chính xác — Đáp án đúng là: ${escapeHtml(q.answer)}`}</strong>
                <p class="text-sm mt-1 mb-1">${escapeHtml(q.explanation)}</p>
                ${q.redFlags?.length ? `<div class="text-sm"><strong>Dấu hiệu mấu chốt:</strong> ${q.redFlags.map((r) => `<span class="badge badge-danger">${escapeHtml(r)}</span>`).join(' ')}</div>` : ''}
              </div>
            ` : ''}

            <div class="flex flex-wrap justify-between items-center gap-1 mt-2">
              <div class="flex gap-1">
                <button type="button" class="btn btn-sm" id="aw-prev" ${idx === 0 ? 'disabled' : ''}>◀ Câu trước</button>
                <button type="button" class="btn btn-sm" id="aw-next" ${idx >= questions.length - 1 ? 'disabled' : ''}>Câu tiếp ▶</button>
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="button" class="btn btn-sm" id="aw-save-draft">💾 Lưu nháp</button>
                ${mode === 'practice' ? `<button type="button" class="btn btn-sm btn-primary" id="aw-check-now">✓ Kiểm tra &amp; Xem giải thích</button>` : ''}
                <button type="button" class="btn btn-sm btn-safe" id="aw-submit-all">📤 Nộp bài cho Giảng viên</button>
              </div>
            </div>
          </section>
        </div>

        <!-- Sidebar AI-2: AI Attack Explainer -->
        <div>
          <aside class="ai-box" aria-labelledby="ai2-heading">
            <h2 id="ai2-heading" class="card-title">✨ AI-2: AI Attack Explainer</h2>
            <p class="text-sm text-muted mt-1">Dán nội dung một email, SMS hoặc tình huống đáng ngờ (ví dụ "email nhận việc yêu cầu nhập mật khẩu") để AI phân tích dấu hiệu lừa đảo.</p>

            <div class="field mt-1">
              <label for="ai2-input" class="sr-only">Nội dung tình huống cần phân tích</label>
              <textarea id="ai2-input" class="textarea" placeholder="Nhập hoặc bấm nạp nhanh từ tình huống hiện tại...">${escapeHtml(ai2Text)}</textarea>
            </div>
            <div class="flex flex-wrap gap-1 mt-1">
              <button type="button" class="btn btn-sm btn-ai" id="ai2-run">✨ Phân tích bằng AI-2</button>
              <button type="button" class="btn btn-sm" id="ai2-fill-current">Nạp tình huống đang xem</button>
              <button type="button" class="btn btn-sm" id="ai2-fail-test">Test AI thiếu dữ liệu</button>
            </div>
            <div id="ai2-output"></div>
          </aside>

          <figure class="lesson-figure mt-2" style="padding:.75rem">
            <img src="${url('assets/images/phishing-bruteforce-diagram.svg')}" alt="Sơ đồ 4 dấu hiệu nhận diện Email Phishing">
            <figcaption>Tham khảo nhanh: 4 dấu hiệu đỏ (Red Flags) nhận diện Email Phishing</figcaption>
          </figure>
        </div>
      </div>
    `;

    renderAi2Box();

    // Events
    root.querySelectorAll('[data-q-jump]').forEach((b) => {
      b.addEventListener('click', () => { idx = Number(b.getAttribute('data-q-jump')); inspectOpen = false; render(); });
    });
    root.querySelector('#aw-toggle-inspect')?.addEventListener('click', () => { inspectOpen = !inspectOpen; render(); });
    root.querySelectorAll('[data-choose]').forEach((b) => {
      b.addEventListener('click', () => {
        const choice = b.getAttribute('data-choose');
        answers[q.id] = { ...ans, choice };
        render();
      });
    });
    root.querySelectorAll('[data-flag]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const flag = cb.getAttribute('data-flag');
        const nextFlags = cb.checked ? [...new Set([...ans.flags, flag])] : ans.flags.filter((f) => f !== flag);
        answers[q.id] = { ...ans, flags: nextFlags };
      });
    });
    root.querySelector('#aw-prev')?.addEventListener('click', () => { idx = Math.max(0, idx - 1); inspectOpen = false; render(); });
    root.querySelector('#aw-next')?.addEventListener('click', () => { idx = Math.min(questions.length - 1, idx + 1); inspectOpen = false; render(); });

    root.querySelector('#aw-check-now')?.addEventListener('click', () => {
      if (!answers[q.id]?.choice) {
        showToast('Vui lòng chọn An toàn, Nghi ngờ hoặc Nguy hiểm trước khi kiểm tra!', 'warn');
        return;
      }
      answers[q.id] = { ...answers[q.id], checked: true };
      render();
    });

    root.querySelector('#aw-save-draft')?.addEventListener('click', () => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ userId: user.id, answers, savedAt: new Date().toISOString() }));
      showToast('Đã lưu bản nháp bài làm nhận thức bảo mật!', 'info');
    });

    root.querySelector('#aw-submit-all')?.addEventListener('click', async () => {
      const doneCount = questions.filter((item) => answers[item.id]?.choice).length;
      if (doneCount === 0) {
        showToast('Bạn cần trả lời ít nhất 1 tình huống trước khi nộp bài!', 'warn');
        return;
      }
      const right = questions.filter((item) => answers[item.id]?.choice === item.answer).length;
      const autoPct = Math.round((right / questions.length) * 100);
      await api.createItem('submissions', {
        userId: user.id,
        studentName: user.name,
        studentCode: user.code || '',
        type: 'awareness',
        title: `Bài tập Nhận thức Bảo mật (${doneCount}/${questions.length} tình huống)`,
        chapterId: 5,
        answersSummary: `Hoàn thành ${doneCount}/${questions.length} tình huống · Kết quả tự đối chiếu: ${right}/${questions.length} đúng (${autoPct}%).`,
        studentNote: `Nộp từ chế độ ${mode === 'exam' ? 'Kiểm tra nộp điểm' : 'Luyện tập'}.`,
        score: null,
        status: 'pending',
        teacherFeedback: '',
        gradedBy: '',
        submittedAt: new Date().toISOString(),
        gradedAt: null
      });
      localStorage.removeItem(DRAFT_KEY);
      showToast(`Đã nộp bài thành công (${right}/${questions.length} đúng)! Giảng viên đã nhận bài ở mục Chấm bài.`, 'safe');
    });

    const aiInput = root.querySelector('#ai2-input');
    aiInput?.addEventListener('input', (e) => { ai2Text = e.target.value; });
    root.querySelector('#ai2-fill-current')?.addEventListener('click', () => {
      ai2Text = `Từ: ${q.senderEmail} | Tiêu đề: ${q.subject} | URL: ${q.actualUrl || q.displayLinkText} | ${q.scenario}`;
      if (aiInput) aiInput.value = ai2Text;
    });
    root.querySelector('#ai2-run')?.addEventListener('click', () => runAi2(false));
    root.querySelector('#ai2-fail-test')?.addEventListener('click', () => runAi2(true));
  }

  async function runAi2(simulateFailure) {
    ai2State = { status: 'loading', result: null };
    renderAi2Box();
    const res = await explainAttackWithAI(ai2Text, { simulateFailure });
    ai2State = { status: res.ok ? 'done' : 'error', result: res };
    renderAi2Box();
  }

  function renderAi2Box() {
    const out = document.getElementById('ai2-output');
    if (!out) return;
    if (ai2State.status === 'idle') return;
    if (ai2State.status === 'loading') {
      out.innerHTML = `<div class="ai-result-card"><div class="skeleton" style="width:70%;margin-bottom:.5rem"></div><div class="skeleton" style="width:92%"></div></div>`;
      return;
    }
    if (ai2State.status === 'error') {
      out.innerHTML = `
        <div class="alert alert-warn mt-1">
          <strong>⚠️ AI-2 cần bổ sung dữ liệu / không chắc chắn:</strong>
          <p class="text-sm mt-1 mb-1">${escapeHtml(ai2State.result.message)}</p>
          <div class="flex flex-wrap gap-1">
            <button type="button" class="btn btn-sm btn-primary" id="ai2-retry">🔄 Thử lại</button>
            <button type="button" class="btn btn-sm" id="ai2-dismiss">Dùng đánh giá thủ công</button>
          </div>
        </div>
      `;
      out.querySelector('#ai2-retry')?.addEventListener('click', () => runAi2(false));
      out.querySelector('#ai2-dismiss')?.addEventListener('click', () => { ai2State.status = 'idle'; renderAi2Box(); });
      return;
    }

    const r = ai2State.result;
    out.innerHTML = `
      <div class="ai-result-card">
        <div class="flex justify-between items-center flex-wrap gap-1">
          <span class="badge ${r.riskLevel === 'Cao' ? 'badge-danger' : 'badge-warn'}">Rủi ro: ${escapeHtml(r.riskLevel)} (${r.confidence}%)</span>
        </div>
        <h4 style="margin:.45rem 0 .25rem">${escapeHtml(r.threatType)}</h4>
        <p class="text-sm text-muted" style="margin:0 0 .5rem">${escapeHtml(r.explanation)}</p>
        <strong class="text-sm">Dấu hiệu phát hiện:</strong>
        <ul class="text-sm" style="margin:.25rem 0 .5rem;padding-left:1.2rem">
          ${r.indicators.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
        </ul>
        <strong class="text-sm">Khuyến nghị phòng thủ:</strong>
        <ul class="text-sm" style="margin:.25rem 0;padding-left:1.2rem">
          ${r.defenses.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
        </ul>
        <div class="flex flex-wrap gap-1 mt-2">
          <button type="button" class="btn btn-sm btn-safe" id="ai2-accept">✓ Chấp nhận &amp; Lưu log</button>
          <button type="button" class="btn btn-sm btn-ghost" id="ai2-reject">✕ Từ chối</button>
        </div>
      </div>
    `;
    out.querySelector('#ai2-accept')?.addEventListener('click', async () => {
      await logAiDecision({ feature: 'AI-2 Attack Explainer', inputSummary: ai2Text.slice(0, 90), resultSummary: `${r.threatType} (${r.riskLevel})`, decision: 'accepted' });
      showToast('Đã lưu phân tích AI-2 vào nhật ký aiTutorLogs!', 'safe');
    });
    out.querySelector('#ai2-reject')?.addEventListener('click', async () => {
      await logAiDecision({ feature: 'AI-2 Attack Explainer', inputSummary: ai2Text.slice(0, 90), resultSummary: r.threatType, decision: 'rejected' });
      ai2State.status = 'idle';
      showToast('Đã từ chối kết quả AI-2.', 'warn');
      renderAi2Box();
    });
  }

  await loadQuestions();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  await initAwareness(user);
}

bootstrap();
