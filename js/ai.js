/* Trợ lý AI (TÙY CHỌN).
 * Gọi trực tiếp Gemini API từ trình duyệt bằng API key của BẠN (lưu trong localStorage của trình duyệt này,
 * không gửi đến máy chủ nào khác ngoài Google). Không có key → trang vẫn học bình thường.
 * Lấy key miễn phí: https://aistudio.google.com/apikey
 */
(function () {
  var KEY = 'lh_gemini_key', MODEL = 'lh_gemini_model', DEFAULT_MODEL = 'gemini-3.8-flash';
  var FALLBACK_MODELS = [
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-latest',
    'gemini-3.8-pro',
    'gemini-2.5-pro'
  ];

  var SYSTEM = [
    'Bạn là "Gia sư Linux" cho người MỚI BẮT ĐẦU, trả lời bằng tiếng Việt, ngắn gọn, thân thiện.',
    'Phương pháp: (1) hỏi lại/gợi ý để người học tự suy nghĩ trước khi đưa đáp án đầy đủ; (2) giải thích LÝ DO của từng lệnh, từng tùy chọn;',
    '(3) khi người học dán lỗi, hướng dẫn cách ĐỌC lỗi và tự khoanh vùng nguyên nhân; (4) luôn cảnh báo lệnh nguy hiểm (rm -rf, chmod 777, dd, mkfs...) và khuyên thử trong máy ảo;',
    '(5) ưu tiên ví dụ cho họ Red Hat (CentOS/Rocky/Alma, dnf) nhưng nêu khác biệt với Ubuntu/Debian (apt) khi cần; (6) code đặt trong khối ```bash.',
    'Nếu câu hỏi không liên quan đến Linux/lập trình/học tập thì nhẹ nhàng đưa về chủ đề học.'
  ].join('\n');

  var history = [];
  var cachedModels = null;

  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function md(text) {
    var parts = String(text || '').split(/```/), out = '';
    parts.forEach(function (p, i) {
      if (i % 2) { out += '<pre><code>' + esc(p.replace(/^[a-zA-Z0-9_+-]*\r?\n/, '')) + '</code></pre>'; }
      else {
        var html = esc(p)
          .replace(/^###\s+(.+)$/gm, '<b>$1</b>')
          .replace(/^[*-]\s+(.+)$/gm, '• $1')
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
          .replace(/\n/g, '<br>');
        out += html;
      }
    });
    return out;
  }

  function parseJsonSafe(r) {
    return r.text().then(function (raw) {
      try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    });
  }

  function uniq(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) {
      var k = String(x || '').replace(/^models\//, '').trim();
      if (k && !seen[k]) { seen[k] = true; out.push(k); }
    });
    return out;
  }

  function callModel(key, mName, contents) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mName) + ':generateContent';
    var controller = new AbortController();
    var timeoutId = setTimeout(function () { controller.abort(); }, 22000);

    return fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: contents,
        generationConfig: { temperature: 0.5, maxOutputTokens: 1200 }
      })
    }).then(function (r) {
      clearTimeout(timeoutId);
      return parseJsonSafe(r).then(function (j) {
        if (!r.ok) {
          var msg = (j && j.error && j.error.message) || ('HTTP ' + r.status);
          var err = new Error(msg);
          err.status = r.status;
          err.model = mName;
          throw err;
        }
        var t = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts
          ? j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('') : '';
        if (!t) {
          var emptyErr = new Error('AI không trả về nội dung. Hãy thử diễn đạt lại.');
          emptyErr.noRetry = true;
          throw emptyErr;
        }
        return { text: t, model: mName };
      });
    }).catch(function (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        var toErr = new Error('Yêu cầu mất quá 22 giây chưa phản hồi (' + mName + ').');
        toErr.retryable = true;
        throw toErr;
      }
      throw err;
    });
  }

  function shouldFallback(err) {
    if (!err || err.noRetry) return false;
    var m = String(err.message || '').toLowerCase();
    if (err.status === 401 || err.status === 403 || /api key not valid|invalid api key|permission_denied/.test(m)) {
      return false;
    }
    return err.retryable || err.status === 404 || err.status === 429 || err.status === 503 || err.status === 500 ||
      /not found|no longer available|not supported|high demand|overloaded|resource_exhausted|quota|try again|unavailable/.test(m);
  }

  var AI = {
    md: md,
    hasKey: function () { return !!localStorage.getItem(KEY); },
    getKey: function () { return localStorage.getItem(KEY) || ''; },
    setKey: function (k) { cachedModels = null; if (k) localStorage.setItem(KEY, k.trim()); else localStorage.removeItem(KEY); },
    getModel: function () {
      var saved = (localStorage.getItem(MODEL) || '').replace(/^models\//, '').trim();
      if (!saved || /^gemini-(1\.[05]|2\.0|2\.5-flash)/i.test(saved)) return DEFAULT_MODEL;
      return saved;
    },
    setModel: function (m) { localStorage.setItem(MODEL, (m || DEFAULT_MODEL).replace(/^models\//, '').trim()); },
    reset: function () { history = []; },
    discoverModels: function () {
      var key = AI.getKey();
      if (!key) return Promise.resolve({ models: FALLBACK_MODELS.slice(), live: false, error: 'Chưa có API key.' });
      if (cachedModels && cachedModels.length) return Promise.resolve({ models: cachedModels.slice(), live: true, error: null });
      var controller = new AbortController();
      var timeoutId = setTimeout(function () { controller.abort(); }, 12000);
      return fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        signal: controller.signal,
        headers: { 'x-goog-api-key': key }
      }).then(function (r) {
        clearTimeout(timeoutId);
        return parseJsonSafe(r).then(function (j) {
          if (!r.ok) {
            var msg = (j && j.error && j.error.message) || ('HTTP ' + r.status);
            return { models: FALLBACK_MODELS.slice(), live: false, error: msg };
          }
          if (!j || !Array.isArray(j.models)) return { models: FALLBACK_MODELS.slice(), live: false, error: 'Phản hồi danh sách model không hợp lệ.' };
          var names = j.models.filter(function (m) {
            var n = String(m.name || '');
            var okMethod = Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.indexOf('generateContent') >= 0;
            var isText = /^models\/gemini/i.test(n) && !/embedding|imagen|veo|tts|audio|vision|aqa|robotics|computer-use|learnlm/i.test(n);
            return okMethod && isText;
          }).map(function (m) { return m.name.replace(/^models\//, ''); });
          names.sort(function (a, b) {
            var rank = function (m) {
              if (/^gemini-3\.8-flash$/.test(m)) return 0;
              if (/^gemini-3\.6-flash$/.test(m)) return 1;
              if (/^gemini-3\.5-flash-lite$/.test(m)) return 2;
              if (/flash/.test(m)) return 3;
              return 4;
            };
            return rank(a) - rank(b) || b.localeCompare(a);
          });
          cachedModels = uniq(names.concat(FALLBACK_MODELS));
          return { models: cachedModels.slice(), live: true, error: null };
        });
      }).catch(function (err) {
        clearTimeout(timeoutId);
        var msg = err && err.name === 'AbortError' ? 'Hết thời gian chờ (12 giây).' : (err && err.message ? err.message : 'Lỗi kết nối mạng.');
        return { models: FALLBACK_MODELS.slice(), live: false, error: msg };
      });
    },
    listModels: function () {
      return AI.discoverModels().then(function (r) { return r.models; });
    },
    ask: function (question, context) {
      var key = AI.getKey();
      if (!key) return Promise.reject(new Error('NO_KEY'));
      var text = context ? '[Ngữ cảnh: ' + context + ']\n' + question : question;
      history.push({ role: 'user', parts: [{ text: text }] });
      if (history.length > 20) {
        history = history.slice(-20);
        if (history[0] && history[0].role === 'model') history.shift();
      }

      var preferred = AI.getModel().replace(/^models\//, '');
      var initialCands = uniq([preferred].concat(cachedModels || FALLBACK_MODELS));

      function tryChain(cands, idx, discovered) {
        if (idx >= cands.length) {
          if (!discovered) {
            return AI.listModels().then(function (more) {
              var extra = more.filter(function (m) { return cands.indexOf(m) < 0; });
              if (extra.length) return tryChain(cands.concat(extra), idx, true);
              throw new Error('Các mô hình Gemini hiện đang quá tải hoặc không khả dụng với khóa này.');
            });
          }
          throw new Error('Không gọi được mô hình nào khả dụng.');
        }
        var mName = cands[idx];
        return callModel(key, mName, history).then(function (res) {
          history.push({ role: 'model', parts: [{ text: res.text }] });
          if (res.model !== preferred) {
            AI.setModel(res.model);
          }
          return res.text;
        }).catch(function (err) {
          if (shouldFallback(err) && (idx + 1 < cands.length || !discovered)) {
            return tryChain(cands, idx + 1, discovered).catch(function (err2) {
              throw (!shouldFallback(err2) ? err2 : err);
            });
          }
          throw err;
        });
      }

      return tryChain(initialCands, 0, !!cachedModels).catch(function (err) {
        history.pop();
        throw err;
      });
    }
  };
  window.AI = AI;
})();
