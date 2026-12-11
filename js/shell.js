/* Terminal giả lập Linux (chạy hoàn toàn trên trình duyệt, KHÔNG đụng tới máy thật).
 * Hỗ trợ: pwd ls cd mkdir rmdir touch cat echo cp mv rm chmod chown ln umask file
 *         head tail wc grep sort uniq diff find tar df du free ps pgrep
 *         systemctl journalctl sudo whoami id groups ip ss hostnamectl nmcli firewall-cmd ping
 *         gcc make gdb bash date uname clear history help man
 *         + pipe (|) + chuỗi lệnh (&&, ||, ;) + redirect (> >> 2>/dev/null 2>&1) + glob (*, ?)
 */
(function (root) {
  'use strict';

  var HOME = '/home/hocvien';
  var NOW = 'Nov  2 12:00';

  function dir(children, mode) { return { type: 'dir', mode: mode == null ? 0o755 : mode, children: children || {} }; }
  function file(content, mode) { return { type: 'file', mode: mode == null ? 0o644 : mode, content: content || '' }; }

  function defaultTree() {
    return dir({
      home: dir({
        hocvien: dir({
          'ghichu.txt': file('Hom nay hoc Linux.\nTerminal that ra rat logic.\n'),
          Documents: dir({ 'baocao.txt': file('Bao cao tuan 1\n') }),
          Downloads: dir({}),
          code: dir({
            'hello.c': file('#include <stdio.h>\n\nint main(int argc, char *argv[]) {\n    if (argc > 1) {\n        printf("Xin chao %s!\\n", argv[1]);\n    } else {\n        printf("Xin chao Linux C!\\n");\n    }\n    return 0;\n}\n'),
            'thread_demo.c': file('#include <stdio.h>\n#include <pthread.h>\n\nlong dem = 0;\npthread_mutex_t khoa = PTHREAD_MUTEX_INITIALIZER;\n\nvoid *tang_dem(void *arg) {\n    for (int i = 0; i < 100000; i++) {\n        pthread_mutex_lock(&khoa);\n        dem++;\n        pthread_mutex_unlock(&khoa);\n    }\n    return NULL;\n}\n\nint main(void) {\n    pthread_t t1, t2;\n    pthread_create(&t1, NULL, tang_dem, NULL);\n    pthread_create(&t2, NULL, tang_dem, NULL);\n    pthread_join(t1, NULL);\n    pthread_join(t2, NULL);\n    printf("Tong cuoi cung = %ld (an toan nho mutex)\\n", dem);\n    return 0;\n}\n'),
            Makefile: file('CC = gcc\nCFLAGS = -Wall -Wextra -g\n\nall: hello thread_demo\n\nhello: hello.c\n\t$(CC) $(CFLAGS) hello.c -o hello\n\nthread_demo: thread_demo.c\n\t$(CC) $(CFLAGS) -pthread thread_demo.c -o thread_demo\n\nclean:\n\trm -f hello thread_demo *.o\n')
          }),
          '.cauhinh': file('an=1\n')
        })
      }),
      etc: dir({
        hostname: file('linux-lab\n'),
        hosts: file('127.0.0.1   localhost\n192.168.1.50 linux-lab\n'),
        'resolv.conf': file('nameserver 8.8.8.8\nnameserver 1.1.1.1\n'),
        passwd: file('root:x:0:0:root:/root:/bin/bash\nhocvien:x:1000:1000:Hoc Vien:/home/hocvien:/bin/bash\n'),
        group: file('root:x:0:\nwheel:x:10:hocvien\nhocvien:x:1000:\n'),
        nginx: dir({ 'nginx.conf': file('worker_processes auto;\nhttp { server { listen 80; } }\n') })
      }),
      var: dir({
        log: dir({
          messages: file('Nov  2 10:00:01 linux-lab systemd[1]: Started OpenSSH server daemon.\nNov  2 10:05:12 linux-lab nginx[1120]: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)\nNov  2 10:05:12 linux-lab systemd[1]: nginx.service: Failed with result \'exit-code\'.\n'),
          'secure.log': file('Nov  2 09:50:11 linux-lab sshd[982]: Accepted publickey for hocvien from 192.168.1.10 port 51234 ssh2\n')
        })
      }),
      tmp: dir({})
    });
  }

  function defaultServices() {
    return {
      sshd: { active: true, enabled: true, pid: 982, desc: 'OpenSSH server daemon', logs: [
        'Nov 02 09:50:00 linux-lab systemd[1]: Starting OpenSSH server daemon...',
        'Nov 02 09:50:01 linux-lab sshd[982]: Server listening on 0.0.0.0 port 22.',
        'Nov 02 09:50:01 linux-lab systemd[1]: Started OpenSSH server daemon.'
      ] },
      nginx: { active: true, enabled: true, pid: 1120, desc: 'The nginx HTTP and reverse proxy server', logs: [
        'Nov 02 10:00:00 linux-lab systemd[1]: Starting The nginx HTTP and reverse proxy server...',
        'Nov 02 10:00:01 linux-lab systemd[1]: Started The nginx HTTP and reverse proxy server.'
      ] },
      crond: { active: true, enabled: true, pid: 740, desc: 'Command Scheduler', logs: [
        'Nov 02 09:00:00 linux-lab systemd[1]: Started Command Scheduler.'
      ] },
      firewalld: { active: true, enabled: true, pid: 650, desc: 'firewalld - dynamic firewall daemon', logs: [
        'Nov 02 09:00:00 linux-lab systemd[1]: Started firewalld - dynamic firewall daemon.'
      ] }
    };
  }

  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  function modeStr(node) {
    var s = node.symlink ? 'l' : (node.type === 'dir' ? 'd' : '-');
    for (var i = 2; i >= 0; i--) {
      var b = (node.mode >> (i * 3)) & 7;
      s += (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-');
    }
    return s;
  }

  function readSubst(line, start) {
    var j = start + 2, depth = 1, iq = null;
    while (j < line.length && depth > 0) {
      var ch = line[j];
      if (iq) {
        if (ch === iq) iq = null;
      } else {
        if (ch === "'" || ch === '"') iq = ch;
        else if (ch === '(') depth++;
        else if (ch === ')') depth--;
      }
      j++;
    }
    return { end: j, closed: depth === 0 };
  }

  function tokenize(line) {
    var toks = [], parts = [], cur = '', has = false, q = null;
    function flushPart() {
      if (cur || q) { parts.push({ v: cur, qtype: q }); cur = ''; }
    }
    function push() {
      if (has) {
        flushPart();
        var full = parts.map(function (p) { return p.v; }).join('');
        var anyQuoted = parts.some(function (p) { return !!p.qtype; });
        var firstQ = (parts[0] && parts[0].qtype) || null;
        toks.push({ t: 'w', v: full, parts: parts, quoted: anyQuoted, qtype: firstQ });
      }
      parts = []; cur = ''; has = false;
    }
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (q) {
        if (q === '"' && c === '\\' && (line[i + 1] === '"' || line[i + 1] === '\\')) {
          cur += line[i + 1];
          i++;
          continue;
        }
        if (q === '"' && c === '$' && line[i + 1] === '(') {
          var subQ = readSubst(line, i);
          if (!subQ.closed) return { error: 'unexpected EOF while looking for matching `)\'' };
          cur += line.slice(i, subQ.end);
          i = subQ.end - 1;
          continue;
        }
        if (c === q) { flushPart(); q = null; }
        else { cur += c; }
        continue;
      }
      if (c === '#' && !has) { break; }
      if (c === '$' && line[i + 1] === '(') {
        var subU = readSubst(line, i);
        if (!subU.closed) return { error: 'unexpected EOF while looking for matching `)\'' };
        cur += line.slice(i, subU.end);
        i = subU.end - 1;
        has = true;
        continue;
      }
      if (c === '"' || c === "'") {
        if (cur) { parts.push({ v: cur, qtype: null }); cur = ''; }
        q = c; has = true; continue;
      }
      if (c === ' ' || c === '\t') { push(); continue; }
      if (c === ';') { push(); toks.push({ t: 'sep', v: ';' }); continue; }
      if (c === '&' && line[i + 1] === '&') { push(); toks.push({ t: 'sep', v: '&&' }); i++; continue; }
      if (c === '|') {
        push();
        if (line[i + 1] === '|') { toks.push({ t: 'sep', v: '||' }); i++; }
        else { toks.push({ t: 'op', v: '|' }); }
        continue;
      }
      if (c === '2' && line[i + 1] === '>' && !has) {
        if (line.slice(i, i + 4) === '2>&1') { toks.push({ t: 'op', v: '2>&1' }); i += 3; continue; }
        if (line.slice(i, i + 11) === '2>/dev/null') { toks.push({ t: 'op', v: '2>/dev/null' }); i += 10; continue; }
      }
      if (c === '>') {
        push();
        if (line[i + 1] === '>') { toks.push({ t: 'op', v: '>>' }); i++; } else { toks.push({ t: 'op', v: '>' }); }
        continue;
      }
      cur += c; has = true;
    }
    if (q) { return { error: 'unexpected EOF while looking for matching quote' }; }
    push();
    return { toks: toks };
  }

  function Shell(tree, opts) {
    opts = opts || {};
    this.root = tree || defaultTree();
    this.home = opts.home || HOME;
    this.cwd = opts.cwd || this.home;
    this.user = opts.user || 'hocvien';
    this.host = opts.host || 'linux-lab';
    this.services = opts.services ? deepClone(opts.services) : defaultServices();
    this.asRoot = false;
    this.umaskVal = 0o022;
    this.firewall = { active: true, zone: 'public', services: ['ssh', 'http'] };
    this.history = [];
    this.lastCode = 0;
    this.vars = Object.create(null);
    this._scriptArgs = null;
    this._scriptName = null;
    this._subDepth = 0;
  }

  Shell.defaultTree = defaultTree;
  Shell.defaultServices = defaultServices;
  Shell.dir = dir;
  Shell.file = file;
  Shell.clone = deepClone;

  var P = Shell.prototype;

  P.abs = function (p) {
    if (p === '~' || p.indexOf('~/') === 0) p = this.home + p.slice(1);
    if (p[0] !== '/') p = this.cwd + '/' + p;
    var parts = [];
    p.split('/').forEach(function (s) {
      if (!s || s === '.') return;
      if (s === '..') parts.pop(); else parts.push(s);
    });
    return '/' + parts.join('/');
  };

  P.get = function (abs) {
    var n = this.root;
    if (abs === '/') return n;
    var segs = abs.slice(1).split('/');
    for (var i = 0; i < segs.length; i++) {
      if (n.type !== 'dir' || !Object.prototype.hasOwnProperty.call(n.children, segs[i])) return null;
      n = n.children[segs[i]];
    }
    return n;
  };

  // Kiểm tra quyền đi qua (x) trên các thư mục cha
  P.canTraverse = function (abs) {
    if (this.asRoot) return true;
    var n = this.root;
    if (!(n.mode & 0o100)) return false;
    if (abs === '/') return true;
    var segs = abs.slice(1).split('/');
    for (var i = 0; i < segs.length - 1; i++) {
      n = n.children[segs[i]];
      if (!n || n.type !== 'dir') return true;
      if (!(n.mode & 0o100)) return false;
    }
    return true;
  };

  P.canRead = function (n) { return this.asRoot || !!(n.mode & 0o400); };
  P.canWrite = function (n) { return this.asRoot || !!(n.mode & 0o200); };
  P.canExec = function (n) { return this.asRoot || !!(n.mode & 0o100); };

  P.split = function (abs) {
    var i = abs.lastIndexOf('/');
    return { dir: i === 0 ? '/' : abs.slice(0, i), name: abs.slice(i + 1) };
  };
  P.prompt = function () {
    var d = this.cwd === this.home ? '~' : (this.cwd.indexOf(this.home + '/') === 0 ? '~' + this.cwd.slice(this.home.length) : this.cwd);
    return this.user + '@' + this.host + ':' + d + '$ ';
  };
  P.readFile = function (path) { var n = this.get(this.abs(path)); return n && n.type === 'file' ? n.content : null; };
  P.readUserFile = function (path, cmdName) {
    var a = this.abs(path);
    if (!this.canTraverse(a)) return { err: cmdName + ': ' + path + ': Permission denied\n' };
    var n = this.get(a);
    if (!n) return { err: cmdName + ': ' + path + ': No such file or directory\n' };
    if (n.symlink) {
      var sp = this.split(a);
      var targetAbs = n.symlink[0] === '/' ? this.abs(n.symlink) : this.abs(sp.dir + '/' + n.symlink);
      var tn = this.get(targetAbs);
      if (!tn) return { err: cmdName + ': ' + path + ': No such file or directory\n' };
      n = tn;
    }
    if (n.type === 'dir') return { err: cmdName + ': ' + path + ': Is a directory\n' };
    if (!this.canRead(n)) return { err: cmdName + ': ' + path + ': Permission denied\n' };
    return { content: n.content };
  };
  P.getVar = function (k) {
    if (k === '?') return String(this.lastCode);
    if (k === 'HOME') return Object.prototype.hasOwnProperty.call(this.vars, 'HOME') ? this.vars.HOME : this.home;
    if (k === 'USER') return this.asRoot ? 'root' : (Object.prototype.hasOwnProperty.call(this.vars, 'USER') ? this.vars.USER : this.user);
    if (k === 'PWD') return this.cwd;
    if (k === '#') return String(this._scriptArgs ? this._scriptArgs.length : 0);
    if (k === '@' || k === '*') return (this._scriptArgs || []).join(' ');
    if (k === '0') return this._scriptName || 'bash';
    if (/^\d+$/.test(k)) {
      var idx = parseInt(k, 10) - 1;
      return (this._scriptArgs && idx >= 0 && idx < this._scriptArgs.length) ? this._scriptArgs[idx] : '';
    }
    return Object.prototype.hasOwnProperty.call(this.vars, k) ? this.vars[k] : '';
  };

  P.evalArith = function (expr) {
    var self = this;
    var s = expr.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*|\d+)\}|\$([A-Za-z_][A-Za-z0-9_]*|\d+)|([A-Za-z_][A-Za-z0-9_]*)/g, function (m, b, d, bare) {
      var raw = self.getVar(b || d || bare);
      return /^-?\d+$/.test(raw.trim()) ? raw.trim() : '0';
    });
    var pos = 0;
    function skip() { while (pos < s.length && /\s/.test(s[pos])) pos++; }
    function parseExpr() {
      var v = parseTerm();
      while (true) {
        skip();
        if (s[pos] === '+') { pos++; v += parseTerm(); }
        else if (s[pos] === '-') { pos++; v -= parseTerm(); }
        else break;
      }
      return v;
    }
    function parseTerm() {
      var v = parseFactor();
      while (true) {
        skip();
        if (s[pos] === '*') { pos++; v *= parseFactor(); }
        else if (s[pos] === '/') { pos++; var d = parseFactor(); v = d ? Math.trunc(v / d) : 0; }
        else if (s[pos] === '%') { pos++; var m = parseFactor(); v = m ? (v % m) : 0; }
        else break;
      }
      return v;
    }
    function parseFactor() {
      skip();
      if (s[pos] === '+') { pos++; return parseFactor(); }
      if (s[pos] === '-') { pos++; return -parseFactor(); }
      if (s[pos] === '(') {
        pos++;
        var v = parseExpr();
        skip();
        if (s[pos] === ')') pos++;
        return v;
      }
      var m = /^\d+/.exec(s.slice(pos));
      if (m) { pos += m[0].length; return parseInt(m[0], 10); }
      return 0;
    }
    return String(parseExpr());
  };

  P.expandVars = function (s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (s[i] !== '$') { out += s[i]; continue; }
      var nxt = s[i + 1];
      if (nxt === '(') {
        var sub = readSubst(s, i);
        if (!sub.closed) { out += s.slice(i); break; }
        if (s[i + 2] === '(' && s[sub.end - 2] === ')') {
          out += this.evalArith(s.slice(i + 3, sub.end - 2));
        } else {
          var inner = s.slice(i + 2, sub.end - 1);
          if (this._subDepth < 5) {
            this._subDepth++;
            try {
              var sr = this.run(inner, { noHistory: true });
              out += (sr.out || '').replace(/\n+$/, '');
            } finally {
              this._subDepth--;
            }
          }
        }
        i = sub.end - 1;
        continue;
      }
      if (nxt === '{') {
        var close = s.indexOf('}', i + 2);
        if (close > i + 2) {
          out += this.getVar(s.slice(i + 2, close));
          i = close;
          continue;
        }
      }
      if (nxt === '?' || nxt === '#' || nxt === '@' || nxt === '*' || (nxt >= '0' && nxt <= '9')) {
        out += this.getVar(nxt);
        i++;
        continue;
      }
      if (nxt && /[A-Za-z_]/.test(nxt)) {
        var m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i + 1));
        out += this.getVar(m[0]);
        i += m[0].length;
        continue;
      }
      out += '$';
    }
    return out;
  };
  P.expandToken = function (t) {
    var self = this;
    if (t.parts && t.parts.length) {
      return t.parts.map(function (p) { return p.qtype === "'" ? p.v : self.expandVars(p.v); }).join('');
    }
    return t.qtype === "'" ? t.v : this.expandVars(t.v);
  };
  P.exists = function (path) { return !!this.get(this.abs(path)); };
  P.node = function (path) { return this.get(this.abs(path)); };

  // glob: chỉ hỗ trợ ở phần cuối của đường dẫn
  P.glob = function (arg) {
    if (!/[*?]/.test(arg)) return [arg];
    var i = arg.lastIndexOf('/');
    var dpart = i >= 0 ? arg.slice(0, i + 1) : '';
    var pat = i >= 0 ? arg.slice(i + 1) : arg;
    var dAbs = this.abs(dpart || '.');
    if (!this.canTraverse(dAbs)) return [arg];
    var dn = this.get(dAbs);
    if (!dn || dn.type !== 'dir' || !this.canRead(dn) || !this.canExec(dn)) return [arg];
    var re = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    var out = Object.keys(dn.children).sort().filter(function (n) {
      return re.test(n) && (n[0] !== '.' || pat[0] === '.');
    }).map(function (n) { return dpart + n; });
    return out.length ? out : [arg];
  };

  function splitLogicalLines(src) {
    if (src.indexOf('\n') < 0) return [src];
    var out = [], cur = '', q = null;
    for (var i = 0; i < src.length; i++) {
      var c = src[i];
      if (q) {
        if (q === '"' && c === '\\' && (src[i + 1] === '"' || src[i + 1] === '\\')) {
          cur += c + src[i + 1]; i++; continue;
        }
        if (c === q) q = null;
        cur += c; continue;
      }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === '$' && src[i + 1] === '(') {
        var sub = readSubst(src, i);
        if (sub.closed) { cur += src.slice(i, sub.end); i = sub.end - 1; continue; }
      }
      if (c === '\r') continue;
      if (c === '\n') { out.push(cur); cur = ''; continue; }
      cur += c;
    }
    if (cur) out.push(cur);
    return out;
  }

  P.run = function (line, opts) {
    var trimmed = line.trim();
    if (!trimmed || trimmed[0] === '#') return { out: '', err: '', code: 0 };
    var logical = splitLogicalLines(line);
    if (logical.length > 1) {
      if (!(opts && opts.noHistory)) this.history.push(trimmed);
      var mOut = '', mErr = '', mCode = 0, mClear = false;
      for (var li = 0; li < logical.length; li++) {
        var sub = logical[li].trim();
        if (!sub || sub[0] === '#') continue;
        var lr = this.run(sub, { noHistory: true });
        if (lr.clear) { mOut = ''; mErr = ''; mClear = true; }
        mOut += lr.out || '';
        mErr += lr.err || '';
        mCode = lr.code || 0;
        if (lr.exit) return { out: mOut, err: mErr, code: mCode, clear: mClear, exit: true };
      }
      return { out: mOut, err: mErr, code: mCode, clear: mClear };
    }
    line = trimmed;
    if (!(opts && opts.noHistory)) this.history.push(line);
    var tk = tokenize(line);
    if (tk.error) { this.lastCode = 2; return { out: '', err: 'bash: ' + tk.error + '\n', code: 2 }; }

    // Tách theo ; && ||
    var chains = [], curTokens = [], lastSep = null;
    tk.toks.forEach(function (t) {
      if (t.t === 'sep') {
        chains.push({ sep: lastSep, toks: curTokens });
        curTokens = [];
        lastSep = t.v;
      } else {
        curTokens.push(t);
      }
    });
    if (curTokens.length || lastSep) chains.push({ sep: lastSep, toks: curTokens });

    var totalOut = '', totalErr = '', lastCode = 0, didClear = false, didExit = false;
    for (var c = 0; c < chains.length; c++) {
      var item = chains[c];
      if (!item.toks.length) continue;
      if (item.sep === '&&' && lastCode !== 0) continue;
      if (item.sep === '||' && lastCode === 0) continue;
      var res = this.runPipeline(item.toks);
      if (res.clear) { totalOut = ''; totalErr = ''; didClear = true; }
      totalOut += res.out || '';
      totalErr += res.err || '';
      lastCode = res.code != null ? res.code : (res.err ? 1 : 0);
      this.lastCode = lastCode;
      if (res.exit) { didExit = true; break; }
    }
    return { out: totalOut, err: totalErr, code: lastCode, clear: didClear, exit: didExit };
  };

  P.execScript = function (path, requireExec, scriptArgs) {
    this._depth = (this._depth || 0) + 1;
    if (this._depth > 5) { this._depth--; return { out: '', err: 'bash: recursion depth exceeded\n', code: 1 }; }
    var prevArgs = this._scriptArgs, prevName = this._scriptName;
    this._scriptArgs = scriptArgs || [];
    this._scriptName = path;
    try {
      var a = this.abs(path);
      if (!this.canTraverse(a)) return { out: '', err: 'bash: ' + path + ': Permission denied\n', code: 126 };
      var n = this.get(a);
      if (!n) return { out: '', err: 'bash: ' + path + ': No such file or directory\n', code: 127 };
      if (n.type === 'dir') return { out: '', err: 'bash: ' + path + ': Is a directory\n', code: 126 };
      if (!this.canRead(n) || (requireExec && !this.canExec(n))) {
        return { out: '', err: 'bash: ' + path + ': Permission denied\n', code: 126 };
      }
      if (n.content.indexOf('#!c-bin:') === 0) {
        if (!requireExec) return { out: '', err: 'bash: ' + path + ': cannot execute binary file\n', code: 126 };
        var meta = {};
        try { meta = JSON.parse(n.content.slice(8)); } catch (e) {}
        if (meta.isThread) return { out: 'Tong cuoi cung = 200000 (an toan nho mutex)\n', err: '', code: 0 };
        if (meta.isHello) {
          var who = (scriptArgs && scriptArgs.length) ? scriptArgs[0] : '';
          return { out: who ? ('Xin chao ' + who + '!\n') : 'Xin chao Linux C!\n', err: '', code: 0 };
        }
        if (meta.prints && meta.prints.length) return { out: meta.prints.join(''), err: '', code: 0 };
        return { out: 'Chuong trinh C ket thuc voi ma thoat 0.\n', err: '', code: 0 };
      }
      var out = '', err = '', code = 0, didClear = false;
      var rawLines = n.content.split(/\r?\n/);
      for (var i = 0; i < rawLines.length; i++) {
        var s = rawLines[i].trim();
        if (!s || s[0] === '#') continue;
        var res = this.run(s, { noHistory: true });
        if (res.clear) { out = ''; err = ''; didClear = true; }
        out += res.out || '';
        err += res.err || '';
        code = res.code || 0;
        if (res.exit) break;
      }
      return { out: out, err: err, code: code, clear: didClear };
    } finally {
      this._scriptArgs = prevArgs;
      this._scriptName = prevName;
      this._depth--;
    }
  };

  function isAssignTok(t) {
    return t && t.t === 'w' && t.parts && t.parts.length && !t.parts[0].qtype && /^[A-Za-z_][A-Za-z0-9_]*=/.test(t.parts[0].v);
  }

  P.runPipeline = function (toks) {
    var segs = [[]];
    toks.forEach(function (t) { if (t.t === 'op' && t.v === '|') segs.push([]); else segs[segs.length - 1].push(t); });
    var stdin = null, errAll = '', out = '', code = 0;
    for (var s = 0; s < segs.length; s++) {
      var seg = segs[s], words = [], redir = null, errNull = false, mergeErr = false;
      if (seg.length && seg.every(isAssignTok)) {
        for (var ai = 0; ai < seg.length; ai++) {
          var av = this.expandToken(seg[ai]), eq = av.indexOf('=');
          this.vars[av.slice(0, eq)] = av.slice(eq + 1);
        }
        out = ''; code = 0; stdin = ''; continue;
      }
      for (var i = 0; i < seg.length; i++) {
        var t = seg[i];
        if (t.t === 'op') {
          if (t.v === '2>/dev/null') { errNull = true; continue; }
          if (t.v === '2>&1') { mergeErr = true; continue; }
          var nxt = seg[i + 1];
          if (!nxt || nxt.t !== 'w') return { out: '', err: "bash: syntax error near unexpected token `newline'\n", code: 2 };
          var rpath = this.expandToken(nxt);
          redir = { mode: t.v, path: rpath }; i++;
        } else {
          var val = this.expandToken(t);
          if (t.quoted) words.push(val);
          else Array.prototype.push.apply(words, this.glob(val));
        }
      }
      if (!words.length) return { out: '', err: "bash: syntax error near unexpected token `|'\n", code: 2 };
      var name = words[0], args = words.slice(1);
      var fn = this.cmds[name];
      var r;
      if (fn) {
        if (args.indexOf('--help') >= 0 && name !== 'echo' && name !== '[' && name !== 'test') r = this.cmds.man.call(this, [name]);
        else r = fn.call(this, args, stdin) || { out: '' };
      } else if (name.indexOf('/') >= 0) {
        r = this.execScript(name, true, args);
      } else {
        r = { out: '', err: name + ': command not found\n', code: 127 };
      }
      var segErr = r.err || '';
      out = r.out || '';
      code = r.code != null ? r.code : (segErr ? 1 : 0);
      if (errNull) segErr = '';
      else if (mergeErr && segErr) { out += segErr; segErr = ''; }
      errAll += segErr;
      if (r.clear) return { out: '', err: errAll, clear: true, code: 0 };
      if (r.exit) return { out: out, err: errAll, code: code, exit: true };
      if (redir) {
        if (redir.path === '/dev/null') { out = ''; }
        else {
          var w = this.writeFile(redir.path, out, redir.mode === '>>');
          if (w) { errAll += w; code = 1; }
          out = '';
        }
      }
      stdin = out;
    }
    return { out: out, err: errAll, code: code };
  };

  P.writeFile = function (path, content, append) {
    var a = this.abs(path), sp = this.split(a), pd = this.get(sp.dir);
    if (!this.canTraverse(a)) return 'bash: ' + path + ': Permission denied\n';
    if (!pd || pd.type !== 'dir') return 'bash: ' + path + ': No such file or directory\n';
    var ex = pd.children[sp.name];
    if (ex && ex.type === 'dir') return 'bash: ' + path + ': Is a directory\n';
    if (ex && !this.canWrite(ex)) return 'bash: ' + path + ': Permission denied\n';
    if (!ex && !this.canWrite(pd)) return 'bash: ' + path + ': Permission denied\n';
    if (ex) ex.content = append ? ex.content + content : content;
    else pd.children[sp.name] = file(content);
    return '';
  };

  function lines(text) { var a = text.split('\n'); if (a[a.length - 1] === '') a.pop(); return a; }
  function opts(args) {
    var flags = {}, rest = [], endOpts = false;
    args.forEach(function (a) {
      if (!endOpts && a === '--') { endOpts = true; return; }
      if (!endOpts && a.length > 1 && a[0] === '-' && !/^-\d+$/.test(a)) {
        if (a[1] === '-') flags[a.slice(2)] = true;
        else a.slice(1).split('').forEach(function (c) { flags[c] = true; });
      } else rest.push(a);
    });
    return { f: flags, a: rest };
  }

  function copyNode(n) { return deepClone(n); }

  function calcSize(node) {
    if (node.type === 'file') return Math.max(1, node.content.length);
    var sum = 4096;
    Object.keys(node.children || {}).forEach(function (k) { sum += calcSize(node.children[k]); });
    return sum;
  }

  function humanSize(bytes) {
    if (bytes < 1024) return bytes + 'B';
    var kb = Math.ceil(bytes / 1024);
    if (kb < 1024) return kb + 'K';
    return (kb / 1024).toFixed(1) + 'M';
  }

  P.cmds = {
    pwd: function () { return { out: this.cwd + '\n' }; },
    whoami: function () { return { out: (this.asRoot ? 'root' : this.user) + '\n' }; },
    id: function () {
      if (this.asRoot) return { out: 'uid=0(root) gid=0(root) groups=0(root)\n' };
      return { out: 'uid=1000(' + this.user + ') gid=1000(' + this.user + ') groups=1000(' + this.user + '),10(wheel)\n' };
    },
    date: function (a) {
      if (a[0] && a[0][0] === '+') {
        var s = a[0].slice(1).replace(/%Y/g, '2026').replace(/%m/g, '11').replace(/%d/g, '02').replace(/%H/g, '12').replace(/%M/g, '00').replace(/%S/g, '00');
        return { out: s + '\n' };
      }
      return { out: 'Mon Nov  2 12:00:00 +07 2026\n' };
    },
    uname: function (a) { return { out: a.indexOf('-a') >= 0 ? 'Linux linux-lab 6.1.0 #1 SMP x86_64 GNU/Linux\n' : 'Linux\n' }; },
    clear: function () { return { clear: true }; },
    echo: function (a) { return { out: a.join(' ') + '\n' }; },
    type: function (a) {
      if (!a.length) return { err: 'usage: type name\n', code: 1 };
      var builtins = ['cd', 'pwd', 'echo', 'type', 'help', 'true', 'false', 'test', '[', 'exit'];
      var out = '', err = '', self = this;
      a.forEach(function (n) {
        if (builtins.indexOf(n) >= 0) out += n + ' is a shell builtin\n';
        else if (self.cmds[n]) out += n + ' is /usr/bin/' + n + '\n';
        else err += 'bash: type: ' + n + ': not found\n';
      });
      return { out: out, err: err, code: err ? 1 : 0 };
    },
    true: function () { return { out: '', code: 0 }; },
    false: function () { return { out: '', code: 1 }; },
    exit: function (a) {
      var code = a.length && /^\d+$/.test(a[0]) ? (parseInt(a[0], 10) & 255) : this.lastCode;
      return { out: '', code: code, exit: true };
    },
    test: function (a) {
      var self = this;
      function evalExpr(expr) {
        if (!expr.length) return false;
        if (expr[0] === '!') { var sub = evalExpr(expr.slice(1)); return sub === null ? null : !sub; }
        if (expr.length === 1) return expr[0].length > 0;
        if (expr.length === 2) {
          var op = expr[0], v = expr[1];
          if (op === '-z') return v.length === 0;
          if (op === '-n') return v.length > 0;
          var ab = self.abs(v);
          var n = self.canTraverse(ab) ? self.get(ab) : null;
          if (!n) return false;
          if (op === '-e') return true;
          if (op === '-f') return n.type === 'file';
          if (op === '-d') return n.type === 'dir';
          if (op === '-r') return self.canRead(n);
          if (op === '-w') return self.canWrite(n);
          if (op === '-x') return self.canExec(n);
          if (op === '-s') return n.type === 'file' && n.content.length > 0;
          return null;
        }
        if (expr.length === 3) {
          var l = expr[0], bop = expr[1], r = expr[2];
          if (bop === '=' || bop === '==') return l === r;
          if (bop === '!=') return l !== r;
          var li = parseInt(l, 10), ri = parseInt(r, 10);
          if (/^-?\d+$/.test(l) && /^-?\d+$/.test(r)) {
            if (bop === '-eq') return li === ri;
            if (bop === '-ne') return li !== ri;
            if (bop === '-gt') return li > ri;
            if (bop === '-ge') return li >= ri;
            if (bop === '-lt') return li < ri;
            if (bop === '-le') return li <= ri;
          }
          return null;
        }
        return null;
      }
      var res = evalExpr(a);
      if (res === null) return { err: 'bash: test: invalid expression\n', code: 2 };
      return { out: '', code: res ? 0 : 1 };
    },
    '[': function (a) {
      if (!a.length || a[a.length - 1] !== ']') return { err: "bash: [: missing `]'\n", code: 2 };
      return this.cmds.test.call(this, a.slice(0, -1));
    },

    sudo: function (args, stdin) {
      if (!args.length) return { err: 'usage: sudo command [args...]\n', code: 1 };
      var fn = this.cmds[args[0]];
      if (!fn) return { err: 'sudo: ' + args[0] + ': command not found\n', code: 127 };
      var prev = this.asRoot;
      this.asRoot = true;
      try { return fn.call(this, args.slice(1), stdin) || { out: '' }; }
      finally { this.asRoot = prev; }
    },

    cd: function (a) {
      var target = a[0] || '~';
      if (target === '-') target = this.prev || '~';
      var ab = this.abs(target), n = this.get(ab);
      if (!this.canTraverse(ab)) return { err: 'bash: cd: ' + target + ': Permission denied\n', code: 1 };
      if (!n) return { err: 'bash: cd: ' + target + ': No such file or directory\n', code: 1 };
      if (n.type !== 'dir') return { err: 'bash: cd: ' + target + ': Not a directory\n', code: 1 };
      if (!this.canExec(n)) return { err: 'bash: cd: ' + target + ': Permission denied\n', code: 1 };
      this.prev = this.cwd; this.cwd = ab; return {};
    },

    ls: function (args) {
      var o = opts(args), paths = o.a.length ? o.a : ['.'], out = '', err = '', fileItems = [], dirPaths = [], self = this;
      function fmt(name, n) {
        if (!o.f.l) return name;
        var size = n.type === 'file' ? (n.symlink ? n.symlink.length : n.content.length) : 4096;
        var szStr = o.f.h ? humanSize(size) : String(size);
        var ow = n.owner || self.user;
        var gr = n.group || self.user;
        return modeStr(n) + ' 1 ' + ow + ' ' + gr + ' ' + szStr.padStart(5) + ' ' + NOW + ' ' + name + (n.symlink ? ' -> ' + n.symlink : '');
      }
      paths.forEach(function (p) {
        var ab = self.abs(p);
        if (!self.canTraverse(ab)) { err += "ls: cannot access '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "ls: cannot access '" + p + "': No such file or directory\n"; return; }
        if (n.type === 'file' || o.f.d) { fileItems.push(fmt(p, n)); return; }
        dirPaths.push({ p: p, n: n });
      });
      if (fileItems.length) {
        out += fileItems.join(o.f.l ? '\n' : '  ') + '\n';
      }
      dirPaths.forEach(function (d, idx) {
        var p = d.p, n = d.n;
        if (!self.canRead(n)) { err += "ls: cannot open directory '" + p + "': Permission denied\n"; return; }
        if (paths.length > 1) out += (fileItems.length || idx ? '\n' : '') + p + ':\n';
        var names = Object.keys(n.children).sort(function (x, y) { return x.toLowerCase() < y.toLowerCase() ? -1 : 1; });
        if (!o.f.a) names = names.filter(function (x) { return x[0] !== '.'; });
        var items = names.map(function (x) { return fmt(x, n.children[x]); });
        if (o.f.a) { items.unshift(fmt('..', n)); items.unshift(fmt('.', n)); }
        if (o.f.l) out += 'total ' + items.length * 4 + '\n' + items.join('\n') + (items.length ? '\n' : '');
        else out += items.join('  ') + (items.length ? '\n' : '');
      });
      return { out: out, err: err };
    },

    mkdir: function (args) {
      var o = opts(args), err = '', self = this;
      if (!o.a.length) return { err: 'mkdir: missing operand\n' };
      o.a.forEach(function (p) {
        var ab = self.abs(p), sp = self.split(ab), pd = self.get(sp.dir);
        if (!self.canTraverse(ab)) { err += "mkdir: cannot create directory '" + p + "': Permission denied\n"; return; }
        if (self.get(ab)) { if (!o.f.p) err += "mkdir: cannot create directory '" + p + "': File exists\n"; return; }
        if (!pd) {
          if (!o.f.p) { err += "mkdir: cannot create directory '" + p + "': No such file or directory\n"; return; }
          var cur = self.root, segs = ab.slice(1).split('/');
          for (var si = 0; si < segs.length; si++) {
            var seg = segs[si];
            if (cur.type !== 'dir') { err += "mkdir: cannot create directory '" + p + "': Not a directory\n"; return; }
            if (!cur.children[seg]) {
              if (!self.canWrite(cur) || !self.canExec(cur)) { err += "mkdir: cannot create directory '" + p + "': Permission denied\n"; return; }
              cur.children[seg] = dir();
            }
            cur = cur.children[seg];
          }
          if (cur.type !== 'dir') err += "mkdir: cannot create directory '" + p + "': Not a directory\n";
          return;
        }
        if (pd.type !== 'dir') { err += "mkdir: cannot create directory '" + p + "': Not a directory\n"; return; }
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "mkdir: cannot create directory '" + p + "': Permission denied\n"; return; }
        pd.children[sp.name] = dir();
      });
      return { err: err };
    },

    rmdir: function (args) {
      var err = '', self = this;
      args.forEach(function (p) {
        var ab = self.abs(p);
        if (!self.canTraverse(ab)) { err += "rmdir: failed to remove '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "rmdir: failed to remove '" + p + "': No such file or directory\n"; return; }
        if (n.type !== 'dir') { err += "rmdir: failed to remove '" + p + "': Not a directory\n"; return; }
        if (Object.keys(n.children).length) { err += "rmdir: failed to remove '" + p + "': Directory not empty\n"; return; }
        var pd = self.get(self.split(ab).dir);
        if (!self.canWrite(pd)) { err += "rmdir: failed to remove '" + p + "': Permission denied\n"; return; }
        delete pd.children[self.split(ab).name];
      });
      return { err: err };
    },

    touch: function (args) {
      var err = '', self = this;
      if (!args.length) return { err: 'touch: missing file operand\n' };
      args.forEach(function (p) {
        var ab = self.abs(p), sp = self.split(ab), pd = self.get(sp.dir);
        if (!self.canTraverse(ab)) { err += "touch: cannot touch '" + p + "': Permission denied\n"; return; }
        if (!pd || pd.type !== 'dir') { err += "touch: cannot touch '" + p + "': No such file or directory\n"; return; }
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "touch: cannot touch '" + p + "': Permission denied\n"; return; }
        if (!pd.children[sp.name]) pd.children[sp.name] = file('');
      });
      return { err: err };
    },

    cat: function (args, stdin) {
      if (!args.length) return { out: stdin == null ? '' : stdin };
      var out = '', err = '', self = this;
      args.forEach(function (p) {
        var rf = self.readUserFile(p, 'cat');
        if (rf.err) err += rf.err;
        else out += rf.content;
      });
      return { out: out, err: err };
    },

    cp: function (args) {
      var o = opts(args), a = o.a, self = this;
      if (a.length < 2) return { err: 'cp: missing destination file operand\n' };
      var dst = a[a.length - 1], srcs = a.slice(0, -1), err = '';
      var dAbs = this.abs(dst), dn = this.canTraverse(dAbs) ? this.get(dAbs) : null;
      if (!this.canTraverse(dAbs)) return { err: "cp: cannot stat '" + dst + "': Permission denied\n" };
      if (srcs.length > 1 && !(dn && dn.type === 'dir')) return { err: "cp: target '" + dst + "' is not a directory\n" };
      srcs.forEach(function (s) {
        var sAbs = self.abs(s);
        if (!self.canTraverse(sAbs)) { err += "cp: cannot stat '" + s + "': Permission denied\n"; return; }
        var sn = self.get(sAbs);
        if (!sn) { err += "cp: cannot stat '" + s + "': No such file or directory\n"; return; }
        if (sn.type === 'dir' && !(o.f.r || o.f.R)) { err += "cp: -r not specified; omitting directory '" + s + "'\n"; return; }
        if (!self.canRead(sn)) { err += "cp: cannot open '" + s + "' for reading: Permission denied\n"; return; }
        var target;
        if (dn && dn.type === 'dir') {
          if (!self.canWrite(dn) || !self.canExec(dn)) { err += "cp: cannot create '" + dst + "': Permission denied\n"; return; }
          var dstName = self.split(sAbs).name, exChild = dn.children[dstName];
          if (exChild && exChild.type !== sn.type) { err += "cp: cannot overwrite '" + dst + '/' + dstName + "' with different type\n"; return; }
          dn.children[dstName] = copyNode(sn); return;
        }
        if (dn && sn.type === 'dir') { err += "cp: cannot overwrite non-directory '" + dst + "' with directory '" + s + "'\n"; return; }
        var sp = self.split(dAbs), pd = self.get(sp.dir);
        if (!pd || pd.type !== 'dir') { err += "cp: cannot create regular file '" + dst + "': No such file or directory\n"; return; }
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "cp: cannot create regular file '" + dst + "': Permission denied\n"; return; }
        target = copyNode(sn); pd.children[sp.name] = target;
      });
      return { err: err };
    },

    mv: function (args) {
      var a = opts(args).a, self = this;
      if (a.length < 2) return { err: 'mv: missing destination file operand\n' };
      var dst = a[a.length - 1], srcs = a.slice(0, -1), err = '';
      var dAbs = this.abs(dst);
      if (!this.canTraverse(dAbs)) return { err: "mv: cannot stat '" + dst + "': Permission denied\n" };
      var dn = this.get(dAbs);
      if (srcs.length > 1 && !(dn && dn.type === 'dir')) return { err: "mv: target '" + dst + "' is not a directory\n" };
      srcs.forEach(function (s) {
        var sAbs = self.abs(s);
        if (!self.canTraverse(sAbs)) { err += "mv: cannot stat '" + s + "': Permission denied\n"; return; }
        var sn = self.get(sAbs);
        if (!sn) { err += "mv: cannot stat '" + s + "': No such file or directory\n"; return; }
        if (sAbs === '/' || (dAbs + '/').indexOf(sAbs + '/') === 0 && dAbs !== sAbs && sn.type === 'dir') { err += "mv: cannot move '" + s + "' to a subdirectory of itself\n"; return; }
        var ssp = self.split(sAbs), srcParent = self.get(ssp.dir);
        if (!self.canWrite(srcParent) || !self.canExec(srcParent)) { err += "mv: cannot move '" + s + "': Permission denied\n"; return; }
        var tp, tn;
        if (dn && dn.type === 'dir') { tp = dn; tn = ssp.name; }
        else {
          if (dn && sn.type === 'dir') { err += "mv: cannot overwrite non-directory '" + dst + "' with directory '" + s + "'\n"; return; }
          var dsp = self.split(dAbs); tp = self.get(dsp.dir); tn = dsp.name;
          if (!tp || tp.type !== 'dir') { err += "mv: cannot move '" + s + "' to '" + dst + "': No such file or directory\n"; return; }
        }
        if (tp.children[tn] && tp.children[tn].type !== sn.type) { err += "mv: cannot overwrite '" + dst + "' with different type\n"; return; }
        if (!self.canWrite(tp) || !self.canExec(tp)) { err += "mv: cannot move '" + s + "' to '" + dst + "': Permission denied\n"; return; }
        if (tp === srcParent && tn === ssp.name) return;
        delete srcParent.children[ssp.name];
        tp.children[tn] = sn;
      });
      return { err: err };
    },

    rm: function (args) {
      var o = opts(args), err = '', self = this;
      if (!o.a.length && !o.f.f) return { err: 'rm: missing operand\n' };
      o.a.forEach(function (p) {
        var ab = self.abs(p);
        if (ab === '/' || ab === self.home || ab === '/home') {
          err += "rm: it is dangerous to operate recursively on '" + p + "'\n[Mô phỏng] Trên máy thật, lệnh này có thể xóa sạch dữ liệu của bạn. Luôn kiểm tra kỹ đường dẫn trước khi nhấn Enter!\n";
          return;
        }
        if (!self.canTraverse(ab)) { err += "rm: cannot remove '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { if (!o.f.f) err += "rm: cannot remove '" + p + "': No such file or directory\n"; return; }
        if (n.type === 'dir' && !(o.f.r || o.f.R)) { err += "rm: cannot remove '" + p + "': Is a directory\n"; return; }
        var sp = self.split(ab), pd = self.get(sp.dir);
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "rm: cannot remove '" + p + "': Permission denied\n"; return; }
        delete pd.children[sp.name];
        if (self.cwd === ab || self.cwd.indexOf(ab + '/') === 0) self.cwd = sp.dir;
      });
      return { err: err };
    },

    chmod: function (args) {
      var o = opts(args), rest = o.a;
      if (rest.length < 2) return { err: 'chmod: missing operand\n' };
      var spec = rest[0], err = '', self = this;
      function applyMode(n) {
        if (/^[0-7]{3,4}$/.test(spec)) { n.mode = parseInt(spec, 8) & 0o777; return true; }
        var ok = true;
        spec.split(',').forEach(function (part) {
          var m = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(part);
          if (!m) { ok = false; return; }
          var who = m[1] || 'a', bits = 0;
          if (m[3].indexOf('r') >= 0) bits |= 4;
          if (m[3].indexOf('w') >= 0) bits |= 2;
          if (m[3].indexOf('x') >= 0) bits |= 1;
          var mask = 0;
          if (who.indexOf('a') >= 0) who = 'ugo';
          if (who.indexOf('u') >= 0) mask |= bits << 6;
          if (who.indexOf('g') >= 0) mask |= bits << 3;
          if (who.indexOf('o') >= 0) mask |= bits;
          if (m[2] === '+') n.mode |= mask;
          else if (m[2] === '-') n.mode &= ~mask;
          else {
            var clear = 0;
            if (who.indexOf('u') >= 0) clear |= 7 << 6;
            if (who.indexOf('g') >= 0) clear |= 7 << 3;
            if (who.indexOf('o') >= 0) clear |= 7;
            n.mode = (n.mode & ~clear) | mask;
          }
        });
        return ok;
      }
      function walk(n) {
        if (!applyMode(n)) return false;
        if ((o.f.R || o.f.r) && n.type === 'dir') {
          Object.keys(n.children).forEach(function (k) { walk(n.children[k]); });
        }
        return true;
      }
      rest.slice(1).forEach(function (p) {
        var ab = self.abs(p);
        if (!self.canTraverse(ab)) { err += "chmod: cannot access '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "chmod: cannot access '" + p + "': No such file or directory\n"; return; }
        if (!walk(n)) err += "chmod: invalid mode: '" + spec + "'\n";
      });
      return { err: err };
    },

    find: function (args) {
      var paths = [], namePat = null, typeFilter = null, i = 0;
      while (i < args.length) {
        var a = args[i];
        if (a === '-name' && args[i + 1] != null) { namePat = args[i + 1]; i += 2; }
        else if (a === '-type' && args[i + 1] != null) { typeFilter = args[i + 1]; i += 2; }
        else if (a[0] === '-') { i++; }
        else { paths.push(a); i++; }
      }
      if (!paths.length) paths = ['.'];
      var re = namePat ? new RegExp('^' + namePat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null;
      var out = [], err = '', self = this;
      function walk(node, displayPath, baseName) {
        var matchType = !typeFilter || (typeFilter === 'f' && node.type === 'file') || (typeFilter === 'd' && node.type === 'dir');
        var matchName = !re || re.test(baseName);
        if (matchType && matchName) out.push(displayPath);
        if (node.type === 'dir') {
          if (!self.canRead(node) || !self.canExec(node)) { err += "find: '" + displayPath + "': Permission denied\n"; return; }
          Object.keys(node.children).sort().forEach(function (k) {
            var childDisp = displayPath === '/' ? '/' + k : displayPath + '/' + k;
            walk(node.children[k], childDisp, k);
          });
        }
      }
      paths.forEach(function (p) {
        var clean = p.length > 1 ? p.replace(/\/+$/, '') : p;
        var ab = self.abs(clean);
        if (!self.canTraverse(ab)) { err += "find: '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "find: '" + p + "': No such file or directory\n"; return; }
        var sp = self.split(ab);
        walk(n, clean, sp.name || '/');
      });
      return { out: out.length ? out.join('\n') + '\n' : '', err: err };
    },

    tar: function (args) {
      var o = opts(args), a = o.a, self = this;
      if (!a.length) return { err: 'tar: You must specify one of the -Acdtrux options\n' };
      var archPath = a[0], srcs = a.slice(1);
      if (o.f.c) {
        if (!srcs.length) return { err: 'tar: Cowardly refusing to create an empty archive\n' };
        var entries = [], err = '', out = '';
        function collect(node, rel) {
          if (!self.canRead(node) || (node.type === 'dir' && !self.canExec(node))) {
            err += 'tar: ' + rel + ': Cannot open: Permission denied\n'; return;
          }
          if (o.f.v) out += rel + (node.type === 'dir' ? '/' : '') + '\n';
          if (node.type === 'file') entries.push({ path: rel, type: 'file', mode: node.mode, content: node.content });
          else {
            entries.push({ path: rel, type: 'dir', mode: node.mode });
            Object.keys(node.children).sort().forEach(function (k) { collect(node.children[k], rel + '/' + k); });
          }
        }
        srcs.forEach(function (s) {
          var clean = s === '/' ? '/' : s.replace(/\/+$/, '');
          var ab = self.abs(clean);
          if (!self.canTraverse(ab)) { err += 'tar: ' + s + ': Cannot open: Permission denied\n'; return; }
          var n = self.get(ab);
          if (!n) { err += 'tar: ' + s + ': Cannot stat: No such file or directory\n'; return; }
          collect(n, clean);
        });
        if (err) return { err: err };
        var w = this.writeFile(archPath, JSON.stringify({ _tar: 1, entries: entries }), false);
        if (w) return { err: w };
        return { out: out };
      }
      var raw = this.readUserFile(archPath, 'tar');
      if (raw.err) return { err: raw.err };
      var data;
      try { data = JSON.parse(raw.content); } catch (e) { data = null; }
      if (!data || !data._tar) return { err: 'tar: This does not look like a tar archive\n' };
      if (o.f.t) {
        return { out: data.entries.map(function (e) { return e.path + (e.type === 'dir' ? '/' : ''); }).join('\n') + '\n' };
      }
      if (o.f.x) {
        var xout = '', xerr = '';
        data.entries.forEach(function (e) {
          if (e.type === 'dir') {
            var mr = self.cmds.mkdir.call(self, ['-p', e.path]);
            if (mr && mr.err) { xerr += mr.err; return; }
            var dn = self.get(self.abs(e.path));
            if (dn && e.mode != null) dn.mode = e.mode;
          } else {
            var sp = self.split(self.abs(e.path));
            var pm = self.cmds.mkdir.call(self, ['-p', sp.dir]);
            if (pm && pm.err) { xerr += pm.err; return; }
            var we = self.writeFile(e.path, e.content || '', false);
            if (we) { xerr += we; return; }
            var fn = self.get(self.abs(e.path));
            if (fn && e.mode != null) fn.mode = e.mode;
          }
          if (o.f.v) xout += e.path + '\n';
        });
        return { out: xout, err: xerr };
      }
      return { err: 'tar: Hãy dùng -czf (nén), -tzf (xem danh sách) hoặc -xzf (giải nén)\n' };
    },

    df: function (args) {
      var o = opts(args);
      if (o.f.i) {
        return { out: 'Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda1       524288  42150  482138    9% /\ntmpfs           128000     18  127982    1% /tmp\n' };
      }
      if (o.f.h) {
        return { out: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G  6.4G   14G  32% /\ntmpfs           500M  1.2M  499M   1% /tmp\n' };
      }
      return { out: 'Filesystem     1K-blocks    Used Available Use% Mounted on\n/dev/sda1       20971520 6710886  14260634  32% /\ntmpfs             512000    1228    510772   1% /tmp\n' };
    },

    du: function (args) {
      var o = opts(args), paths = o.a.length ? o.a : ['.'], out = '', err = '', self = this;
      function fmt(sz, p) {
        var v = o.f.h ? humanSize(sz) : String(Math.max(1, Math.ceil(sz / 1024)));
        return v.padEnd(6) + '\t' + p + '\n';
      }
      function walk(n, p) {
        if (n.type === 'dir') {
          if (!self.canRead(n) || !self.canExec(n)) { err += "du: cannot read directory '" + p + "': Permission denied\n"; return; }
          Object.keys(n.children).sort().forEach(function (k) {
            var ch = n.children[k], cp = p === '.' ? './' + k : p.replace(/\/+$/, '') + '/' + k;
            if (ch.type === 'dir') walk(ch, cp);
            else if (o.f.a) out += fmt(calcSize(ch), cp);
          });
        }
        out += fmt(calcSize(n), p);
      }
      paths.forEach(function (p) {
        var ab = self.abs(p);
        if (!self.canTraverse(ab)) { err += "du: cannot access '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "du: cannot access '" + p + "': No such file or directory\n"; return; }
        if (o.f.s || n.type === 'file') out += fmt(calcSize(n), p);
        else walk(n, p);
      });
      return { out: out, err: err };
    },

    free: function (args) {
      var o = opts(args);
      if (o.f.h) {
        return { out: '               total        used        free      shared  buff/cache   available\nMem:           3.8Gi       820Mi       2.1Gi        12Mi       910Mi       2.7Gi\nSwap:          2.0Gi          0B       2.0Gi\n' };
      }
      return { out: '               total        used        free      shared  buff/cache   available\nMem:         3984588      839680     2202009       12288      942899     2831155\nSwap:        2097152           0     2097152\n' };
    },

    ps: function () {
      var rows = [
        'USER       PID %CPU %MEM COMMAND',
        'root         1  0.0  0.3 /usr/lib/systemd/systemd'
      ];
      var sv = this.services;
      if (sv.firewalld && sv.firewalld.active) rows.push('root       ' + sv.firewalld.pid + '  0.0  0.6 /usr/sbin/firewalld');
      if (sv.crond && sv.crond.active) rows.push('root       ' + sv.crond.pid + '  0.0  0.1 /usr/sbin/crond -n');
      if (sv.sshd && sv.sshd.active) rows.push('root       ' + sv.sshd.pid + '  0.0  0.2 /usr/sbin/sshd -D');
      if (sv.nginx && sv.nginx.active) {
        rows.push('root      ' + sv.nginx.pid + '  0.0  0.4 nginx: master process /usr/sbin/nginx');
        rows.push('nginx     ' + (sv.nginx.pid + 1) + '  0.0  0.4 nginx: worker process');
      }
      rows.push(this.user.padEnd(10) + '1450  0.0  0.2 -bash');
      return { out: rows.join('\n') + '\n' };
    },

    pgrep: function (args) {
      var o = opts(args);
      if (!o.a.length) return { err: 'pgrep: no matching criteria specified\n', code: 2 };
      var pat = new RegExp(o.a[0]);
      var list = lines(this.cmds.ps.call(this, []).out).slice(1).map(function (ln) {
        var m = /^\S+\s+(\d+)\s+\S+\s+\S+\s+(.*)$/.exec(ln);
        return m ? { pid: m[1], cmd: m[2] } : null;
      }).filter(function (x) { return x && pat.test(x.cmd); });
      if (o.f.c) return { out: list.length + '\n', code: list.length ? 0 : 1 };
      if (!list.length) return { out: '', code: 1 };
      return { out: list.map(function (x) { return o.f.l ? x.pid + ' ' + x.cmd.split(' ')[0] : x.pid; }).join('\n') + '\n', code: 0 };
    },

    systemctl: function (args) {
      var o = opts(args), a = o.a;
      if (!a.length) return { out: 'UNIT              LOAD   ACTIVE SUB     DESCRIPTION\nsshd.service      loaded active running OpenSSH server daemon\nnginx.service     loaded ' + (this.services.nginx.active ? 'active running' : 'failed failed ') + ' The nginx HTTP server\ncrond.service     loaded active running Command Scheduler\n' };
      var act = a[0], name = (a[1] || '').replace(/\.service$/, '');
      var sv = this.services[name];
      if (!sv) return { err: 'Unit ' + (a[1] || '') + '.service could not be found.\n', code: 4 };
      if (act === 'is-active') {
        var state = sv.active ? 'active' : 'inactive';
        return { out: o.f.quiet || o.f.q ? '' : state + '\n', code: sv.active ? 0 : 3 };
      }
      if (act === 'is-enabled') {
        var en = sv.enabled ? 'enabled' : 'disabled';
        return { out: o.f.quiet || o.f.q ? '' : en + '\n', code: sv.enabled ? 0 : 1 };
      }
      if (act === 'status') {
        var st = sv.active ? 'active (running)' : 'inactive (dead)';
        var dot = sv.active ? '●' : '○';
        return {
          out: dot + ' ' + name + '.service - ' + sv.desc + '\n' +
            '     Loaded: loaded (/usr/lib/systemd/system/' + name + '.service; ' + (sv.enabled ? 'enabled' : 'disabled') + ')\n' +
            '     Active: ' + st + '\n' +
            (sv.active ? '   Main PID: ' + sv.pid + ' (' + name + ')\n' : '') +
            '\n' + sv.logs.slice(-3).join('\n') + '\n',
          code: sv.active ? 0 : 3
        };
      }
      if (act === 'start' || act === 'stop' || act === 'restart' || act === 'enable' || act === 'disable') {
        if (!this.asRoot) return { err: 'Permission denied (Access denied): cần quyền quản trị. Hãy chạy với sudo: sudo systemctl ' + args.join(' ') + '\n', code: 1 };
        if (act === 'start' || act === 'restart') {
          sv.active = true;
          sv.logs.push('Nov 02 12:00:00 linux-lab systemd[1]: Started ' + sv.desc + '.');
        } else if (act === 'stop') {
          sv.active = false;
          sv.logs.push('Nov 02 12:00:00 linux-lab systemd[1]: Stopped ' + sv.desc + '.');
        } else if (act === 'enable') {
          sv.enabled = true; if (o.f.now) sv.active = true;
        } else if (act === 'disable') {
          sv.enabled = false;
        }
        return { out: '', code: 0 };
      }
      return { err: 'Unknown systemctl operation: ' + act + '\n', code: 1 };
    },

    journalctl: function (args) {
      var u = null, n = 20, pFilter = null, i = 0;
      while (i < args.length) {
        if (args[i] === '-u' && args[i + 1]) { u = args[i + 1].replace(/\.service$/, ''); i += 2; }
        else if (args[i] === '-n' && args[i + 1]) { n = parseInt(args[i + 1], 10) || 20; i += 2; }
        else if (args[i] === '-p' && args[i + 1]) { pFilter = args[i + 1].toLowerCase(); i += 2; }
        else i++;
      }
      var logs = [];
      if (u) {
        var sv = this.services[u];
        if (!sv) return { out: '-- No entries --\n' };
        logs = sv.logs.slice();
      } else {
        var self = this;
        Object.keys(this.services).forEach(function (k) { logs = logs.concat(self.services[k].logs); });
      }
      if (pFilter === 'err' || pFilter === 'emerg' || pFilter === 'crit') {
        logs = logs.filter(function (ln) { return /err|emerg|fail|stopped|denied/i.test(ln); });
      }
      return { out: logs.length ? logs.slice(-n).join('\n') + '\n' : '-- No entries --\n' };
    },

    ip: function (args) {
      if (!args.length || args[0] === 'a' || args[0] === 'addr') {
        return { out: '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n    inet 192.168.1.50/24 brd 192.168.1.255 scope global eth0\n' };
      }
      if (args[0] === 'r' || args[0] === 'route') {
        return { out: 'default via 192.168.1.1 dev eth0 proto static metric 100\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.50 metric 100\n' };
      }
      return { err: 'Usage: ip [ a | route ]\n', code: 1 };
    },

    ss: function () {
      var rows = ['Netid  State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port'];
      if (this.services.sshd && this.services.sshd.active) rows.push('tcp    LISTEN  0       128     0.0.0.0:22           0.0.0.0:*');
      if (this.services.nginx && this.services.nginx.active) rows.push('tcp    LISTEN  0       511     0.0.0.0:80           0.0.0.0:*');
      return { out: rows.join('\n') + '\n' };
    },

    hostnamectl: function () {
      var hn = (this.readFile('/etc/hostname') || this.host).trim();
      return { out: ' Static hostname: ' + hn + '\n       Icon name: computer-vm\n  Virtualization: browser-sandbox\nOperating System: Rocky Linux 9 (Mô phỏng)\n          Kernel: Linux 6.1.0\n    Architecture: x86-64\n' };
    },

    ping: function (args) {
      var count = 2, rest = [], i;
      for (i = 0; i < args.length; i++) {
        if (args[i] === '-c' && args[i + 1]) { count = Math.max(1, Math.min(10, parseInt(args[i + 1], 10) || 2)); i++; }
        else if (args[i][0] !== '-') rest.push(args[i]);
      }
      var host = rest[rest.length - 1];
      if (!host) return { err: 'ping: usage error: Destination address required\n', code: 1 };
      var ip = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : (host === 'localhost' ? '127.0.0.1' : (host === 'google.com' ? '142.250.190.46' : '8.8.8.8'));
      var linesOut = ['PING ' + host + ' (' + ip + ') 56(84) bytes of data.'];
      for (i = 1; i <= count; i++) {
        linesOut.push('64 bytes from ' + host + ' (' + ip + '): icmp_seq=' + i + ' ttl=115 time=' + (11.5 + i * 0.4).toFixed(1) + ' ms');
      }
      linesOut.push('--- ' + host + ' ping statistics ---');
      linesOut.push(count + ' packets transmitted, ' + count + ' received, 0% packet loss');
      return { out: linesOut.join('\n') + '\n' };
    },

    history: function () {
      return { out: this.history.map(function (h, idx) { return String(idx + 1).padStart(4) + '  ' + h; }).join('\n') + (this.history.length ? '\n' : '') };
    },

    head: function (args, stdin) { return headTail.call(this, args, stdin, true); },
    tail: function (args, stdin) { return headTail.call(this, args, stdin, false); },

    wc: function (args, stdin) {
      var o = opts(args), text = stdin, name = '';
      if (o.a.length) {
        var rf = this.readUserFile(o.a[0], 'wc');
        if (rf.err) return { err: rf.err, code: 1 };
        text = rf.content; name = ' ' + o.a[0];
      }
      if (text == null) text = '';
      var l = (text.match(/\n/g) || []).length, w = (text.trim() ? text.trim().split(/\s+/).length : 0), c = text.length;
      if (o.f.l) return { out: l + name + '\n' };
      if (o.f.w) return { out: w + name + '\n' };
      if (o.f.c) return { out: c + name + '\n' };
      return { out: ' ' + l + ' ' + w + ' ' + c + name + '\n' };
    },

    grep: function (args, stdin) {
      var o = opts(args);
      if (!o.a.length) return { err: 'Usage: grep [OPTION]... PATTERN [FILE]...\n', code: 2 };
      var pat = o.a[0], files = o.a.slice(1), re;
      try { re = new RegExp(pat, o.f.i ? 'i' : ''); } catch (e) { return { err: 'grep: Invalid regular expression\n', code: 2 }; }
      var res = [], err = '', self = this;
      function scan(txt, prefix) {
        lines(txt).forEach(function (ln, i) {
          if (re.test(ln) !== !!o.f.v) res.push(prefix + (o.f.n ? (i + 1) + ':' : '') + ln);
        });
      }
      if (!files.length) {
        scan(stdin == null ? '' : stdin, '');
      } else {
        files.forEach(function (f) {
          var rf = self.readUserFile(f, 'grep');
          if (rf.err) { err += rf.err; return; }
          scan(rf.content, files.length > 1 ? f + ':' : '');
        });
      }
      var out = res.length ? res.join('\n') + '\n' : '';
      if (o.f.c) out = res.length + '\n';
      return { out: out, err: err, code: res.length ? 0 : (err ? 2 : 1) };
    },

    sort: function (args, stdin) {
      var o = opts(args), text = stdin;
      if (o.a.length) {
        var rf = this.readUserFile(o.a[0], 'sort');
        if (rf.err) return { err: rf.err.replace(/: No such file/, ': cannot read: ' + o.a[0] + ': No such file'), code: 1 };
        text = rf.content;
      }
      var l = lines(text || '').sort(); if (o.f.r) l.reverse();
      return { out: l.length ? l.join('\n') + '\n' : '' };
    },

    bash: function (args) {
      if (!args.length) return { err: 'usage: bash script.sh\n', code: 1 };
      return this.execScript(args[0], false, args.slice(1));
    },
    sh: function (args) { return this.cmds.bash.call(this, args); },

    groups: function () {
      return { out: (this.asRoot ? 'root' : this.user + ' wheel') + '\n' };
    },

    umask: function (args) {
      if (!args.length) return { out: String('0000' + this.umaskVal.toString(8)).slice(-4) + '\n' };
      if (!/^[0-7]{3,4}$/.test(args[0])) return { err: 'bash: umask: ' + args[0] + ': octal number out of range\n', code: 1 };
      this.umaskVal = parseInt(args[0], 8);
      return { out: '' };
    },

    ln: function (args) {
      var o = opts(args);
      if (o.a.length < 2) return { err: 'ln: missing file operand\n', code: 1 };
      var target = o.a[0], linkPath = o.a[1];
      var linkAbs = this.abs(linkPath), sp = this.split(linkAbs), pd = this.get(sp.dir);
      if (!this.canTraverse(linkAbs) || !pd || !this.canWrite(pd)) {
        return { err: "ln: failed to create link '" + linkPath + "': Permission denied\n", code: 1 };
      }
      if (pd.children[sp.name]) return { err: "ln: failed to create link '" + linkPath + "': File exists\n", code: 1 };
      if (o.f.s) {
        var sym = file('', 0o777);
        sym.symlink = target;
        pd.children[sp.name] = sym;
        return { out: '' };
      }
      var rf = this.readUserFile(target, 'ln');
      if (rf.err) return { err: rf.err, code: 1 };
      pd.children[sp.name] = file(rf.content);
      return { out: '' };
    },

    file: function (args) {
      var o = opts(args), out = [], err = '', self = this;
      if (!o.a.length) return { err: 'Usage: file FILE...\n', code: 1 };
      o.a.forEach(function (p) {
        var ab = self.abs(p), n = self.get(ab);
        if (!self.canTraverse(ab)) { err += p + ': cannot open (Permission denied)\n'; return; }
        if (!n) { err += p + ': cannot open (No such file or directory)\n'; return; }
        if (n.symlink) out.push(p + ': symbolic link to ' + n.symlink);
        else if (n.type === 'dir') out.push(p + ': directory');
        else if (n.content.indexOf('#!c-bin:') === 0) out.push(p + ': ELF 64-bit LSB pie executable, x86-64, dynamically linked, with debug_info');
        else if (/\.c$/i.test(p)) out.push(p + ': C source, ASCII text');
        else out.push(p + ': ASCII text');
      });
      return { out: out.length ? out.join('\n') + '\n' : '', err: err, code: err ? 1 : 0 };
    },

    chown: function (args) {
      var o = opts(args);
      if (o.a.length < 2) return { err: 'chown: missing operand\n', code: 1 };
      var spec = o.a[0].split(':'), owner = spec[0] || this.user, group = spec[1] || owner, target = o.a[1];
      var ab = this.abs(target), n = this.get(ab);
      if (!n) return { err: "chown: cannot access '" + target + "': No such file or directory\n", code: 1 };
      if (!this.asRoot) return { err: "chown: changing ownership of '" + target + "': Operation not permitted\n", code: 1 };
      n.owner = owner;
      n.group = group;
      return { out: '' };
    },

    uniq: function (args, stdin) {
      var o = opts(args), text = stdin;
      if (o.a.length) {
        var rf = this.readUserFile(o.a[0], 'uniq');
        if (rf.err) return { err: rf.err, code: 1 };
        text = rf.content;
      }
      var ls = lines(text || ''), res = [];
      for (var i = 0; i < ls.length; ) {
        var j = i + 1;
        while (j < ls.length && ls[j] === ls[i]) j++;
        res.push(o.f.c ? String(j - i).padStart(4) + ' ' + ls[i] : ls[i]);
        i = j;
      }
      return { out: res.length ? res.join('\n') + '\n' : '' };
    },

    diff: function (args) {
      var o = opts(args);
      if (o.a.length < 2) return { err: 'diff: missing operand\n', code: 2 };
      var r1 = this.readUserFile(o.a[0], 'diff'), r2 = this.readUserFile(o.a[1], 'diff');
      if (r1.err) return { err: r1.err, code: 2 };
      if (r2.err) return { err: r2.err, code: 2 };
      var l1 = lines(r1.content), l2 = lines(r2.content), out = [], max = Math.max(l1.length, l2.length);
      for (var i = 0; i < max; i++) {
        if (l1[i] !== l2[i]) {
          out.push((i + 1) + 'c' + (i + 1));
          if (l1[i] != null) out.push('< ' + l1[i]);
          if (l1[i] != null && l2[i] != null) out.push('---');
          if (l2[i] != null) out.push('> ' + l2[i]);
        }
      }
      return { out: out.length ? out.join('\n') + '\n' : '', code: out.length ? 1 : 0 };
    },

    nmcli: function (args) {
      var sub = args[0] || 'device', act = args[1] || '';
      if (sub === 'c' || sub === 'con' || sub === 'connection') {
        return { out: 'NAME  UUID                                  TYPE      DEVICE \neth0  5fb06bd0-0bb0-7ffb-45f1-d6edd65f3e03  ethernet  eth0   \n' };
      }
      if (sub === 'g' || sub === 'general') {
        return { out: 'STATE      CONNECTIVITY  WIFI-HW  WIFI     WWAN-HW  WWAN    \nconnected  full          missing  enabled  missing  enabled \n' };
      }
      return { out: 'DEVICE  TYPE      STATE      CONNECTION \neth0    ethernet  connected  eth0       \nlo      loopback  unmanaged  --         \n' };
    },

    'firewall-cmd': function (args) {
      var a = args.join(' ');
      if (args.indexOf('--state') >= 0) return { out: (this.firewall.active ? 'running' : 'not running') + '\n', code: this.firewall.active ? 0 : 1 };
      var addSvc = args.filter(function (x) { return x.indexOf('--add-service=') === 0; })[0];
      if (addSvc) {
        if (!this.asRoot) return { err: 'Authorization failed.\n    Hãy dùng sudo firewall-cmd ...\n', code: 1 };
        var svc = addSvc.split('=')[1];
        if (svc && this.firewall.services.indexOf(svc) < 0) this.firewall.services.push(svc);
        return { out: 'success\n' };
      }
      if (args.indexOf('--reload') >= 0) {
        if (!this.asRoot) return { err: 'Authorization failed.\n', code: 1 };
        return { out: 'success\n' };
      }
      return { out: this.firewall.zone + ' (active)\n  target: default\n  interfaces: eth0\n  services: ' + this.firewall.services.join(' ') + '\n  ports:\n' };
    },

    gcc: function (args) {
      var hasPthread = false, onlyCompile = false, outName = '', inputs = [], i;
      for (i = 0; i < args.length; i++) {
        var arg = args[i];
        if (arg === '-o' && args[i + 1]) { outName = args[++i]; }
        else if (arg === '-pthread' || arg === '-lpthread') { hasPthread = true; }
        else if (arg === '-c') { onlyCompile = true; }
        else if (arg[0] === '-') { /* -Wall, -Wextra, -g, -O2... */ }
        else { inputs.push(arg); }
      }
      if (!inputs.length) return { err: 'gcc: fatal error: no input files\ncompilation terminated.\n', code: 1 };
      var allSrc = '', self = this;
      for (i = 0; i < inputs.length; i++) {
        var rf = self.readUserFile(inputs[i], 'gcc');
        if (rf.err) return { err: rf.err + 'compilation terminated.\n', code: 1 };
        allSrc += rf.content + '\n';
      }
      if (!onlyCompile && (/pthread_create|pthread_mutex/.test(allSrc)) && !hasPthread) {
        return { err: '/usr/bin/ld: in function `main\':\nundefined reference to `pthread_create\'\ncollect2: error: ld returned 1 exit status\n(Gợi ý: thêm cờ -pthread khi link!)\n', code: 1 };
      }
      if (!outName) {
        outName = onlyCompile ? inputs[0].replace(/\.c$/i, '.o') : 'a.out';
      }
      var prints = [];
      allSrc.replace(/printf\s*\(\s*"([^"]*)"/g, function (_, s) {
        prints.push(s.replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
      });
      var meta = {
        src: inputs[0],
        isThread: /pthread_create/.test(allSrc),
        isHello: /Xin chao .*argv\[1\]/.test(allSrc),
        prints: prints
      };
      var wErr = this.writeFile(outName, onlyCompile ? '#!c-obj:' + inputs[0] + '\n' : '#!c-bin:' + JSON.stringify(meta), false);
      if (wErr) return { err: wErr, code: 1 };
      var outNode = this.get(this.abs(outName));
      if (outNode) outNode.mode = onlyCompile ? 0o644 : 0o755;
      return { out: '', err: '', code: 0 };
    },

    make: function (args) {
      var target = args[0] || 'all';
      var mk = this.readUserFile('Makefile', 'make');
      if (mk.err) return { err: 'make: *** No targets specified and no makefile found.  Stop.\n', code: 2 };
      if (target === 'clean') {
        var rmRes = this.cmds.rm.call(this, ['-f', 'hello', 'thread_demo']);
        return { out: 'rm -f hello thread_demo *.o\n', err: '', code: 0 };
      }
      var outLog = '', errLog = '';
      if (target === 'all' || target === 'hello') {
        outLog += 'gcc -Wall -Wextra -g hello.c -o hello\n';
        var r1 = this.cmds.gcc.call(this, ['-Wall', '-Wextra', '-g', 'hello.c', '-o', 'hello']);
        if (r1.code) return { out: outLog, err: r1.err, code: r1.code };
      }
      if (target === 'all' || target === 'thread_demo') {
        outLog += 'gcc -Wall -Wextra -g -pthread thread_demo.c -o thread_demo\n';
        var r2 = this.cmds.gcc.call(this, ['-Wall', '-Wextra', '-g', '-pthread', 'thread_demo.c', '-o', 'thread_demo']);
        if (r2.code) return { out: outLog, err: r2.err, code: r2.code };
      }
      if (!outLog) return { err: "make: *** No rule to make target '" + target + "'.  Stop.\n", code: 2 };
      return { out: outLog, err: errLog, code: 0 };
    },

    gdb: function (args) {
      if (!args.length) return { out: 'GNU gdb (Rocky Linux) 14.2\n(gdb) — Hãy truyền tên file chạy: gdb ./hello\n', code: 0 };
      var rf = this.readUserFile(args[0], 'gdb');
      if (rf.err) return { err: rf.err, code: 1 };
      return { out: 'GNU gdb (Rocky Linux) 14.2\nReading symbols from ' + args[0] + '...\n(Gợi ý trên máy thật: gõ b main -> r -> n -> p bien -> q để thoát)\n', code: 0 };
    },

    man: function (a) {
      if (!a[0]) return { err: 'What manual page do you want?\n' };
      var d = root.CHEATSHEET && root.CHEATSHEET.filter(function (x) { return x.cmd.split(' ')[0] === a[0]; })[0];
      var extra = {
        help: { desc: 'Liệt kê các lệnh được hỗ trợ trong terminal mô phỏng.', ex: 'help' },
        type: { desc: 'Cho biết tên lệnh là lệnh nội bộ shell (builtin) hay file thực thi.', ex: 'type cd' },
        bash: { desc: 'Chạy các dòng lệnh đơn giản trong file script .sh.', ex: 'bash script.sh' },
        true: { desc: 'Luôn trả về mã thoát thành công (0).', ex: 'true && echo ok' },
        false: { desc: 'Luôn trả về mã thoát thất bại (1).', ex: 'false || echo fallback' },
        file: { desc: 'Nhận diện kiểu tập tin (thư mục, liên kết mềm, mã nguồn C, file thực thi ELF).', ex: 'file hello.c' },
        groups: { desc: 'Hiển thị các nhóm mà người dùng hiện tại đang thuộc về.', ex: 'groups' },
        uniq: { desc: 'Lọc bỏ các dòng trùng lặp đứng liền kề nhau.', ex: 'sort a.txt | uniq -c' },
        diff: { desc: 'So sánh sự khác biệt từng dòng giữa 2 tập tin.', ex: 'diff a.txt b.txt' }
      };
      if (!d && extra[a[0]]) d = extra[a[0]];
      if (!d) return { err: 'No manual entry for ' + a[0] + '\n' };
      return { out: a[0].toUpperCase() + '(1)\n\nMÔ TẢ\n    ' + d.desc + '\n\nVÍ DỤ\n    ' + d.ex + '\n\n(Đây là bản rút gọn. Trên máy thật hãy dùng: man ' + a[0] + ' hoặc ' + a[0] + ' --help)\n' };
    },

    help: function () {
      return { out: 'Lệnh hỗ trợ trong terminal giả lập:\n' +
        '  [File & thư mục] pwd  ls  cd  mkdir  rmdir  touch  cat  echo  cp  mv  rm  ln  file  find  tar\n' +
        '  [Nội dung & lọc] head  tail  wc  grep  sort  uniq  diff  (|  >  >>  2>/dev/null  2>&1  &&  ||  ;  $?)\n' +
        '  [Quyền & hệ thống] chmod  chown  umask  whoami  id  groups  sudo  bash  df  du  free  ps  pgrep  systemctl  journalctl\n' +
        '  [Mạng & Lập trình C] ip  ss  hostnamectl  nmcli  firewall-cmd  ping  gcc  make  gdb  clear  man  help\n\n' +
        'Lưu ý: Đây là môi trường MÔ PHỎNG trong trình duyệt để luyện lệnh an toàn.\n' +
        'Thử ngay lập trình C trong thư mục ~/code: cd ~/code && make && ./thread_demo\n' };
    }
  };

  function headTail(args, stdin, isHead) {
    var n = 10, rest = [], i, cmdName = isHead ? 'head' : 'tail';
    for (i = 0; i < args.length; i++) {
      if (args[i] === '-n' && args[i + 1] != null) {
        if (!/^\d+$/.test(args[i + 1])) return { err: cmdName + ": invalid number of lines: '" + args[i + 1] + "'\n", code: 1 };
        n = parseInt(args[i + 1], 10); i++;
      }
      else if (/^-\d+$/.test(args[i])) n = parseInt(args[i].slice(1), 10);
      else rest.push(args[i]);
    }
    var text = stdin;
    if (rest.length) {
      var rf = this.readUserFile(rest[0], cmdName);
      if (rf.err) return { err: rf.err, code: 1 };
      text = rf.content;
    }
    var l = lines(text || '');
    l = isHead ? l.slice(0, n) : l.slice(Math.max(0, l.length - n));
    return { out: l.length ? l.join('\n') + '\n' : '' };
  }

  // Tab completion: trả về danh sách gợi ý cho từ cuối cùng
  P.complete = function (line) {
    var m = /(\S*)$/.exec(line), word = m ? m[1] : '';
    var beforeWord = line.slice(0, line.length - word.length).trim();
    var isFirst = beforeWord === '' || /(?:&&|\|\||[;|])$/.test(beforeWord);
    var i = word.lastIndexOf('/'), dpart = i >= 0 ? word.slice(0, i + 1) : '', pre = i >= 0 ? word.slice(i + 1) : word;
    var cands = [];
    if (isFirst && !dpart) {
      cands = Object.keys(this.cmds).filter(function (c) { return c.indexOf(pre) === 0; });
    } else {
      var dAbs = this.abs(dpart || '.');
      var dn = this.canTraverse(dAbs) ? this.get(dAbs) : null;
      if (dn && dn.type === 'dir' && this.canRead(dn)) {
        cands = Object.keys(dn.children).filter(function (c) { return c.indexOf(pre) === 0 && (c[0] !== '.' || pre[0] === '.'); })
          .map(function (c) { return c + (dn.children[c].type === 'dir' ? '/' : ''); });
      }
    }
    return { prefix: line.slice(0, line.length - pre.length), pre: pre, cands: cands.sort() };
  };

  // Soi lỗi thông minh cho người mới học Linux (phân tích lệnh + đầu ra/lỗi)
  Shell.diagnose = function (cmd, res) {
    cmd = String(cmd || '').trim();
    var err = (res && res.err) ? String(res.err) : '';
    var code = res && res.code != null ? res.code : (err ? 1 : 0);
    if (!cmd) {
      return { ok: true, title: 'Chưa có câu lệnh nào bị lỗi', why: 'Hãy gõ một câu lệnh vào Terminal (ví dụ: pwd, ls -la, gcc -Wall ...). Khi gặp thông báo đỏ, hệ thống sẽ tự phân tích lý do ở đây.', fix: '', tip: 'Bạn có thể dùng thanh phím tắt nhanh phía trên khung Terminal để chèn ký tự |, &&, ||, 2>/dev/null hoặc -pthread.' };
    }
    if (!err && code === 0) {
      return { ok: true, title: 'Lệnh chạy thành công (Mã thoát $? = 0)', why: 'Cú pháp hợp lệ, đủ quyền hạn và thực thi hoàn tất không lỗi.', fix: cmd, tip: 'Thử bấm "Kiểm tra tiến độ" hoặc chọn bài tập tiếp theo!' };
    }
    var assignMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s+=\s*(.*)$/.exec(cmd);
    if (assignMatch && /command not found/i.test(err)) {
      return {
        ok: false,
        title: 'Lỗi đặt khoảng trắng quanh dấu "=" khi gán biến Bash',
        why: 'Trong Bash Shell, gán biến tuyệt đối KHÔNG được có dấu cách trước hoặc sau dấu "=". Khi bạn viết "' + assignMatch[1] + ' = ...", Bash tưởng "' + assignMatch[1] + '" là tên câu lệnh cần chạy.',
        fix: assignMatch[1] + '=' + assignMatch[2],
        tip: 'Viết liền không khoảng trắng quanh dấu "=" (nếu giá trị có khoảng trắng bên trong mới bọc dấu nháy kép "").'
      };
    }
    if (/undefined reference to [`']pthread_create/i.test(err)) {
      return {
        ok: false,
        title: 'Thiếu cờ -pthread khi liên kết chương trình C đa tuyến',
        why: 'Hàm pthread_create() và pthread_mutex_* nằm trong thư viện POSIX Threads. Trình liên kết (ld) sẽ báo lỗi nếu bạn gọi gcc mà quên cờ -pthread.',
        fix: cmd.replace(/\bgcc\b/, 'gcc -pthread'),
        tip: 'Luôn thêm -pthread khi biên dịch bất kỳ mã nguồn C nào có #include <pthread.h>.'
      };
    }
    if (/Permission denied/i.test(err)) {
      var target = (/[':]\s*([^\s:']+)/.exec(err) || ['', 'file'])[1];
      if (/^\.\//.test(cmd) || /\bchmod\b/.test(cmd) === false && /\.sh\b/.test(cmd)) {
        return {
          ok: false,
          title: 'Tệp chưa có quyền thực thi (+x) hoặc thiếu quyền truy cập',
          why: 'Tệp văn bản mới tạo thường có quyền 644 (chưa có bit x để chạy trực tiếp bằng ./). Hoặc thư mục cha đang bị khóa quyền x (000).',
          fix: /^\.\//.test(cmd) ? ('chmod +x ' + cmd.slice(2).split(/\s+/)[0] + ' && ' + cmd) : ('chmod 700 ' + target),
          tip: 'Kiểm tra quyền thực tế bằng lệnh "ls -l" (hoặc "ls -ld thu_muc") để biết thiếu r, w hay x.'
        };
      }
      if (/\bsystemctl\b|\bchown\b|\bfirewall-cmd\b/.test(cmd) && !/^\s*sudo\b/.test(cmd)) {
        return {
          ok: false,
          title: 'Thiếu quyền quản trị (sudo) khi thay đổi hệ thống',
          why: 'Thao tác bật/tắt dịch vụ, đổi chủ sở hữu hoặc mở cổng tường lửa ảnh hưởng tới toàn hệ thống nên tài khoản thường bị chặn.',
          fix: 'sudo ' + cmd,
          tip: 'Thêm từ khóa "sudo " vào trước câu lệnh cần quyền siêu quản trị.'
        };
      }
      return {
        ok: false,
        title: 'Lỗi từ chối truy cập (Permission denied)',
        why: 'Tệp không có quyền đọc (r) / ghi (w), hoặc thư mục bạn muốn bước vào (cd) bị mất quyền thực thi (x).',
        fix: 'ls -ld ' + target + ' && chmod 700 ' + target,
        tip: 'Với thư mục, bit "x" là quyền đi vào/đi xuyên qua; với file, "r" là đọc và "w" là sửa.'
      };
    }
    if (/Operation not permitted|Authorization failed/i.test(err)) {
      return {
        ok: false,
        title: 'Yêu cầu quyền siêu quản trị (root / sudo)',
        why: 'Lệnh này (như chown đổi chủ hay firewall-cmd sửa luật) không cho phép người dùng thường tự ý chạy.',
        fix: /^\s*sudo\b/.test(cmd) ? cmd : ('sudo ' + cmd),
        tip: 'Đặt "sudo " ở đầu lệnh.'
      };
    }
    if (/-r not specified|Is a directory|Directory not empty/i.test(err)) {
      var isCp = /^\s*cp\b/.test(cmd), isRm = /^\s*(rm|rmdir)\b/.test(cmd);
      return {
        ok: false,
        title: isRm ? 'Thư mục không rỗng hoặc thiếu tùy chọn đệ quy -r' : 'Thiếu tùy chọn đệ quy -r khi thao tác với thư mục',
        why: isCp ? 'Mặc định cp chỉ sao chép file đơn lẻ; muốn chép cả thư mục và nội dung bên trong phải thêm -r.' : 'Lệnh rmdir chỉ xóa được thư mục rỗng hoàn toàn, còn rm mặc định không xóa thư mục nếu thiếu -r.',
        fix: isCp ? cmd.replace(/\bcp\b/, 'cp -r') : cmd.replace(/\b(rmdir|rm)\b/, 'rm -r'),
        tip: 'Dùng -r (recursive) để đi xuyên vào toàn bộ thư mục con. Cẩn thận kiểm tra tên trước khi chạy rm -r!'
      };
    }
    if (/No such file or directory/i.test(err)) {
      return {
        ok: false,
        title: 'Không tìm thấy file hoặc thư mục (No such file or directory)',
        why: 'Linux phân biệt chữ HOA/thường tuyệt đối (BaoCao.txt ≠ baocao.txt) và đường dẫn tương đối phụ thuộc vào thư mục bạn đang đứng.',
        fix: 'pwd && ls -la',
        tip: 'Gõ "pwd" xem mình đang đứng ở đâu, "ls -la" xem đúng tên tệp (kể cả viết hoa hay file ẩn), và dùng phím Tab tự điền để không gõ nhầm chính tả.'
      };
    }
    if (/command not found/i.test(err)) {
      var first = cmd.split(/\s+/)[0].toLowerCase();
      var winMap = { ipconfig: 'ip a', cls: 'clear', dir: 'ls -la', del: 'rm', copy: 'cp', move: 'mv', rename: 'mv', ifconfig: 'ip a', tracert: 'ping -c 4 8.8.8.8' };
      if (winMap[first]) {
        return {
          ok: false,
          title: 'Bạn đang dùng tên lệnh của Windows / hệ thống cũ',
          why: 'Trong Linux hiện đại (CentOS/Rocky/Ubuntu), lệnh "' + first + '" không tồn tại hoặc đã được thay thế.',
          fix: winMap[first],
          tip: 'Mẹo: bấm Tab hoặc mở trang Tra cứu lệnh nhanh nếu quên tên lệnh Linux tương ứng.'
        };
      }
      return {
        ok: false,
        title: 'Không nhận diện được tên lệnh "' + first + '"',
        why: 'Có thể bạn gõ sai chính tả tên lệnh, dính dấu tiếng Việt, hoặc thiếu khoảng trắng tách lệnh và đối số (ví dụ viết liền "ls-l" thay vì "ls -l").',
        fix: 'help',
        tip: 'Gõ vài chữ đầu rồi bấm Tab để Shell tự gợi ý đúng tên lệnh.'
      };
    }
    if (/matching quote|syntax error/i.test(err)) {
      return {
        ok: false,
        title: 'Lỗi cú pháp hoặc quên đóng dấu nháy / ngoặc',
        why: 'Dấu nháy đơn \' hoặc nháy kép " mở ra mà chưa đóng, hoặc dùng toán tử | / > ở cuối dòng mà thiếu lệnh/file kế tiếp.',
        fix: '',
        tip: 'Kiểm tra lại từng cặp nháy "..." và \'...\' trên dòng lệnh trước khi Enter.'
      };
    }
    return {
      ok: false,
      title: 'Lệnh trả về cảnh báo / lỗi (Mã thoát ' + code + ')',
      why: err.trim(),
      fix: '',
      tip: 'Đọc kỹ phần chữ đỏ trong Terminal, kiểm tra lại đường dẫn bằng pwd/ls và thử gõ "man <tên_lệnh>" để xem đúng cú pháp.'
    };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Shell;
  else root.Shell = Shell;
})(typeof window !== 'undefined' ? window : globalThis);
