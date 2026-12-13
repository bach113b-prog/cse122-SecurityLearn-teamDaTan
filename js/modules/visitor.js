/**
 * SecureLearn (BTL-24 – CSE122)
 * Logic cho 3 màn hình Khách (Visitor):
 *  - index.html (visitor-home)
 *  - pages/visitor/visitor-attack-preview.html (visitor-preview)
 *  - pages/visitor/visitor-topic-feedback.html (visitor-feedback)
 */

import { api, escapeHtml, formatDate, getUiStateOverride, url } from '../api.js';
import { getRoleHome, quickDemoLogin } from '../auth.js';
import { evaluatePasswordMetrics } from '../ai-assistant.js';
import { mountLiveExploitLab } from './live-exploit-engine.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  renderStatusBadge,
  showToast,
  validateForm
} from '../main.js';

function bindQuickRoleButtons() {
  document.querySelectorAll('[data-quick-role]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.getAttribute('data-quick-role');
      await quickDemoLogin(role);
      window.location.href = url(getRoleHome(role));
    });
  });
}

/* ==================== 1. TRANG CHỦ (index.html) ==================== */
async function initHomePage() {
  bindQuickRoleButtons();

  // Live Password Strength Mini-Widget
  const pwdInput = document.getElementById('hero-pwd-input');
  const pwdBar = document.getElementById('hero-pwd-bar');
  const pwdResult = document.getElementById('hero-pwd-result');
  if (pwdInput) {
    pwdInput.addEventListener('input', () => {
      const val = pwdInput.value;
      if (!val) {
        pwdBar.style.width = '0%';
        pwdBar.className = '';
        pwdResult.textContent = 'Nhập mật khẩu để hệ thống tính Entropy (bits) & thời gian bẻ khóa.';
        return;
      }
      const m = evaluatePasswordMetrics(val);
      pwdBar.style.width = `${m.score}%`;
      pwdBar.className = m.score >= 65 ? 'is-safe' : m.score >= 45 ? 'is-warn' : 'is-danger';
      pwdResult.innerHTML = `<strong>${escapeHtml(m.level)} (${m.score}/100)</strong> · ${m.entropyBits} bits entropy · Ước tính bẻ khóa: <em>${escapeHtml(m.crackTime)}</em>`;
    });
  }

  const kpiWrap = document.getElementById('home-kpis');
  const chapWrap = document.getElementById('home-chapters-container');
  const searchEl = document.getElementById('home-search');
  const courseFilter = document.getElementById('home-course-filter');

  async function loadHomeData() {
    renderLoadingState(chapWrap, 2);
    if (getUiStateOverride() === 'loading') return;

    try {
      const [courses, chapters, scenarios, questions, lessons] = await Promise.all([
        api.getCollection('courses', {}, { respectUiOverride: true }),
        api.getCollection('chapters', {}, { respectUiOverride: true }),
        api.getCollection('attackScenarios'),
        api.getCollection('awarenessQuestions'),
        api.getCollection('lessons')
      ]);

      kpiWrap.innerHTML = `
        <div class="kpi-card"><div class="kpi-icon">📘</div><div><div class="kpi-label">Khóa học &amp; Bài giảng</div><div class="kpi-value">${courses.length} / ${lessons.length}</div><div class="kpi-hint">Lộ trình đại học CSE</div></div></div>
        <div class="kpi-card"><div class="kpi-icon is-danger">⚔️</div><div><div class="kpi-label">Kịch bản Mô phỏng</div><div class="kpi-value">${scenarios.filter((s) => s.status === 'active').length}</div><div class="kpi-hint">SQLi, Phishing, XSS, Brute-Force...</div></div></div>
        <div class="kpi-card"><div class="kpi-icon is-warn">🛡️</div><div><div class="kpi-label">Câu hỏi Nhận thức</div><div class="kpi-value">${questions.filter((q) => q.status === 'active').length}</div><div class="kpi-hint">Email &amp; URL tình huống thật</div></div></div>
        <div class="kpi-card"><div class="kpi-icon is-ai">✨</div><div><div class="kpi-label">Trợ lý AI Mô phỏng</div><div class="kpi-value">3</div><div class="kpi-hint">AI-1 Password · AI-2 Attack · AI-3 Defense</div></div></div>
      `;

      courseFilter.innerHTML = '<option value="all">Tất cả khóa học</option>' +
        courses.map((c) => `<option value="${c.id}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`).join('');

      const renderChapters = () => {
        const kw = (searchEl.value || '').trim().toLowerCase();
        const cid = courseFilter.value;
        const filtered = chapters.filter((ch) => {
          const matchCourse = cid === 'all' || String(ch.courseId) === cid;
          const matchKw = !kw || ch.title.toLowerCase().includes(kw) || ch.topic.toLowerCase().includes(kw) || ch.summary.toLowerCase().includes(kw);
          return matchCourse && matchKw;
        });

        if (!filtered.length) {
          renderEmptyState(chapWrap, 'Không tìm thấy chương học phù hợp', 'Hãy thử từ khóa khác hoặc chọn lại "Tất cả khóa học".');
          return;
        }
        chapWrap.innerHTML = `
          <div class="grid-3">
            ${filtered.map((ch) => {
              const c = courses.find((x) => x.id === ch.courseId);
              const lCount = lessons.filter((l) => l.chapterId === ch.id).length;
              return `
                <article class="card" style="box-shadow:none">
                  <div class="flex justify-between items-center mb-1">
                    <span class="badge badge-info">${escapeHtml(ch.topic)}</span>
                    <span class="text-sm text-muted">${lCount} bài giảng</span>
                  </div>
                  <h3 class="card-title">${escapeHtml(ch.title)}</h3>
                  <p class="text-sm text-muted mt-1">${escapeHtml(ch.summary)}</p>
                  <div class="flex justify-between items-center mt-2">
                    <span class="text-sm text-muted">${escapeHtml(c ? c.code : '')}</span>
                    <a class="btn btn-sm" href="${url('pages/student/student-lessons.html')}">Xem học liệu →</a>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `;
      };

      searchEl.oninput = renderChapters;
      courseFilter.onchange = renderChapters;
      renderChapters();
    } catch (err) {
      renderErrorState(chapWrap, err.message, loadHomeData);
    }
  }

  await loadHomeData();
}

/* ==================== 2. XEM MÔ PHỎNG MẪU (visitor-attack-preview.html) ==================== */
async function initPreviewPage() {
  bindQuickRoleButtons();
  const root = document.getElementById('preview-root');

  async function loadPreview() {
    renderLoadingState(root, 2);
    if (getUiStateOverride() === 'loading') return;

    try {
      const allScenarios = await api.getCollection('attackScenarios', {}, { respectUiOverride: true });
      const previews = allScenarios.filter((s) => s.status === 'active' && s.isVisitorPreview);
      if (!previews.length) {
        renderEmptyState(root, 'Chưa có kịch bản mẫu công khai nào', 'Quản trị viên có thể bật quyền xem thử cho Khách trong trang Cấu hình tình huống.');
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const initType = (urlParams.get('type') || '').toLowerCase();
      let selected = previews.find((s) => s.type.toLowerCase() === initType) || previews[0];
      let stepIdx = 0;
      let defended = false;
      let activeTab = 'lab'; // 'lab' | 'flow'
      let timer = null;

      const stopTimer = () => {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      };

      const render = () => {
        const step = selected.steps[stepIdx] || selected.steps[0];
        const nodes = [
          { id: 'attacker', icon: '🕵️', label: 'Attacker' },
          { id: 'client', icon: '💻', label: 'Người dùng' },
          { id: 'waf', icon: '🛡️', label: 'Bộ lọc / WAF' },
          { id: 'server', icon: '🖥️', label: 'Máy chủ' },
          { id: 'database', icon: '🗄️', label: 'CSDL' }
        ];

        root.innerHTML = `
          <div class="card">
            <div class="card-head">
              <div class="flex flex-wrap gap-1 items-center">
                ${previews.map((sc) => `
                  <button type="button" class="pentest-pill ${sc.id === selected.id ? 'is-active' : ''}" data-pick-sc="${sc.id}">
                    ${escapeHtml(sc.type)}: ${escapeHtml(sc.title)}
                  </button>
                `).join('')}
              </div>
              <div class="mode-switch" role="group" aria-label="Chuyển chế độ Mã nguồn Mẫu hoặc Bản vá An toàn">
                <button type="button" class="${!defended ? 'is-vuln' : ''}" data-mode="vuln">🔍 Mã nguồn Mẫu (Tìm lỗi)</button>
                <button type="button" class="${defended ? 'is-safe' : ''}" data-mode="safe">🟢 Bản vá An toàn (Đối chiếu)</button>
              </div>
            </div>

            <p class="text-sm text-muted mb-2">${escapeHtml(selected.summary)}</p>

            <div class="tabs" role="tablist">
              <button type="button" class="tab-btn ${activeTab === 'lab' ? 'is-active' : ''}" data-pv-tab="lab">🧪 1. Thực hành Kiểm thử &amp; Đọc Code</button>
              <button type="button" class="tab-btn ${activeTab === 'flow' ? 'is-active' : ''}" data-pv-tab="flow">🧭 2. Mô phỏng Luồng Hệ thống</button>
            </div>

            <!-- Tab 1: 2-Column Interactive Code Review Preview -->
            <div id="pv-live-sandbox" style="${activeTab === 'lab' ? '' : 'display:none'}"></div>

            <!-- Tab 2: Step-by-step Flow Visualizer -->
            <div style="${activeTab === 'flow' ? '' : 'display:none'}">
              <div class="sim-stage">
                <div class="flex justify-between items-center flex-wrap gap-1">
                  <strong style="color:#93c5fd">BƯỚC ${stepIdx + 1}/${selected.steps.length}: ${escapeHtml(step.title)}</strong>
                  <span class="badge ${defended ? 'badge-safe' : 'badge-danger'}">${defended ? 'Đang bật Phòng thủ' : 'Chưa có Phòng thủ'}</span>
                </div>

                <div class="sim-nodes">
                  ${nodes.map((n) => {
                    const isSrc = step.fromNode === n.id;
                    const isDst = step.toNode === n.id;
                    const cls = defended && (isDst || n.id === 'waf') ? 'is-defended' : isSrc ? 'is-source' : isDst ? 'is-target' : '';
                    return `<div class="sim-node ${cls}"><span class="sim-node-ico">${n.icon}</span><span class="sim-node-name">${n.label}</span></div>`;
                  }).join('')}
                </div>

                <div class="sim-packet ${defended ? 'is-safe' : ''}">
                  <strong>LOG:</strong> ${escapeHtml(step.httpOrSqlLog || '')}
                </div>

                <div class="sim-stepper">
                  ${selected.steps.map((st, idx) => `
                    <button type="button" class="sim-step-pill ${idx === stepIdx ? 'is-active' : idx < stepIdx ? 'is-done' : ''}" data-jump="${idx}">
                      Bước ${idx + 1}: ${escapeHtml(st.phase)}
                    </button>
                  `).join('')}
                </div>

                <div class="flex flex-wrap gap-1 mt-1">
                  <button type="button" class="btn btn-sm" id="pv-prev" ${stepIdx === 0 ? 'disabled' : ''}>◀ Bước trước</button>
                  <button type="button" class="btn btn-sm btn-primary" id="pv-play">${timer ? '⏸ Tạm dừng' : '▶ Tự động chạy'}</button>
                  <button type="button" class="btn btn-sm" id="pv-next" ${stepIdx >= selected.steps.length - 1 ? 'disabled' : ''}>Bước tiếp ▶</button>
                  <button type="button" class="btn btn-sm" id="pv-reset">↺ Đặt lại</button>
                </div>
              </div>

              <div class="grid-2 mt-2">
                <div class="alert alert-danger">
                  <strong>⚠️ Hành vi khi chưa kiểm soát:</strong>
                  <p class="text-sm mt-1 mb-1">${escapeHtml(step.attackDetail)}</p>
                  <div class="text-sm"><strong>Tác động:</strong> ${escapeHtml(step.vulnerableOutcome)}</div>
                </div>
                <div class="alert alert-safe">
                  <strong>🛡️ Cơ chế Phòng thủ tương ứng:</strong>
                  <p class="text-sm mt-1 mb-1">${escapeHtml(step.defenseControl)}</p>
                  <div class="text-sm"><strong>Kết quả bảo vệ:</strong> ${escapeHtml(step.defendedOutcome)}</div>
                </div>
              </div>
            </div>
          </div>
        `;

        mountLiveExploitLab(root.querySelector('#pv-live-sandbox'), selected, { defended });

        root.querySelectorAll('[data-pv-tab]').forEach((b) => {
          b.addEventListener('click', () => {
            stopTimer();
            activeTab = b.getAttribute('data-pv-tab');
            render();
          });
        });

        root.querySelectorAll('[data-pick-sc]').forEach((b) => {
          b.addEventListener('click', () => {
            stopTimer();
            selected = previews.find((s) => String(s.id) === b.getAttribute('data-pick-sc')) || previews[0];
            stepIdx = 0;
            render();
          });
        });
        root.querySelectorAll('[data-mode]').forEach((b) => {
          b.addEventListener('click', () => {
            defended = b.getAttribute('data-mode') === 'safe';
            render();
          });
        });
        root.querySelectorAll('[data-jump]').forEach((b) => {
          b.addEventListener('click', () => {
            stopTimer();
            stepIdx = Number(b.getAttribute('data-jump'));
            render();
          });
        });
        root.querySelector('#pv-prev')?.addEventListener('click', () => { stopTimer(); stepIdx = Math.max(0, stepIdx - 1); render(); });
        root.querySelector('#pv-next')?.addEventListener('click', () => { stopTimer(); stepIdx = Math.min(selected.steps.length - 1, stepIdx + 1); render(); });
        root.querySelector('#pv-reset')?.addEventListener('click', () => { stopTimer(); stepIdx = 0; render(); });
        root.querySelector('#pv-play')?.addEventListener('click', () => {
          if (timer) {
            stopTimer();
            render();
            return;
          }
          timer = setInterval(() => {
            if (stepIdx < selected.steps.length - 1) {
              stepIdx++;
              render();
            } else {
              stopTimer();
              render();
            }
          }, 1800);
          render();
        });
      };

      window.addEventListener('sl:select-exercise', (e) => {
        const t = String(e.detail?.type || '').toLowerCase();
        const found = previews.find((s) => s.type.toLowerCase() === t);
        if (!found) return;
        stopTimer();
        selected = found;
        stepIdx = 0;
        activeTab = 'lab';
        render();
      });

      render();
    } catch (err) {
      renderErrorState(root, err.message, loadPreview);
    }
  }

  await loadPreview();
}

/* ==================== 3. GÓP Ý CHỦ ĐỀ (visitor-topic-feedback.html) ==================== */
async function initFeedbackPage() {
  const listWrap = document.getElementById('fb-list-container');
  const searchEl = document.getElementById('fb-search');
  const catEl = document.getElementById('fb-category-filter');
  const statusEl = document.getElementById('fb-status-filter');
  const formEl = document.getElementById('fb-form');

  let feedbacks = [];

  async function loadFeedbacks() {
    renderLoadingState(listWrap, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      feedbacks = await api.getCollection('topicFeedbacks', {}, { respectUiOverride: true });
      renderList();
    } catch (err) {
      renderErrorState(listWrap, err.message, loadFeedbacks);
    }
  }

  function renderList() {
    const kw = (searchEl.value || '').trim().toLowerCase();
    const cat = catEl.value;
    const st = statusEl.value;
    const filtered = feedbacks
      .filter((item) => {
        const okCat = cat === 'all' || item.category === cat;
        const okSt = st === 'all' || item.status === st;
        const okKw = !kw || item.title.toLowerCase().includes(kw) || item.description.toLowerCase().includes(kw) || item.authorName.toLowerCase().includes(kw);
        return okCat && okSt && okKw;
      })
      .sort((a, b) => (b.votes || 0) - (a.votes || 0));

    if (!filtered.length) {
      renderEmptyState(listWrap, 'Chưa có đề xuất nào khớp bộ lọc', 'Hãy thử xóa bộ lọc hoặc gửi đề xuất chủ đề đầu tiên ở biểu mẫu bên cạnh.');
      return;
    }

    listWrap.innerHTML = filtered.map((item) => `
      <article class="card" style="box-shadow:none;margin-bottom:.75rem">
        <div class="flex justify-between items-center flex-wrap gap-1">
          <div class="flex flex-wrap gap-1 items-center">
            <span class="badge badge-info">${escapeHtml(item.category)}</span>
            ${renderStatusBadge(item.status)}
            <span class="badge badge-muted">Ưu tiên: ${escapeHtml(item.priority || 'Trung bình')}</span>
          </div>
          <button type="button" class="btn btn-sm" data-upvote="${item.id}" aria-label="Bình chọn chủ đề này">
            👍 ${item.votes || 0}
          </button>
        </div>
        <h3 class="card-title mt-1">${escapeHtml(item.title)}</h3>
        <p class="text-sm text-muted mt-1 mb-1">${escapeHtml(item.description)}</p>
        <div class="text-sm text-muted">Đề xuất bởi <strong>${escapeHtml(item.authorName)}</strong> · ${formatDate(item.createdAt)}</div>
      </article>
    `).join('');

    listWrap.querySelectorAll('[data-upvote]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-upvote'));
        const item = feedbacks.find((f) => f.id === id);
        if (!item) return;
        const updated = await api.updateItem('topicFeedbacks', id, { votes: (item.votes || 0) + 1 });
        item.votes = updated.votes;
        showToast('Đã bình chọn (+1) cho chủ đề bảo mật!', 'safe');
        renderList();
      });
    });
  }

  searchEl.addEventListener('input', renderList);
  catEl.addEventListener('change', renderList);
  statusEl.addEventListener('change', renderList);

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = validateForm(formEl, {
      authorName: [{ required: true, minLength: 2, message: 'Vui lòng nhập họ tên (tối thiểu 2 ký tự).' }],
      authorEmail: [{ required: true }, { email: true }],
      category: [{ required: true }],
      title: [{ required: true, minLength: 6, message: 'Tiêu đề cần tối thiểu 6 ký tự.' }],
      description: [{ required: true, minLength: 15, message: 'Mô tả cần tối thiểu 15 ký tự để giảng viên hiểu rõ.' }]
    });
    if (!ok) return;

    const created = await api.createItem('topicFeedbacks', {
      authorName: formEl.elements.authorName.value.trim(),
      authorEmail: formEl.elements.authorEmail.value.trim(),
      category: formEl.elements.category.value,
      priority: formEl.elements.priority.value,
      title: formEl.elements.title.value.trim(),
      description: formEl.elements.description.value.trim(),
      votes: 1,
      status: 'pending'
    });
    feedbacks.unshift(created);
    formEl.reset();
    showToast('Đã gửi góp ý chủ đề thành công! Trạng thái: Đang chờ duyệt.', 'safe');
    renderList();
  });

  await loadFeedbacks();
}

async function bootstrap() {
  const page = document.body.getAttribute('data-page');
  await initAppShell({ sidebar: page === 'visitor-preview' });
  if (page === 'visitor-home') await initHomePage();
  if (page === 'visitor-preview') await initPreviewPage();
  if (page === 'visitor-feedback') await initFeedbackPage();
}

bootstrap();
