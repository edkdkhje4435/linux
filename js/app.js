/* Ứng dụng một trang (SPA) tĩnh – không cần bước build, giao diện gọn sạch không biểu tượng lòe loét. */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var view = $('#view'), sidebar = $('#sidebar');
  var LESSONS = window.LESSONS, CHALLENGES = window.CHALLENGES, CHEAT = window.CHEATSHEET, RES = window.RESOURCES;
  var READING = window.READING, PLAYBOOK = window.PLAYBOOK, FINAL = window.FINAL_CHECK, VIDEOS = window.VIDEOS;
  var lastSearchQuery = '';

  /* ---------- Chuẩn hóa nhãn các nút cố định (sạch, không emoji lòe loét) ---------- */
  if ($('#aiFab')) { $('#aiFab').textContent = 'Hỏi gia sư AI'; $('#aiFab').title = 'Hỏi gia sư AI'; }
  if ($('#menuBtn')) { $('#menuBtn').textContent = '☰'; $('#menuBtn').title = 'Mở mục lục'; }

  /* ---------- Tiện ích ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stripHtml(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function normVi(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function hasMatch(haystack, q) {
    if (!q) return true;
    var raw = String(haystack || '').toLowerCase();
    if (raw.indexOf(q.toLowerCase()) >= 0) return true;
    return normVi(raw).indexOf(normVi(q)) >= 0;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }
  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject();
      } catch (e) { reject(e); }
    });
  }
  function isPlainObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  var progress = load('lh_progress', {});
  function normProgress() {
    if (!isPlainObj(progress)) progress = {};
    progress.lessons = isPlainObj(progress.lessons) ? progress.lessons : {};
    progress.quiz = isPlainObj(progress.quiz) ? progress.quiz : {};
    progress.practice = isPlainObj(progress.practice) ? progress.practice : {};
    progress.reading = isPlainObj(progress.reading) ? progress.reading : {};
    progress.final = isPlainObj(progress.final) ? progress.final : {};
  }
  normProgress();
  function save() { localStorage.setItem('lh_progress', JSON.stringify(progress)); }
  function lessonById(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }
  function chById(id) { return CHALLENGES.filter(function (c) { return c.id === id; })[0]; }
  function totalPct() {
    var done = LESSONS.filter(function (l) { return progress.lessons[l.id]; }).length + CHALLENGES.filter(function (c) { return progress.practice[c.id]; }).length;
    return Math.round(100 * done / (LESSONS.length + CHALLENGES.length));
  }

  /* ---------- Giao diện sáng/tối, cỡ chữ, Giải thích dễ hiểu, Đọc rộng & Mục lục ---------- */
  var backdrop = $('#sidebarBackdrop');
  var dockEl = $('#rightDock');
  var resizerEl = $('#dockResizer');
  var layoutRoot = $('#layoutRoot') || $('.layout');
  var activeDockTerm = null;
  var activeLabTerm = null;
  var lastTermCmd = '';
  var lastTermRes = null;
  var beginnerOn = localStorage.getItem('lh_beginner') !== '0';
  var focusOn = false;
  var sidebarCollapsed = localStorage.getItem('lh_sb_collapsed') === '1';
  var fontMode = localStorage.getItem('lh_font') || 'md';

  function applyFont(m) {
    fontMode = (m === 'sm' || m === 'lg') ? m : 'md';
    document.documentElement.setAttribute('data-font', fontMode);
    localStorage.setItem('lh_font', fontMode);
    if ($('#fontDownBtn')) $('#fontDownBtn').classList.toggle('on', fontMode === 'sm');
    if ($('#fontResetBtn')) $('#fontResetBtn').classList.toggle('on', fontMode === 'md');
    if ($('#fontUpBtn')) $('#fontUpBtn').classList.toggle('on', fontMode === 'lg');
  }
  function applyBeginner(on) {
    beginnerOn = !!on;
    localStorage.setItem('lh_beginner', beginnerOn ? '1' : '0');
    document.body.classList.toggle('hide-analogy', !beginnerOn);
    if ($('#beginnerBtn')) {
      $('#beginnerBtn').classList.toggle('on', beginnerOn);
      $('#beginnerBtn').innerHTML = '<span class="tool-lbl">Dễ hiểu: ' + (beginnerOn ? 'BẬT' : 'TẮT') + '</span>';
    }
  }
  function applyFocus(on) {
    focusOn = !!on;
    document.body.classList.toggle('reading-focus', focusOn);
    if ($('#focusBtn')) {
      $('#focusBtn').classList.toggle('on', focusOn);
      $('#focusBtn').textContent = focusOn ? 'Hiện Terminal' : 'Đọc rộng';
    }
  }
  function applySidebarCollapsed(col) {
    sidebarCollapsed = !!col;
    localStorage.setItem('lh_sb_collapsed', sidebarCollapsed ? '1' : '0');
    document.body.classList.toggle('sidebar-collapsed', sidebarCollapsed);
    if ($('#sidebarToggleBtn')) {
      $('#sidebarToggleBtn').classList.toggle('on', !sidebarCollapsed);
      $('#sidebarToggleBtn').textContent = sidebarCollapsed ? 'Hiện mục lục' : 'Mục lục';
    }
  }
  applyFont(fontMode);
  applyBeginner(beginnerOn);
  applySidebarCollapsed(sidebarCollapsed);

  function setDockWidth(w) {
    if (!dockEl) return;
    var maxW = Math.max(300, Math.min(640, window.innerWidth - 520));
    var clamped = Math.max(280, Math.min(maxW, Math.round(w)));
    dockEl.style.setProperty('--dock-w', clamped + 'px');
    localStorage.setItem('lh_dock_w', String(clamped));
  }
  var savedDockW = parseInt(localStorage.getItem('lh_dock_w') || '', 10);
  if (savedDockW >= 280) setDockWidth(savedDockW);
  if (resizerEl && dockEl) {
    resizerEl.addEventListener('dblclick', function () {
      dockEl.style.removeProperty('--dock-w');
      localStorage.removeItem('lh_dock_w');
    });
    resizerEl.addEventListener('mousedown', function (e) {
      e.preventDefault();
      var startX = e.clientX;
      var startW = dockEl.getBoundingClientRect().width;
      resizerEl.classList.add('dragging');
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
      function onMove(ev) { setDockWidth(startW + (startX - ev.clientX)); }
      function onUp() {
        resizerEl.classList.remove('dragging');
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  }

  if ($('#fontDownBtn')) $('#fontDownBtn').onclick = function () { applyFont('sm'); };
  if ($('#fontResetBtn')) $('#fontResetBtn').onclick = function () { applyFont('md'); };
  if ($('#fontUpBtn')) $('#fontUpBtn').onclick = function () { applyFont('lg'); };
  if ($('#beginnerBtn')) $('#beginnerBtn').onclick = function () { applyBeginner(!beginnerOn); };
  if ($('#focusBtn')) $('#focusBtn').onclick = function () { applyFocus(!focusOn); };
  if ($('#sidebarToggleBtn')) $('#sidebarToggleBtn').onclick = function () { applySidebarCollapsed(!sidebarCollapsed); };

  function setSidebarOpen(open) {
    sidebar.classList.toggle('open', open);
    if (backdrop) backdrop.hidden = !open;
    if ($('#menuBtn')) $('#menuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function applyTheme(t) {
    var dark = t === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('lh_theme', dark ? 'dark' : 'light');
    if ($('#themeBtn')) {
      $('#themeBtn').textContent = dark ? 'Sáng' : 'Tối';
      $('#themeBtn').title = dark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';
    }
  }
  applyTheme(localStorage.getItem('lh_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#themeBtn').onclick = function () { applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); };
  $('#menuBtn').onclick = function () {
    var opening = !sidebar.classList.contains('open');
    if (opening && panel && !panel.hidden) {
      if (panel.contains(document.activeElement)) document.activeElement.blur();
      panel.hidden = true;
    }
    setSidebarOpen(opening);
  };
  if (backdrop) backdrop.onclick = function () { setSidebarOpen(false); };
  sidebar.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('a')) setSidebarOpen(false); });
  var focusSearchOnRoute = false;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setSidebarOpen(false);
      if (panel && !panel.hidden) {
        if (panel.contains(document.activeElement)) document.activeElement.blur();
        panel.hidden = true;
      }
    } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var ae = document.activeElement;
      var inHidden = ae && ae.closest && ae.closest('[hidden]');
      var tag = (!inHidden && ae && ae.tagName || '').toUpperCase();
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        var gInp = $('#gSearchInp') || $('#q');
        if (gInp) gInp.focus();
        else { focusSearchOnRoute = true; location.hash = '#/search'; }
      }
    }
  });

  /* ---------- Sidebar ---------- */
  function renderSidebar(route) {
    var h = '<div style="padding:0 8px;font-size:.86rem"><b>Tiến độ: ' + totalPct() + '%</b></div><div class="pbar"><i style="width:' + totalPct() + '%"></i></div>';
    h += '<form id="sbSearchForm" style="margin:10px 4px 6px"><input id="sbSearchInp" class="search" style="padding:6px 9px;font-size:.83rem" placeholder="Tìm bài, lệnh, lỗi… (/)" value="' + esc(lastSearchQuery) + '"></form>';
    function link(href, text, tick) { return '<a href="' + href + '" class="' + (route === href ? 'active' : '') + '">' + text + (tick ? '<span class="tick">✓</span>' : '') + '</a>'; }
    h += '<div class="sb-quick-nav">' + link('#/', 'Trang chủ') + link('#/mindset', 'Cách học') + '</div>';
    h += '<h4>Bài học cốt lõi (1 – ' + LESSONS.length + ')</h4>';
    LESSONS.forEach(function (l, i) { h += link('#/lesson/' + l.id, (i + 1) + '. ' + esc(l.title.split(' (')[0]), progress.lessons[l.id]); });
    h += '<h4>Thực hành &amp; Thực chiến</h4>' +
      link('#/practice', CHALLENGES.length + ' Thử thách chấm tự động', CHALLENGES.every(function (c) { return progress.practice[c.id]; })) +
      link('#/reading', READING.length + ' Bài đọc hiểu Script', READING.every(function (r) { return progress.reading[r.id]; })) +
      link('#/problems', 'Cẩm nang ' + PLAYBOOK.length + ' sự cố máy chủ') +
      link('#/final', 'Checklist tốt nghiệp', FINAL.every(function (x, i) { return progress.final[i]; }));
    h += '<h4>Tra cứu &amp; Tài liệu</h4>' +
      link('#/cheatsheet', 'Tra cứu ' + CHEATSHEET.length + ' lệnh nhanh') +
      link('#/videos', VIDEOS.length + ' Video ngắn hướng dẫn') +
      link('#/resources', 'Tài nguyên &amp; Giáo trình') +
      link('#/publish', 'Đăng web &amp; khóa AI');
    sidebar.innerHTML = h;
    setSidebarOpen(false);
    var sForm = $('#sbSearchForm', sidebar), sInp = $('#sbSearchInp', sidebar);
    if (sForm && sInp) {
      sForm.onsubmit = function (e) {
        e.preventDefault();
        lastSearchQuery = sInp.value.trim();
        if (location.hash === '#/search') pageSearch();
        else location.hash = '#/search';
      };
    }
  }

  /* ---------- Terminal component ---------- */
  var QUICK_CHIPS = [
    { lbl: '|', ins: ' | ' },
    { lbl: '&&', ins: ' && ' },
    { lbl: '||', ins: ' || ' },
    { lbl: '>', ins: ' > ' },
    { lbl: '>>', ins: ' >> ' },
    { lbl: '2>/dev/null', ins: ' 2>/dev/null' },
    { lbl: '-la', ins: ' -la' },
    { lbl: 'sudo', ins: 'sudo ' },
    { lbl: 'chmod +x', ins: 'chmod +x ' },
    { lbl: '-pthread', ins: ' -pthread ' },
    { lbl: '~/code', ins: '~/code' }
  ];

  function mountTerminal(el, setup, onRun, opts) {
    opts = opts || {};
    var shared = opts.shared || null;
    var sh, hist = [], hi = 0;
    var qbHtml = opts.quickBar ? ('<div class="term-quickbar">' + QUICK_CHIPS.map(function (c) {
      return '<button type="button" class="quick-chip" data-ins="' + esc(c.ins) + '" title="Chèn nhanh">' + esc(c.lbl) + '</button>';
    }).join('') + '</div>') : '';
    el.innerHTML = qbHtml + '<div class="term"><div class="term-head"><i style="background:#ef4444"></i><i style="background:#f59e0b"></i><i style="background:#22c55e"></i><span class="term-title">' + esc(opts.title || 'Terminal mô phỏng Bash') + '</span>' + (opts.onDiagnose ? '<button type="button" data-act="diag" style="margin-right:4px">Soi lỗi</button>' : '') + '<button type="button" data-act="reset">Làm lại</button></div><div class="term-body"></div></div>';
    var body = $('.term-body', el);
    var line, input, promptEl;
    var WELCOME = 'Gõ <b>help</b> để xem danh sách lệnh (hỗ trợ <code>if/for/case/hàm</code>, <code>|</code>, <code>&amp;&amp;</code>, <code>find</code>, <code>tar</code>, <code>gcc</code>, <code>systemctl</code>…). Bấm <b>Tab</b> tự điền, <b>↑/↓</b> xem lịch sử.';

    function curShell() { return shared ? shared.sh : sh; }
    function curHist() { return shared ? shared.hist : hist; }

    function print(t, cls, html) {
      var d = document.createElement('div'); d.className = (cls || 'ln') + ' ln';
      if (html) d.innerHTML = t; else d.textContent = t;
      body.insertBefore(d, line || null);
    }
    function newLine() {
      line = document.createElement('div'); line.className = 'term-line';
      promptEl = document.createElement('span'); promptEl.className = 'pr'; promptEl.textContent = curShell().prompt();
      input = document.createElement('input'); input.type = 'text'; input.spellcheck = false; input.autocomplete = 'off';
      input.setAttribute('autocapitalize', 'off'); input.setAttribute('aria-label', 'Nhập lệnh');
      line.appendChild(promptEl); line.appendChild(input); body.appendChild(line);
      input.addEventListener('keydown', onKey); body.scrollTop = body.scrollHeight;
    }
    function renderResetView() {
      hi = 0; body.innerHTML = ''; line = null;
      print(WELCOME, 'ln', true);
      newLine();
    }
    function renderExecResult(pr, label, cmd, r) {
      if (line) { line.remove(); line = null; }
      print(pr + label, 'pr');
      hi = curHist().length;
      if (r.clear) body.innerHTML = '';
      if (r.out) { print(r.out.replace(/\n$/, '')); }
      if (r.err) {
        print(r.err.replace(/\n$/, ''), 'err');
        if (opts.onDiagnose && cmd.trim()) {
          var diagInfo = Shell.diagnose(cmd, r);
          var bar = document.createElement('div');
          bar.className = 'err-assist-bar';
          bar.innerHTML = '<span><b>Lỗi:</b> ' + esc(diagInfo.title) + '</span><button type="button">Soi lỗi chi tiết</button>';
          $('button', bar).onclick = function () { opts.onDiagnose(cmd, r); };
          body.insertBefore(bar, line || null);
        }
      }
      newLine();
    }
    var peer = { renderResetView: renderResetView, renderExecResult: renderExecResult };
    if (shared) shared.peers.push(peer);

    function reset() {
      var s = setup();
      var newSh = new Shell(s.tree, { cwd: s.cwd, services: s.services });
      if (shared) {
        shared.sh = newSh;
        shared.hist = [];
        shared.peers.forEach(function (p) { p.renderResetView(); });
      } else {
        sh = newSh; hist = [];
        renderResetView();
      }
      if (onRun) onRun(curShell(), curHist(), true);
    }
    function execCmd(cmd, displayLabel) {
      var csh = curShell(), chist = curHist();
      var pr = promptEl ? promptEl.textContent : csh.prompt();
      var lbl = displayLabel || cmd;
      if (cmd.trim()) { chist.push(cmd.trim()); }
      var r = csh.run(cmd);
      lastTermCmd = cmd.trim();
      lastTermRes = r;
      if (shared) {
        shared.peers.forEach(function (p) { p.renderExecResult(pr, lbl, cmd, r); });
      } else {
        renderExecResult(pr, lbl, cmd, r);
      }
      if (onRun) onRun(csh, chist, false, cmd, r);
      return r;
    }
    function insertSnippet(str) {
      if (!input) return;
      var start = input.selectionStart != null ? input.selectionStart : input.value.length;
      var end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
      var v = input.value;
      input.value = v.slice(0, start) + str + v.slice(end);
      var pos = start + str.length;
      input.focus();
      try { input.setSelectionRange(pos, pos); } catch (e) {}
    }
    function lcp(arr) { var p = arr[0]; arr.forEach(function (s) { while (s.indexOf(p) !== 0) p = p.slice(0, -1); }); return p; }
    function onKey(e) {
      var csh = curShell(), chist = curHist();
      if (e.key === 'Enter') {
        var cmd = input.value;
        execCmd(cmd);
        input.focus();
      } else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) { hi--; input.value = chist[hi]; } }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < chist.length - 1) { hi++; input.value = chist[hi]; } else { hi = chist.length; input.value = ''; } }
      else if (e.key === 'Tab') {
        e.preventDefault();
        var c = csh.complete(input.value);
        if (c.cands.length === 1) input.value = c.prefix + c.cands[0] + (/\/$/.test(c.cands[0]) ? '' : ' ');
        else if (c.cands.length > 1) {
          var common = lcp(c.cands);
          if (common.length > c.pre.length) input.value = c.prefix + common;
          else print(promptEl.textContent + input.value + '\n' + c.cands.join('  '));
        }
      } else if (e.key === 'c' && e.ctrlKey) {
        e.preventDefault();
        var cmdC = input.value, prC = promptEl.textContent;
        line.remove(); line = null;
        print(prC + cmdC + '^C', 'pr');
        newLine(); input.focus();
      } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); body.innerHTML = ''; var v = input.value; line.remove(); newLine(); input.value = v; input.focus(); }
    }
    body.addEventListener('click', function () { if (input && !getSelection().toString()) input.focus(); });
    $$('.quick-chip', el).forEach(function (btn) {
      btn.onclick = function () { insertSnippet(btn.getAttribute('data-ins')); };
    });
    if ($('[data-act=diag]', el) && opts.onDiagnose) {
      $('[data-act=diag]', el).onclick = function () { opts.onDiagnose(lastTermCmd, lastTermRes); };
    }
    $('[data-act=reset]', el).onclick = reset;
    if (shared && shared.sh) {
      renderResetView();
    } else {
      reset();
    }
    return {
      reset: reset,
      shell: function () { return curShell(); },
      history: function () { return curHist(); },
      focus: function () { if (input) input.focus(); },
      insert: insertSnippet,
      exec: execCmd,
      lastRun: function () { return { cmd: lastTermCmd, res: lastTermRes }; }
    };
  }

  /* ---------- Nút sao chép & xuống dòng cho <pre>, bật xem video ngắn tại trang ---------- */
  function enhance(root) {
    $$('pre', root).forEach(function (pre) {
      if ($('.pre-actions', pre)) return;
      var bar = document.createElement('div'); bar.className = 'pre-actions';
      var wb = document.createElement('button'); wb.className = 'wrap-btn'; wb.type = 'button'; wb.textContent = 'Xuống dòng';
      wb.onclick = function () {
        var wrapped = pre.classList.toggle('wrapped');
        wb.classList.toggle('on', wrapped);
        wb.textContent = wrapped ? '1 dòng' : 'Xuống dòng';
      };
      var b = document.createElement('button'); b.className = 'copy-btn'; b.type = 'button'; b.textContent = 'Sao chép';
      b.onclick = function () {
        var code = $('code', pre); var text = (code || pre).innerText.trimEnd();
        copyText(text).then(function () { b.textContent = 'Đã chép'; setTimeout(function () { b.textContent = 'Sao chép'; }, 1200); }, function () { b.textContent = 'Lỗi chép'; setTimeout(function () { b.textContent = 'Sao chép'; }, 1200); });
      };
      bar.appendChild(wb);
      bar.appendChild(b);
      pre.appendChild(bar);
    });
    $$('.vid-embed-btn', root).forEach(function (btn) {
      if (btn._bound) return;
      btn._bound = true;
      btn.onclick = function () {
        var vidId = btn.getAttribute('data-vid');
        var box = btn.parentElement.querySelector('.vid-iframe-box');
        if (!box) return;
        if (box.hidden) {
          box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vidId) + '?rel=0" title="Video hướng dẫn học Linux" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
          box.hidden = false;
          btn.textContent = 'Đóng trình phát';
        } else {
          box.innerHTML = '';
          box.hidden = true;
          btn.textContent = 'Xem nhanh tại trang';
        }
      };
    });
  }

  /* ---------- Hộp Sao lưu / Khôi phục tiến độ ---------- */
  function progressBackupBox() {
    return '<details class="card" style="margin-top:18px"><summary>Sao lưu / Khôi phục tiến độ học tập (đổi máy hoặc trình duyệt)</summary>' +
      '<p style="margin:8px 0">Tiến độ được lưu cục bộ trên trình duyệt này. Sao chép chuỗi JSON dưới đây để cất giữ hoặc dán vào máy khác để khôi phục:</p>' +
      '<textarea id="progBox" class="search" rows="2" style="font-family:var(--font-mono);font-size:.8rem">' + esc(JSON.stringify(progress)) + '</textarea>' +
      '<div class="row"><button type="button" class="btn small" id="progCopyBtn">Sao chép mã tiến độ</button>' +
      '<button type="button" class="btn small alt" id="progLoadBtn">Khôi phục từ ô trên</button>' +
      '<button type="button" class="btn small alt" id="progResetBtn">Xóa tiến độ</button>' +
      '<span id="progMsg" style="font-size:.86rem;color:var(--ok)"></span></div></details>';
  }
  function bindProgressBackup() {
    var box = $('#progBox'), msg = $('#progMsg');
    if (!box) return;
    $('#progCopyBtn').onclick = function () {
      box.value = JSON.stringify(progress);
      box.select();
      copyText(box.value).then(function () {
        msg.style.color = 'var(--ok)'; msg.textContent = '✓ Đã sao chép mã tiến độ.';
      }, function () {
        box.focus(); box.select();
        msg.style.color = 'var(--ok)'; msg.textContent = '✓ Đã bôi đen mã ở ô trên – bấm Ctrl+C để sao chép.';
      });
    };
    $('#progLoadBtn').onclick = function () {
      try {
        var obj = JSON.parse(box.value.trim());
        if (!isPlainObj(obj)) throw new Error('Mã không hợp lệ');
        progress = obj; normProgress(); save();
        msg.style.color = 'var(--ok)';
        msg.textContent = '✓ Đã khôi phục tiến độ.';
        setTimeout(function () { route(); }, 400);
      } catch (e) {
        msg.style.color = 'var(--bad)';
        msg.textContent = 'Mã tiến độ không đúng định dạng JSON.';
      }
    };
    $('#progResetBtn').onclick = function () {
      if (!confirm('Bạn có chắc muốn xóa toàn bộ tiến độ học tập trên trình duyệt này?')) return;
      progress = {}; normProgress(); save(); route();
    };
  }

  /* ---------- Trang: Chủ ---------- */
  function pageHome() {
    var nextLesson = LESSONS.filter(function (l) { return !progress.lessons[l.id]; })[0];
    var nextChallenge = CHALLENGES.filter(function (c) { return !progress.practice[c.id]; })[0];
    var ctaHref = nextLesson ? '#/lesson/' + nextLesson.id : (nextChallenge ? '#/practice/' + nextChallenge.id : '#/final');
    var ctaText = nextLesson
      ? (LESSONS.indexOf(nextLesson) === 0 && !Object.keys(progress.lessons).length ? 'Bắt đầu Bài 1 →' : 'Tiếp tục: Bài ' + (LESSONS.indexOf(nextLesson) + 1) + ' →')
      : (nextChallenge ? 'Làm thử thách tiếp →' : 'Xem Checklist tốt nghiệp →');
    var doneL = LESSONS.filter(function (l) { return progress.lessons[l.id]; }).length;
    var doneC = CHALLENGES.filter(function (c) { return progress.practice[c.id]; }).length;
    var doneR = READING.filter(function (r) { return progress.reading[r.id]; }).length;

    var h = '<section class="hero"><h1>Hệ điều hành Linux – Từ con số 0 đến thực hành chuẩn</h1>' +
      '<p>Lý thuyết đúng, đủ, dễ hiểu theo khung giáo trình đại học (IUH &amp; Giáo trình CentOS Thầy Duy); thực hành kép ngay trên Terminal Bash web chạy được Script thật lẫn trên máy Linux thật (CentOS / Rocky / Ubuntu / WSL2), kèm video ngắn chọn lọc.</p>' +
      '<div class="term-demo">hocvien@linux-lab:~$ ls -la &amp;&amp; cat Documents/baocao.txt\nhocvien@linux-lab:~$ for f in *.txt; do [ -f "$f" ] &amp;&amp; echo "Tep: $f"; done\nhocvien@linux-lab:~$ <span style="opacity:.6">_</span></div>' +
      '<div class="row" style="margin-top:16px"><a class="btn" href="' + ctaHref + '">' + esc(ctaText) + '</a><a class="btn alt" style="background:transparent;color:#e2e8f0;border-color:#475569" href="#/practice">Phòng luyện tập</a><a class="btn alt" style="background:transparent;color:#e2e8f0;border-color:#475569" href="#/search">Tìm kiếm nhanh (/)</a></div></section>';

    h += '<div class="row" style="justify-content:space-between;margin-top:16px"><b>Tiến độ tổng: ' + totalPct() + '%</b><span style="color:var(--muted);font-size:.86rem">Bài học: <b>' + doneL + '/' + LESSONS.length + '</b> · Thử thách: <b>' + doneC + '/' + CHALLENGES.length + '</b> · Đọc Script: <b>' + doneR + '/' + READING.length + '</b></span></div><div class="pbar" style="margin:6px 0 14px"><i style="width:' + totalPct() + '%"></i></div>';

    var totalQuizCount = LESSONS.reduce(function (s, l) { return s + (l.quiz ? l.quiz.length : 0); }, 0);
    h += '<details class="sec-fold"><summary>Quy trình 4 bước học hiệu quả cho người chưa biết gì về Linux</summary><div class="sec-content">' +
      '<b>Bước 1 – Học theo thứ tự ' + LESSONS.length + ' bài cốt lõi (Bài 1 → Bài 9):</b> Mỗi bài chia gọn 3 tab: <b>1. Lý thuyết &amp; Ví dụ</b> → <b>2. Thực hành (Web + Máy thật)</b> → <b>3. Trắc nghiệm</b>.<br>' +
      '<b>Bước 2 – Tự gõ lệnh và chạy Script:</b> Vừa đọc lý thuyết ở cột giữa vừa gõ thử ở cột Terminal bên phải, hoặc chép khối Lab máy thật sang CentOS/Ubuntu/WSL2 của bạn.<br>' +
      '<b>Bước 3 – Rèn tư duy thực chiến:</b> Làm <a href="#/practice">' + CHALLENGES.length + ' Thử thách tự chấm</a>, đọc <a href="#/reading">' + READING.length + ' Bài đọc hiểu Script</a> và nắm <a href="#/problems">Cẩm nang ' + PLAYBOOK.length + ' sự cố</a>.<br>' +
      '<b>Bước 4 – Tra cứu nhanh mọi lúc:</b> Dùng <a href="#/cheatsheet">Bảng tra ' + CHEATSHEET.length + ' lệnh</a>, phím tắt <kbd>/</kbd> để tìm toàn trang, hoặc xem <a href="#/videos">Video ngắn hướng dẫn</a> ngay trong mỗi bài.' +
      '</div></details>';

    h += '<h3>Lộ trình ' + LESSONS.length + ' bài học (Trọn Đề cương Bài 1–6 &amp; Vận hành Chương 7)</h3><div class="grid">';
    LESSONS.forEach(function (l, i) {
      h += '<a class="card" href="#/lesson/' + l.id + '"><h4>' + (i + 1) + '. ' + esc(l.title) + '</h4><p>' + esc(l.summary) + '</p><p style="margin-top:8px"><span class="badge">' + esc(l.level) + '</span> ' + l.minutes + ' phút · ' + esc(l.src) + ' ' + (progress.lessons[l.id] ? '<span class="done">✓ Xong</span>' : '') + '</p></a>';
    });
    h += '</div><h3>Điểm mạnh của khóa học này</h3><div class="grid">' +
      '<div class="card"><h4>Lý thuyết bài bản &amp; dễ hiểu</h4><p>Bám sát giáo trình chuẩn đại học từ Zero đến Bash Script (5.1–5.5), lập trình C/Pthread và vận hành hệ thống.</p></div>' +
      '<div class="card"><h4>Terminal Bash chạy Script thật</h4><p>Hỗ trợ if/elif/for/while/case, mảng, hàm local, trap EXIT, hard link inode, gcc -pthread, systemctl ngay trên web.</p></div>' +
      '<div class="card"><h4>Thực hành kép: Web &amp; Máy thật</h4><p>Mỗi bài đều có cả bài tập chấm tự động trên web lẫn bài lab thực hành trên máy CentOS, Rocky, Ubuntu hoặc WSL2.</p></div>' +
      '<div class="card"><h4>Trắc nghiệm &amp; Soi lỗi lệnh</h4><p>' + totalQuizCount + ' câu trắc nghiệm kèm giải thích, ' + CHALLENGES.length + ' thử thách thực tế và bộ soi lỗi tự động khi gõ nhầm lệnh.</p></div>' +
      '<div class="card"><h4>Video ngắn chọn lọc theo từng bài</h4><p>' + VIDEOS.length + ' video ngắn đã kiểm tra, xem trực tiếp ngay trong trang hoặc mở trên YouTube.</p></div>' +
      '<div class="card"><h4>Gia sư AI tùy chọn</h4><p>Gợi ý phương pháp tự tư duy thay vì đưa đáp án ngay; dùng khóa API cá nhân, không bắt buộc để học trọn khóa.</p></div></div>';
    h += progressBackupBox();
    h += '<p style="color:var(--muted);font-size:.86rem;margin-top:16px">Tài liệu đối chiếu: <a href="https://thayduy.github.io/he-dieu-hanh-linux/" target="_blank" rel="noopener">Giáo trình Hệ điều hành Linux (CentOS) – Thầy Duy</a> &amp; Đề cương Hệ điều hành Linux (IUH – 2101478).</p>';
    view.innerHTML = h;
    bindProgressBackup();
  }

  /* ---------- Trang: Tìm kiếm toàn trang ---------- */
  function pageSearch() {
    view.innerHTML = '<h1>Tìm kiếm toàn trang</h1><p>Tìm nhanh trong toàn bộ <b>bài học</b>, <b>bảng tra lệnh</b>, <b>thử thách</b>, <b>bài đọc script</b>, <b>cẩm nang sự cố</b>, <b>video</b> và <b>tài nguyên</b> (hỗ trợ gõ không dấu).</p>' +
      '<input class="search" id="gSearchInp" placeholder="Nhập từ khóa (vd: chmod, quyen, bash, mang, trap, nginx, tar, ssh, pthread…)" value="' + esc(lastSearchQuery) + '" autofocus>' +
      '<div id="gSearchOut" style="margin-top:16px"></div>';
    var inp = $('#gSearchInp'), out = $('#gSearchOut');
    function runSearch() {
      var q = inp.value.trim();
      lastSearchQuery = q;
      var sbInp = $('#sbSearchInp', sidebar);
      if (sbInp && sbInp.value !== lastSearchQuery) sbInp.value = lastSearchQuery;
      if (!q) {
        out.innerHTML = '<div class="chips">' +
          ['chmod', 'Permission denied', 'bash', 'trap', 'nginx', 'tar', 'find', 'grep', 'ssh', 'pthread'].map(function (kw) {
            return '<button type="button" class="chip kw-chip">' + esc(kw) + '</button>';
          }).join('') + '</div><p style="color:var(--muted)">Gõ từ khóa ở trên (có dấu hoặc không dấu đều được) hoặc chọn một từ khóa gợi ý.</p>';
        $$('.kw-chip', out).forEach(function (b) { b.onclick = function () { inp.value = b.textContent; runSearch(); }; });
        return;
      }
      var sec = '';
      var mLessons = LESSONS.filter(function (l) { return hasMatch(l.title + ' ' + l.summary + ' ' + stripHtml(l.body), q); });
      if (mLessons.length) {
        sec += '<h3>Bài học (' + mLessons.length + ')</h3><div class="grid">' + mLessons.map(function (l) {
          return '<a class="card" href="#/lesson/' + l.id + '"><h4>' + esc(l.title) + '</h4><p>' + esc(l.summary) + '</p></a>';
        }).join('') + '</div>';
      }
      var mCheat = CHEAT.filter(function (c) { return hasMatch(c.cmd + ' ' + c.desc + ' ' + c.ex + ' ' + c.g, q); });
      if (mCheat.length) {
        sec += '<h3>Lệnh tra cứu (' + mCheat.length + ')</h3><div class="grid">' + mCheat.map(function (c) {
          return '<div class="card cmd-card"><h4><code>' + esc(c.cmd) + '</code> <span class="badge">' + esc(c.g) + '</span> ' + (c.sim ? '<span class="sim-badge sim">✓ Gõ thử được</span>' : '<span class="sim-badge real">Máy thật</span>') + '</h4><p>' + esc(c.desc) + '</p><pre><code>' + esc(c.ex) + '</code></pre></div>';
        }).join('') + '</div>';
      }
      var mCh = CHALLENGES.filter(function (c) { return hasMatch(c.title + ' ' + c.goal, q); });
      if (mCh.length) {
        sec += '<h3>Thử thách thực hành (' + mCh.length + ')</h3><div class="grid">' + mCh.map(function (c) {
          return '<a class="card" href="#/practice/' + c.id + '"><h4>' + esc(c.title) + '</h4><p>' + esc(c.goal) + '</p></a>';
        }).join('') + '</div>';
      }
      var mRead = READING.filter(function (r) { return hasMatch(r.title + ' ' + r.what + ' ' + r.code, q); });
      if (mRead.length) {
        sec += '<h3>Phòng đọc hiểu Script (' + mRead.length + ')</h3><div class="grid">' + mRead.map(function (r) {
          return '<a class="card" href="#/reading/' + r.id + '"><h4>' + esc(r.title) + '</h4><p>' + esc(r.what) + '</p></a>';
        }).join('') + '</div>';
      }
      var mProb = PLAYBOOK.filter(function (p) { return hasMatch(p.title + ' ' + p.sign + ' ' + p.note + ' ' + p.steps.map(function (s) { return s.join(' '); }).join(' '), q); });
      if (mProb.length) {
        sec += '<h3>Cẩm nang sự cố (' + mProb.length + ')</h3><div class="grid">' + mProb.map(function (p) {
          return '<a class="card" href="#/problems/' + p.id + '"><h4><span class="pb-num">' + esc(p.icon) + '</span>' + esc(p.title) + '</h4><p>' + esc(p.sign) + '</p></a>';
        }).join('') + '</div>';
      }
      var mVid = VIDEOS.filter(function (v) { return hasMatch(v.t + ' ' + v.a + ' ' + v.why + ' ' + v.g, q); });
      if (mVid.length) {
        sec += '<h3>Video ngắn hướng dẫn (' + mVid.length + ')</h3><div class="grid">' + videoCards(mVid) + '</div>';
      }
      var mRes = [];
      RES.forEach(function (g) {
        g.items.forEach(function (item) {
          if (hasMatch(g.g + ' ' + item.t + ' ' + item.d, q)) mRes.push(item);
        });
      });
      if (mRes.length) {
        sec += '<h3>Tài nguyên tham khảo (' + mRes.length + ')</h3><div class="grid">' + mRes.map(function (i) {
          return '<a class="card" href="' + esc(i.u) + '" target="_blank" rel="noopener"><h4>' + esc(i.t) + ' ↗</h4><p>' + esc(i.d) + '</p></a>';
        }).join('') + '</div>';
      }
      out.innerHTML = sec || '<p>Không tìm thấy nội dung khớp với "<b>' + esc(lastSearchQuery) + '</b>". Hãy thử từ khóa ngắn hơn hoặc hỏi Gia sư AI ở góc phải dưới.</p>';
      enhance(out);
    }
    inp.oninput = runSearch;
    runSearch();
    if (focusSearchOnRoute) { focusSearchOnRoute = false; inp.focus(); }
  }

  /* ---------- Trang: Bài học ---------- */
  function makePermSandbox() {
    var t = Shell.defaultTree();
    t.children.home.children.hocvien.children['script.sh'] = Shell.file('#!/bin/bash\necho hi\n');
    t.children.home.children.hocvien.children['bimat.txt'] = Shell.file('bi mat\n');
    t.children.home.children.hocvien.children['ho-so'] = Shell.dir({ 'luong.txt': Shell.file('1000\n') }, 0);
    return { tree: t, cwd: '/home/hocvien' };
  }
  function makeOpsSandbox() {
    var sv = Shell.defaultServices();
    sv.nginx.active = false;
    sv.nginx.logs.push('Nov 02 11:55:00 linux-lab systemd[1]: nginx.service: Service stopped unexpectedly.');
    return { tree: Shell.defaultTree(), cwd: '/home/hocvien', services: sv };
  }
  var sandboxes = {
    't-quyen': makePermSandbox,
    't-phan-quyen': makePermSandbox,
    't-vanhanh': makeOpsSandbox,
    't-van-hanh': makeOpsSandbox
  };
  function defaultSetup() { return { tree: Shell.defaultTree(), cwd: '/home/hocvien' }; }

  function pageLesson(id) {
    var idx = LESSONS.map(function (l) { return l.id; }).indexOf(id), L = LESSONS[idx];
    if (!L) return page404();
    var currentRoute = '#/lesson/' + L.id;
    var h = '<h1>' + (idx + 1) + '. ' + esc(L.title) + '</h1><div class="meta"><span class="badge">' + esc(L.level) + '</span><span>Thời lượng ~' + L.minutes + ' phút</span><span>Đối chiếu: ' + esc(L.src) + '</span></div>';

    // Tab bar phân lớp bài học: Lý thuyết / Thực hành (Web + Máy thật) / Trắc nghiệm
    h += '<div class="lesson-nav-tabs" role="tablist">' +
      '<button type="button" class="lesson-tab-btn active" role="tab" aria-selected="true" data-tab="theory">1. Lý thuyết &amp; Ví dụ</button>' +
      '<button type="button" class="lesson-tab-btn" role="tab" aria-selected="false" data-tab="lab">2. Thực hành (Web &amp; Máy thật)</button>' +
      '<button type="button" class="lesson-tab-btn" role="tab" aria-selected="false" data-tab="quiz">3. Trắc nghiệm (' + L.quiz.length + ' câu) ' + (progress.quiz[L.id] != null ? '<span class="done">(' + progress.quiz[L.id] + '/' + L.quiz.length + ')</span>' : '') + '</button>' +
      '</div>';

    // Panel 1: Lý thuyết (kèm khung Giải thích dễ hiểu)
    var analogyHtml = L.analogy ? '<div class="analogy-box"><b>Hình dung nhanh cho người mới:</b> ' + L.analogy + '</div>' : '';
    h += '<div class="lesson-tab-panel" id="panelTheory">' + analogyHtml + L.body;
    var relCh = CHALLENGES.filter(function (c) { return c.lesson === L.id || c.id === L.practice; });
    var relRd = READING.filter(function (r) { return r.lesson === L.id; });
    if (relCh.length || relRd.length) {
      h += '<div class="success" style="background:var(--tip-bg);border-color:var(--tip-line);margin-top:18px"><b>Bước tiếp theo gợi ý cho bài này:</b><ul style="margin:6px 0 0 18px">';
      relCh.forEach(function (ch) {
        h += '<li>Thử thách tự chấm: <a href="#/practice/' + ch.id + '"><b>' + esc(ch.title) + '</b></a>' + (progress.practice[ch.id] ? ' <span class="done">✓ Đã xong</span>' : '') + '</li>';
      });
      relRd.forEach(function (rd) {
        h += '<li>Bài đọc hiểu Script: <a href="#/reading/' + rd.id + '"><b>' + esc(rd.title) + '</b></a>' + (progress.reading[rd.id] ? ' <span class="done">✓ Đã xong</span>' : '') + '</li>';
      });
      h += '</ul></div>';
    }
    h += '<div class="row" style="margin-top:20px"><button type="button" class="btn" id="goLabBtn">Sang phần Thực hành →</button><button type="button" class="btn alt" id="goQuizBtn">Làm trắc nghiệm (' + L.quiz.length + ' câu) →</button></div></div>';

    // Panel 2: Thực hành trên Web Terminal + Soạn Script nhiều dòng + 3 Bài tập phân mức + Lab Máy thật
    var labData = L.lab || { intro: 'Gõ thử các lệnh vừa học vào Terminal để quan sát kết quả thực tế:', steps: [] };
    var presets = L.scriptPresets || [
      { name: 'thuc_hanh.sh', label: 'Khung Script chuẩn', code: '#!/bin/bash\n# Gõ nhiều dòng lệnh hoặc Bash script tại đây rồi bấm Chạy\necho "User: $(whoami) | Thu muc: $(pwd)"\nls -la\n' }
    ];
    var runnerOpen = (L.id === 'shell-script') ? ' open' : '';
    var scriptRunnerHtml = '<details class="script-runner" id="scriptRunnerBox"' + runnerOpen + '>' +
      '<summary>Soạn &amp; chạy khối lệnh / Bash Script nhiều dòng ngay trên web (chạy được if, for, case, mảng, hàm, trap)</summary>' +
      '<div class="script-runner-body">' +
      '<div class="preset-bar">' + presets.map(function (p, pi) {
        return '<button type="button" class="chip script-preset-btn" data-pidx="' + pi + '">' + esc(p.label) + '</button>';
      }).join('') + '</div>' +
      '<div class="script-meta-row"><label for="scriptNameInp" style="font-size:.83rem;font-weight:600">Tên tệp:</label>' +
      '<input id="scriptNameInp" type="text" value="' + esc(presets[0].name) + '">' +
      '<label for="scriptArgsInp" style="font-size:.83rem;font-weight:600">Tham số ($1 $2…):</label>' +
      '<input id="scriptArgsInp" type="text" placeholder="vd: status hoặc Minh">' +
      '</div>' +
      '<textarea id="scriptCodeArea" class="script-textarea" spellcheck="false">' + esc(presets[0].code) + '</textarea>' +
      '<div class="row" style="margin-top:8px">' +
      '<button type="button" class="btn small" id="runScriptBtn">Lưu &amp; chạy vào Terminal</button>' +
      '<button type="button" class="btn small alt" id="checkScriptBtn">Kiểm tra cú pháp (bash -n)</button>' +
      '<button type="button" class="btn small alt" id="copyRealScriptBtn">Sao chép chạy trên máy thật</button>' +
      '</div>' +
      '<div class="script-status" id="scriptStatus"></div>' +
      '<pre class="script-out-box" id="scriptOutBox" hidden></pre>' +
      '</div></details>';

    var drills = L.drills || [];
    var drillSectionHtml = '';
    if (drills.length) {
      var cEasy = drills.filter(function (d) { return d.diff === 'easy'; }).length;
      var cExam = drills.filter(function (d) { return d.diff === 'exam'; }).length;
      var cHard = drills.filter(function (d) { return d.diff === 'hard'; }).length;
      drillSectionHtml = '<div class="drill-section">' +
        '<h3>Bài tập thực hành tự luyện trên web (' + drills.length + ' mức độ)</h3>' +
        '<p style="color:var(--muted);font-size:.89rem;margin-top:0">Bấm <b>Xem gợi ý</b> để xem các hướng tư duy (chưa lộ đáp án), chỉ mở <b>Xem đáp án chuẩn</b> sau khi bạn đã tự gõ thử.</p>' +
        '<div class="drill-filter-bar" role="group" aria-label="Lọc độ khó bài tập">' +
        '<button type="button" class="drill-filter-btn active" data-diff="all">Tất cả (' + drills.length + ')</button>' +
        (cEasy ? '<button type="button" class="drill-filter-btn" data-diff="easy">Cơ bản (' + cEasy + ')</button>' : '') +
        (cExam ? '<button type="button" class="drill-filter-btn" data-diff="exam">Chuẩn kiểm tra (' + cExam + ')</button>' : '') +
        (cHard ? '<button type="button" class="drill-filter-btn" data-diff="hard">Vận dụng (' + cHard + ')</button>' : '') +
        '</div>' +
        '<div id="drillList">' + drills.map(function (d) {
          var badge = d.diff === 'hard'
            ? '<span class="diff-badge diff-hard">Vận dụng</span>'
            : (d.diff === 'exam' ? '<span class="diff-badge diff-exam">Chuẩn kiểm tra</span>' : '<span class="diff-badge diff-easy">Cơ bản</span>');
          var hintsHtml = '<div class="hint-panel" hidden><b>Gợi ý hướng tư duy (chưa lộ đáp án):</b><div class="hint-paths-list">' +
            (d.hints || []).map(function (hn) {
              return '<div class="hint-path-item"><div class="hint-path-title">' + esc(hn.title) + '</div><div class="hint-path-body">' + hn.body + '</div></div>';
            }).join('') + '</div></div>';
          var solHtml = '<div class="sol-wrap" hidden>' +
            '<div style="font-size:.82rem;font-weight:700;color:var(--muted);margin-bottom:4px">Đáp án tham khảo (chỉ xem sau khi tự làm):</div>' +
            '<pre><code>' + esc(d.answer) + '</code></pre>' +
            '<div class="sol-out-box"><b>Kết quả kỳ vọng trên màn hình:</b><pre><code>' + esc(d.expectedOut || '') + '</code></pre></div>' +
            ((d.explain && d.explain.length) ? '<div class="sol-explain-box"><b>Giải thích từng cờ lệnh &amp; ký tự:</b><ul>' + d.explain.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul></div>' : '') +
            '</div>';
          return '<div class="drill-card" data-drill-id="' + esc(d.id) + '" data-diff="' + esc(d.diff) + '">' +
            '<div class="drill-top"><div>' + badge + '<h4 style="display:inline;margin:0">' + esc(d.title) + '</h4> <span class="done drill-ok" hidden>✓ Đã đạt</span></div>' +
            '<div class="row" style="margin:0">' +
            '<button type="button" class="btn small alt btn-drill-hint">Xem gợi ý</button>' +
            '<button type="button" class="btn small alt btn-drill-sol">Xem đáp án chuẩn</button>' +
            '<button type="button" class="btn small btn-drill-go">Thực hành ngay →</button>' +
            '</div></div>' +
            '<p style="margin:8px 0 0;font-size:.9rem">' + esc(d.desc) + '</p>' +
            hintsHtml + solHtml +
            '</div>';
        }).join('') + '</div></div>';
    }

    var realLabs = L.realLabs || [];
    var realLabHtml = '';
    if (realLabs.length) {
      realLabHtml = '<div class="real-lab-section">' +
        '<h3>Bài tập tự thực hành trên máy Linux thật (CentOS / Rocky / Ubuntu / WSL2)</h3>' +
        '<p style="color:var(--muted);font-size:.89rem;margin-top:0">Bạn có thể tự gõ hoặc bấm <b>Sao chép</b> từng khối lệnh bên dưới dán thẳng vào máy ảo VMware / WSL2 của mình để rèn phản xạ trên hệ điều hành thật.</p>' +
        realLabs.map(function (rl, ri) {
          return '<details class="real-lab-card"' + (ri === 0 ? ' open' : '') + '>' +
            '<summary>' + esc(rl.title) + '</summary>' +
            '<div class="real-lab-body">' +
            '<p style="margin:0 0 8px"><b>Mục tiêu:</b> ' + esc(rl.goal) + '</p>' +
            '<pre><code>' + esc(rl.cmds) + '</code></pre>' +
            '<div class="real-lab-verify"><b>Cách tự kiểm chứng kết quả:</b> ' + esc(rl.verify) + '</div>' +
            '</div></details>';
        }).join('') + '</div>';
    }

    h += '<div class="lesson-tab-panel" id="panelLab" hidden>' +
      '<div class="split-lab">' +
      '<div class="lab-guide"><h4>Hướng dẫn gõ thử – Bài ' + (idx + 1) + '</h4><p style="margin:4px 0 8px">' + esc(labData.intro) + '</p><ul class="lab-steps" id="labSteps"></ul><div id="labDoneMsg"></div></div>' +
      '<div><div class="mini-term" data-id="' + (sandboxes['t-' + L.id] ? 't-' + L.id : 't-default') + '"></div></div>' +
      '</div>' +
      scriptRunnerHtml +
      drillSectionHtml +
      realLabHtml +
      '<div class="row" style="margin-top:16px"><button type="button" class="btn alt" id="backTheoryBtn">← Xem lại lý thuyết</button><button type="button" class="btn" id="labToQuizBtn">Sang làm trắc nghiệm (' + L.quiz.length + ' câu) →</button></div>' +
      '</div>';

    // Panel 3: Trắc nghiệm
    h += '<div class="lesson-tab-panel" id="panelQuiz" hidden><section class="quiz" style="margin-top:0"><h3 style="border:0;margin-top:8px">Kiểm tra kiến thức (' + L.quiz.length + ' câu)</h3>';
    L.quiz.forEach(function (q, qi) {
      h += '<div class="qitem" data-q="' + qi + '"><b>' + (qi + 1) + '. ' + esc(q.q) + '</b>';
      q.o.forEach(function (o, oi) { h += '<label><input type="radio" name="q' + qi + '" value="' + oi + '"> ' + esc(o) + '</label>'; });
      h += '<div class="why" hidden></div></div>';
    });
    h += '<div class="row"><button class="btn" id="gradeBtn" type="button">Chấm điểm</button><button class="btn alt" id="resetQuizBtn" type="button">Làm lại</button><span id="score">' + (progress.quiz[L.id] != null ? 'Điểm gần nhất: ' + progress.quiz[L.id] + '/' + L.quiz.length : '') + '</span></div></section></div>';

    var vids = VIDEOS.filter(function (v) { return v.lessons.indexOf(L.id) >= 0; });
    if (vids.length) {
      h += '<details class="sec-fold" style="margin-top:20px"><summary>Video ngắn hướng dẫn học cho bài này (' + vids.length + ' video)</summary><div class="sec-content"><div class="grid">' + videoCards(vids) + '</div></div></details>';
    }

    h += '<div class="row" style="margin-top:20px"><button class="btn ' + (progress.lessons[L.id] ? 'alt' : '') + '" id="doneBtn" type="button">' + (progress.lessons[L.id] ? '✓ Đã hoàn thành (bấm để bỏ)' : 'Đánh dấu đã học xong') + '</button><button class="btn alt" id="askBtn" type="button">Hỏi gia sư AI về bài này</button></div>';
    h += '<div class="pager">' + (idx > 0 ? '<a class="btn alt" href="#/lesson/' + LESSONS[idx - 1].id + '">← ' + esc(LESSONS[idx - 1].title.split(' (')[0]) + '</a>' : '<span></span>') + (idx < LESSONS.length - 1 ? '<a class="btn" href="#/lesson/' + LESSONS[idx + 1].id + '">' + esc(LESSONS[idx + 1].title.split(' (')[0]) + ' →</a>' : '<a class="btn" href="#/practice">Sang phòng luyện tập →</a>') + '</div>';
    view.innerHTML = h;

    // Terminal + cập nhật tiến độ
    var selectedDrill = null;
    function updateLabSteps(sh, hist) {
      var ul = $('#labSteps'), msgEl = $('#labDoneMsg');
      if (ul) {
        if (!labData.steps.length) { ul.innerHTML = ''; }
        else {
          var allOk = true;
          ul.innerHTML = labData.steps.map(function (st) {
            var ok = false; try { ok = !!st.check(sh, hist); } catch (e) { }
            if (!ok) allOk = false;
            return '<li class="' + (ok ? 'ok' : '') + '"><span class="st">' + (ok ? '✓' : '') + '</span><div><code class="lab-cmd">' + esc(st.cmd) + '</code><span class="lab-desc">' + esc(st.label) + '</span></div></li>';
          }).join('');
          if (msgEl) {
            msgEl.innerHTML = (allOk && hist.length)
              ? '<div class="success" style="margin-top:10px"><b>Hoàn thành bước gõ thử.</b> Bạn có thể làm tiếp các bài tập phân mức bên dưới hoặc chuyển sang tab <b>3. Trắc nghiệm</b>.</div>'
              : '';
          }
        }
      }
      drills.forEach(function (d) {
        var card = $('.drill-card[data-drill-id="' + d.id + '"]');
        if (!card) return;
        var ok = false;
        try { ok = !!d.check(sh, hist); } catch (e) { }
        card.classList.toggle('done', ok);
        var okBadge = $('.drill-ok', card);
        if (okBadge) okBadge.hidden = !ok;
        if (selectedDrill && selectedDrill.id === d.id && $('#dockDrillStatus')) {
          $('#dockDrillStatus').innerHTML = ok
            ? '<span class="done">✓ Đã đạt bài tập này.</span>'
            : '<span style="color:var(--muted)">Đang thực hành trong Terminal bên dưới…</span>';
        }
      });
    }

    function openDiagnoseInDock(cmd, res) {
      var info = Shell.diagnose(cmd, res);
      var paneDiag = $('#dockDiagPane');
      if (paneDiag) {
        paneDiag.innerHTML = '<div class="diag-card ' + (info.ok ? 'is-ok' : 'is-err') + '">' +
          '<b>' + esc(info.title) + '</b>' +
          (cmd ? '<div style="margin-top:6px;font-size:.81rem;color:var(--muted)">Lệnh vừa gõ: <code>' + esc(cmd) + '</code></div>' : '') +
          '<p style="margin:6px 0">' + esc(info.why) + '</p>' +
          (info.fix ? '<div style="font-size:.81rem;font-weight:700">Gợi ý sửa đúng:</div><div class="diag-fix">' + esc(info.fix) + '</div>' : '') +
          '<p style="margin:6px 0 0;color:var(--muted);font-size:.81rem">' + esc(info.tip) + '</p>' +
          '<div class="row" style="margin:10px 0 0"><button type="button" class="btn small" id="backToTermBtn">Quay lại Terminal</button></div>' +
          '</div>';
        if ($('#backToTermBtn')) {
          $('#backToTermBtn').onclick = function () {
            switchDockTab('term');
            if (activeDockTerm && window.innerWidth >= 1120) activeDockTerm.focus();
            else if (activeLabTerm) activeLabTerm.focus();
          };
        }
      }
      if (window.innerWidth >= 1120 && !focusOn) switchDockTab('diag');
      else {
        var fb = $('#labDiagInline');
        if (!fb && $('#panelLab .mini-term')) {
          fb = document.createElement('div'); fb.id = 'labDiagInline'; fb.style.marginTop = '8px';
          $('#panelLab .mini-term').parentElement.appendChild(fb);
        }
        if (fb && paneDiag) { fb.innerHTML = paneDiag.innerHTML; if ($('#backToTermBtn', fb)) $('#backToTermBtn', fb).onclick = function () { fb.innerHTML = ''; if (activeLabTerm) activeLabTerm.focus(); }; }
      }
    }

    function switchDockTab(tab) {
      if (!dockEl) return;
      $$('.dock-tab-btn', dockEl).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-dock-tab') === tab); });
      if ($('#dockTermPane')) $('#dockTermPane').hidden = (tab !== 'term');
      if ($('#dockDiagPane')) $('#dockDiagPane').hidden = (tab !== 'diag');
    }

    var sharedTermState = { sh: null, hist: [], peers: [] };
    var termInsts = $$('.mini-term').map(function (el) {
      return mountTerminal(el, sandboxes['t-' + L.id] || defaultSetup, function (sh, hist) {
        updateLabSteps(sh, hist);
      }, { quickBar: true, shared: sharedTermState, onDiagnose: openDiagnoseInDock });
    });
    activeLabTerm = termInsts[0] || null;

    // Cột 3 bên phải (#rightDock) — dùng chung 1 phiên Shell với Tab 2 nên bật/tắt Đọc rộng KHÔNG mất dữ liệu
    if (dockEl) {
      dockEl.innerHTML = '<div class="dock-tabs" role="tablist">' +
        '<button type="button" class="dock-tab-btn active" data-dock-tab="term">Terminal thực hành</button>' +
        '<button type="button" class="dock-tab-btn" data-dock-tab="diag">Soi lỗi lệnh</button>' +
        '</div>' +
        '<div class="dock-pane" id="dockTermPane">' +
        '<div class="active-drill-banner" id="dockDrillBanner" hidden>' +
        '<div class="ad-head"><b id="dockDrillTitle"></b><button type="button" class="tool-btn" id="dockDrillClear" style="padding:2px 7px;font-size:.73rem">Đóng</button></div>' +
        '<div id="dockDrillDesc" style="margin-bottom:4px"></div>' +
        '<div id="dockDrillStatus"></div>' +
        '</div>' +
        '<div class="dock-term"></div>' +
        '<div style="margin-top:8px;font-size:.81rem;color:var(--muted)">Đang mở <b>Bài ' + (idx + 1) + '</b>: vừa đọc lý thuyết ở giữa vừa gõ thử ngay bên phải. Bấm <b>Đọc rộng</b> trên thanh công cụ nếu muốn ẩn cột này.</div>' +
        '</div>' +
        '<div class="dock-pane" id="dockDiagPane" hidden><div class="diag-card"><b>Trợ lý Soi lỗi lệnh Linux</b><p style="margin:6px 0 0;color:var(--muted)">Khi gõ lệnh bị lỗi (vd <code>Permission denied</code>, quên <code>-pthread</code>, đặt dấu cách quanh <code>=</code>, thiếu khoảng trắng trong <code>[ ]</code>…), hệ thống sẽ phân tích nguyên nhân và gợi ý sửa tại đây.</p></div></div>';

      $$('.dock-tab-btn', dockEl).forEach(function (b) {
        b.onclick = function () { switchDockTab(b.getAttribute('data-dock-tab')); };
      });
      if ($('#dockDrillClear')) {
        $('#dockDrillClear').onclick = function () {
          selectedDrill = null;
          $('#dockDrillBanner').hidden = true;
          $$('.drill-card').forEach(function (c) { c.classList.remove('selected'); });
        };
      }
      var dTermEl = $('.dock-term', dockEl);
      if (dTermEl) {
        activeDockTerm = mountTerminal(dTermEl, sandboxes['t-' + L.id] || defaultSetup, function (sh, hist) {
          updateLabSteps(sh, hist);
        }, { quickBar: true, shared: sharedTermState, title: 'Terminal – Bài ' + (idx + 1), onDiagnose: openDiagnoseInDock });
      }
    }

    // Kết nối trình soạn & chạy Script nhiều dòng (Tab 2)
    function getTargetTerminal() {
      if (window.innerWidth >= 1120 && !focusOn && dockEl && !dockEl.hidden && activeDockTerm) return activeDockTerm;
      return activeLabTerm;
    }
    $$('.script-preset-btn').forEach(function (btn) {
      btn.onclick = function () {
        var p = presets[parseInt(btn.getAttribute('data-pidx'), 10)];
        if (!p) return;
        if ($('#scriptNameInp')) $('#scriptNameInp').value = p.name;
        if ($('#scriptCodeArea')) $('#scriptCodeArea').value = p.code;
        if ($('#scriptStatus')) $('#scriptStatus').textContent = 'Đã nạp mẫu: ' + p.name;
      };
    });
    function writeScriptToTerm(term, fname, content) {
      var sh = term.shell();
      var wErr = sh.writeFile(fname, content.replace(/\r\n?/g, '\n') + (/\n$/.test(content) ? '' : '\n'), false);
      if (wErr) return wErr;
      sh.run('chmod +x ' + fname, { noHistory: true });
      return '';
    }
    if ($('#runScriptBtn')) {
      $('#runScriptBtn').onclick = function () {
        var term = getTargetTerminal();
        if (!term) return;
        var fname = (($('#scriptNameInp') && $('#scriptNameInp').value) || 'demo.sh').trim().replace(/[^A-Za-z0-9._-]/g, '_') || 'demo.sh';
        var args = (($('#scriptArgsInp') && $('#scriptArgsInp').value) || '').trim();
        var code = ($('#scriptCodeArea') && $('#scriptCodeArea').value) || '';
        var wErr = writeScriptToTerm(term, fname, code);
        if (wErr) { if ($('#scriptStatus')) $('#scriptStatus').textContent = wErr; return; }
        if (term === activeDockTerm) switchDockTab('term');
        var cmd = './' + fname + (args ? (' ' + args) : '');
        var r = term.exec(cmd);
        if ($('#scriptStatus')) {
          $('#scriptStatus').textContent = 'Đã lưu "' + fname + '", cấp quyền +x và chạy "' + cmd + '" (mã thoát $? = ' + (r.code || 0) + ').';
        }
        var outBox = $('#scriptOutBox');
        if (outBox) {
          var combined = ((r.out || '') + (r.err || '')).trim();
          outBox.textContent = combined || '(Không có đầu ra trên màn hình)';
          outBox.hidden = false;
        }
      };
    }
    if ($('#checkScriptBtn')) {
      $('#checkScriptBtn').onclick = function () {
        var term = getTargetTerminal();
        if (!term) return;
        var fname = (($('#scriptNameInp') && $('#scriptNameInp').value) || 'demo.sh').trim().replace(/[^A-Za-z0-9._-]/g, '_') || 'demo.sh';
        var code = ($('#scriptCodeArea') && $('#scriptCodeArea').value) || '';
        var wErr = writeScriptToTerm(term, fname, code);
        if (wErr) { if ($('#scriptStatus')) $('#scriptStatus').textContent = wErr; return; }
        if (term === activeDockTerm) switchDockTab('term');
        var r = term.exec('bash -n ' + fname);
        if ($('#scriptStatus')) {
          $('#scriptStatus').textContent = r.code === 0 ? '✓ Không phát hiện lỗi cú pháp (bash -n trả về 0).' : ('Phát hiện lỗi cú pháp: ' + (r.err || '').trim());
        }
        if ($('#scriptOutBox')) $('#scriptOutBox').hidden = true;
      };
    }
    if ($('#copyRealScriptBtn')) {
      $('#copyRealScriptBtn').onclick = function () {
        var fname = (($('#scriptNameInp') && $('#scriptNameInp').value) || 'demo.sh').trim() || 'demo.sh';
        var args = (($('#scriptArgsInp') && $('#scriptArgsInp').value) || '').trim();
        var code = ($('#scriptCodeArea') && $('#scriptCodeArea').value) || '';
        var delim = /^\s*EOF\s*$/m.test(code) ? (/^\s*SCRIPT_EOF\s*$/m.test(code) ? 'LINUX_LAB_EOF' : 'SCRIPT_EOF') : 'EOF';
        var fullCmd = "cat > " + fname + " << '" + delim + "'\n" + code.trimEnd() + "\n" + delim + "\nchmod +x " + fname + "\n./" + fname + (args ? (' ' + args) : '');
        copyText(fullCmd).then(function () {
          if ($('#scriptStatus')) $('#scriptStatus').textContent = '✓ Đã sao chép trọn khối heredoc + chmod +x — dán thẳng vào máy CentOS/Ubuntu/WSL2 để chạy.';
        });
      };
    }

    // Bộ lọc độ khó và các nút trong từng Drill card
    $$('.drill-filter-btn').forEach(function (btn) {
      btn.onclick = function () {
        var df = btn.getAttribute('data-diff');
        $$('.drill-filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        $$('.drill-card').forEach(function (c) { c.hidden = (df !== 'all' && c.getAttribute('data-diff') !== df); });
      };
    });
    $$('.drill-card').forEach(function (card) {
      var did = card.getAttribute('data-drill-id');
      var drillObj = drills.filter(function (x) { return x.id === did; })[0];
      var hintBtn = $('.btn-drill-hint', card), hintPanel = $('.hint-panel', card);
      var solBtn = $('.btn-drill-sol', card), solWrap = $('.sol-wrap', card);
      var goBtn = $('.btn-drill-go', card);
      if (hintBtn && hintPanel) {
        hintBtn.onclick = function () {
          hintPanel.hidden = !hintPanel.hidden;
          hintBtn.textContent = hintPanel.hidden ? 'Xem gợi ý' : 'Ẩn gợi ý';
        };
      }
      if (solBtn && solWrap) {
        solBtn.onclick = function () {
          solWrap.hidden = !solWrap.hidden;
          solBtn.textContent = solWrap.hidden ? 'Xem đáp án chuẩn' : 'Ẩn đáp án';
        };
      }
      if (goBtn && drillObj) {
        goBtn.onclick = function () {
          selectedDrill = drillObj;
          $$('.drill-card').forEach(function (c) { c.classList.toggle('selected', c === card); });
          if (window.innerWidth >= 1120 && !focusOn && dockEl && !dockEl.hidden && activeDockTerm) {
            if ($('#dockDrillBanner')) {
              $('#dockDrillBanner').hidden = false;
              $('#dockDrillTitle').textContent = drillObj.title;
              $('#dockDrillDesc').textContent = drillObj.desc;
              updateLabSteps(activeDockTerm.shell(), activeDockTerm.history());
            }
            switchDockTab('term');
            activeDockTerm.focus();
          } else {
            var mt = $('#panelLab .mini-term');
            if (mt) mt.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (activeLabTerm) activeLabTerm.focus();
          }
        };
      }
    });

    // Chuyển Tab
    var tabs = $$('.lesson-tab-btn'), panels = {
      theory: $('#panelTheory'),
      lab: $('#panelLab'),
      quiz: $('#panelQuiz')
    };
    function switchTab(name) {
      tabs.forEach(function (b) {
        var active = b.getAttribute('data-tab') === name;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      Object.keys(panels).forEach(function (k) { if (panels[k]) panels[k].hidden = (k !== name); });
      window.scrollTo(0, 0);
      if (name === 'lab') {
        var tgt = getTargetTerminal();
        if (tgt) tgt.focus();
      }
    }
    tabs.forEach(function (b) { b.onclick = function () { switchTab(b.getAttribute('data-tab')); }; });
    if ($('#goLabBtn')) $('#goLabBtn').onclick = function () { switchTab('lab'); };
    if ($('#goQuizBtn')) $('#goQuizBtn').onclick = function () { switchTab('quiz'); };
    if ($('#backTheoryBtn')) $('#backTheoryBtn').onclick = function () { switchTab('theory'); };
    if ($('#labToQuizBtn')) $('#labToQuizBtn').onclick = function () { switchTab('quiz'); };
    function syncDoneBtn() {
      var btn = $('#doneBtn');
      btn.textContent = progress.lessons[L.id] ? '✓ Đã hoàn thành (bấm để bỏ)' : 'Đánh dấu đã học xong';
      btn.classList.toggle('alt', !!progress.lessons[L.id]);
    }
    $('#gradeBtn').onclick = function () {
      var ok = 0;
      L.quiz.forEach(function (q, qi) {
        var box = $('[data-q="' + qi + '"]'), sel = $('input[name=q' + qi + ']:checked', box), why = $('.why', box);
        $$('label', box).forEach(function (l) { l.classList.remove('sel'); });
        box.classList.remove('right', 'wrong');
        if (!sel) { why.hidden = false; why.textContent = 'Bạn chưa chọn đáp án.'; return; }
        sel.parentElement.classList.add('sel');
        var right = +sel.value === q.a; if (right) ok++;
        box.classList.add(right ? 'right' : 'wrong');
        why.hidden = false; why.innerHTML = (right ? '<b>Đúng.</b> ' : '<b>Chưa đúng</b> – đáp án: <b>' + esc(q.o[q.a]) + '</b>. ') + esc(q.why);
      });
      progress.quiz[L.id] = ok; save();
      $('#score').textContent = 'Điểm: ' + ok + '/' + L.quiz.length + (ok === L.quiz.length ? ' — Xuất sắc!' : ' — xem lại phần giải thích rồi thử lại.');
      var qTab = $('[data-tab="quiz"] .done');
      if (qTab) qTab.textContent = '(' + ok + '/' + L.quiz.length + ')';
      if (ok === L.quiz.length && !progress.lessons[L.id]) {
        progress.lessons[L.id] = true; save(); renderSidebar(currentRoute); syncDoneBtn();
      }
    };
    $('#resetQuizBtn').onclick = function () {
      $$('#panelQuiz input[type=radio]').forEach(function (inp) { inp.checked = false; });
      $$('#panelQuiz .qitem').forEach(function (box) {
        box.classList.remove('right', 'wrong');
        $$('label', box).forEach(function (l) { l.classList.remove('sel'); });
        var why = $('.why', box); if (why) { why.hidden = true; why.textContent = ''; }
      });
      $('#score').textContent = '';
    };
    $('#doneBtn').onclick = function () {
      progress.lessons[L.id] = !progress.lessons[L.id]; save(); syncDoneBtn(); renderSidebar(currentRoute);
    };
    $('#askBtn').onclick = function () { openAI('Mình đang học bài "' + L.title + '". Hãy kiểm tra mình bằng 2 câu hỏi ngắn, không đưa đáp án ngay.'); };
  }

  /* ---------- Trang: Luyện tập ---------- */
  function pagePractice(id) {
    if (!id) {
      var h = '<h1>Phòng luyện tập thực hành</h1><p>Mỗi thử thách có mục tiêu cụ thể. Hệ thống <b>kiểm tra kết quả thực tế trên trạng thái máy ảo</b> (tệp tồn tại, quyền hạn đúng, dịch vụ đang chạy, script thực thi ra đúng kết quả…) nên có nhiều cách giải hợp lệ.</p><div class="grid">';
      CHALLENGES.forEach(function (c) { h += '<a class="card" href="#/practice/' + c.id + '"><h4>' + esc(c.title) + (progress.practice[c.id] ? ' <span class="done">✓</span>' : '') + '</h4><p>' + esc(c.goal.slice(0, 118)) + '…</p><p style="margin-top:8px"><span class="badge">' + esc(c.level) + '</span></p></a>'; });
      h += '</div><h3>Terminal tự do</h3><p>Gõ lệnh hoặc chạy thử Bash script thoải mái (thử <code>help</code>, <code>df -Th</code>, <code>ps aux</code>, <code>systemctl status nginx</code>, <code>cd ~/code &amp;&amp; make</code>…):</p><div class="mini-term" data-free="1"></div>';
      view.innerHTML = h; mountTerminal($('.mini-term'), defaultSetup); return;
    }
    var C = chById(id); if (!C) return page404();
    var idx = CHALLENGES.indexOf(C), shown = 0;
    view.innerHTML = '<p><a href="#/practice">← Tất cả thử thách</a></p><h1>' + esc(C.title) + '</h1><div class="meta"><span class="badge">' + esc(C.level) + '</span><a href="#/lesson/' + C.lesson + '">Xem lại bài học liên quan</a></div>' +
      '<div class="card"><b>Mục tiêu cần đạt</b><p style="color:var(--text);margin-top:6px">' + esc(C.goal) + '</p><ul class="task-list" id="tasks"></ul></div>' +
      '<div class="mini-term"></div><div class="row"><button class="btn" id="checkBtn" type="button">Kiểm tra</button><button class="btn alt" id="hintBtn" type="button">Xem gợi ý</button><button class="btn alt" id="aiBtn" type="button">Hỏi gia sư AI</button></div><div id="hints"></div><div id="result"></div>';
    var term;
    function evaluate(announce, sh, hist) {
      var allOk = true, ul = $('#tasks');
      ul.innerHTML = C.tasks.map(function (t) { var ok = false; try { ok = !!t.c(sh, hist); } catch (e) { } if (!ok) allOk = false; return '<li class="' + (ok ? 'ok' : '') + '"><span class="st">' + (ok ? '✓' : '') + '</span><span>' + esc(t.t) + '</span></li>'; }).join('');
      var res = $('#result');
      if (allOk && hist.length) {
        if (!progress.practice[C.id]) { progress.practice[C.id] = true; save(); renderSidebar('#/practice'); }
        var nx = CHALLENGES[idx + 1];
        res.innerHTML = '<div class="success"><b>Hoàn thành!</b> Bạn đã đạt đủ mọi tiêu chí của thử thách này.<div class="row">' + (nx ? '<a class="btn small" href="#/practice/' + nx.id + '">Thử thách tiếp theo →</a>' : '<a class="btn small" href="#/practice">Về danh sách</a>') + '</div></div>';
      } else { res.innerHTML = announce ? '<div class="hint-box">Chưa đạt hết các tiêu chí ở trên. Hãy đọc kỹ từng dòng mục tiêu và kiểm tra thông báo trong terminal.</div>' : ''; }
    }
    term = mountTerminal($('.mini-term'), C.setup, function (sh, hist, isReset) { if (isReset) { $('#result').innerHTML = ''; } evaluate(false, sh, hist); });
    try { $('.term-line input', view).focus({ preventScroll: true }); } catch (e) { }
    $('#checkBtn').onclick = function () { evaluate(true, term.shell(), term.history()); };
    $('#hintBtn').onclick = function () {
      if (shown < C.hints.length) { shown++; var d = document.createElement('div'); d.className = 'hint-box'; d.innerHTML = '<b>Gợi ý ' + shown + '/' + C.hints.length + (shown === C.hints.length ? ' (đáp án)' : '') + ':</b> ' + esc(C.hints[shown - 1]); $('#hints').appendChild(d); }
    };
    $('#aiBtn').onclick = function () { openAI('Mình đang làm thử thách "' + C.title + '": ' + C.goal + ' Mình bị kẹt – hãy gợi ý hướng suy nghĩ, đừng đưa đáp án ngay.'); };
  }

  /* ---------- Trang: Tra lệnh ---------- */
  function pageCheat() {
    var groups = ['Tất cả', '✓ Gõ thử được'].concat(CHEAT.map(function (c) { return c.g; }).filter(function (g, i, a) { return a.indexOf(g) === i; }));
    view.innerHTML = '<h1>Tra cứu lệnh Linux</h1><p>Gõ tên lệnh hoặc từ khóa tiếng Việt (có dấu hay không dấu đều được, vd: <i>xoa</i>, <i>quyen</i>, <i>mang</i>, <i>nen</i>, <i>trap</i>, <i>gcc</i>).</p><input class="search" id="q" placeholder="Tìm lệnh…" autofocus><div class="chips" id="chips"></div><div class="grid" id="list"></div>';
    var cur = 'Tất cả';
    function draw() {
      var q = $('#q').value.trim();
      $('#chips').innerHTML = groups.map(function (g) { return '<button type="button" class="chip ' + (g === cur ? 'on' : '') + '" data-g="' + esc(g) + '">' + esc(g) + '</button>'; }).join('');
      $$('.chip').forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-g'); draw(); }; });
      var list = CHEAT.filter(function (c) {
        var gOk = cur === 'Tất cả' || (cur === '✓ Gõ thử được' ? !!c.sim : c.g === cur);
        return gOk && hasMatch(c.cmd + ' ' + c.desc + ' ' + c.ex, q);
      });
      $('#list').innerHTML = list.length ? list.map(function (c) { return '<div class="card cmd-card"><h4><code>' + esc(c.cmd) + '</code> <span class="badge">' + esc(c.g) + '</span> ' + (c.sim ? '<span class="sim-badge sim">✓ Gõ thử được</span>' : '<span class="sim-badge real">Máy thật</span>') + '</h4><p>' + esc(c.desc) + '</p><pre><code>' + esc(c.ex) + '</code></pre></div>'; }).join('') : '<p>Không có lệnh phù hợp. Thử <a href="#/search">Tìm kiếm toàn trang</a> hoặc hỏi gia sư AI.</p>';
      enhance($('#list'));
    }
    $('#q').oninput = draw; draw();
  }

  /* ---------- Trang: Cách học & Tư duy ---------- */
  function pageMindset() {
    view.innerHTML = '<h1>Cách học &amp; Tư duy Linux bài bản</h1>' +
      '<p>Linux không khó vì có nhiều lệnh, mà khó khi người học <b>đọc lướt nhiều nhưng gõ ít</b>. Hãy bám đúng chu trình dưới đây để từ con số 0 nắm chắc toàn bộ kiến thức.</p>' +
      '<h3>1. Vòng học 4 bước cho mỗi bài</h3><div class="grid">' +
      '<div class="card"><h4>1. Đọc hiểu bản chất</h4><p>Đọc kỹ lý thuyết và ví dụ, hiểu <i>vì sao</i> lệnh đó tồn tại thay vì học vẹt.</p></div>' +
      '<div class="card"><h4>2. Gõ lại trên Web &amp; Máy thật</h4><p>Gõ từng lệnh vào Terminal web và chạy lại bài Lab trên máy ảo CentOS/Ubuntu hoặc WSL2.</p></div>' +
      '<div class="card"><h4>3. Tự kiểm tra</h4><p>Làm đủ Trắc nghiệm và Thử thách tự chấm trước khi chuyển sang bài kế tiếp.</p></div>' +
      '<div class="card"><h4>4. Ghi nhật ký lab</h4><p>Ghi ngắn gọn lệnh – kết quả – lỗi đã gặp – cách sửa để nhớ lâu và dùng làm báo cáo thực hành.</p></div></div>' +
      '<h3>2. Cách đọc thông báo lỗi (3 bước)</h3><ol><li><b>Đọc đúng dòng lỗi cuối cùng:</b> <code>No such file or directory</code>, <code>Permission denied</code>, <code>command not found</code>, <code>undefined reference</code>.</li><li><b>Khoanh vùng trước khi tra cứu:</b> sai tên/hoa thường? đứng sai chỗ (<code>pwd</code>)? thiếu quyền (<code>ls -ld</code>)? thiếu <code>sudo</code>? quên <code>-pthread</code>?</li><li><b>Đổi một thứ mỗi lần rồi chạy lại</b> để biết chính xác nguyên nhân.</li></ol>' +
      '<table><tr><th>Thông báo lỗi</th><th>Nguyên nhân phổ biến</th><th>Lệnh kiểm tra nhanh</th></tr>' +
      '<tr><td><code>command not found</code></td><td>Gõ sai tên lệnh, thiếu khoảng trắng hoặc đặt dấu cách quanh <code>=</code></td><td><code>type tenlenh</code>, <code>help</code></td></tr>' +
      '<tr><td><code>No such file or directory</code></td><td>Sai đường dẫn, nhầm hoa/thường hoặc đứng nhầm thư mục</td><td><code>pwd</code>, <code>ls -la</code></td></tr>' +
      '<tr><td><code>Permission denied</code></td><td>File thiếu quyền đọc/chạy (+x), thư mục cha thiếu <code>x</code>, hoặc thiếu <code>sudo</code></td><td><code>ls -ld</code>, <code>ls -l</code>, <code>id</code></td></tr>' +
      '<tr><td><code>Is a directory</code></td><td>Dùng lệnh cho tệp lẻ áp lên thư mục</td><td>Thêm <code>-r</code> hoặc đổi sang lệnh thư mục</td></tr></table>' +
      '<h3>3. Bản đồ kết nối 9 bài học (Học bài nào → Làm gì kèm theo?)</h3>' +
      '<table><tr><th>Bài học</th><th>Thực hành ngay trong bài</th><th>Thử thách tự chấm</th><th>Đọc Script &amp; Sự cố kèm theo</th></tr>' +
      '<tr><td><b><a href="#/lesson/gioi-thieu">1. Tổng quan Linux &amp; Cài đặt</a></b></td><td>Khám phá <code>/</code>, <code>/etc</code>, <code>df -Th</code> + Lab VM/WSL</td><td>Làm quen khái niệm</td><td>Xem <a href="#/videos">Video ngắn Bài 1</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/terminal">2. Terminal &amp; Dòng lệnh</a></b></td><td><code>ls -la</code>, phím <code>Tab</code>, <code>man</code>, <code>rm -- -file</code>, <code>nano/vim</code></td><td>Tập gõ trực tiếp ở Tab 2</td><td>Mở <a href="#/cheatsheet">Tra cứu lệnh</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/thu-muc">3. Cây thư mục &amp; Điều hướng</a></b></td><td><code>pwd</code>, <code>ls -ld</code>, <code>cd -</code>, brace <code>{}</code></td><td><a href="#/practice/dieu-huong">Thử thách 1: Điều hướng</a></td><td><a href="#/problems/khong-thay-file">Sự cố 01: No such file</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/tap-tin">4. Tập tin, Liên kết &amp; Pipe</a></b></td><td>Hard/Soft link <code>ls -li</code>, <code>grep | wc</code>, <code>&gt;</code> &amp; <code>2&gt;</code></td><td><a href="#/practice/tao-file">TT 2</a>, <a href="#/practice/don-dep">TT 3</a>, <a href="#/practice/loc-log">TT 5</a></td><td><a href="#/reading/one-liner">Script 5: Pipe vs pgrep</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/phan-quyen">5. Người dùng &amp; Phân quyền</a></b></td><td>Mở khóa <code>ho-so</code>, <code>chmod 600/700</code>, <code>chown</code>, SGID 2770</td><td><a href="#/practice/phan-quyen">Thử thách 4: Phân quyền</a></td><td><a href="#/problems/permission">Sự cố 02: Permission denied</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/mang-ssh">6. Mạng, Firewalld &amp; SSH</a></b></td><td>4 tầng <code>ip a/route/ping/ss</code>, <code>nmcli</code>, <code>firewall-cmd</code>, SSH Key</td><td>Lab máy thật SSH 127.0.0.1</td><td><a href="#/problems/mang">Sự cố 05: Mất mạng / SSH</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/shell-script">7. Lập trình Shell (Chương 5)</a></b></td><td>Chạy <code>if/for/case/mảng/hàm/trap</code> ngay trên web &amp; máy thật</td><td><a href="#/practice/tim-nen">TT 6</a> &amp; <a href="#/practice/shell-ham">TT 9: Bash Script</a></td><td><a href="#/reading/bash-func-trap">Script 1, 2, 3, 7, 10</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/lap-trinh-c">8. Lập trình C &amp; Pthread</a></b></td><td><code>gcc -Wall -pthread</code>, <code>Makefile</code>, <code>gdb</code>, thí nghiệm Mutex</td><td><a href="#/practice/c-pthread">TT 8: Biên dịch C &amp; Pthread</a></td><td><a href="#/reading/c-mutex">Script 9: C Đa tuyến &amp; Mutex</a></td></tr>' +
      '<tr><td><b><a href="#/lesson/van-hanh">9. Vận hành hệ thống</a></b></td><td><code>systemctl</code>, <code>journalctl</code>, <code>df -h</code>, <code>free -h</code>, <code>cron</code></td><td><a href="#/practice/cuu-dich-vu">TT 7: Cứu dịch vụ web</a></td><td><a href="#/problems/dich-vu-loi">Sự cố 03, 04, 06</a> &amp; <a href="#/final">Checklist</a></td></tr>' +
      '</table>' +
      '<h3>4. Quy tắc an toàn khi thực hành trên máy thật</h3><div class="warn"><ul style="margin:0"><li>Luôn làm việc bằng tài khoản thường + <code>sudo</code>, không dùng <code>root</code> hằng ngày.</li><li>Trên VMware/VirtualBox, luôn chụp <b>Snapshot</b> trước khi thử cấu hình mạng, phân vùng hoặc quyền hệ thống.</li><li>Trước khi chạy <code>rm -r</code>, <code>chmod -R</code>, <code>chown -R</code>: kiểm tra bằng <code>pwd</code> và <code>ls</code> trước.</li><li>Không chạy các lệnh hoặc script trên mạng khi bạn chưa đọc hiểu chúng làm gì.</li></ul></div>' +
      '<h3>5. Lộ trình gợi ý 8 tuần (Chuẩn giáo trình)</h3><table><tr><th>Giai đoạn</th><th>Nội dung</th><th>Mục tiêu đạt được</th></tr>' +
      '<tr><td>Tuần 1–2 (Nền tảng)</td><td>Bài 1 – Bài 4</td><td>Làm chủ cây thư mục, thao tác tệp an toàn, phân biệt Hard/Soft link, dùng thành thạo Pipe và Redirect.</td></tr>' +
      '<tr><td>Tuần 3–4 (Quản trị &amp; Mạng)</td><td>Bài 5 – Bài 6</td><td>Quản lý user/nhóm, phân quyền chuẩn (644/755/600/2770/1777), kiểm tra mạng 4 tầng, SSH bằng khóa, mở cổng firewalld.</td></tr>' +
      '<tr><td>Tuần 5–6 (Tự động hóa Shell)</td><td>Bài 7</td><td>Viết được Bash script hoàn chỉnh có tham số, mảng, if/case/for/while, hàm local, trap EXIT và lập lịch cron.</td></tr>' +
      '<tr><td>Tuần 7–8 (Lập trình C &amp; Vận hành)</td><td>Bài 8 – Bài 9</td><td>Biên dịch dự án C đa tuyến bằng gcc/Makefile, tránh Race Condition bằng Mutex, vận hành dịch vụ systemd và đọc log journalctl.</td></tr></table>' +
      '<h3>6. Mẫu Báo cáo Thực hành (Lab Report — 70% điểm học phần)</h3>' +
      '<div class="tip">Theo đề cương học phần Hệ điều hành Linux (30% kỹ năng thực hành + 70% báo cáo thực hành), mỗi bài nộp nên trình bày gọn 4 mục: ' +
      '(1) <b>Mục tiêu &amp; môi trường</b> (Distro, Kernel, tài khoản); ' +
      '(2) <b>Chuỗi lệnh đã chạy &amp; đầu ra kiểm chứng</b> (kèm ảnh màn hình rõ lệnh + prompt); ' +
      '(3) <b>Giải thích ngắn cơ chế</b> (vì sao dùng cờ đó, Inode/quyền/mã thoát thay đổi ra sao); ' +
      '(4) <b>Lỗi đã gặp &amp; cách tự khắc phục</b>.</div>';
    enhance(view);
  }

  /* ---------- Trang: Tài nguyên ---------- */
  function pageResources() {
    var h = '<h1>Tài nguyên &amp; Giáo trình tham khảo</h1><p>Các nguồn tài liệu uy tín giúp bạn đối chiếu kiến thức, kiểm tra cú pháp Bash Script và thực hành trên Linux thật.</p>';
    RES.forEach(function (g) {
      h += '<h3>' + esc(g.g) + '</h3><div class="grid">';
      g.items.forEach(function (i) { h += '<a class="card" href="' + esc(i.u) + '" target="_blank" rel="noopener"><h4>' + esc(i.t) + ' ↗</h4><p>' + esc(i.d) + '</p></a>'; });
      h += '</div>';
    });
    view.innerHTML = h;
  }

  /* ---------- Trang: Làm chủ ---------- */
  function pageOwn() {
    view.innerHTML = '<h1>Cấu trúc mã nguồn trang học</h1><p>Toàn bộ trang web là HTML/CSS/JS tĩnh hoàn toàn — không cần máy chủ, không phụ thuộc thư viện nặng, mở trực tiếp hoặc đăng lên GitHub Pages miễn phí.</p>' +
      '<h3>Cấu trúc thư mục</h3><pre><code>linux-hoc-vien/\n├── index.html          khung trang\n├── css/style.css       giao diện sáng/tối &amp; bố cục 3 cột\n└── js/\n    ├── shell.js        bộ máy Terminal giả lập + thông dịch Bash Script\n    ├── lessons.js      nội dung 9 bài học, bài tập web &amp; lab máy thật\n    ├── data.js         bảng tra lệnh, thử thách chấm tự động, tài nguyên\n    ├── reading.js      phòng đọc script, cẩm nang sự cố, checklist\n    ├── videos.js       danh sách video ngắn đã kiểm tra\n    ├── ai.js           trợ lý AI tùy chọn (Gemini)\n    └── app.js          điều hướng, tìm kiếm, trình chạy script</code></pre>' +
      '<h3>Tùy biến nội dung</h3><p>Bạn có thể mở trực tiếp <code>js/lessons.js</code> hoặc <code>js/data.js</code> để bổ sung bài tập theo đúng đề thực hành trên lớp, lưu tệp và tải lại trình duyệt là thấy ngay.</p>';
    enhance(view);
  }

  /* ---------- Video ngắn hướng dẫn ---------- */
  function videoCards(list) {
    return list.map(function (v) {
      return '<div class="vid-item">' +
        '<a class="card vid" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">' +
        '<img loading="lazy" alt="' + esc(v.t) + '" src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg">' +
        '<h4>' + esc(v.t) + '</h4>' +
        '<p><b>' + esc(v.a) + '</b> · ' + v.m + ' phút · ' + v.y + ' · ' + esc(v.v) + ' lượt xem</p>' +
        '<p style="margin-top:6px;color:var(--text)">' + esc(v.why) + '</p>' +
        '</a>' +
        '<button type="button" class="btn small alt vid-embed-btn" data-vid="' + esc(v.id) + '">Xem nhanh tại trang</button>' +
        '<div class="vid-iframe-box" hidden></div>' +
        '</div>';
    }).join('');
  }
  function pageVideos() {
    var h = '<h1>Video ngắn hướng dẫn học Linux</h1><div class="tip">Tất cả video dưới đây đã được kiểm tra khả năng truy cập và nhúng. Bấm <b>Xem nhanh tại trang</b> để mở trình phát gọn ngay bên dưới thẻ, hoặc bấm thẳng vào thẻ để mở trên YouTube.</div>';
    h += '<p><b>Cách học hiệu quả với video:</b> xem 5–10 phút → tạm dừng → <b>tự gõ lại</b> các lệnh vừa thấy vào Terminal web hoặc máy ảo → xem tiếp.</p>';
    var groups = VIDEOS.map(function (v) { return v.g; }).filter(function (g, i, a) { return a.indexOf(g) === i; });
    groups.forEach(function (g) { h += '<h3>' + esc(g) + '</h3><div class="grid">' + videoCards(VIDEOS.filter(function (v) { return v.g === g; })) + '</div>'; });
    view.innerHTML = h;
  }

  /* ---------- Phòng đọc hiểu Script ---------- */
  function pageReading(id) {
    if (!id) {
      var h = '<h1>Phòng đọc hiểu Script &amp; Dòng lệnh</h1><p>Mục tiêu: đọc một đoạn Bash script hoặc mã C ngắn và giải thích chính xác <b>nó làm gì, có an toàn không</b>. Quy trình: (1) tự đọc và đoán → (2) xem giải thích từng dòng → (3) trả lời câu dự đoán → (4) tự diễn đạt lại bằng lời của bạn.</p><div class="grid">';
      READING.forEach(function (r) { h += '<a class="card" href="#/reading/' + r.id + '"><h4>' + esc(r.title) + (progress.reading[r.id] ? ' <span class="done">✓</span>' : '') + '</h4><p>' + esc(r.what) + '</p><p style="margin-top:8px"><span class="badge">' + esc(r.level) + '</span></p></a>'; });
      view.innerHTML = h + '</div>'; return;
    }
    var R = READING.filter(function (r) { return r.id === id; })[0]; if (!R) return page404();
    var idx = READING.indexOf(R);
    var h2 = '<p><a href="#/reading">← Tất cả bài đọc</a></p><h1>' + esc(R.title) + '</h1><div class="meta"><span class="badge">' + esc(R.level) + '</span><a href="#/lesson/' + R.lesson + '">Bài học liên quan</a></div>' +
      '<h3>Bước 1 – Tự đọc và dự đoán</h3><p>Đọc kỹ đoạn mã dưới đây trước khi mở giải thích: nó nhận đầu vào gì, xử lý ra sao và xuất kết quả gì?</p><pre><code>' + esc(R.code) + '</code></pre>' +
      '<div class="row"><button class="btn alt" id="rvBtn" type="button">Bước 2 – Xem giải thích từng dòng</button></div><div id="rvBox" hidden><table><tr><th style="width:42%">Đoạn mã</th><th>Ý nghĩa</th></tr>' + R.steps.map(function (s) { return '<tr><td><code>' + esc(s[0]) + '</code></td><td>' + esc(s[1]) + '</td></tr>'; }).join('') + '</table><div class="tip"><b>Tóm tắt:</b> ' + esc(R.what) + '</div></div>' +
      '<h3>Bước 3 – Câu hỏi dự đoán</h3><div class="qitem" id="rq"><b>' + esc(R.q.q) + '</b>' + R.q.o.map(function (o, i) { return '<label><input type="radio" name="rq" value="' + i + '"> ' + esc(o) + '</label>'; }).join('') + '<div class="why" hidden></div></div><div class="row"><button class="btn" id="rqBtn" type="button">Kiểm tra</button></div>' +
      '<h3>Bước 4 – Tự diễn đạt bằng lời của bạn</h3><p>Viết 1–2 câu tóm tắt đoạn mã trên làm gì:</p><textarea id="myExp" class="search" rows="3" placeholder="Ví dụ: Script nhận một tên từ $1; nếu rỗng thì in hướng dẫn và thoát mã 1…"></textarea><div class="row"><button class="btn alt" id="aiRv" type="button">Nhờ gia sư AI nhận xét cách hiểu</button></div>' +
      '<div class="pager">' + (idx > 0 ? '<a class="btn alt" href="#/reading/' + READING[idx - 1].id + '">← Đoạn trước</a>' : '<span></span>') + (idx < READING.length - 1 ? '<a class="btn" href="#/reading/' + READING[idx + 1].id + '">Đoạn tiếp →</a>' : '<a class="btn" href="#/problems">Sang Cẩm nang sự cố →</a>') + '</div>';
    view.innerHTML = h2;
    $('#rvBtn').onclick = function () { $('#rvBox').hidden = false; this.hidden = true; };
    $('#rqBtn').onclick = function () {
      var sel = $('input[name=rq]:checked'), box = $('#rq'), why = $('.why', box);
      if (!sel) { why.hidden = false; why.textContent = 'Bạn chưa chọn đáp án.'; return; }
      var right = +sel.value === R.q.a; box.classList.remove('right', 'wrong'); $$('label', box).forEach(function (l) { l.classList.remove('sel'); }); sel.parentElement.classList.add('sel'); box.classList.add(right ? 'right' : 'wrong');
      why.hidden = false; why.innerHTML = (right ? '<b>Đúng.</b> ' : '<b>Chưa đúng</b> – đáp án: <b>' + esc(R.q.o[R.q.a]) + '</b>. ') + esc(R.q.why);
      if (right && !progress.reading[R.id]) { progress.reading[R.id] = true; save(); renderSidebar('#/reading'); }
    };
    $('#aiRv').onclick = function () {
      var mine = $('#myExp').value.trim();
      openAI('Mình đang tập đọc code. Đoạn code:\n' + R.code + '\n\nMình hiểu là: ' + (mine || '(chưa viết)') + '\n\nHãy nhận xét cách hiểu của mình đúng/sai chỗ nào, và hỏi lại 1 câu để mình nghĩ sâu hơn. Đừng chép lại toàn bộ giải thích.');
    };
    enhance(view);
  }

  /* ---------- Cẩm nang sự cố ---------- */
  function pageProblems(targetId) {
    var h = '<h1>Cẩm nang xử lý sự cố máy chủ Linux</h1><p>Mỗi sự cố đi theo quy trình chuẩn: <b>triệu chứng → kiểm tra → tìm nguyên nhân → khắc phục → kiểm chứng lại</b>. Bạn có thể tự thử các lệnh chẩn đoán ngay trong <a href="#/practice">Phòng luyện tập</a>.</p>';
    PLAYBOOK.forEach(function (p) {
      var hit = targetId && p.id === targetId;
      h += '<details id="prob-' + esc(p.id) + '" class="card' + (hit ? ' highlight' : '') + '" style="margin:10px 0"' + (hit ? ' open' : '') + '><summary><span class="pb-num">' + esc(p.icon) + '</span>' + esc(p.title) + '</summary><p style="margin:10px 0"><b>Triệu chứng:</b> ' + esc(p.sign) + '</p><table><tr><th style="width:44%">Lệnh kiểm tra</th><th>Vì sao chạy lệnh này?</th></tr>' + p.steps.map(function (s) { return '<tr><td><code>' + esc(s[0]) + '</code></td><td>' + esc(s[1]) + '</td></tr>'; }).join('') + '</table><div class="warn" style="margin-bottom:0"><b>Lưu ý:</b> ' + esc(p.note) + '</div></details>';
    });
    h += '<div class="row"><button class="btn alt" id="aiProb" type="button">Nhờ AI tạo một tình huống sự cố để tập chẩn đoán</button></div>';
    view.innerHTML = h;
    if (targetId) {
      var el = $('#prob-' + targetId);
      if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
    }
    $('#aiProb').onclick = function () { openAI('Hãy đóng vai máy chủ Linux gặp một sự cố cơ bản (không nói trước nguyên nhân). Mô tả triệu chứng, rồi để mình đề xuất lệnh kiểm tra từng bước; bạn trả lời kết quả giả định của lệnh đó.'); };
  }

  /* ---------- Checklist tốt nghiệp ---------- */
  function pageFinal() {
    function count() { return FINAL.filter(function (x, i) { return progress.final[i]; }).length; }
    var h = '<h1>Checklist tốt nghiệp khóa học</h1><p>Hãy đánh dấu vào những kỹ năng mà <b>bạn có thể tự làm và giải thích được mà không cần nhìn tài liệu</b>.</p><div class="pbar" style="margin:0 0 6px"><i id="fb" style="width:0"></i></div><p id="fm"></p><ul class="task-list" id="fl">';
    FINAL.forEach(function (x, i) { h += '<li class="' + (progress.final[i] ? 'ok' : '') + '" data-i="' + i + '" style="cursor:pointer"><span class="st">' + (progress.final[i] ? '✓' : '') + '</span><span>' + esc(x[0]) + ' — <a href="' + (x[1] === 'problems' ? '#/problems' : '#/lesson/' + x[1]) + '">ôn lại</a></span></li>'; });
    h += '</ul>' + progressBackupBox();
    view.innerHTML = h;
    bindProgressBackup();
    function upd() {
      var c = count(); $('#fb').style.width = Math.round(100 * c / FINAL.length) + '%';
      $('#fm').innerHTML = c === FINAL.length ? '<b>Chúc mừng!</b> Bạn đã làm chủ toàn bộ năng lực cốt lõi của môn Hệ điều hành Linux. Bước tiếp theo: tự triển khai đồ án máy chủ nhỏ trên máy ảo CentOS/Rocky hoặc Ubuntu của bạn.' : '<b>' + c + '/' + FINAL.length + '</b> mục đã đạt. Các mục chưa đánh dấu: bấm "ôn lại" để thực hành thêm.';
    }
    $$('#fl li').forEach(function (li) {
      li.onclick = function (e) {
        if (e.target.tagName === 'A') return;
        var i = li.getAttribute('data-i'); progress.final[i] = !progress.final[i]; save();
        li.classList.toggle('ok', !!progress.final[i]); $('.st', li).textContent = progress.final[i] ? '✓' : ''; upd(); renderSidebar('#/final');
      };
    });
    upd();
  }

  /* ---------- Đăng web & API AI ---------- */
  function pagePublish() {
    var h = '<h1>Đăng web miễn phí &amp; Thiết lập khóa API AI</h1>' +
      '<div class="tip">Trang này chỉ dùng <b>tệp tĩnh</b>. Bạn <b>không bắt buộc</b> cấu hình khóa AI để học trọn vẹn lý thuyết, terminal và bài tập.</div>' +
      '<h2>Phần A – Đăng lên GitHub Pages (miễn phí)</h2>' +
      '<ol>' +
      '<li><b>Tạo tài khoản:</b> đăng ký tại <a href="https://github.com/signup" target="_blank" rel="noopener">github.com/signup</a>.</li>' +
      '<li><b>Tạo repository:</b> chọn <b>New repository</b> → đặt tên (vd <code>linux-hoc-vien</code>) → chọn <b>Public</b> → <b>Create repository</b>.</li>' +
      '<li><b>Tải tệp lên:</b> chọn <b>uploading an existing file</b>, kéo thả toàn bộ thư mục dự án (<code>index.html</code>, <code>css</code>, <code>js</code>…) rồi bấm <b>Commit changes</b>.</li>' +
      '<li><b>Bật Pages:</b> <b>Settings</b> → <b>Pages</b> → Source: <b>Deploy from a branch</b> → Branch: <b>main</b>, thư mục <b>/ (root)</b> → <b>Save</b>.</li>' +
      '<li><b>Chờ 1–3 phút</b> để mở địa chỉ <code>https://TEN-GITHUB.github.io/TEN-REPO/</code>.</li>' +
      '</ol>' +
      '<details class="card"><summary>Cách cập nhật nhanh bằng Git dòng lệnh</summary><pre><code>git add .\ngit commit -m "Cap nhat bai hoc"\ngit push origin main</code></pre></details>' +
      '<div class="warn"><b>Bảo mật:</b> Không bao giờ đưa API key hoặc mật khẩu vào mã nguồn trên repo Public.</div>' +
      '<h2>Phần B – Tùy chọn triển khai khác</h2><ul>' +
      '<li><b>Firebase Hosting:</b> cài Node.js → <code>npm i -g firebase-tools</code> → <code>firebase login</code> → <code>firebase deploy</code> (dự án có sẵn <code>firebase.json</code>).</li>' +
      '<li><b>Dùng cá nhân offline:</b> mở trực tiếp <code>index.html</code> trên máy tính là dùng được ngay.</li></ul>' +
      '<p>Video hướng dẫn đăng GitHub Pages:</p><div class="grid">' + videoCards(VIDEOS.filter(function (v) { return v.lessons.indexOf('publish') >= 0 && /GitHub/.test(v.g); })) + '</div>' +
      '<h2>Phần C – API AI &amp; Lưu ý chi phí</h2>' +
      '<p><b>API</b> là cổng kết nối cho phép trình duyệt gửi câu hỏi kèm khóa API cá nhân trực tiếp tới mô hình Gemini (xử lý ở <code>js/ai.js</code>, khóa lưu cục bộ trong <code>localStorage</code> trình duyệt của riêng bạn).</p>' +
      '<ol><li><b>Gói miễn phí (Free tier):</b> lấy khóa tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> (không cần thẻ thanh toán cho hạn mức học tập cơ bản).</li>' +
      '<li><b>Gói trả phí (Pay-as-you-go):</b> chỉ bật <b>Set up billing</b> khi cần hạn mức cao; luôn đặt cảnh báo ngân sách và giới hạn domain (HTTP referrer) trong Google Cloud Console.</li>' +
      '<li>Xem bảng giá cập nhật tại <a href="https://ai.google.dev/gemini-api/docs/pricing" target="_blank" rel="noopener">ai.google.dev/gemini-api/docs/pricing</a>.</li></ol>' +
      '<p>Video hướng dẫn lấy khóa API:</p><div class="grid">' + videoCards(VIDEOS.filter(function (v) { return v.lessons.indexOf('publish') >= 0 && /API/.test(v.g); })) + '</div>';
    view.innerHTML = h; enhance(view);
  }

  function page404() { view.innerHTML = '<h1>Không tìm thấy trang</h1><p><a href="#/">Quay về trang chủ</a></p>'; }

  /* ---------- AI panel ---------- */
  var panel = $('#aiPanel'), aiBuilt = false;
  function aiContext() { var t = (view.querySelector('h1') || {}).textContent || ''; return 'Người học đang xem: ' + t; }
  function addMsg(cls, html) { var m = document.createElement('div'); m.className = 'msg ' + cls; m.innerHTML = html; $('.ai-msgs', panel).appendChild(m); $('.ai-msgs', panel).scrollTop = 1e9; enhance(m); return m; }
  function buildAI() {
    if (aiBuilt) return; aiBuilt = true;
    panel.innerHTML = '<div class="ai-head">Gia sư Linux <span class="sp"></span><button type="button" id="aiReset" title="Hội thoại mới">Mới</button><button type="button" id="aiCfg" title="Cài đặt khóa API">Khóa API</button><button type="button" id="aiClose" title="Đóng">×</button></div><div id="aiSet" class="ai-settings" hidden></div><div class="ai-msgs"></div><div class="ai-chips"></div><form class="ai-form"><textarea placeholder="Hỏi về lệnh Linux, lỗi hoặc Bash script… (Enter để gửi)" rows="1"></textarea><button class="btn small" type="submit">Gửi</button></form>';
    $('#aiClose').onclick = function () { if (panel.contains(document.activeElement)) document.activeElement.blur(); panel.hidden = true; };
    $('#aiReset').onclick = function () {
      AI.reset();
      $('.ai-msgs', panel).innerHTML = '';
      addMsg('bot', 'Đã bắt đầu cuộc trò chuyện mới. Bạn muốn hỏi gì về bài đang học?');
    };
    $('#aiCfg').onclick = function () { var s = $('#aiSet'); s.hidden = !s.hidden; drawSettings(); };
    ['Giải thích lệnh ls -la từng phần', 'Phân biệt Hard Link và Soft Link', 'Mình bị lỗi Permission denied'].forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t; b.onclick = function () { send(t); }; $('.ai-chips', panel).appendChild(b);
    });
    var ta = $('textarea', panel);
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('form', panel).requestSubmit(); } });
    $('form', panel).onsubmit = function (e) { e.preventDefault(); var v = ta.value.trim(); if (v) { ta.value = ''; send(v); } };
    addMsg('bot', 'Chào bạn. Mình là gia sư Linux — sẽ gợi ý để bạn tự tư duy và giải thích bản chất từng lệnh.' + (AI.hasKey() ? '' : '<br><br>Bạn chưa nhập khóa API: bấm nút <b>Khóa API</b> ở trên để cài đặt (miễn phí). Không có AI bạn vẫn học đầy đủ mọi bài học và thực hành.'));
    if (!AI.hasKey()) { $('#aiSet').hidden = false; drawSettings(); }
  }
  function drawSettings() {
    $('#aiSet').innerHTML = '<b>Khóa Gemini API</b> (lưu cục bộ trên trình duyệt này) – <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">lấy khóa miễn phí</a>' +
      '<input id="kInp" type="password" placeholder="AIza…" value="' + esc(AI.getKey()) + '" autocomplete="off">' +
      '<b>Mô hình ưu tiên</b> <small>(tự động chuyển mô hình dự phòng nếu quá tải)</small>' +
      '<input id="mInp" list="mList" value="' + esc(AI.getModel()) + '">' +
      '<datalist id="mList"><option value="gemini-3.8-flash"><option value="gemini-3.6-flash"><option value="gemini-3.5-flash-lite"><option value="gemini-flash-latest"><option value="gemini-3.8-pro"></datalist>' +
      '<div class="row" style="margin:0"><button type="button" class="btn small" id="kSave">Lưu</button><button type="button" class="btn small alt" id="kDetect">Tự dò model</button><button type="button" class="btn small alt" id="kDel">Xóa khóa</button></div>';
    $('#kSave').onclick = function () { AI.setKey($('#kInp').value); AI.setModel($('#mInp').value); $('#aiSet').hidden = true; addMsg('bot', AI.hasKey() ? '✓ Đã lưu cấu hình (mô hình: <code>' + esc(AI.getModel()) + '</code>, tự động dự phòng).' : 'Đã xóa khóa.'); };
    $('#kDetect').onclick = function () {
      AI.setKey($('#kInp').value);
      if (!AI.hasKey()) { addMsg('bot', 'Hãy dán khóa API trước khi dò mô hình.'); return; }
      var btn = $('#kDetect'); btn.textContent = 'Đang dò…'; btn.disabled = true;
      AI.discoverModels().then(function (res) {
        btn.textContent = 'Tự dò model'; btn.disabled = false;
        if (!res.live) {
          addMsg('bot', 'Không dò được danh sách mô hình từ Google: <b>' + esc(res.error || 'Khóa API hoặc mạng có vấn đề') + '</b>.');
          return;
        }
        if (res.models && res.models.length) {
          $('#mList').innerHTML = res.models.map(function (m) { return '<option value="' + esc(m) + '">'; }).join('');
          $('#mInp').value = res.models[0];
          AI.setModel(res.models[0]);
          addMsg('bot', '✓ Đã tìm thấy ' + res.models.length + ' mô hình khả dụng. Đã chọn: <code>' + esc(res.models[0]) + '</code>.');
        }
      });
    };
    $('#kDel').onclick = function () { AI.setKey(''); $('#kInp').value = ''; AI.reset(); addMsg('bot', 'Đã xóa khóa API khỏi trình duyệt này.'); };
  }
  function send(text) {
    buildAI(); panel.hidden = false;
    addMsg('user', esc(text).replace(/\n/g, '<br>'));
    if (!AI.hasKey()) { addMsg('bot', 'Bạn cần dán khóa Gemini API trong mục <b>Khóa API</b> trước. Trong lúc đó, hãy thử <a href="#/cheatsheet">Tra cứu lệnh</a> hoặc <a href="#/mindset">Cách đọc lỗi</a>.'); $('#aiSet').hidden = false; drawSettings(); return; }
    var wait = addMsg('bot', '<i>Đang xử lý…</i>');
    AI.ask(text, aiContext()).then(function (t) { wait.innerHTML = AI.md(t); enhance(wait); $('.ai-msgs', panel).scrollTop = 1e9; })
      .catch(function (err) { wait.innerHTML = 'Lỗi: ' + esc(err.message) + '<br><small>Mẹo: bấm <b>Khóa API</b> → <b>Tự dò model</b> để chọn mô hình khả dụng.</small>'; });
  }
  function openAI(prefill) { setSidebarOpen(false); buildAI(); panel.hidden = false; var ta = $('textarea', panel); if (prefill) { ta.value = prefill; } ta.focus(); }
  $('#aiFab').onclick = function () { buildAI(); panel.hidden = !panel.hidden; if (!panel.hidden) { setSidebarOpen(false); $('textarea', panel).focus(); } };

  /* ---------- Router ---------- */
  function route() {
    var hash = location.hash.replace(/^#/, '') || '/', parts = hash.split('/').filter(Boolean);
    var key = '#' + hash;
    renderSidebar(parts[0] === 'lesson' ? '#/lesson/' + parts[1] : (parts[0] === 'practice' ? '#/practice' : (parts[0] === 'reading' ? '#/reading' : (parts[0] === 'problems' ? '#/problems' : key))));
    var p = parts[0];
    if (dockEl && layoutRoot) {
      var showDock = (p === 'lesson' && !!lessonById(parts[1]));
      dockEl.hidden = !showDock;
      if (resizerEl) resizerEl.hidden = !showDock;
      layoutRoot.classList.toggle('has-dock', showDock);
      if (!showDock) dockEl.innerHTML = '';
      if ($('#focusBtn')) $('#focusBtn').hidden = !showDock;
    }
    if (!p) pageHome();
    else if (p === 'search') pageSearch();
    else if (p === 'lesson') pageLesson(parts[1]);
    else if (p === 'practice') pagePractice(parts[1]);
    else if (p === 'cheatsheet') pageCheat();
    else if (p === 'mindset') pageMindset();
    else if (p === 'resources') pageResources();
    else if (p === 'own') pageOwn();
    else if (p === 'reading') pageReading(parts[1]);
    else if (p === 'problems') pageProblems(parts[1]);
    else if (p === 'final') pageFinal();
    else if (p === 'videos') pageVideos();
    else if (p === 'publish') pagePublish();
    else page404();
    enhance(view);
    document.title = ((view.querySelector('h1') || {}).textContent || 'Linux Khởi Đầu') + ' – Linux Khởi Đầu';
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
