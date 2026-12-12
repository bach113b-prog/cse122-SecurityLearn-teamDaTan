/**
 * SecureLearn (BTL-24 – CSE122)
 * Logic cho 3 màn hình Quản trị viên (Admin):
 *  1. admin-dashboard.html
 *  2. admin-user-management.html (C/R/U/D – Vô hiệu hóa / Mở khóa)
 *  3. admin-scenario-config.html (Cấu hình tình huống mẫu, Chính sách mật khẩu, Khóa học/Chương, Ma trận phân quyền)
 */

import { api, escapeHtml, formatDate, getUiStateOverride } from '../api.js';
import { getRoleLabel, requireRole } from '../auth.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  renderStatusBadge,
  showToast,
  validateForm
} from '../main.js';

async function appendAudit(adminUser, action, detail, severity = 'info') {
  try {
    await api.createItem('auditLogs', {
      actor: adminUser.name,
      role: 'admin',
      action,
      detail,
      severity
    });
  } catch (_) {
    // Không chặn luồng chính
  }
}

/* ==================== 1. ADMIN DASHBOARD ==================== */
async function initAdminDashboard() {
  const root = document.getElementById('ad-dash-root');

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      const [users, courses, scenarios, questions, submissions, aiLogs, auditLogs, feedbacks] = await Promise.all([
        api.getCollection('users', {}, { respectUiOverride: true }),
        api.getCollection('courses', {}, { respectUiOverride: true }),
        api.getCollection('attackScenarios'),
        api.getCollection('awarenessQuestions'),
        api.getCollection('submissions'),
        api.getCollection('aiTutorLogs'),
        api.getCollection('auditLogs'),
        api.getCollection('topicFeedbacks')
      ]);

      if (!users.length && !courses.length) {
        renderEmptyState(root, 'Chưa có dữ liệu quản trị', 'Kiểm tra kết nối Mock API hoặc tắt chế độ kiểm thử Rỗng.');
        return;
      }

      const activeUsers = users.filter((u) => u.status === 'active').length;
      const disabledUsers = users.filter((u) => u.status === 'disabled').length;
      const apiMode = await api.getMode();

      root.innerHTML = `
        <section class="grid-4 mb-2">
          <div class="kpi-card"><div class="kpi-icon">👥</div><div><div class="kpi-label">Tổng tài khoản</div><div class="kpi-value">${users.length}</div><div class="kpi-hint">${activeUsers} hoạt động · ${disabledUsers} vô hiệu hóa</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-safe">📚</div><div><div class="kpi-label">Khóa học / Kịch bản</div><div class="kpi-value">${courses.length} / ${scenarios.length}</div><div class="kpi-hint">${questions.length} câu hỏi nhận thức</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-warn">📝</div><div><div class="kpi-label">Tổng bài nộp SV</div><div class="kpi-value">${submissions.length}</div><div class="kpi-hint">${feedbacks.length} góp ý chủ đề từ Khách</div></div></div>
          <div class="kpi-card"><div class="kpi-icon is-ai">✨</div><div><div class="kpi-label">Nhật ký AI Tutor</div><div class="kpi-value">${aiLogs.length}</div><div class="kpi-hint">Chế độ DB: ${apiMode === 'rest' ? 'REST Server' : 'LocalStorage'}</div></div></div>
        </section>

        <div class="grid-side">
          <section class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">🛡️ Nhật ký Kiểm toán &amp; Sự kiện Bảo mật (Audit Log)</h2>
                <p class="card-sub">Theo dõi thao tác quản trị, khóa tài khoản và sự kiện bảo mật toàn hệ thống</p>
              </div>
            </div>
            <div class="table-wrap">
              <table class="sl-table">
                <thead><tr><th>Thời gian</th><th>Tác nhân</th><th>Hành động</th><th>Chi tiết</th></tr></thead>
                <tbody>
                  ${auditLogs.slice().reverse().slice(0, 10).map((log) => `
                    <tr>
                      <td class="text-sm text-muted">${formatDate(log.createdAt)}</td>
                      <td><strong>${escapeHtml(log.actor)}</strong></td>
                      <td><span class="badge ${log.severity === 'danger' ? 'badge-danger' : log.severity === 'warning' ? 'badge-warn' : 'badge-info'} mono">${escapeHtml(log.action)}</span></td>
                      <td class="text-sm">${escapeHtml(log.detail)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>

          <aside class="card">
            <h2 class="card-title mb-1">📊 Cơ cấu Người dùng theo Vai trò</h2>
            ${['student', 'teacher', 'admin'].map((r) => {
              const cnt = users.filter((u) => u.role === r).length;
              const pct = users.length ? Math.round((cnt / users.length) * 100) : 0;
              return `
                <div class="mb-2">
                  <div class="flex justify-between text-sm">
                    <strong>${escapeHtml(getRoleLabel(r))}</strong>
                    <span>${cnt} tài khoản (${pct}%)</span>
                  </div>
                  <div class="meter mt-1"><span style="width:${pct}%"></span></div>
                </div>
              `;
            }).join('')}
            <hr style="border:0;border-top:1px solid var(--border);margin:1rem 0">
            <h3 class="card-title mb-1">💡 Góp ý Chủ đề Mới từ Khách</h3>
            <div class="form-grid" style="gap:.45rem">
              ${feedbacks.slice(0, 3).map((fb) => `
                <div class="alert alert-info text-sm" style="padding:.55rem .75rem">
                  <strong>${escapeHtml(fb.title)}</strong><br>
                  <span class="text-muted">👍 ${fb.votes} · ${escapeHtml(fb.authorName)}</span>
                </div>
              `).join('')}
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

/* ==================== 2. ADMIN USER MANAGEMENT ==================== */
async function initUserManagement(adminUser) {
  const root = document.getElementById('ad-users-root');
  let users = [];
  let searchKw = '';
  let roleFilter = 'all';
  let statusFilter = 'all';
  let editingId = null;

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      users = await api.getCollection('users', {}, { respectUiOverride: true });
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    const editing = editingId ? users.find((u) => u.id === editingId) : null;
    const filtered = users.filter((u) => {
      const okRole = roleFilter === 'all' || u.role === roleFilter;
      const okStatus = statusFilter === 'all' || u.status === statusFilter;
      const okKw = !searchKw || u.name.toLowerCase().includes(searchKw) || u.email.toLowerCase().includes(searchKw) || String(u.code || '').toLowerCase().includes(searchKw);
      return okRole && okStatus && okKw;
    });

    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <div class="toolbar">
            <input id="au-search" type="search" class="input" placeholder="Tìm theo tên, email, mã SV/GV..." value="${escapeHtml(searchKw)}">
            <select id="au-role" class="select">
              <option value="all">Mọi vai trò</option>
              <option value="student" ${roleFilter === 'student' ? 'selected' : ''}>Sinh viên</option>
              <option value="teacher" ${roleFilter === 'teacher' ? 'selected' : ''}>Giảng viên</option>
              <option value="admin" ${roleFilter === 'admin' ? 'selected' : ''}>Quản trị viên</option>
            </select>
            <select id="au-status" class="select">
              <option value="all">Mọi trạng thái</option>
              <option value="active" ${statusFilter === 'active' ? 'selected' : ''}>Hoạt động</option>
              <option value="disabled" ${statusFilter === 'disabled' ? 'selected' : ''}>Vô hiệu hóa</option>
            </select>
          </div>

          ${filtered.length ? `
            <div class="table-wrap">
              <table class="sl-table">
                <thead><tr><th>Tài khoản</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${filtered.map((u) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(u.name)}</strong> <span class="text-sm text-muted mono">(${escapeHtml(u.code || '—')})</span>
                        <div class="text-sm text-muted">${escapeHtml(u.email)} · ${escapeHtml(u.department || '')}</div>
                      </td>
                      <td><span class="badge ${u.role === 'admin' ? 'badge-ai' : u.role === 'teacher' ? 'badge-warn' : 'badge-safe'}">${escapeHtml(getRoleLabel(u.role))}</span></td>
                      <td>${renderStatusBadge(u.status)}</td>
                      <td>
                        <div class="flex gap-1">
                          <button type="button" class="btn btn-sm" data-edit-u="${u.id}">✏️ Sửa</button>
                          <button type="button" class="btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-safe'}" data-toggle-u="${u.id}" ${u.id === adminUser.id ? 'disabled title="Không thể tự khóa tài khoản đang đăng nhập"' : ''}>
                            ${u.status === 'active' ? 'Vô hiệu hóa' : 'Mở khóa'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="state-box">Không có người dùng nào khớp bộ lọc.</div>'}
        </section>

        <aside class="card">
          <div class="flex justify-between items-center mb-1">
            <h2 class="card-title">${editing ? `✏️ Sửa tài khoản #${editing.id}` : '➕ Tạo Người dùng Mới'}</h2>
            ${editing ? '<button type="button" class="btn btn-sm btn-ghost" id="au-cancel">Hủy</button>' : ''}
          </div>
          <form id="au-form" class="form-grid" novalidate>
            <div class="field">
              <label for="au-name">Họ và tên <span class="req">*</span></label>
              <input id="au-name" name="name" type="text" class="input" value="${escapeHtml(editing?.name || '')}">
              <span class="field-error" data-error-for="name"></span>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="au-code">Mã SV/GV <span class="req">*</span></label>
                <input id="au-code" name="code" type="text" class="input" value="${escapeHtml(editing?.code || '')}" placeholder="VD: 2551271250">
                <span class="field-error" data-error-for="code"></span>
              </div>
              <div class="field">
                <label for="au-role-sel">Vai trò <span class="req">*</span></label>
                <select id="au-role-sel" name="role" class="select">
                  <option value="student" ${editing?.role === 'student' ? 'selected' : ''}>Sinh viên</option>
                  <option value="teacher" ${editing?.role === 'teacher' ? 'selected' : ''}>Giảng viên</option>
                  <option value="admin" ${editing?.role === 'admin' ? 'selected' : ''}>Quản trị viên</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="au-email">Email <span class="req">*</span></label>
              <input id="au-email" name="email" type="email" class="input" value="${escapeHtml(editing?.email || '')}">
              <span class="field-error" data-error-for="email"></span>
            </div>
            <div class="field">
              <label for="au-dept">Đơn vị / Lớp</label>
              <input id="au-dept" name="department" type="text" class="input" value="${escapeHtml(editing?.department || 'Lớp 67CNTT-ATTT')}">
            </div>
            ${!editing ? `
              <div class="field">
                <label for="au-pwd">Mật khẩu khởi tạo <span class="req">*</span></label>
                <input id="au-pwd" name="password" type="text" class="input mono" value="Secure@2026!">
                <span class="field-error" data-error-for="password"></span>
              </div>
            ` : ''}
            <button type="submit" class="btn btn-primary">💾 ${editing ? 'Lưu cập nhật tài khoản' : 'Tạo tài khoản mới'}</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelector('#au-search').addEventListener('input', (e) => { searchKw = e.target.value.trim().toLowerCase(); render(); });
    root.querySelector('#au-role').addEventListener('change', (e) => { roleFilter = e.target.value; render(); });
    root.querySelector('#au-status').addEventListener('change', (e) => { statusFilter = e.target.value; render(); });
    root.querySelector('#au-cancel')?.addEventListener('click', () => { editingId = null; render(); });

    root.querySelectorAll('[data-edit-u]').forEach((b) => {
      b.addEventListener('click', () => { editingId = Number(b.getAttribute('data-edit-u')); render(); });
    });

    root.querySelectorAll('[data-toggle-u]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-u'));
        if (id === adminUser.id) return;
        const target = users.find((x) => x.id === id);
        const nextStatus = target.status === 'active' ? 'disabled' : 'active';
        await api.updateItem('users', id, { status: nextStatus });
        target.status = nextStatus;
        await appendAudit(adminUser, nextStatus === 'disabled' ? 'DISABLE_USER' : 'ENABLE_USER', `${nextStatus === 'disabled' ? 'Vô hiệu hóa' : 'Mở khóa'} tài khoản ${target.email}`, nextStatus === 'disabled' ? 'warning' : 'info');
        showToast(nextStatus === 'disabled' ? `Đã vô hiệu hóa tài khoản ${target.email}.` : `Đã mở khóa tài khoản ${target.email}!`, 'safe');
        render();
      });
    });

    root.querySelector('#au-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const rules = {
        name: [{ required: true, minLength: 2 }],
        code: [{ required: true, minLength: 3 }],
        email: [{ required: true }, { email: true }]
      };
      if (!editing) rules.password = [{ required: true, minLength: 8, message: 'Mật khẩu tối thiểu 8 ký tự.' }];
      if (!validateForm(f, rules)) return;

      const emailVal = f.elements.email.value.trim().toLowerCase();
      if (!editing && users.some((u) => u.email.toLowerCase() === emailVal)) {
        showToast('Email này đã tồn tại trong hệ thống!', 'danger');
        return;
      }

      if (editing) {
        const updated = await api.updateItem('users', editing.id, {
          name: f.elements.name.value.trim(),
          code: f.elements.code.value.trim(),
          role: f.elements.role.value,
          email: emailVal,
          department: f.elements.department.value.trim()
        });
        users = users.map((u) => (u.id === editing.id ? updated : u));
        await appendAudit(adminUser, 'UPDATE_USER', `Cập nhật quyền/thông tin tài khoản ${emailVal} (${f.elements.role.value})`);
        showToast('Đã cập nhật người dùng!', 'safe');
      } else {
        const created = await api.createItem('users', {
          name: f.elements.name.value.trim(),
          code: f.elements.code.value.trim(),
          role: f.elements.role.value,
          email: emailVal,
          department: f.elements.department.value.trim(),
          password: f.elements.password.value,
          status: 'active',
          mfaEnabled: false,
          completedLessonIds: []
        });
        users.push(created);
        await appendAudit(adminUser, 'CREATE_USER', `Tạo tài khoản mới ${emailVal} với vai trò ${f.elements.role.value}`);
        showToast('Đã tạo người dùng mới thành công!', 'safe');
      }
      editingId = null;
      render();
    });
  }

  await load();
}

/* ==================== 3. ADMIN SCENARIO & POLICY CONFIG ==================== */
async function initScenarioConfig(adminUser) {
  const root = document.getElementById('ad-config-root');
  let activeTab = 'scenarios';
  let scenarios = [];
  let policies = [];
  let courses = [];
  let chapters = [];
  let permissions = [];

  document.querySelectorAll('[data-ctab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ctab]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeTab = btn.getAttribute('data-ctab');
      render();
    });
  });

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      [scenarios, policies, courses, chapters, permissions] = await Promise.all([
        api.getCollection('attackScenarios', {}, { respectUiOverride: true }),
        api.getCollection('passwordPolicies'),
        api.getCollection('courses'),
        api.getCollection('chapters'),
        api.getCollection('modulePermissions')
      ]);
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    if (activeTab === 'scenarios') renderScenariosTab();
    else if (activeTab === 'policies') renderPoliciesTab();
    else if (activeTab === 'curriculum') renderCurriculumTab();
    else renderPermissionsTab();
  }

  function renderScenariosTab() {
    root.innerHTML = `
      <section class="card">
        <h2 class="card-title mb-1">🎯 Cấu hình Bộ Tình huống Mẫu &amp; Quyền Xem thử cho Khách</h2>
        <p class="text-sm text-muted mb-2">Bật/tắt quyền hiển thị công khai trên trang <code>visitor-attack-preview.html</code> và trạng thái hoạt động của từng kịch bản.</p>
        <div class="table-wrap">
          <table class="sl-table">
            <thead><tr><th>Kịch bản</th><th>Loại</th><th>Khách xem thử</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              ${scenarios.map((s) => `
                <tr>
                  <td><strong>${escapeHtml(s.title)}</strong></td>
                  <td><span class="badge badge-danger">${escapeHtml(s.type)}</span></td>
                  <td><span class="badge ${s.isVisitorPreview ? 'badge-safe' : 'badge-muted'}">${s.isVisitorPreview ? 'Công khai (Khách)' : 'Chỉ Sinh viên'}</span></td>
                  <td>${renderStatusBadge(s.status)}</td>
                  <td>
                    <div class="flex gap-1">
                      <button type="button" class="btn btn-sm" data-toggle-preview="${s.id}">${s.isVisitorPreview ? 'Tắt xem thử' : 'Bật xem thử Khách'}</button>
                      <button type="button" class="btn btn-sm ${s.status === 'active' ? 'btn-danger' : 'btn-safe'}" data-toggle-sc-st="${s.id}">${s.status === 'active' ? 'Vô hiệu hóa' : 'Kích hoạt'}</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-toggle-preview]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-preview'));
        const s = scenarios.find((x) => x.id === id);
        await api.updateItem('attackScenarios', id, { isVisitorPreview: !s.isVisitorPreview });
        s.isVisitorPreview = !s.isVisitorPreview;
        await appendAudit(adminUser, 'CONFIG_SCENARIO', `Đổi quyền xem thử Khách của kịch bản "${s.title}" → ${s.isVisitorPreview}`);
        showToast('Đã cập nhật cấu hình xem thử Khách!', 'safe');
        renderScenariosTab();
      });
    });

    root.querySelectorAll('[data-toggle-sc-st]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-sc-st'));
        const s = scenarios.find((x) => x.id === id);
        const next = s.status === 'active' ? 'disabled' : 'active';
        await api.updateItem('attackScenarios', id, { status: next });
        s.status = next;
        showToast('Đã cập nhật trạng thái kịch bản!', 'info');
        renderScenariosTab();
      });
    });
  }

  function renderPoliciesTab() {
    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <h2 class="card-title mb-2">🔐 Chính sách Mật khẩu Hệ thống (passwordPolicies)</h2>
          <div class="form-grid" style="gap:.7rem">
            ${policies.map((p) => `
              <article class="card" style="box-shadow:none;border-color:${p.isActive ? 'var(--safe)' : 'var(--border)'}">
                <div class="flex justify-between items-center flex-wrap gap-1">
                  <strong>${escapeHtml(p.name)}</strong>
                  <div class="flex gap-1 items-center">
                    ${p.isActive ? '<span class="badge badge-safe">✓ Đang áp dụng toàn hệ thống</span>' : `<button type="button" class="btn btn-sm btn-primary" data-activate-policy="${p.id}">Áp dụng chính sách này</button>`}
                  </div>
                </div>
                <p class="text-sm text-muted mt-1 mb-1">${escapeHtml(p.description || '')}</p>
                <div class="flex flex-wrap gap-1 text-sm">
                  <span class="badge badge-info">Tối thiểu ${p.minLength} ký tự</span>
                  <span class="badge badge-muted">Chữ hoa: ${p.requireUpper ? 'Có' : 'Không'}</span>
                  <span class="badge badge-muted">Số: ${p.requireNumber ? 'Có' : 'Không'}</span>
                  <span class="badge badge-muted">Ký tự đặc biệt: ${p.requireSpecial ? 'Có' : 'Không'}</span>
                </div>
              </article>
            `).join('')}
          </div>
        </section>

        <aside class="card">
          <h2 class="card-title mb-1">➕ Tạo Chính sách Mật khẩu Mới</h2>
          <form id="pol-form" class="form-grid" novalidate>
            <div class="field">
              <label for="pol-name">Tên chính sách <span class="req">*</span></label>
              <input id="pol-name" name="name" type="text" class="input" placeholder="VD: Chính sách Học kỳ 2 (14 ký tự)">
              <span class="field-error" data-error-for="name"></span>
            </div>
            <div class="field">
              <label for="pol-len">Độ dài tối thiểu (6 – 32) <span class="req">*</span></label>
              <input id="pol-len" name="minLength" type="number" min="6" max="32" class="input" value="14">
              <span class="field-error" data-error-for="minLength"></span>
            </div>
            <label class="flex items-center gap-1 text-sm"><input type="checkbox" name="requireUpper" checked> Bắt buộc chữ in hoa (A-Z)</label>
            <label class="flex items-center gap-1 text-sm"><input type="checkbox" name="requireNumber" checked> Bắt buộc chữ số (0-9)</label>
            <label class="flex items-center gap-1 text-sm"><input type="checkbox" name="requireSpecial" checked> Bắt buộc ký tự đặc biệt (!@#)</label>
            <button type="submit" class="btn btn-primary">💾 Lưu chính sách mới</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-activate-policy]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-activate-policy'));
        for (const p of policies) {
          const active = p.id === id;
          if (p.isActive !== active) {
            await api.updateItem('passwordPolicies', p.id, { isActive: active, status: active ? 'active' : p.status });
            p.isActive = active;
          }
        }
        const chosen = policies.find((p) => p.id === id);
        await appendAudit(adminUser, 'UPDATE_POLICY', `Kích hoạt chính sách mật khẩu: ${chosen?.name}`);
        showToast(`Đã áp dụng chính sách "${chosen?.name}" cho toàn hệ thống!`, 'safe');
        renderPoliciesTab();
      });
    });

    root.querySelector('#pol-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      if (!validateForm(f, {
        name: [{ required: true, minLength: 4 }],
        minLength: [{ required: true }, { min: 6, max: 32 }]
      })) return;
      const created = await api.createItem('passwordPolicies', {
        name: f.elements.name.value.trim(),
        minLength: Number(f.elements.minLength.value),
        requireUpper: f.elements.requireUpper.checked,
        requireLower: true,
        requireNumber: f.elements.requireNumber.checked,
        requireSpecial: f.elements.requireSpecial.checked,
        blockCommonWords: true,
        maxAgeDays: 120,
        isActive: false,
        status: 'active',
        description: 'Chính sách mật khẩu tùy chỉnh tạo bởi Quản trị viên.'
      });
      policies.push(created);
      showToast('Đã thêm chính sách mật khẩu mới!', 'safe');
      renderPoliciesTab();
    });
  }

  function renderCurriculumTab() {
    root.innerHTML = `
      <div class="grid-side">
        <section class="card">
          <h2 class="card-title mb-2">📘 Khóa học &amp; Chương trình An toàn thông tin</h2>
          <div class="table-wrap mb-2">
            <table class="sl-table">
              <thead><tr><th>Mã</th><th>Tên khóa học</th><th>Mức độ</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                ${courses.map((c) => `
                  <tr>
                    <td class="mono"><strong>${escapeHtml(c.code)}</strong></td>
                    <td>${escapeHtml(c.title)}</td>
                    <td>${escapeHtml(c.level)}</td>
                    <td>${renderStatusBadge(c.status)}</td>
                    <td><button type="button" class="btn btn-sm" data-toggle-course="${c.id}">${c.status === 'active' ? 'Đóng khóa' : 'Mở lại'}</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <h3 class="card-title mb-1">Danh mục Chương (${chapters.length})</h3>
          <div class="grid-2" style="gap:.6rem">
            ${chapters.map((ch) => `<div class="alert alert-info text-sm"><strong>${escapeHtml(ch.title)}</strong><div class="text-muted">${escapeHtml(ch.summary)}</div></div>`).join('')}
          </div>
        </section>

        <aside class="card">
          <h2 class="card-title mb-1">➕ Thêm Chương học Mới</h2>
          <form id="ch-form" class="form-grid" novalidate>
            <div class="field">
              <label for="ch-course">Thuộc khóa học</label>
              <select id="ch-course" name="courseId" class="select">
                ${courses.map((c) => `<option value="${c.id}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="ch-title">Tên chương <span class="req">*</span></label>
              <input id="ch-title" name="title" type="text" class="input" placeholder="VD: Chương 7: An toàn Điện toán Đám mây">
              <span class="field-error" data-error-for="title"></span>
            </div>
            <div class="field">
              <label for="ch-topic">Chủ đề ngắn <span class="req">*</span></label>
              <input id="ch-topic" name="topic" type="text" class="input" placeholder="VD: Cloud Security">
              <span class="field-error" data-error-for="topic"></span>
            </div>
            <div class="field">
              <label for="ch-sum">Mô tả chương <span class="req">*</span></label>
              <textarea id="ch-sum" name="summary" class="textarea"></textarea>
              <span class="field-error" data-error-for="summary"></span>
            </div>
            <button type="submit" class="btn btn-primary">💾 Thêm chương mới</button>
          </form>
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-toggle-course]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-toggle-course'));
        const c = courses.find((x) => x.id === id);
        const next = c.status === 'active' ? 'closed' : 'active';
        await api.updateItem('courses', id, { status: next });
        c.status = next;
        showToast('Đã cập nhật trạng thái khóa học!', 'info');
        renderCurriculumTab();
      });
    });

    root.querySelector('#ch-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      if (!validateForm(f, { title: [{ required: true, minLength: 5 }], topic: [{ required: true, minLength: 2 }], summary: [{ required: true, minLength: 10 }] })) return;
      const created = await api.createItem('chapters', {
        courseId: Number(f.elements.courseId.value),
        order: chapters.length + 1,
        title: f.elements.title.value.trim(),
        topic: f.elements.topic.value.trim(),
        summary: f.elements.summary.value.trim(),
        status: 'active'
      });
      chapters.push(created);
      showToast('Đã thêm chương học mới vào chương trình!', 'safe');
      renderCurriculumTab();
    });
  }

  function renderPermissionsTab() {
    root.innerHTML = `
      <section class="card">
        <h2 class="card-title mb-1">🔑 Ma trận Phân quyền Truy cập Module (RBAC)</h2>
        <p class="text-sm text-muted mb-2">Bật/tắt quyền truy cập từng phân hệ theo vai trò và lưu trực tiếp vào <code>modulePermissions</code>.</p>
        <div class="table-wrap">
          <table class="sl-table">
            <thead><tr><th>Phân hệ / Chức năng</th><th>Khách</th><th>Sinh viên</th><th>Giảng viên</th><th>Admin</th></tr></thead>
            <tbody>
              ${permissions.map((p) => `
                <tr>
                  <td><strong>${escapeHtml(p.module)}</strong></td>
                  ${['visitor', 'student', 'teacher', 'admin'].map((role) => `
                    <td>
                      <input type="checkbox" data-perm="${p.id}:${role}" ${p[role] ? 'checked' : ''} ${role === 'admin' ? 'disabled' : ''} aria-label="${escapeHtml(p.module)} - ${role}">
                    </td>
                  `).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-perm]').forEach((cb) => {
      cb.addEventListener('change', async () => {
        const [idStr, role] = cb.getAttribute('data-perm').split(':');
        const id = Number(idStr);
        const item = permissions.find((x) => x.id === id);
        await api.updateItem('modulePermissions', id, { [role]: cb.checked });
        item[role] = cb.checked;
        await appendAudit(adminUser, 'UPDATE_RBAC', `Cập nhật quyền [${item.module}] cho ${role}: ${cb.checked ? 'Cho phép' : 'Thu hồi'}`);
        showToast('Đã lưu thay đổi phân quyền RBAC!', 'safe');
      });
    });
  }

  await load();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['admin']);
  if (!user) return;
  const page = document.body.getAttribute('data-page');
  if (page === 'admin-dashboard') await initAdminDashboard();
  if (page === 'admin-users') await initUserManagement(user);
  if (page === 'admin-config') await initScenarioConfig(user);
}

bootstrap();
