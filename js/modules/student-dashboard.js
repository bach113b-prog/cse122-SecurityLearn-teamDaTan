/**
 * SecureLearn (BTL-24 – CSE122) — v2.0
 * Logic cho student-dashboard.html (SVG Ring Progress + Captured Flags)
 * và student-lessons.html (Chế độ Đọc Rộng, Hình sơ đồ SVG, Bảng so sánh, Code Diff, Case Study & Mini-Quiz).
 */

import { api, escapeHtml, formatDate, getUiStateOverride, url } from '../api.js';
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
const FLAGS_KEY = 'securelearn_captured_flags_v1';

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

function getCapturedFlags() {
  try {
    return JSON.parse(localStorage.getItem(FLAGS_KEY) || '[]');
  } catch (_) {
    return [];
  }
}

function getFallbackDiagram(chapterId) {
  const map = {
    1: 'assets/images/cia-triad-diagram.svg',
    2: 'assets/images/crypto-sym-asym.svg',
    3: 'assets/images/hash-avalanche-mfa.svg',
    4: 'assets/images/sqli-exploit-diagram.svg',
    5: 'assets/images/phishing-bruteforce-diagram.svg',
    6: 'assets/images/defense-picerl-diagram.svg',
    7: 'assets/images/crypto-sym-asym.svg',
    8: 'assets/images/defense-picerl-diagram.svg',
    9: 'assets/images/cia-triad-diagram.svg'
  };
  return map[chapterId] || 'assets/images/cia-triad-diagram.svg';
}

/* ==================== 1. STUDENT DASHBOARD ==================== */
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
      const flags = getCapturedFlags();
      const activeScenariosCount = scenarios.filter((s) => s.status === 'active').length;

      // SVG Ring stroke math (r=44 -> C ≈ 276.5)
      const circumference = 276.5;
      const dashOffset = Math.round(circumference * (1 - progressPct / 100));

      const skillBars = [
        { name: 'Nhận thức Phishing & Social Eng.', pct: Math.min(100, Math.max(45, avgScore || 78)), color: 'var(--warn)' },
        { name: 'Thực hành Khai thác (SQLi, XSS, CSRF)', pct: Math.min(100, 35 + flags.length * 12), color: 'var(--danger)' },
        { name: 'Mật mã học & Xác thực MFA', pct: Math.min(100, 55 + submissions.filter((s) => s.type === 'crypto-lab').length * 20), color: 'var(--safe)' },
        { name: 'Tiến độ Bài giảng Chuyên sâu', pct: progressPct, color: 'var(--primary)' }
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
          <div class="kpi-card" style="border-top-color:var(--safe)">
            <div class="kpi-icon is-safe">🏆</div>
            <div>
              <div class="kpi-label">Điểm trung bình</div>
              <div class="kpi-value">${graded.length ? avgScore + '/100' : 'Chưa chấm'}</div>
              <div class="kpi-hint">${graded.length} bài đã chấm · ${pendingCount} đang chờ</div>
            </div>
          </div>
          <div class="kpi-card" style="border-top-color:var(--danger)">
            <div class="kpi-icon is-danger">🚩</div>
            <div>
              <div class="kpi-label">Cờ Khai thác Lab (CTF)</div>
              <div class="kpi-value">${flags.length}/${activeScenariosCount}</div>
              <div class="kpi-hint">Khai thác trực tiếp trong Sandbox</div>
            </div>
          </div>
          <div class="kpi-card" style="border-top-color:var(--ai)">
            <div class="kpi-icon is-ai">✨</div>
            <div>
              <div class="kpi-label">Lượt hỏi Trợ lý AI</div>
              <div class="kpi-value">${aiLogs.length}</div>
              <div class="kpi-hint">AI-1 · AI-2 · AI-3 Tutor Logs</div>
            </div>
          </div>
        </section>

        <div class="grid-side">
          <div>
            <section class="card mb-2">
              <div class="card-head">
                <div>
                  <h2 class="card-title">⚔️ Phòng Thực hành Khai thác Lỗ hổng Trực tiếp (6 Sandbox Labs)</h2>
                  <p class="card-sub">Chọn một lỗ hổng để thực hành khai thác trực tiếp, nhận cờ <code>FLAG{...}</code> và kiểm chứng bản vá phòng thủ</p>
                </div>
                <a class="btn btn-sm btn-primary" href="student-attack-sim.html">Mở toàn bộ Lab →</a>
              </div>
              <div class="grid-3">
                ${[
                  { type: 'SQL Injection', ico: '💉', desc: 'Vượt đăng nhập & UNION SELECT đổ bảng ẩn' },
                  { type: 'XSS', ico: '⚡', desc: 'Chèn script đánh cắp Session Cookie về Webhook' },
                  { type: 'Brute-Force', ico: '🔨', desc: 'Chạy Hydra-Sim dò mật khẩu vs Rate-Limit 429' },
                  { type: 'Phishing', ico: '🎣', desc: 'Soi Header SPF/DMARC & mô phỏng thu OTP' },
                  { type: 'CSRF', ico: '🔁', desc: 'Kích hoạt form chuyển khoản ngầm vs Token' },
                  { type: 'MitM', ico: '📡', desc: 'Wireshark-Sim bắt gói tin HTTP vs TLS 1.3' }
                ].map((lab) => `
                  <a class="card card-interactive" href="student-attack-sim.html?type=${encodeURIComponent(lab.type)}" style="padding:.9rem;text-decoration:none;color:inherit;margin:0">
                    <div class="flex justify-between items-center mb-1">
                      <span style="font-size:1.25rem">${lab.ico}</span>
                      <span class="badge badge-danger">${escapeHtml(lab.type)}</span>
                    </div>
                    <p class="text-sm text-muted" style="margin:0">${escapeHtml(lab.desc)}</p>
                  </a>
                `).join('')}
              </div>
            </section>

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
          </div>

          <aside class="card">
            <div class="flex items-center gap-2 mb-2">
              <svg width="104" height="104" viewBox="0 0 104 104" aria-label="Tiến độ hoàn thành ${progressPct}%">
                <circle cx="52" cy="52" r="44" fill="none" stroke="var(--surface-hover)" stroke-width="10"/>
                <circle cx="52" cy="52" r="44" fill="none" stroke="var(--primary)" stroke-width="10" stroke-linecap="round"
                  stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}" transform="rotate(-90 52 52)"/>
                <text x="52" y="57" text-anchor="middle" style="font:800 20px 'Segoe UI',sans-serif;fill:var(--text)">${progressPct}%</text>
              </svg>
              <div>
                <h2 class="card-title" style="margin:0">Tổng quan Năng lực</h2>
                <p class="text-sm text-muted" style="margin:.25rem 0 0">${completedIds.length}/${publishedLessons.length} bài giảng · ${flags.length} cờ CTF</p>
              </div>
            </div>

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
            <h3 class="card-title mb-1">🚀 Lối tắt Học tập</h3>
            <div class="form-grid" style="gap:.5rem">
              <a class="btn btn-sm btn-primary" href="student-lessons.html">📘 Đọc Bài giảng Chuyên sâu</a>
              <a class="btn btn-sm" href="student-attack-sim.html">⚔️ Khai thác Lỗ hổng Trực tiếp</a>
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

/* ==================== 2. WIDE DETAILED LESSONS ==================== */
async function initLessons(user) {
  const root = document.getElementById('st-lessons-root');
  const searchEl = document.getElementById('ls-search');
  const chapFilter = document.getElementById('ls-chapter-filter');
  const expandBtn = document.getElementById('ls-expand-toggle');
  const progressPill = document.getElementById('ls-progress-pill');

  let chapters = [];
  let lessons = [];
  let completedIds = new Set(Array.isArray(user.completedLessonIds) ? user.completedLessonIds : []);
  let selectedLessonId = null;
  let isExpanded = false;
  let quizSelections = {}; // { [lessonId]: chosenIdx }
  let openChapterIds = new Set();
  let tocInitialized = false;

  expandBtn?.addEventListener('click', () => {
    isExpanded = !isExpanded;
    expandBtn.textContent = isExpanded ? '☰ Hiện mục lục bài giảng' : '↔️ Chế độ Đọc Rộng';
    render();
  });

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

      const params = new URLSearchParams(window.location.search);
      const qId = Number(params.get('id'));
      if (qId && lessons.some((l) => l.id === qId)) selectedLessonId = qId;
      else if (lessons.length && !selectedLessonId) selectedLessonId = lessons[0].id;

      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    const pct = lessons.length ? Math.round((completedIds.size / lessons.length) * 100) : 0;
    if (progressPill) progressPill.textContent = `Tiến độ: ${completedIds.size}/${lessons.length} bài (${pct}%)`;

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

    const activeIdx = Math.max(0, filtered.findIndex((l) => l.id === selectedLessonId));
    const activeLesson = filtered[activeIdx] || filtered[0];
    selectedLessonId = activeLesson.id;
    const prevLesson = activeIdx > 0 ? filtered[activeIdx - 1] : null;
    const nextLesson = activeIdx < filtered.length - 1 ? filtered[activeIdx + 1] : null;
    const activeChapter = chapters.find((c) => c.id === activeLesson.chapterId);
    const isDone = completedIds.has(activeLesson.id);
    const notes = getNotesMap();
    const diagramPath = activeLesson.diagram || getFallbackDiagram(activeLesson.chapterId);
    const quizPicked = quizSelections[activeLesson.id];

    if (!tocInitialized && activeLesson.chapterId !== undefined) {
      openChapterIds = new Set([activeLesson.chapterId]);
      tocInitialized = true;
    }

    const chapterGroups = [];
    const seenChapIds = new Set();
    filtered.forEach((l) => {
      if (!seenChapIds.has(l.chapterId)) {
        seenChapIds.add(l.chapterId);
        const chap = chapters.find((c) => c.id === l.chapterId);
        chapterGroups.push({
          chapterId: l.chapterId,
          title: chap ? chap.title : `Chương ${l.chapterId}`,
          items: filtered.filter((x) => x.chapterId === l.chapterId)
        });
      }
    });

    root.innerHTML = `
      <div class="lesson-layout ${isExpanded ? 'is-expanded' : ''}">
        <!-- Compact Accordion Lesson TOC Sidebar -->
        <aside class="card lesson-toc-aside" style="padding:1.1rem;position:sticky;top:calc(var(--header-h) + 1rem)">
          <div class="flex justify-between items-center mb-1">
            <h2 class="card-title" style="font-size:.95rem">📚 Mục lục (${filtered.length} bài)</h2>
            <span class="text-sm text-muted">${pct}%</span>
          </div>
          <div class="meter mb-2"><span class="is-safe" style="width:${pct}%"></span></div>
          <div class="form-grid" style="gap:.45rem;max-height:68vh;overflow-y:auto;padding-right:.15rem">
            ${chapterGroups.map((grp) => {
              const isOpen = Boolean(kw) || openChapterIds.has(grp.chapterId);
              const doneCount = grp.items.filter((x) => completedIds.has(x.id)).length;
              return `
                <div class="sl-toc-acc ${isOpen ? 'is-open' : ''}">
                  <button type="button" class="sl-side-acc-btn" data-toc-chap="${grp.chapterId}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <span class="sl-side-acc-label" style="text-align:left;line-height:1.35">${escapeHtml(grp.title)}</span>
                    <span class="sl-side-acc-meta">
                      <span class="sl-side-acc-count">${doneCount}/${grp.items.length}</span>
                      <span class="sl-acc-chev" aria-hidden="true">▾</span>
                    </span>
                  </button>
                  <div class="sl-side-acc-body">
                    ${grp.items.map((l) => {
                      const done = completedIds.has(l.id);
                      const isCur = l.id === activeLesson.id;
                      return `
                        <button type="button" class="btn" style="justify-content:space-between;text-align:left;white-space:normal;padding:.52rem .68rem;${isCur ? 'border-color:var(--primary);background:var(--primary-soft);color:var(--primary)' : ''}" data-pick-lesson="${l.id}">
                          <span style="font-size:.82rem;line-height:1.35">${done ? '✅ ' : '📘 '}${escapeHtml(l.title)}</span>
                          <span class="text-sm text-muted" style="flex-shrink:0;font-size:.72rem">${escapeHtml(l.duration || '')}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </aside>

        <!-- Wide Detailed Textbook Article -->
        <article class="card" style="padding:1.65rem">
          <header class="lesson-hero">
            <div class="flex justify-between items-center flex-wrap gap-1">
              <span class="badge badge-info" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.28)">${escapeHtml(activeChapter ? activeChapter.title : 'Học liệu ATTT')}</span>
              <div class="flex flex-wrap gap-1">
                <span class="badge" style="background:rgba(15,23,42,.55);color:#e2e8f0">⏱ ${escapeHtml(activeLesson.duration || '25 phút')}</span>
                <span class="badge" style="background:rgba(15,23,42,.55);color:#fde68a">📊 Mức độ: ${escapeHtml(activeLesson.level || 'Cơ bản')}</span>
                <span class="badge ${isDone ? 'badge-safe' : 'badge-warn'}">${isDone ? '✓ Đã hoàn thành' : 'Đang học'}</span>
              </div>
            </div>
            <h2>${escapeHtml(activeLesson.title)}</h2>
            <p>${escapeHtml(activeLesson.summary)}</p>
          </header>

          <!-- Learning Objectives -->
          ${activeLesson.objectives?.length ? `
            <section class="alert alert-info mb-2">
              <strong>🎯 Mục tiêu đầu ra của bài giảng:</strong>
              <ul style="margin:.45rem 0 0;padding-left:1.3rem">
                ${activeLesson.objectives.map((o) => `<li style="margin:.25rem 0">${escapeHtml(o)}</li>`).join('')}
              </ul>
            </section>
          ` : ''}

          <!-- Visual Technical SVG Diagram -->
          <figure class="lesson-figure">
            <img src="${url(diagramPath)}" alt="${escapeHtml(activeLesson.diagramCaption || activeLesson.title)}">
            <figcaption>${escapeHtml(activeLesson.diagramCaption || `Sơ đồ trực quan minh họa kiến thức ${activeLesson.title}`)}</figcaption>
          </figure>

          <!-- Rich Detailed Sections -->
          ${activeLesson.sections?.length ? activeLesson.sections.map((sec) => `
            <section class="lesson-section">
              <h3>${escapeHtml(sec.heading)}</h3>
              <p>${escapeHtml(sec.content)}</p>

              ${sec.bullets?.length ? `
                <ul>
                  ${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                </ul>
              ` : ''}

              ${sec.comparisonTable ? `
                <div class="table-wrap mt-2">
                  <table class="sl-table">
                    <thead>
                      <tr>${sec.comparisonTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                    </thead>
                    <tbody>
                      ${sec.comparisonTable.rows.map((row) => `
                        <tr>${row.map((cell, ci) => `<td>${ci === 0 ? `<strong>${escapeHtml(cell)}</strong>` : escapeHtml(cell)}</td>`).join('')}</tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : ''}

              ${sec.codeComparison ? `
                <div class="code-diff-grid">
                  <div class="alert alert-danger" style="margin:0">
                    <strong>${escapeHtml(sec.codeComparison.badLabel)}</strong>
                    <pre class="code-block"><code>${escapeHtml(sec.codeComparison.badCode)}</code></pre>
                  </div>
                  <div class="alert alert-safe" style="margin:0">
                    <strong>${escapeHtml(sec.codeComparison.goodLabel)}</strong>
                    <pre class="code-block"><code>${escapeHtml(sec.codeComparison.goodCode)}</code></pre>
                  </div>
                </div>
              ` : ''}
            </section>
          `).join('') : `
            <section class="lesson-section">
              <h3>📌 Kiến thức trọng tâm cần nắm</h3>
              <ul>${(activeLesson.keyPoints || []).map((kp) => `<li>${escapeHtml(kp)}</li>`).join('')}</ul>
            </section>
          `}

          <!-- Key Takeaways Summary -->
          ${activeLesson.keyPoints?.length ? `
            <div class="alert alert-safe mt-2">
              <strong>✅ Tóm tắt 3 điểm ghi nhớ nhanh khi ôn thi:</strong>
              <ul style="margin:.45rem 0 0;padding-left:1.3rem">
                ${activeLesson.keyPoints.map((kp) => `<li style="margin:.25rem 0">${escapeHtml(kp)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <!-- Real-World Case Study -->
          ${activeLesson.caseStudy ? `
            <section class="case-study-box">
              <strong style="font-size:1rem">📰 Tình huống Thực tế (Case Study): ${escapeHtml(activeLesson.caseStudy.title)}</strong>
              <p class="text-sm mt-1 mb-1">${escapeHtml(activeLesson.caseStudy.story)}</p>
              <div class="text-sm"><strong>💡 Bài học rút ra:</strong> ${escapeHtml(activeLesson.caseStudy.lessonLearned)}</div>
            </section>
          ` : (activeLesson.example ? `<div class="alert alert-safe mt-2"><strong>💡 Ví dụ thực tế:</strong> ${escapeHtml(activeLesson.example)}</div>` : '')}

          <!-- Inline Interactive Mini-Quiz -->
          ${activeLesson.miniQuiz ? `
            <section class="mini-quiz-box" aria-label="Câu hỏi tự kiểm tra cuối bài">
              <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
                <strong style="font-size:1rem">🧠 Tự kiểm tra hiểu bài ngay tại chỗ</strong>
                <span class="badge badge-info">1 câu trắc nghiệm nhanh</span>
              </div>
              <p style="font-weight:600;margin:.35rem 0 .75rem">${escapeHtml(activeLesson.miniQuiz.question)}</p>
              <div class="form-grid" style="gap:.5rem">
                ${activeLesson.miniQuiz.options.map((opt, oi) => {
                  let cls = '';
                  if (quizPicked !== undefined) {
                    if (oi === activeLesson.miniQuiz.answerIndex) cls = 'btn-safe';
                    else if (oi === quizPicked) cls = 'btn-danger';
                  }
                  return `
                    <button type="button" class="btn mini-quiz-opt ${cls}" data-mini-quiz="${oi}">
                      <strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
              ${quizPicked !== undefined ? `
                <div class="alert ${quizPicked === activeLesson.miniQuiz.answerIndex ? 'alert-safe' : 'alert-danger'} mt-2 text-sm">
                  <strong>${quizPicked === activeLesson.miniQuiz.answerIndex ? '✅ Chính xác!' : '❌ Chưa chính xác!'}</strong>
                  ${escapeHtml(activeLesson.miniQuiz.explanation)}
                </div>
              ` : ''}
            </section>
          ` : ''}

          <!-- Curated Authoritative External References -->
          ${activeLesson.references?.length ? `
            <section class="lesson-refs-card" aria-label="Nguồn tài liệu tham khảo mở rộng">
              <div class="flex justify-between items-center flex-wrap gap-1">
                <strong style="font-size:.98rem">📚 Nguồn Tài liệu Tham khảo &amp; Tiêu chuẩn Quốc tế</strong>
                <span class="badge badge-info">${activeLesson.references.length} nguồn chuyên sâu</span>
              </div>
              <div class="lesson-refs-list">
                ${activeLesson.references.map((ref) => `
                  <a class="lesson-ref-item" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">
                    <div>
                      <strong>${escapeHtml(ref.title)}</strong>
                      <small>${escapeHtml(ref.note || '')}</small>
                    </div>
                    <span class="badge badge-muted">${escapeHtml(ref.source)} ↗</span>
                  </a>
                `).join('')}
              </div>
            </section>
          ` : ''}

          <!-- Direct Jump to Hands-On Exploitation Lab -->
          ${activeLesson.practiceLink ? `
            <div class="flag-banner mt-2">
              <div>
                <strong>🚀 Chuyển lý thuyết thành kỹ năng thực chiến ngay!</strong>
                <div style="font-size:.86rem;opacity:.92">Vào phòng thí nghiệm tương tác để trực tiếp khai thác &amp; phòng thủ nội dung vừa học.</div>
              </div>
              <a class="btn" style="background:#fff;color:#064e3b;border-color:#fff" href="${url(activeLesson.practiceLink)}">${escapeHtml(activeLesson.practiceLabel || 'Mở Phòng Thực hành →')}</a>
            </div>
          ` : ''}

          <!-- Personal Notes & Lesson Navigation -->
          <div class="field mt-3">
            <label for="ls-note-box">📝 Ghi chú học tập cá nhân (tự lưu trên trình duyệt):</label>
            <textarea id="ls-note-box" class="textarea" placeholder="Ghi lại điểm cần nhớ hoặc câu hỏi chuẩn bị cho buổi thảo luận...">${escapeHtml(notes[activeLesson.id] || '')}</textarea>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-1 mt-2">
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm" id="ls-save-note">💾 Lưu ghi chú</button>
              <button type="button" class="btn btn-sm ${isDone ? '' : 'btn-safe'}" id="ls-toggle-done">
                ${isDone ? '↺ Đánh dấu chưa hoàn thành' : '✅ Hoàn thành bài giảng'}
              </button>
            </div>
            <div class="flex flex-wrap gap-1">
              ${prevLesson ? `<button type="button" class="btn btn-sm" data-pick-lesson="${prevLesson.id}">◀ Bài trước</button>` : ''}
              ${nextLesson ? `<button type="button" class="btn btn-sm btn-primary" data-pick-lesson="${nextLesson.id}">Bài tiếp theo ▶</button>` : ''}
            </div>
          </div>
        </article>
      </div>
    `;

    root.querySelectorAll('[data-toc-chap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chapId = Number(btn.getAttribute('data-toc-chap'));
        if (openChapterIds.has(chapId)) openChapterIds.delete(chapId);
        else openChapterIds.add(chapId);
        render();
      });
    });

    root.querySelectorAll('[data-pick-lesson]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedLessonId = Number(b.getAttribute('data-pick-lesson'));
        const picked = lessons.find((l) => l.id === selectedLessonId);
        if (picked) openChapterIds.add(picked.chapterId);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelectorAll('[data-mini-quiz]').forEach((b) => {
      b.addEventListener('click', () => {
        quizSelections[activeLesson.id] = Number(b.getAttribute('data-mini-quiz'));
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
