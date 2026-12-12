/**
 * SecureLearn (BTL-24 – CSE122)
 * Logic cho student-dashboard.html & student-lessons.html
 */

import { api, escapeHtml, formatDate, getUiStateOverride } from '../api.js';
import { requireRole, setCurrentUser } from '../auth.js';
import {
  initAppShell,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  renderStatusBadge,
  showToast
} from '../main.js';

const NOTES_KEY = 'securelearn_lesson_notes_v1';

function getNotesMap() {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
  } catch (_) {
    return {};
  }
}

function saveNote(lessonId, text) {
  const map = getNotesMap();
  map[lessonId] = text;
  localStorage.setItem(NOTES_KEY, JSON.stringify(map));
}

async function initDashboard(user) {
  const root = document.getElementById('st-dash-root');
  const sub = document.getElementById('st-welcome-sub');
  if (sub) {
    sub.textContent = `Xin chào ${user.name} (${user.code || user.email}) — ${user.department || 'Lớp An toàn thông tin'}.`;
  }

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      const [chapters, lessons, submissions, scenarios, aiLogs] = await Promise.all([
        api.getCollection('chapters', {}, { respectUiOverride: true }),
        api.getCollection('lessons', {}, { respectUiOverride: true }),
        api.getCollection('submissions', { userId: user.id }),
        api.getCollection('attackScenarios'),
        api.getCollection('aiTutorLogs', { userId: user.id })
      ]);

      if (!chapters.length && !lessons.length) {
        renderEmptyState(root, 'Chưa có dữ liệu khóa học nào', 'Vui lòng thử lại hoặc tắt chế độ kiểm thử Rỗng trên thanh QA.');
        return;
      }

      const publishedLessons = lessons.filter((l) => l.status !== 'archived');
      const completedIds = Array.isArray(user.completedLessonIds) ? user.completedLessonIds : [];
      const progressPct = publishedLessons.length ? Math.round((completedIds.length / publishedLessons.length) * 100) : 0;

      const graded = submissions.filter((s) => typeof s.score === 'number');
      const avgScore = graded.length ? Math.round(graded.reduce((acc, s) => acc + s.score, 0) / graded.length) : 0;
      const pendingCount = submissions.filter((s) => s.status === 'pending').length;

      // Tính điểm năng lực 4 mảng cho biểu đồ thanh trực quan
      const skillBars = [
        { name: 'Nhận thức Phishing & Social Eng.', pct: Math.min(100, Math.max(45, avgScore || 78)), color: 'var(--warn)' },
        { name: 'Tấn công Web (SQLi, XSS, CSRF)', pct: Math.min(100, 50 + submissions.filter((s) => s.type === 'attack-sim').length * 25), color: 'var(--danger)' },
        { name: 'Mật mã học & Xác thực MFA', pct: Math.min(100, 55 + submissions.filter((s) => s.type === 'crypto-lab').length * 20), color: 'var(--safe)' },
        { name: 'Tiến độ Bài giảng Lý thuyết', pct: progressPct, color: 'var(--primary)' }
      ];

      root.innerHTML = `
        <section class="grid-4 mb-2" aria-label="Chỉ số học tập cá nhân">
          <div class="kpi-card">
            <div class="kpi-icon">📘</div>
            <div>
              <div class="kpi-label">Tiến độ bài giảng</div>
              <div class="kpi-value">${progressPct}%</div>
              <div class="kpi-hint">${completedIds.length}/${publishedLessons.length} bài đã hoàn thành</div>
            </div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon is-safe">🏆</div>
            <div>
              <div class="kpi-label">Điểm trung bình</div>
              <div class="kpi-value">${graded.length ? avgScore + '/100' : 'Chưa chấm'}</div>
              <div class="kpi-hint">${graded.length} bài đã chấm · ${pendingCount} đang chờ</div>
            </div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon is-danger">⚔️</div>
            <div>
              <div class="kpi-label">Kịch bản sẵn sàng</div>
              <div class="kpi-value">${scenarios.filter((s) => s.status === 'active').length}</div>
              <div class="kpi-hint">SQLi, Phishing, XSS, Brute-Force...</div>
            </div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon is-ai">✨</div>
            <div>
              <div class="kpi-label">Lượt hỏi Trợ lý AI</div>
              <div class="kpi-value">${aiLogs.length}</div>
              <div class="kpi-hint">AI-1 · AI-2 · AI-3 Tutor Logs</div>
            </div>
          </div>
        </section>

        <div class="grid-side">
          <section class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Lịch sử Bài nộp &amp; Phản hồi của Giảng viên</h2>
                <p class="card-sub">Mọi bài nộp từ Security Awareness, Attack Simulation và Crypto Lab</p>
              </div>
              <a class="btn btn-sm" href="student-security-awareness.html">+ Làm bài mới</a>
            </div>
            ${submissions.length ? `
              <div class="table-wrap">
                <table class="sl-table">
                  <thead>
                    <tr>
                      <th>Bài thực hành</th>
                      <th>Điểm</th>
                      <th>Trạng thái</th>
                      <th>Nhận xét Giảng viên</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${submissions.slice().reverse().map((s) => `
                      <tr>
                        <td>
                          <strong>${escapeHtml(s.title)}</strong>
                          <div class="text-sm text-muted">${formatDate(s.submittedAt)}</div>
                        </td>
                        <td><strong>${typeof s.score === 'number' ? s.score + '/100' : '—'}</strong></td>
                        <td>${renderStatusBadge(s.status)}</td>
                        <td class="text-sm">${s.teacherFeedback ? escapeHtml(s.teacherFeedback) : '<span class="text-muted">Đang chờ giảng viên chấm...</span>'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<div class="alert alert-info">Bạn chưa có bài nộp nào. Hãy vào mục Security Awareness hoặc Attack Simulation để nộp bài đầu tiên!</div>'}
          </section>

          <aside class="card">
            <h2 class="card-title mb-1">🎯 Biểu đồ Năng lực 4 Mảng ATTT</h2>
            <p class="text-sm text-muted mb-2">Tổng hợp tự động từ bài giảng và bài thực hành của bạn</p>
            <div class="form-grid">
              ${skillBars.map((b) => `
                <div>
                  <div class="flex justify-between text-sm">
                    <strong>${escapeHtml(b.name)}</strong>
                    <span>${b.pct}%</span>
                  </div>
                  <div class="meter mt-1"><span style="width:${b.pct}%;background:${b.color}"></span></div>
                </div>
              `).join('')}
            </div>

            <hr style="border:0;border-top:1px solid var(--border);margin:1.1rem 0">
            <h3 class="card-title mb-1">🚀 Lối tắt Thực hành nhanh</h3>
            <div class="form-grid" style="gap:.5rem">
              <a class="btn btn-sm" href="student-lessons.html">📘 Tiếp tục học Bài giảng</a>
              <a class="btn btn-sm" href="student-attack-sim.html">⚔️ Chạy Mô phỏng Tấn công</a>
              <a class="btn btn-sm" href="student-crypto-auth.html">🔐 Mở Crypto &amp; Auth Lab</a>
              <a class="btn btn-sm" href="student-defense-guide.html">🃏 Ôn Flashcard &amp; Minigame</a>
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

async function initLessons(user) {
  const root = document.getElementById('st-lessons-root');
  const searchEl = document.getElementById('ls-search');
  const chapFilter = document.getElementById('ls-chapter-filter');

  let chapters = [];
  let lessons = [];
  let completedIds = new Set(Array.isArray(user.completedLessonIds) ? user.completedLessonIds : []);
  let selectedLessonId = null;

  async function load() {
    renderLoadingState(root, 3);
    if (getUiStateOverride() === 'loading') return;

    try {
      [chapters, lessons] = await Promise.all([
        api.getCollection('chapters', {}, { respectUiOverride: true }),
        api.getCollection('lessons', {}, { respectUiOverride: true })
      ]);
      lessons = lessons.filter((l) => l.status !== 'archived');

      chapFilter.innerHTML = '<option value="all">Tất cả chương</option>' +
        chapters.map((c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('');

      if (lessons.length && !selectedLessonId) selectedLessonId = lessons[0].id;
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    const kw = (searchEl.value || '').trim().toLowerCase();
    const cid = chapFilter.value;
    const filtered = lessons.filter((l) => {
      const okChap = cid === 'all' || String(l.chapterId) === cid;
      const okKw = !kw || l.title.toLowerCase().includes(kw) || l.summary.toLowerCase().includes(kw);
      return okChap && okKw;
    });

    if (!filtered.length) {
      renderEmptyState(root, 'Không tìm thấy bài giảng phù hợp', 'Thử từ khóa khác hoặc chọn lại "Tất cả chương".');
      return;
    }

    const activeLesson = filtered.find((l) => l.id === selectedLessonId) || filtered[0];
    selectedLessonId = activeLesson.id;
    const activeChapter = chapters.find((c) => c.id === activeLesson.chapterId);
    const isDone = completedIds.has(activeLesson.id);
    const notes = getNotesMap();

    root.innerHTML = `
      <div class="grid-side-left">
        <aside class="card" style="padding:.85rem">
          <h2 class="card-title mb-1">Danh mục Bài giảng (${filtered.length})</h2>
          <div class="form-grid" style="gap:.45rem">
            ${filtered.map((l) => {
              const done = completedIds.has(l.id);
              const isCur = l.id === activeLesson.id;
              return `
                <button type="button" class="btn" style="justify-content:space-between;text-align:left;white-space:normal;${isCur ? 'border-color:var(--primary);background:var(--primary-soft);color:var(--primary)' : ''}" data-pick-lesson="${l.id}">
                  <span style="font-size:.83rem">${done ? '✅ ' : '📘 '}${escapeHtml(l.title)}</span>
                  <span class="text-sm text-muted" style="flex-shrink:0">${escapeHtml(l.duration || '')}</span>
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <article class="card">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
            <span class="badge badge-info">${escapeHtml(activeChapter ? activeChapter.title : 'Học liệu')}</span>
            <div class="flex gap-1 items-center">
              <span class="badge badge-muted">⏱ ${escapeHtml(activeLesson.duration || '20 phút')}</span>
              <span class="badge ${isDone ? 'badge-safe' : 'badge-warn'}">${isDone ? '✓ Đã hoàn thành' : 'Đang học'}</span>
            </div>
          </div>

          <h2 style="margin:.4rem 0 .6rem">${escapeHtml(activeLesson.title)}</h2>
          <p class="text-muted">${escapeHtml(activeLesson.summary)}</p>

          <div class="alert alert-info mt-2">
            <strong>📌 Kiến thức trọng tâm cần nắm:</strong>
            <ul style="margin:.5rem 0 0;padding-left:1.25rem">
              ${(activeLesson.keyPoints || []).map((kp) => `<li style="margin:.3rem 0">${escapeHtml(kp)}</li>`).join('')}
            </ul>
          </div>

          ${activeLesson.example ? `
            <div class="alert alert-safe mt-2">
              <strong>💡 Ví dụ thực tế:</strong> ${escapeHtml(activeLesson.example)}
            </div>
          ` : ''}

          <div class="field mt-2">
            <label for="ls-note-box">📝 Ghi chú học tập cá nhân (tự lưu trên trình duyệt):</label>
            <textarea id="ls-note-box" class="textarea" placeholder="Ghi lại điểm cần nhớ hoặc câu hỏi chuẩn bị cho buổi thảo luận...">${escapeHtml(notes[activeLesson.id] || '')}</textarea>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-1 mt-2">
            <button type="button" class="btn btn-sm" id="ls-save-note">💾 Lưu ghi chú</button>
            <button type="button" class="btn ${isDone ? '' : 'btn-safe'}" id="ls-toggle-done">
              ${isDone ? '↺ Đánh dấu chưa hoàn thành' : '✅ Đánh dấu đã hoàn thành bài giảng'}
            </button>
          </div>
        </article>
      </div>
    `;

    root.querySelectorAll('[data-pick-lesson]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedLessonId = Number(b.getAttribute('data-pick-lesson'));
        render();
      });
    });

    root.querySelector('#ls-save-note').addEventListener('click', () => {
      saveNote(activeLesson.id, root.querySelector('#ls-note-box').value);
      showToast('Đã lưu ghi chú bài giảng!', 'safe');
    });

    root.querySelector('#ls-toggle-done').addEventListener('click', async () => {
      if (completedIds.has(activeLesson.id)) completedIds.delete(activeLesson.id);
      else completedIds.add(activeLesson.id);
      const arr = [...completedIds];
      const updated = await api.updateItem('users', user.id, { completedLessonIds: arr });
      setCurrentUser(updated);
      showToast(completedIds.has(activeLesson.id) ? 'Tuyệt vời! Đã cập nhật hoàn thành bài giảng.' : 'Đã cập nhật trạng thái bài giảng.', 'safe');
      render();
    });
  }

  searchEl.addEventListener('input', render);
  chapFilter.addEventListener('change', render);
  await load();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  const page = document.body.getAttribute('data-page');
  if (page === 'student-dashboard') await initDashboard(user);
  if (page === 'student-lessons') await initLessons(user);
}

bootstrap();
