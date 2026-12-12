/**
 * SecureLearn (BTL-24 – CSE122)
 * Lớp giao tiếp dữ liệu Mock API chế độ kép:
 * 1) Gọi REST API thật tới server.py (/api/<collection>) nếu máy chủ đang chạy.
 * 2) Tự động dự phòng sang fetch('db.json') + LocalStorage nếu mở qua Live Server / GitHub Pages.
 */

const STORAGE_KEY = 'securelearn_db_v2';
const UI_STATE_KEY = 'securelearn_ui_state';

let _apiModeCache = null; // 'rest' | 'local'
let _glossaryCache = null;

export function getAppRoot() {
  const meta = document.querySelector('meta[name="app-root"]');
  return meta ? meta.getAttribute('content') : './';
}

export function url(relPath) {
  const root = getAppRoot();
  const clean = String(relPath || '').replace(/^\/+/, '');
  return root.endsWith('/') ? root + clean : root + '/' + clean;
}

/**
 * Phòng chống XSS tuyệt đối khi hiển thị payload tấn công hoặc dữ liệu người dùng ra DOM.
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return String(isoStr);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getUiStateOverride() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('uiState');
  if (fromQuery && ['normal', 'loading', 'empty', 'error'].includes(fromQuery)) {
    return fromQuery;
  }
  return sessionStorage.getItem(UI_STATE_KEY) || 'normal';
}

export function setUiStateOverride(state) {
  const valid = ['normal', 'loading', 'empty', 'error'].includes(state) ? state : 'normal';
  sessionStorage.setItem(UI_STATE_KEY, valid);
  return valid;
}

async function detectApiMode() {
  if (_apiModeCache) return _apiModeCache;
  if (window.location.protocol === 'file:') {
    _apiModeCache = 'local';
    return _apiModeCache;
  }
  try {
    const res = await fetch('/api/_db', { method: 'GET', cache: 'no-store' });
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        _apiModeCache = 'rest';
        return _apiModeCache;
      }
    }
  } catch (_) {
    // Dự phòng sang chế độ LocalStorage
  }
  _apiModeCache = 'local';
  return _apiModeCache;
}

async function loadLocalDb() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (_) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  const res = await fetch(url('db.json'), { cache: 'no-store' });
  if (!res.ok) throw new Error('Không thể nạp tệp dữ liệu mẫu db.json');
  const data = await res.json();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function saveLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function applyClientFilters(items, filters = {}) {
  let result = [...items];
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null || v === '' || v === 'all') continue;
    if (k === 'q') {
      const kw = String(v).toLowerCase();
      result = result.filter((item) => JSON.stringify(item).toLowerCase().includes(kw));
    } else {
      result = result.filter((item) => String(item[k] ?? '').toLowerCase() === String(v).toLowerCase());
    }
  }
  return result;
}

export const api = {
  async getMode() {
    return detectApiMode();
  },

  async getCollection(collection, filters = {}, { respectUiOverride = false } = {}) {
    if (respectUiOverride) {
      const state = getUiStateOverride();
      if (state === 'error') {
        throw new Error('Mô phỏng lỗi kết nối Mock API (HTTP 503 – Kiểm thử trạng thái Lỗi).');
      }
      if (state === 'empty') {
        return [];
      }
    }

    const mode = await detectApiMode();
    if (mode === 'rest') {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(filters)) {
        if (v !== undefined && v !== null && v !== '' && v !== 'all') qs.set(k, String(v));
      }
      const endpoint = `/api/${collection}${qs.toString() ? '?' + qs.toString() : ''}`;
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Lỗi API (${res.status}) khi tải ${collection}`);
      return res.json();
    }

    const db = await loadLocalDb();
    const list = Array.isArray(db[collection]) ? db[collection] : [];
    return applyClientFilters(list, filters);
  },

  async getItem(collection, id) {
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch(`/api/${collection}/${id}`, { cache: 'no-store' });
      if (!res.ok) return null;
      return res.json();
    }
    const db = await loadLocalDb();
    const list = Array.isArray(db[collection]) ? db[collection] : [];
    return list.find((it) => String(it.id) === String(id)) || null;
  },

  async createItem(collection, payload) {
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch(`/api/${collection}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Không thể tạo mới bản ghi trong ${collection}`);
      return res.json();
    }

    const db = await loadLocalDb();
    if (!Array.isArray(db[collection])) db[collection] = [];
    const ids = db[collection].map((it) => Number(it.id)).filter((n) => !Number.isNaN(n));
    const nextId = ids.length ? Math.max(...ids) + 1 : 1;
    const item = {
      ...payload,
      id: nextId,
      createdAt: payload.createdAt || new Date().toISOString()
    };
    db[collection].push(item);
    saveLocalDb(db);
    return item;
  },

  async updateItem(collection, id, patch) {
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch(`/api/${collection}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      if (!res.ok) throw new Error(`Không thể cập nhật bản ghi #${id} trong ${collection}`);
      return res.json();
    }

    const db = await loadLocalDb();
    const list = Array.isArray(db[collection]) ? db[collection] : [];
    const idx = list.findIndex((it) => String(it.id) === String(id));
    if (idx === -1) throw new Error(`Không tìm thấy bản ghi #${id}`);
    list[idx] = { ...list[idx], ...patch, id: list[idx].id, updatedAt: new Date().toISOString() };
    saveLocalDb(db);
    return list[idx];
  },

  async deleteItem(collection, id) {
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch(`/api/${collection}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Không thể xóa bản ghi #${id} trong ${collection}`);
      return res.json();
    }

    const db = await loadLocalDb();
    const list = Array.isArray(db[collection]) ? db[collection] : [];
    const idx = list.findIndex((it) => String(it.id) === String(id));
    if (idx === -1) throw new Error(`Không tìm thấy bản ghi #${id}`);
    const [removed] = list.splice(idx, 1);
    saveLocalDb(db);
    return { deleted: true, item: removed };
  },

  async exportDatabase() {
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch('/api/_db', { cache: 'no-store' });
      if (res.ok) return res.json();
    }
    return loadLocalDb();
  },

  async resetDatabase() {
    localStorage.removeItem(STORAGE_KEY);
    const mode = await detectApiMode();
    if (mode === 'rest') {
      const res = await fetch('/api/_reset', { method: 'POST' });
      if (!res.ok) throw new Error('Không thể khôi phục CSDL từ máy chủ');
    }
    await loadLocalDb();
    return true;
  },

  async getGlossary() {
    if (_glossaryCache) return _glossaryCache;
    const res = await fetch(url('assets/data/glossary.json'), { cache: 'no-store' });
    if (!res.ok) throw new Error('Không thể tải dữ liệu thuật ngữ glossary.json');
    _glossaryCache = await res.json();
    return _glossaryCache;
  }
};
