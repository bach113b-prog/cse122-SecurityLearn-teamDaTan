/**
 * SecureLearn (BTL-24 – CSE122)
 * Điểm nhấn sáng tạo 4: Phòng thủ, Checklist Ứng phó sự cố & Flashcard 3D + Minigame Đố nhanh
 */

import { api, escapeHtml, getUiStateOverride } from '../api.js';
import { requireRole } from '../auth.js';
import {
  initAppShell,
  renderErrorState,
  renderLoadingState,
  showToast
} from '../main.js';

const CHECKLIST_KEY = 'securelearn_defense_checklist_v1';
const HIGHSCORE_KEY = 'securelearn_quiz_highscore_v1';

async function initDefenseGuide() {
  const root = document.getElementById('defense-root');
  let activeTab = 'flashcards';
  let glossary = null;

  // Flashcard state
  let cardIdx = 0;
  let flipped = false;
  let chapterFilter = 'all';
  let knownIds = new Set();

  // Minigame state
  let quizRunning = false;
  let quizIdx = 0;
  let quizScore = 0;
  let quizTime = 60;
  let quizTimer = null;
  let quizFeedback = '';

  const stopQuizTimer = () => {
    if (quizTimer) {
      clearInterval(quizTimer);
      quizTimer = null;
    }
  };

  document.querySelectorAll('[data-dtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopQuizTimer();
      quizRunning = false;
      document.querySelectorAll('[data-dtab]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeTab = btn.getAttribute('data-dtab');
      render();
    });
  });

  async function load() {
    renderLoadingState(root, 2);
    if (getUiStateOverride() === 'loading') return;
    try {
      if (getUiStateOverride() === 'error') throw new Error('Mô phỏng lỗi tải dữ liệu cẩm nang phòng thủ.');
      glossary = await api.getGlossary();
      render();
    } catch (err) {
      renderErrorState(root, err.message, load);
    }
  }

  function render() {
    if (!glossary) return;
    if (activeTab === 'flashcards') renderFlashcardsAndQuiz();
    else if (activeTab === 'checklist') renderChecklist();
    else renderPlaybook();
  }

  function renderFlashcardsAndQuiz() {
    const allCards = glossary.flashcards || [];
    const chapters = [...new Set(allCards.map((c) => c.chapter))];
    const cards = chapterFilter === 'all' ? allCards : allCards.filter((c) => c.chapter === chapterFilter);
    if (cardIdx >= cards.length) cardIdx = 0;
    const card = cards[cardIdx];
    const highScore = Number(localStorage.getItem(HIGHSCORE_KEY) || 0);
    const quizList = glossary.quickQuiz || [];
    const curQ = quizList[quizIdx];

    root.innerHTML = `
      <div class="grid-2">
        <!-- Flashcard 3D -->
        <section class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">🃏 Thẻ Flashcard Thuật ngữ Bảo mật</h2>
              <p class="card-sub">Bấm vào thẻ để lật xem định nghĩa &amp; ví dụ thực tế (Đã thuộc: ${knownIds.size}/${allCards.length})</p>
            </div>
            <select id="fc-chapter" class="select" style="width:auto;min-width:130px" aria-label="Lọc chương flashcard">
              <option value="all">Tất cả chương</option>
              ${chapters.map((ch) => `<option value="${escapeHtml(ch)}" ${chapterFilter === ch ? 'selected' : ''}>${escapeHtml(ch)}</option>`).join('')}
            </select>
          </div>

          <div class="flashcard-scene ${flipped ? 'is-flipped' : ''}" id="fc-scene" tabindex="0" role="button" aria-label="Lật thẻ flashcard">
            <div class="flashcard-inner">
              <div class="flashcard-face">
                <span class="badge badge-info mb-1">${escapeHtml(card.chapter)} · Thẻ ${cardIdx + 1}/${cards.length}</span>
                <h3 style="margin:.4rem 0;font-size:1.3rem">${escapeHtml(card.term)}</h3>
                <p class="text-sm text-muted">👆 Bấm vào thẻ để lật xem giải thích</p>
              </div>
              <div class="flashcard-face flashcard-back">
                <span class="badge badge-safe mb-1">Định nghĩa &amp; Ứng dụng</span>
                <p style="font-weight:600;margin:.3rem 0">${escapeHtml(card.definition)}</p>
                <p class="text-sm text-muted" style="margin:.4rem 0 0"><strong>Ví dụ:</strong> ${escapeHtml(card.example)}</p>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-1 mt-2">
            <div class="flex gap-1">
              <button type="button" class="btn btn-sm" id="fc-prev">◀ Thẻ trước</button>
              <button type="button" class="btn btn-sm btn-primary" id="fc-flip">🔄 Lật thẻ</button>
              <button type="button" class="btn btn-sm" id="fc-next">Thẻ tiếp ▶</button>
            </div>
            <button type="button" class="btn btn-sm ${knownIds.has(card.id) ? 'btn-safe' : ''}" id="fc-known">
              ${knownIds.has(card.id) ? '✅ Đã thuộc' : '☆ Đánh dấu đã thuộc'}
            </button>
          </div>
        </section>

        <!-- Minigame 60s -->
        <section class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">⚡ Minigame Đố nhanh An toàn thông tin (60s)</h2>
              <p class="card-sub">Kỷ lục cá nhân hiện tại: <strong>${highScore} điểm</strong></p>
            </div>
            ${quizRunning ? `<span class="badge ${quizTime <= 15 ? 'badge-danger' : 'badge-warn'}">⏱ ${quizTime}s · Điểm: ${quizScore}</span>` : ''}
          </div>

          ${!quizRunning ? `
            <div class="state-box">
              <div class="state-box-ico">🏆</div>
              <h3 style="margin:.2rem 0">Sẵn sàng thử thách phản xạ bảo mật?</h3>
              <p class="text-sm text-muted">Trả lời nhanh ${quizList.length} câu hỏi trắc nghiệm về SQLi, XSS, Phishing, Chữ ký số và PICERL trong 60 giây!</p>
              ${quizFeedback ? `<div class="alert alert-safe mb-2 text-sm">${escapeHtml(quizFeedback)}</div>` : ''}
              <button type="button" class="btn btn-primary" id="qz-start">🚀 Bắt đầu Đố nhanh</button>
            </div>
          ` : `
            <div>
              <div class="badge badge-info mb-1">Câu ${quizIdx + 1}/${quizList.length}</div>
              <h3 style="margin:.35rem 0 .8rem;font-size:1rem">${escapeHtml(curQ.q)}</h3>
              <div class="form-grid" style="gap:.5rem">
                ${curQ.options.map((opt, oi) => `
                  <button type="button" class="btn" style="justify-content:flex-start;text-align:left;white-space:normal" data-qz-opt="${oi}">
                    <strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(opt)}
                  </button>
                `).join('')}
              </div>
              ${quizFeedback ? `<div class="alert alert-info mt-2 text-sm">${escapeHtml(quizFeedback)}</div>` : ''}
            </div>
          `}
        </section>
      </div>
    `;

    root.querySelector('#fc-chapter').addEventListener('change', (e) => { chapterFilter = e.target.value; cardIdx = 0; flipped = false; render(); });
    root.querySelector('#fc-scene').addEventListener('click', () => { flipped = !flipped; render(); });
    root.querySelector('#fc-flip').addEventListener('click', () => { flipped = !flipped; render(); });
    root.querySelector('#fc-prev').addEventListener('click', () => { cardIdx = (cardIdx - 1 + cards.length) % cards.length; flipped = false; render(); });
    root.querySelector('#fc-next').addEventListener('click', () => { cardIdx = (cardIdx + 1) % cards.length; flipped = false; render(); });
    root.querySelector('#fc-known').addEventListener('click', () => {
      if (knownIds.has(card.id)) knownIds.delete(card.id);
      else knownIds.add(card.id);
      render();
    });

    root.querySelector('#qz-start')?.addEventListener('click', () => {
      quizRunning = true;
      quizIdx = 0;
      quizScore = 0;
      quizTime = 60;
      quizFeedback = '';
      stopQuizTimer();
      quizTimer = setInterval(() => {
        quizTime--;
        if (quizTime <= 0) {
          finishQuiz();
        } else {
          const badge = root.querySelector('.badge-warn, .badge-danger');
          if (badge) badge.textContent = `⏱ ${quizTime}s · Điểm: ${quizScore}`;
        }
      }, 1000);
      render();
    });

    root.querySelectorAll('[data-qz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.getAttribute('data-qz-opt'));
        if (chosen === curQ.answerIndex) {
          quizScore += 10;
          quizFeedback = `✅ Chính xác (+10đ)! ${curQ.explain}`;
        } else {
          quizFeedback = `❌ Chưa đúng! Đáp án: ${curQ.options[curQ.answerIndex]}. ${curQ.explain}`;
        }
        if (quizIdx < quizList.length - 1) {
          quizIdx++;
          render();
        } else {
          finishQuiz();
        }
      });
    });

    function finishQuiz() {
      stopQuizTimer();
      quizRunning = false;
      if (quizScore > highScore) localStorage.setItem(HIGHSCORE_KEY, String(quizScore));
      quizFeedback = `🎉 Hoàn thành Minigame với ${quizScore}/${quizList.length * 10} điểm!`;
      showToast(quizFeedback, 'safe');
      render();
    }
  }

  function renderChecklist() {
    const groups = glossary.defenseChecklists || [];
    let checked = {};
    try { checked = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}'); } catch (_) { checked = {}; }
    const total = groups.reduce((s, g) => s + g.items.length, 0);
    const done = Object.values(checked).filter(Boolean).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    root.innerHTML = `
      <section class="card mb-2">
        <div class="flex justify-between items-center flex-wrap gap-1">
          <div>
            <h2 class="card-title">✅ Tiến độ Thực hành Checklist Phòng thủ Cá nhân &amp; Hệ thống</h2>
            <p class="card-sub">Đã hoàn thành ${done}/${total} hạng mục (${pct}%)</p>
          </div>
          <button type="button" class="btn btn-sm" id="chk-reset">↺ Đặt lại checklist</button>
        </div>
        <div class="meter mt-1" style="height:10px"><span class="is-safe" style="width:${pct}%"></span></div>
      </section>

      <div class="grid-2">
        ${groups.map((g) => `
          <section class="card">
            <h3 class="card-title mb-1">${escapeHtml(g.groupTitle)}</h3>
            <div class="form-grid" style="gap:.55rem">
              ${g.items.map((it) => `
                <label class="flex items-center justify-between gap-1 text-sm" style="padding:.55rem .7rem;border:1px solid var(--border);border-radius:8px;cursor:pointer;background:${checked[it.id] ? 'var(--safe-soft)' : 'var(--surface-2)'}">
                  <span class="flex items-center gap-1">
                    <input type="checkbox" data-chk="${it.id}" ${checked[it.id] ? 'checked' : ''}>
                    <span>${escapeHtml(it.text)}</span>
                  </span>
                  <span class="badge ${it.level === 'Bắt buộc' ? 'badge-danger' : 'badge-info'}">${escapeHtml(it.level)}</span>
                </label>
              `).join('')}
            </div>
          </section>
        `).join('')}
      </div>
    `;

    root.querySelectorAll('[data-chk]').forEach((cb) => {
      cb.addEventListener('change', () => {
        checked[cb.getAttribute('data-chk')] = cb.checked;
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked));
        renderChecklist();
      });
    });
    root.querySelector('#chk-reset').addEventListener('click', () => {
      localStorage.removeItem(CHECKLIST_KEY);
      showToast('Đã đặt lại checklist phòng thủ.', 'info');
      renderChecklist();
    });
  }

  function renderPlaybook() {
    const steps = glossary.incidentPlaybook || [];
    root.innerHTML = `
      <section class="card mb-2">
        <h2 class="card-title">🚨 Quy trình Ứng phó Sự cố An toàn thông tin (6 bước PICERL)</h2>
        <p class="card-sub">Áp dụng chuẩn khi phát hiện tài khoản bị xâm nhập, rò rỉ dữ liệu hoặc lỗ hổng trên ứng dụng Web.</p>
      </section>
      <div class="grid-3">
        ${steps.map((s) => `
          <article class="card">
            <div class="flex items-center gap-1 mb-1">
              <span class="kpi-icon" style="width:34px;height:34px;font-size:.95rem;font-weight:800">${escapeHtml(s.code)}</span>
              <div>
                <span class="text-sm text-muted">Bước ${s.step}/6</span>
                <h3 class="card-title">${escapeHtml(s.name)}</h3>
              </div>
            </div>
            <p class="text-sm text-muted">${escapeHtml(s.summary)}</p>
            <ul class="text-sm" style="padding-left:1.2rem;margin:.5rem 0 0">
              ${s.actions.map((a) => `<li style="margin:.25rem 0">${escapeHtml(a)}</li>`).join('')}
            </ul>
          </article>
        `).join('')}
      </div>
    `;
  }

  await load();
}

async function bootstrap() {
  await initAppShell({ sidebar: true });
  const user = requireRole(['student', 'teacher', 'admin']);
  if (!user) return;
  await initDefenseGuide();
}

bootstrap();
