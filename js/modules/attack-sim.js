/**
 * SecureLearn v2.0 — Attack Simulation & Live Hands-On Exploitation Arena
 * Kết hợp:
 *  1) Phòng Thực hành Khai thác Lỗ hổng Trực tiếp (live-exploit-engine.js) có kết quả tức thì & Cờ CTF
 *  2) Hình ảnh Sơ đồ SVG giải phẫu lỗ hổng & Sơ đồ luồng mạng 5 nút từng bước
 *  3) Trợ lý AI-3 Defense Recommender & Biểu mẫu nộp báo cáo cho Giảng viên
 */

import { api, escapeHtml, getUiStateOverride, url } from '../api.js';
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
import {
  getCapturedFlags,
  getDiagramForAttackType,
  mountLiveExploitLab
} from './live-exploit-engine.js';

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

  const params = new URLSearchParams(window.location.search);
  let targetType = params.get('type') || '';
  let currentSubMode = params.get('sub') || 'login';
  if (typeEl && targetType && [...typeEl.options].some((o) => o.value === targetType)) {
    typeEl.value = targetType;
  }

  let allScenarios = [];
  let selectedId = null;
  let stepIdx = 0;
  let defended = false;
  let autoTimer = null;
  let activeSubView = 'live'; // 'live' | 'flow' | 'report'
  let lastExploitLog = '';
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
    const kw = (searchEl?.value || '').trim().toLowerCase();
    const tp = typeEl?.value || 'all';
    const df = diffEl?.value || 'all';
    const filtered = allScenarios.filter((s) => {
      const okType = tp === 'all' || s.type === tp;
      const okDiff = df === 'all' || s.difficulty === df;
      const okKw = !kw || s.title.toLowerCase().includes(kw) || s.type.toLowerCase().includes(kw) || s.summary.toLowerCase().includes(kw);
      return okType && okDiff && okKw;
    });

    if (!filtered.length) {
      stopAuto();
      renderEmptyState(root, 'Không tìm thấy phòng thực hành phù hợp', 'Thử chọn một chủ đề ở thanh điều hướng bên trái.');
      return;
    }

    let sc = filtered.find((s) => s.id === selectedId);
    if (!sc && targetType) {
      sc = filtered.find((s) => s.type.toLowerCase() === targetType.toLowerCase());
    }
    if (!sc) sc = filtered[0];

    if (sc.id !== selectedId) {
      selectedId = sc.id;
      targetType = sc.type;
      stepIdx = 0;
      aiState = { status: 'idle', result: null, note: '' };
    }
    const steps = sc.steps?.length ? sc.steps : [{ stepNumber: 1, phase: 'Bước 1', fromNode: 'attacker', toNode: 'server', title: sc.title, attackDetail: sc.summary, vulnerableOutcome: 'Chưa cấu hình.', defenseControl: 'Áp dụng phòng thủ chuẩn.', defendedOutcome: 'Đã chặn.', httpOrSqlLog: '' }];
    if (stepIdx >= steps.length) stepIdx = 0;
    const step = steps[stepIdx];
    const flags = getCapturedFlags();
    const diagramPath = getDiagramForAttackType(sc.type);

    root.innerHTML = `
      <!-- Main Tabbed Interactive Code Review Workspace Card -->
      <section class="card">
        <div class="lab-head">
          <div>
            <div class="lab-head-meta">
              <span class="badge badge-danger">${escapeHtml(sc.type)}</span>
              <span class="badge badge-info">${escapeHtml(sc.difficulty)}</span>
              <span class="lab-progress-pill" id="flag-count-badge">✓ Đã kiểm chứng: ${flags.length} / 6 chủ đề</span>
            </div>
            <h2>${escapeHtml(sc.title)}</h2>
            <p>${escapeHtml(sc.summary)}</p>
          </div>
          <div class="mode-switch" role="group" aria-label="Chuyển chế độ Mã nguồn Mẫu hoặc Bản vá An toàn">
            <button type="button" class="${!defended ? 'is-vuln' : ''}" data-mode="vuln">🔍 Mã nguồn Mẫu (Tìm lỗi)</button>
            <button type="button" class="${defended ? 'is-safe' : ''}" data-mode="safe">🟢 Bản vá An toàn (Đối chiếu)</button>
          </div>
        </div>

        <!-- Clean Segmented Workspace Tabs -->
        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn ${activeSubView === 'live' ? 'is-active' : ''}" data-view="live">🧪 1. Phòng Thực hành Code Review</button>
          <button type="button" class="tab-btn ${activeSubView === 'flow' ? 'is-active' : ''}" data-view="flow">🧭 2. Mô hình Luồng Hệ thống</button>
          <button type="button" class="tab-btn ${activeSubView === 'report' ? 'is-active' : ''}" data-view="report">📝 3. Ghi chú Nguyên nhân &amp; Báo cáo</button>
        </div>

        <!-- Tab 1: Focused 2-Column Interactive Code Review Sandbox -->
        <div id="live-exploit-mount" style="${activeSubView === 'live' ? '' : 'display:none'}"></div>

        <!-- Tab 2: Architecture System Flow (SVG comparison diagram shown only in Patched mode to prevent spoilers) -->
        <div style="${activeSubView === 'flow' ? '' : 'display:none'}">
          ${defended ? `
            <figure class="lesson-figure" style="margin-top:0">
              <img src="${url(diagramPath)}" alt="Sơ đồ kiến trúc phòng thủ ${escapeHtml(sc.type)}">
              <figcaption>Sơ đồ kiến trúc tổng quan minh họa luồng dữ liệu và điểm kiểm soát bảo mật cho nhóm lỗi ${escapeHtml(sc.type)}</figcaption>
            </figure>
          ` : `
            <div class="alert alert-info mb-2 text-sm">
              🧭 Đang ở chế độ <strong>Mã nguồn Mẫu</strong>: sơ đồ đối chiếu đáp án được ẩn để bạn tự phân tích luồng xử lý. Chuyển sang <strong>🟢 Bản vá An toàn</strong> sau khi hoàn thành để xem sơ đồ đối chiếu chi tiết.
            </div>
          `}

          <div class="sim-stage mt-2">
            <div class="flex justify-between items-center flex-wrap gap-1">
              <strong style="color:#c4b5fd">BƯỚC ${stepIdx + 1}/${steps.length} · ${escapeHtml(step.phase)}: ${escapeHtml(step.title)}</strong>
              <span class="badge ${defended ? 'badge-safe' : 'badge-danger'}">${defended ? '🛡️ PROTECTED FLOW' : '⚠️ UNPROTECTED FLOW'}</span>
            </div>
            <div class="sim-nodes">
              ${NODES.map((n) => {
                const isSrc = step.fromNode === n.id;
                const isDst = step.toNode === n.id;
                const cls = defended && (isDst || n.id === 'waf') ? 'is-defended' : isSrc ? 'is-source' : isDst ? 'is-target' : '';
                return `<div class="sim-node ${cls}"><span class="sim-node-ico" aria-hidden="true">${n.icon}</span><span class="sim-node-name">${n.label}</span></div>`;
              }).join('')}
            </div>
            <div class="sim-packet ${defended ? 'is-safe' : ''}"><strong>SYSTEM TRACE:</strong> ${escapeHtml(step.httpOrSqlLog || '')}</div>
            <div class="sim-stepper">
              ${steps.map((st, idx) => `<button type="button" class="sim-step-pill ${idx === stepIdx ? 'is-active' : idx < stepIdx ? 'is-done' : ''}" data-step="${idx}">${idx + 1}. ${escapeHtml(st.phase)}</button>`).join('')}
            </div>
            <div class="flex flex-wrap gap-1 mt-1">
              <button type="button" class="btn btn-sm" id="sim-prev" ${stepIdx === 0 ? 'disabled' : ''}>◀ Bước trước</button>
              <button type="button" class="btn btn-sm btn-primary" id="sim-play">${autoTimer ? '⏸ Tạm dừng' : '▶ Phát tự động'}</button>
              <button type="button" class="btn btn-sm" id="sim-next" ${stepIdx >= steps.length - 1 ? 'disabled' : ''}>Bước tiếp ▶</button>
              <button type="button" class="btn btn-sm" id="sim-reset">↺ Đặt lại</button>
            </div>
          </div>
          <div class="grid-2 mt-2">
            <div class="alert alert-danger"><strong>⚠️ Hành vi khi chưa kiểm soát:</strong> ${escapeHtml(step.attackDetail)}<div class="text-sm mt-1"><strong>Tác động:</strong> ${escapeHtml(step.vulnerableOutcome)}</div></div>
            <div class="alert alert-safe"><strong>🛡️ Kiểm soát an toàn:</strong> ${escapeHtml(step.defenseControl)}<div class="text-sm mt-1"><strong>Kết quả bảo vệ:</strong> ${escapeHtml(step.defendedOutcome)}</div></div>
          </div>
        </div>

        <!-- Tab 3: Root-Cause Report Submission & Defense-in-Depth Recommender -->
        <div style="${activeSubView === 'report' ? '' : 'display:none'}">
          <div class="grid-2">
            <section class="card" style="margin:0;box-shadow:none;background:var(--surface-2)">
              <h3 class="card-title mb-1">📨 Nộp Báo cáo Phân tích Mã nguồn cho Giảng viên</h3>
              <p class="text-sm text-muted mb-2">Trình bày dòng code bị lỗi bạn phát hiện được, nguyên nhân gốc rễ và hướng sửa đổi an toàn cho bài lab <strong>${escapeHtml(sc.type)}</strong>.</p>
              <form id="sim-submit-form" class="form-grid" novalidate>
                <div class="field">
                  <label for="sim-note">Phân tích nguyên nhân gốc rễ &amp; giải pháp sửa lỗi <span class="req">*</span></label>
                  <textarea id="sim-note" name="studentNote" class="textarea" style="min-height:130px" placeholder="Mô tả dòng code lỗi, cách kiểm thử đã thực hiện và biện pháp khắc phục ở tầng mã nguồn...">${escapeHtml(aiState.note || lastExploitLog)}</textarea>
                  <span class="field-error" data-error-for="studentNote"></span>
                </div>
                <button type="submit" class="btn btn-safe" style="width:fit-content">📤 Nộp báo cáo phân tích</button>
              </form>
            </section>

            <section class="ai-box" aria-labelledby="ai3-heading">
              <div class="flex justify-between items-center flex-wrap gap-1">
                <div>
                  <h3 id="ai3-heading" class="card-title">✨ AI-3: AI Defense Recommender</h3>
                  <p class="text-sm text-muted" style="margin:.2rem 0 0">Tham khảo các lớp phòng thủ kiến trúc cho nhóm lỗi <strong>${escapeHtml(sc.type)}</strong>.</p>
                </div>
                <div class="flex flex-wrap gap-1">
                  <button type="button" class="btn btn-sm btn-ai" id="ai3-run">✨ Gợi ý kiến trúc phòng thủ</button>
                  <button type="button" class="btn btn-sm" id="ai3-fail-test">Test AI lỗi</button>
                </div>
              </div>
              <div id="ai3-output"></div>
            </section>
          </div>
        </div>
      </section>
    `;

    // Mount 2-Column Interactive Code Review Lab
    const liveMount = root.querySelector('#live-exploit-mount');
    mountLiveExploitLab(liveMount, sc, {
      defended,
      subMode: currentSubMode,
      onFlagCaptured: (updatedFlags) => {
        const countBadge = root.querySelector('#flag-count-badge');
        if (countBadge) {
          countBadge.textContent = `✓ Đã kiểm chứng: ${updatedFlags.length} / 6 chủ đề`;
        }
      },
      onActivityLog: (msg) => {
        lastExploitLog = msg;
        const noteEl = document.getElementById('sim-note');
        if (noteEl && !noteEl.value.trim()) noteEl.value = msg;
      }
    });

    renderAi3Box(sc);

    // Events
    root.querySelectorAll('[data-pick]').forEach((b) => {
      b.addEventListener('click', () => { stopAuto(); selectedId = Number(b.getAttribute('data-pick')); render(); });
    });
    root.querySelectorAll('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => { defended = b.getAttribute('data-mode') === 'safe'; render(); });
    });
    root.querySelectorAll('[data-view]').forEach((b) => {
      b.addEventListener('click', () => { stopAuto(); activeSubView = b.getAttribute('data-view'); render(); });
    });
    root.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => { stopAuto(); stepIdx = Number(b.getAttribute('data-step')); render(); });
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
      const captured = getCapturedFlags();
      await api.createItem('submissions', {
        userId: user.id,
        studentName: user.name,
        studentCode: user.code || '',
        type: 'attack-sim',
        title: `Báo cáo Thực hành Khai thác: ${sc.type} — ${sc.title}`,
        chapterId: sc.chapterId || 4,
        answersSummary: `Thực hành Live Sandbox ${sc.type} · Cờ CTF đã chinh phục: ${captured.length}/6.`,
        studentNote: note,
        score: null,
        status: 'pending',
        teacherFeedback: '',
        gradedBy: '',
        submittedAt: new Date().toISOString(),
        gradedAt: null
      });
      showToast('Đã nộp báo cáo thực hành cho Giảng viên!', 'safe');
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
      out.innerHTML = `<p class="text-sm text-muted mt-1" style="margin-bottom:0">Bấm <strong>"✨ Gợi ý phòng thủ"</strong> để AI-3 đề xuất giải pháp phòng thủ nhiều lớp cho <strong>${escapeHtml(sc.type)}</strong>.</p>`;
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
            <button type="button" class="btn btn-sm" id="ai3-manual">📘 Dùng danh sách thủ công</button>
          </div>
        </div>
      `;
      out.querySelector('#ai3-retry')?.addEventListener('click', () => runAi3(sc, false));
      out.querySelector('#ai3-manual')?.addEventListener('click', () => {
        const noteEl = document.getElementById('sim-note');
        if (noteEl) noteEl.value = (sc.recommendedDefenses || []).join('; ');
        showToast('Đã điền gợi ý thủ công từ giáo trình.', 'info');
      });
      return;
    }

    const res = aiState.result;
    out.innerHTML = `
      <div class="ai-result-card">
        <p class="text-sm" style="margin:0 0 .55rem">${escapeHtml(res.explanation)}</p>
        <div class="form-grid" style="gap:.4rem">
          ${res.items.map((it) => `
            <div style="padding:.48rem .65rem;border:1px solid var(--border);border-radius:8px;background:var(--surface-2)">
              <span class="badge badge-ai">${escapeHtml(it.layer)}</span>
              <strong style="margin-left:.35rem;font-size:.84rem">${escapeHtml(it.measure)}</strong>
              <div class="text-sm text-muted">${escapeHtml(it.reason)}</div>
            </div>
          `).join('')}
        </div>
        <div class="flex flex-wrap gap-1 mt-2">
          <button type="button" class="btn btn-sm btn-safe" id="ai3-accept">✓ Chấp nhận &amp; Điền báo cáo</button>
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
      showToast('Đã chấp nhận gợi ý AI-3 và lưu nhật ký!', 'safe');
    });
    out.querySelector('#ai3-reject')?.addEventListener('click', async () => {
      await logAiDecision({ feature: 'AI-3 Defense Recommender', inputSummary: sc.title, resultSummary: summaryText, decision: 'rejected' });
      aiState.status = 'idle';
      renderAi3Box(sc);
    });
  }

  searchEl?.addEventListener('input', render);
  typeEl?.addEventListener('change', render);
  diffEl?.addEventListener('change', render);

  window.addEventListener('sl:select-exercise', (e) => {
    const detail = e.detail || {};
    const matched = allScenarios.find((s) => s.type.toLowerCase() === String(detail.type || '').toLowerCase());
    if (!matched) return;
    stopAuto();
    selectedId = matched.id;
    targetType = matched.type;
    currentSubMode = detail.sub || 'login';
    stepIdx = 0;
    activeSubView = 'live';
    aiState = { status: 'idle', result: null, note: '' };
    render();
  });

  await loadScenarios();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  await initAttackSim(user);
}

bootstrap();
