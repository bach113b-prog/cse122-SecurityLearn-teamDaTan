/**
 * SecureLearn (BTL-24 – CSE122)
 * Điểm nhấn sáng tạo 1: Attack Simulation từng bước (student-attack-sim.html)
 * Tích hợp Payload thử nghiệm an toàn (escapeHtml), chế độ Lỗ hổng vs Phòng thủ,
 * Trợ lý AI-3 (AI Defense Recommender) và nộp báo cáo thực hành vào submissions.
 */

import { api, escapeHtml, getUiStateOverride } from '../api.js';
import { requireRole } from '../auth.js';
import { logAiDecision, recommendDefensesWithAI } from '../ai-assistant.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  showToast,
  validateForm
} from '../main.js';

const NODES = [
  { id: 'attacker', icon: '🕵️', label: 'Attacker' },
  { id: 'client', icon: '💻', label: 'Browser/User' },
  { id: 'waf', icon: '🛡️', label: 'WAF/Filter' },
  { id: 'server', icon: '🖥️', label: 'App Server' },
  { id: 'database', icon: '🗄️', label: 'Database' }
];

async function initAttackSim(user) {
  const root = document.getElementById('attack-sim-root');
  const searchEl = document.getElementById('sim-search');
  const typeEl = document.getElementById('sim-type-filter');
  const diffEl = document.getElementById('sim-diff-filter');

  let allScenarios = [];
  let selectedId = null;
  let stepIdx = 0;
  let defended = false;
  let customPayload = '';
  let autoTimer = null;
  let aiState = { status: 'idle', result: null, note: '' };

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  async function loadScenarios() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      const data = await api.getCollection('attackScenarios', {}, { respectUiOverride: true });
      allScenarios = data.filter((s) => s.status === 'active');
      render();
    } catch (err) {
      renderErrorState(root, err.message, loadScenarios);
    }
  }

  function render() {
    const kw = (searchEl.value || '').trim().toLowerCase();
    const tp = typeEl.value;
    const df = diffEl.value;
    const filtered = allScenarios.filter((s) => {
      const okType = tp === 'all' || s.type === tp;
      const okDiff = df === 'all' || s.difficulty === df;
      const okKw = !kw || s.title.toLowerCase().includes(kw) || s.type.toLowerCase().includes(kw) || s.summary.toLowerCase().includes(kw);
      return okType && okDiff && okKw;
    });

    if (!filtered.length) {
      stopAuto();
      renderEmptyState(root, 'Không tìm thấy kịch bản mô phỏng phù hợp', 'Thử chọn lại bộ lọc loại tấn công hoặc độ khó.');
      return;
    }

    const sc = filtered.find((s) => s.id === selectedId) || filtered[0];
    if (sc.id !== selectedId) {
      selectedId = sc.id;
      stepIdx = 0;
      customPayload = sc.samplePayloads?.[0]?.value || '';
      aiState = { status: 'idle', result: null, note: '' };
    }
    const steps = sc.steps?.length ? sc.steps : [{ stepNumber: 1, phase: 'Bước 1', fromNode: 'attacker', toNode: 'server', title: sc.title, attackDetail: sc.summary, vulnerableOutcome: 'Chưa cấu hình chi tiết.', defenseControl: 'Áp dụng phòng thủ chuẩn.', defendedOutcome: 'Đã chặn.', httpOrSqlLog: '' }];
    if (stepIdx >= steps.length) stepIdx = 0;
    const step = steps[stepIdx];

    root.innerHTML = `
      <div class="grid-side-left">
        <!-- Sidebar Scenario Picker -->
        <aside class="card" style="padding:.85rem">
          <h2 class="card-title mb-1">Kịch bản (${filtered.length})</h2>
          <div class="form-grid" style="gap:.5rem">
            ${filtered.map((item) => `
              <button type="button" class="btn" style="flex-direction:column;align-items:flex-start;white-space:normal;text-align:left;padding:.65rem .75rem;${item.id === sc.id ? 'border-color:var(--primary);background:var(--primary-soft)' : ''}" data-pick="${item.id}">
                <div class="flex justify-between items-center" style="width:100%">
                  <span class="badge badge-danger">${escapeHtml(item.type)}</span>
                  <span class="text-sm text-muted">${escapeHtml(item.difficulty)}</span>
                </div>
                <strong style="font-size:.86rem;margin-top:.3rem;color:var(--text)">${escapeHtml(item.title)}</strong>
              </button>
            `).join('')}
          </div>
        </aside>

        <!-- Main Simulator Workspace -->
        <div>
          <section class="card">
            <div class="card-head">
              <div>
                <div class="flex flex-wrap gap-1 items-center mb-1">
                  <span class="badge badge-danger">${escapeHtml(sc.type)}</span>
                  <span class="badge badge-info">${escapeHtml(sc.difficulty)}</span>
                  <span class="badge badge-muted">${steps.length} bước diễn biến</span>
                </div>
                <h2 style="margin:0;font-size:1.2rem">${escapeHtml(sc.title)}</h2>
                <p class="text-sm text-muted" style="margin:.25rem 0 0">${escapeHtml(sc.summary)}</p>
              </div>
              <div class="mode-switch" role="group" aria-label="Chế độ Lỗ hổng hoặc Phòng thủ">
                <button type="button" class="${!defended ? 'is-vuln' : ''}" data-mode="vuln">🔴 Có lỗ hổng</button>
                <button type="button" class="${defended ? 'is-safe' : ''}" data-mode="safe">🟢 Đã phòng thủ</button>
              </div>
            </div>

            <!-- Payload Selector (Safe sandbox input) -->
            <div class="card" style="background:var(--surface-2);box-shadow:none;padding:.85rem;margin-bottom:1rem">
              <div class="flex flex-wrap justify-between items-center gap-1 mb-1">
                <label for="sim-payload-input" style="font-size:.82rem;font-weight:700">🧪 Dữ liệu đầu vào / Payload thử nghiệm (Sandbox an toàn — tự động escape HTML):</label>
                <div class="flex flex-wrap gap-1">
                  ${(sc.samplePayloads || []).map((p, idx) => `
                    <button type="button" class="btn btn-sm" data-preset-payload="${idx}">${escapeHtml(p.label)}</button>
                  `).join('')}
                </div>
              </div>
              <input id="sim-payload-input" type="text" class="input mono" value="${escapeHtml(customPayload)}" placeholder="Nhập chuỗi đầu vào thử nghiệm...">
            </div>

            <!-- Interactive Network Flow Canvas -->
            <div class="sim-stage">
              <div class="flex justify-between items-center flex-wrap gap-1">
                <strong style="color:#93c5fd">BƯỚC ${stepIdx + 1}/${steps.length} · ${escapeHtml(step.phase)}: ${escapeHtml(step.title)}</strong>
                <span class="badge ${defended ? 'badge-safe' : 'badge-danger'}">${defended ? '🛡️ PROTECTED MODE' : '⚠️ VULNERABLE MODE'}</span>
              </div>

              <div class="sim-nodes">
                ${NODES.map((n) => {
                  const isSrc = step.fromNode === n.id;
                  const isDst = step.toNode === n.id;
                  const cls = defended && (isDst || n.id === 'waf') ? 'is-defended' : isSrc ? 'is-source' : isDst ? 'is-target' : '';
                  return `
                    <div class="sim-node ${cls}">
                      <span class="sim-node-ico" aria-hidden="true">${n.icon}</span>
                      <span class="sim-node-name">${n.label}</span>
                      <div style="font-size:.66rem;color:#94a3b8;margin-top:.15rem">${isSrc ? 'Nguồn gửi' : isDst ? 'Đích nhận' : ''}</div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="sim-packet ${defended ? 'is-safe' : ''}">
                <div><strong>PAYLOAD:</strong> ${escapeHtml(customPayload || '(trống)')}</div>
                <div style="margin-top:.25rem"><strong>SYSTEM LOG:</strong> ${escapeHtml(step.httpOrSqlLog || '')}</div>
              </div>

              <div class="sim-stepper" role="tablist" aria-label="Các bước mô phỏng">
                ${steps.map((st, idx) => `
                  <button type="button" class="sim-step-pill ${idx === stepIdx ? 'is-active' : idx < stepIdx ? 'is-done' : ''}" data-step="${idx}">
                    ${idx + 1}. ${escapeHtml(st.phase)}
                  </button>
                `).join('')}
              </div>

              <div class="flex flex-wrap gap-1 mt-1">
                <button type="button" class="btn btn-sm" id="sim-prev" ${stepIdx === 0 ? 'disabled' : ''}>◀ Bước trước</button>
                <button type="button" class="btn btn-sm btn-primary" id="sim-play">${autoTimer ? '⏸ Tạm dừng' : '▶ Phát tự động'}</button>
                <button type="button" class="btn btn-sm" id="sim-next" ${stepIdx >= steps.length - 1 ? 'disabled' : ''}>Bước tiếp ▶</button>
                <button type="button" class="btn btn-sm" id="sim-reset">↺ Đặt lại</button>
              </div>
            </div>

            <!-- Side-by-side Attack vs Defense Explanation -->
            <div class="grid-2 mt-2">
              <div class="alert alert-danger">
                <strong>⚔️ Diễn biến Tấn công &amp; Hậu quả:</strong>
                <p class="text-sm mt-1 mb-1">${escapeHtml(step.attackDetail)}</p>
                <p class="text-sm" style="margin:0"><strong>Khi hệ thống có lỗ hổng:</strong> ${escapeHtml(step.vulnerableOutcome)}</p>
                <pre class="code-block"><code>${escapeHtml(sc.vulnerableCode || '')}</code></pre>
              </div>
              <div class="alert alert-safe">
                <strong>🛡️ Cơ chế Phòng thủ Tương ứng:</strong>
                <p class="text-sm mt-1 mb-1">${escapeHtml(step.defenseControl)}</p>
                <p class="text-sm" style="margin:0"><strong>Khi đã áp dụng phòng thủ:</strong> ${escapeHtml(step.defendedOutcome)}</p>
                <pre class="code-block"><code>${escapeHtml(sc.secureCode || '')}</code></pre>
              </div>
            </div>
          </section>

          <!-- AI-3: AI Defense Recommender -->
          <section class="ai-box mt-2" aria-labelledby="ai3-heading">
            <div class="flex justify-between items-center flex-wrap gap-1">
              <div>
                <h3 id="ai3-heading" class="card-title">✨ AI-3: AI Defense Recommender (Gợi ý Phòng thủ Chiều sâu)</h3>
                <p class="text-sm text-muted" style="margin:.15rem 0 0">Luồng chuẩn: Phân tích kịch bản → Đề xuất nhiều lớp → Giải thích → Chấp nhận / Sửa / Từ chối → Lưu nhật ký.</p>
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="button" class="btn btn-sm btn-ai" id="ai3-run">✨ Gợi ý biện pháp phòng thủ</button>
                <button type="button" class="btn btn-sm" id="ai3-fail-test" title="Kiểm thử trải nghiệm khi AI lỗi">Mô phỏng AI lỗi</button>
              </div>
            </div>
            <div id="ai3-output"></div>
          </section>

          <!-- Submit Practice Report to Teacher -->
          <section class="card mt-2">
            <h3 class="card-title mb-1">📨 Nộp Báo cáo Thực hành Mô phỏng cho Giảng viên</h3>
            <p class="text-sm text-muted mb-2">Ghi nhận ngắn gọn cơ chế tấn công và giải pháp phòng thủ bạn rút ra để Giảng viên chấm điểm tại <code>teacher-grading.html</code>.</p>
            <form id="sim-submit-form" class="form-grid" novalidate>
              <div class="field">
                <label for="sim-note">Nhận xét &amp; giải pháp phòng thủ đề xuất <span class="req">*</span></label>
                <textarea id="sim-note" name="studentNote" class="textarea" placeholder="VD: Để chống SQL Injection cần dùng Prepared Statement tách biệt mã lệnh SQL và tham số đầu vào...">${escapeHtml(aiState.note)}</textarea>
                <span class="field-error" data-error-for="studentNote"></span>
              </div>
              <button type="submit" class="btn btn-safe" style="width:fit-content">📤 Nộp báo cáo thực hành</button>
            </form>
          </section>
        </div>
      </div>
    `;

    renderAi3Box(sc);

    // Events
    root.querySelectorAll('[data-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAuto();
        selectedId = Number(b.getAttribute('data-pick'));
        render();
      });
    });
    root.querySelectorAll('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        defended = b.getAttribute('data-mode') === 'safe';
        render();
      });
    });
    root.querySelectorAll('[data-preset-payload]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-preset-payload'));
        customPayload = sc.samplePayloads[idx]?.value || '';
        render();
      });
    });
    root.querySelector('#sim-payload-input')?.addEventListener('input', (e) => {
      customPayload = e.target.value;
    });
    root.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAuto();
        stepIdx = Number(b.getAttribute('data-step'));
        render();
      });
    });
    root.querySelector('#sim-prev')?.addEventListener('click', () => { stopAuto(); stepIdx = Math.max(0, stepIdx - 1); render(); });
    root.querySelector('#sim-next')?.addEventListener('click', () => { stopAuto(); stepIdx = Math.min(steps.length - 1, stepIdx + 1); render(); });
    root.querySelector('#sim-reset')?.addEventListener('click', () => { stopAuto(); stepIdx = 0; render(); });
    root.querySelector('#sim-play')?.addEventListener('click', () => {
      if (autoTimer) { stopAuto(); render(); return; }
      autoTimer = setInterval(() => {
        if (stepIdx < steps.length - 1) { stepIdx++; render(); }
        else { stopAuto(); render(); }
      }, 1700);
      render();
    });

    root.querySelector('#ai3-run')?.addEventListener('click', () => runAi3(sc, false));
    root.querySelector('#ai3-fail-test')?.addEventListener('click', () => runAi3(sc, true));

    root.querySelector('#sim-submit-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm(e.target, {
        studentNote: [{ required: true, minLength: 15, message: 'Vui lòng viết phân tích phòng thủ tối thiểu 15 ký tự.' }]
      })) return;
      const note = e.target.elements.studentNote.value.trim();
      await api.createItem('submissions', {
        userId: user.id,
        studentName: user.name,
        studentCode: user.code || '',
        type: 'attack-sim',
        title: `Báo cáo Thực hành Mô phỏng: ${sc.type} — ${sc.title}`,
        chapterId: sc.chapterId || 4,
        answersSummary: `Hoàn thành mô phỏng ${sc.type} (${steps.length} bước) với payload: ${customPayload || 'mặc định'}.`,
        studentNote: note,
        score: null,
        status: 'pending',
        teacherFeedback: '',
        gradedBy: '',
        submittedAt: new Date().toISOString(),
        gradedAt: null
      });
      showToast('Đã nộp báo cáo thực hành! Trạng thái: Đang chờ Giảng viên chấm.', 'safe');
      e.target.reset();
    });
  }

  async function runAi3(sc, simulateFailure) {
    aiState = { status: 'loading', result: null, note: aiState.note };
    renderAi3Box(sc);
    const res = await recommendDefensesWithAI(sc.type, sc.title, { simulateFailure });
    aiState = { status: res.ok ? 'done' : 'error', result: res, note: aiState.note };
    renderAi3Box(sc);
  }

  function renderAi3Box(sc) {
    const out = document.getElementById('ai3-output');
    if (!out) return;
    if (aiState.status === 'idle') {
      out.innerHTML = `<p class="text-sm text-muted mt-1" style="margin-bottom:0">Bấm <strong>"Gợi ý biện pháp phòng thủ"</strong> để AI-3 đề xuất các lớp bảo vệ chuẩn cho kịch bản <strong>${escapeHtml(sc.type)}</strong>.</p>`;
      return;
    }
    if (aiState.status === 'loading') {
      out.innerHTML = `<div class="ai-result-card"><div class="skeleton" style="width:65%;margin-bottom:.5rem"></div><div class="skeleton" style="width:90%"></div></div>`;
      return;
    }
    if (aiState.status === 'error') {
      out.innerHTML = `
        <div class="alert alert-danger mt-1">
          <strong>⚠️ Trạng thái AI không sẵn sàng:</strong> ${escapeHtml(aiState.result.message)}
          <div class="flex flex-wrap gap-1 mt-1">
            <button type="button" class="btn btn-sm btn-primary" id="ai3-retry">🔄 Thử lại</button>
            <button type="button" class="btn btn-sm" id="ai3-manual">📘 Dùng danh sách phòng thủ thủ công</button>
            <button type="button" class="btn btn-sm btn-ghost" id="ai3-dismiss">Bỏ qua</button>
          </div>
        </div>
      `;
      out.querySelector('#ai3-retry')?.addEventListener('click', () => runAi3(sc, false));
      out.querySelector('#ai3-manual')?.addEventListener('click', () => {
        const manual = (sc.recommendedDefenses || []).join('; ');
        const noteEl = document.getElementById('sim-note');
        if (noteEl) noteEl.value = manual;
        showToast('Đã điền danh sách phòng thủ thủ công từ giáo trình.', 'info');
      });
      out.querySelector('#ai3-dismiss')?.addEventListener('click', () => { aiState.status = 'idle'; renderAi3Box(sc); });
      return;
    }

    const res = aiState.result;
    out.innerHTML = `
      <div class="ai-result-card">
        <p class="text-sm" style="margin:0 0 .65rem">${escapeHtml(res.explanation)}</p>
        <div class="form-grid" style="gap:.45rem">
          ${res.items.map((it) => `
            <div style="padding:.55rem .7rem;border:1px solid var(--border);border-radius:8px;background:var(--surface-2)">
              <span class="badge badge-ai">${escapeHtml(it.layer)}</span>
              <strong style="margin-left:.35rem;font-size:.86rem">${escapeHtml(it.measure)}</strong>
              <div class="text-sm text-muted mt-1">${escapeHtml(it.reason)}</div>
            </div>
          `).join('')}
        </div>
        <div class="flex flex-wrap gap-1 mt-2">
          <button type="button" class="btn btn-sm btn-safe" id="ai3-accept">✓ Chấp nhận &amp; Điền vào báo cáo</button>
          <button type="button" class="btn btn-sm" id="ai3-edit">✏️ Chỉnh sửa &amp; Lưu log</button>
          <button type="button" class="btn btn-sm btn-ghost" id="ai3-reject">✕ Từ chối</button>
        </div>
      </div>
    `;
    const summaryText = res.items.map((i) => `${i.layer}: ${i.measure}`).join('; ');
    out.querySelector('#ai3-accept')?.addEventListener('click', async () => {
      aiState.note = `Các lớp phòng thủ áp dụng cho ${sc.type}: ${summaryText}.`;
      const noteEl = document.getElementById('sim-note');
      if (noteEl) noteEl.value = aiState.note;
      await logAiDecision({ feature: 'AI-3 Defense Recommender', inputSummary: sc.title, resultSummary: summaryText, decision: 'accepted' });
      showToast('Đã chấp nhận gợi ý AI-3 và lưu nhật ký aiTutorLogs!', 'safe');
    });
    out.querySelector('#ai3-edit')?.addEventListener('click', async () => {
      aiState.note = `[Tự hiệu chỉnh từ AI-3] ${summaryText}`;
      const noteEl = document.getElementById('sim-note');
      if (noteEl) { noteEl.value = aiState.note; noteEl.focus(); }
      await logAiDecision({ feature: 'AI-3 Defense Recommender', inputSummary: sc.title, resultSummary: summaryText, decision: 'edited' });
      showToast('Đã chèn bản nháp để bạn tự chỉnh sửa và ghi nhận nhật ký.', 'info');
    });
    out.querySelector('#ai3-reject')?.addEventListener('click', async () => {
      await logAiDecision({ feature: 'AI-3 Defense Recommender', inputSummary: sc.title, resultSummary: summaryText, decision: 'rejected' });
      aiState.status = 'idle';
      showToast('Đã từ chối gợi ý AI-3.', 'warn');
      renderAi3Box(sc);
    });
  }

  searchEl.addEventListener('input', render);
  typeEl.addEventListener('change', render);
  diffEl.addEventListener('change', render);
  await loadScenarios();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  await initAttackSim(user);
}

bootstrap();
