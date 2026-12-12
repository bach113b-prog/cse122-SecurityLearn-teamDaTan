/**
 * SecureLearn (BTL-24 – CSE122)
 * Logic đầy đủ cho 5 màn hình Giảng viên:
 *  1. teacher-dashboard.html
 *  2. teacher-attack-scenario-build.html (C/R/U + Vô hiệu hóa + AI-3)
 *  3. teacher-exercise-build.html (C/R/U/D – Vô hiệu hóa/Lưu trữ cho Câu hỏi nhận thức & Bài giảng)
 *  4. teacher-grading.html (R/U – Đang chờ / Đạt / Chưa đạt + gửi thông báo tự động)
 *  5. teacher-class-analysis.html (Phân tích năng lực lớp + xuất CSV)
 */

import { api, escapeHtml, formatDate, getUiStateOverride } from '../api.js';
import { requireRole } from '../auth.js';
import { recommendDefensesWithAI } from '../ai-assistant.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  renderStatusBadge,
  showToast,
  validateForm
} from '../main.js';

/* ==================== 1. TEACHER DASHBOARD ==================== */
async function initTeacherDashboard() {
  const root = document.getElementById('tc-dash-root');

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      const [users, chapters, scenarios, questions, submissions] = await Promise.all([
        api.getCollection('users', {}, { respectUiOverride: true }),
        api.getCollection('chapters', {}, { respectUiOverride: true }),
        api.getCollection('attackScenarios'),
        api.getCollection('awarenessQuestions'),
        api.getCollection('submissions')
      ]);

      if (!chapters.length && !users.length) {
        renderEmptyState(root, 'Chưa có dữ liệu lớp học', 'Kiểm tra lại dữ liệu mẫu db.json hoặc tắt chế độ Rỗng trên thanh QA.');
        return;
      }

      const students = users.filter((u) => u.role === 'student' && u.status === 'active');
      const pendingSubs = submissions.filter((s) => s.status === 'pending');
      const graded = submissions.filter((s) => typeof s.score === 'number');
      const avgScore = graded.length ? Math.round(graded.reduce((a, b) => a + b.score, 0) / graded.length) : 0;
      const failedSubs = submissions.filter((s) => s.status === 'failed');

      root.innerHTML = `
        <section class="grid-4 mb-2">
          <div class="kpi-card"><div class="kpi-icon">🎓</div><div><div class="kpi-label">Sinh viên đang học</div><div class="kpi-value">${students.length}</div><div class="kpi-hint">Lớp 67CNTT-ATTT</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-warn">⏳</div><div><div class="kpi-label">Bài nộp chờ chấm</div><div class="kpi-value">${pendingSubs.length}</div><div class="kpi-hint">Cần duyệt &amp; phản hồi</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-safe">📊</div><div><div class="kpi-label">Điểm TB toàn lớp</div><div class="kpi-value">${avgScore}/100</div><div class="kpi-hint">${graded.length} bài đã chấm</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-ai">📚</div><div><div class="kpi-label">Học liệu ATTT</div><div class="kpi-value">${scenarios.length} / ${questions.length}</div><div class="kpi-hint">Kịch bản / Câu nhận thức</div></div></div>
        </section>

        <div class="grid-side">
          <section class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">⏳ Bài nộp mới nhất đang chờ chấm (${pendingSubs.length})</h2>
                <p class="card-sub">Bấm "Chấm ngay" để mở chi tiết bài làm của sinh viên</p>
              </div>
              <a class="btn btn-sm" href="teacher-grading.html">Xem toàn bộ →</a>
            </div>
            ${pendingSubs.length ? `
              <div class="table-wrap">
                <table class="sl-table">
                  <thead><tr><th>Sinh viên</th><th>Bài nộp</th><th>Thời gian</th><th></th></tr></thead>
                  <tbody>
                    ${pendingSubs.map((s) => `
                      <tr>
                        <td><strong>${escapeHtml(s.studentName)}</strong><div class="text-sm text-muted">${escapeHtml(s.studentCode)}</div></td>
                        <td>${escapeHtml(s.title)}<div class="text-sm text-muted">${escapeHtml(s.answersSummary)}</div></td>
                        <td class="text-sm text-muted">${formatDate(s.submittedAt)}</td>
                        <td><a class="btn btn-sm btn-primary" href="teacher-grading.html?id=${s.id}">Chấm ngay</a></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<div class="alert alert-safe">🎉 Tuyệt vời! Không còn bài nộp nào tồn đọng cần chấm.</div>'}
          </section>

          <aside class="card">
            <h2 class="card-title mb-1">⚠️ Cảnh báo Học tập &amp; Tiến độ Chương</h2>
            ${failedSubs.length ? `
              <div class="alert alert-danger mb-2 text-sm">
                <strong>${failedSubs.length} bài chưa đạt:</strong> ${failedSubs.map((f) => escapeHtml(f.studentName)).join(', ')} cần ôn tập lại nhận thức Phishing.
              </div>
            ` : '<div class="alert alert-safe mb-2 text-sm">Chưa ghi nhận sinh viên nào dưới chuẩn đạt.</div>'}

            <div class="form-grid" style="gap:.65rem">
              ${chapters.map((ch) => {
                const subCount = submissions.filter((s) => s.chapterId === ch.id).length;
                const pct = Math.min(100, 35 + subCount * 15);
                return `
                  <div>
                    <div class="flex justify-between text-sm">
                      <strong>${escapeHtml(ch.topic)}</strong>
                      <span class="text-muted">${pct}%</span>
                    </div>
                    <div class="meter mt-1"><span style="width:${pct}%"></span></div>
                  </div>
                `;
              }).join('')}
            </div>
          </aside>
        </div>
      `;
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  await load();
}

/* ==================== 2. TEACHER ATTACK SCENARIO BUILDER ==================== */
async function initScenarioBuilder() {
  const root = document.getElementById('tc-scenario-root');
  const newBtn = document.getElementById('sc-new-btn');

  let scenarios = [];
  let chapters = [];
  let editingId = null; // null = tạo mới
  let searchKw = '';
  let typeFilter = 'all';

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      [scenarios, chapters] = await Promise.all([
        api.getCollection('attackScenarios', {}, { respectUiOverride: true }),
        api.getCollection('chapters')
      ]);
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  newBtn.addEventListener('click', () => {
    editingId = null;
    render();
    document.getElementById('sc-title')?.focus();
  });

  function render() {
    const editing = editingId ? scenarios.find((s) => s.id === editingId) : null;
    const filtered = scenarios.filter((s) => {
      const okType = typeFilter === 'all' || s.type === typeFilter;
      const okKw = !searchKw || s.title.toLowerCase().includes(searchKw) || s.type.toLowerCase().includes(searchKw);
      return okType && okKw;
    });

    const stepLines = editing
      ? (editing.steps || []).map((st) => `${st.phase} | ${st.title} | ${st.attackDetail} | ${st.defenseControl}`).join('\n')
      : 'Gửi Payload | Kẻ tấn công gửi dữ liệu độc hại | Chèn chuỗi kiểm tra lỗ hổng vào form | Kiểm tra đầu vào bằng Allowlist\nKhai thác / Phòng thủ | Máy chủ xử lý yêu cầu | Hệ thống lỗi thực thi ngoài ý muốn | Áp dụng cơ chế bảo vệ chuẩn OWASP';

    root.innerHTML = `
      <div class="grid-side">
        <!-- List of scenarios -->
        <section class="card">
          <div class="toolbar">
            <input id="tsc-search" type="search" class="input" placeholder="Tìm kịch bản..." value="${escapeHtml(searchKw)}">
            <select id="tsc-type" class="select">
              <option value="all">Mọi loại tấn công</option>
              ${['SQL Injection', 'Phishing', 'Brute-Force', 'XSS', 'CSRF', 'MitM'].map((t) => `<option value="${t}" ${typeFilter === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>

          ${filtered.length ? `
            <div class="table-wrap">
              <table class="sl-table">
                <thead><tr><th>Kịch bản</th><th>Loại &amp; Độ khó</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${filtered.map((s) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(s.title)}</strong>
                        <div class="text-sm text-muted">${(s.steps || []).length} bước · ${s.isVisitorPreview ? 'Khách xem thử' : 'Nội bộ SV'}</div>
                      </td>
                      <td><span class="badge badge-danger">${escapeHtml(s.type)}</span> <span class="badge badge-muted">${escapeHtml(s.difficulty)}</span></td>
                      <td>${renderStatusBadge(s.status)}</td>
                      <td>
                        <div class="flex gap-1">
                          <button type="button" class="btn btn-sm" data-edit-sc="${s.id}">✏️ Sửa</button>
                          <button type="button" class="btn btn-sm ${s.status === 'active' ? 'btn-danger' : 'btn-safe'}" data-toggle-sc="${s.id}">
                            ${s.status === 'active' ? 'Vô hiệu hóa' : 'Kích hoạt'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="state-box">Không có kịch bản nào khớp bộ lọc.</div>'}
        </section>

        <!-- Editor form -->
        <aside class="card">
          <div class="flex justify-between items-center mb-1">
            <h2 class="card-title">${editing ? `✏️ Chỉnh sửa Kịch bản #${editing.id}` : '➕ Tạo Kịch bản Mô phỏng Mới'}</h2>
            ${editing ? '<button type="button" class="btn btn-sm btn-ghost" id="sc-cancel-edit">Hủy sửa</button>' : ''}
          </div>
          <form id="sc-form" class="form-grid" novalidate>
            <div class="field">
              <label for="sc-title">Tên kịch bản <span class="req">*</span></label>
              <input id="sc-title" name="title" type="text" class="input" value="${escapeHtml(editing?.title || '')}" placeholder="VD: Khai thác Reflected XSS qua thanh tìm kiếm">
              <span class="field-error" data-error-for="title"></span>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="sc-type">Loại tấn công <span class="req">*</span></label>
                <select id="sc-type" name="type" class="select">
                  ${['SQL Injection', 'Phishing', 'Brute-Force', 'XSS', 'CSRF', 'MitM'].map((t) => `<option value="${t}" ${editing?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="sc-diff">Độ khó</label>
                <select id="sc-diff" name="difficulty" class="select">
                  ${['Cơ bản', 'Trung bình', 'Nâng cao'].map((d) => `<option value="${d}" ${editing?.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field">
              <label for="sc-chapter">Thuộc chương</label>
              <select id="sc-chapter" name="chapterId" class="select">
                ${chapters.map((c) => `<option value="${c.id}" ${editing?.chapterId === c.id ? 'selected' : ''}>${escapeHtml(c.title)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="sc-summary">Mô tả ngắn <span class="req">*</span></label>
              <textarea id="sc-summary" name="summary" class="textarea" style="min-height:68px">${escapeHtml(editing?.summary || '')}</textarea>
              <span class="field-error" data-error-for="summary"></span>
            </div>
            <div class="field">
              <label for="sc-payload">Payload mẫu minh họa <span class="req">*</span></label>
              <input id="sc-payload" name="samplePayload" type="text" class="input mono" value="${escapeHtml(editing?.samplePayloads?.[0]?.value || "' OR '1'='1' --")}">
              <span class="field-error" data-error-for="samplePayload"></span>
            </div>
            <div class="field">
              <label for="sc-steps">Các bước mô phỏng (mỗi dòng: <code>Pha | Tiêu đề | Tấn công | Phòng thủ</code>) <span class="req">*</span></label>
              <textarea id="sc-steps" name="stepsText" class="textarea mono" style="font-size:.78rem;min-height:110px">${escapeHtml(stepLines)}</textarea>
              <span class="field-error" data-error-for="stepsText"></span>
            </div>
            <div class="field">
              <div class="flex justify-between items-center">
                <label for="sc-secure">Code phòng thủ mẫu</label>
                <button type="button" class="btn btn-sm btn-ai" id="sc-ai3-fill">✨ AI-3 gợi ý phòng thủ</button>
              </div>
              <textarea id="sc-secure" name="secureCode" class="textarea mono" style="font-size:.78rem;min-height:68px">${escapeHtml(editing?.secureCode || '// Sử dụng kiểm tra đầu vào + cơ chế phòng thủ chuẩn OWASP')}</textarea>
            </div>
            <button type="submit" class="btn btn-primary">💾 ${editing ? 'Lưu cập nhật kịch bản' : 'Xuất bản kịch bản mới'}</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelector('#tsc-search').addEventListener('input', (e) => { searchKw = e.target.value.trim().toLowerCase(); render(); });
    root.querySelector('#tsc-type').addEventListener('change', (e) => { typeFilter = e.target.value; render(); });
    root.querySelector('#sc-cancel-edit')?.addEventListener('click', () => { editingId = null; render(); });

    root.querySelectorAll('[data-edit-sc]').forEach((b) => {
      b.addEventListener('click', () => { editingId = Number(b.getAttribute('data-edit-sc')); render(); });
    });

    root.querySelectorAll('[data-toggle-sc]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-sc'));
        const item = scenarios.find((x) => x.id === id);
        if (!item) return;
        const nextStatus = item.status === 'active' ? 'disabled' : 'active';
        await api.updateItem('attackScenarios', id, { status: nextStatus });
        item.status = nextStatus;
        showToast(nextStatus === 'active' ? 'Đã kích hoạt lại kịch bản!' : 'Đã vô hiệu hóa kịch bản (ẩn khỏi trang Sinh viên).', 'info');
        render();
      });
    });

    root.querySelector('#sc-ai3-fill')?.addEventListener('click', async () => {
      const tp = root.querySelector('#sc-type').value;
      const res = await recommendDefensesWithAI(tp, root.querySelector('#sc-title').value);
      if (res.ok) {
        root.querySelector('#sc-secure').value = res.items.map((i) => `// [${i.layer}] ${i.measure}: ${i.reason}`).join('\n');
        showToast('AI-3 đã điền gợi ý biện pháp phòng thủ!', 'safe');
      }
    });

    root.querySelector('#sc-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const ok = validateForm(form, {
        title: [{ required: true, minLength: 6 }],
        summary: [{ required: true, minLength: 10 }],
        samplePayload: [{ required: true }],
        stepsText: [{ required: true, minLength: 10 }]
      });
      if (!ok) return;

      const parsedSteps = form.elements.stepsText.value
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line, i) => {
          const [phase, title, attackDetail, defenseControl] = line.split('|').map((s) => (s || '').trim());
          return {
            stepNumber: i + 1,
            phase: phase || `Bước ${i + 1}`,
            fromNode: i === 0 ? 'attacker' : i === 1 ? 'client' : 'server',
            toNode: i === 0 ? 'client' : i === 1 ? 'server' : 'database',
            title: title || phase || `Diễn biến bước ${i + 1}`,
            attackDetail: attackDetail || 'Kẻ tấn công thực hiện bước khai thác.',
            vulnerableOutcome: 'Hệ thống không có lớp kiểm tra nên bị ảnh hưởng.',
            defenseControl: defenseControl || 'Áp dụng kiểm tra đầu vào và chuẩn bảo mật OWASP.',
            defendedOutcome: 'Hệ thống phòng thủ chặn đứng thành công.',
            httpOrSqlLog: `[STEP ${i + 1}] Payload: ${form.elements.samplePayload.value.trim()}`
          };
        });

      const payloadObj = {
        title: form.elements.title.value.trim(),
        type: form.elements.type.value,
        difficulty: form.elements.difficulty.value,
        chapterId: Number(form.elements.chapterId.value),
        summary: form.elements.summary.value.trim(),
        samplePayloads: [{ label: 'Payload mẫu', value: form.elements.samplePayload.value.trim() }],
        vulnerableCode: editing?.vulnerableCode || '// Xử lý đầu vào chưa được kiểm tra/mã hóa',
        secureCode: form.elements.secureCode.value.trim(),
        steps: parsedSteps,
        recommendedDefenses: parsedSteps.map((s) => s.defenseControl),
        status: editing ? editing.status : 'active',
        isVisitorPreview: editing ? Boolean(editing.isVisitorPreview) : false
      };

      if (editing) {
        const updated = await api.updateItem('attackScenarios', editing.id, payloadObj);
        scenarios = scenarios.map((s) => (s.id === editing.id ? updated : s));
        showToast('Đã cập nhật kịch bản mô phỏng!', 'safe');
      } else {
        const created = await api.createItem('attackScenarios', payloadObj);
        scenarios.push(created);
        showToast('Đã tạo kịch bản mới! Sinh viên có thể chạy ngay trên Attack Simulation.', 'safe');
      }
      editingId = null;
      render();
    });
  }

  await load();
}

/* ==================== 3. TEACHER EXERCISE & LESSON BUILDER ==================== */
async function initExerciseBuilder() {
  const root = document.getElementById('tc-exercise-root');
  let activeTab = 'awareness';
  let questions = [];
  let lessons = [];
  let chapters = [];
  let editQId = null;
  let qSearch = '';

  document.querySelectorAll('[data-etab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-etab]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeTab = btn.getAttribute('data-etab');
      render();
    });
  });

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      [questions, lessons, chapters] = await Promise.all([
        api.getCollection('awarenessQuestions', {}, { respectUiOverride: true }),
        api.getCollection('lessons', {}, { respectUiOverride: true }),
        api.getCollection('chapters')
      ]);
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    if (activeTab === 'awareness') renderAwarenessTab();
    else renderLessonsTab();
  }

  function renderAwarenessTab() {
    const editing = editQId ? questions.find((q) => q.id === editQId) : null;
    const filtered = questions.filter((q) => !qSearch || q.subject.toLowerCase().includes(qSearch) || q.category.toLowerCase().includes(qSearch) || q.scenario.toLowerCase().includes(qSearch));

    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <div class="toolbar">
            <input id="eq-search" type="search" class="input" placeholder="Tìm câu hỏi nhận thức..." value="${escapeHtml(qSearch)}">
          </div>
          ${filtered.length ? `
            <div class="table-wrap">
              <table class="sl-table">
                <thead><tr><th>Tình huống Email / URL</th><th>Đáp án</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${filtered.map((q) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(q.subject)}</strong>
                        <div class="text-sm text-muted">${escapeHtml(q.senderEmail)} · ${escapeHtml(q.category)}</div>
                      </td>
                      <td>${renderStatusBadge(q.answer)}</td>
                      <td>${renderStatusBadge(q.status)}</td>
                      <td>
                        <div class="flex gap-1">
                          <button type="button" class="btn btn-sm" data-edit-q="${q.id}">✏️ Sửa</button>
                          <button type="button" class="btn btn-sm ${q.status === 'active' ? 'btn-danger' : 'btn-safe'}" data-toggle-q="${q.id}">
                            ${q.status === 'active' ? 'Vô hiệu hóa' : 'Kích hoạt'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="state-box">Không có câu hỏi nhận thức nào khớp từ khóa.</div>'}
        </section>

        <aside class="card">
          <div class="flex justify-between items-center mb-1">
            <h2 class="card-title">${editing ? `✏️ Sửa câu hỏi #${editing.id}` : '➕ Tạo Câu hỏi Nhận thức Mới'}</h2>
            ${editing ? '<button type="button" class="btn btn-sm btn-ghost" id="eq-cancel">Hủy</button>' : ''}
          </div>
          <form id="eq-form" class="form-grid" novalidate>
            <div class="field">
              <label for="eq-subject">Tiêu đề email / tình huống <span class="req">*</span></label>
              <input id="eq-subject" name="subject" type="text" class="input" value="${escapeHtml(editing?.subject || '')}" placeholder="VD: Thông báo cập nhật mật khẩu khẩn cấp">
              <span class="field-error" data-error-for="subject"></span>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="eq-sender">Tên người gửi <span class="req">*</span></label>
                <input id="eq-sender" name="senderName" type="text" class="input" value="${escapeHtml(editing?.senderName || '')}" placeholder="VD: Phòng IT giả mạo">
                <span class="field-error" data-error-for="senderName"></span>
              </div>
              <div class="field">
                <label for="eq-email">Email gửi <span class="req">*</span></label>
                <input id="eq-email" name="senderEmail" type="text" class="input mono" value="${escapeHtml(editing?.senderEmail || '')}" placeholder="alert@fake-domain.tk">
                <span class="field-error" data-error-for="senderEmail"></span>
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="eq-answer">Đáp án chuẩn <span class="req">*</span></label>
                <select id="eq-answer" name="answer" class="select">
                  ${['Nguy hiểm', 'Nghi ngờ', 'An toàn'].map((a) => `<option value="${a}" ${editing?.answer === a ? 'selected' : ''}>${a}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="eq-cat">Phân loại</label>
                <input id="eq-cat" name="category" type="text" class="input" value="${escapeHtml(editing?.category || 'Email Phishing')}">
              </div>
            </div>
            <div class="field">
              <label for="eq-url">URL đích giả lập (Link Inspector)</label>
              <input id="eq-url" name="actualUrl" type="text" class="input mono" value="${escapeHtml(editing?.actualUrl || '')}" placeholder="http://fake-login.tk/verify">
            </div>
            <div class="field">
              <label for="eq-scenario">Mô tả tình huống <span class="req">*</span></label>
              <textarea id="eq-scenario" name="scenario" class="textarea">${escapeHtml(editing?.scenario || '')}</textarea>
              <span class="field-error" data-error-for="scenario"></span>
            </div>
            <div class="field">
              <label for="eq-explain">Giải thích đáp án (hiện cho SV) <span class="req">*</span></label>
              <textarea id="eq-explain" name="explanation" class="textarea">${escapeHtml(editing?.explanation || '')}</textarea>
              <span class="field-error" data-error-for="explanation"></span>
            </div>
            <button type="submit" class="btn btn-primary">💾 ${editing ? 'Lưu cập nhật câu hỏi' : 'Thêm vào ngân hàng câu hỏi'}</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelector('#eq-search').addEventListener('input', (e) => { qSearch = e.target.value.trim().toLowerCase(); renderAwarenessTab(); });
    root.querySelector('#eq-cancel')?.addEventListener('click', () => { editQId = null; renderAwarenessTab(); });
    root.querySelectorAll('[data-edit-q]').forEach((b) => {
      b.addEventListener('click', () => { editQId = Number(b.getAttribute('data-edit-q')); renderAwarenessTab(); });
    });
    root.querySelectorAll('[data-toggle-q]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-q'));
        const item = questions.find((x) => x.id === id);
        if (!item) return;
        const nextStatus = item.status === 'active' ? 'disabled' : 'active';
        await api.updateItem('awarenessQuestions', id, { status: nextStatus });
        item.status = nextStatus;
        showToast(nextStatus === 'active' ? 'Đã kích hoạt câu hỏi!' : 'Đã vô hiệu hóa câu hỏi.', 'info');
        renderAwarenessTab();
      });
    });

    root.querySelector('#eq-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const ok = validateForm(f, {
        subject: [{ required: true, minLength: 5 }],
        senderName: [{ required: true, minLength: 2 }],
        senderEmail: [{ required: true, minLength: 4 }],
        scenario: [{ required: true, minLength: 12 }],
        explanation: [{ required: true, minLength: 12 }]
      });
      if (!ok) return;

      const payload = {
        chapterId: 5,
        category: f.elements.category.value.trim() || 'Email Phishing',
        difficulty: editing?.difficulty || 'Trung bình',
        points: 10,
        status: editing ? editing.status : 'active',
        senderName: f.elements.senderName.value.trim(),
        senderEmail: f.elements.senderEmail.value.trim(),
        subject: f.elements.subject.value.trim(),
        displayLinkText: f.elements.actualUrl.value.trim() ? 'https://portal-chinh-thong.edu.vn/xac-minh' : '',
        actualUrl: f.elements.actualUrl.value.trim(),
        attachment: '',
        scenario: f.elements.scenario.value.trim(),
        redFlags: f.elements.answer.value === 'An toàn' ? [] : ['Kiểm tra tên miền người gửi', 'Cẩn trọng URL đích & nội dung khẩn cấp'],
        answer: f.elements.answer.value,
        explanation: f.elements.explanation.value.trim()
      };

      if (editing) {
        const updated = await api.updateItem('awarenessQuestions', editing.id, payload);
        questions = questions.map((x) => (x.id === editing.id ? updated : x));
        showToast('Đã cập nhật câu hỏi nhận thức!', 'safe');
      } else {
        const created = await api.createItem('awarenessQuestions', payload);
        questions.push(created);
        showToast('Đã thêm câu hỏi mới! Sinh viên sẽ thấy ngay trong Security Awareness.', 'safe');
      }
      editQId = null;
      renderAwarenessTab();
    });
  }

  function renderLessonsTab() {
    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <h2 class="card-title mb-2">Danh sách Bài giảng (${lessons.length})</h2>
          <div class="table-wrap">
            <table class="sl-table">
              <thead><tr><th>Tiêu đề bài giảng</th><th>Chương</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
              <tbody>
                ${lessons.map((l) => {
                  const ch = chapters.find((c) => c.id === l.chapterId);
                  return `
                    <tr>
                      <td><strong>${escapeHtml(l.title)}</strong><div class="text-sm text-muted">${escapeHtml(l.duration || '20 phút')}</div></td>
                      <td class="text-sm">${escapeHtml(ch ? ch.topic : '')}</td>
                      <td>${renderStatusBadge(l.status)}</td>
                      <td>
                        <button type="button" class="btn btn-sm" data-archive-lesson="${l.id}">
                          ${l.status === 'archived' ? 'Khôi phục' : 'Lưu trữ'}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="card">
          <h2 class="card-title mb-1">➕ Thêm Bài giảng Mới</h2>
          <form id="ls-create-form" class="form-grid" novalidate>
            <div class="field">
              <label for="nls-title">Tên bài giảng <span class="req">*</span></label>
              <input id="nls-title" name="title" type="text" class="input" placeholder="VD: Bài 4.3: Bảo mật API & JWT">
              <span class="field-error" data-error-for="title"></span>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="nls-ch">Chương</label>
                <select id="nls-ch" name="chapterId" class="select">
                  ${chapters.map((c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="nls-dur">Thời lượng</label>
                <input id="nls-dur" name="duration" type="text" class="input" value="25 phút">
              </div>
            </div>
            <div class="field">
              <label for="nls-sum">Tóm tắt nội dung <span class="req">*</span></label>
              <textarea id="nls-sum" name="summary" class="textarea"></textarea>
              <span class="field-error" data-error-for="summary"></span>
            </div>
            <button type="submit" class="btn btn-primary">💾 Xuất bản bài giảng</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-archive-lesson]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-archive-lesson'));
        const item = lessons.find((x) => x.id === id);
        const nextStatus = item.status === 'archived' ? 'published' : 'archived';
        await api.updateItem('lessons', id, { status: nextStatus });
        item.status = nextStatus;
        showToast(nextStatus === 'archived' ? 'Đã lưu trữ bài giảng.' : 'Đã xuất bản lại bài giảng.', 'info');
        renderLessonsTab();
      });
    });

    root.querySelector('#ls-create-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      if (!validateForm(f, { title: [{ required: true, minLength: 5 }], summary: [{ required: true, minLength: 10 }] })) return;
      const created = await api.createItem('lessons', {
        chapterId: Number(f.elements.chapterId.value),
        title: f.elements.title.value.trim(),
        duration: f.elements.duration.value.trim() || '25 phút',
        level: 'Trung bình',
        status: 'published',
        summary: f.elements.summary.value.trim(),
        keyPoints: ['Nắm rõ nguyên lý bảo mật cốt lõi', 'Thực hành phòng chống lỗ hổng theo chuẩn OWASP'],
        example: 'Áp dụng trực tiếp vào dự án thực tế CSE122.'
      });
      lessons.push(created);
      showToast('Đã xuất bản bài giảng mới!', 'safe');
      renderLessonsTab();
    });
  }

  await load();
}

/* ==================== 4. TEACHER GRADING ==================== */
async function initGrading(teacherUser) {
  const root = document.getElementById('tc-grading-root');
  const params = new URLSearchParams(window.location.search);
  let selectedId = params.get('id') ? Number(params.get('id')) : null;
  let statusFilter = 'all';
  let searchKw = '';
  let submissions = [];

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      submissions = await api.getCollection('submissions', {}, { respectUiOverride: true });
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    const filtered = submissions
      .filter((s) => {
        const okSt = statusFilter === 'all' || s.status === statusFilter;
        const okKw = !searchKw || s.studentName.toLowerCase().includes(searchKw) || String(s.studentCode).includes(searchKw) || s.title.toLowerCase().includes(searchKw);
        return okSt && okKw;
      })
      .slice()
      .reverse();

    const active = filtered.find((s) => s.id === selectedId) || filtered[0] || null;
    if (active) selectedId = active.id;

    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <div class="toolbar">
            <input id="gr-search" type="search" class="input" placeholder="Tìm theo tên SV, MSSV, tên bài..." value="${escapeHtml(searchKw)}">
            <select id="gr-status" class="select">
              <option value="all">Mọi trạng thái (${submissions.length})</option>
              <option value="pending" ${statusFilter === 'pending' ? 'selected' : ''}>Đang chờ chấm</option>
              <option value="passed" ${statusFilter === 'passed' ? 'selected' : ''}>Đạt</option>
              <option value="failed" ${statusFilter === 'failed' ? 'selected' : ''}>Chưa đạt</option>
            </select>
          </div>

          ${filtered.length ? `
            <div class="table-wrap">
              <table class="sl-table">
                <thead><tr><th>Sinh viên</th><th>Bài nộp</th><th>Điểm</th><th>Trạng thái</th></tr></thead>
                <tbody>
                  ${filtered.map((s) => `
                    <tr data-pick-sub="${s.id}" style="cursor:pointer;${active && active.id === s.id ? 'background:var(--primary-soft)' : ''}">
                      <td><strong>${escapeHtml(s.studentName)}</strong><div class="text-sm text-muted">${escapeHtml(s.studentCode)}</div></td>
                      <td><strong>${escapeHtml(s.title)}</strong><div class="text-sm text-muted">${formatDate(s.submittedAt)}</div></td>
                      <td><strong>${typeof s.score === 'number' ? s.score + '/100' : '—'}</strong></td>
                      <td>${renderStatusBadge(s.status)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="state-box">Không có bài nộp nào khớp bộ lọc.</div>'}
        </section>

        <aside class="card">
          ${active ? `
            <div class="flex justify-between items-center mb-1">
              <h2 class="card-title">📝 Chấm bài #${active.id}</h2>
              ${renderStatusBadge(active.status)}
            </div>
            <div class="alert alert-info text-sm mb-2">
              <strong>Sinh viên:</strong> ${escapeHtml(active.studentName)} (${escapeHtml(active.studentCode)})<br>
              <strong>Bài làm:</strong> ${escapeHtml(active.title)}<br>
              <strong>Tóm tắt kết quả:</strong> ${escapeHtml(active.answersSummary)}<br>
              <strong>Ghi chú SV:</strong> ${escapeHtml(active.studentNote || 'Không có')}
            </div>

            <form id="gr-form" class="form-grid" novalidate>
              <div class="form-row">
                <div class="field">
                  <label for="gr-score">Điểm số (0 – 100) <span class="req">*</span></label>
                  <input id="gr-score" name="score" type="number" min="0" max="100" class="input" value="${typeof active.score === 'number' ? active.score : 85}">
                  <span class="field-error" data-error-for="score"></span>
                </div>
                <div class="field">
                  <label for="gr-decision">Kết luận chấm bài <span class="req">*</span></label>
                  <select id="gr-decision" name="status" class="select">
                    <option value="passed" ${active.status === 'passed' ? 'selected' : ''}>Đạt (Passed)</option>
                    <option value="failed" ${active.status === 'failed' ? 'selected' : ''}>Chưa đạt (Failed)</option>
                    <option value="pending" ${active.status === 'pending' ? 'selected' : ''}>Đang chờ (Pending)</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label for="gr-fb">Nhận xét phản hồi gửi Sinh viên <span class="req">*</span></label>
                <textarea id="gr-fb" name="teacherFeedback" class="textarea" placeholder="Nhận xét điểm mạnh và điểm cần cải thiện về kỹ năng ATTT...">${escapeHtml(active.teacherFeedback || '')}</textarea>
                <span class="field-error" data-error-for="teacherFeedback"></span>
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="button" class="btn btn-sm" data-quick-fb="Bài làm tốt, nắm vững cơ chế tấn công và đề xuất phòng thủ chính xác.">Mẫu: Tốt</button>
                <button type="button" class="btn btn-sm" data-quick-fb="Cần xem kỹ lại dấu hiệu tên miền giả mạo và ôn Bài 5.1 rồi nộp lại.">Mẫu: Cần ôn lại</button>
              </div>
              <button type="submit" class="btn btn-safe">✅ Lưu điểm &amp; Gửi thông báo cho SV</button>
            </form>
          ` : '<div class="state-box">Chọn một bài nộp bên trái để bắt đầu chấm điểm.</div>'}
        </aside>
      </div>
    `;

    root.querySelector('#gr-search').addEventListener('input', (e) => { searchKw = e.target.value.trim().toLowerCase(); render(); });
    root.querySelector('#gr-status').addEventListener('change', (e) => { statusFilter = e.target.value; render(); });
    root.querySelectorAll('[data-pick-sub]').forEach((row) => {
      row.addEventListener('click', () => { selectedId = Number(row.getAttribute('data-pick-sub')); render(); });
    });
    root.querySelectorAll('[data-quick-fb]').forEach((b) => {
      b.addEventListener('click', () => {
        const ta = root.querySelector('#gr-fb');
        if (ta) ta.value = b.getAttribute('data-quick-fb');
      });
    });

    root.querySelector('#gr-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const ok = validateForm(f, {
        score: [{ required: true }, { min: 0, max: 100, message: 'Điểm phải nằm trong khoảng 0 đến 100.' }],
        teacherFeedback: [{ required: true, minLength: 8, message: 'Vui lòng nhập nhận xét ít nhất 8 ký tự.' }]
      });
      if (!ok) return;

      const score = Number(f.elements.score.value);
      const status = f.elements.status.value;
      const teacherFeedback = f.elements.teacherFeedback.value.trim();

      const updated = await api.updateItem('submissions', active.id, {
        score,
        status,
        teacherFeedback,
        gradedBy: teacherUser.name,
        gradedAt: new Date().toISOString()
      });
      submissions = submissions.map((s) => (s.id === active.id ? updated : s));

      // Gửi thông báo tự động cho sinh viên
      await api.createItem('notifications', {
        targetRole: 'student',
        userId: active.userId,
        category: 'grading',
        title: `Kết quả chấm bài: ${active.title} (${score}/100)`,
        message: `${teacherUser.name} đã chấm bài (${status === 'passed' ? 'Đạt' : status === 'failed' ? 'Chưa đạt' : 'Đang chờ'}): "${teacherFeedback}"`,
        isRead: false,
        archived: false
      });

      showToast(`Đã lưu điểm (${score}/100) và gửi thông báo tới ${active.studentName}!`, 'safe');
      render();
    });
  }

  await load();
}

/* ==================== 5. TEACHER CLASS ANALYSIS ==================== */
async function initClassAnalysis() {
  const root = document.getElementById('tc-analysis-root');
  const exportBtn = document.getElementById('an-export-csv');
  let reportRows = [];

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      const [users, chapters, submissions] = await Promise.all([
        api.getCollection('users', {}, { respectUiOverride: true }),
        api.getCollection('chapters', {}, { respectUiOverride: true }),
        api.getCollection('submissions')
      ]);

      const students = users.filter((u) => u.role === 'student');
      if (!students.length) {
        renderEmptyState(root, 'Chưa có dữ liệu sinh viên để phân tích', 'Hãy kiểm tra lại danh sách tài khoản sinh viên.');
        return;
      }

      reportRows = students.map((st) => {
        const subs = submissions.filter((s) => s.userId === st.id);
        const graded = subs.filter((s) => typeof s.score === 'number');
        const avg = graded.length ? Math.round(graded.reduce((a, b) => a + b.score, 0) / graded.length) : 0;
        const level = avg >= 85 ? 'Xuất sắc' : avg >= 65 ? 'Đạt' : graded.length ? 'Cần hỗ trợ' : 'Chưa có điểm';
        return {
          code: st.code,
          name: st.name,
          lessonsDone: (st.completedLessonIds || []).length,
          submitted: subs.length,
          avgScore: avg,
          level,
          status: st.status
        };
      });

      const chapterStats = chapters.map((ch) => {
        const subs = submissions.filter((s) => s.chapterId === ch.id && typeof s.score === 'number');
        const avg = subs.length ? Math.round(subs.reduce((a, b) => a + b.score, 0) / subs.length) : 75;
        return { title: ch.topic, avg, count: subs.length };
      });

      root.innerHTML = `
        <div class="grid-2 mb-2">
          <section class="card">
            <h2 class="card-title mb-1">📊 Năng lực Trung bình theo Chương học</h2>
            <p class="text-sm text-muted mb-2">Điểm trung bình các bài thực hành của lớp theo từng chuyên đề</p>
            <div class="form-grid" style="gap:.7rem">
              ${chapterStats.map((c) => `
                <div>
                  <div class="flex justify-between text-sm">
                    <strong>${escapeHtml(c.title)}</strong>
                    <span>${c.avg}/100 (${c.count} bài đã chấm)</span>
                  </div>
                  <div class="meter mt-1" style="height:10px"><span class="${c.avg >= 80 ? 'is-safe' : c.avg >= 60 ? 'is-warn' : 'is-danger'}" style="width:${c.avg}%"></span></div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card">
            <h2 class="card-title mb-1">🎯 Điểm mù Bảo mật &amp; Khuyến nghị Giảng dạy</h2>
            <div class="form-grid" style="gap:.65rem">
              <div class="alert alert-danger text-sm"><strong>1. Tệp đuôi kép (.pdf.exe) &amp; Typosquatting:</strong> 28% sinh viên cần luyện tập thêm bước soi URL đích thật trên Security Awareness.</div>
              <div class="alert alert-warn text-sm"><strong>2. OAuth vượt quyền &amp; Link rút gọn:</strong> Nhóm câu hỏi mức "Nghi ngờ" hay bị chọn nhầm sang "An toàn".</div>
              <div class="alert alert-safe text-sm"><strong>3. Điểm mạnh của lớp:</strong> Sinh viên nắm rất vững Prepared Statements (SQLi) và hiệu ứng tuyết lở SHA-256.</div>
            </div>
          </section>
        </div>

        <section class="card">
          <h2 class="card-title mb-2">📋 Bảng Tổng hợp Năng lực Bảo mật từng Sinh viên</h2>
          <div class="table-wrap">
            <table class="sl-table">
              <thead><tr><th>MSSV</th><th>Họ và tên</th><th>Bài giảng xong</th><th>Số bài nộp</th><th>Điểm TB</th><th>Xếp loại</th></tr></thead>
              <tbody>
                ${reportRows.map((r) => `
                  <tr>
                    <td class="mono">${escapeHtml(r.code)}</td>
                    <td><strong>${escapeHtml(r.name)}</strong> ${r.status === 'disabled' ? '<span class="badge badge-danger">Vô hiệu hóa</span>' : ''}</td>
                    <td>${r.lessonsDone}/10</td>
                    <td>${r.submitted}</td>
                    <td><strong>${r.avgScore}/100</strong></td>
                    <td><span class="badge ${r.level === 'Xuất sắc' || r.level === 'Đạt' ? 'badge-safe' : r.level === 'Cần hỗ trợ' ? 'badge-danger' : 'badge-muted'}">${escapeHtml(r.level)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  exportBtn.addEventListener('click', () => {
    const header = 'MSSV,HoTen,BaiGiangHoanThanh,SoBaiNop,DiemTB,XepLoai\n';
    const csv = header + reportRows.map((r) => `"${r.code}","${r.name}",${r.lessonsDone},${r.submitted},${r.avgScore},"${r.level}"`).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'securelearn-class-analysis.csv';
    a.click();
    showToast('Đã xuất báo cáo phân tích lớp (CSV)!', 'safe');
  });

  await load();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['teacher', 'admin']);
  if (!user) return;
  const page = document.body.getAttribute('data-page');
  if (page === 'teacher-dashboard') await initTeacherDashboard();
  if (page === 'teacher-scenario-build') await initScenarioBuilder();
  if (page === 'teacher-exercise-build') await initExerciseBuilder();
  if (page === 'teacher-grading') await initGrading(user);
  if (page === 'teacher-class-analysis') await initClassAnalysis();
}

bootstrap();
