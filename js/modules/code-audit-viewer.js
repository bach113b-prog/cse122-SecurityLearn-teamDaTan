/**
 * SecureLearn v3.0 — Interactive Source Code Audit Viewer (Zero-Spoiler Edition)
 * Hiển thị mã nguồn mẫu có đánh số dòng ở cột phải bên cạnh khu vực Test Input bên trái,
 * giúp người học tự đọc code, tự thử nghiệm đầu vào, tự nhấp chọn dòng code chứa lỗi
 * và hiểu nguyên nhân gốc rễ mà không có ô gợi ý đáp án sẵn.
 */

import { escapeHtml } from '../api.js';

/**
 * Render khung IDE đọc mã nguồn + cơ chế bấm kiểm tra dòng lỗi + khung Runtime Execution Trace.
 */
export function renderCodeAuditPanel(container, {
  filename,
  defended,
  vulnLines = [],
  vulnCodeLines = [],
  patchedCodeLines = [],
  vulnExplanations = {},
  traceHtml = '',
  state
}) {
  if (!container) return;
  const lines = defended ? patchedCodeLines : vulnCodeLines;
  const foundSet = state.foundLines || new Set();
  const checkedSafeSet = state.checkedSafeLines || new Set();
  const lastFeedback = state.auditFeedback || '';
  const hasMarks = !defended && (foundSet.size > 0 || checkedSafeSet.size > 0);

  container.innerHTML = `
    <div class="ide-window">
      <div class="ide-head">
        <div class="flex items-center gap-1 flex-wrap">
          <span class="lab-col-tag">💻 CODE VIEWER</span>
          <span class="ide-file-tab">📄 ${escapeHtml(filename)}</span>
        </div>
        <div class="flex items-center gap-1 flex-wrap">
          <span class="badge ${defended ? 'badge-safe' : 'badge-warn'}">${defended ? '🟢 Mã nguồn Đã vá An toàn' : `🔍 Đã xác định: ${foundSet.size}/${vulnLines.length} dòng lỗi`}</span>
          ${hasMarks ? `<button type="button" class="btn btn-sm" id="ide-reset-marks" style="min-height:26px;padding:.15rem .55rem;font-size:.73rem;background:#161b22;color:#cbd5e1;border-color:#30363d">↺ Xóa đánh dấu</button>` : ''}
        </div>
      </div>

      <div class="ide-instruction">
        <span>${defended
          ? '✅ Đối chiếu các dòng được đánh dấu xanh để hiểu cách bản vá xử lý an toàn ở tầng mã nguồn.'
          : '👆 Đọc mã nguồn bên dưới, tự nhập dữ liệu kiểm thử ở cột trái và nhấp vào dòng code bạn xác định là nguyên nhân gây lỗi.'}</span>
      </div>

      <div class="ide-code" role="region" aria-label="Mã nguồn mẫu ${escapeHtml(filename)}">
        ${lines.map((lineText, idx) => {
          const lineNo = idx + 1;
          let cls = '';
          if (defended && vulnLines.includes(lineNo)) {
            cls = 'is-patched-line';
          } else if (!defended && foundSet.has(lineNo)) {
            cls = 'is-vuln-found';
          } else if (!defended && checkedSafeSet.has(lineNo)) {
            cls = 'is-safe-checked';
          }
          return `
            <div class="ide-line ${cls}" data-code-line="${lineNo}" tabindex="0" role="button" aria-label="Dòng ${lineNo}">
              <span class="ide-line-num">${lineNo}</span>
              <span class="ide-line-text">${escapeHtml(lineText)}</span>
            </div>
          `;
        }).join('')}
      </div>

      ${lastFeedback ? `<div class="ide-audit-msg">${lastFeedback}</div>` : ''}

      <div class="ide-trace">
        <div style="color:#6e7681;font-size:.71rem;margin-bottom:.3rem;text-transform:uppercase;letter-spacing:.05em">Runtime Execution Trace (Phản hồi thực thi theo đầu vào của bạn)</div>
        <div id="ide-trace-body">${traceHtml || '<span style="color:#8b949e">Chưa có yêu cầu nào được gửi. Hãy tự nhập dữ liệu kiểm thử ở cột bên trái...</span>'}</div>
      </div>
    </div>
  `;

  container.querySelector('#ide-reset-marks')?.addEventListener('click', () => {
    state.foundLines = new Set();
    state.checkedSafeLines = new Set();
    state.auditFeedback = '';
    renderCodeAuditPanel(container, { filename, defended, vulnLines, vulnCodeLines, patchedCodeLines, vulnExplanations, traceHtml, state });
  });

  if (!defended) {
    container.querySelectorAll('[data-code-line]').forEach((row) => {
      const handleSelect = () => {
        const lineNo = Number(row.getAttribute('data-code-line'));
        if (vulnLines.includes(lineNo)) {
          foundSet.add(lineNo);
          state.foundLines = foundSet;
          const reason = vulnExplanations[lineNo] || 'Dòng mã này chứa lỗi xử lý dữ liệu hoặc logic kiểm tra chưa an toàn.';
          state.auditFeedback = `<span class="tok-ok">🎯 Chính xác — Dòng #${lineNo} chứa lỗi xử lý:</span> <span style="color:#e6edf3">${escapeHtml(reason)}</span>`;
        } else {
          checkedSafeSet.add(lineNo);
          state.checkedSafeLines = checkedSafeSet;
          state.auditFeedback = `<span class="tok-warn">ℹ️ Dòng #${lineNo} không phải nguyên nhân gây lỗi:</span> <span style="color:#cbd5e1">Dòng này chỉ thực hiện khai báo cấu trúc hoặc luồng điều khiển hợp lệ.</span>`;
        }
        renderCodeAuditPanel(container, { filename, defended, vulnLines, vulnCodeLines, patchedCodeLines, vulnExplanations, traceHtml, state });
      };
      row.addEventListener('click', handleSelect);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSelect(); } });
    });
  }
}
