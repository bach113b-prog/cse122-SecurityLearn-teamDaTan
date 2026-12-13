/**
 * SecureLearn v3.0 — Educational Web Code Review Sandboxes (SQL, DOM/XSS, CSRF)
 * Không có ô gợi ý đáp án hay payload ăn sẵn:
 * Người học tự đọc mã nguồn bên phải, tự nhập liệu kiểm thử ở cột trái,
 * quan sát Runtime Execution Trace và tự xác định dòng code gây lỗi.
 */

import { escapeHtml } from '../api.js';
import { renderCodeAuditPanel } from './code-audit-viewer.js';

/* ==========================================================================
   1. SQL QUERY HANDLING AUDIT LAB (Auth & Search Code Review)
   ========================================================================== */
export function renderSqlAuditLab(container, defended, recordFlag, onFlagCaptured, onActivityLog, initialSubMode = 'login') {
  const MOCK_DB = [
    { id: 1, username: 'admin', role: 'Quản trị Hệ thống', balance: '950.000.000 đ', secret: 'API_KEY=sk_live_tlu_998877' },
    { id: 2, username: 'gv.minh', role: 'Giảng viên', balance: '42.500.000 đ', secret: 'EXAM_KEY=CSE122_FINAL_2026' },
    { id: 3, username: '2551271124', role: 'Sinh viên', balance: '3.200.000 đ', secret: 'STUDENT_PIN=4491' }
  ];

  const LOGIN_VULN_CODE = [
    '// server/authController.js — Xử lý đăng nhập TLU-Bank',
    'export async function handleBankLogin(req, res, db) {',
    '  const { username, password } = req.body;',
    '  if (!username) {',
    '    return res.status(400).json({ error: "Thiếu tên đăng nhập" });',
    '  }',
    '',
    '  // Truy vấn tài khoản trong bảng bank_users',
    '  const sql = "SELECT id, username, role, balance FROM bank_users "',
    '    + "WHERE username = \'" + username + "\' AND password = \'" + password + "\'";',
    '',
    '  const rows = await db.rawQuery(sql);',
    '  if (rows.length > 0) {',
    '    return res.status(200).json({ ok: true, user: rows[0] });',
    '  }',
    '  return res.status(401).json({ error: "Sai tài khoản hoặc mật khẩu" });',
    '}'
  ];

  const LOGIN_PATCHED_CODE = [
    '// server/authController.js — ĐÃ VÁ (Prepared Statement)',
    'export async function handleBankLogin(req, res, db) {',
    '  const { username, password } = req.body;',
    '  if (!username) {',
    '    return res.status(400).json({ error: "Thiếu tên đăng nhập" });',
    '  }',
    '',
    '  // Tách biệt hoàn toàn cấu trúc SQL và tham số người dùng',
    '  const sql = "SELECT id, username, role, balance FROM bank_users "',
    '    + "WHERE username = ? AND password_hash = ?";',
    '',
    '  const rows = await db.execute(sql, [username, hashPassword(password)]);',
    '  if (rows.length > 0) {',
    '    return res.status(200).json({ ok: true, user: rows[0] });',
    '  }',
    '  return res.status(401).json({ error: "Sai tài khoản hoặc mật khẩu" });',
    '}'
  ];

  const SEARCH_VULN_CODE = [
    '// server/txSearchController.js — Tra cứu mã giao dịch (3 cột)',
    '// Bảng có sẵn: transactions(code, title, amount), admin_vault(username, role, secret)',
    'export async function searchTransaction(req, res, db) {',
    '  const q = req.query.code || "";',
    '',
    '  const sql = "SELECT code, title, amount FROM transactions "',
    '    + "WHERE code = \'" + q + "\'";',
    '',
    '  const rows = await db.rawQuery(sql);',
    '  return res.status(200).json({ results: rows });',
    '}'
  ];

  const SEARCH_PATCHED_CODE = [
    '// server/txSearchController.js — ĐÃ VÁ (Parameterized Query)',
    '// Bảng có sẵn: transactions(code, title, amount), admin_vault(username, role, secret)',
    'export async function searchTransaction(req, res, db) {',
    '  const q = req.query.code || "";',
    '',
    '  const sql = "SELECT code, title, amount FROM transactions "',
    '    + "WHERE code = ?";',
    '',
    '  const rows = await db.execute(sql, [q]);',
    '  return res.status(200).json({ results: rows });',
    '}'
  ];

  let subMode = initialSubMode === 'search' ? 'search' : 'login';
  let resultHtml = '';
  let traceHtml = '';
  const auditState = { foundLines: new Set(), checkedSafeLines: new Set(), auditFeedback: '' };

  function updateCodePanel() {
    const isLogin = subMode === 'login';
    renderCodeAuditPanel(container.querySelector('#sql-audit-mount'), {
      filename: isLogin ? 'server/authController.js' : 'server/txSearchController.js',
      defended,
      vulnLines: isLogin ? [9, 10, 12] : [6, 7, 9],
      vulnCodeLines: isLogin ? LOGIN_VULN_CODE : SEARCH_VULN_CODE,
      patchedCodeLines: isLogin ? LOGIN_PATCHED_CODE : SEARCH_PATCHED_CODE,
      vulnExplanations: isLogin
        ? {
            9: 'Câu lệnh SQL được ghép chuỗi trực tiếp với dữ liệu đầu vào thay vì sử dụng truy vấn tham số hóa.',
            10: 'Biến username và password nằm trong dấu nháy đơn và nối bằng toán tử (+), khiến ký tự đặc biệt từ người dùng có thể làm thay đổi cấu trúc mệnh đề WHERE.',
            12: 'db.rawQuery(sql) thực thi trực tiếp chuỗi SQL đã nối mà không tách biệt phần lệnh và phần dữ liệu.'
          }
        : {
            6: 'Câu lệnh SELECT 3 cột được xây dựng bằng cách nối chuỗi trực tiếp với biến q.',
            7: 'Tham số q không được ràng buộc kiểu dữ liệu nên có thể thoát khỏi chuỗi điều kiện WHERE hoặc ghép thêm truy vấn đọc bảng khác.',
            9: 'db.rawQuery(sql) thực thi trực tiếp chuỗi truy vấn chưa tham số hóa.'
          },
      traceHtml,
      state: auditState
    });
  }

  function render() {
    container.innerHTML = `
      <div class="flex flex-wrap justify-between items-center gap-1 mb-2">
        <div class="flex flex-wrap gap-1">
          <button type="button" class="btn btn-sm ${subMode === 'login' ? 'btn-primary' : ''}" id="sql-m-login">🔑 Tình huống A: Xác thực Đăng nhập</button>
          <button type="button" class="btn btn-sm ${subMode === 'search' ? 'btn-primary' : ''}" id="sql-m-search">🔎 Tình huống B: Tra cứu Giao dịch</button>
        </div>
        <span class="badge ${defended ? 'badge-safe' : 'badge-warn'}">${defended ? '🟢 Đang chạy Bản vá' : '🔍 Chế độ Tự Kiểm thử'}</span>
      </div>

      <div class="exploit-grid">
        <div class="browser-window">
          <div class="browser-bar">
            <span class="browser-dots"><span></span><span></span><span></span></span>
            <span class="lab-col-tag">🧪 TEST INPUT</span>
            <div class="browser-url ${defended ? 'is-safe' : 'is-vuln'}">${defended ? '🔒 https://tlu-bank.lab/secure' : '⚠️ http://tlu-bank.lab/' + (subMode === 'login' ? 'login' : 'transactions')}</div>
          </div>
          <div class="browser-viewport">
            ${subMode === 'login' ? `
              <h3 style="margin:0 0 .35rem">🏦 Cổng Đăng nhập TLU-Bank</h3>
              <p class="text-sm text-muted" style="margin:0 0 1rem">Tự nhập dữ liệu kiểm thử để quan sát cách hàm <code>handleBankLogin</code> bên phải xây dựng và thực thi truy vấn.</p>
              <form id="sql-login-form" class="form-grid" style="gap:.85rem" autocomplete="off">
                <div class="field">
                  <label for="sql-u">Tên đăng nhập (Username)</label>
                  <input id="sql-u" type="text" class="input mono" placeholder="Nhập dữ liệu kiểm thử..." autocomplete="off">
                </div>
                <div class="field">
                  <label for="sql-p">Mật khẩu (Password)</label>
                  <input id="sql-p" type="text" class="input mono" placeholder="Nhập mật khẩu kiểm thử..." autocomplete="off">
                </div>
                <div class="flex flex-wrap gap-1">
                  <button type="submit" class="btn btn-primary">▶ Chạy kiểm thử</button>
                  <button type="button" class="btn btn-sm" id="sql-login-reset">↺ Đặt lại</button>
                </div>
              </form>
            ` : `
              <h3 style="margin:0 0 .35rem">🔎 Tra cứu Mã Giao dịch</h3>
              <p class="text-sm text-muted" style="margin:0 0 1rem">Tự nhập mã hoặc chuỗi kiểm thử để đánh giá cách hàm <code>searchTransaction</code> bên phải xử lý tham số truy vấn.</p>
              <form id="sql-search-form" class="form-grid" style="gap:.85rem" autocomplete="off">
                <div class="field">
                  <label for="sql-q">Tham số truy vấn (code)</label>
                  <input id="sql-q" type="text" class="input mono" placeholder="Nhập dữ liệu kiểm thử..." autocomplete="off">
                </div>
                <div class="flex flex-wrap gap-1">
                  <button type="submit" class="btn btn-primary">▶ Chạy kiểm thử</button>
                  <button type="button" class="btn btn-sm" id="sql-search-reset">↺ Đặt lại</button>
                </div>
              </form>
            `}
            <div id="sql-live-result" class="mt-2">${resultHtml}</div>
          </div>
        </div>

        <div id="sql-audit-mount"></div>
      </div>
    `;

    updateCodePanel();

    container.querySelector('#sql-m-login').addEventListener('click', () => {
      subMode = 'login';
      resultHtml = '';
      traceHtml = '';
      auditState.foundLines = new Set();
      auditState.checkedSafeLines = new Set();
      auditState.auditFeedback = '';
      render();
    });
    container.querySelector('#sql-m-search').addEventListener('click', () => {
      subMode = 'search';
      resultHtml = '';
      traceHtml = '';
      auditState.foundLines = new Set();
      auditState.checkedSafeLines = new Set();
      auditState.auditFeedback = '';
      render();
    });

    if (subMode === 'login') {
      container.querySelector('#sql-login-reset')?.addEventListener('click', () => {
        resultHtml = '';
        traceHtml = '';
        render();
      });
      container.querySelector('#sql-login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const u = container.querySelector('#sql-u').value;
        const p = container.querySelector('#sql-p').value;

        if (!u.trim()) {
          traceHtml = `<span class="tok-warn">[400 Bad Request]</span> username đang để trống.`;
          resultHtml = `<div class="alert alert-warn text-sm">400 Bad Request: Thiếu tên đăng nhập.</div>`;
          container.querySelector('#sql-live-result').innerHTML = resultHtml;
          updateCodePanel();
          return;
        }

        if (defended) {
          traceHtml = `<span class="tok-ok">[Prepared Statement]</span> WHERE username = ? AND password_hash = ?\n<span class="tok-kw">Params:</span> ["${escapeHtml(u)}", "***"] → 0 rows returned (401)`;
          resultHtml = `<div class="alert alert-safe text-sm">🛡️ <strong>Bản vá hoạt động an toàn:</strong> Đầu vào được ràng buộc dưới dạng tham số văn bản thuần, không thể thay đổi cấu trúc SQL (401 Unauthorized).</div>`;
          container.querySelector('#sql-live-result').innerHTML = resultHtml;
          updateCodePanel();
          return;
        }

        const evalSql = `SELECT id, username, role, balance FROM bank_users WHERE username = '${escapeHtml(u)}' AND password = '${escapeHtml(p)}'`;
        const hasQuote = u.includes("'");
        const hasComment = /(--|#|\/\*)/.test(u);
        const hasTautology = /'\s*or\s+('[^']*'\s*=\s*'[^']*'|1\s*=\s*1|true|\d+\s*=\s*\d+)/i.test(u);
        const commentUserMatch = u.match(/^([a-zA-Z0-9._-]+)'\s*(--|#|\/\*)/);

        if (hasTautology || commentUserMatch) {
          const targetUser = commentUserMatch
            ? MOCK_DB.find((x) => x.username.toLowerCase() === commentUserMatch[1].toLowerCase()) || MOCK_DB[0]
            : MOCK_DB[0];
          const flag = 'FLAG{SQLI_AUTH_BYPASS_2026}';
          recordFlag(flag, onFlagCaptured);
          if (onActivityLog) onActivityLog('Đã kiểm chứng lỗi nối chuỗi SQL tại authController.js.');
          traceHtml = `<span class="tok-err">[EXECUTED SQL]</span> ${evalSql}\n<span class="tok-warn">→ Điều kiện WHERE bị biến đổi: trả về bản ghi '${escapeHtml(targetUser.username)}' (HTTP 200)</span>`;
          resultHtml = `
            <div class="flag-banner mb-1">
              <div><strong>💥 Đã kiểm chứng lỗi logic truy vấn!</strong><div class="text-sm">Hệ thống trả về phiên của <strong>${escapeHtml(targetUser.username)}</strong> (${escapeHtml(targetUser.role)}) mà không khớp mật khẩu thật.</div></div>
              <span class="flag-code">🚩 ${flag}</span>
            </div>
            <div class="alert alert-info text-sm"><strong>Nguyên nhân gốc rễ:</strong> Dữ liệu người dùng được ghép trực tiếp vào chuỗi SQL thay vì tách thành tham số (Prepared Statement), làm thay đổi biểu thức logic <code>WHERE</code>.</div>
          `;
        } else if (hasQuote && !hasComment) {
          traceHtml = `<span class="tok-err">[SQLiteError]</span> near "${escapeHtml(u.slice(0, 24))}": syntax error (dấu nháy đơn chưa đóng cặp trong chuỗi truy vấn)\n<span class="tok-kw">[SQL]</span> ${evalSql}`;
          resultHtml = `<div class="alert alert-warn text-sm">⚠️ <strong>500 Database Syntax Error:</strong> Chuỗi truy vấn bị lỗi cú pháp khi gặp ký tự nháy đơn chưa đóng. Hãy đối chiếu với Runtime Execution Trace bên phải.</div>`;
        } else {
          traceHtml = `<span class="tok-kw">[SQL]</span> ${evalSql}\n<span style="color:#94a3b8">→ 0 rows returned (401 Unauthorized)</span>`;
          resultHtml = `<div class="alert alert-danger text-sm">❌ <strong>401 Unauthorized:</strong> Sai tài khoản hoặc mật khẩu (0 bản ghi khớp).</div>`;
        }
        container.querySelector('#sql-live-result').innerHTML = resultHtml;
        updateCodePanel();
      });
    } else {
      container.querySelector('#sql-search-reset')?.addEventListener('click', () => {
        resultHtml = '';
        traceHtml = '';
        render();
      });
      container.querySelector('#sql-search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const q = container.querySelector('#sql-q').value;

        if (defended) {
          traceHtml = `<span class="tok-ok">[Prepared Statement]</span> WHERE code = ? | Params: ["${escapeHtml(q)}"]`;
          resultHtml = q.trim().toUpperCase() === 'GD001'
            ? `<div class="alert alert-safe text-sm">🧾 GD001 · Đóng học phí học kỳ 1 · 4.500.000 đ</div>`
            : `<div class="alert alert-safe text-sm">🛡️ Không tìm thấy giao dịch khớp chuỗi "${escapeHtml(q)}" (Prepared Statement xử lý an toàn).</div>`;
          container.querySelector('#sql-live-result').innerHTML = resultHtml;
          updateCodePanel();
          return;
        }

        const evalSql = `SELECT code, title, amount FROM transactions WHERE code = '${escapeHtml(q)}'`;
        const unionMatch = q.match(/union\s+select\s+(.+?)(?:from\s+([a-zA-Z0-9_]+)|--|#|$)/i);
        const isOrTrue = /'\s*or\s+('[^']*'\s*=\s*'[^']*'|1\s*=\s*1)/i.test(q);

        if (unionMatch) {
          const cols = unionMatch[1].split(',').map((s) => s.trim()).filter(Boolean);
          if (cols.length !== 3) {
            traceHtml = `<span class="tok-err">[SQLiteError]</span> SELECTs to the left and right of UNION do not have the same number of result columns (nhận ${cols.length} cột, truy vấn gốc trả về 3 cột).`;
            resultHtml = `<div class="alert alert-warn text-sm">⚠️ <strong>500 Database Error:</strong> Số lượng cột trong mệnh đề <code>UNION</code> không khớp với truy vấn gốc.</div>`;
          } else {
            const flag = 'FLAG{SQLI_AUTH_BYPASS_2026}';
            recordFlag(flag, onFlagCaptured);
            if (onActivityLog) onActivityLog('Đã kiểm chứng lỗi nối chuỗi truy vấn UNION tại txSearchController.js.');
            traceHtml = `<span class="tok-err">[EXECUTED UNION]</span> ${evalSql}\n<span class="tok-warn">→ Truy vấn ghép trả về dữ liệu ngoài phạm vi từ bảng admin_vault</span>`;
            resultHtml = `
              <div class="flag-banner mb-1">
                <div><strong>💥 Đã kiểm chứng rò rỉ dữ liệu qua lỗi nối chuỗi truy vấn!</strong></div>
                <span class="flag-code">🚩 ${flag}</span>
              </div>
              <div class="table-wrap"><table class="sl-table"><thead><tr><th>Cột 1</th><th>Cột 2</th><th>Cột 3</th></tr></thead><tbody>${MOCK_DB.map((r) => `<tr><td>${r.username}</td><td>${r.role}</td><td class="mono">${r.secret}</td></tr>`).join('')}</tbody></table></div>
            `;
          }
        } else if (isOrTrue) {
          const flag = 'FLAG{SQLI_AUTH_BYPASS_2026}';
          recordFlag(flag, onFlagCaptured);
          if (onActivityLog) onActivityLog('Đã kiểm chứng lỗi vượt điều kiện WHERE tại txSearchController.js.');
          traceHtml = `<span class="tok-err">[EXECUTED]</span> ${evalSql} → Trả về toàn bộ bảng transactions`;
          resultHtml = `<div class="flag-banner"><div><strong>💥 Điều kiện lọc WHERE bị vô hiệu hóa!</strong> Toàn bộ bản ghi bảng giao dịch bị trả về.</div><span class="flag-code">🚩 ${flag}</span></div>`;
        } else if (q.includes("'")) {
          traceHtml = `<span class="tok-err">[SQLiteError]</span> syntax error near "'"\n<span class="tok-kw">[SQL]</span> ${evalSql}`;
          resultHtml = `<div class="alert alert-warn text-sm">⚠️ <strong>500 Database Syntax Error:</strong> Lỗi cú pháp SQL khi xuất hiện ký tự nháy đơn chưa đóng.</div>`;
        } else if (q.trim().toUpperCase() === 'GD001') {
          traceHtml = `<span class="tok-kw">[SQL]</span> ${evalSql} → 1 row`;
          resultHtml = `<div class="alert alert-info text-sm">🧾 <strong>GD001</strong> — Đóng học phí học kỳ 1 — 4.500.000 đ</div>`;
        } else {
          traceHtml = `<span class="tok-kw">[SQL]</span> ${evalSql} → 0 rows`;
          resultHtml = `<div class="alert alert-info text-sm">Không có bản ghi nào khớp "${escapeHtml(q)}".</div>`;
        }
        container.querySelector('#sql-live-result').innerHTML = resultHtml;
        updateCodePanel();
      });
    }
  }

  render();
}

/* ==========================================================================
   2. DOM OUTPUT ENCODING / XSS AUDIT LAB
   ========================================================================== */
export function renderXssAuditLab(container, defended, recordFlag, onFlagCaptured, onActivityLog) {
  const VULN_CODE = [
    '// server/forumRender.js — Hiển thị bình luận & cấp phiên',
    'export function initSession(res, token) {',
    '  // Cấp cookie phiên làm việc cho Giảng viên',
    '  res.cookie("gv_sess", token, {',
    '    httpOnly: false,',
    '    sameSite: "lax"',
    '  });',
    '}',
    '',
    'export function renderComment(listEl, comment) {',
    '  const card = document.createElement("div");',
    '  // Đưa trực tiếp nội dung người dùng vào DOM',
    '  card.innerHTML = "<strong>" + comment.author + ":</strong> " + comment.body;',
    '  listEl.prepend(card);',
    '}'
  ];

  const PATCHED_CODE = [
    '// server/forumRender.js — ĐÃ VÁ (HttpOnly + textContent + CSP)',
    'export function initSession(res, token) {',
    '  // Gắn cờ HttpOnly ngăn JavaScript đọc Cookie',
    '  res.cookie("gv_sess", token, {',
    '    httpOnly: true,',
    '    sameSite: "strict"',
    '  });',
    '}',
    '',
    'export function renderComment(listEl, comment) {',
    '  const card = document.createElement("div");',
    '  // Xuất văn bản thuần qua textContent hoặc escapeHtml + Header CSP',
    '  card.textContent = comment.author + ": " + comment.body;',
    '  listEl.prepend(card);',
    '}'
  ];

  const comments = [{ author: 'Nguyễn Minh Khôi', body: 'Thầy ơi bài giảng chương 4 rất hay ạ!' }];
  let resultHtml = '';
  let traceHtml = '';
  const auditState = { foundLines: new Set(), checkedSafeLines: new Set(), auditFeedback: '' };

  function updateCodePanel() {
    renderCodeAuditPanel(container.querySelector('#xss-audit-mount'), {
      filename: 'server/forumRender.js',
      defended,
      vulnLines: [5, 13],
      vulnCodeLines: VULN_CODE,
      patchedCodeLines: PATCHED_CODE,
      vulnExplanations: {
        5: 'Thuộc tính httpOnly: false cho phép JavaScript chạy trong trang đọc trực tiếp Cookie phiên qua document.cookie.',
        13: 'Gán thẳng comment.body vào thuộc tính innerHTML mà không mã hóa ký tự HTML (<, >) khiến trình duyệt diễn giải dữ liệu người dùng thành thẻ HTML hoặc mã kịch bản thực thi.'
      },
      traceHtml,
      state: auditState
    });
  }

  function render() {
    container.innerHTML = `
      <div class="exploit-grid">
        <div class="browser-window">
          <div class="browser-bar">
            <span class="browser-dots"><span></span><span></span><span></span></span>
            <span class="lab-col-tag">🧪 TEST INPUT</span>
            <div class="browser-url ${defended ? 'is-safe' : 'is-vuln'}">${defended ? '🔒 https://forum.tlu.lab (CSP + textContent + HttpOnly)' : '⚠️ http://forum.tlu.lab/topic/4'}</div>
          </div>
          <div class="browser-viewport">
            <h3 style="margin:0 0 .35rem">💬 Diễn đàn Thảo luận Học phần</h3>
            <p class="text-sm text-muted" style="margin:0 0 1rem">Tự nhập nội dung bình luận kiểm thử để quan sát cách <code>forumRender.js</code> bên phải xuất dữ liệu lên DOM và quản lý Cookie phiên.</p>

            <form id="xss-form" class="form-grid" style="gap:.8rem" autocomplete="off">
              <div class="field">
                <label for="xss-body">Nội dung bình luận (Test Input)</label>
                <textarea id="xss-body" class="textarea mono" style="min-height:84px" placeholder="Nhập nội dung bình luận kiểm thử..."></textarea>
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="submit" class="btn btn-primary">▶ Đăng bình luận kiểm thử</button>
                <button type="button" class="btn btn-sm" id="xss-reset">↺ Đặt lại</button>
              </div>
            </form>

            <div id="xss-live-result" class="mt-2">${resultHtml}</div>

            <div class="mt-2">
              <strong class="text-sm">Danh sách bình luận mô phỏng trên trang:</strong>
              <div class="form-grid mt-1" style="gap:.45rem">
                ${comments.map((c) => `
                  <div style="padding:.55rem .75rem;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);font-size:.83rem">
                    <strong>${escapeHtml(c.author)}:</strong> <span class="mono">${escapeHtml(c.body)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div id="xss-audit-mount"></div>
      </div>
    `;

    updateCodePanel();

    container.querySelector('#xss-reset')?.addEventListener('click', () => {
      comments.splice(0, comments.length, { author: 'Nguyễn Minh Khôi', body: 'Thầy ơi bài giảng chương 4 rất hay ạ!' });
      resultHtml = '';
      traceHtml = '';
      render();
    });

    container.querySelector('#xss-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const body = container.querySelector('#xss-body').value.trim();
      if (!body) return;
      comments.unshift({ author: 'Người kiểm thử', body });

      const hasJsVector = /<\s*(script|svg|iframe|object|body)|on[a-z]+\s*=|javascript\s*:/i.test(body);
      const hasHtmlTag = /<[a-z][^>]*>/i.test(body);
      const readsCookie = /document\.cookie/i.test(body);

      if (defended) {
        traceHtml = `<span class="tok-ok">[SAFE RENDER]</span> card.textContent = "${escapeHtml(body)}"\n<span class="tok-ok">[SECURITY]</span> Ký tự HTML bị vô hiệu hóa; HttpOnly=true ngăn đọc gv_sess.`;
        resultHtml = `<div class="alert alert-safe text-sm">🛡️ <strong>Bản vá hoạt động an toàn:</strong> Nội dung được hiển thị dưới dạng văn bản thuần, không diễn giải thẻ HTML hay kịch bản.</div>`;
      } else if (hasJsVector) {
        const flag = 'FLAG{XSS_COOKIE_STOLEN_2026}';
        recordFlag(flag, onFlagCaptured);
        if (onActivityLog) onActivityLog('Đã kiểm chứng lỗi xuất DOM không mã hóa và thiếu HttpOnly tại forumRender.js.');
        traceHtml = `<span class="tok-err">[DOM SINK TRIGGERED]</span> innerHTML diễn giải thẻ/sự kiện JS: ${escapeHtml(body)}\n<span class="tok-warn">[COOKIE EXPOSED]</span> Cookie gv_sess không bật HttpOnly → document.cookie = "gv_sess=99F81C_SECRET"`;
        resultHtml = `
          <div class="flag-banner mb-1">
            <div><strong>💥 Đã kiểm chứng lỗi thực thi mã trên DOM (Sandbox)!</strong><div class="text-sm">${readsCookie ? 'Kịch bản mô phỏng đã đọc được Cookie phiên <code>gv_sess=99F81C_SECRET</code>.' : 'Dữ liệu đầu vào bị trình duyệt diễn giải thành mã thực thi qua <code>innerHTML</code>, đồng thời Cookie phiên có thể bị đọc do thiếu cờ <code>HttpOnly</code>.'}</div></div>
            <span class="flag-code">🚩 ${flag}</span>
          </div>
        `;
      } else if (hasHtmlTag) {
        traceHtml = `<span class="tok-warn">[HTML PARSED]</span> Trình duyệt đã phân tích thẻ HTML trong dữ liệu gán vào innerHTML, nhưng chưa có ngữ cảnh thực thi JavaScript.`;
        resultHtml = `<div class="alert alert-warn text-sm">⚠️ Thẻ HTML đã bị diễn giải trực tiếp vào DOM mà không qua mã hóa ký tự đặc biệt.</div>`;
      } else {
        traceHtml = `<span class="tok-kw">[POST]</span> Đã lưu bình luận văn bản thường: "${escapeHtml(body)}"`;
        resultHtml = `<div class="alert alert-info text-sm">💬 Bình luận văn bản thông thường đã được hiển thị.</div>`;
      }
      render();
    });
  }

  render();
}

/* ==========================================================================
   3. CROSS-SITE REQUEST FORGERY (CSRF) CODE AUDIT LAB
   ========================================================================== */
export function renderCsrfAuditLab(container, defended, recordFlag, onFlagCaptured, onActivityLog) {
  const VULN_CODE = [
    '// server/walletTransfer.js — API Chuyển tiền Ví Sinh viên',
    'export function createWalletSession(res, sid) {',
    '  res.cookie("wallet_sid", sid, {',
    '    httpOnly: true,',
    '    sameSite: "none"   // Trình duyệt gửi cookie từ mọi trang ngoài',
    '  });',
    '}',
    '',
    'export function transferFunds(req, res) {',
    '  // Route: POST /api/wallet/transfer',
    '  if (!req.cookies.wallet_sid) return res.status(401).end();',
    '  const { to, amount } = req.body;',
    '  // Không kiểm tra Anti-CSRF Token và không kiểm tra Header Origin',
    '  wallet.balance -= Number(amount);',
    '  return res.json({ ok: true, transferredTo: to, amount });',
    '}'
  ];

  const PATCHED_CODE = [
    '// server/walletTransfer.js — ĐÃ VÁ (SameSite=Strict + CSRF Token)',
    'export function createWalletSession(res, sid) {',
    '  res.cookie("wallet_sid", sid, {',
    '    httpOnly: true,',
    '    sameSite: "strict" // Chặn gửi cookie trong yêu cầu xuyên trang',
    '  });',
    '}',
    '',
    'export function transferFunds(req, res) {',
    '  if (!req.cookies.wallet_sid) return res.status(401).end();',
    '  if (req.headers["x-csrf-token"] !== req.session.csrfToken) {',
    '    return res.status(403).json({ error: "Invalid CSRF Token" });',
    '  }',
    '  const { to, amount } = req.body;',
    '  wallet.balance -= Number(amount);',
    '  return res.json({ ok: true, transferredTo: to, amount });',
    '}'
  ];

  let balance = 10000000;
  let resultHtml = '';
  let traceHtml = '';
  const auditState = { foundLines: new Set(), checkedSafeLines: new Set(), auditFeedback: '' };

  function updateCodePanel() {
    renderCodeAuditPanel(container.querySelector('#csrf-audit-mount'), {
      filename: 'server/walletTransfer.js',
      defended,
      vulnLines: [5, 11, 12],
      vulnCodeLines: VULN_CODE,
      patchedCodeLines: PATCHED_CODE,
      vulnExplanations: {
        5: 'sameSite: "none" cho phép trình duyệt tự động đính kèm Cookie phiên khi một trang web bên ngoài gửi yêu cầu tới máy chủ.',
        11: 'Hàm xử lý chỉ kiểm tra sự tồn tại của Cookie mà không xác minh Anti-CSRF Token hoặc Header Origin.',
        12: 'Trực tiếp đọc tham số to và amount từ req.body để thay đổi trạng thái số dư mà không xác thực nguồn gốc yêu cầu.'
      },
      traceHtml,
      state: auditState
    });
  }

  function render() {
    container.innerHTML = `
      <div class="exploit-grid">
        <div class="browser-window">
          <div class="browser-bar">
            <span class="browser-dots"><span></span><span></span><span></span></span>
            <span class="lab-col-tag">🧪 TEST INPUT</span>
            <div class="browser-url ${defended ? 'is-safe' : 'is-vuln'}">Ví đang mở (Số dư: ${balance.toLocaleString('vi-VN')} đ) · Trình kiểm thử Cross-Site Request</div>
          </div>
          <div class="browser-viewport">
            <div class="alert alert-info mb-2 flex justify-between items-center flex-wrap gap-1">
              <strong>💳 Số dư Ví Sinh viên hiện tại:</strong>
              <strong style="font-size:1.05rem">${balance.toLocaleString('vi-VN')} đ</strong>
            </div>

            <p class="text-sm text-muted" style="margin:0 0 .9rem">Đọc <code>walletTransfer.js</code> bên phải, sau đó tự thiết lập thông số yêu cầu gửi từ miền ngoài để kiểm thử khả năng bảo vệ trạng thái phiên:</p>

            <form id="csrf-poc-form" class="form-grid" style="gap:.75rem" autocomplete="off">
              <div class="form-row">
                <div class="field">
                  <label for="csrf-method">HTTP Method</label>
                  <select id="csrf-method" class="select">
                    <option value="GET">GET</option>
                    <option value="POST" selected>POST</option>
                  </select>
                </div>
                <div class="field">
                  <label for="csrf-ep">Target Endpoint Path</label>
                  <input id="csrf-ep" type="text" class="input mono" placeholder="Nhập đường dẫn endpoint..." autocomplete="off">
                </div>
              </div>
              <div class="field">
                <label for="csrf-body">Request Body (JSON hoặc key=value&amp;key2=value2)</label>
                <input id="csrf-body" type="text" class="input mono" placeholder="Nhập dữ liệu body kiểm thử..." autocomplete="off">
              </div>
              <div class="flex flex-wrap gap-1">
                <button type="submit" class="btn btn-primary">▶ Gửi Cross-Site Request kiểm thử</button>
                <button type="button" class="btn btn-sm" id="csrf-reset">↺ Khôi phục số dư</button>
              </div>
            </form>
            <div id="csrf-live-result" class="mt-2">${resultHtml}</div>
          </div>
        </div>

        <div id="csrf-audit-mount"></div>
      </div>
    `;

    updateCodePanel();

    container.querySelector('#csrf-reset').addEventListener('click', () => {
      balance = 10000000;
      resultHtml = '';
      traceHtml = '<span class="tok-kw">[RESET]</span> Số dư đã khôi phục về 10.000.000 đ.';
      render();
    });

    container.querySelector('#csrf-poc-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const method = container.querySelector('#csrf-method').value;
      const ep = container.querySelector('#csrf-ep').value.trim();
      const rawBody = container.querySelector('#csrf-body').value.trim();

      if (method !== 'POST' || !ep.includes('/api/wallet/transfer')) {
        traceHtml = `<span class="tok-warn">[404 / 405]</span> ${escapeHtml(method)} ${escapeHtml(ep || '(trống)')} không khớp route xử lý đã khai báo trên máy chủ.`;
        resultHtml = `<div class="alert alert-warn text-sm">⚠️ <strong>404 / 405:</strong> Đường dẫn hoặc phương thức HTTP không khớp endpoint xử lý chuyển khoản.</div>`;
        container.querySelector('#csrf-live-result').innerHTML = resultHtml;
        updateCodePanel();
        return;
      }

      let toVal = '';
      let amtVal = 0;
      try {
        const parsed = JSON.parse(rawBody);
        toVal = parsed.to || '';
        amtVal = Number(parsed.amount || 0);
      } catch (_) {
        const sp = new URLSearchParams(rawBody);
        toVal = sp.get('to') || '';
        amtVal = Number(sp.get('amount') || 0);
      }

      if (!toVal || amtVal <= 0) {
        traceHtml = `<span class="tok-warn">[400 Bad Request]</span> Không đọc được tham số hợp lệ trong req.body (cần tài khoản nhận và số tiền dương).`;
        resultHtml = `<div class="alert alert-warn text-sm">⚠️ <strong>400 Bad Request:</strong> Dữ liệu body chưa khớp định dạng tham số mà máy chủ yêu cầu.</div>`;
        container.querySelector('#csrf-live-result').innerHTML = resultHtml;
        updateCodePanel();
        return;
      }

      if (defended) {
        traceHtml = `<span class="tok-ok">[403 FORBIDDEN]</span> SameSite=Strict chặn Cookie xuyên trang và thiếu Header X-CSRF-Token.`;
        resultHtml = `<div class="alert alert-safe text-sm">🛡️ <strong>Bản vá đã chặn yêu cầu xuyên trang!</strong> Số dư vẫn an toàn ở mức ${balance.toLocaleString('vi-VN')} đ.</div>`;
      } else {
        const deducted = Math.min(balance, amtVal);
        balance -= deducted;
        const flag = 'FLAG{CSRF_SILENT_TRANSFER_2026}';
        recordFlag(flag, onFlagCaptured);
        if (onActivityLog) onActivityLog(`Đã kiểm chứng lỗi thiếu bảo vệ CSRF tại /api/wallet/transfer (${deducted.toLocaleString('vi-VN')} đ).`);
        traceHtml = `<span class="tok-err">[200 OK · CSRF EXECUTED]</span> Cookie wallet_sid tự đính kèm từ miền ngoài → Chuyển ${deducted.toLocaleString('vi-VN')} đ tới "${escapeHtml(toVal)}"`;
        resultHtml = `
          <div class="flag-banner">
            <div><strong>💥 Đã kiểm chứng lỗ hổng CSRF!</strong><div class="text-sm">Yêu cầu từ miền ngoài đã trừ ${deducted.toLocaleString('vi-VN')} đ tới <code>${escapeHtml(toVal)}</code> do thiếu xác thực CSRF Token và cấu hình <code>sameSite: "none"</code>.</div></div>
            <span class="flag-code">🚩 ${flag}</span>
          </div>
        `;
      }
      render();
    });
  }

  render();
}
