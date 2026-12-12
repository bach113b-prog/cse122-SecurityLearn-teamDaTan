/**
 * SecureLearn (BTL-24 – CSE122)
 * Quản lý phiên đăng nhập giả lập, kiểm soát phân quyền vai trò (RBAC)
 * và mô phỏng cơ chế chống Brute-Force (khóa tạm sau 5 lần sai).
 */

import { api, url } from './api.js';

const SESSION_KEY = 'securelearn_current_user';
const LOCK_KEY = 'securelearn_login_attempts';

export const ROLE_META = {
  visitor: { label: 'Khách', badgeClass: 'badge-info', home: 'index.html' },
  student: { label: 'Sinh viên', badgeClass: 'badge-safe', home: 'pages/student/student-dashboard.html' },
  teacher: { label: 'Giảng viên', badgeClass: 'badge-warn', home: 'pages/teacher/teacher-dashboard.html' },
  admin: { label: 'Quản trị viên', badgeClass: 'badge-ai', home: 'pages/admin/admin-dashboard.html' }
};

export function getCurrentUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  const safeUser = { ...user };
  delete safeUser.password;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function getRoleHome(role) {
  return (ROLE_META[role] || ROLE_META.visitor).home;
}

export function getRoleLabel(role) {
  return (ROLE_META[role] || ROLE_META.visitor).label;
}

export function getLoginLockState() {
  const raw = localStorage.getItem(LOCK_KEY);
  if (!raw) return { count: 0, lockedUntil: 0 };
  try {
    return JSON.parse(raw);
  } catch (_) {
    return { count: 0, lockedUntil: 0 };
  }
}

export function resetLoginLock() {
  localStorage.removeItem(LOCK_KEY);
}

export async function login(email, password) {
  const lock = getLoginLockState();
  const now = Date.now();
  if (lock.lockedUntil && now < lock.lockedUntil) {
    const secs = Math.ceil((lock.lockedUntil - now) / 1000);
    throw new Error(`Tài khoản đang bị khóa tạm ${secs} giây do nhập sai quá 5 lần (Cơ chế chống Brute-Force).`);
  }

  const users = await api.getCollection('users');
  const found = users.find((u) => String(u.email).toLowerCase() === String(email).trim().toLowerCase());

  if (!found || found.password !== password) {
    const nextCount = (lock.count || 0) + 1;
    const lockedUntil = nextCount >= 5 ? Date.now() + 15000 : 0;
    localStorage.setItem(LOCK_KEY, JSON.stringify({ count: nextCount >= 5 ? 0 : nextCount, lockedUntil }));
    if (lockedUntil) {
      throw new Error('Bạn đã nhập sai 5 lần liên tiếp! Hệ thống kích hoạt khóa tạm 15 giây (Rate-Limit chống Brute-Force).');
    }
    throw new Error(`Email hoặc mật khẩu không đúng (lần sai ${nextCount}/5).`);
  }

  if (found.status === 'disabled') {
    throw new Error('Tài khoản này đang bị Vô hiệu hóa bởi Quản trị viên. Vui lòng liên hệ bộ phận hỗ trợ.');
  }

  resetLoginLock();
  return setCurrentUser(found);
}

export async function quickDemoLogin(role) {
  if (role === 'visitor') {
    setCurrentUser(null);
    return null;
  }
  const users = await api.getCollection('users');
  const preferredEmails = {
    student: '2551271124@e.tlu.edu.vn',
    teacher: 'gv.minh@tlu.edu.vn',
    admin: 'admin@securelearn.edu.vn'
  };
  let user = users.find((u) => u.email === preferredEmails[role] && u.status === 'active');
  if (!user) {
    user = users.find((u) => u.role === role && u.status === 'active');
  }
  if (!user) throw new Error(`Không tìm thấy tài khoản demo hoạt động cho vai trò ${role}`);
  return setCurrentUser(user);
}

export async function registerStudent({ name, code, email, password, department }) {
  const users = await api.getCollection('users');
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error('Địa chỉ email này đã được đăng ký trong hệ thống.');
  }
  const created = await api.createItem('users', {
    code: code.trim() || `SV${Date.now().toString().slice(-6)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: 'student',
    department: department?.trim() || 'Lớp 67CNTT-ATTT',
    status: 'active',
    mfaEnabled: false,
    completedLessonIds: []
  });
  return setCurrentUser(created);
}

export function logout(redirect = true) {
  localStorage.removeItem(SESSION_KEY);
  if (redirect) {
    window.location.href = url('pages/shared/login.html');
  }
}

/**
 * Kiểm tra quyền truy cập trang. Nếu chưa đúng vai trò, điều hướng tới 403.html kèm vai trò yêu cầu.
 */
export function requireRole(allowedRoles = []) {
  const user = getCurrentUser();
  const currentRole = user ? user.role : 'visitor';
  if (!allowedRoles.length || allowedRoles.includes(currentRole)) {
    return user;
  }
  const target = encodeURIComponent(window.location.pathname + window.location.search);
  const need = encodeURIComponent(allowedRoles.join(','));
  window.location.href = url(`pages/shared/403.html?need=${need}&from=${target}`);
  return null;
}

export async function refreshCurrentUser() {
  const current = getCurrentUser();
  if (!current) return null;
  const fresh = await api.getItem('users', current.id);
  if (fresh && fresh.status !== 'disabled') {
    return setCurrentUser(fresh);
  }
  return current;
}
