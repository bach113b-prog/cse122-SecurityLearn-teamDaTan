/**
 * SecureLearn (BTL-24 – CSE122)
 * Logic cho 8 màn hình Dùng chung:
 * login, register, forgot-password, profile, settings, notifications, 403, 404
 */

import { api, escapeHtml, formatDate, getUiStateOverride, url } from '../api.js';
import {
  getCurrentUser,
  getRoleHome,
  getRoleLabel,
  login,
  quickDemoLogin,
  registerStudent,
  setCurrentUser
} from '../auth.js';
import { evaluatePasswordMetrics } from '../ai-assistant.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  showToast,
  toggleTheme,
  validateForm
} from '../main.js';

async function getActivePolicy() {
  const policies = await api.getCollection('passwordPolicies');
  return policies.find((p) => p.isActive) || policies[0] || { minLength: 12, requireUpper: true, requireLower: true, requireNumber: true, requireSpecial: true };
}

/* ==================== 1. LOGIN ==================== */
async function initLoginPage() {
  const form = document.getElementById('login-form');
  const alertEl = document.getElementById('login-alert');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.innerHTML = '';
    const ok = validateForm(form, {
      email: [{ required: true }, { email: true }],
      password: [{ required: true, minLength: 4, message: 'Vui lòng nhập mật khẩu.' }]
    });
    if (!ok) return;

    try {
      const user = await login(form.elements.email.value, form.elements.password.value);
      showToast(`Chào mừng ${user.name} (${getRoleLabel(user.role)})!`, 'safe');
      setTimeout(() => { window.location.href = url(getRoleHome(user.role)); }, 350);
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-danger" role="alert">${escapeHtml(err.message)}</div>`;
    }
  });

  document.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.getAttribute('data-demo-login');
      const user = await quickDemoLogin(role);
      showToast(`Đăng nhập Demo thành công: ${user.name}`, 'safe');
      setTimeout(() => { window.location.href = url(getRoleHome(role)); }, 300);
    });
  });
}

/* ==================== 2. REGISTER ==================== */
async function initRegisterPage() {
  const form = document.getElementById('register-form');
  const alertEl = document.getElementById('reg-alert');
  const pwdInput = document.getElementById('reg-password');
  const pwdBar = document.getElementById('reg-pwd-bar');
  const pwdHints = document.getElementById('reg-pwd-hints');
  const policy = await getActivePolicy();

  pwdInput.addEventListener('input', () => {
    const m = evaluatePasswordMetrics(pwdInput.value, policy);
    pwdBar.style.width = `${m.score}%`;
    pwdBar.className = m.score >= 65 ? 'is-safe' : m.score >= 45 ? 'is-warn' : 'is-danger';
    pwdHints.innerHTML = `Độ mạnh: <strong>${escapeHtml(m.level)} (${m.score}/100)</strong> · Chính sách: tối thiểu ${policy.minLength} ký tự.`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.innerHTML = '';
    const ok = validateForm(form, {
      name: [{ required: true, minLength: 3, message: 'Họ tên tối thiểu 3 ký tự.' }],
      code: [{ required: true, minLength: 4, message: 'Vui lòng nhập Mã sinh viên.' }],
      email: [{ required: true }, { email: true }],
      password: [
        { required: true },
        {
          custom: (val) => {
            const m = evaluatePasswordMetrics(val, policy);
            const failed = m.checks.find((c) => !c.pass);
            return failed ? `Chưa đạt chính sách mật khẩu: ${failed.label}` : '';
          }
        }
      ],
      confirmPassword: [
        { required: true },
        { custom: (val, f) => (val !== f.elements.password.value ? 'Mật khẩu nhập lại chưa khớp.' : '') }
      ]
    });
    if (!ok) return;

    try {
      const user = await registerStudent({
        name: form.elements.name.value,
        code: form.elements.code.value,
        email: form.elements.email.value,
        password: form.elements.password.value,
        department: form.elements.department.value
      });
      showToast(`Tạo tài khoản thành công cho ${user.name}!`, 'safe');
      setTimeout(() => { window.location.href = url(getRoleHome('student')); }, 400);
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-danger" role="alert">${escapeHtml(err.message)}</div>`;
    }
  });
}

/* ==================== 3. FORGOT PASSWORD ==================== */
async function initForgotPage() {
  const body = document.getElementById('fp-body');
  const alertEl = document.getElementById('fp-alert');
  const ind = document.getElementById('fp-steps-indicator');
  const policy = await getActivePolicy();

  let targetUser = null;
  let generatedOtp = '';

  const setStepBadge = (step) => {
    const spans = ind.querySelectorAll('span');
    spans.forEach((sp, i) => {
      sp.className = i + 1 === step ? 'badge badge-info' : i + 1 < step ? 'badge badge-safe' : 'badge badge-muted';
    });
  };

  function renderStep1() {
    setStepBadge(1);
    body.innerHTML = `
      <form id="fp-step1" class="form-grid" novalidate>
        <div class="field">
          <label for="fp-email">Nhập email tài khoản đã đăng ký <span class="req">*</span></label>
          <input id="fp-email" name="email" type="email" class="input" value="2551271124@e.tlu.edu.vn">
          <span class="field-error" data-error-for="email"></span>
        </div>
        <button type="submit" class="btn btn-primary">Gửi mã xác thực OTP →</button>
      </form>
    `;
    body.querySelector('#fp-step1').addEventListener('submit', async (e) => {
      e.preventDefault();
      alertEl.innerHTML = '';
      if (!validateForm(e.target, { email: [{ required: true }, { email: true }] })) return;
      const users = await api.getCollection('users');
      const email = e.target.elements.email.value.trim().toLowerCase();
      targetUser = users.find((u) => u.email.toLowerCase() === email);
      if (!targetUser) {
        alertEl.innerHTML = '<div class="alert alert-danger">Không tìm thấy tài khoản khớp với email này trong hệ thống mẫu.</div>';
        return;
      }
      generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
      renderStep2();
    });
  }

  function renderStep2() {
    setStepBadge(2);
    alertEl.innerHTML = `<div class="alert alert-info">📩 <strong>Hộp thư Sandbox Mô phỏng:</strong> Mã OTP của bạn là <code style="font-size:1.05rem">${generatedOtp}</code> (chỉ dùng nội bộ để kiểm thử).</div>`;
    body.innerHTML = `
      <form id="fp-step2" class="form-grid" novalidate>
        <div class="field">
          <label for="fp-otp">Nhập mã OTP 6 chữ số <span class="req">*</span></label>
          <input id="fp-otp" name="otp" type="text" class="input mono" maxlength="6" placeholder="Nhập 6 chữ số...">
          <span class="field-error" data-error-for="otp"></span>
        </div>
        <button type="submit" class="btn btn-primary">Xác minh OTP →</button>
      </form>
    `;
    body.querySelector('#fp-step2').addEventListener('submit', (e) => {
      e.preventDefault();
      if (e.target.elements.otp.value.trim() !== generatedOtp) {
        alertEl.innerHTML = `<div class="alert alert-danger">Mã OTP chưa chính xác. Mã sandbox hiện tại là <code>${generatedOtp}</code>.</div>`;
        return;
      }
      alertEl.innerHTML = '<div class="alert alert-safe">✓ Xác minh OTP thành công! Hãy đặt mật khẩu mới đạt chuẩn bảo mật.</div>';
      renderStep3();
    });
  }

  function renderStep3() {
    setStepBadge(3);
    body.innerHTML = `
      <form id="fp-step3" class="form-grid" novalidate>
        <div class="field">
          <label for="fp-newpwd">Mật khẩu mới <span class="req">*</span></label>
          <input id="fp-newpwd" name="newPassword" type="password" class="input" placeholder="Tối thiểu ${policy.minLength} ký tự, hoa/thường/số/đặc biệt">
          <span class="field-error" data-error-for="newPassword"></span>
        </div>
        <button type="submit" class="btn btn-safe">Lưu mật khẩu mới</button>
      </form>
    `;
    body.querySelector('#fp-step3').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = validateForm(e.target, {
        newPassword: [
          { required: true },
          {
            custom: (val) => {
              const m = evaluatePasswordMetrics(val, policy);
              const failed = m.checks.find((c) => !c.pass);
              return failed ? failed.label : '';
            }
          }
        ]
      });
      if (!ok) return;
      await api.updateItem('users', targetUser.id, { password: e.target.elements.newPassword.value });
      showToast('Đã cập nhật mật khẩu mới thành công!', 'safe');
      alertEl.innerHTML = '<div class="alert alert-safe">🎉 Đổi mật khẩu thành công! Bạn có thể quay lại trang Đăng nhập với mật khẩu mới.</div>';
      body.innerHTML = `<a class="btn btn-primary" href="login.html">Đi tới trang Đăng nhập →</a>`;
    });
  }

  renderStep1();
}

/* ==================== 4. PROFILE ==================== */
async function initProfilePage() {
  const root = document.getElementById('profile-root');
  const user = getCurrentUser();
  if (!user) {
    renderEmptyState(root, 'Bạn chưa đăng nhập', 'Vui lòng đăng nhập để xem và chỉnh sửa hồ sơ cá nhân.', `<a class="btn btn-primary" href="login.html">🔑 Đăng nhập ngay</a>`);
    return;
  }

  const submissions = await api.getCollection('submissions', { userId: user.id });
  const passedCount = submissions.filter((s) => s.status === 'passed').length;

  root.innerHTML = `
    <div class="grid-side">
      <section class="card">
        <h2 class="card-title mb-2">Thông tin Cá nhân</h2>
        <form id="profile-form" class="form-grid" novalidate>
          <div class="form-row">
            <div class="field">
              <label for="pf-name">Họ và tên <span class="req">*</span></label>
              <input id="pf-name" name="name" type="text" class="input" value="${escapeHtml(user.name)}">
              <span class="field-error" data-error-for="name"></span>
            </div>
            <div class="field">
              <label for="pf-code">Mã định danh</label>
              <input id="pf-code" name="code" type="text" class="input" value="${escapeHtml(user.code || '')}">
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="pf-email">Email</label>
              <input id="pf-email" type="email" class="input" value="${escapeHtml(user.email)}" disabled>
            </div>
            <div class="field">
              <label for="pf-dept">Đơn vị / Lớp</label>
              <input id="pf-dept" name="department" type="text" class="input" value="${escapeHtml(user.department || '')}">
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:fit-content">💾 Lưu thay đổi hồ sơ</button>
        </form>
      </section>

      <aside class="card">
        <h2 class="card-title mb-1">🏅 Huy hiệu &amp; An toàn Tài khoản</h2>
        <div class="flex flex-wrap gap-1 mb-2">
          <span class="badge badge-info">Vai trò: ${escapeHtml(getRoleLabel(user.role))}</span>
          <span class="badge ${user.mfaEnabled ? 'badge-safe' : 'badge-warn'}">${user.mfaEnabled ? '✓ Đã bật 2FA' : '⚠ Chưa bật 2FA'}</span>
        </div>
        <div class="alert alert-safe mb-1"><strong>🛡️ Phản xạ Bảo mật:</strong> ${passedCount} bài thực hành đạt chuẩn.</div>
        <div class="alert alert-info"><strong>📘 Bài giảng hoàn thành:</strong> ${(user.completedLessonIds || []).length} bài giảng.</div>
      </aside>
    </div>
  `;

  root.querySelector('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(e.target, { name: [{ required: true, minLength: 2 }] })) return;
    const updated = await api.updateItem('users', user.id, {
      name: e.target.elements.name.value.trim(),
      code: e.target.elements.code.value.trim(),
      department: e.target.elements.department.value.trim()
    });
    setCurrentUser(updated);
    showToast('Đã cập nhật hồ sơ cá nhân thành công!', 'safe');
    setTimeout(() => window.location.reload(), 400);
  });
}

/* ==================== 5. SETTINGS ==================== */
async function initSettingsPage() {
  const root = document.getElementById('settings-root');
  const user = getCurrentUser();
  const apiMode = await api.getMode();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  root.innerHTML = `
    <div class="grid-2">
      <section class="card">
        <h2 class="card-title mb-1">🎨 Giao diện &amp; Bảo mật Tài khoản</h2>
        <div class="flex justify-between items-center mt-2 mb-2">
          <div>
            <strong>Chế độ Sáng / Tối (Dark Mode)</strong>
            <div class="text-sm text-muted">Hiện tại: ${isDark ? 'Chế độ Tối' : 'Chế độ Sáng'}</div>
          </div>
          <button type="button" class="btn" id="set-theme-btn">🌓 Đổi giao diện</button>
        </div>
        <hr style="border:0;border-top:1px solid var(--border);margin:1rem 0">
        <div class="flex justify-between items-center">
          <div>
            <strong>Xác thực 2 lớp (2FA TOTP mô phỏng)</strong>
            <div class="text-sm text-muted">${user ? (user.mfaEnabled ? 'Đang bật bảo vệ 2 lớp cho tài khoản.' : 'Chưa bật — khuyến nghị kích hoạt.') : 'Đăng nhập để cấu hình 2FA.'}</div>
          </div>
          ${user ? `<button type="button" class="btn ${user.mfaEnabled ? 'btn-safe' : 'btn-primary'}" id="set-mfa-btn">${user.mfaEnabled ? '✓ Đang bật (Tắt)' : 'Bật 2FA'}</button>` : ''}
        </div>
      </section>

      <section class="card">
        <h2 class="card-title mb-1">🗄️ Quản lý Dữ liệu Mock API</h2>
        <p class="text-sm text-muted">Chế độ kết nối hiện tại: <span class="badge badge-info">${apiMode === 'rest' ? 'Python REST Server (/api/*)' : 'Static db.json + LocalStorage'}</span></p>
        <div class="flex flex-wrap gap-1 mt-2">
          <button type="button" class="btn" id="set-export-btn">⬇️ Xuất dữ liệu DB (.json)</button>
          <button type="button" class="btn btn-danger" id="set-reset-btn">♻️ Khôi phục dữ liệu mẫu gốc</button>
        </div>
      </section>
    </div>
  `;

  root.querySelector('#set-theme-btn').addEventListener('click', () => {
    toggleTheme();
    initSettingsPage();
  });

  root.querySelector('#set-mfa-btn')?.addEventListener('click', async () => {
    const next = !user.mfaEnabled;
    const updated = await api.updateItem('users', user.id, { mfaEnabled: next });
    setCurrentUser(updated);
    showToast(next ? 'Đã kích hoạt xác thực 2 lớp (2FA)!' : 'Đã tắt 2FA mô phỏng.', next ? 'safe' : 'warn');
    initSettingsPage();
  });

  root.querySelector('#set-export-btn').addEventListener('click', async () => {
    const db = await api.exportDatabase();
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'securelearn-db-export.json';
    a.click();
    showToast('Đã xuất tệp sao lưu JSON!', 'safe');
  });

  root.querySelector('#set-reset-btn').addEventListener('click', async () => {
    await api.resetDatabase();
    showToast('Đã khôi phục toàn bộ dữ liệu gốc từ db.json!', 'safe');
    setTimeout(() => window.location.reload(), 450);
  });
}

/* ==================== 6. NOTIFICATIONS ==================== */
async function initNotificationsPage() {
  const listEl = document.getElementById('notif-list');
  const filterEl = document.getElementById('notif-filter');
  const markAllBtn = document.getElementById('mark-all-read-btn');
  const user = getCurrentUser();
  const role = user ? user.role : 'visitor';

  let items = [];

  async function loadNotifs() {
    renderLoadingState(listEl, 3);
    if (getUiStateOverride() === 'loading') return;
    try {
      const all = await api.getCollection('notifications', {}, { respectUiOverride: true });
      items = all.filter((n) => !n.archived && (n.targetRole === role || (user && n.userId === user.id)));
      render();
    } catch (err) {
      renderErrorState(listEl, err.message, loadNotifs);
    }
  }

  function render() {
    const f = filterEl.value;
    const visible = items.filter((n) => {
      if (f === 'unread') return !n.isRead;
      if (f !== 'all') return n.category === f;
      return true;
    });
    if (!visible.length) {
      renderEmptyState(listEl, 'Không có thông báo nào', 'Bạn đã xem hết thông báo hoặc chưa có thông báo cho mục lọc này.');
      return;
    }
    listEl.innerHTML = visible.map((n) => `
      <article class="card" style="box-shadow:none;margin-bottom:.65rem;border-left:4px solid ${n.isRead ? 'var(--border)' : 'var(--primary)'}">
        <div class="flex justify-between items-center flex-wrap gap-1">
          <div class="flex items-center gap-1">
            ${!n.isRead ? '<span class="badge badge-info">Mới</span>' : '<span class="badge badge-muted">Đã đọc</span>'}
            <strong>${escapeHtml(n.title)}</strong>
          </div>
          <div class="flex gap-1">
            ${!n.isRead ? `<button type="button" class="btn btn-sm" data-read="${n.id}">✓ Đã đọc</button>` : ''}
            <button type="button" class="btn btn-sm btn-ghost" data-archive="${n.id}">Lưu trữ</button>
          </div>
        </div>
        <p class="text-sm text-muted mt-1 mb-1">${escapeHtml(n.message)}</p>
        <div class="text-sm text-muted">${formatDate(n.createdAt)}</div>
      </article>
    `).join('');

    listEl.querySelectorAll('[data-read]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-read'));
        await api.updateItem('notifications', id, { isRead: true });
        items = items.map((x) => (x.id === id ? { ...x, isRead: true } : x));
        render();
      });
    });
    listEl.querySelectorAll('[data-archive]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = Number(b.getAttribute('data-archive'));
        await api.updateItem('notifications', id, { archived: true });
        items = items.filter((x) => x.id !== id);
        showToast('Đã lưu trữ thông báo.', 'info');
        render();
      });
    });
  }

  filterEl.addEventListener('change', render);
  markAllBtn.addEventListener('click', async () => {
    for (const n of items.filter((x) => !x.isRead)) {
      await api.updateItem('notifications', n.id, { isRead: true });
      n.isRead = true;
    }
    showToast('Đã đánh dấu toàn bộ thông báo là đã đọc!', 'safe');
    render();
  });

  await loadNotifs();
}

/* ==================== 7. 403 FORBIDDEN ==================== */
function init403Page() {
  const params = new URLSearchParams(window.location.search);
  const need = params.get('need') || 'student';
  const neededRoles = need.split(',').filter(Boolean);
  const user = getCurrentUser();
  const desc = document.getElementById('err403-desc');
  const actions = document.getElementById('err403-actions');

  desc.innerHTML = `Vai trò hiện tại của bạn là <strong>${escapeHtml(getRoleLabel(user ? user.role : 'visitor'))}</strong>. Trang bạn yêu cầu cần quyền: <strong>${escapeHtml(neededRoles.map(getRoleLabel).join(' / '))}</strong>.`;

  actions.innerHTML = `
    ${neededRoles.map((r) => `<button type="button" class="btn btn-primary" data-switch-role="${escapeHtml(r)}">Chuyển sang vai trò ${escapeHtml(getRoleLabel(r))}</button>`).join('')}
    <a class="btn" href="${url('index.html')}">🏠 Về Trang chủ</a>
  `;

  actions.querySelectorAll('[data-switch-role]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = btn.getAttribute('data-switch-role');
      await quickDemoLogin(r);
      window.location.href = url(getRoleHome(r));
    });
  });
}

async function bootstrap() {
  const page = document.body.getAttribute('data-page');
  const hasSidebar = ['shared-profile', 'shared-settings', 'shared-notifications'].includes(page);
  await initAppShell({ sidebar: hasSidebar });

  if (page === 'shared-login') await initLoginPage();
  if (page === 'shared-register') await initRegisterPage();
  if (page === 'shared-forgot') await initForgotPage();
  if (page === 'shared-profile') await initProfilePage();
  if (page === 'shared-settings') await initSettingsPage();
  if (page === 'shared-notifications') await initNotificationsPage();
  if (page === 'shared-403') init403Page();
}

bootstrap();
