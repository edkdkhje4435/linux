/* Terminal giả lập Linux & trình thông dịch Bash Script (chạy hoàn toàn trên trình duyệt, KHÔNG đụng tới máy thật).
 * Hỗ trợ:
 *   - Hệ thống tập tin & liên kết: pwd ls (-l -a -h -d -i) cd mkdir (-p) rmdir touch cat echo (-n -e) printf
 *     cp (-r) mv rm (-r -f --) ln (-s, hard link dùng chung inode) file readlink dirname basename find tar (-czf/-tzf/-xzf/-C) mktemp
 *   - Nội dung & lọc: head tail wc grep (-i -n -c -v -q) sort uniq diff cut tr awk tee
 *   - Quyền & vận hành: chmod chown umask whoami id groups who hostname sudo df (-h -i -P -T) du free ps pgrep systemctl journalctl
 *   - Mạng & Lập trình C: ip ss hostnamectl nmcli firewall-cmd ping gcc make gdb
 *   - Lập trình Bash Script đầy đủ: biến, export/unset/readonly, mảng arr=(...) & "${arr[@]}",
 *     mở rộng tham số (${#v}, ${v:-def}, cắt tiền tố/hậu tố), số học $((...)) & ((a++)),
 *     test / [ ] / [[ ]], if/elif/else/fi, case/esac, for/for((;;)), while/until, break/continue,
 *     hàm fn() { ... } với local & return, trap EXIT, set -euo pipefail, bash -x/-n, source/.,
 *     read, heredoc (<< 'EOF'), here-string (<<<), brace expansion ({a,b}, {1..5}),
 *     redirect (> >> 2> 2>> 2>&1 >&2 &> < 2>/dev/null) và pipe (|), chuỗi (&& || ;).
 */
(function (root) {
  'use strict';

  var HOME = '/home/hocvien';
  var NOW = 'Nov  2 12:00';
  var nextInode = 100001;

  function allocInode() { return nextInode++; }
  function dir(children, mode) { return { type: 'dir', mode: mode == null ? 0o755 : mode, _ino: allocInode(), children: children || {} }; }
  function file(content, mode) { return { type: 'file', mode: mode == null ? 0o644 : mode, _ino: allocInode(), content: content || '' }; }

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
        shells: file('/bin/sh\n/bin/bash\n/usr/bin/bash\n'),
        'os-release': file('NAME="Rocky Linux"\nVERSION="9.4 (Blue Onyx)"\nID="rocky"\nID_LIKE="rhel centos fedora"\n'),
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
      tmp: dir({}, 0o1777)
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
      var xch = (b & 1) ? 'x' : '-';
      if (i === 0 && (node.mode & 0o1000)) xch = (b & 1) ? 't' : 'T';
      else if (i === 1 && (node.mode & 0o2000)) xch = (b & 1) ? 's' : 'S';
      else if (i === 2 && (node.mode & 0o4000)) xch = (b & 1) ? 's' : 'S';
      s += (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + xch;
    }
    return s;
  }

  function ensureInode(n) {
    if (!n._ino) n._ino = allocInode();
    return n._ino;
  }

  function countLinks(rootNode, targetIno) {
    var cnt = 0;
    function walk(node) {
      if (node._ino === targetIno) cnt++;
      if (node.type === 'dir' && node.children) {
        Object.keys(node.children).forEach(function (k) { walk(node.children[k]); });
      }
    }
    walk(rootNode);
    return Math.max(1, cnt);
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

  function globToRegex(pat) {
    return new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  }

  function expandBracesWord(word) {
    var open = -1, depth = 0, close = -1;
    for (var i = 0; i < word.length; i++) {
      if (word[i] === '$' && word[i + 1] === '(') {
        var subSkip = readSubst(word, i);
        if (subSkip.closed) { i = subSkip.end - 1; continue; }
      }
      if (word[i] === '$' && word[i + 1] === '{') {
        var endV = word.indexOf('}', i + 2);
        if (endV > i) { i = endV; continue; }
      }
      if (word[i] === '{') {
        if (depth === 0) open = i;
        depth++;
      } else if (word[i] === '}') {
        depth--;
        if (depth === 0 && open >= 0) { close = i; break; }
      }
    }
    if (open < 0 || close < 0) return [word];
    var pre = word.slice(0, open), inner = word.slice(open + 1, close), suf = word.slice(close + 1);
    var rangeM = /^(-?\d+)\.\.(-?\d+)$/.exec(inner);
    var alts = [];
    if (rangeM) {
      var a = parseInt(rangeM[1], 10), b = parseInt(rangeM[2], 10);
      var step = a <= b ? 1 : -1;
      if (Math.abs(b - a) <= 100) {
        for (var k = a; step > 0 ? k <= b : k >= b; k += step) alts.push(String(k));
      } else {
        return [word];
      }
    } else {
      var parts = [], cur = '', d2 = 0;
      for (var j = 0; j < inner.length; j++) {
        var c = inner[j];
        if (c === '{') { d2++; cur += c; }
        else if (c === '}') { d2--; cur += c; }
        else if (c === ',' && d2 === 0) { parts.push(cur); cur = ''; }
        else cur += c;
      }
      parts.push(cur);
      if (parts.length < 2) return [word];
      alts = parts;
    }
    var out = [];
    alts.forEach(function (alt) {
      expandBracesWord(pre + alt + suf).forEach(function (x) { out.push(x); });
    });
    return out;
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
        if (q === '"' && c === '\\' && (line[i + 1] === '"' || line[i + 1] === '\\' || line[i + 1] === '$')) {
          cur += (line[i + 1] === '$') ? '\u0001$' : line[i + 1];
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
      if (c === '\\' && i + 1 < line.length) {
        cur += line[i + 1];
        has = true;
        i++;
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
      if (c === '&' && line[i + 1] === '>') {
        push();
        if (line[i + 2] === '>') { toks.push({ t: 'op', v: '&>>' }); i += 2; }
        else { toks.push({ t: 'op', v: '&>' }); i++; }
        continue;
      }
      if (c === '|') {
        push();
        if (line[i + 1] === '|') { toks.push({ t: 'sep', v: '||' }); i++; }
        else { toks.push({ t: 'op', v: '|' }); }
        continue;
      }
      if (c === '2' && line[i + 1] === '>' && !has) {
        if (line.slice(i, i + 4) === '2>&1') { toks.push({ t: 'op', v: '2>&1' }); i += 3; continue; }
        if (line.slice(i, i + 11) === '2>/dev/null') { toks.push({ t: 'op', v: '2>/dev/null' }); i += 10; continue; }
        if (line[i + 2] === '>') { toks.push({ t: 'op', v: '2>>' }); i += 2; continue; }
        toks.push({ t: 'op', v: '2>' }); i++; continue;
      }
      if (c === '>' && line[i + 1] === '&' && line[i + 2] === '2') {
        push(); toks.push({ t: 'op', v: '>&2' }); i += 2; continue;
      }
      if (c === '>') {
        push();
        if (line[i + 1] === '>') { toks.push({ t: 'op', v: '>>' }); i++; } else { toks.push({ t: 'op', v: '>' }); }
        continue;
      }
      if (c === '<') {
        push();
        if (line[i + 1] === '<' && line[i + 2] === '<') { toks.push({ t: 'op', v: '<<<' }); i += 2; continue; }
        toks.push({ t: 'op', v: '<' }); continue;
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
    this.arrays = Object.create(null);
    this.exported = Object.create(null);
    this.readonlyVars = Object.create(null);
    this.funcs = Object.create(null);
    this._localFrames = [];
    this._opts = { errexit: false, nounset: false, xtrace: false, pipefail: false, nullglob: false };
    this._exitTrap = null;
    this._scriptArgs = null;
    this._scriptName = null;
    this._subDepth = 0;
    this._tmpSeq = 1000;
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

  P.resolveNode = function (abs, followLast) {
    var n = this.get(abs);
    var guard = 0;
    while (followLast && n && n.symlink && guard < 8) {
      var sp = this.split(abs);
      abs = n.symlink[0] === '/' ? this.abs(n.symlink) : this.abs(sp.dir + '/' + n.symlink);
      n = this.get(abs);
      guard++;
    }
    return { abs: abs, node: n };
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
  P.readFile = function (path) {
    var r = this.resolveNode(this.abs(path), true);
    return r.node && r.node.type === 'file' ? r.node.content : null;
  };
  P.readUserFile = function (path, cmdName) {
    var a = this.abs(path);
    if (!this.canTraverse(a)) return { err: cmdName + ': ' + path + ': Permission denied\n' };
    var n = this.get(a);
    if (!n) return { err: cmdName + ': ' + path + ': No such file or directory\n' };
    if (n.symlink) {
      var res = this.resolveNode(a, true);
      if (!res.node) return { err: cmdName + ': ' + path + ': No such file or directory\n' };
      n = res.node;
    }
    if (n.type === 'dir') return { err: cmdName + ': ' + path + ': Is a directory\n' };
    if (!this.canRead(n)) return { err: cmdName + ': ' + path + ': Permission denied\n' };
    return { content: n.content };
  };

  P.setVar = function (k, v, isLocal) {
    if (this.readonlyVars[k]) return 'bash: ' + k + ': readonly variable\n';
    if (isLocal && this._localFrames.length) {
      var frame = this._localFrames[this._localFrames.length - 1];
      if (!Object.prototype.hasOwnProperty.call(frame, k)) {
        frame[k] = Object.prototype.hasOwnProperty.call(this.vars, k) ? { existed: true, val: this.vars[k] } : { existed: false };
      }
    }
    this.vars[k] = String(v);
    delete this.arrays[k];
    return '';
  };

  P.getVar = function (k) {
    if (k === '?') return String(this.lastCode);
    if (k === '$') return '1450';
    if (k === '!') return '1451';
    if (k === 'HOME') return Object.prototype.hasOwnProperty.call(this.vars, 'HOME') ? this.vars.HOME : this.home;
    if (k === 'USER' || k === 'LOGNAME') return this.asRoot ? 'root' : (Object.prototype.hasOwnProperty.call(this.vars, 'USER') ? this.vars.USER : this.user);
    if (k === 'HOSTNAME') return (this.readFile('/etc/hostname') || this.host).trim();
    if (k === 'SHELL') return '/bin/bash';
    if (k === 'PATH') return Object.prototype.hasOwnProperty.call(this.vars, 'PATH') ? this.vars.PATH : '/usr/local/bin:/usr/bin:/bin:/usr/sbin';
    if (k === 'BASH_VERSION') return '5.1.8(1)-release';
    if (k === 'PWD') return this.cwd;
    if (k === '#') return String(this._scriptArgs ? this._scriptArgs.length : 0);
    if (k === '@' || k === '*') return (this._scriptArgs || []).join(' ');
    if (k === '0') return this._scriptName || 'bash';
    if (/^\d+$/.test(k)) {
      var idx = parseInt(k, 10) - 1;
      return (this._scriptArgs && idx >= 0 && idx < this._scriptArgs.length) ? this._scriptArgs[idx] : '';
    }
    if (Object.prototype.hasOwnProperty.call(this.arrays, k)) return this.arrays[k][0] || '';
    return Object.prototype.hasOwnProperty.call(this.vars, k) ? this.vars[k] : '';
  };

  P.hasVar = function (k) {
    if (['?', '$', '!', 'HOME', 'USER', 'LOGNAME', 'HOSTNAME', 'SHELL', 'PATH', 'PWD', '#', '@', '*', '0', 'BASH_VERSION'].indexOf(k) >= 0) return true;
    if (/^\d+$/.test(k)) {
      var idx = parseInt(k, 10) - 1;
      return !!(this._scriptArgs && idx >= 0 && idx < this._scriptArgs.length);
    }
    return Object.prototype.hasOwnProperty.call(this.vars, k) || Object.prototype.hasOwnProperty.call(this.arrays, k);
  };

  P.evalArith = function (expr) {
    var self = this;
    var trimmed = expr.trim();
    // Hỗ trợ nhanh a++, ++a, a--, --a, a += b, a = expr
    var incM = /^([A-Za-z_][A-Za-z0-9_]*)\s*(\+\+|--)$/.exec(trimmed);
    if (incM) {
      var cur = parseInt(self.getVar(incM[1]), 10) || 0;
      var nxt = incM[2] === '++' ? cur + 1 : cur - 1;
      self.setVar(incM[1], String(nxt));
      return String(cur);
    }
    var preM = /^(\+\+|--)\s*([A-Za-z_][A-Za-z0-9_]*)$/.exec(trimmed);
    if (preM) {
      var curP = parseInt(self.getVar(preM[2]), 10) || 0;
      var nxtP = preM[1] === '++' ? curP + 1 : curP - 1;
      self.setVar(preM[2], String(nxtP));
      return String(nxtP);
    }
    var assignM = /^([A-Za-z_][A-Za-z0-9_]*)\s*(\+=|-=|\*=|\/=|%=|=(?!=))\s*(.+)$/.exec(trimmed);
    if (assignM) {
      var rhsVal = parseInt(self.evalArith(assignM[3]), 10) || 0;
      var lhsVal = parseInt(self.getVar(assignM[1]), 10) || 0;
      var resVal = rhsVal;
      if (assignM[2] === '+=') resVal = lhsVal + rhsVal;
      else if (assignM[2] === '-=') resVal = lhsVal - rhsVal;
      else if (assignM[2] === '*=') resVal = lhsVal * rhsVal;
      else if (assignM[2] === '/=') resVal = rhsVal ? Math.trunc(lhsVal / rhsVal) : 0;
      else if (assignM[2] === '%=') resVal = rhsVal ? (lhsVal % rhsVal) : 0;
      self.setVar(assignM[1], String(resVal));
      return String(resVal);
    }

    var s = expr.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*|\d+)\}|\$([A-Za-z_][A-Za-z0-9_]*|\d+)|([A-Za-z_][A-Za-z0-9_]*)/g, function (m, b, d, bare) {
      var raw = self.getVar(b || d || bare);
      return /^-?\d+$/.test(raw.trim()) ? raw.trim() : '0';
    });
    var pos = 0;
    function skip() { while (pos < s.length && /\s/.test(s[pos])) pos++; }
    function parseOr() {
      var v = parseAnd();
      while (true) {
        skip();
        if (s.slice(pos, pos + 2) === '||') { pos += 2; var r = parseAnd(); v = (v || r) ? 1 : 0; }
        else break;
      }
      return v;
    }
    function parseAnd() {
      var v = parseCmp();
      while (true) {
        skip();
        if (s.slice(pos, pos + 2) === '&&') { pos += 2; var r = parseCmp(); v = (v && r) ? 1 : 0; }
        else break;
      }
      return v;
    }
    function parseCmp() {
      var v = parseExpr();
      skip();
      var two = s.slice(pos, pos + 2);
      if (two === '<=' || two === '>=' || two === '==' || two === '!=') {
        pos += 2;
        var r = parseExpr();
        if (two === '<=') return v <= r ? 1 : 0;
        if (two === '>=') return v >= r ? 1 : 0;
        if (two === '==') return v === r ? 1 : 0;
        return v !== r ? 1 : 0;
      }
      if (s[pos] === '<' || s[pos] === '>') {
        var op = s[pos++];
        var r2 = parseExpr();
        return op === '<' ? (v < r2 ? 1 : 0) : (v > r2 ? 1 : 0);
      }
      return v;
    }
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
      if (s[pos] === '!') { pos++; return parseFactor() ? 0 : 1; }
      if (s[pos] === '+') { pos++; return parseFactor(); }
      if (s[pos] === '-') { pos++; return -parseFactor(); }
      if (s[pos] === '(') {
        pos++;
        var v = parseOr();
        skip();
        if (s[pos] === ')') pos++;
        return v;
      }
      var m = /^\d+/.exec(s.slice(pos));
      if (m) { pos += m[0].length; return parseInt(m[0], 10); }
      return 0;
    }
    return String(parseOr());
  };

  function stripPrefix(val, pat, longest) {
    var reStr = pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, longest ? '.*' : '.*?').replace(/\?/g, '.');
    var re = new RegExp('^' + reStr);
    return val.replace(re, '');
  }
  function stripSuffix(val, pat, longest) {
    var reStr = pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
    if (longest) {
      for (var i = 0; i <= val.length; i++) {
        if (new RegExp('^' + reStr + '$').test(val.slice(i))) return val.slice(0, i);
      }
      return val;
    }
    for (var j = val.length; j >= 0; j--) {
      if (new RegExp('^' + reStr + '$').test(val.slice(j))) return val.slice(0, j);
    }
    return val;
  }

  P.expandParam = function (body) {
    // ${#arr[@]} or ${#arr[*]}
    var mArrLen = /^#([A-Za-z_][A-Za-z0-9_]*)\[[@*]\]$/.exec(body);
    if (mArrLen) {
      var a = this.arrays[mArrLen[1]];
      if (a) return String(a.length);
      return Object.prototype.hasOwnProperty.call(this.vars, mArrLen[1]) ? '1' : '0';
    }
    // ${#var}
    var mLen = /^#([A-Za-z_][A-Za-z0-9_]*|\d+)$/.exec(body);
    if (mLen) {
      if (this._opts.nounset && !this.hasVar(mLen[1])) {
        this._nounsetErr = 'bash: ' + mLen[1] + ': unbound variable\n';
        return '';
      }
      return String(this.getVar(mLen[1]).length);
    }
    // ${arr[idx]} or ${arr[@]} or ${arr[*]}
    var mArr = /^([A-Za-z_][A-Za-z0-9_]*)\[([^\]]+)\]$/.exec(body);
    if (mArr) {
      var arr = this.arrays[mArr[1]];
      if (mArr[2] === '@' || mArr[2] === '*') {
        return arr ? arr.join(' ') : this.getVar(mArr[1]);
      }
      var idx = parseInt(this.evalArith(mArr[2]), 10);
      if (arr) return (idx >= 0 && idx < arr.length) ? arr[idx] : '';
      return idx === 0 ? this.getVar(mArr[1]) : '';
    }
    // ${var:-default}, ${var-default}, ${var:=default}, ${var##pat}, ${var#pat}, ${var%%pat}, ${var%pat}
    var mOp = /^([A-Za-z_][A-Za-z0-9_]*|\d+)(:-|:=|-|##|#|%%|%)(.*)$/.exec(body);
    if (mOp) {
      var k = mOp[1], op = mOp[2], arg = this.expandVars(mOp[3]);
      if (op === ':-') { var curD = this.getVar(k); return curD ? curD : arg; }
      if (op === '-') { return this.hasVar(k) ? this.getVar(k) : arg; }
      if (op === ':=') { var curA = this.getVar(k); if (!curA) this.setVar(k, arg); return curA ? curA : arg; }
      if (this._opts.nounset && !this.hasVar(k)) {
        this._nounsetErr = 'bash: ' + k + ': unbound variable\n';
        return '';
      }
      var cur = this.getVar(k);
      if (op === '##') return stripPrefix(cur, arg, true);
      if (op === '#') return stripPrefix(cur, arg, false);
      if (op === '%%') return stripSuffix(cur, arg, true);
      if (op === '%') return stripSuffix(cur, arg, false);
    }
    if (this._opts.nounset && /^([A-Za-z_][A-Za-z0-9_]*|\d+)$/.test(body) && !this.hasVar(body)) {
      this._nounsetErr = 'bash: ' + body + ': unbound variable\n';
      return '';
    }
    return this.getVar(body);
  };

  P.expandVars = function (s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (s[i] === '\u0001' && s[i + 1] === '$') { out += '$'; i++; continue; }
      if (s[i] !== '$') { out += s[i]; continue; }
      var nxt = s[i + 1];
      if (nxt === '(') {
        var sub = readSubst(s, i);
        if (!sub.closed) { out += s.slice(i); break; }
        if (s[i + 2] === '(' && s[sub.end - 2] === ')') {
          out += this.evalArith(s.slice(i + 3, sub.end - 2));
        } else {
          var inner = s.slice(i + 2, sub.end - 1);
          if (this._subDepth < 6) {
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
        var depth = 1, j = i + 2;
        while (j < s.length && depth > 0) {
          if (s[j] === '{') depth++;
          else if (s[j] === '}') depth--;
          j++;
        }
        if (depth === 0) {
          out += this.expandParam(s.slice(i + 2, j - 1));
          i = j - 1;
          continue;
        }
      }
      if (nxt === '?' || nxt === '#' || nxt === '@' || nxt === '*' || nxt === '$' || nxt === '!' || (nxt >= '0' && nxt <= '9')) {
        if (nxt >= '1' && nxt <= '9' && this._opts.nounset && !this.hasVar(nxt)) {
          this._nounsetErr = 'bash: ' + nxt + ': unbound variable\n';
        } else {
          out += this.getVar(nxt);
        }
        i++;
        continue;
      }
      if (nxt && /[A-Za-z_]/.test(nxt)) {
        var m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i + 1));
        if (this._opts.nounset && !this.hasVar(m[0])) {
          this._nounsetErr = 'bash: ' + m[0] + ': unbound variable\n';
        } else {
          out += this.getVar(m[0]);
        }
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

  // Mở rộng token thành danh sách đối số (hỗ trợ đúng "${arr[@]}" và "$@" giữ nguyên khoảng trắng)
  P.expandTokenMulti = function (t) {
    if (t.parts && t.parts.length === 1 && t.parts[0].qtype === '"') {
      var raw = t.parts[0].v;
      if (raw === '$@') return (this._scriptArgs || []).slice();
      var mArrAt = /^\$\{([A-Za-z_][A-Za-z0-9_]*)\[@\]\}$/.exec(raw);
      if (mArrAt) {
        if (this.arrays[mArrAt[1]]) return this.arrays[mArrAt[1]].slice();
        var sv = this.getVar(mArrAt[1]);
        return sv ? [sv] : [];
      }
    }
    if (!t.quoted) {
      var rawU = t.v;
      if (rawU === '$@' || rawU === '$*') {
        var sList = [];
        (this._scriptArgs || []).forEach(function (arg) {
          arg.split(/\s+/).filter(Boolean).forEach(function (w) { sList.push(w); });
        });
        return sList;
      }
      var mArrU = /^\$\{([A-Za-z_][A-Za-z0-9_]*)\[[@*]\]\}$/.exec(rawU);
      if (mArrU && this.arrays[mArrU[1]]) {
        var uList = [];
        this.arrays[mArrU[1]].forEach(function (el) {
          String(el).split(/\s+/).filter(Boolean).forEach(function (w) { uList.push(w); });
        });
        return uList;
      }
      // Trong Bash, mở rộng ngoặc nhọn {a,b} diễn ra TRƯỚC mở rộng biến $var / $(...)
      var bracedRaw = expandBracesWord(rawU);
      var hasBareExpansion = t.parts && t.parts.some(function (p) { return !p.qtype && /\$(?:[A-Za-z_0-9@*{(\?#])/.test(p.v); });
      var finalWords = [];
      var self = this;
      bracedRaw.forEach(function (rawPiece) {
        var bw = self.expandVars(rawPiece);
        var pieces;
        if (hasBareExpansion) {
          pieces = /\s/.test(bw) ? bw.trim().split(/\s+/).filter(Boolean) : (bw === '' ? [] : [bw]);
        } else {
          pieces = [bw];
        }
        pieces.forEach(function (pc) {
          Array.prototype.push.apply(finalWords, self.glob(pc));
        });
      });
      return finalWords;
    }
    return [this.expandToken(t)];
  };

  P.exists = function (path) { return !!this.get(this.abs(path)); };
  P.node = function (path) { return this.get(this.abs(path)); };

  // glob: hỗ trợ ở phần cuối của đường dẫn
  P.glob = function (arg) {
    if (!/[*?]/.test(arg)) return [arg];
    var i = arg.lastIndexOf('/');
    var dpart = i >= 0 ? arg.slice(0, i + 1) : '';
    var pat = i >= 0 ? arg.slice(i + 1) : arg;
    var dAbs = this.abs(dpart || '.');
    if (!this.canTraverse(dAbs)) return [arg];
    var dn = this.get(dAbs);
    if (!dn || dn.type !== 'dir' || !this.canRead(dn) || !this.canExec(dn)) return [arg];
    var re = globToRegex(pat);
    var out = Object.keys(dn.children).sort().filter(function (n) {
      return re.test(n) && (n[0] !== '.' || pat[0] === '.');
    }).map(function (n) { return dpart + n; });
    if (out.length) return out;
    return this._opts.nullglob ? [] : [arg];
  };

  // Tìm toán tử heredoc (<< hoặc <<-, KHÔNG khớp <<<) ngoài dấu nháy ở bất kỳ vị trí nào trên dòng
  function findHeredocInLine(ln) {
    if (/^\s*#/.test(ln)) return null;
    var q = null;
    for (var i = 0; i < ln.length; i++) {
      var c = ln[i];
      if (q) {
        if (q === '"' && c === '\\' && i + 1 < ln.length) { i++; continue; }
        if (c === q) q = null;
        continue;
      }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '#' && (i === 0 || /\s/.test(ln[i - 1]))) break;
      if (c === '<' && ln[i + 1] === '<' && ln[i - 1] !== '<' && ln[i + 2] !== '<') {
        var m = /^<<(-?)\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\2/.exec(ln.slice(i));
        if (m) {
          return {
            index: i,
            length: m[0].length,
            stripTab: m[1] === '-',
            quoted: !!m[2],
            delim: m[3]
          };
        }
      }
    }
    return null;
  }

  // Phân tích khối nhiều dòng kèm heredoc (<< 'EOF' đặt trước hay sau > file đều được)
  function parseSourceItems(src) {
    var rawLines = src.replace(/\r\n?/g, '\n').split('\n');
    var items = [];
    for (var i = 0; i < rawLines.length; i++) {
      var ln = rawLines[i];
      var hd = findHeredocInLine(ln);
      if (hd) {
        var cmdPart = (ln.slice(0, hd.index) + ' ' + ln.slice(hd.index + hd.length)).trim();
        var bodyLines = [];
        i++;
        while (i < rawLines.length) {
          var check = hd.stripTab ? rawLines[i].replace(/^\t+/, '') : rawLines[i];
          if (check === hd.delim) break;
          bodyLines.push(check);
          i++;
        }
        items.push({ line: cmdPart, heredoc: bodyLines.join('\n') + (bodyLines.length ? '\n' : ''), hdQuoted: hd.quoted });
      } else {
        items.push({ line: ln, heredoc: null, hdQuoted: false });
      }
    }
    return items;
  }

  // Phân tích mẫu case: tách pattern và phần lệnh sau dấu ')' không nằm trong nháy
  function splitCaseHeader(cl) {
    var q = null, start = cl[0] === '(' ? 1 : 0;
    for (var i = start; i < cl.length; i++) {
      var c = cl[i];
      if (q) {
        if (q === '"' && c === '\\' && i + 1 < cl.length) { i++; continue; }
        if (c === q) q = null;
        continue;
      }
      if (c === "'" || c === '"') { q = c; continue; }
      if (c === '\\' && i + 1 < cl.length) { i++; continue; }
      if (c === ')') return { rawPat: cl.slice(start, i), tail: cl.slice(i + 1) };
    }
    return null;
  }

  function splitCasePatterns(rawPat) {
    var pats = [], cur = '', q = null;
    for (var i = 0; i < rawPat.length; i++) {
      var c = rawPat[i];
      if (q) {
        if (q === '"' && c === '\\' && i + 1 < rawPat.length) { cur += c + rawPat[++i]; continue; }
        if (c === q) q = null;
        cur += c; continue;
      }
      if (c === "'" || c === '"') { q = c; cur += c; continue; }
      if (c === '\\' && i + 1 < rawPat.length) { cur += c + rawPat[++i]; continue; }
      if (c === '|') { pats.push(cur.trim()); cur = ''; continue; }
      cur += c;
    }
    pats.push(cur.trim());
    return pats;
  }

  function casePatToRegex(rawPat) {
    var re = '^', q = null;
    for (var k = 0; k < rawPat.length; k++) {
      var ch = rawPat[k];
      if (q) {
        if (q === '"' && ch === '\\' && k + 1 < rawPat.length) {
          re += rawPat[++k].replace(/[.+^${}()|[\]\\*?]/g, '\\$&');
          continue;
        }
        if (ch === q) { q = null; continue; }
        re += ch.replace(/[.+^${}()|[\]\\*?]/g, '\\$&');
      } else {
        if (ch === "'" || ch === '"') { q = ch; continue; }
        if (ch === '\\' && k + 1 < rawPat.length) {
          re += rawPat[++k].replace(/[.+^${}()|[\]\\*?]/g, '\\$&');
        } else if (ch === '*') re += '.*';
        else if (ch === '?') re += '.';
        else re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
      }
    }
    return new RegExp(re + '$');
  }

  function lineHasCompoundKeyword(t) {
    var q = null, paren = 0;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) {
        if (q === '"' && c === '\\' && i + 1 < t.length) { i++; continue; }
        if (c === q) q = null;
        continue;
      }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '#' && (i === 0 || /\s/.test(t[i - 1]))) break;
      if (c === '(') { paren++; continue; }
      if (c === ')') { if (paren > 0) paren--; continue; }
      if (paren === 0 && (i === 0 || /[;\s|&]/.test(t[i - 1]))) {
        var sub = t.slice(i);
        if (/^(if|elif|for|while|until|case)\s/.test(sub)) return true;
        if (/^(?:function\s+)?[A-Za-z_][A-Za-z0-9_]*\s*(?:\(\s*\))?\s*\{/.test(sub) && i === 0) return true;
      }
    }
    return false;
  }

  // Tách 1 dòng có chứa từ khóa khối (if ...; then ...; fi | for ...; do ...; done | cmd | while ... | fn() { ... })
  function expandOneLineBlock(line) {
    var t = line.trim();
    if (!lineHasCompoundKeyword(t)) return [t];
    var out = [], cur = '', q = null, paren = 0, grpBrace = 0;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) {
        if (q === '"' && c === '\\' && i + 1 < t.length) { cur += c + t[i + 1]; i++; continue; }
        if (c === q) q = null;
        cur += c; continue;
      }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === '(') { paren++; cur += c; continue; }
      if (c === ')') { if (paren > 0) paren--; cur += c; continue; }
      if (c === ';' && t[i + 1] === ';' && paren === 0 && grpBrace === 0) {
        cur += ';;'; i++;
        if (cur.trim()) out.push(cur.trim());
        cur = ''; continue;
      }
      if (c === ';' && paren === 0 && grpBrace === 0) {
        if (cur.trim()) out.push(cur.trim());
        cur = ''; continue;
      }
      if (c === '{' && paren === 0 && /^(function\s+)?[A-Za-z_][A-Za-z0-9_]*\s*(\(\s*\))?\s*$/.test(cur)) {
        out.push(cur.trim() + ' {'); cur = ''; continue;
      }
      if (c === '{' && paren === 0 && (cur === '' || /[\s;&|]$/.test(cur)) && (i + 1 === t.length || /\s/.test(t[i + 1]))) {
        grpBrace++; cur += c; continue;
      }
      if (c === '}' && paren === 0 && grpBrace > 0) {
        grpBrace--; cur += c; continue;
      }
      if (c === '}' && paren === 0 && grpBrace === 0 && cur.trim() === '') {
        out.push('}'); continue;
      }
      if (c === '}' && paren === 0 && grpBrace === 0 && /;\s*$/.test(cur)) {
        if (cur.trim()) out.push(cur.trim());
        out.push('}'); cur = ''; continue;
      }
      cur += c;
    }
    if (cur.trim()) out.push(cur.trim());
    var norm = [];
    out.forEach(function (seg) {
      var m = /^(then|do|else)\s+(.+)$/.exec(seg);
      if (m) { norm.push(m[1]); norm.push(m[2]); }
      else {
        var mEnd = /^(.+?)\s+(fi|done|esac|\})$/.exec(seg);
        if (mEnd && !/^\s*(echo|printf)\b/.test(mEnd[1])) { norm.push(mEnd[1]); norm.push(mEnd[2]); }
        else norm.push(seg);
      }
    });
    return norm;
  }

  function hasCompoundSyntax(src) {
    var trimmed = src.trim();
    if (src.indexOf('\n') >= 0) return true;
    if (findHeredocInLine(trimmed)) return true;
    if (lineHasCompoundKeyword(trimmed)) return true;
    if (/^\(\(.*\)\)$/.test(trimmed)) return true;
    return false;
  }

  P.run = function (line, opts) {
    var trimmed = line.trim();
    if (!trimmed || trimmed[0] === '#') return { out: '', err: '', code: 0 };
    if (hasCompoundSyntax(line)) {
      if (!(opts && opts.noHistory)) this.history.push(trimmed);
      var rawItems = parseSourceItems(line);
      var items = [];
      rawItems.forEach(function (it) {
        if (it.heredoc != null) { items.push(it); return; }
        var subLines = expandOneLineBlock(it.line);
        subLines.forEach(function (sl) { items.push({ line: sl, heredoc: null, hdQuoted: false }); });
      });
      return this.execBlock(items, 0, items.length);
    }
    return this.runSimpleLine(trimmed, opts);
  };

  P.execBlock = function (items, start, end) {
    var out = '', err = '', code = 0, didClear = false;
    var self = this;

    function mergeRes(r) {
      if (!r) return;
      if (r.clear) { out = ''; err = ''; didClear = true; }
      out += r.out || '';
      err += r.err || '';
      if (r.code != null) code = r.code;
    }

    function findMatching(idx, openRe, closeRe) {
      var depth = 0;
      for (var k = idx; k < end; k++) {
        var s = items[k].line.trim();
        if (!s || s[0] === '#') continue;
        if (openRe.test(s)) depth++;
        if (closeRe.test(s)) {
          depth--;
          if (depth === 0) return k;
        }
      }
      return -1;
    }

    for (var i = start; i < end; i++) {
      var it = items[i];
      var s = it.line.trim();
      if (!s || s[0] === '#') continue;

      // 0) Khối gom lệnh nhiều dòng: { ... } [> file | >> file | | cmd]
      if (s === '{') {
        var grpEnd = -1, gDepth = 1;
        for (var gk = i + 1; gk < end; gk++) {
          var gl = items[gk].line.trim();
          if (!gl || gl[0] === '#') continue;
          if (gl === '{' || /\{\s*$/.test(gl)) gDepth++;
          if (/^\}/.test(gl)) {
            gDepth--;
            if (gDepth === 0) { grpEnd = gk; break; }
          }
        }
        if (grpEnd < 0) {
          err += 'bash: syntax error: unexpected end of file (missing `}\')\n';
          self.lastCode = 2;
          return { out: out, err: err, code: 2, clear: didClear };
        }
        var gRes = self.execBlock(items, i + 1, grpEnd);
        var closeTail = items[grpEnd].line.trim().slice(1).trim();
        var gOut = gRes.out || '', gErr = gRes.err || '', gCode = gRes.code != null ? gRes.code : 0;
        if (closeTail) {
          if (closeTail[0] === '|') {
            var pipeRest = closeTail.slice(1).trim();
            var pRes = self.runSimpleLine(pipeRest, { noHistory: true, initStdin: gOut });
            gOut = pRes.out || '';
            gErr += pRes.err || '';
            gCode = self._opts.pipefail && gCode !== 0 ? gCode : (pRes.code != null ? pRes.code : 0);
          } else {
            var rToks = tokenize(closeTail);
            if (rToks.toks) {
              var gRedirOut = null, gRedirErr = null, gMergeErrToFile = false, gMergeErrToOut = false, gErrNull = false;
              for (var rti = 0; rti < rToks.toks.length; rti++) {
                var rt = rToks.toks[rti];
                if (rt.t !== 'op') continue;
                if (rt.v === '2>/dev/null') { gErrNull = true; continue; }
                if (rt.v === '2>&1') { if (gRedirOut) gMergeErrToFile = true; else gMergeErrToOut = true; continue; }
                var rNext = rToks.toks[rti + 1];
                if (!rNext || rNext.t !== 'w') continue;
                var rp = self.expandToken(rNext);
                if (rt.v === '>' || rt.v === '>>') gRedirOut = { mode: rt.v, path: rp };
                else if (rt.v === '2>' || rt.v === '2>>') gRedirErr = { mode: rt.v === '2>>' ? '>>' : '>', path: rp };
                else if (rt.v === '&>' || rt.v === '&>>') { gRedirOut = { mode: rt.v === '&>>' ? '>>' : '>', path: rp }; gMergeErrToFile = true; }
                rti++;
              }
              if (gErrNull) gErr = '';
              if (gMergeErrToFile && gErr) { gOut += gErr; gErr = ''; }
              if (gRedirErr) {
                if (gRedirErr.path !== '/dev/null') {
                  var gwe = self.writeFile(gRedirErr.path, gErr, gRedirErr.mode === '>>');
                  if (gwe) { gErr = gwe; gCode = 1; } else gErr = '';
                } else gErr = '';
              }
              if (gRedirOut) {
                if (gRedirOut.path === '/dev/null') gOut = '';
                else {
                  var gwo = self.writeFile(gRedirOut.path, gOut, gRedirOut.mode === '>>');
                  if (gwo) { gErr += gwo; gCode = 1; }
                  gOut = '';
                }
              }
              if (gMergeErrToOut && gErr) { gOut += gErr; gErr = ''; }
            }
          }
        }
        mergeRes({ out: gOut, err: gErr, code: gCode, clear: gRes.clear });
        self.lastCode = code;
        if (gRes.exit || gRes.ret || gRes.brk || gRes.cont) {
          return { out: out, err: err, code: code, clear: didClear, exit: gRes.exit, ret: gRes.ret, brk: gRes.brk, cont: gRes.cont };
        }
        i = grpEnd;
        continue;
      }

      // 1) Định nghĩa hàm: name() { ... } hoặc function name { ... }
      var fnM = /^(?:function\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*(?:\(\s*\))?\s*\{(.*)$/.exec(s);
      if (fnM && !/^(if|for|while|until|case)\b/.test(fnM[1])) {
        var fnName = fnM[1];
        var restAfterBrace = fnM[2].trim();
        var fnBody = [];
        if (restAfterBrace && /\}\s*$/.test(restAfterBrace)) {
          var inlineBody = restAfterBrace.replace(/\}\s*$/, '').trim();
          expandOneLineBlock(inlineBody).forEach(function (sl) { fnBody.push({ line: sl, heredoc: null, hdQuoted: false }); });
        } else {
          if (restAfterBrace) fnBody.push({ line: restAfterBrace, heredoc: null, hdQuoted: false });
          var depth = 1;
          var j = i + 1;
          while (j < end && depth > 0) {
            var ln = items[j].line.trim();
            if (/\{\s*$/.test(ln) && !/^#/.test(ln)) depth++;
            if (/^\}/.test(ln)) {
              depth--;
              if (depth === 0) break;
            }
            fnBody.push(items[j]);
            j++;
          }
          if (depth !== 0) {
            err += 'bash: syntax error: unexpected end of file (missing `}\')\n';
            self.lastCode = 2;
            return { out: out, err: err, code: 2, clear: didClear };
          }
          i = j;
        }
        self.funcs[fnName] = fnBody;
        code = 0; self.lastCode = 0;
        continue;
      }

      // 2) if ... then ... [elif ...] [else ...] fi
      if (/^if\s+/.test(s)) {
        var fiIdx = findMatching(i, /^if\s+/, /^fi(\s|;|$)/);
        if (fiIdx < 0) {
          err += 'bash: syntax error: unexpected end of file (missing `fi\')\n';
          self.lastCode = 2;
          return { out: out, err: err, code: 2, clear: didClear };
        }
        // Tách nhánh if / elif / else ở depth 0
        var branches = [];
        var curCond = s.replace(/^if\s+/, '').replace(/;\s*then\s*$/, '').trim();
        var curStart = i + 1;
        if (curStart < fiIdx && items[curStart].line.trim() === 'then') curStart++;
        var depthIf = 0;
        for (var k = curStart; k < fiIdx; k++) {
          var lk = items[k].line.trim();
          if (/^if\s+/.test(lk)) { depthIf++; continue; }
          if (/^fi(\s|;|$)/.test(lk)) { depthIf--; continue; }
          if (depthIf === 0 && /^elif\s+/.test(lk)) {
            branches.push({ cond: curCond, from: curStart, to: k });
            curCond = lk.replace(/^elif\s+/, '').replace(/;\s*then\s*$/, '').trim();
            curStart = k + 1;
            if (curStart < fiIdx && items[curStart].line.trim() === 'then') curStart++;
          } else if (depthIf === 0 && /^else(\s|;|$)/.test(lk)) {
            branches.push({ cond: curCond, from: curStart, to: k });
            curCond = null;
            curStart = k + 1;
          }
        }
        branches.push({ cond: curCond, from: curStart, to: fiIdx });
        var matched = false;
        for (var b = 0; b < branches.length; b++) {
          var br = branches[b];
          var ok = true;
          if (br.cond !== null) {
            var cr = self.run(br.cond, { noHistory: true });
            out += cr.out || ''; err += cr.err || '';
            ok = (cr.code === 0);
          }
          if (ok) {
            matched = true;
            var brRes = self.execBlock(items, br.from, br.to);
            mergeRes(brRes);
            if (brRes.exit || brRes.ret || brRes.brk || brRes.cont) {
              return { out: out, err: err, code: code, clear: didClear, exit: brRes.exit, ret: brRes.ret, brk: brRes.brk, cont: brRes.cont };
            }
            break;
          }
        }
        if (!matched) { code = 0; self.lastCode = 0; }
        i = fiIdx;
        continue;
      }

      // 3) for ... do ... done
      if (/^for\s+/.test(s)) {
        var doneIdx = findMatching(i, /^(for|while|until)\s+/, /^done(\s|;|$)/);
        if (doneIdx < 0) {
          err += 'bash: syntax error: unexpected end of file (missing `done\')\n';
          self.lastCode = 2;
          return { out: out, err: err, code: 2, clear: didClear };
        }
        var bodyStart = i + 1;
        if (bodyStart < doneIdx && items[bodyStart].line.trim() === 'do') bodyStart++;
        var header = s.replace(/^for\s+/, '').replace(/;\s*do\s*$/, '').trim();
        var cStyle = /^\(\(\s*([^;]*);\s*([^;]*);\s*([^)]*)\)\)$/.exec(header);
        var safety = 0;
        if (cStyle) {
          if (cStyle[1].trim()) self.evalArith(cStyle[1].trim());
          while (safety++ < 500) {
            var condOk = !cStyle[2].trim() || parseInt(self.evalArith(cStyle[2].trim()), 10) !== 0;
            if (!condOk) break;
            var lrC = self.execBlock(items, bodyStart, doneIdx);
            mergeRes(lrC);
            if (lrC.exit || lrC.ret) return { out: out, err: err, code: code, clear: didClear, exit: lrC.exit, ret: lrC.ret };
            if (lrC.brk) break;
            if (cStyle[3].trim()) self.evalArith(cStyle[3].trim());
          }
        } else {
          var fIn = /^([A-Za-z_][A-Za-z0-9_]*)\s+in\s*(.*)$/.exec(header);
          if (!fIn) {
            err += 'bash: syntax error near `for\'\n'; self.lastCode = 2;
            return { out: out, err: err, code: 2, clear: didClear };
          }
          var varName = fIn[1];
          var listTk = tokenize(fIn[2]);
          if (listTk.error) { err += 'bash: ' + listTk.error + '\n'; self.lastCode = 2; return { out: out, err: err, code: 2 }; }
          var vals = [];
          listTk.toks.forEach(function (tk) {
            Array.prototype.push.apply(vals, self.expandTokenMulti(tk));
          });
          for (var vi = 0; vi < vals.length && safety++ < 500; vi++) {
            self.setVar(varName, vals[vi]);
            var lrF = self.execBlock(items, bodyStart, doneIdx);
            mergeRes(lrF);
            if (lrF.exit || lrF.ret) return { out: out, err: err, code: code, clear: didClear, exit: lrF.exit, ret: lrF.ret };
            if (lrF.brk) break;
          }
        }
        i = doneIdx;
        continue;
      }

      // 4) [producer |] while / until ... do ... done [< file | <<< str]
      var pipeWhileM = /^(.+?)\s*\|\s*(while|until)\s+(.+)$/.exec(s);
      if (/^(while|until)\s+/.test(s) || pipeWhileM) {
        var isUntil = pipeWhileM ? (pipeWhileM[2] === 'until') : /^until\s+/.test(s);
        var wDoneIdx = findMatching(i, /^(?:.+\|\s*)?(for|while|until)\s+/, /^done(\s|<|;|$)/);
        if (wDoneIdx < 0) {
          err += 'bash: syntax error: unexpected end of file (missing `done\')\n';
          self.lastCode = 2;
          return { out: out, err: err, code: 2, clear: didClear };
        }
        var wCondRaw = pipeWhileM ? pipeWhileM[3] : s.replace(/^(while|until)\s+/, '');
        var wCond = wCondRaw.replace(/;\s*do\s*$/, '').trim();
        var wBodyStart = i + 1;
        if (wBodyStart < wDoneIdx && items[wBodyStart].line.trim() === 'do') wBodyStart++;
        // Hỗ trợ `producer | while read`, `done <<< "str"` và `done < "$file"`
        var doneLine = items[wDoneIdx].line.trim();
        var hereRedirM = /^done\s*<<<\s*(.+)$/.exec(doneLine);
        var inRedirM = !hereRedirM ? /^done\s*<\s*(.+)$/.exec(doneLine) : null;
        var feedLines = null;
        if (pipeWhileM) {
          var prRes = self.run(pipeWhileM[1].trim(), { noHistory: true });
          err += prRes.err || '';
          feedLines = (prRes.out || '').replace(/\r\n?/g, '\n').split('\n');
          if (feedLines.length && feedLines[feedLines.length - 1] === '') feedLines.pop();
        } else if (hereRedirM) {
          var hTk = tokenize(hereRedirM[1].trim());
          var hText = (hTk.toks && hTk.toks[0]) ? self.expandToken(hTk.toks[0]) : '';
          feedLines = hText.replace(/\r\n?/g, '\n').split('\n');
        } else if (inRedirM) {
          var rTk = tokenize(inRedirM[1].trim());
          var fPath = (rTk.toks && rTk.toks[0]) ? self.expandToken(rTk.toks[0]) : '';
          var rf = self.readUserFile(fPath, 'bash');
          if (rf.err) { err += rf.err; code = 1; self.lastCode = 1; i = wDoneIdx; continue; }
          feedLines = rf.content.replace(/\r\n?/g, '\n').split('\n');
          if (feedLines.length && feedLines[feedLines.length - 1] === '') feedLines.pop();
        }
        var prevFeed = self._lineFeed;
        if (feedLines) self._lineFeed = { lines: feedLines, idx: 0 };
        try {
          var wGuard = 0;
          while (wGuard++ < 500) {
            var wcr = self.run(wCond, { noHistory: true });
            out += wcr.out || ''; err += wcr.err || '';
            var keepGoing = isUntil ? (wcr.code !== 0) : (wcr.code === 0);
            if (!keepGoing) break;
            var wRes = self.execBlock(items, wBodyStart, wDoneIdx);
            mergeRes(wRes);
            if (wRes.exit || wRes.ret) return { out: out, err: err, code: code, clear: didClear, exit: wRes.exit, ret: wRes.ret };
            if (wRes.brk) break;
          }
        } finally {
          self._lineFeed = prevFeed;
        }
        i = wDoneIdx;
        continue;
      }

      // 5) case WORD in ... esac
      if (/^case\s+/.test(s)) {
        var esacIdx = findMatching(i, /^case\s+/, /^esac(\s|;|$)/);
        if (esacIdx < 0) {
          err += 'bash: syntax error: unexpected end of file (missing `esac\')\n';
          self.lastCode = 2;
          return { out: out, err: err, code: 2, clear: didClear };
        }
        var cM = /^case\s+(.+?)\s+in\b/.exec(s);
        var wordRaw = cM ? cM[1].trim() : '';
        var wTk = tokenize(wordRaw);
        var caseVal = (wTk.toks && wTk.toks[0]) ? self.expandToken(wTk.toks[0]) : '';
        // Phân tích từng nhánh pat) ... ;; (giữ nguyên trích dẫn như '*')
        var matchedCase = false;
        var ci = i + 1;
        while (ci < esacIdx) {
          var cl = items[ci].line.trim();
          if (!cl || cl[0] === '#') { ci++; continue; }
          var hdr = splitCaseHeader(cl);
          if (!hdr) { ci++; continue; }
          var pats = splitCasePatterns(hdr.rawPat);
          var armItems = [];
          var tail = hdr.tail.trim();
          var endsHere = /;;\s*$/.test(tail);
          if (tail) armItems.push({ line: tail.replace(/;;\s*$/, '').trim(), heredoc: null, hdQuoted: false });
          if (!endsHere) {
            ci++;
            while (ci < esacIdx) {
              var al = items[ci].line.trim();
              if (/;;\s*$/.test(al)) {
                var cleanAl = al.replace(/;;\s*$/, '').trim();
                if (cleanAl) armItems.push({ line: cleanAl, heredoc: items[ci].heredoc, hdQuoted: items[ci].hdQuoted });
                break;
              }
              armItems.push(items[ci]);
              ci++;
            }
          }
          if (!matchedCase && pats.some(function (p) { return casePatToRegex(p).test(caseVal); })) {
            matchedCase = true;
            var armRes = self.execBlock(armItems, 0, armItems.length);
            mergeRes(armRes);
            if (armRes.exit || armRes.ret || armRes.brk || armRes.cont) {
              return { out: out, err: err, code: code, clear: didClear, exit: armRes.exit, ret: armRes.ret, brk: armRes.brk, cont: armRes.cont };
            }
          }
          ci++;
        }
        i = esacIdx;
        continue;
      }

      // 6) break / continue
      if (s === 'break') return { out: out, err: err, code: 0, clear: didClear, brk: true };
      if (s === 'continue') return { out: out, err: err, code: 0, clear: didClear, cont: true };

      // 7) Biểu thức số học (( ... ))
      if (/^\(\(.+\)\)$/.test(s)) {
        var arVal = parseInt(self.evalArith(s.slice(2, -2)), 10) || 0;
        code = arVal !== 0 ? 0 : 1;
        self.lastCode = code;
        continue;
      }

      // 8) Dòng lệnh thường (kèm heredoc nếu có)
      var hdStdin = null;
      if (it.heredoc != null) {
        if (it.hdQuoted) {
          hdStdin = it.heredoc;
        } else {
          var escHd = it.heredoc.replace(/\\\\/g, '\u0002').replace(/\\\$/g, '\u0001$');
          hdStdin = self.expandVars(escHd).replace(/\u0002/g, '\\');
        }
      }
      var res = self.runSimpleLine(s, { noHistory: true, initStdin: hdStdin });
      mergeRes(res);
      if (res.exit || res.ret || res.brk || res.cont) {
        return { out: out, err: err, code: code, clear: didClear, exit: res.exit, ret: res.ret, brk: res.brk, cont: res.cont };
      }
      if (self._opts.errexit && code !== 0) {
        return { out: out, err: err, code: code, clear: didClear, exit: true };
      }
    }
    return { out: out, err: err, code: code, clear: didClear };
  };

  P.runChainTokens = function (toks, initStdin) {
    // Tách theo ; && || (KHÔNG tách bên trong [[ ... ]] hoặc nhóm { ... })
    var chains = [], curTokens = [], lastSep = null, inDblBracket = false, braceDepth = 0;
    toks.forEach(function (t) {
      if (t.t === 'w' && !t.quoted && t.v === '[[') inDblBracket = true;
      else if (t.t === 'w' && !t.quoted && t.v === ']]') inDblBracket = false;
      else if (t.t === 'w' && !t.quoted && t.v === '{' && !inDblBracket) braceDepth++;
      else if (t.t === 'w' && !t.quoted && t.v === '}' && !inDblBracket && braceDepth > 0) braceDepth--;
      if (t.t === 'sep' && !inDblBracket && braceDepth === 0) {
        chains.push({ sep: lastSep, toks: curTokens });
        curTokens = [];
        lastSep = t.v;
      } else {
        curTokens.push(t);
      }
    });
    if (curTokens.length || lastSep) chains.push({ sep: lastSep, toks: curTokens });

    var totalOut = '', totalErr = '', lastCode = 0, didClear = false, didExit = false, didRet = false, didBrk = false, didCont = false;
    for (var c = 0; c < chains.length; c++) {
      var item = chains[c];
      if (!item.toks.length) continue;
      if (item.sep === '&&' && lastCode !== 0) continue;
      if (item.sep === '||' && lastCode === 0) continue;
      var res = this.runPipeline(item.toks, c === 0 ? initStdin : null);
      if (res.clear) { totalOut = ''; totalErr = ''; didClear = true; }
      totalOut += res.out || '';
      totalErr += res.err || '';
      lastCode = res.code != null ? res.code : (res.err ? 1 : 0);
      this.lastCode = lastCode;
      if (res.exit) { didExit = true; break; }
      if (res.ret) { didRet = true; break; }
      if (res.brk) { didBrk = true; break; }
      if (res.cont) { didCont = true; break; }
    }
    return { out: totalOut, err: totalErr, code: lastCode, clear: didClear, exit: didExit, ret: didRet, brk: didBrk, cont: didCont };
  };

  P.runSimpleLine = function (line, opts) {
    line = line.trim();
    if (!line || line[0] === '#') return { out: '', err: '', code: 0 };
    if (!(opts && opts.noHistory)) this.history.push(line);

    // Kiểm tra gán mảng: arr=(a b "c d") hoặc arr+=(e f) hoặc arr[1]=x
    var arrAssign = /^([A-Za-z_][A-Za-z0-9_]*)(\+?=)\((.*)\)$/.exec(line);
    if (arrAssign) {
      var aname = arrAssign[1], aop = arrAssign[2], ainner = arrAssign[3].trim();
      var atk = tokenize(ainner);
      if (atk.error) { this.lastCode = 2; return { out: '', err: 'bash: ' + atk.error + '\n', code: 2 }; }
      var self = this;
      var elems = [];
      atk.toks.forEach(function (t) { Array.prototype.push.apply(elems, self.expandTokenMulti(t)); });
      if (aop === '+=') this.arrays[aname] = (this.arrays[aname] || []).concat(elems);
      else this.arrays[aname] = elems;
      this.lastCode = 0;
      return { out: '', err: '', code: 0 };
    }
    var arrEl = /^([A-Za-z_][A-Za-z0-9_]*)\[([^\]]+)\]=(.*)$/.exec(line);
    if (arrEl) {
      var aidx = parseInt(this.evalArith(arrEl[2]), 10) || 0;
      if (!this.arrays[arrEl[1]]) this.arrays[arrEl[1]] = [];
      var vtk = tokenize(arrEl[3]);
      this.arrays[arrEl[1]][aidx] = (vtk.toks && vtk.toks[0]) ? this.expandToken(vtk.toks[0]) : '';
      this.lastCode = 0;
      return { out: '', err: '', code: 0 };
    }

    var tk = tokenize(line);
    if (tk.error) { this.lastCode = 2; return { out: '', err: 'bash: ' + tk.error + '\n', code: 2 }; }
    return this.runChainTokens(tk.toks, opts ? opts.initStdin : null);
  };

  P.execScript = function (path, requireExec, scriptArgs, scriptOpts) {
    scriptOpts = scriptOpts || {};
    this._depth = (this._depth || 0) + 1;
    if (this._depth > 8) { this._depth--; return { out: '', err: 'bash: recursion depth exceeded\n', code: 1 }; }
    var prevArgs = this._scriptArgs, prevName = this._scriptName, prevTrap = this._exitTrap;
    var prevOpts = { errexit: this._opts.errexit, nounset: this._opts.nounset, xtrace: this._opts.xtrace, pipefail: this._opts.pipefail, nullglob: this._opts.nullglob };
    if (!scriptOpts.inCurrentShell) {
      this._scriptArgs = scriptArgs || [];
      this._scriptName = path;
      this._exitTrap = null;
    }
    if (scriptOpts.xtrace) this._opts.xtrace = true;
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
      var rawItems = parseSourceItems(n.content);
      var items = [];
      rawItems.forEach(function (it) {
        if (it.heredoc != null) { items.push(it); return; }
        expandOneLineBlock(it.line).forEach(function (sl) { items.push({ line: sl, heredoc: null, hdQuoted: false }); });
      });
      if (scriptOpts.checkOnly) {
        // Kiểm tra cú pháp cơ bản (-n): đếm cặp if/fi, for/while/until/done, case/esac, {/}, quotes
        var dIf = 0, dLoop = 0, dCase = 0, dBrace = 0;
        for (var ci = 0; ci < items.length; ci++) {
          var cl = items[ci].line.trim();
          if (!cl || cl[0] === '#') continue;
          var chk = tokenize(cl);
          if (chk.error) return { out: '', err: path + ': line ' + (ci + 1) + ': ' + chk.error + '\n', code: 2 };
          if (/^if\s+/.test(cl)) dIf++;
          if (/^fi(\s|;|$)/.test(cl)) dIf--;
          if (/^(?:.+\|\s*)?(for|while|until)\s+/.test(cl)) dLoop++;
          if (/^done(\s|<|;|$)/.test(cl)) dLoop--;
          if (/^case\s+/.test(cl)) dCase++;
          if (/^esac(\s|;|$)/.test(cl)) dCase--;
          if (cl === '{' || /^(?:function\s+)?[A-Za-z_][A-Za-z0-9_]*\s*(?:\(\s*\))?\s*\{\s*$/.test(cl)) dBrace++;
          if (/^\}/.test(cl)) dBrace--;
        }
        if (dIf !== 0) return { out: '', err: path + ': syntax error: unexpected end of file (missing fi)\n', code: 2 };
        if (dLoop !== 0) return { out: '', err: path + ': syntax error: unexpected end of file (missing done)\n', code: 2 };
        if (dCase !== 0) return { out: '', err: path + ': syntax error: unexpected end of file (missing esac)\n', code: 2 };
        if (dBrace !== 0) return { out: '', err: path + ": syntax error: unexpected end of file (missing `}')\n", code: 2 };
        return { out: '', err: '', code: 0 };
      }
      var res = this.execBlock(items, 0, items.length);
      var out = res.out || '', err = res.err || '', code = res.code || 0;
      if (!scriptOpts.inCurrentShell && this._exitTrap) {
        var trapCmd = this._exitTrap;
        this._exitTrap = null;
        var tr = this.run(trapCmd, { noHistory: true });
        out += tr.out || ''; err += tr.err || '';
      }
      return { out: out, err: err, code: code, clear: res.clear };
    } finally {
      if (!scriptOpts.inCurrentShell) {
        this._scriptArgs = prevArgs;
        this._scriptName = prevName;
        this._exitTrap = prevTrap;
        this._opts = prevOpts;
      }
      this._depth--;
    }
  };

  P.callFunc = function (name, args) {
    var body = this.funcs[name];
    if (!body) return null;
    this._depth = (this._depth || 0) + 1;
    if (this._depth > 12) { this._depth--; return { out: '', err: 'bash: function recursion depth exceeded\n', code: 1 }; }
    var prevArgs = this._scriptArgs;
    this._scriptArgs = args || [];
    this._localFrames.push(Object.create(null));
    try {
      var res = this.execBlock(body, 0, body.length);
      return { out: res.out || '', err: res.err || '', code: res.code || 0, clear: res.clear, exit: res.exit };
    } finally {
      var frame = this._localFrames.pop();
      var self = this;
      Object.keys(frame).forEach(function (k) {
        if (frame[k].existed) self.vars[k] = frame[k].val;
        else delete self.vars[k];
      });
      this._scriptArgs = prevArgs;
      this._depth--;
    }
  };

  function isAssignTok(t) {
    return t && t.t === 'w' && t.parts && t.parts.length && !t.parts[0].qtype && /^[A-Za-z_][A-Za-z0-9_]*=/.test(t.parts[0].v);
  }

  P.runPipeline = function (toks, initStdin) {
    var segs = [[]], pBrace = 0;
    toks.forEach(function (t) {
      if (t.t === 'w' && !t.quoted && t.v === '{') pBrace++;
      else if (t.t === 'w' && !t.quoted && t.v === '}' && pBrace > 0) pBrace--;
      if (t.t === 'op' && t.v === '|' && pBrace === 0) segs.push([]);
      else segs[segs.length - 1].push(t);
    });
    var stdin = initStdin != null ? initStdin : null, errAll = '', out = '', code = 0, pipeFailedCode = 0;
    for (var s = 0; s < segs.length; s++) {
      this._nounsetErr = '';
      var seg = segs[s], words = [], redirOut = null, redirErr = null, errNull = false, mergeErrToFile = false, mergeErrToStdout = false, mergeOutToErr = false, redirIn = null, hereStr = null;

      // Hỗ trợ nhóm lệnh nội dòng: { cmd1; cmd2; } [> file | 2>&1 ...]
      if (seg.length && seg[0].t === 'w' && !seg[0].quoted && seg[0].v === '{') {
        var bDepth = 0, closeIdx = -1;
        for (var bi = 0; bi < seg.length; bi++) {
          if (seg[bi].t === 'w' && !seg[bi].quoted && seg[bi].v === '{') bDepth++;
          else if (seg[bi].t === 'w' && !seg[bi].quoted && seg[bi].v === '}') {
            bDepth--;
            if (bDepth === 0) { closeIdx = bi; break; }
          }
        }
        if (closeIdx < 0) return { out: '', err: "bash: syntax error: unexpected end of file (missing `}')\n", code: 2 };
        var innerToks = seg.slice(1, closeIdx);
        for (var riG = closeIdx + 1; riG < seg.length; riG++) {
          var tg = seg[riG];
          if (tg.t !== 'op') continue;
          if (tg.v === '2>/dev/null') { errNull = true; continue; }
          if (tg.v === '2>&1') { if (redirOut) mergeErrToFile = true; else mergeErrToStdout = true; continue; }
          if (tg.v === '>&2') { mergeOutToErr = true; continue; }
          var ng = seg[riG + 1];
          if (!ng || ng.t !== 'w') return { out: '', err: "bash: syntax error near unexpected token `newline'\n", code: 2 };
          var rpg = this.expandToken(ng);
          if (tg.v === '>' || tg.v === '>>') redirOut = { mode: tg.v, path: rpg };
          else if (tg.v === '2>' || tg.v === '2>>') redirErr = { mode: tg.v === '2>>' ? '>>' : '>', path: rpg };
          else if (tg.v === '&>' || tg.v === '&>>') { redirOut = { mode: tg.v === '&>>' ? '>>' : '>', path: rpg }; mergeErrToFile = true; }
          else if (tg.v === '<') redirIn = rpg;
          else if (tg.v === '<<<') hereStr = rpg + '\n';
          riG++;
        }
        var gStdin = stdin;
        if (hereStr != null) gStdin = hereStr;
        else if (redirIn != null) {
          var rfG = this.readUserFile(redirIn, 'bash');
          if (rfG.err) return { out: '', err: errAll + rfG.err, code: 1 };
          gStdin = rfG.content;
        }
        var rGrp = this.runChainTokens(innerToks, gStdin);
        var segErrG = rGrp.err || '';
        out = rGrp.out || '';
        code = rGrp.code != null ? rGrp.code : (segErrG ? 1 : 0);
        if (code !== 0) pipeFailedCode = code;
        if (mergeOutToErr && out) { segErrG += out; out = ''; }
        if (errNull) segErrG = '';
        if (mergeErrToFile && segErrG) { out += segErrG; segErrG = ''; }
        if (redirErr) {
          if (redirErr.path !== '/dev/null') {
            var weg = this.writeFile(redirErr.path, segErrG, redirErr.mode === '>>');
            if (weg) { errAll += weg; code = 1; }
          }
          segErrG = '';
        }
        if (redirOut) {
          if (redirOut.path === '/dev/null') out = '';
          else {
            var wog = this.writeFile(redirOut.path, out, redirOut.mode === '>>');
            if (wog) { errAll += wog; code = 1; }
            out = '';
          }
        }
        if (mergeErrToStdout && segErrG) { out += segErrG; segErrG = ''; }
        errAll += segErrG;
        if (rGrp.clear) return { out: '', err: errAll, clear: true, code: 0 };
        if (rGrp.exit) return { out: out, err: errAll, code: code, exit: true };
        if (rGrp.ret) return { out: out, err: errAll, code: code, ret: true };
        if (rGrp.brk) return { out: out, err: errAll, code: code, brk: true };
        if (rGrp.cont) return { out: out, err: errAll, code: code, cont: true };
        stdin = out;
        continue;
      }

      if (seg.length && seg.every(isAssignTok)) {
        var assignErr = '';
        for (var ai = 0; ai < seg.length; ai++) {
          var av = this.expandToken(seg[ai]), eq = av.indexOf('=');
          if (this._nounsetErr) return { out: '', err: errAll + this._nounsetErr, code: 1, exit: true };
          assignErr += this.setVar(av.slice(0, eq), av.slice(eq + 1));
        }
        out = ''; code = assignErr ? 1 : 0; errAll += assignErr; stdin = ''; continue;
      }
      // Hỗ trợ tiền tố VAR=VAL cmd (vd: IFS= read -r line hoặc MON_HOC=Linux ./con.sh)
      var prefixAssigns = [];
      var startIdx = 0;
      while (startIdx < seg.length && isAssignTok(seg[startIdx])) {
        var pav = this.expandToken(seg[startIdx]), peq = pav.indexOf('=');
        if (this._nounsetErr) return { out: '', err: errAll + this._nounsetErr, code: 1, exit: true };
        prefixAssigns.push([pav.slice(0, peq), pav.slice(peq + 1)]);
        startIdx++;
      }
      for (var i = startIdx; i < seg.length; i++) {
        var t = seg[i];
        if (t.t === 'op') {
          if (t.v === '2>/dev/null') { errNull = true; continue; }
          if (t.v === '2>&1') {
            if (redirOut) mergeErrToFile = true;
            else mergeErrToStdout = true;
            continue;
          }
          if (t.v === '>&2') { mergeOutToErr = true; continue; }
          var nxt = seg[i + 1];
          if (!nxt || nxt.t !== 'w') return { out: '', err: "bash: syntax error near unexpected token `newline'\n", code: 2 };
          var rpath = this.expandToken(nxt);
          if (this._nounsetErr) return { out: '', err: errAll + this._nounsetErr, code: 1, exit: true };
          if (t.v === '>' || t.v === '>>') { redirOut = { mode: t.v, path: rpath }; }
          else if (t.v === '2>' || t.v === '2>>') { redirErr = { mode: t.v === '2>>' ? '>>' : '>', path: rpath }; }
          else if (t.v === '&>' || t.v === '&>>') {
            var md = t.v === '&>>' ? '>>' : '>';
            redirOut = { mode: md, path: rpath };
            mergeErrToFile = true;
          } else if (t.v === '<') { redirIn = rpath; }
          else if (t.v === '<<<') { hereStr = rpath + '\n'; }
          i++;
        } else {
          Array.prototype.push.apply(words, this.expandTokenMulti(t));
          if (this._nounsetErr) return { out: '', err: errAll + this._nounsetErr, code: 1, exit: true };
        }
      }
      if (!words.length) return { out: '', err: "bash: syntax error near unexpected token `|'\n", code: 2 };

      var segStdin = stdin;
      if (hereStr != null) segStdin = hereStr;
      else if (redirIn != null) {
        var rfIn = this.readUserFile(redirIn, 'bash');
        if (rfIn.err) return { out: '', err: errAll + rfIn.err, code: 1 };
        segStdin = rfIn.content;
      }

      var savedPrefix = [];
      for (var pi = 0; pi < prefixAssigns.length; pi++) {
        var pk = prefixAssigns[pi][0];
        savedPrefix.push([pk, Object.prototype.hasOwnProperty.call(this.vars, pk), this.vars[pk]]);
        this.vars[pk] = prefixAssigns[pi][1];
      }

      var name = words[0], args = words.slice(1);
      if (this._opts.xtrace) errAll += '+ ' + words.join(' ') + '\n';
      var r;
      try {
        if (this.funcs[name]) {
          r = this.callFunc(name, args);
        } else if (this.cmds[name]) {
          if (args.indexOf('--help') >= 0 && name !== 'echo' && name !== 'printf' && name !== '[' && name !== '[[' && name !== 'test') r = this.cmds.man.call(this, [name]);
          else r = this.cmds[name].call(this, args, segStdin) || { out: '' };
        } else if (name.indexOf('/') >= 0) {
          r = this.execScript(name, true, args);
        } else {
          r = { out: '', err: name + ': command not found\n', code: 127 };
        }
      } finally {
        for (var ri = 0; ri < savedPrefix.length; ri++) {
          if (savedPrefix[ri][1]) this.vars[savedPrefix[ri][0]] = savedPrefix[ri][2];
          else delete this.vars[savedPrefix[ri][0]];
        }
      }

      var segErr = r.err || '';
      out = r.out || '';
      code = r.code != null ? r.code : (segErr ? 1 : 0);
      if (code !== 0) pipeFailedCode = code;

      if (mergeOutToErr && out) { segErr += out; out = ''; }
      if (errNull) segErr = '';
      if (mergeErrToFile && segErr) { out += segErr; segErr = ''; }
      if (redirErr) {
        if (redirErr.path !== '/dev/null') {
          var we = this.writeFile(redirErr.path, segErr, redirErr.mode === '>>');
          if (we) { errAll += we; code = 1; }
        }
        segErr = '';
      }
      if (redirOut) {
        if (redirOut.path === '/dev/null') { out = ''; }
        else {
          var w = this.writeFile(redirOut.path, out, redirOut.mode === '>>');
          if (w) { errAll += w; code = 1; }
          out = '';
        }
      }
      if (mergeErrToStdout && segErr) { out += segErr; segErr = ''; }
      errAll += segErr;
      if (r.clear) return { out: '', err: errAll, clear: true, code: 0 };
      if (r.exit) return { out: out, err: errAll, code: code, exit: true };
      if (r.ret) return { out: out, err: errAll, code: code, ret: true };
      if (r.brk) return { out: out, err: errAll, code: code, brk: true };
      if (r.cont) return { out: out, err: errAll, code: code, cont: true };
      stdin = out;
    }
    var finalCode = (this._opts.pipefail && segs.length > 1 && pipeFailedCode !== 0) ? pipeFailedCode : code;
    return { out: out, err: errAll, code: finalCode };
  };

  P.writeFile = function (path, content, append) {
    var a = this.abs(path), sp = this.split(a), pd = this.get(sp.dir);
    if (!this.canTraverse(a)) return 'bash: ' + path + ': Permission denied\n';
    if (!pd || pd.type !== 'dir') return 'bash: ' + path + ': No such file or directory\n';
    var ex = pd.children[sp.name];
    if (ex && ex.symlink) {
      var res = this.resolveNode(a, true);
      ex = res.node;
    }
    if (ex && ex.type === 'dir') return 'bash: ' + path + ': Is a directory\n';
    if (ex && !this.canWrite(ex)) return 'bash: ' + path + ': Permission denied\n';
    if (!ex && !this.canWrite(pd)) return 'bash: ' + path + ': Permission denied\n';
    if (ex) ex.content = append ? ex.content + content : content;
    else pd.children[sp.name] = file(content, 0o666 & ~this.umaskVal);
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

  function copyNode(n) {
    var c = deepClone(n);
    function reInode(x) {
      x._ino = allocInode();
      if (x.type === 'dir' && x.children) Object.keys(x.children).forEach(function (k) { reInode(x.children[k]); });
    }
    reInode(c);
    return c;
  }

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

  function evalTestTokens(self, tokens, extended) {
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function parseOr() {
      var v = parseAnd();
      if (v === null) return null;
      while (peek() === '||' || (!extended && peek() === '-o')) {
        next();
        var r = parseAnd();
        if (r === null) return null;
        v = v || r;
      }
      return v;
    }
    function parseAnd() {
      var v = parseNot();
      if (v === null) return null;
      while (peek() === '&&' || (!extended && peek() === '-a')) {
        next();
        var r = parseNot();
        if (r === null) return null;
        v = v && r;
      }
      return v;
    }
    function parseNot() {
      if (peek() === '!') {
        next();
        var s = parseNot();
        return s === null ? null : !s;
      }
      if (peek() === '(') {
        next();
        var inner = parseOr();
        if (peek() === ')') next();
        return inner;
      }
      return parseAtom();
    }
    function parseAtom() {
      if (pos >= tokens.length) return false;
      var a = next();
      if (a === '-z' || a === '-n' || a === '-e' || a === '-f' || a === '-d' || a === '-r' || a === '-w' || a === '-x' || a === '-s' || a === '-L') {
        var v = pos < tokens.length ? next() : '';
        if (a === '-z') return v.length === 0;
        if (a === '-n') return v.length > 0;
        var ab = self.abs(v);
        var rawN = self.canTraverse(ab) ? self.get(ab) : null;
        if (a === '-L') return !!(rawN && rawN.symlink);
        var n = rawN;
        if (n && n.symlink) n = self.resolveNode(ab, true).node;
        if (!n) return false;
        if (a === '-e') return true;
        if (a === '-f') return n.type === 'file';
        if (a === '-d') return n.type === 'dir';
        if (a === '-r') return self.canRead(n);
        if (a === '-w') return self.canWrite(n);
        if (a === '-x') return self.canExec(n);
        if (a === '-s') return n.type === 'file' && n.content.length > 0;
      }
      var op = peek();
      if (op === '=' || op === '==' || op === '!=' || op === '=~' || op === '-eq' || op === '-ne' || op === '-gt' || op === '-ge' || op === '-lt' || op === '-le') {
        next();
        var r = pos < tokens.length ? next() : '';
        if (op === '=' || op === '==') return extended ? globToRegex(r).test(a) : (a === r);
        if (op === '!=') return extended ? !globToRegex(r).test(a) : (a !== r);
        if (op === '=~') { try { return new RegExp(r).test(a); } catch (e) { return false; } }
        var li = parseInt(a, 10), ri = parseInt(r, 10);
        if (/^-?\d+$/.test(a) && /^-?\d+$/.test(r)) {
          if (op === '-eq') return li === ri;
          if (op === '-ne') return li !== ri;
          if (op === '-gt') return li > ri;
          if (op === '-ge') return li >= ri;
          if (op === '-lt') return li < ri;
          if (op === '-le') return li <= ri;
        }
        return false;
      }
      return a.length > 0;
    }
    if (!tokens.length) return false;
    var res = parseOr();
    return res;
  }

  function formatPrintf(fmt, vals) {
    var vi = 0;
    var unesc = fmt.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\\\/g, '\\');
    return unesc.replace(/%(-?)(\d*)([sd%])/g, function (m, left, width, spec) {
      if (spec === '%') return '%';
      var val = vi < vals.length ? vals[vi++] : '';
      if (spec === 'd') val = String(parseInt(val, 10) || 0);
      var w = width ? parseInt(width, 10) : 0;
      if (w > val.length) {
        var pad = Array(w - val.length + 1).join(' ');
        return left ? val + pad : pad + val;
      }
      return val;
    });
  }

  P.cmds = {
    pwd: function () { return { out: this.cwd + '\n' }; },
    whoami: function () { return { out: (this.asRoot ? 'root' : this.user) + '\n' }; },
    who: function () { return { out: this.user.padEnd(10) + 'pts/0        2026-11-02 09:50 (192.168.1.10)\n' }; },
    hostname: function (a) {
      if (a.indexOf('-I') >= 0) return { out: '192.168.1.50 \n' };
      var hn = (this.readFile('/etc/hostname') || this.host).trim();
      return { out: hn + '\n' };
    },
    id: function (a) {
      if (a.length) {
        var u = a[0];
        if (u === 'root') return { out: 'uid=0(root) gid=0(root) groups=0(root)\n' };
        if (u === this.user) return { out: 'uid=1000(' + this.user + ') gid=1000(' + this.user + ') groups=1000(' + this.user + '),10(wheel)\n' };
        var pw = this.readFile('/etc/passwd') || '';
        if (new RegExp('^' + u + ':', 'm').test(pw)) return { out: 'uid=1001(' + u + ') gid=1001(' + u + ') groups=1001(' + u + ')\n' };
        return { err: "id: '" + u + "': no such user\n", code: 1 };
      }
      if (this.asRoot) return { out: 'uid=0(root) gid=0(root) groups=0(root)\n' };
      return { out: 'uid=1000(' + this.user + ') gid=1000(' + this.user + ') groups=1000(' + this.user + '),10(wheel)\n' };
    },
    date: function (a) {
      if (a[0] && a[0][0] === '+') {
        var s = a[0].slice(1)
          .replace(/%F/g, '2026-11-02')
          .replace(/%T/g, '12:00:00')
          .replace(/%Y/g, '2026').replace(/%m/g, '11').replace(/%d/g, '02')
          .replace(/%H/g, '12').replace(/%M/g, '00').replace(/%S/g, '00');
        return { out: s + '\n' };
      }
      return { out: 'Mon Nov  2 12:00:00 +07 2026\n' };
    },
    uname: function (a) { return { out: a.indexOf('-a') >= 0 ? 'Linux linux-lab 6.1.0 #1 SMP x86_64 GNU/Linux\n' : 'Linux\n' }; },
    clear: function () { return { clear: true }; },
    sleep: function () { return { out: '', code: 0 }; },
    ':': function () { return { out: '', code: 0 }; },

    echo: function (a) {
      var noNl = false, interp = false, idx = 0;
      while (idx < a.length && /^-[neE]+$/.test(a[idx])) {
        if (a[idx].indexOf('n') >= 0) noNl = true;
        if (a[idx].indexOf('e') >= 0) interp = true;
        idx++;
      }
      var s = a.slice(idx).join(' ');
      if (interp) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\\\/g, '\\');
      return { out: s + (noNl ? '' : '\n') };
    },

    printf: function (a) {
      if (!a.length) return { err: 'printf: usage: printf format [arguments]\n', code: 2 };
      return { out: formatPrintf(a[0], a.slice(1)) };
    },

    read: function (a, stdin) {
      var rest = [], i = 0, self = this;
      while (i < a.length) {
        if (a[i] === '-p' || a[i] === '-t') { i += 2; continue; }
        if (a[i][0] === '-') { i++; continue; }
        rest.push(a[i]); i++;
      }
      function clearTargets() {
        if (!rest.length) self.setVar('REPLY', '');
        else rest.forEach(function (v) { self.setVar(v, ''); });
      }
      var rawLine = null;
      if (this._lineFeed) {
        if (this._lineFeed.idx >= this._lineFeed.lines.length) {
          clearTargets();
          return { out: '', code: 1 };
        }
        rawLine = this._lineFeed.lines[this._lineFeed.idx++];
      } else if (stdin != null && stdin.length > 0) {
        var firstNl = stdin.indexOf('\n');
        rawLine = firstNl >= 0 ? stdin.slice(0, firstNl) : stdin;
      } else {
        clearTargets();
        return { out: '', code: 1 };
      }
      var hasIfs = Object.prototype.hasOwnProperty.call(this.vars, 'IFS');
      var ifs = hasIfs ? this.vars.IFS : ' \t\n';
      if (!rest.length) { this.setVar('REPLY', rawLine); return { out: '', code: 0 }; }
      if (rest.length === 1) {
        this.setVar(rest[0], ifs === '' ? rawLine : (/^[\s]+$/.test(ifs) ? rawLine.trim() : rawLine));
      } else if (ifs === '') {
        this.setVar(rest[0], rawLine);
        for (var ei = 1; ei < rest.length; ei++) this.setVar(rest[ei], '');
      } else if (/^[\s]+$/.test(ifs)) {
        var partsW = rawLine.trim().split(/\s+/);
        for (var vi = 0; vi < rest.length; vi++) {
          if (vi === rest.length - 1) this.setVar(rest[vi], partsW.slice(vi).join(' '));
          else this.setVar(rest[vi], partsW[vi] || '');
        }
      } else {
        var escIfs = ifs.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
        var sepRe = new RegExp('[' + escIfs + ']');
        var partsC = rawLine.split(sepRe);
        for (var ci = 0; ci < rest.length; ci++) {
          if (ci === rest.length - 1) this.setVar(rest[ci], partsC.slice(ci).join(ifs[0]));
          else this.setVar(rest[ci], partsC[ci] != null ? partsC[ci] : '');
        }
      }
      return { out: '', code: 0 };
    },

    break: function () { return { out: '', code: 0, brk: true }; },
    continue: function () { return { out: '', code: 0, cont: true }; },

    shift: function (a) {
      var n = a.length ? parseInt(a[0], 10) : 1;
      if (isNaN(n) || n < 0) return { err: 'bash: shift: numeric argument required\n', code: 1 };
      if (!this._scriptArgs || n > this._scriptArgs.length) return { err: 'bash: shift: shift count out of range\n', code: 1 };
      this._scriptArgs = this._scriptArgs.slice(n);
      return { out: '', code: 0 };
    },

    export: function (a) {
      var err = '', self = this;
      if (!a.length) {
        var out = Object.keys(this.exported).sort().map(function (k) { return 'declare -x ' + k + '="' + self.getVar(k) + '"'; }).join('\n');
        return { out: out ? out + '\n' : '' };
      }
      a.forEach(function (arg) {
        var eq = arg.indexOf('=');
        if (eq > 0) {
          var k = arg.slice(0, eq), v = arg.slice(eq + 1);
          err += self.setVar(k, v);
          self.exported[k] = true;
        } else {
          self.exported[arg] = true;
        }
      });
      return { err: err, code: err ? 1 : 0 };
    },

    unset: function (a) {
      var err = '', self = this;
      a.forEach(function (k) {
        if (self.readonlyVars[k]) { err += 'bash: unset: ' + k + ': cannot unset: readonly variable\n'; return; }
        delete self.vars[k];
        delete self.arrays[k];
        delete self.exported[k];
      });
      return { err: err, code: err ? 1 : 0 };
    },

    readonly: function (a) {
      var err = '', self = this;
      a.forEach(function (arg) {
        var eq = arg.indexOf('=');
        if (eq > 0) {
          var k = arg.slice(0, eq);
          err += self.setVar(k, arg.slice(eq + 1));
          self.readonlyVars[k] = true;
        } else {
          self.readonlyVars[arg] = true;
        }
      });
      return { err: err, code: err ? 1 : 0 };
    },

    local: function (a) {
      var err = '', self = this;
      a.forEach(function (arg) {
        var eq = arg.indexOf('=');
        if (eq > 0) err += self.setVar(arg.slice(0, eq), arg.slice(eq + 1), true);
        else err += self.setVar(arg, '', true);
      });
      return { err: err, code: err ? 1 : 0 };
    },

    return: function (a) {
      var code = a.length && /^\d+$/.test(a[0]) ? (parseInt(a[0], 10) & 255) : this.lastCode;
      return { out: '', code: code, ret: true };
    },

    set: function (a) {
      for (var i = 0; i < a.length; i++) {
        var arg = a[i];
        if (arg === '--') { this._scriptArgs = a.slice(i + 1); break; }
        if (arg === '-o' && a[i + 1] === 'pipefail') { this._opts.pipefail = true; i++; continue; }
        if (arg === '+o' && a[i + 1] === 'pipefail') { this._opts.pipefail = false; i++; continue; }
        if (arg[0] === '-') {
          if (arg.indexOf('e') >= 0) this._opts.errexit = true;
          if (arg.indexOf('u') >= 0) this._opts.nounset = true;
          if (arg.indexOf('x') >= 0) this._opts.xtrace = true;
          if (arg.indexOf('o') >= 0 && a[i + 1] === 'pipefail') { this._opts.pipefail = true; i++; }
        } else if (arg[0] === '+') {
          if (arg.indexOf('e') >= 0) this._opts.errexit = false;
          if (arg.indexOf('u') >= 0) this._opts.nounset = false;
          if (arg.indexOf('x') >= 0) this._opts.xtrace = false;
        }
      }
      return { out: '', code: 0 };
    },

    shopt: function (a) {
      if (a[0] === '-s' && a[1] === 'nullglob') this._opts.nullglob = true;
      else if (a[0] === '-u' && a[1] === 'nullglob') this._opts.nullglob = false;
      return { out: '', code: 0 };
    },

    trap: function (a) {
      if (a.length >= 2 && a.slice(1).indexOf('EXIT') >= 0) {
        this._exitTrap = a[0];
      }
      return { out: '', code: 0 };
    },

    env: function () {
      var linesOut = [
        'USER=' + this.getVar('USER'),
        'HOME=' + this.getVar('HOME'),
        'SHELL=/bin/bash',
        'PWD=' + this.cwd,
        'HOSTNAME=' + this.getVar('HOSTNAME'),
        'PATH=' + this.getVar('PATH')
      ];
      var self = this;
      Object.keys(this.exported).sort().forEach(function (k) {
        if (['USER', 'HOME', 'SHELL', 'PWD', 'HOSTNAME', 'PATH'].indexOf(k) < 0) {
          linesOut.push(k + '=' + self.getVar(k));
        }
      });
      return { out: linesOut.join('\n') + '\n' };
    },

    printenv: function (a) {
      if (!a.length) return this.cmds.env.call(this);
      if (!this.hasVar(a[0])) return { out: '', code: 1 };
      return { out: this.getVar(a[0]) + '\n', code: 0 };
    },

    expr: function (a) {
      if (!a.length) return { err: 'expr: missing operand\n', code: 2 };
      var v = this.evalArith(a.join(' '));
      return { out: v + '\n', code: v === '0' ? 1 : 0 };
    },

    let: function (a) {
      if (!a.length) return { err: 'bash: let: expression expected\n', code: 1 };
      var last = '0', self = this;
      a.forEach(function (e) { last = self.evalArith(e); });
      return { out: '', code: last === '0' ? 1 : 0 };
    },

    seq: function (a) {
      var s = 1, e = 1, st = 1;
      if (a.length === 1) e = parseInt(a[0], 10);
      else if (a.length === 2) { s = parseInt(a[0], 10); e = parseInt(a[1], 10); }
      else if (a.length >= 3) { s = parseInt(a[0], 10); st = parseInt(a[1], 10) || 1; e = parseInt(a[2], 10); }
      var out = [];
      for (var k = s; (st > 0 ? k <= e : k >= e) && out.length < 200; k += st) out.push(String(k));
      return { out: out.length ? out.join('\n') + '\n' : '' };
    },

    type: function (a) {
      var o = opts(a);
      if (!o.a.length) return { err: 'usage: type name\n', code: 1 };
      var builtins = ['cd', 'pwd', 'echo', 'printf', 'read', 'export', 'unset', 'readonly', 'local', 'return', 'break', 'continue', 'shift', 'set', 'shopt', 'trap', 'source', '.', 'type', 'command', 'builtin', 'help', 'true', 'false', 'test', '[', '[[', 'exit', 'umask', 'let', 'history'];
      var out = '', err = '', self = this;
      o.a.forEach(function (n) {
        if (self.funcs[n]) out += n + ' is a function\n';
        else if (builtins.indexOf(n) >= 0) out += n + ' is a shell builtin\n';
        else if (self.cmds[n]) out += n + ' is /usr/bin/' + n + '\n';
        else err += 'bash: type: ' + n + ': not found\n';
      });
      return { out: out, err: err, code: err ? 1 : 0 };
    },

    which: function (a) {
      if (!a.length) return { err: 'which: missing operand\n', code: 1 };
      var out = '', err = '', self = this;
      a.forEach(function (n) {
        if (self.cmds[n]) out += '/usr/bin/' + n + '\n';
        else err += 'which: no ' + n + ' in (/usr/local/bin:/usr/bin:/bin)\n';
      });
      return { out: out, err: err, code: err ? 1 : 0 };
    },

    command: function (a, stdin) {
      if (a[0] === '-v' && a[1]) {
        if (this.cmds[a[1]]) return { out: '/usr/bin/' + a[1] + '\n', code: 0 };
        return { out: '', code: 1 };
      }
      if (a.length && this.cmds[a[0]]) return this.cmds[a[0]].call(this, a.slice(1), stdin);
      return { err: 'bash: command: ' + (a[0] || '') + ': not found\n', code: 127 };
    },

    builtin: function (a, stdin) {
      if (a.length && this.cmds[a[0]]) return this.cmds[a[0]].call(this, a.slice(1), stdin);
      return { err: 'bash: builtin: ' + (a[0] || '') + ': not a shell builtin\n', code: 1 };
    },

    source: function (a) {
      if (!a.length) return { err: 'bash: source: filename argument required\n', code: 2 };
      return this.execScript(a[0], false, a.slice(1), { inCurrentShell: true });
    },
    '.': function (a) { return this.cmds.source.call(this, a); },

    dirname: function (a) {
      if (!a.length) return { err: 'dirname: missing operand\n', code: 1 };
      var p = a[0].replace(/\/+$/, '') || '/';
      var i = p.lastIndexOf('/');
      if (i < 0) return { out: '.\n' };
      return { out: (i === 0 ? '/' : p.slice(0, i)) + '\n' };
    },

    basename: function (a) {
      if (!a.length) return { err: 'basename: missing operand\n', code: 1 };
      var p = a[0].replace(/\/+$/, '') || '/';
      var i = p.lastIndexOf('/');
      var base = i >= 0 ? p.slice(i + 1) : p;
      if (a[1] && base.slice(-a[1].length) === a[1]) base = base.slice(0, -a[1].length);
      return { out: (base || '/') + '\n' };
    },

    readlink: function (a) {
      var o = opts(a);
      if (!o.a.length) return { err: 'readlink: missing operand\n', code: 1 };
      var ab = this.abs(o.a[0]);
      if (o.f.f) {
        var res = this.resolveNode(ab, true);
        return { out: res.abs + '\n', code: 0 };
      }
      var n = this.get(ab);
      if (!n || !n.symlink) return { out: '', code: 1 };
      return { out: n.symlink + '\n', code: 0 };
    },

    mktemp: function () {
      var name = '/tmp/tmp.' + String(this._tmpSeq++);
      var w = this.writeFile(name, '', false);
      if (w) return { err: w, code: 1 };
      var n = this.get(name);
      if (n) n.mode = 0o600;
      return { out: name + '\n', code: 0 };
    },

    tee: function (args, stdin) {
      var o = opts(args), text = stdin == null ? '' : stdin, err = '', self = this;
      o.a.forEach(function (p) {
        var w = self.writeFile(p, text, !!o.f.a);
        if (w) err += w;
      });
      return { out: text, err: err, code: err ? 1 : 0 };
    },

    cut: function (args, stdin) {
      var delim = '\t', fieldSpec = null, files = [], i = 0;
      while (i < args.length) {
        if (args[i] === '-d' && args[i + 1] != null) { delim = args[i + 1]; i += 2; }
        else if (args[i].indexOf('-d') === 0 && args[i].length > 2) { delim = args[i].slice(2); i++; }
        else if (args[i] === '-f' && args[i + 1] != null) { fieldSpec = args[i + 1]; i += 2; }
        else if (args[i].indexOf('-f') === 0 && args[i].length > 2) { fieldSpec = args[i].slice(2); i++; }
        else { files.push(args[i]); i++; }
      }
      if (!fieldSpec) return { err: 'cut: you must specify a list of fields (-f)\n', code: 1 };
      var text = stdin;
      if (files.length) {
        var rf = this.readUserFile(files[0], 'cut');
        if (rf.err) return { err: rf.err, code: 1 };
        text = rf.content;
      }
      var cols = fieldSpec.split(',').map(function (x) { return parseInt(x, 10) - 1; });
      var res = lines(text || '').map(function (ln) {
        var parts = ln.split(delim);
        return cols.map(function (ci) { return parts[ci] != null ? parts[ci] : ''; }).join(delim);
      });
      return { out: res.length ? res.join('\n') + '\n' : '' };
    },

    tr: function (args, stdin) {
      var o = opts(args), text = stdin == null ? '' : stdin;
      if (o.f.d && o.a[0]) {
        var delRe = new RegExp('[' + o.a[0].replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') + ']', 'g');
        return { out: text.replace(delRe, '') };
      }
      if (o.a.length < 2) return { err: 'tr: missing operand\n', code: 1 };
      var s1 = o.a[0], s2 = o.a[1];
      if (s1 === 'a-z' && s2 === 'A-Z') return { out: text.toUpperCase() };
      if (s1 === 'A-Z' && s2 === 'a-z') return { out: text.toLowerCase() };
      var out = '';
      for (var i = 0; i < text.length; i++) {
        var idx = s1.indexOf(text[i]);
        out += idx >= 0 ? s2[Math.min(idx, s2.length - 1)] : text[i];
      }
      return { out: out };
    },

    awk: function (args, stdin) {
      var fs = null, prog = '', files = [], i = 0;
      while (i < args.length) {
        if (args[i] === '-F' && args[i + 1] != null) { fs = args[i + 1]; i += 2; }
        else if (args[i].indexOf('-F') === 0 && args[i].length > 2) { fs = args[i].slice(2); i++; }
        else if (!prog) { prog = args[i]; i++; }
        else { files.push(args[i]); i++; }
      }
      var text = stdin;
      if (files.length) {
        var rf = this.readUserFile(files[0], 'awk');
        if (rf.err) return { err: rf.err, code: 1 };
        text = rf.content;
      }
      var ls = lines(text || ''), out = [];
      var nrM = /NR\s*==\s*(\d+)/.exec(prog);
      var nrTarget = nrM ? parseInt(nrM[1], 10) : null;
      var gsubM = /gsub\s*\(\s*\/([^/]+)\/\s*,\s*"([^"]*)"\s*,\s*\$(\d+)\s*\)/.exec(prog);
      var prM = /print\s+([^}]+)/.exec(prog);
      var prExpr = prM ? prM[1].trim() : '$0';
      ls.forEach(function (ln, idx) {
        if (nrTarget != null && idx + 1 !== nrTarget) return;
        var fields = fs ? ln.split(fs) : ln.trim().split(/\s+/);
        if (gsubM) {
          var gi = parseInt(gsubM[3], 10) - 1;
          if (fields[gi] != null) fields[gi] = fields[gi].replace(new RegExp(gsubM[1], 'g'), gsubM[2]);
        }
        var piece = prExpr.split(',').map(function (p) {
          p = p.trim();
          if (p === '$0') return ln;
          var fm = /^\$(\d+)$/.exec(p);
          if (fm) return fields[parseInt(fm[1], 10) - 1] || '';
          return p.replace(/^"|"$/g, '');
        }).join(' ');
        out.push(piece);
      });
      return { out: out.length ? out.join('\n') + '\n' : '' };
    },

    true: function () { return { out: '', code: 0 }; },
    false: function () { return { out: '', code: 1 }; },
    exit: function (a) {
      var code = a.length && /^\d+$/.test(a[0]) ? (parseInt(a[0], 10) & 255) : this.lastCode;
      return { out: '', code: code, exit: true };
    },
    test: function (a) {
      var res = evalTestTokens(this, a, false);
      if (res === null) return { err: 'bash: test: invalid expression\n', code: 2 };
      return { out: '', code: res ? 0 : 1 };
    },
    '[': function (a) {
      if (!a.length || a[a.length - 1] !== ']') return { err: "bash: [: missing `]'\n", code: 2 };
      return this.cmds.test.call(this, a.slice(0, -1));
    },
    '[[': function (a) {
      if (!a.length || a[a.length - 1] !== ']]') return { err: "bash: [[: missing `]]'\n", code: 2 };
      var res = evalTestTokens(this, a.slice(0, -1), true);
      if (res === null) return { err: 'bash: [[: syntax error in conditional expression\n', code: 2 };
      return { out: '', code: res ? 0 : 1 };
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
      var ab = this.abs(target), res = this.resolveNode(ab, true), n = res.node;
      if (!this.canTraverse(ab)) return { err: 'bash: cd: ' + target + ': Permission denied\n', code: 1 };
      if (!n) return { err: 'bash: cd: ' + target + ': No such file or directory\n', code: 1 };
      if (n.type !== 'dir') return { err: 'bash: cd: ' + target + ': Not a directory\n', code: 1 };
      if (!this.canExec(n)) return { err: 'bash: cd: ' + target + ': Permission denied\n', code: 1 };
      this.prev = this.cwd; this.cwd = res.abs; return {};
    },

    ls: function (args) {
      var o = opts(args), paths = o.a.length ? o.a : ['.'], out = '', err = '', fileItems = [], dirPaths = [], self = this;
      function fmt(name, n) {
        var inoPre = o.f.i ? (String(ensureInode(n)) + ' ') : '';
        if (!o.f.l) return inoPre + name;
        var size = n.type === 'file' ? (n.symlink ? n.symlink.length : n.content.length) : 4096;
        var szStr = o.f.h ? humanSize(size) : String(size);
        var ow = n.owner || self.user;
        var gr = n.group || self.user;
        var lc = n.type === 'file' && !n.symlink ? countLinks(self.root, ensureInode(n)) : 1;
        return inoPre + modeStr(n) + ' ' + lc + ' ' + ow + ' ' + gr + ' ' + szStr.padStart(5) + ' ' + NOW + ' ' + name + (n.symlink ? ' -> ' + n.symlink : '');
      }
      paths.forEach(function (p) {
        var ab = self.abs(p);
        if (!self.canTraverse(ab)) { err += "ls: cannot access '" + p + "': Permission denied\n"; return; }
        var n = self.get(ab);
        if (!n) { err += "ls: cannot access '" + p + "': No such file or directory\n"; return; }
        if (n.type === 'file' || n.symlink || o.f.d) { fileItems.push(fmt(p, n)); return; }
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
              cur.children[seg] = dir({}, 0o777 & ~self.umaskVal);
            }
            cur = cur.children[seg];
          }
          if (cur.type !== 'dir') err += "mkdir: cannot create directory '" + p + "': Not a directory\n";
          return;
        }
        if (pd.type !== 'dir') { err += "mkdir: cannot create directory '" + p + "': Not a directory\n"; return; }
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "mkdir: cannot create directory '" + p + "': Permission denied\n"; return; }
        pd.children[sp.name] = dir({}, 0o777 & ~self.umaskVal);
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
      var o = opts(args), err = '', self = this;
      if (!o.a.length) return { err: 'touch: missing file operand\n' };
      o.a.forEach(function (p) {
        var ab = self.abs(p), sp = self.split(ab), pd = self.get(sp.dir);
        if (!self.canTraverse(ab)) { err += "touch: cannot touch '" + p + "': Permission denied\n"; return; }
        if (!pd || pd.type !== 'dir') { err += "touch: cannot touch '" + p + "': No such file or directory\n"; return; }
        if (!self.canWrite(pd) || !self.canExec(pd)) { err += "touch: cannot touch '" + p + "': Permission denied\n"; return; }
        if (!pd.children[sp.name]) pd.children[sp.name] = file('', 0o666 & ~self.umaskVal);
      });
      return { err: err };
    },

    cat: function (args, stdin) {
      var o = opts(args);
      if (!o.a.length) return { out: stdin == null ? '' : stdin };
      var out = '', err = '', self = this;
      o.a.forEach(function (p) {
        var rf = self.readUserFile(p, 'cat');
        if (rf.err) err += rf.err;
        else {
          if (o.f.n) {
            out += lines(rf.content).map(function (ln, idx) { return String(idx + 1).padStart(6) + '\t' + ln; }).join('\n') + '\n';
          } else {
            out += rf.content;
          }
        }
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
        if (sn.type === 'dir' && !(o.f.r || o.f.R || o.f.a)) { err += "cp: -r not specified; omitting directory '" + s + "'\n"; return; }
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
        if (/^[0-7]{3,4}$/.test(spec)) { n.mode = parseInt(spec, 8) & 0o7777; return true; }
        var ok = true;
        spec.split(',').forEach(function (part) {
          var m = /^([ugoa]*)([+\-=])([rwxst]+)$/.exec(part);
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
          if (m[3].indexOf('t') >= 0) mask |= 0o1000;
          if (m[3].indexOf('s') >= 0) {
            if (who.indexOf('u') >= 0) mask |= 0o4000;
            if (who.indexOf('g') >= 0) mask |= 0o2000;
          }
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
      var paths = [], namePat = null, typeFilter = null, maxDepth = Infinity, i = 0;
      while (i < args.length) {
        var a = args[i];
        if (a === '-name' && args[i + 1] != null) { namePat = args[i + 1]; i += 2; }
        else if (a === '-type' && args[i + 1] != null) { typeFilter = args[i + 1]; i += 2; }
        else if (a === '-maxdepth' && args[i + 1] != null) { maxDepth = parseInt(args[i + 1], 10); i += 2; }
        else if (a[0] === '-') { i++; }
        else { paths.push(a); i++; }
      }
      if (!paths.length) paths = ['.'];
      var re = namePat ? globToRegex(namePat) : null;
      var out = [], err = '', self = this;
      function walk(node, displayPath, baseName, depth) {
        var isLink = !!node.symlink;
        var matchType = !typeFilter ||
          (typeFilter === 'f' && node.type === 'file' && !isLink) ||
          (typeFilter === 'd' && node.type === 'dir') ||
          (typeFilter === 'l' && isLink);
        var matchName = !re || re.test(baseName);
        if (matchType && matchName) out.push(displayPath);
        if (node.type === 'dir' && depth < maxDepth) {
          if (!self.canRead(node) || !self.canExec(node)) { err += "find: '" + displayPath + "': Permission denied\n"; return; }
          Object.keys(node.children).sort().forEach(function (k) {
            var childDisp = displayPath === '/' ? '/' + k : displayPath + '/' + k;
            walk(node.children[k], childDisp, k, depth + 1);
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
        walk(n, clean, sp.name || '/', 0);
      });
      return { out: out.length ? out.join('\n') + '\n' : '', err: err };
    },

    tar: function (args) {
      var flags = {}, rest = [], changeDir = null, i = 0;
      while (i < args.length) {
        var a = args[i];
        if (a === '-C' && args[i + 1]) { changeDir = args[i + 1]; i += 2; continue; }
        if (a[0] === '-' && a.length > 1) {
          a.slice(1).split('').forEach(function (c) { flags[c] = true; });
          i++; continue;
        }
        rest.push(a); i++;
      }
      if (!rest.length) return { err: 'tar: You must specify one of the -Acdtrux options\n' };
      var archPath = rest[0], srcs = rest.slice(1), self = this;
      if (flags.c) {
        if (!srcs.length) return { err: 'tar: Cowardly refusing to create an empty archive\n' };
        var entries = [], err = '', out = '';
        var baseCwd = changeDir ? this.abs(changeDir) : this.cwd;
        function collect(node, rel) {
          if (!self.canRead(node) || (node.type === 'dir' && !self.canExec(node))) {
            err += 'tar: ' + rel + ': Cannot open: Permission denied\n'; return;
          }
          if (flags.v) out += rel + (node.type === 'dir' ? '/' : '') + '\n';
          if (node.type === 'file') entries.push({ path: rel, type: 'file', mode: node.mode, content: node.content });
          else {
            entries.push({ path: rel, type: 'dir', mode: node.mode });
            Object.keys(node.children).sort().forEach(function (k) { collect(node.children[k], rel + '/' + k); });
          }
        }
        srcs.forEach(function (s) {
          var clean = s === '/' ? '/' : s.replace(/\/+$/, '');
          var ab = clean[0] === '/' ? self.abs(clean) : self.abs(baseCwd + '/' + clean);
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
      if (flags.t) {
        return { out: data.entries.map(function (e) { return e.path + (e.type === 'dir' ? '/' : ''); }).join('\n') + '\n' };
      }
      if (flags.x) {
        var xout = '', xerr = '', prevCwd = this.cwd;
        if (changeDir) {
          var cdR = this.cmds.cd.call(this, [changeDir]);
          if (cdR.err) return { err: cdR.err, code: 1 };
        }
        try {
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
            if (flags.v) xout += e.path + '\n';
          });
        } finally {
          this.cwd = prevCwd;
        }
        return { out: xout, err: xerr };
      }
      return { err: 'tar: Hãy dùng -czf (nén), -tzf (xem danh sách) hoặc -xzf (giải nén)\n' };
    },

    df: function (args) {
      var o = opts(args);
      if (o.f.i) {
        return { out: 'Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda1       524288  42150  482138    9% /\ntmpfs           128000     18  127982    1% /tmp\n' };
      }
      if (o.f.T && o.f.h) {
        return { out: 'Filesystem     Type   Size  Used Avail Use% Mounted on\n/dev/sda1      xfs     20G  6.4G   14G  32% /\ntmpfs          tmpfs  500M  1.2M  499M   1% /tmp\n' };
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

    hostnamectl: function (args) {
      if (args[0] === 'set-hostname' && args[1]) {
        if (!this.asRoot) return { err: 'Permission denied: hãy dùng sudo hostnamectl set-hostname <tên>\n', code: 1 };
        this.host = args[1];
        this.writeFile('/etc/hostname', args[1] + '\n', false);
        return { out: '', code: 0 };
      }
      var hn = (this.readFile('/etc/hostname') || this.host).trim();
      return { out: ' Static hostname: ' + hn + '\n       Icon name: computer-vm\n  Virtualization: browser-sandbox\nOperating System: Rocky Linux 9 (Mô phỏng)\n          Kernel: Linux 6.1.0\n    Architecture: x86-64\n' };
    },

    ping: function (args) {
      var count = 2, rest = [], i;
      for (i = 0; i < args.length; i++) {
        if ((args[i] === '-c' || args[i] === '-W') && args[i + 1]) {
          if (args[i] === '-c') count = Math.max(1, Math.min(10, parseInt(args[i + 1], 10) || 2));
          i++;
        } else if (args[i][0] !== '-') rest.push(args[i]);
      }
      var host = rest[rest.length - 1];
      if (!host) return { err: 'ping: usage error: Destination address required\n', code: 1 };
      if (host === '192.0.2.1') {
        return { out: 'PING 192.0.2.1 (192.0.2.1) 56(84) bytes of data.\n--- 192.0.2.1 ping statistics ---\n' + count + ' packets transmitted, 0 received, 100% packet loss\n', code: 1 };
      }
      var ip = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : (host === 'localhost' ? '127.0.0.1' : (host === 'google.com' ? '142.250.190.46' : '8.8.8.8'));
      var linesOut = ['PING ' + host + ' (' + ip + ') 56(84) bytes of data.'];
      for (i = 1; i <= count; i++) {
        linesOut.push('64 bytes from ' + host + ' (' + ip + '): icmp_seq=' + i + ' ttl=115 time=' + (11.5 + i * 0.4).toFixed(1) + ' ms');
      }
      linesOut.push('--- ' + host + ' ping statistics ---');
      linesOut.push(count + ' packets transmitted, ' + count + ' received, 0% packet loss');
      return { out: linesOut.join('\n') + '\n', code: 0 };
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
      var out = o.f.q ? '' : (res.length ? res.join('\n') + '\n' : '');
      if (o.f.c && !o.f.q) out = res.length + '\n';
      return { out: out, err: err, code: res.length ? 0 : (err ? 2 : 1) };
    },

    sort: function (args, stdin) {
      var o = opts(args), text = stdin;
      if (o.a.length) {
        var rf = this.readUserFile(o.a[0], 'sort');
        if (rf.err) return { err: rf.err.replace(/: No such file/, ': cannot read: ' + o.a[0] + ': No such file'), code: 1 };
        text = rf.content;
      }
      var l = lines(text || '');
      if (o.f.n) l.sort(function (a, b) { return (parseFloat(a) || 0) - (parseFloat(b) || 0); });
      else l.sort();
      if (o.f.r) l.reverse();
      return { out: l.length ? l.join('\n') + '\n' : '' };
    },

    bash: function (args) {
      var o = opts(args);
      if (!o.a.length) return { err: 'usage: bash [-x|-n] script.sh [args...]\n', code: 1 };
      return this.execScript(o.a[0], false, o.a.slice(1), { xtrace: !!o.f.x, checkOnly: !!o.f.n });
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
      if (pd.children[sp.name] && !o.f.f) return { err: "ln: failed to create link '" + linkPath + "': File exists\n", code: 1 };
      if (o.f.s) {
        var sym = file('', 0o777);
        sym.symlink = target;
        pd.children[sp.name] = sym;
        return { out: '' };
      }
      var targetAbs = this.abs(target);
      var tn = this.get(targetAbs);
      if (!tn) return { err: "ln: failed to access '" + target + "': No such file or directory\n", code: 1 };
      if (tn.type === 'dir') return { err: "ln: '" + target + "': hard link not allowed for directory\n", code: 1 };
      ensureInode(tn);
      // Hard link trỏ trực tiếp vào cùng đối tượng node (cùng inode!)
      pd.children[sp.name] = tn;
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
        else if (n.content.indexOf('#!/bin/bash') === 0) out.push(p + ': Bourne-Again shell script, ASCII text executable');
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
      var sub = args[0] || 'device';
      if (sub === 'c' || sub === 'con' || sub === 'connection') {
        return { out: 'NAME  UUID                                  TYPE      DEVICE \neth0  5fb06bd0-0bb0-7ffb-45f1-d6edd65f3e03  ethernet  eth0   \n' };
      }
      if (sub === 'g' || sub === 'general') {
        return { out: 'STATE      CONNECTIVITY  WIFI-HW  WIFI     WWAN-HW  WWAN    \nconnected  full          missing  enabled  missing  enabled \n' };
      }
      return { out: 'DEVICE  TYPE      STATE      CONNECTION \neth0    ethernet  connected  eth0       \nlo      loopback  unmanaged  --         \n' };
    },

    'firewall-cmd': function (args) {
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
        this.cmds.rm.call(this, ['-f', 'hello', 'thread_demo']);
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
        type: { desc: 'Cho biết tên lệnh là lệnh nội bộ shell (builtin), hàm hay file thực thi.', ex: 'type cd' },
        bash: { desc: 'Chạy file Bash script (.sh). Hỗ trợ -x (debug trace) và -n (kiểm tra cú pháp).', ex: 'bash -x script.sh' },
        printf: { desc: 'In chuỗi có định dạng chuẩn (%s, %d, \\n) đáng tin cậy hơn echo trong script.', ex: 'printf "%-10s %d\\n" "Linux" 100' },
        tee: { desc: 'Vừa in stdout ra màn hình vừa ghi ra tệp (-a để ghi nối).', ex: 'echo ok | tee -a run.log' },
        true: { desc: 'Luôn trả về mã thoát thành công (0).', ex: 'true && echo ok' },
        false: { desc: 'Luôn trả về mã thoát thất bại (1).', ex: 'false || echo fallback' },
        file: { desc: 'Nhận diện kiểu tập tin (thư mục, liên kết mềm, mã nguồn C, script, ELF).', ex: 'file hello.c' },
        groups: { desc: 'Hiển thị các nhóm mà người dùng hiện tại đang thuộc về.', ex: 'groups' },
        uniq: { desc: 'Lọc bỏ các dòng trùng lặp đứng liền kề nhau.', ex: 'sort a.txt | uniq -c' },
        diff: { desc: 'So sánh sự khác biệt từng dòng giữa 2 tập tin.', ex: 'diff a.txt b.txt' }
      };
      if (!d && extra[a[0]]) d = extra[a[0]];
      if (!d) return { err: 'No manual entry for ' + a[0] + '\n' };
      return { out: a[0].toUpperCase() + '(1)\n\nMÔ TẢ\n    ' + d.desc + '\n\nVÍ DỤ\n    ' + d.ex + '\n\n(Đây là bản rút gọn. Trên máy thật hãy dùng: man ' + a[0] + ' hoặc ' + a[0] + ' --help)\n' };
    },

    help: function () {
      return { out: 'Lệnh hỗ trợ trong terminal mô phỏng:\n' +
        '  [File & liên kết]  pwd  ls (-l -a -h -d -i)  cd  mkdir  rmdir  touch  cat  cp  mv  rm  ln  file  readlink  dirname  basename  find  tar  mktemp\n' +
        '  [Nội dung & lọc]   echo  printf  head  tail  wc  grep  sort  uniq  diff  cut  tr  awk  tee\n' +
        '  [Bash Script]      if/elif/else/fi  case/esac  for/while/until  { ...; }  fn(){...}  local  return  break  continue  shift  export  unset  readonly  source  trap  set  read  test/[ ]/[[ ]]\n' +
        '  [Quyền & vận hành] chmod  chown  umask  whoami  id  groups  who  hostname  sudo  df  du  free  ps  pgrep  systemctl  journalctl\n' +
        '  [Mạng & C/Pthread] ip  ss  hostnamectl  nmcli  firewall-cmd  ping  gcc  make  gdb  type  which  man  clear  history  help\n\n' +
        'Hỗ trợ: pipe (|), chuỗi (&& || ;), redirect (> >> 2> 2>&1 >&2 &> < <<< <<EOF), mảng arr=(...), brace {a,b}.\n' };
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
      return { ok: true, title: 'Chưa có câu lệnh nào bị lỗi', why: 'Hãy gõ một câu lệnh vào Terminal (ví dụ: pwd, ls -la, gcc -Wall ...). Khi gặp thông báo đỏ, hệ thống sẽ phân tích nguyên nhân tại đây.', fix: '', tip: 'Bạn có thể dùng thanh chèn nhanh phía trên Terminal hoặc mở khung Soạn script nhiều dòng để chạy thử.' };
    }
    if (!err && code === 0) {
      return { ok: true, title: 'Lệnh chạy thành công (Mã thoát $? = 0)', why: 'Cú pháp hợp lệ, đủ quyền hạn và thực thi hoàn tất không lỗi.', fix: cmd, tip: 'Bạn có thể kiểm tra bước tiếp theo hoặc chuyển sang bài tập mới.' };
    }
    var assignMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s+=\s*(.*)$/.exec(cmd);
    if (assignMatch && /command not found/i.test(err)) {
      return {
        ok: false,
        title: 'Lỗi đặt khoảng trắng quanh dấu "=" khi gán biến Bash',
        why: 'Trong Bash Shell, gán biến tuyệt đối KHÔNG được có dấu cách trước hoặc sau dấu "=". Khi bạn viết "' + assignMatch[1] + ' = ...", Bash tưởng "' + assignMatch[1] + '" là tên câu lệnh cần chạy.',
        fix: assignMatch[1] + '=' + assignMatch[2],
        tip: 'Viết liền không khoảng trắng quanh dấu "=" (nếu giá trị có khoảng trắng bên trong thì bọc dấu nháy kép "").'
      };
    }
    if (/^\[[^\s]/.test(cmd) || /\[\s*[^\s]+\]/.test(cmd) || /missing `\]'/.test(err)) {
      return {
        ok: false,
        title: 'Thiếu khoảng trắng bên trong ngoặc vuông [ ... ]',
        why: 'Trong Bash, dấu "[" là một lệnh thật (tương đương lệnh test), nên bắt buộc phải có khoảng trắng ngay sau "[" và ngay trước "]".',
        fix: cmd.replace(/\[\s*/g, '[ ').replace(/\s*\]/g, ' ]'),
        tip: 'Viết đúng: [ -f "ten_file" ] hoặc dùng ngoặc kép của Bash: [[ -f "ten_file" ]].'
      };
    }
    if (/missing `(fi|done|esac|\})'/.test(err)) {
      var miss = (/missing `(fi|done|esac|\})'/.exec(err) || ['', 'fi'])[1];
      return {
        ok: false,
        title: 'Thiếu từ khóa đóng khối "' + miss + '" trong Bash Script',
        why: 'Mọi khối điều kiện if phải kết thúc bằng fi, vòng lặp for/while/until kết thúc bằng done, case kết thúc bằng esac, và hàm { kết thúc bằng }.',
        fix: cmd + '; ' + miss,
        tip: 'Chạy "bash -n ten_script.sh" để kiểm tra nhanh lỗi cú pháp trước khi chạy thật.'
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
      if (/^\.\//.test(cmd) || (/\bchmod\b/.test(cmd) === false && /\.sh\b/.test(cmd))) {
        return {
          ok: false,
          title: 'Tệp chưa có quyền thực thi (+x) hoặc thiếu quyền truy cập',
          why: 'Tệp văn bản mới tạo thường có quyền 644 (chưa có bit x để chạy trực tiếp bằng ./). Hoặc thư mục cha đang bị khóa quyền x (000).',
          fix: /^\.\//.test(cmd) ? ('chmod +x ' + cmd.slice(2).split(/\s+/)[0] + ' && ' + cmd) : ('chmod 700 ' + target),
          tip: 'Kiểm tra quyền thực tế bằng lệnh "ls -l" (hoặc "ls -ld thu_muc") để biết thiếu r, w hay x.'
        };
      }
      if (/\bsystemctl\b|\bchown\b|\bfirewall-cmd\b|\bhostnamectl\b/.test(cmd) && !/^\s*sudo\b/.test(cmd)) {
        return {
          ok: false,
          title: 'Thiếu quyền quản trị (sudo) khi thay đổi hệ thống',
          why: 'Thao tác bật/tắt dịch vụ, đổi chủ sở hữu, đổi hostname hoặc mở cổng tường lửa ảnh hưởng tới toàn hệ thống nên tài khoản thường bị chặn.',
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
        tip: 'Dùng -r (recursive) để đi xuyên vào toàn bộ thư mục con. Luôn kiểm tra tên trước khi chạy rm -r.'
      };
    }
    if (/No such file or directory/i.test(err)) {
      return {
        ok: false,
        title: 'Không tìm thấy file hoặc thư mục (No such file or directory)',
        why: 'Linux phân biệt chữ HOA/thường tuyệt đối (BaoCao.txt khác baocao.txt) và đường dẫn tương đối phụ thuộc vào thư mục bạn đang đứng.',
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
