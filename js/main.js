/**
 * SecureLearn (BTL-24 – CSE122)
 * Khung điều hướng chung (App Shell), giao diện Sáng/Tối, Toast, Modal,
 * Kiểm tra hợp lệ biểu mẫu, Trạng thái Loading/Empty/Error và Thanh QA Demo.
 */

import { api, escapeHtml, getUiStateOverride, setUiStateOverride, url } from './api.js';
import { getCurrentUser, getRoleHome, getRoleLabel, logout, quickDemoLogin, ROLE_META } from './auth.js';

const THEME_KEY = 'securelearn_theme_v3';

export const CODE_REVIEW_TOPICS = [
  {
    id: 'topic-sql',
    icon: '🗄️',
    title: 'Truy vấn & Xử lý Dữ liệu',
    exercises: [
      { id: 'sql-login', label: 'Bài 1.1 · Xác thực Đăng nhập', file: 'authController.js', type: 'SQL Injection', sub: 'login' },
      { id: 'sql-search', label: 'Bài 1.2 · Tra cứu Giao dịch', file: 'txSearchController.js', type: 'SQL Injection', sub: 'search' }
    ]
  },
  {
    id: 'topic-dom',
    icon: '🖥️',
    title: 'Hiển thị DOM & Cookie Phiên',
    exercises: [
      { id: 'xss-forum', label: 'Bài 2.1 · Render Bình luận & Cookie', file: 'forumRender.js', type: 'XSS', sub: 'default' }
    ]
  },
  {
    id: 'topic-auth',
    icon: '🔐',
    title: 'Logic Bộ đếm & Nguồn SSO',
    exercises: [
      { id: 'bf-guard', label: 'Bài 3.1 · Phạm vi Biến đếm Rate-Limit', file: 'adminAuthGuard.js', type: 'Brute-Force', sub: 'default', visitorPreview: true },
      { id: 'sso-origin', label: 'Bài 3.2 · So khớp Chuỗi con Origin', file: 'ssoAuthVerify.js', type: 'Phishing', sub: 'default', visitorPreview: true }
    ]
  },
  {
    id: 'topic-net',
    icon: '🌐',
    title: 'Trạng thái Phiên & Kênh truyền',
    exercises: [
      { id: 'csrf-wallet', label: 'Bài 4.1 · Yêu cầu Xuyên trang (CSRF)', file: 'walletTransfer.js', type: 'CSRF', sub: 'default' },
      { id: 'mitm-transport', label: 'Bài 4.2 · Giao thức & Cờ Secure', file: 'sessionTransport.js', type: 'MitM', sub: 'default' }
    ]
  }
];

export const STATUS_META = {
  active: { label: 'Hoạt động', cls: 'badge-safe' },
  published: { label: 'Đã xuất bản', cls: 'badge-safe' },
  passed: { label: 'Đạt', cls: 'badge-safe' },
  completed: { label: 'Hoàn thành', cls: 'badge-safe' },
  approved: { label: 'Đã duyệt', cls: 'badge-safe' },
  'An toàn': { label: 'An toàn', cls: 'badge-safe' },

  pending: { label: 'Đang chờ', cls: 'badge-warn' },
  planned: { label: 'Đang lên kế hoạch', cls: 'badge-info' },
  draft: { label: 'Bản nháp', cls: 'badge-muted' },
  'Nghi ngờ': { label: 'Nghi ngờ', cls: 'badge-warn' },

  failed: { label: 'Chưa đạt', cls: 'badge-danger' },
  rejected: { label: 'Bị từ chối', cls: 'badge-danger' },
  disabled: { label: 'Vô hiệu hóa', cls: 'badge-danger' },
  'Nguy hiểm': { label: 'Nguy hiểm', cls: 'badge-danger' },

  archived: { label: 'Lưu trữ', cls: 'badge-muted' },
  closed: { label: 'Đã đóng', cls: 'badge-muted' }
};

export function renderStatusBadge(status) {
  const meta = STATUS_META[status] || { label: String(status || '—'), cls: 'badge-muted' };
  return `<span class="badge ${meta.cls}">${escapeHtml(meta.label)}</span>`;
}

export function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

export function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  return next;
}

export function showToast(message, type = 'info') {
  let stack = document.getElementById('sl-toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'sl-toast-stack';
    stack.className = 'sl-toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = `sl-toast is-${type}`;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity .25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

export function openModal({ title, bodyHtml, confirmText = 'Xác nhận', cancelText = 'Đóng', onConfirm = null, confirmClass = 'btn-primary' }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'sl-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = `
    <div class="sl-modal">
      <div class="card-head" style="margin-bottom:.75rem">
        <h3 class="card-title">${escapeHtml(title)}</h3>
        <button type="button" class="sl-icon-btn" data-close-modal aria-label="Đóng hộp thoại">✕</button>
      </div>
      <div class="sl-modal-body">${bodyHtml}</div>
      <div class="flex justify-between items-center mt-2" style="justify-content:flex-end;gap:.5rem">
        <button type="button" class="btn" data-close-modal>${escapeHtml(cancelText)}</button>
        ${onConfirm ? `<button type="button" class="btn ${confirmClass}" data-confirm-modal>${escapeHtml(confirmText)}</button>` : ''}
      </div>
    </div>
  `;
  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('[data-close-modal]')) close();
  });
  const confirmBtn = backdrop.querySelector('[data-confirm-modal]');
  if (confirmBtn && onConfirm) {
    confirmBtn.addEventListener('click', async () => {
      const ok = await onConfirm(backdrop);
      if (ok !== false) close();
    });
  }
  document.body.appendChild(backdrop);
  return { backdrop, close };
}

export function renderLoadingState(container, rows = 3) {
  if (!container) return;
  const blocks = Array.from({ length: rows })
    .map(() => `
      <div class="card" aria-busy="true">
        <div class="skeleton" style="width:45%;height:20px;margin-bottom:.7rem"></div>
        <div class="skeleton" style="width:90%;margin-bottom:.45rem"></div>
        <div class="skeleton" style="width:72%"></div>
      </div>
    `)
    .join('');
  container.innerHTML = `<div class="grid-1" role="status" aria-label="Đang tải dữ liệu">${blocks}</div>`;
}

export function renderEmptyState(container, title = 'Chưa có dữ liệu phù hợp', hint = 'Thử thay đổi bộ lọc tìm kiếm hoặc tạo bản ghi mới.', actionHtml = '') {
  if (!container) return;
  container.innerHTML = `
    <div class="state-box" role="status">
      <div class="state-box-ico" aria-hidden="true">📭</div>
      <h3 style="margin:.2rem 0">${escapeHtml(title)}</h3>
      <p class="text-muted text-sm" style="max-width:46ch;margin:.35rem auto .9rem">${escapeHtml(hint)}</p>
      ${actionHtml}
    </div>
  `;
}

export function renderErrorState(container, message = 'Không thể tải dữ liệu từ Mock API.', onRetry = null) {
  if (!container) return;
  container.innerHTML = `
    <div class="state-box" role="alert" style="border-color:var(--danger-border);background:var(--danger-soft)">
      <div class="state-box-ico" aria-hidden="true">⚠️</div>
      <h3 style="margin:.2rem 0;color:var(--danger)">Đã xảy ra lỗi tải dữ liệu</h3>
      <p class="text-sm" style="max-width:52ch;margin:.35rem auto 1rem">${escapeHtml(message)}</p>
      <div class="flex flex-wrap justify-between gap-1" style="justify-content:center">
        <button type="button" class="btn btn-primary" data-retry-btn>🔄 Thử lại</button>
        <button type="button" class="btn" data-normal-mode-btn>Quay về chế độ bình thường</button>
      </div>
    </div>
  `;
  container.querySelector('[data-retry-btn]')?.addEventListener('click', () => {
    if (getUiStateOverride() === 'error') setUiStateOverride('normal');
    if (onRetry) onRetry();
    else window.location.reload();
  });
  container.querySelector('[data-normal-mode-btn]')?.addEventListener('click', () => {
    setUiStateOverride('normal');
    if (onRetry) onRetry();
    else window.location.reload();
  });
}

export function validateForm(formEl, rules) {
  let valid = true;
  formEl.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  formEl.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

  for (const [name, checks] of Object.entries(rules)) {
    const input = formEl.elements[name];
    if (!input) continue;
    const value = String(input.value ?? '').trim();
    const errEl = formEl.querySelector(`[data-error-for="${name}"]`);
    let errorMsg = '';

    for (const check of checks) {
      if (check.required && !value) {
        errorMsg = check.message || 'Trường này không được để trống.';
        break;
      }
      if (check.minLength && value.length < check.minLength) {
        errorMsg = check.message || `Cần nhập tối thiểu ${check.minLength} ký tự.`;
        break;
      }
      if (check.email && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        errorMsg = check.message || 'Địa chỉ email không đúng định dạng.';
        break;
      }
      if (check.min !== undefined && value !== '' && Number(value) < check.min) {
        errorMsg = check.message || `Giá trị tối thiểu là ${check.min}.`;
        break;
      }
      if (check.max !== undefined && value !== '' && Number(value) > check.max) {
        errorMsg = check.message || `Giá trị tối đa là ${check.max}.`;
        break;
      }
      if (typeof check.custom === 'function') {
        const customErr = check.custom(value, formEl);
        if (customErr) {
          errorMsg = customErr;
          break;
        }
      }
    }

    if (errorMsg) {
      valid = false;
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = errorMsg;
    }
  }
  return valid;
}

function getNavItemsForRole(role) {
  const visitorItems = [
    { label: 'Trang chủ', icon: '🏠', href: 'index.html' },
    { label: 'Mô phỏng mẫu', icon: '🎯', href: 'pages/visitor/visitor-attack-preview.html' },
    { label: 'Góp ý chủ đề', icon: '💡', href: 'pages/visitor/visitor-topic-feedback.html' },
    { label: 'Bản thiết kế UI', icon: '📐', href: 'design/mockups/design-showcase.html' }
  ];
  const studentItems = [
    { label: 'Bảng điều khiển', icon: '📊', href: 'pages/student/student-dashboard.html' },
    { label: 'Bài giảng bảo mật', icon: '📘', href: 'pages/student/student-lessons.html' },
    { label: 'Interactive Code Lab', icon: '🧩', href: 'pages/student/student-attack-sim.html' },
    { label: 'Security Awareness', icon: '🛡️', href: 'pages/student/student-security-awareness.html' },
    { label: 'Crypto & Auth Lab', icon: '🔐', href: 'pages/student/student-crypto-auth.html' },
    { label: 'Phòng thủ & Flashcard', icon: '🃏', href: 'pages/student/student-defense-guide.html' }
  ];
  const teacherItems = [
    { label: 'Bảng điều khiển GV', icon: '📈', href: 'pages/teacher/teacher-dashboard.html' },
    { label: 'Xây tình huống', icon: '⚔️', href: 'pages/teacher/teacher-attack-scenario-build.html' },
    { label: 'Xây bài tập & bài giảng', icon: '📝', href: 'pages/teacher/teacher-exercise-build.html' },
    { label: 'Chấm bài & phản hồi', icon: '✅', href: 'pages/teacher/teacher-grading.html' },
    { label: 'Phân tích lớp', icon: '📊', href: 'pages/teacher/teacher-class-analysis.html' }
  ];
  const adminItems = [
    { label: 'Quản trị hệ thống', icon: '🏛️', href: 'pages/admin/admin-dashboard.html' },
    { label: 'Quản lý người dùng', icon: '👥', href: 'pages/admin/admin-user-management.html' },
    { label: 'Cấu hình tình huống', icon: '⚙️', href: 'pages/admin/admin-scenario-config.html' }
  ];
  if (role === 'student') return studentItems;
  if (role === 'teacher') return teacherItems;
  if (role === 'admin') return adminItems;
  return visitorItems;
}

function isCurrentHref(relHref) {
  const path = window.location.pathname.replace(/\\/g, '/');
  const file = relHref.split('/').pop();
  if (file === 'index.html' && (path.endsWith('/') || path.endsWith('/index.html'))) return true;
  return path.endsWith('/' + file);
}

/**
 * Khởi tạo khung Header, Sidebar, Footer và thanh QA Demo Bar dùng chung cho mọi trang.
 */
export async function initAppShell({ sidebar = true } = {}) {
  initTheme();
  const user = getCurrentUser();
  const role = user ? user.role : 'visitor';
  const navItems = getNavItemsForRole(role);

  let unreadCount = 0;
  if (user) {
    try {
      const notifs = await api.getCollection('notifications');
      unreadCount = notifs.filter((n) => !n.archived && !n.isRead && (n.targetRole === role || n.userId === user.id)).length;
    } catch (_) {
      unreadCount = 0;
    }
  }

  // 1. Header (gọn gàng, nút ☰ Menu mở thanh bên trái dạng Drawer + Dropdown tài khoản)
  const headerEl = document.getElementById('sl-header');
  if (headerEl) {
    const roleMeta = ROLE_META[role] || ROLE_META.visitor;
    headerEl.className = 'sl-header';
    headerEl.innerHTML = `
      <div class="sl-header-inner">
        <div class="flex items-center gap-1">
          <button type="button" class="sl-icon-btn sl-menu-toggle" id="sl-menu-toggle" aria-label="Mở menu điều hướng" aria-expanded="false">☰ <span>Menu</span></button>
          <a class="sl-brand" href="${url('index.html')}">
            <img src="${url('assets/icons/logo.svg')}" alt="SecureLearn">
            <span>SecureLearn<small>BTL-24 · An toàn thông tin</small></span>
          </a>
        </div>

        <nav class="sl-nav-links" aria-label="Điều hướng nhanh">
          ${navItems.slice(0, 4).map((item) => `
            <a class="sl-nav-link ${isCurrentHref(item.href) ? 'is-active' : ''}" href="${url(item.href)}">
              <span aria-hidden="true">${item.icon}</span>${escapeHtml(item.label)}
            </a>
          `).join('')}
        </nav>

        <div class="sl-header-actions">
          <button type="button" class="sl-icon-btn" id="sl-theme-toggle" title="Chuyển chế độ Sáng / Tối" aria-label="Đổi giao diện Sáng hoặc Tối">🌓</button>
          ${user ? `
            <a class="sl-icon-btn" href="${url('pages/shared/notifications.html')}" title="Thông báo" aria-label="Thông báo">
              🔔${unreadCount > 0 ? `<span class="sl-notif-dot">${unreadCount}</span>` : ''}
            </a>
            <div class="sl-user-menu">
              <button type="button" class="btn btn-sm" id="sl-user-menu-btn" aria-haspopup="true" aria-expanded="false">
                <span aria-hidden="true">👤</span>
                <span class="sl-user-name-text">${escapeHtml(user.name)}</span>
                <span aria-hidden="true">▾</span>
              </button>
              <div class="sl-user-dropdown" id="sl-user-dropdown" role="menu">
                <div class="sl-user-dropdown-head">
                  <div style="font-weight:700;font-size:.88rem">${escapeHtml(user.name)}</div>
                  <div class="text-sm text-muted" style="font-size:.75rem">${escapeHtml(user.email)}</div>
                  <span class="badge ${roleMeta.badgeClass} mt-1">${escapeHtml(roleMeta.label)}</span>
                </div>
                <a href="${url('pages/shared/profile.html')}">👤 Hồ sơ cá nhân</a>
                <a href="${url('pages/shared/settings.html')}">⚙️ Cài đặt &amp; 2FA</a>
                <a href="${url('design/mockups/design-showcase.html')}">📐 Mockup &amp; Sitemap</a>
                <button type="button" id="sl-logout-btn" style="color:var(--danger)">🚪 Đăng xuất</button>
              </div>
            </div>
          ` : `
            <a class="btn btn-sm" href="${url('pages/shared/login.html')}">Đăng nhập</a>
            <a class="btn btn-sm btn-primary" href="${url('pages/shared/register.html')}">Đăng ký</a>
          `}
        </div>
      </div>
    `;
  }

  // 2. Left Accordion Sidebar (Docked trên desktop, Slide-over Drawer trên mobile hoặc .no-sidebar)
  const isNoSidebarShell = Boolean(document.querySelector('.sl-shell.no-sidebar')) || !sidebar;
  let sidebarEl = document.getElementById('sl-sidebar');
  if (!sidebarEl) {
    sidebarEl = document.createElement('aside');
    sidebarEl.id = 'sl-sidebar';
    sidebarEl.setAttribute('aria-label', 'Menu điều hướng');
    document.body.appendChild(sidebarEl);
  }
  const sharedLinks = user
    ? [
        { label: 'Hồ sơ cá nhân', icon: '👤', href: 'pages/shared/profile.html' },
        { label: 'Thông báo', icon: '🔔', href: 'pages/shared/notifications.html' },
        { label: 'Cài đặt hệ thống', icon: '⚙️', href: 'pages/shared/settings.html' }
      ]
    : [
        { label: 'Đăng nhập', icon: '🔑', href: 'pages/shared/login.html' },
        { label: 'Đăng ký Sinh viên', icon: '✍️', href: 'pages/shared/register.html' }
      ];

  const isLabPage = isCurrentHref('student-attack-sim.html');
  const isPreviewPage = isCurrentHref('visitor-attack-preview.html');
  const searchParams = new URLSearchParams(window.location.search);
  const curType = searchParams.get('type') || (isLabPage ? 'SQL Injection' : isPreviewPage ? 'Phishing' : '');
  const curSub = searchParams.get('sub') || 'login';

  const topicGroups = CODE_REVIEW_TOPICS.map((topic, idx) => ({
    id: topic.id,
    sectionLabel: idx === 0 ? 'Chủ đề Code Review' : '',
    icon: topic.icon,
    title: topic.title,
    items: topic.exercises.map((ex) => {
      const targetBase = role === 'visitor' && ex.visitorPreview
        ? 'pages/visitor/visitor-attack-preview.html'
        : 'pages/student/student-attack-sim.html';
      const href = `${targetBase}?type=${encodeURIComponent(ex.type)}&sub=${encodeURIComponent(ex.sub)}`;
      const onMatchingPage = isLabPage || (isPreviewPage && ex.visitorPreview);
      const isExActive = onMatchingPage
        && curType.toLowerCase() === ex.type.toLowerCase()
        && (ex.type !== 'SQL Injection' || ex.sub === curSub);
      return {
        label: ex.label,
        icon: '▸',
        href,
        file: ex.file,
        exType: ex.type,
        exSub: ex.sub,
        visitorPreview: Boolean(ex.visitorPreview),
        isActive: isExActive
      };
    })
  }));

  const accountGroup = {
    id: 'account',
    icon: '⚙️',
    title: 'Tài khoản & Hệ thống',
    items: [
      ...sharedLinks,
      { label: 'Mockup & Sitemap', icon: '📐', href: 'design/mockups/design-showcase.html' }
    ]
  };

  const sidebarGroups = [];
  if (role === 'student') {
    sidebarGroups.push(
      ...topicGroups,
      {
        id: 'modules',
        sectionLabel: 'Học tập & Hệ thống',
        icon: '📘',
        title: 'Học liệu & Mô-đun Khác',
        items: navItems.filter((i) => !i.href.includes('student-attack-sim.html'))
      },
      accountGroup
    );
  } else if (role === 'visitor') {
    sidebarGroups.push(
      ...topicGroups,
      {
        id: 'explore',
        sectionLabel: 'Điều hướng',
        icon: '🌐',
        title: 'Khám phá Nền tảng',
        items: navItems
      },
      accountGroup
    );
  } else {
    sidebarGroups.push(
      {
        id: 'workspace',
        sectionLabel: 'Quản lý',
        icon: '🧭',
        title: `Không gian ${getRoleLabel(role)}`,
        items: navItems
      },
      ...topicGroups,
      accountGroup
    );
  }

  const activeGroupIdx = sidebarGroups.findIndex((g) =>
    g.items.some((item) => item.isActive || (!item.exType && isCurrentHref(item.href)))
  );
  const defaultOpenIdx = activeGroupIdx >= 0 ? activeGroupIdx : 0;

  sidebarEl.className = isNoSidebarShell ? 'sl-sidebar is-drawer' : 'sl-sidebar';
  sidebarEl.innerHTML = `
    <div class="sl-sidebar-head">
      <strong style="font-size:.94rem">🧩 Danh mục Thực hành</strong>
      <button type="button" class="sl-icon-btn" id="sl-sidebar-close" aria-label="Đóng menu">✕</button>
    </div>
    <nav class="sl-side-accordions" aria-label="Danh mục chủ đề và bài tập">
      ${sidebarGroups.map((group, idx) => {
        const isOpen = idx === defaultOpenIdx;
        const bodyId = `sl-side-acc-body-${group.id}`;
        return `
          ${group.sectionLabel ? `<div class="sl-side-section-label">${escapeHtml(group.sectionLabel)}</div>` : ''}
          <div class="sl-side-acc ${isOpen ? 'is-open' : ''}">
            <button type="button" class="sl-side-acc-btn" data-side-acc="${group.id}" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="${bodyId}">
              <span class="sl-side-acc-label"><span aria-hidden="true">${group.icon}</span><span>${escapeHtml(group.title)}</span></span>
              <span class="sl-side-acc-meta">
                <span class="sl-side-acc-count">${group.items.length}</span>
                <span class="sl-acc-chev" aria-hidden="true">▾</span>
              </span>
            </button>
            <div class="sl-side-acc-body" id="${bodyId}">
              ${group.items.map((item) => {
                const active = item.isActive || (!item.exType && isCurrentHref(item.href));
                const exAttrs = item.exType
                  ? ` data-ex-type="${escapeHtml(item.exType)}" data-ex-sub="${escapeHtml(item.exSub || 'default')}" data-visitor-preview="${item.visitorPreview ? 'true' : 'false'}"`
                  : '';
                return `
                  <a class="sl-side-link ${active ? 'is-active' : ''}" href="${url(item.href)}"${exAttrs}>
                    <span aria-hidden="true">${item.icon}</span>
                    <span class="sl-side-link-text">
                      <span>${escapeHtml(item.label)}</span>
                      ${item.file ? `<small class="sl-ex-sub">${escapeHtml(item.file)}</small>` : ''}
                    </span>
                  </a>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </nav>
  `;

  // Exclusive Accordion: mở 1 chủ đề sẽ tự đóng các chủ đề khác để giữ sidebar luôn gọn
  sidebarEl.querySelectorAll('[data-side-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const acc = btn.closest('.sl-side-acc');
      if (!acc) return;
      const willOpen = !acc.classList.contains('is-open');
      if (willOpen) {
        sidebarEl.querySelectorAll('.sl-side-acc.is-open').forEach((other) => {
          if (other !== acc) {
            other.classList.remove('is-open');
            other.querySelector('[data-side-acc]')?.setAttribute('aria-expanded', 'false');
          }
        });
      }
      acc.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  let overlay = document.getElementById('sl-sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'sl-sidebar-overlay';
    overlay.className = 'sl-sidebar-overlay';
    document.body.appendChild(overlay);
  }
  const menuBtn = document.getElementById('sl-menu-toggle');
  const isDrawerMode = () => isNoSidebarShell || window.innerWidth <= 1080;

  const toggleSidebar = (force) => {
    if (isDrawerMode()) {
      const open = force !== undefined ? force : !sidebarEl.classList.contains('is-open');
      sidebarEl.classList.toggle('is-open', open);
      overlay.classList.toggle('is-open', open);
      menuBtn?.setAttribute('aria-expanded', String(open));
    } else {
      const willCollapse = force !== undefined ? !force : !document.body.classList.contains('is-sidebar-collapsed');
      document.body.classList.toggle('is-sidebar-collapsed', willCollapse);
      menuBtn?.setAttribute('aria-expanded', String(!willCollapse));
    }
  };
  if (menuBtn && !isDrawerMode()) {
    menuBtn.setAttribute('aria-expanded', 'true');
  }
  menuBtn?.addEventListener('click', () => toggleSidebar());
  document.getElementById('sl-sidebar-close')?.addEventListener('click', () => toggleSidebar(false));
  overlay.addEventListener('click', () => toggleSidebar(false));

  // Chuyển bài tập tức thì không cần tải lại trang khi đang ở trang Lab / Preview
  sidebarEl.querySelectorAll('[data-ex-type]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const exType = link.dataset.exType;
      const exSub = link.dataset.exSub || 'default';
      const canInlineSwitch = isLabPage || (isPreviewPage && link.dataset.visitorPreview === 'true');
      if (!canInlineSwitch) return;
      e.preventDefault();
      try {
        window.history.replaceState(null, '', link.href);
      } catch (_) {}
      sidebarEl.querySelectorAll('.sl-side-link.is-active').forEach((el) => el.classList.remove('is-active'));
      link.classList.add('is-active');
      if (isDrawerMode()) toggleSidebar(false);
      window.dispatchEvent(new CustomEvent('sl:select-exercise', { detail: { type: exType, sub: exSub } }));
    });
  });

  // User dropdown toggle
  const userMenuBtn = document.getElementById('sl-user-menu-btn');
  const userDropdown = document.getElementById('sl-user-dropdown');
  if (userMenuBtn && userDropdown) {
    userMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !userDropdown.classList.contains('is-open');
      userDropdown.classList.toggle('is-open', open);
      userMenuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!userDropdown.contains(e.target) && e.target !== userMenuBtn) {
        userDropdown.classList.remove('is-open');
        userMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleSidebar(false);
      userDropdown?.classList.remove('is-open');
    }
  });

  // 3. Footer
  const footerEl = document.getElementById('sl-footer');
  if (footerEl) {
    footerEl.className = 'sl-footer';
    footerEl.innerHTML = `
      <div class="sl-footer-inner">
        <div><strong>SecureLearn</strong> — BTL-24 Học phần Phát triển Ứng dụng Web cơ bản (CSE122) · Nhóm 3 sinh viên.</div>
        <div class="flex flex-wrap gap-1">
          <a href="${url('index.html')}">Trang chủ</a> ·
          <a href="${url('design/mockups/design-showcase.html')}">Mockup UI</a> ·
          <a href="${url('pages/shared/settings.html')}">Cài đặt</a> ·
          <a href="${url('pages/shared/403.html')}">Demo 403</a> ·
          <a href="${url('pages/shared/404.html')}">Demo 404</a>
        </div>
      </div>
    `;
  }

  // 4. Sự kiện Header
  document.getElementById('sl-theme-toggle')?.addEventListener('click', () => {
    const mode = toggleTheme();
    showToast(mode === 'dark' ? 'Đã bật Chế độ Tối (Dark Mode)' : 'Đã bật Chế độ Sáng (Light Mode)', 'info');
  });
  document.getElementById('sl-logout-btn')?.addEventListener('click', () => logout(true));

  // 5. Thanh QA Demo Bar (hỗ trợ kiểm thử 4 vai trò & trạng thái Tải/Rỗng/Lỗi khi bảo vệ)
  mountQaDemoBar(role);
}

async function mountQaDemoBar(currentRole) {
  if (document.getElementById('sl-qa-bar')) return;
  const apiMode = await api.getMode();
  const uiState = getUiStateOverride();

  const wrap = document.createElement('div');
  wrap.id = 'sl-qa-bar';
  wrap.className = 'sl-qa-bar no-print';
  wrap.innerHTML = `
    <div class="sl-qa-panel" id="sl-qa-panel">
      <div class="flex justify-between items-center mb-1">
        <strong style="font-size:.86rem">🛠️ Demo &amp; Kiểm thử Bảo vệ</strong>
        <span class="badge ${apiMode === 'rest' ? 'badge-safe' : 'badge-info'}">${apiMode === 'rest' ? 'REST API' : 'LocalStorage'}</span>
      </div>
      <p class="text-muted" style="font-size:.75rem;margin:0 0 .6rem">Chuyển nhanh vai trò hoặc kiểm thử trạng thái Đang tải / Rỗng / Lỗi trên mọi màn hình.</p>

      <div style="font-size:.74rem;font-weight:700;margin-bottom:.35rem">1. Chuyển nhanh Vai trò:</div>
      <div class="flex flex-wrap gap-1 mb-2">
        <button type="button" class="btn btn-sm ${currentRole === 'visitor' ? 'btn-primary' : ''}" data-qa-role="visitor">Khách</button>
        <button type="button" class="btn btn-sm ${currentRole === 'student' ? 'btn-primary' : ''}" data-qa-role="student">Sinh viên</button>
        <button type="button" class="btn btn-sm ${currentRole === 'teacher' ? 'btn-primary' : ''}" data-qa-role="teacher">Giảng viên</button>
        <button type="button" class="btn btn-sm ${currentRole === 'admin' ? 'btn-primary' : ''}" data-qa-role="admin">Admin</button>
      </div>

      <div style="font-size:.74rem;font-weight:700;margin-bottom:.35rem">2. Mô phỏng Trạng thái Dữ liệu:</div>
      <div class="flex flex-wrap gap-1 mb-2">
        <button type="button" class="btn btn-sm ${uiState === 'normal' ? 'btn-safe' : ''}" data-qa-state="normal">Bình thường</button>
        <button type="button" class="btn btn-sm ${uiState === 'loading' ? 'btn-warn' : ''}" data-qa-state="loading">Đang tải</button>
        <button type="button" class="btn btn-sm ${uiState === 'empty' ? 'btn-warn' : ''}" data-qa-state="empty">Rỗng</button>
        <button type="button" class="btn btn-sm ${uiState === 'error' ? 'btn-danger' : ''}" data-qa-state="error">Lỗi API</button>
      </div>

      <button type="button" class="btn btn-sm" style="width:100%" id="sl-qa-reset">♻️ Khôi phục dữ liệu gốc db.json</button>
    </div>
    <button type="button" class="sl-qa-pill" id="sl-qa-toggle">🛠️ Demo QA ${uiState !== 'normal' ? `(${uiState})` : ''}</button>
  `;
  document.body.appendChild(wrap);

  const panel = wrap.querySelector('#sl-qa-panel');
  wrap.querySelector('#sl-qa-toggle').addEventListener('click', () => panel.classList.toggle('is-open'));

  wrap.querySelectorAll('[data-qa-role]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetRole = btn.getAttribute('data-qa-role');
      await quickDemoLogin(targetRole);
      window.location.href = url(getRoleHome(targetRole));
    });
  });

  wrap.querySelectorAll('[data-qa-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setUiStateOverride(btn.getAttribute('data-qa-state'));
      window.location.reload();
    });
  });

  wrap.querySelector('#sl-qa-reset').addEventListener('click', async () => {
    await api.resetDatabase();
    setUiStateOverride('normal');
    showToast('Đã khôi phục toàn bộ dữ liệu gốc từ db.json!', 'safe');
    setTimeout(() => window.location.reload(), 450);
  });
}
