/* Nội dung 9 bài học chuẩn từ con số 0 đến làm chủ thực tế.
 * Bám sát Đề cương Học phần Hệ điều hành Linux (IUH - 2101478) & Giáo trình Hệ điều hành Linux (CentOS) của Thầy Duy
 * (https://thayduy.github.io/he-dieu-hanh-linux/), bổ sung đối chiếu Ubuntu/WSL2 và bài tập thực hành kép (Web + Máy thật). */
(function () {
  var SVG_LINUX_ARCH_TREE = '<div class="diagram-wrap"><svg viewBox="0 0 640 168" class="diagram-svg" aria-label="4 tầng kiến trúc Linux và cây thư mục gốc">' +
    '<rect x="10" y="10" width="275" height="32" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
    '<text x="147" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">4. Ứng dụng &amp; Shell (bash, gcc, nginx)</text>' +
    '<rect x="10" y="50" width="275" height="30" rx="6" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.5"/>' +
    '<text x="147" y="69" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">3. Thư viện chuẩn C (glibc / System Call)</text>' +
    '<rect x="10" y="88" width="275" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
    '<text x="147" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">2. Linux Kernel (Process, RAM, VFS, Net)</text>' +
    '<rect x="10" y="128" width="275" height="28" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
    '<text x="147" y="146" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">1. Phần cứng (CPU, RAM, Ổ đĩa, Mạng)</text>' +
    '<line x1="296" y1="15" x2="296" y2="152" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
    '<rect x="310" y="12" width="320" height="144" rx="8" fill="#0f172a" stroke="#334155"/>' +
    '<text x="470" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#38bdf8">Cây thư mục chuẩn bắt đầu từ gốc /</text>' +
    '<text x="322" y="58" font-size="11" font-weight="700" font-family="monospace" fill="#f8fafc">/ (Gốc)</text>' +
    '<text x="380" y="58" font-size="10.8" font-family="monospace" fill="#f8fafc">┬─ /home (~)</text>' +
    '<text x="492" y="58" font-size="10.5" fill="#cbd5e1">Nhà người dùng</text>' +
    '<text x="380" y="79" font-size="10.8" font-family="monospace" fill="#e2e8f0">├─ /etc/</text>' +
    '<text x="492" y="79" font-size="10.5" fill="#cbd5e1">Cấu hình (.conf)</text>' +
    '<text x="380" y="100" font-size="10.8" font-family="monospace" fill="#e2e8f0">├─ /var/log/</text>' +
    '<text x="492" y="100" font-size="10.5" fill="#cbd5e1">Nhật ký hệ thống</text>' +
    '<text x="380" y="121" font-size="10.8" font-family="monospace" fill="#e2e8f0">├─ /usr/bin/</text>' +
    '<text x="492" y="121" font-size="10.5" fill="#cbd5e1">Chương trình cài đặt</text>' +
    '<text x="380" y="142" font-size="10.8" font-family="monospace" fill="#86efac">└─ /tmp/</text>' +
    '<text x="492" y="142" font-size="10.5" fill="#86efac">Tệp tạm dùng chung</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 1: Bốn tầng kiến trúc từ Phần cứng tới Shell và bản đồ 5 nhánh cốt lõi dưới gốc /</div></div>';

  var SVG_PIPE_STREAMS = '<div class="diagram-wrap"><svg viewBox="0 0 640 138" class="diagram-svg" aria-label="Sơ đồ 3 luồng chuẩn stdin stdout stderr và Pipe">' +
    '<rect x="10" y="48" width="122" height="42" rx="7" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
    '<text x="71" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">0: stdin</text>' +
    '<text x="71" y="81" text-anchor="middle" font-size="10" fill="#334155">(Bàn phím · &lt; · &lt;&lt;&lt;)</text>' +
    '<line x1="132" y1="69" x2="170" y2="69" stroke="#0284c7" stroke-width="2"/>' +
    '<polygon points="170,64 179,69 170,74" fill="#0284c7"/>' +
    '<rect x="180" y="42" width="145" height="54" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
    '<text x="252" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#38bdf8">Câu lệnh Linux</text>' +
    '<text x="252" y="83" text-anchor="middle" font-size="10.5" fill="#cbd5e1">vd: grep, find, ls</text>' +
    '<line x1="325" y1="54" x2="393" y2="34" stroke="#16a34a" stroke-width="2"/>' +
    '<polygon points="391,29 401,32 394,39" fill="#16a34a"/>' +
    '<rect x="403" y="10" width="227" height="48" rx="7" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>' +
    '<text x="516" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">1: stdout (Kết quả chuẩn)</text>' +
    '<text x="516" y="47" text-anchor="middle" font-size="10.5" fill="#166534">&gt; ghi đè · &gt;&gt; nối thêm · | ống dẫn</text>' +
    '<line x1="325" y1="84" x2="393" y2="102" stroke="#dc2626" stroke-width="2"/>' +
    '<polygon points="394,97 401,104 391,107" fill="#dc2626"/>' +
    '<rect x="403" y="78" width="227" height="48" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>' +
    '<text x="516" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7f1d1d">2: stderr (Thông báo lỗi)</text>' +
    '<text x="516" y="115" text-anchor="middle" font-size="10.5" fill="#991b1b">2&gt;err.log · 2&gt;/dev/null · 2&gt;&amp;1 gộp</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 2: Phân tách 3 luồng chuẩn 0 (stdin), 1 (stdout), 2 (stderr) và đường ống Pipe trong Linux</div></div>';

  var SVG_PERM_BREAKDOWN = '<div class="diagram-wrap"><svg viewBox="0 0 640 132" class="diagram-svg" aria-label="Sơ đồ giải phẫu chuỗi quyền 10 ký tự ls -l">' +
    '<rect x="14" y="16" width="50" height="40" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
    '<text x="39" y="41" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#0f172a">-</text>' +
    '<text x="39" y="74" text-anchor="middle" font-size="10.5" font-weight="700" class="svg-lbl-muted">Loại</text>' +
    '<text x="39" y="90" text-anchor="middle" font-size="10" class="svg-lbl-sub">- / d / l</text>' +
    '<rect x="78" y="16" width="160" height="40" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>' +
    '<text x="158" y="41" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#14532d">r w x (7)</text>' +
    '<text x="158" y="74" text-anchor="middle" font-size="11" font-weight="700" class="svg-lbl-ok">User (u) – Chủ sở hữu</text>' +
    '<text x="158" y="90" text-anchor="middle" font-size="10" class="svg-lbl-sub">r=4 + w=2 + x=1 = 7</text>' +
    '<rect x="252" y="16" width="160" height="40" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>' +
    '<text x="332" y="41" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#1e3a8a">r - x (5)</text>' +
    '<text x="332" y="74" text-anchor="middle" font-size="11" font-weight="700" class="svg-lbl-blue">Group (g) – Nhóm</text>' +
    '<text x="332" y="90" text-anchor="middle" font-size="10" class="svg-lbl-sub">r=4 + -=0 + x=1 = 5</text>' +
    '<rect x="426" y="16" width="198" height="40" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
    '<text x="525" y="41" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#78350f">r - - (4)</text>' +
    '<text x="525" y="74" text-anchor="middle" font-size="11" font-weight="700" class="svg-lbl-warn">Others (o) – Người khác</text>' +
    '<text x="525" y="90" text-anchor="middle" font-size="10" class="svg-lbl-sub">r=4 + -=0 + -=0 = 4</text>' +
    '<text x="320" y="118" text-anchor="middle" font-size="10.8" font-weight="600" class="svg-lbl-brand">Gộp số: chmod 754 file | Quyền đặc biệt: SUID=4, SGID=2, Sticky=1 (vd: 2770, 1777)</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 3: Giải phẫu 10 ký tự phân quyền trong ls -l và quy đổi bát phân 4-2-1</div></div>';

  var SVG_BASH_FLOW = '<div class="diagram-wrap"><svg viewBox="0 0 640 162" class="diagram-svg" aria-label="Quy trình viết, kiểm tra và chạy một Bash Script chuẩn">' +
    '<rect x="10" y="14" width="136" height="48" rx="7" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
    '<text x="78" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">1. Tạo file .sh</text>' +
    '<text x="78" y="51" text-anchor="middle" font-size="10" fill="#334155">#!/bin/bash (Shebang)</text>' +
    '<text x="155" y="42" font-size="14" font-weight="700" fill="#64748b">→</text>' +
    '<rect x="172" y="14" width="136" height="48" rx="7" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.5"/>' +
    '<text x="240" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">2. Cấp quyền +x</text>' +
    '<text x="240" y="51" text-anchor="middle" font-size="10" fill="#334155">chmod +x script.sh</text>' +
    '<text x="317" y="42" font-size="14" font-weight="700" fill="#64748b">→</text>' +
    '<rect x="334" y="14" width="138" height="48" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
    '<text x="403" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">3. Kiểm tra &amp; Chạy</text>' +
    '<text x="403" y="51" text-anchor="middle" font-size="10" fill="#334155">bash -n | ./script.sh</text>' +
    '<text x="481" y="42" font-size="14" font-weight="700" fill="#64748b">→</text>' +
    '<rect x="498" y="14" width="132" height="48" rx="7" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>' +
    '<text x="564" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">4. Mã thoát &amp; Dọn</text>' +
    '<text x="564" y="51" text-anchor="middle" font-size="10" fill="#166534">$? (0=OK) + trap EXIT</text>' +
    '<rect x="10" y="78" width="620" height="72" rx="8" fill="#0f172a" stroke="#334155"/>' +
    '<text x="320" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#38bdf8">Luồng bên trong trình thông dịch Bash (/bin/bash)</text>' +
    '<text x="320" y="120" text-anchor="middle" font-size="10.2" font-family="monospace" fill="#e2e8f0">Tham số ($1, $#, "$@") → Biến &amp; Mảng ("${arr[@]}") → if / case / for / while</text>' +
    '<text x="320" y="138" text-anchor="middle" font-size="10.2" font-family="monospace" fill="#93c5fd">Hàm (local / return) → Redirect (&gt; 2&gt; 2&gt;&amp;1 tee &lt;&lt;&lt;) → set -euo pipefail &amp; trap</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 4: Chu trình chuẩn viết, cấp quyền, kiểm tra cú pháp, chạy và thu dọn tài nguyên trong Bash Script</div></div>';

  var SVG_GCC_MUTEX = '<div class="diagram-wrap"><svg viewBox="0 0 640 140" class="diagram-svg" aria-label="4 bước biên dịch gcc và Mutex bảo vệ biến dùng chung">' +
    '<rect x="10" y="12" width="115" height="36" rx="6" fill="#e0f2fe" stroke="#0284c7"/><text x="67" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">1. -E (.c → .i)</text>' +
    '<text x="137" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="150" y="12" width="120" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="210" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">2. -S (.i → .s)</text>' +
    '<text x="282" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="295" y="12" width="125" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="357" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">3. -c (.s → .o)</text>' +
    '<text x="432" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="445" y="12" width="185" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="537" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">4. Link (-pthread) → ELF</text>' +
    '<rect x="25" y="68" width="145" height="54" rx="7" fill="#0f172a" stroke="#38bdf8"/><text x="97" y="91" text-anchor="middle" font-size="11.5" font-weight="700" fill="#38bdf8">Thread 1</text><text x="97" y="108" text-anchor="middle" font-size="10" fill="#cbd5e1">lock() → dem++ → unlock()</text>' +
    '<rect x="245" y="68" width="150" height="54" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/><text x="320" y="90" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7f1d1d">Mutex (Khóa vùng găng)</text><text x="320" y="108" text-anchor="middle" font-size="10.5" fill="#991b1b">Biến chung: dem = 200000</text>' +
    '<rect x="470" y="68" width="145" height="54" rx="7" fill="#0f172a" stroke="#38bdf8"/><text x="542" y="91" text-anchor="middle" font-size="11.5" font-weight="700" fill="#38bdf8">Thread 2</text><text x="542" y="108" text-anchor="middle" font-size="10" fill="#cbd5e1">đợi tới lượt → dem++</text>' +
    '<line x1="170" y1="95" x2="245" y2="95" stroke="#16a34a" stroke-width="2"/><line x1="395" y1="95" x2="470" y2="95" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>' +
    '</svg><div class="diagram-cap">Sơ đồ 5: Bốn bước biên dịch gcc (trên) và Mutex ngăn Race Condition giữa 2 tuyến (dưới)</div></div>';

window.LESSONS = [
  {
    id: 'gioi-thieu', title: 'Tổng quan hệ thống Linux & Cài đặt', minutes: 20, level: 'Nhập môn', src: 'Bài 1 / Chương 1',
    summary: 'Open Source, 4 quyền tự do, Kernel vs Distro (CentOS/Rocky vs Ubuntu), kiến trúc 4 tầng, khởi động, cài đặt VM/WSL và ext4/XFS.',
    analogy: 'Hãy hình dung máy tính như một chiếc ô tô: <b>Linux Kernel</b> là khối động cơ giấu dưới nắp ca-pô trực tiếp điều khiển phần cứng (CPU, RAM, ổ đĩa, mạng), còn <b>CentOS / Rocky Linux / Ubuntu</b> là chiếc xe hoàn chỉnh có vô-lăng và bảng điều khiển để bạn ngồi vào vận hành mỗi ngày.',
    body: `
<h3>1. Phần mềm mã nguồn mở (Open Source) &amp; 4 quyền tự do</h3>
<p>Khi một phần mềm ở dạng <b>mã nguồn đóng</b> (như Windows hay MS Office), bạn chỉ nhận được file cài đặt đã biên dịch, không biết bên trong nó viết gì và không được phép sửa đổi. Ngược lại, <b>Open Source (Mã nguồn mở)</b> cho phép cộng đồng xem mã nguồn, kiểm chứng bảo mật và đóng góp cải tiến.</p>
<ul>
<li><b>4 quyền tự do cốt lõi của phần mềm tự do (GNU, đánh số 0 → 3):</b> (0) <i>Chạy</i> chương trình cho mọi mục đích; (1) <i>Nghiên cứu và sửa đổi</i> mã nguồn theo nhu cầu; (2) <i>Phân phối lại</i> bản sao gốc cho người khác; (3) <i>Phân phối</i> phiên bản bạn đã cải tiến cho cộng đồng.</li>
<li><b>Hai họ giấy phép phổ biến nhất:</b> <b>GPL (Copyleft)</b> yêu cầu nếu bạn sửa mã và phát hành ra ngoài thì cũng phải mở nguồn theo GPL (Linux Kernel dùng GPLv2); còn <b>MIT / BSD / Apache 2.0 (Permissive)</b> thoáng hơn, cho phép tích hợp cả vào sản phẩm thương mại đóng miễn giữ ghi công bản quyền.</li>
</ul>

<h3>2. Phân biệt Unix, GNU, Linux Kernel và Distro</h3>
<ul>
<li><b>Unix (1969):</b> Hệ điều hành tiên phong đặt ra triết lý "mọi thứ đều là tập tin", cấu trúc cây thư mục gốc <code>/</code> và cơ chế ghép ống dẫn (pipe).</li>
<li><b>GNU (1983):</b> Dự án xây dựng bộ công cụ dòng lệnh tự do (<code>bash</code>, <code>gcc</code>, <code>ls</code>, <code>cp</code>...) nhưng còn thiếu nhân hệ điều hành hoàn chỉnh.</li>
<li><b>Linux Kernel (1991 – Linus Torvalds):</b> Nhân hệ điều hành trực tiếp giao tiếp với CPU, RAM, ổ đĩa và thiết bị ngoại vi. Ghép nhân Linux + bộ công cụ GNU + trình cài gói + phần mềm bổ trợ ta có một <b>Bản phân phối (Distro)</b> hoàn chỉnh.</li>
</ul>
<div class="tip"><b>Chọn bản Linux nào để học?</b> Các câu lệnh cốt lõi (<code>ls</code>, <code>cd</code>, <code>cp</code>, <code>chmod</code>, <code>grep</code>, Bash script, <code>gcc</code>...) giống nhau trên 95% giữa mọi bản Linux. Điểm khác biệt lớn nhất là <b>trình quản lý gói phần mềm</b>:
<br>• <b>Họ Red Hat (CentOS Stream, Rocky Linux, AlmaLinux, RHEL):</b> Chuẩn máy chủ doanh nghiệp và giáo trình môn học, dùng <code>dnf</code> (CentOS 7 cũ dùng <code>yum</code>) cho gói <code>.rpm</code>, tường lửa <code>firewalld</code>, nhóm quản trị <code>wheel</code>.
<br>• <b>Họ Debian (Ubuntu, Debian, Linux Mint):</b> Rất phổ biến cho máy cá nhân, WSL2 và đám mây, dùng <code>apt</code> cho gói <code>.deb</code>, tường lửa <code>ufw</code>, nhóm quản trị <code>sudo</code>.</div>

<h3>3. Linux khác Windows ở 5 điểm quan trọng nhất</h3>
<table>
<tr><th>Khía cạnh</th><th>Windows</th><th>Linux</th><th>Lưu ý thực tế cho người mới</th></tr>
<tr><td><b>Ổ đĩa &amp; đường dẫn</b></td><td>Chia ổ <code>C:\\</code>, <code>D:\\</code>, dấu <code>\\</code></td><td>Một cây duy nhất từ gốc <code>/</code>, dấu <code>/</code></td><td>Mọi phân vùng, USB đều được <b>mount</b> (gắn) vào một thư mục trên cây <code>/</code>.</td></tr>
<tr><td><b>Chữ HOA / thường</b></td><td>Không phân biệt</td><td><b>Phân biệt tuyệt đối</b></td><td><code>BaoCao.txt</code> và <code>baocao.txt</code> là 2 file hoàn toàn độc lập.</td></tr>
<tr><td><b>Quyền quản trị</b></td><td>Administrator</td><td><code>root</code> (UID 0) và ủy quyền qua <code>sudo</code></td><td>Luôn làm việc bằng tài khoản thường; chỉ gắn <code>sudo</code> khi cần quyền quản trị.</td></tr>
<tr><td><b>Cài phần mềm</b></td><td>Tải file <code>.exe</code> / <code>.msi</code></td><td>Cài từ kho chính thức (repo) qua 1 lệnh</td><td><code>sudo dnf install nginx</code> (CentOS/Rocky) hoặc <code>sudo apt install nginx</code> (Ubuntu).</td></tr>
<tr><td><b>Cấu hình hệ thống</b></td><td>Registry, giao diện bấm chọn</td><td>Toàn bộ là <b>tệp văn bản</b> trong <code>/etc</code></td><td>Dễ sao lưu, so sánh phiên bản và tự động hóa bằng Bash script.</td></tr>
</table>

<h3>4. Kiến trúc 4 tầng, Chuỗi khởi động &amp; Cây thư mục chuẩn (FHS)</h3>
<ul>
<li><b>User mode vs Kernel mode:</b> Ứng dụng người dùng chạy ở <i>User mode</i> bị cô lập an toàn; khi cần đọc ổ đĩa hay gửi gói mạng phải gọi <b>System Call</b> xuống <i>Kernel mode</i>. <b>6 phân hệ cốt lõi của Kernel:</b> Quản lý tiến trình, Quản lý bộ nhớ (RAM/ảo), Hệ thống tập tin ảo (VFS), Ngăn xếp mạng, Trình điều khiển thiết bị (Drivers) và Giao tiếp liên tiến trình (IPC).</li>
<li><b>Chuỗi khởi động chuẩn (Boot sequence):</b> Bật nguồn → <b>BIOS/UEFI</b> kiểm tra phần cứng → Bộ nạp <b>GRUB</b> chọn nhân → Nạp <b>Linux Kernel + initramfs</b> → Khởi chạy tiến trình đầu tiên (PID 1) là <b><code>systemd</code></b> để bật các dịch vụ và màn hình đăng nhập.</li>
</ul>
<pre><code>/                 # Thư mục gốc duy nhất của toàn hệ thống
├── home/         # Nhà riêng của người dùng thường (vd: /home/hocvien, viết tắt ~)
├── root/         # Nhà riêng của siêu quản trị root (KHÁC với thư mục gốc /!)
├── etc/          # Toàn bộ tập tin cấu hình hệ thống và dịch vụ (hostname, ssh, nginx...)
├── var/          # Dữ liệu biến đổi liên tục — đặc biệt nhật ký nằm tại /var/log
├── usr/          # Chương trình và thư viện cài đặt (/usr/bin, /usr/sbin)
├── tmp/          # Kho nháp dùng chung (tự dọn định kỳ, quyền đặc biệt 1777)
├── dev/          # Đại diện các thiết bị phần cứng (/dev/sda, /dev/null)
├── proc/         # Hệ thống tệp ảo trong RAM phản ánh tiến trình và CPU đang chạy
└── mnt/, media/  # Điểm gắn (mount point) cho phân vùng hoặc ổ đĩa ngoài</code></pre>
` + SVG_LINUX_ARCH_TREE + `

<h3>5. Cài đặt Linux an toàn &amp; Tổng quan hệ thống tập tin ext / XFS</h3>
<details class="sec-fold" open>
<summary>Chuẩn bị máy ảo VMware / VirtualBox / WSL2 và khái niệm cài đặt bắt buộc nhớ</summary>
<div class="sec-content">
<ul>
<li><b>3 cách thực hành an toàn cho người mới:</b> (1) Gõ ngay trên <b>Terminal mô phỏng</b> của trang web này (không thể hỏng máy); (2) Cài <b>WSL2</b> trên Windows 10/11 (<code>wsl --install</code> trong PowerShell Admin); (3) Cài <b>CentOS Stream / Rocky Linux / Ubuntu</b> trên <b>VMware Workstation</b> hoặc <b>VirtualBox</b> (bắt buộc để luyện cấu hình mạng, phân vùng, systemd đầy đủ).</li>
<li><b>Host, Guest, ISO và SHA256:</b> Máy Windows của bạn là <i>Host</i>, máy Linux trong VMware là <i>Guest</i>. Tệp <code>.iso</code> là ảnh đĩa cài đặt — trước khi cài nên đối chiếu mã băm <code>sha256sum</code> (hoặc <code>Get-FileHash</code> trên Windows) để chắc chắn tệp tải không bị lỗi.</li>
<li><b>Phân vùng, Swap và Mount:</b> <b>Swap</b> đóng vai trò vùng nhớ đệm trên đĩa khi RAM đầy; mọi phân vùng dữ liệu phải được gắn (<code>mount</code>) vào một thư mục trên cây <code>/</code> mới truy cập được.</li>
<li><b>Quy tắc Snapshot:</b> Ngay sau khi cài xong máy ảo sạch, hãy bấm tạo một <b>Snapshot</b> ("Clean Install"). Trước mỗi bài lab khó, chụp thêm snapshot — nếu cấu hình sai chỉ mất 5 giây khôi phục nguyên trạng.</li>
</ul>
</div>
</details>

<details class="sec-fold">
<summary>Hệ thống tập tin <code>ext2</code> / <code>ext3</code> / <code>ext4</code> và <code>XFS</code>: Superblock, Inode và Journal</summary>
<div class="sec-content">
<ul>
<li><b>3 thành phần cấu tạo trên đĩa:</b> <b>Superblock</b> lưu thông tin tổng quan của cả phân vùng (kích thước block, tổng số inode); <b>Inode</b> lưu siêu dữ liệu của từng tập tin (quyền hạn, chủ sở hữu, kích thước, thời gian, con trỏ tới khối dữ liệu — lưu ý <i>Inode không lưu tên tệp</i>, tên tệp nằm trong bảng ánh xạ của thư mục); <b>Data block</b> lưu nội dung thực tế.</li>
<li><b>Tiến hóa họ ext &amp; XFS:</b> <code>ext2</code> chưa có nhật ký ghi (dễ hỏng đĩa khi mất điện); <code>ext3</code> bổ sung <b>Journal (nhật ký ghi nháp trước)</b>; <code>ext4</code> tối ưu tốc độ và dung lượng lớn (mặc định trên Ubuntu/Debian). Trên <b>CentOS 7/8/Stream &amp; Rocky Linux</b>, mặc định là <b>XFS</b> — cũng có Journal và xử lý xuất sắc tập tin lớn cùng tải I/O máy chủ.</li>
</ul>
</div>
</details>

<div class="warn"><b>Quy tắc an toàn từ ngày đầu tiên:</b> Không bao giờ đăng nhập làm việc thường ngày bằng tài khoản <code>root</code>. Hãy dùng tài khoản người dùng thường và chỉ thêm <code>sudo</code> khi cần chạy lệnh quản trị.</div>`,
    lab: {
      intro: 'Làm quen lần đầu với Terminal Linux bằng 3 lệnh khám phá cây thư mục gốc và cấu hình hệ thống:',
      steps: [
        { cmd: 'ls /', label: 'Liệt kê các thư mục cấp 1 nằm ngay dưới gốc / (etc, home, tmp, var).', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\//.test(x); }); } },
        { cmd: 'cat /etc/hostname', label: 'Đọc tệp văn bản lưu tên máy chủ nằm trong /etc.', check: function (sh, h) { return h.some(function (x) { return /\bcat\b.*\/etc\/hostname/.test(x); }); } },
        { cmd: 'ls /var/log', label: 'Xem khu vực lưu nhật ký hoạt động hệ thống tại /var/log.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\/var\/log/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd1_easy', diff: 'easy', title: 'Bài 1.1: Khám phá thư mục gốc / và thông tin Kernel',
        desc: 'Liệt kê các thư mục cấp cao nhất ngay dưới / và kiểm tra tên nhân (Kernel) cùng kiến trúc CPU bằng lệnh uname -a.',
        hints: [
          { title: 'Hướng 1 (Chạy lần lượt từng lệnh)', body: 'Liệt kê gốc bằng lệnh <code>ls</code> kèm đối số <code>/</code>, sau đó gõ <code>uname -a</code> để xem thông tin đầy đủ.' },
          { title: 'Hướng 2 (Ghép nối một dòng bằng &&)', body: 'Dùng toán tử <code>&amp;&amp;</code> để chạy liên tiếp cả hai lệnh trên cùng một dòng.' }
        ],
        answer: 'ls / && uname -a',
        expectedOut: 'etc  home  tmp  var\nLinux linux-lab 6.1.0 #1 SMP x86_64 GNU/Linux',
        explain: [
          '<code>ls /</code> liệt kê toàn bộ cây thư mục cấp 1 tính từ gốc hệ thống.',
          '<code>uname -a</code> (<i>all</i>) in tên nhân Linux, hostname, phiên bản kernel <code>6.1.0</code> và kiến trúc <code>x86_64</code>.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\//.test(x); }) && h.some(function (x) { return /\buname\b/.test(x); }); }
      },
      {
        id: 'd1_exam', diff: 'exam', title: 'Bài 1.2: Đọc thông tin hệ điều hành & cấu hình mạng cơ bản trong /etc',
        desc: 'Mở xem nội dung /etc/os-release (hoặc /etc/hostname) và /etc/hosts để nhận diện bản phân phối và ánh xạ IP nội bộ.',
        hints: [
          { title: 'Hướng 1 (Truyền nhiều đối số cho lệnh cat)', body: 'Lệnh <code>cat</code> có thể đọc liên tiếp nhiều tệp cách nhau bằng dấu cách: <code>cat /etc/hostname /etc/hosts</code>.' },
          { title: 'Hướng 2 (Đọc tách từng tệp)', body: 'Chạy lần lượt <code>cat /etc/os-release</code>, <code>cat /etc/hostname</code> và <code>cat /etc/hosts</code>.' }
        ],
        answer: 'cat /etc/hostname /etc/hosts',
        expectedOut: 'linux-lab\n127.0.0.1   localhost\n192.168.1.50 linux-lab',
        explain: [
          'Đường dẫn bắt đầu bằng <code>/etc/...</code> là đường dẫn tuyệt đối nên hoạt động từ bất kỳ vị trí nào.',
          '<code>/etc/hostname</code> lưu tên máy, còn <code>/etc/hosts</code> ánh xạ tĩnh IP sang tên cục bộ trước khi hỏi DNS.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /hostname|os-release/.test(x); }) && h.some(function (x) { return /hosts/.test(x); }); }
      },
      {
        id: 'd1_hard', diff: 'hard', title: 'Bài 1.3: Kiểm tra loại hệ thống tập tin, log và danh bạ tài khoản',
        desc: 'Kiểm tra loại filesystem bằng df -Th, xem chi tiết /var/log bằng ls -l và đọc 5 dòng đầu của /etc/passwd.',
        hints: [
          { title: 'Hướng 1 (Kết hợp df -Th, ls -l và head)', body: 'Chạy <code>df -Th</code> để thấy phân vùng <code>xfs</code>, sau đó <code>ls -l /var/log</code> và <code>head -n 5 /etc/passwd</code>.' },
          { title: 'Hướng 2 (Dùng cat kết hợp pipe)', body: 'Có thể thay <code>head -n 5 /etc/passwd</code> bằng <code>cat /etc/passwd | head -n 5</code>.' }
        ],
        answer: 'df -Th && ls -l /var/log && head -n 5 /etc/passwd',
        expectedOut: 'Filesystem     Type   Size  Used Avail Use% Mounted on\n/dev/sda1      xfs     20G  6.4G   14G  32% /\n...',
        explain: [
          '<code>df -Th</code> thêm cột <code>Type</code> (<code>xfs</code>, <code>ext4</code>, <code>tmpfs</code>) và đổi dung lượng sang GB/MB dễ đọc.',
          '<code>head -n 5 /etc/passwd</code> giúp xem nhanh cấu trúc danh bạ người dùng mà không làm trôi màn hình.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /ls\s+.*-.*l.*\/var\/log/.test(x); }) && h.some(function (x) { return /\/etc\/passwd/.test(x); }); }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 1.1: Kiểm tra phiên bản Linux, Kernel, Phân vùng và Filesystem',
        goal: 'Chạy trên máy ảo CentOS Stream / Rocky Linux / Ubuntu hoặc WSL2 của bạn để xác nhận hệ thống đã sẵn sàng cho toàn khóa học.',
        cmds: 'mkdir -p ~/linux-lab/chuong1\ncd ~/linux-lab/chuong1\ncat /etc/os-release\nuname -a\nlsblk -f\ndf -Th\nfree -h\nwhoami && hostname',
        verify: 'Thấy rõ tên Distro (CentOS Stream / Rocky / Ubuntu), cột FSTYPE (xfs hoặc ext4) trong lsblk -f / df -Th, và xác nhận đang dùng tài khoản thường (không phải root).'
      },
      {
        title: 'Lab máy thật 1.2: Tạo không gian làm việc và chụp Snapshot an toàn',
        goal: 'Tạo tệp thông tin máy lab đầu tiên và lưu lại ảnh chụp trạng thái sạch trên VMware/VirtualBox.',
        cmds: '{\n  echo "Ngay: $(date)"\n  echo "User: $(whoami)"\n  echo "Host: $(hostname)"\n  uname -r\n} > ~/linux-lab/chuong1/may_lab.txt\ncat ~/linux-lab/chuong1/may_lab.txt',
        verify: 'Tệp may_lab.txt chứa đúng thông tin máy thật của bạn. Nếu dùng VMware/VirtualBox, hãy vào menu VM → Snapshot → Take Snapshot đặt tên "01-Clean-Setup".'
      }
    ],
    quiz: [
      { q: 'Thành phần nào chính xác là "Linux" theo nghĩa hẹp kỹ thuật?', o: ['Toàn bộ hệ điều hành gồm giao diện và phần mềm văn phòng', 'Kernel (nhân hệ điều hành) quản lý phần cứng', 'Trình duyệt web mã nguồn mở', 'Một ngôn ngữ lập trình'], a: 1, why: 'Linux chính xác là Kernel (nhân); khi ghép Kernel với bộ công cụ GNU, shell, trình quản lý gói... ta mới có một bản phân phối (Distro) như CentOS, Rocky Linux hay Ubuntu.' },
      { q: 'Trên Linux, hai tên file "BaoCao.txt" và "baocao.txt" trong cùng một thư mục được hiểu là:', o: ['Cùng một file (ghi đè lên nhau)', 'Hai file hoàn toàn khác nhau', 'Tên không hợp lệ trên Linux', 'Chỉ khác nhau khi chạy trên máy chủ'], a: 1, why: 'Khác với Windows, hệ thống tập tin Linux phân biệt chữ HOA và chữ thường tuyệt đối.' },
      { q: 'Linux quản lý đường dẫn ổ đĩa và thư mục như thế nào?', o: ['Chia thành các ổ C:, D:, E: giống Windows', 'Một cây thư mục duy nhất bắt đầu từ gốc /', 'Mỗi phần mềm nằm trên một cây riêng biệt', 'Chỉ có thư mục Desktop và My Documents'], a: 1, why: 'Mọi thư mục, tập tin và thiết bị lưu trữ trên Linux đều được gắn (mount) vào một cây thư mục duy nhất bắt đầu từ gốc "/".' },
      { q: 'Trong cây thư mục Linux, các file cấu hình của hệ thống và dịch vụ (mạng, SSH, Nginx...) nằm ở đâu?', o: ['/home', '/tmp', '/etc', '/var/log'], a: 2, why: 'Thư mục /etc là nơi chứa toàn bộ tập tin văn bản cấu hình hệ thống và dịch vụ.' },
      { q: 'Khi một dịch vụ gặp lỗi, quản trị viên thường kiểm tra thư mục nào để đọc nhật ký (log)?', o: ['/var/log', '/usr/bin', '/home/log', '/root'], a: 0, why: 'Thư mục /var/log chứa các tập tin nhật ký hoạt động và thông báo lỗi hệ thống.' },
      { q: 'Sự khác biệt phổ biến nhất khi thao tác dòng lệnh giữa họ Red Hat (CentOS/Rocky/Alma) và họ Debian (Ubuntu) là gì?', o: ['Lệnh ls và cd viết khác nhau hoàn toàn', 'Trình quản lý gói cài phần mềm (dnf/yum cho .rpm so với apt cho .deb)', 'Ubuntu không có thư mục /etc', 'Rocky Linux không phân biệt chữ hoa/thường'], a: 1, why: 'Các lệnh chuẩn POSIX gần như giống hệt nhau; khác biệt chính là trình quản lý gói (dnf/yum vs apt) và một số công cụ quản trị (firewalld vs ufw).' },
      { q: 'Ký hiệu "~" (dấu ngã) trên Linux là viết tắt của thư mục nào?', o: ['Thư mục gốc /', 'Thư mục cá nhân của người dùng hiện tại (vd /home/hocvien)', 'Thư mục chứa file tạm /tmp', 'Thư mục cấu hình /etc'], a: 1, why: 'Dấu "~" luôn đại diện cho thư mục nhà (Home directory) của tài khoản đang đăng nhập.' },
      { q: 'Cách an toàn nhất để thử nghiệm lệnh nguy hiểm hoặc cấu hình sâu trong lúc học là gì?', o: ['Chạy thẳng trên máy chính bằng tài khoản root', 'Thử trên Terminal mô phỏng hoặc chụp Snapshot trên máy ảo trước khi chạy', 'Tắt phần mềm diệt virus rồi chạy', 'Thêm cờ force vào mọi lệnh'], a: 1, why: 'Terminal mô phỏng không ảnh hưởng máy thật, còn Snapshot giúp khôi phục máy ảo chỉ trong vài giây nếu làm hỏng.' },
      { q: 'Trong chuỗi khởi động Linux hiện đại, bộ nạp khởi động (Bootloader) tên gì và tiến trình PID 1 chạy ngay sau Kernel là gì?', o: ['cmd.exe và explorer.exe', 'GRUB nạp Kernel/initramfs, sau đó chạy tiến trình systemd (PID 1)', 'apt và bash', 'mount và swap'], a: 1, why: 'Chuỗi khởi động chuẩn: BIOS/UEFI → GRUB → Kernel + initramfs → systemd (PID 1) chịu trách nhiệm khởi chạy toàn bộ dịch vụ.' },
      { q: 'Vì sao các bản CentOS / Rocky Linux / Ubuntu hiện đại đều dùng XFS hoặc ext4 thay vì ext2?', o: ['Vì không phân biệt chữ HOA và thường', 'Nhờ cơ chế Journal (nhật ký ghi trước) giúp bảo vệ cấu trúc đĩa và phục hồi nhanh khi mất điện đột ngột', 'Vì không cần mount vào cây /', 'Để chạy trực tiếp file .exe của Windows'], a: 1, why: 'Cả ext4 và XFS đều có Journal; riêng XFS mặc định trên CentOS/Rocky rất mạnh với tệp lớn và tải I/O máy chủ.' }
    ]
  },

  {
    id: 'terminal', title: 'Terminal, Shell & Cấu trúc một dòng lệnh', minutes: 20, level: 'Nhập môn', src: 'Bài 2.0 / Chương 2',
    summary: 'Phân biệt Terminal/Shell/Lệnh, đọc prompt, cấu trúc lệnh – tùy chọn – đối số, phím Tab/↑/Ctrl+C, man/type và editor nano/vim.',
    analogy: 'Coi <b>Terminal</b> như màn hình và bàn phím để bạn giao tiếp, còn <b>Shell (<code>bash</code>)</b> là người phiên dịch đứng giữa: mọi yêu cầu đều theo ngữ pháp gọn gàng <code>Động_từ (Lệnh) + Trạng_từ (-l, -a) + Tân_ngữ (tên file)</code>.',
    body: `
<h3>1. Phân biệt Terminal, Shell và Lệnh</h3>
<ul>
<li><b>Terminal:</b> Cửa sổ ứng dụng nhận phím bạn gõ và hiển thị chữ kết quả. Bản thân Terminal không hiểu lệnh.</li>
<li><b>Shell (mặc định là <code>bash</code>):</b> Trình thông dịch chạy bên trong Terminal. Khi bạn bấm Enter, Shell phân tích dòng lệnh, kiểm tra cú pháp, gọi chương trình tương ứng chạy rồi trả kết quả về màn hình.</li>
<li><b>Lệnh (Command):</b> Hành động cụ thể cần thực hiện, chia làm 2 loại: <b>lệnh nội tại (builtin)</b> tích hợp sẵn trong bash (như <code>cd</code>, <code>echo</code>, <code>pwd</code>) và <b>lệnh ngoài</b> là file chương trình nằm trong <code>/usr/bin</code> (như <code>ls</code>, <code>grep</code>, <code>cp</code>). Kiểm tra bằng <code>type ten_lenh</code>.</li>
</ul>

<h3>2. Đọc dấu nhắc (Prompt) trên màn hình</h3>
<p>Trước con trỏ nhập lệnh luôn có một dòng <b>Prompt</b> cung cấp tức thì 4 thông tin quan trọng:</p>
<pre><code>hocvien@linux-lab:~$
│        │         │ └─ Ký tự cuối: "$" = tài khoản thường; "#" = siêu quản trị root (cẩn trọng tối đa!)
│        │         └─── Thư mục đang đứng ("~" là viết tắt thư mục nhà /home/hocvien)
│        └───────────── Tên máy chủ (hostname: linux-lab)
└────────────────────── Tên tài khoản đang đăng nhập (hocvien)</code></pre>

<h3>3. Giải phẫu một dòng lệnh: Lệnh – Tùy chọn – Đối số</h3>
<pre><code>ls     -l     Documents
│      │      └─ 3. ĐỐI SỐ (Argument): tác động lên đối tượng nào (tệp, thư mục, địa chỉ IP...)
│      └──────── 2. TÙY CHỌN (Option / Flag): đổi chế độ chạy (cờ ngắn -l, gộp -la, cờ dài --help)
└─────────────── 1. TÊN LỆNH (Command): hành động muốn thực hiện (ls = list)</code></pre>

<details class="sec-fold" open>
<summary>So sánh 5 kết quả màn hình khi thêm tùy chọn <code>-l</code>, <code>-a</code>, <code>-la</code> và quy tắc dấu <code>--</code></summary>
<div class="sec-content">
<pre><code># 1. Lệnh trần: chỉ in tên các mục không ẩn
hocvien@linux-lab:~$ ls
Documents  Downloads  ghichu.txt

# 2. Thêm -l (long): hiển thị chi tiết quyền rwx, số link, chủ sở hữu, kích thước byte, ngày sửa
hocvien@linux-lab:~$ ls -l
total 12
drwxr-xr-x 1 hocvien hocvien  4096 Nov  2 12:00 Documents
-rw-r--r-- 1 hocvien hocvien    45 Nov  2 12:00 ghichu.txt

# 3. Thêm -a (all): hiện cả file ẩn bắt đầu bằng dấu chấm (như .cauhinh, .bashrc)
hocvien@linux-lab:~$ ls -a
.  ..  .cauhinh  Documents  Downloads  ghichu.txt

# 4. Gộp cờ ngắn: -l và -a gộp thành -la (hoặc -al đều như nhau)
hocvien@linux-lab:~$ ls -la

# 5. Ký hiệu "--" (kết thúc tùy chọn — mẹo thực chiến quan trọng!):
# Nếu gặp file có tên bắt đầu bằng dấu gạch ngang như "-temp.dat", gõ "rm -temp.dat" sẽ bị hiểu nhầm là cờ!
# Thêm "--" để báo lệnh ngừng đọc cờ, mọi chữ phía sau đều là tên file:
hocvien@linux-lab:~$ rm -- -temp.dat   # hoặc viết đường dẫn: rm ./-temp.dat</code></pre>
<div class="tip"><b>Mẹo nhớ chữ cái tùy chọn:</b> <code>-l</code> = <b>l</b>ong &nbsp;|&nbsp; <code>-a</code> = <b>a</b>ll &nbsp;|&nbsp; <code>-h</code> = <b>h</b>uman-readable &nbsp;|&nbsp; <code>-r</code> = <b>r</b>ecursive &nbsp;|&nbsp; <code>-n</code> = <b>n</b>umber &nbsp;|&nbsp; <code>-i</code> = <b>i</b>gnore-case / <b>i</b>node.</div>
</div>
</details>

<h3>4. Phím tắt tăng tốc, Tự tra cứu &amp; Soạn thảo tệp (nano / vim)</h3>
<table>
<tr><th>Phím / Lệnh</th><th>Chức năng thực tế</th><th>Tình huống áp dụng</th></tr>
<tr><td><kbd>Tab</kbd></td><td>Tự động điền tên lệnh, tên file, đường dẫn</td><td>Gõ <code>cat ghi</code> rồi bấm Tab → máy điền <code>cat ghichu.txt</code> (tránh gõ sai chính tả/hoa thường).</td></tr>
<tr><td><kbd>↑</kbd> / <kbd>↓</kbd></td><td>Duyệt lại lịch sử lệnh vừa gõ</td><td>Gõ thiếu 1 chữ báo lỗi → bấm ↑ gọi lại dòng cũ sửa nhanh không cần gõ lại từ đầu.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>C</kbd></td><td>Hủy lệnh đang chạy hoặc dòng gõ dở</td><td>Thoát ngay lệnh <code>ping</code> chạy mãi hoặc hủy câu lệnh gõ nhầm trước khi Enter.</td></tr>
<tr><td><kbd>Ctrl</kbd>+<kbd>L</kbd></td><td>Làm sạch màn hình (tương đương lệnh <code>clear</code>)</td><td>Màn hình đầy chữ cần dọn gọn để dễ đọc kết quả mới.</td></tr>
<tr><td><code>man</code> / <code>--help</code></td><td>Mở sổ tay hướng dẫn chính thức tích hợp sẵn</td><td><code>man ls</code> (tìm bằng <code>/tu_khoa</code>, thoát bằng <code>q</code>) hoặc <code>cp --help</code>.</td></tr>
<tr><td><code>type</code> / <code>which</code></td><td>Xác định nguồn gốc câu lệnh</td><td><code>type cd</code> (builtin) vs <code>type ls</code> (<code>/usr/bin/ls</code>).</td></tr>
</table>

<details class="sec-fold">
<summary>Trình soạn thảo văn bản tối thiểu cần biết trên máy thật: <code>nano</code> và <code>vim</code></summary>
<div class="sec-content">
<ul>
<li><b><code>nano ten_file</code> (dễ nhất cho người mới):</b> Mở ra gõ chữ bình thường như Notepad. Bấm <kbd>Ctrl</kbd>+<kbd>O</kbd> rồi <kbd>Enter</kbd> để <b>Lưu</b>; bấm <kbd>Ctrl</kbd>+<kbd>X</kbd> để <b>Thoát</b>.</li>
<li><b><code>vim ten_file</code> (có sẵn trên mọi máy chủ):</b> Mới mở đang ở <i>chế độ Lệnh</i> (không gõ được chữ). Hãy thuộc đúng 4 phím sống còn: bấm <kbd>i</kbd> để vào chế độ nhập → gõ nội dung → bấm <kbd>Esc</kbd> quay về chế độ Lệnh → gõ <code>:wq</code> + Enter để <b>lưu &amp; thoát</b> (hoặc <code>:q!</code> + Enter để <b>thoát bỏ thay đổi</b>).</li>
</ul>
</div>
</details>

<div class="tip"><b>Cách đọc nhanh 3 thông báo lỗi kinh điển:</b>
<br>• <code>command not found</code>: Gõ sai tên lệnh, thiếu khoảng trắng (<code>ls-l</code>) hoặc chưa cài gói.
<br>• <code>No such file or directory</code>: Sai tên file, sai chữ HOA/thường hoặc đứng sai thư mục (gõ <code>pwd</code> kiểm tra ngay).
<br>• <code>Permission denied</code>: Không đủ quyền truy cập tệp hoặc thư mục cha thiếu quyền <code>x</code>.</div>`,
    lab: {
      intro: 'Thực hành cấu trúc lệnh – tùy chọn, phím Tab tự điền và tra cứu man/type:',
      steps: [
        { cmd: 'ls -l', label: 'Xem danh sách chi tiết (quyền hạn, dung lượng, ngày sửa).', check: function (sh, h) { return h.some(function (x) { return /\bls\s+-[a-z]*l/.test(x); }); } },
        { cmd: 'ls -la', label: 'Hiện thêm cả file ẩn bắt đầu bằng dấu chấm (.cauhinh).', check: function (sh, h) { return h.some(function (x) { return /\bls\s+-(la|al)\b/.test(x) || (/\bls\b/.test(x) && /-l/.test(x) && /-a/.test(x)); }); } },
        { cmd: 'cat ghichu.txt', label: 'Gõ "cat gh" rồi bấm Tab để tự điền thành ghichu.txt.', check: function (sh, h) { return h.some(function (x) { return /\bcat\s+ghichu\.txt/.test(x); }); } },
        { cmd: 'man cp', label: 'Tra cứu sổ tay của một lệnh (hoặc thử ls --help, type cd).', check: function (sh, h) { return h.some(function (x) { return /\b(man\s+\S+|\S+\s+--help|type\s+\S+)/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd2_easy', diff: 'easy', title: 'Bài 2.1: Xem chi tiết cả file ẩn trong thư mục nhà',
        desc: 'Dùng lệnh ls với 2 cờ kết hợp để vừa hiển thị chi tiết từng dòng vừa lộ các file ẩn bắt đầu bằng dấu chấm.',
        hints: [
          { title: 'Hướng 1 (Gộp 2 chữ cái cờ vào 1 dấu gạch ngang)', body: 'Kết hợp <code>-l</code> (chi tiết) và <code>-a</code> (tất cả kể cả file ẩn) thành <code>ls -la</code>.' },
          { title: 'Hướng 2 (Tách riêng hai cờ hoặc đảo thứ tự)', body: 'Có thể viết <code>ls -l -a</code> hoặc <code>ls -al</code> đều cho cùng kết quả.' }
        ],
        answer: 'ls -la',
        expectedOut: 'drwxr-xr-x 1 hocvien hocvien 4096 Nov  2 12:00 .\n-rw-r--r-- 1 hocvien hocvien    5 Nov  2 12:00 .cauhinh\n...',
        explain: [
          'Cờ <code>-a</code> (<i>all</i>) hiển thị thêm file ẩn như <code>.cauhinh</code> cùng hai mục đặc biệt <code>.</code> và <code>..</code>.',
          'Gộp cờ đơn chữ cái (<code>-l</code> + <code>-a</code> → <code>-la</code>) giúp gõ nhanh hơn mà ý nghĩa hoàn toàn giống nhau.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*(la|al)/.test(x) || (/\bls\b/.test(x) && /-l/.test(x) && /-a/.test(x)); }); }
      },
      {
        id: 'd2_exam', diff: 'exam', title: 'Bài 2.2: Phân biệt lệnh nội bộ vs lệnh ngoài & Tự tra cứu man',
        desc: 'Kiểm tra lệnh "cd" thuộc loại nào bằng type, kiểm tra đường dẫn lệnh ls bằng which, rồi mở sổ tay man grep.',
        hints: [
          { title: 'Hướng 1 (Dùng type, which và man)', body: 'Chạy <code>type cd</code> để xem builtin, sau đó chạy <code>man grep</code> đọc mô tả.' },
          { title: 'Hướng 2 (Dùng --help thay cho man)', body: 'Gõ <code>grep --help</code> trên mọi hệ thống Linux đều hiển thị tóm tắt tùy chọn.' }
        ],
        answer: 'type cd && which ls && man grep',
        expectedOut: 'cd is a shell builtin\n/usr/bin/ls\nGREP(1)\nMÔ TẢ ...',
        explain: [
          '<code>type cd</code> báo <code>shell builtin</code> nghĩa là <code>cd</code> tích hợp sẵn bên trong bash để đổi thư mục của chính phiên shell.',
          '<code>which ls</code> cho biết chương trình thực thi nằm tại <code>/usr/bin/ls</code>.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\btype\s+cd/.test(x); }) && h.some(function (x) { return /\b(man\s+grep|grep\s+--help)/.test(x); }); }
      },
      {
        id: 'd2_hard', diff: 'hard', title: 'Bài 2.3: Xử lý file bắt đầu bằng dấu gạch ngang với "--" & xem history',
        desc: 'Tạo một file tên "-nhap.tmp" bằng "echo test > ./-nhap.tmp", sau đó xóa an toàn bằng "rm -- -nhap.tmp" và kiểm tra lại history.',
        hints: [
          { title: 'Hướng 1 (Dùng ./ khi tạo và -- khi xóa)', body: 'Tạo bằng <code>echo test &gt; ./-nhap.tmp</code>, rồi dùng <code>rm -- -nhap.tmp</code> để <code>rm</code> không hiểu nhầm <code>-nhap.tmp</code> là cờ tùy chọn.' },
          { title: 'Hướng 2 (Xem nhật ký lệnh và ngày giờ)', body: 'Chạy thêm <code>history</code> và <code>date +%Y</code> để rà lại toàn bộ thao tác vừa thực hiện.' }
        ],
        answer: 'echo test > ./-nhap.tmp && rm -- -nhap.tmp && history',
        expectedOut: '   1  echo test > ./-nhap.tmp && rm -- -nhap.tmp && history',
        explain: [
          'Ký hiệu <code>--</code> là chuẩn POSIX báo kết thúc danh sách tùy chọn, cực kỳ quan trọng khi gặp tên file lạ có dấu <code>-</code> ở đầu (hay xuất hiện trong đề thực hành).',
          '<code>history</code> giúp kiểm tra lại chính xác chuỗi câu lệnh bạn đã gõ.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bhistory\b/.test(x); }) && !sh.exists('/home/hocvien/-nhap.tmp') && h.some(function (x) { return /-nhap\.tmp/.test(x); }); }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 2.1: Soạn thảo tệp bằng nano và vim cơ bản',
        goal: 'Làm chủ 2 trình soạn thảo văn bản tối thiểu để sửa cấu hình và viết script trên CentOS/Ubuntu.',
        cmds: 'mkdir -p ~/linux-lab/chuong2 && cd ~/linux-lab/chuong2\n# 1. Tạo và lưu file bằng nano (gõ 2 dòng → Ctrl+O → Enter → Ctrl+X):\nnano ghi_chu.txt\ncat ghi_chu.txt\n# 2. Mở bằng vim (bấm i → thêm 1 dòng → bấm Esc → gõ :wq → Enter):\nvim ghi_chu.txt\ncat -n ghi_chu.txt',
        verify: 'File ghi_chu.txt hiển thị đủ cả các dòng tạo bằng nano và dòng thêm bằng vim khi xem bằng cat -n.'
      },
      {
        title: 'Lab máy thật 2.2: Luyện tự tra cứu không phụ thuộc trí nhớ',
        goal: 'Sử dụng man, --help, type và which để phân biệt lệnh nội tại với lệnh ngoài.',
        cmds: 'type cd echo ls grep\nwhich ls grep\nls --help | head -n 15\nman -k "copy files" | head -n 10',
        verify: 'Phân biệt rõ cd là shell builtin, còn ls và grep nằm trong /usr/bin.'
      }
    ],
    quiz: [
      { q: 'Trong câu lệnh "ls -la /etc", thành phần nào là TÙY CHỌN (Option) và thành phần nào là ĐỐI SỐ (Argument)?', o: ['"ls" là tùy chọn, "-la" là đối số', '"-la" là tùy chọn (thay đổi chế độ hiển thị), còn "/etc" là đối số (thư mục cần liệt kê)', '"/etc" là tùy chọn, "-la" là tên lệnh', 'Cả "-la" và "/etc" đều là tên lệnh'], a: 1, why: 'Tùy chọn bắt đầu bằng dấu gạch ngang (-la) để đổi chế độ chạy của lệnh ls; /etc là đối số chỉ định mục tiêu.' },
      { q: 'Khi bạn gõ "ls -l" thay vì chỉ gõ "ls", tùy chọn "-l" thay đổi kết quả như thế nào?', o: ['Xóa toàn bộ file trong thư mục', 'Chỉ hiện các file ẩn', 'Hiển thị danh sách chi tiết từng dòng (quyền rwx, chủ sở hữu, dung lượng, ngày giờ)', 'Sắp xếp file ngẫu nhiên'], a: 2, why: '-l (long format) hiển thị bảng chi tiết đầy đủ thông tin từng tập tin/thư mục.' },
      { q: 'Trong thư mục hiện tại có file "ghichu.txt". Khi mới gõ "cat ghi" rồi nhấn Tab, điều gì xảy ra?', o: ['Terminal xóa hết dòng đang gõ', 'Shell tự động điền nốt thành "cat ghichu.txt"', 'Máy báo lỗi command not found', 'File ghichu.txt bị đổi tên thành ghi'], a: 1, why: 'Phím Tab tự động hoàn thành tên lệnh hoặc tên file/thư mục khi khớp duy nhất.' },
      { q: 'Có 2 thư mục cùng bắt đầu bằng "Do" là "Documents" và "Downloads". Gõ "cd Do" rồi nhấn Tab, Terminal làm gì?', o: ['Tự chọn ngẫu nhiên 1 thư mục', 'Báo lỗi Permission denied', 'Hiển thị cả 2 gợi ý "Documents/  Downloads/" để bạn gõ thêm ký tự phân biệt', 'Tạo thư mục mới tên là Do'], a: 2, why: 'Khi nhiều mục trùng tiền tố, bấm Tab liệt kê các ứng viên để bạn gõ tiếp chữ phân biệt (cd Doc + Tab).' },
      { q: 'Vừa gõ câu lệnh dài nhưng thiếu 1 ký tự cuối nên lỗi. Phím nhanh nhất để gọi lại nguyên dòng vừa gõ ra sửa là gì?', o: ['Phím mũi tên lên (↑)', 'Phím Tab', 'Ctrl + C', 'Phím Esc'], a: 0, why: 'Phím mũi tên lên (↑) / xuống (↓) duyệt lại lịch sử các câu lệnh đã gõ.' },
      { q: 'Dấu "$" ở cuối dấu nhắc "hocvien@linux-lab:~$" báo hiệu điều gì?', o: ['Đang đăng nhập tài khoản siêu quản trị root', 'Đang làm việc bằng tài khoản người dùng thường (không phải root)', 'Máy chủ bị mất mạng', 'Thư mục hiện tại bị khóa'], a: 1, why: 'Dấu "$" biểu thị người dùng thường; dấu "#" biểu thị tài khoản siêu quản trị root.' },
      { q: 'Khi muốn xóa một file có tên bắt đầu bằng dấu gạch ngang như "-temp.dat" mà không bị lệnh rm hiểu nhầm là cờ tùy chọn, cách nào đúng?', o: ['rm -temp.dat', 'rm -- -temp.dat (hoặc rm ./-temp.dat)', 'rm -f -temp.dat', 'Không thể xóa file này trên Linux'], a: 1, why: 'Ký hiệu "--" báo lệnh ngừng phân tích tùy chọn, xử lý mọi đối số phía sau như tên tệp bình thường.' },
      { q: 'Trong trình soạn thảo vim, trình tự phím đúng để lưu nội dung đã sửa và thoát ra Terminal là gì?', o: ['Bấm Ctrl+S rồi Alt+F4', 'Bấm Esc (về chế độ Lệnh) → gõ :wq → bấm Enter', 'Gõ exit rồi bấm Enter', 'Bấm Ctrl+C 2 lần'], a: 1, why: 'Trong vim: Esc thoát chế độ nhập chữ, :w là ghi (write), :q là thoát (quit), kết hợp :wq để lưu và thoát.' }
    ]
  },

  {
    id: 'thu-muc', title: 'Cây thư mục, Đường dẫn & Điều hướng', minutes: 20, level: 'Cơ bản', src: 'Bài 2.1–2.3 / Chương 2',
    summary: 'Định vị bằng pwd, ls (-la, -lh, -ld, -i), cd (-, ~, ..), phân biệt đường dẫn tuyệt đối/tương đối, wildcard và trích dẫn tên có khoảng trắng.',
    analogy: 'Làm việc trong màn hình dòng lệnh giống như đi trong tòa nhà tối với chiếc đèn pin: <b><code>pwd</code></b> soi bạn đang đứng ở tầng nào phòng nào, <b><code>ls</code></b> chiếu xung quanh xem có những cửa nào, còn <b><code>cd</code></b> là bước chân qua cửa.',
    practice: 'dieu-huong',
    body: `
<h3>1. Ba lệnh định vị nền tảng: <code>pwd</code>, <code>ls</code>, <code>cd</code></h3>
<pre><code># 1. pwd (print working directory): đang đứng ở đâu?
hocvien@linux-lab:~$ pwd
/home/hocvien

# 2. ls (list): xung quanh có những gì?
hocvien@linux-lab:~$ ls
Documents  Downloads  code  ghichu.txt

# 3. cd (change directory): di chuyển vào thư mục khác
hocvien@linux-lab:~$ cd Documents
hocvien@linux-lab:~/Documents$ pwd
/home/hocvien/Documents</code></pre>

<h3>2. Bảng tùy chọn thiết yếu của lệnh <code>ls</code></h3>
<table>
<tr><th>Câu lệnh</th><th>Ý nghĩa tùy chọn</th><th>Mục đích sử dụng thực tế</th></tr>
<tr><td><code>ls -l</code></td><td><code>-l</code> (long)</td><td>Xem quyền hạn, số liên kết (link count), chủ sở hữu, nhóm, kích thước byte, ngày sửa.</td></tr>
<tr><td><code>ls -lh</code></td><td><code>-l</code> + <code>-h</code> (human)</td><td>Đổi kích thước byte sang đơn vị dễ đọc (<code>4K</code>, <code>12M</code>, <code>2G</code>).</td></tr>
<tr><td><code>ls -la</code></td><td><code>-l</code> + <code>-a</code> (all)</td><td>Xem chi tiết kể cả tập tin ẩn (tên bắt đầu bằng dấu <code>.</code> như <code>.bashrc</code>, <code>.ssh</code>).</td></tr>
<tr><td><code>ls -ld Documents</code></td><td><code>-d</code> (directory itself)</td><td>Xem quyền của <b>chính vỏ thư mục</b> <code>Documents</code> thay vì liệt kê các tệp nằm bên trong.</td></tr>
<tr><td><code>ls -li</code></td><td><code>-i</code> (inode)</td><td>Hiển thị <b>số Inode</b> ở cột đầu tiên — công cụ trực quan nhất để phân biệt Hard Link và Soft Link.</td></tr>
</table>

<h3>3. Đường dẫn Tuyệt đối (Absolute) vs Tương đối (Relative)</h3>
<table>
<tr><th>Loại đường dẫn</th><th>Cách nhận biết</th><th>Ví dụ</th><th>Khi nào nên dùng?</th></tr>
<tr><td><b>Tuyệt đối</b></td><td>Luôn bắt đầu bằng dấu <code>/</code> (tính từ gốc cây thư mục)</td><td><code>/etc/nginx/nginx.conf</code><br><code>/home/hocvien/Documents</code></td><td>Chính xác từ mọi vị trí đang đứng — bắt buộc dùng trong Bash script và cron.</td></tr>
<tr><td><b>Tương đối</b></td><td><b>Không</b> bắt đầu bằng <code>/</code> (tính từ vị trí hiện tại)</td><td>Đang ở <code>/home/hocvien</code>:<br><code>Documents/baocao.txt</code><br><code>../hocvien/ghichu.txt</code></td><td>Gõ nhanh các mục nằm ngay cạnh hoặc bên dưới thư mục đang làm việc.</td></tr>
</table>

<h4>4 ký hiệu đường dẫn đặc biệt cần thuộc lòng</h4>
<ul>
<li><code>.</code> (một dấu chấm): <b>thư mục hiện tại</b> (vd: <code>./hello.sh</code> chạy script nằm ngay tại đây).</li>
<li><code>..</code> (hai dấu chấm): <b>thư mục cha</b> ngay phía trên một cấp (<code>cd ../..</code> lùi lên 2 cấp).</li>
<li><code>~</code> (dấu ngã): <b>thư mục nhà (Home)</b> của người dùng hiện tại (<code>cd</code> không đối số tương đương <code>cd ~</code>).</li>
<li><code>-</code> (khi đi cùng <code>cd</code>): <b>thư mục vừa đứng trước đó</b> (nhảy qua lại giữa 2 thư mục như nút Back).</li>
</ul>

<pre><code>hocvien@linux-lab:~$ cd /var/log          # Đi thẳng tới /var/log
hocvien@linux-lab:/var/log$ cd ..         # Lùi 1 cấp về /var
hocvien@linux-lab:/var$ cd -              # Nhảy ngược lại /var/log
hocvien@linux-lab:/var/log$ cd ~          # Về ngay nhà /home/hocvien</code></pre>

<h3>4. Quy tắc đặt tên tệp, Ký tự đại diện (Wildcard) &amp; Mở rộng ngoặc nhọn <code>{}</code></h3>
<details class="sec-fold" open>
<summary>Tránh bẫy khoảng trắng trong tên tệp, dùng Wildcard (<code>*</code>, <code>?</code>) và Brace Expansion (<code>{a,b}</code>)</summary>
<div class="sec-content">
<ul>
<li><b>Tên có khoảng trắng:</b> Tốt nhất dùng gạch dưới <code>bao_cao.txt</code> hoặc gạch ngang <code>bao-cao.txt</code>. Khi bắt buộc làm việc với tên có dấu cách, <b>luôn bọc trong dấu nháy kép</b>: <code>mkdir "bao cao"</code>, <code>cat "bao cao/ke hoach.txt"</code>. Nếu quên nháy kép, shell tách thành 2 đối số riêng!</li>
<li><b>Wildcard (Glob):</b> Dấu <code>*</code> khớp chuỗi bất kỳ (<code>ls *.txt</code>); dấu <code>?</code> khớp đúng 1 ký tự (<code>ls sv?.txt</code> khớp <code>sv1.txt</code> nhưng không khớp <code>sv10.txt</code>).</li>
<li><b>Brace Expansion (<code>{...}</code>):</b> Tạo hàng loạt thư mục hoặc tệp cực nhanh chỉ bằng 1 câu lệnh: <code>mkdir -p portal/{data,conf,scripts,share}</code> sẽ tự bung thành 4 thư mục con cùng lúc!</li>
</ul>
</div>
</details>

<div class="tip"><b>Thói quen định vị:</b> 90% lỗi <code>No such file or directory</code> của người mới đến từ việc đứng ở thư mục A nhưng gõ đường dẫn tương đối của thư mục B. Luôn tự hỏi: <i>"Mình đang đứng ở đâu (<code>pwd</code>)?"</i> trước khi thao tác.</div>`,
    lab: {
      intro: 'Luyện tập 3 lệnh định vị pwd, ls, cd và thao tác với đường dẫn tương đối:',
      steps: [
        { cmd: 'pwd', label: 'Kiểm tra vị trí đang đứng (/home/hocvien).', check: function (sh, h) { return h.some(function (x) { return /\bpwd\b/.test(x); }); } },
        { cmd: 'ls -la', label: 'Xem mọi thư mục và file ẩn (.cauhinh) xung quanh.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*a/.test(x); }); } },
        { cmd: 'cd Documents', label: 'Bước vào thư mục Documents (dấu nhắc đổi thành ~/Documents$).', check: function (sh, h) { return h.some(function (x) { return /\bcd\s+Documents/.test(x); }); } },
        { cmd: 'cat baocao.txt', label: 'Đọc nội dung file baocao.txt bên trong Documents.', check: function (sh, h) { return h.some(function (x) { return /\bcat\s+.*baocao\.txt/.test(x); }); } },
        { cmd: 'cd ..', label: 'Lùi lên 1 cấp để quay về /home/hocvien.', check: function (sh) { return sh.cwd === '/home/hocvien'; } }
      ]
    },
    drills: [
      {
        id: 'd3_easy', diff: 'easy', title: 'Bài 3.1: Đọc file ở xa bằng đường dẫn tuyệt đối không cần cd',
        desc: 'Giữ nguyên vị trí đang đứng ở ~, đọc nội dung tệp /etc/nginx/nginx.conf rồi kiểm tra lại pwd.',
        hints: [
          { title: 'Hướng 1 (Dùng đường dẫn bắt đầu từ /)', body: 'Truyền thẳng đường dẫn đầy đủ <code>/etc/nginx/nginx.conf</code> vào lệnh <code>cat</code>.' },
          { title: 'Hướng 2 (Đi tới rồi quay về bằng cd -)', body: 'Hoặc <code>cd /etc/nginx</code>, đọc file rồi gõ <code>cd -</code> để quay lại ngay thư mục cũ.' }
        ],
        answer: 'cat /etc/nginx/nginx.conf && pwd',
        expectedOut: 'worker_processes auto;\nhttp { server { listen 80; } }\n/home/hocvien',
        explain: [
          'Đường dẫn tuyệt đối (<code>/etc/...</code>) luôn hoạt động chính xác mà không làm đổi thư mục đang đứng.',
          'Kết hợp <code>&amp;&amp; pwd</code> xác nhận vị trí hiện hành vẫn là <code>/home/hocvien</code>.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /nginx\.conf/.test(x); }) && sh.cwd === '/home/hocvien'; }
      },
      {
        id: 'd3_exam', diff: 'exam', title: 'Bài 3.2: Xem quyền vỏ thư mục Documents với -ld',
        desc: 'Kiểm tra thông tin quyền và kích thước của chính thư mục Documents (không liệt kê các file con bên trong) bằng cờ -ld.',
        hints: [
          { title: 'Hướng 1 (Thêm cờ -d vào ls -l)', body: 'Chạy <code>ls -ld Documents</code> để xem thông tin bản thân thư mục.' },
          { title: 'Hướng 2 (Đối chiếu bằng ls -la | grep)', body: 'Hoặc đứng tại <code>~</code> chạy <code>ls -la | grep Documents</code>.' }
        ],
        answer: 'ls -ld Documents',
        expectedOut: 'drwxr-xr-x 1 hocvien hocvien  4096 Nov  2 12:00 Documents',
        explain: [
          'Cờ <code>-d</code> yêu cầu <code>ls</code> mô tả chính đối tượng thư mục thay vì mở xem nội dung bên trong.',
          'Đây là cách kiểm tra nhanh quyền <code>x</code> của thư mục khi gặp lỗi không <code>cd</code> vào được.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-[a-z]*d/.test(x) && /Documents/.test(x); }); }
      },
      {
        id: 'd3_hard', diff: 'hard', title: 'Bài 3.3: Di chuyển linh hoạt với /var/log, cd - và tạo cây brace {}',
        desc: 'Đi sang /var/log xem với ls -lh, quay lại ngay bằng cd -, rồi tạo nhanh cây thư mục portal/{data,conf,scripts} và vào ~/code.',
        hints: [
          { title: 'Hướng 1 (Dùng cd - như nút Back và brace {})', body: 'Chạy <code>cd /var/log &amp;&amp; ls -lh &amp;&amp; cd -</code>, sau đó <code>mkdir -p portal/{data,conf,scripts}</code> rồi <code>cd ~/code</code>.' },
          { title: 'Hướng 2 (Dùng ký hiệu ~ từ mọi nơi)', body: 'Dù đang ở thư mục nào, <code>cd ~/code</code> luôn nhảy thẳng vào <code>/home/hocvien/code</code>.' }
        ],
        answer: 'cd /var/log && ls -lh && cd - && mkdir -p portal/{data,conf,scripts} && cd ~/code',
        expectedOut: '...\n/home/hocvien\nhocvien@linux-lab:~/code$',
        explain: [
          '<code>cd -</code> chuyển nhanh giữa 2 thư mục làm việc gần nhất.',
          'Brace expansion <code>portal/{data,conf,scripts}</code> giúp dựng cấu trúc dự án gọn gàng chỉ trong một câu lệnh.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /cd\s+\/var\/log/.test(x); }) && h.some(function (x) { return /\bcd\s+-/.test(x); }) && sh.cwd === '/home/hocvien/code'; }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 3.1: Dựng cây thư mục dự án chuẩn đề thực hành (Brace + Tên có khoảng trắng)',
        goal: 'Thực hành mkdir -p kèm mở rộng ngoặc nhọn {}, thư mục có dấu cách và kiểm tra bằng find / tree.',
        cmds: 'mkdir -p ~/linux-lab/chuong2/portal/{data/{incoming,processed,archive},conf,scripts,share}\ncd ~/linux-lab/chuong2/portal\nmkdir "bao cao"\necho "Ke hoach tuan 1" > "bao cao/ke hoach.txt"\nfind . -maxdepth 3 | sort\nls -ld "bao cao"',
        verify: 'Thấy đầy đủ các thư mục con dưới portal/ (kể cả data/incoming, data/processed, data/archive) và thư mục "bao cao" chứa đúng 1 tệp "ke hoach.txt".'
      },
      {
        title: 'Lab máy thật 3.2: Luyện wildcard (* vs ?) và đường dẫn tương đối từ /tmp',
        goal: 'Hiểu chính xác phạm vi khớp của * và ? để không xóa nhầm tệp.',
        cmds: 'mkdir -p ~/linux-lab/chuong2/glob && cd ~/linux-lab/chuong2/glob\ntouch sv1.txt sv2.txt sv10.txt gv1.log readme.md\nls *.txt\nls sv?.txt\nls sv*.txt',
        verify: 'ls sv?.txt chỉ khớp sv1.txt và sv2.txt (không khớp sv10.txt vì ? chỉ đại diện đúng 1 ký tự), còn ls sv*.txt khớp cả 3 file.'
      }
    ],
    quiz: [
      { q: 'Câu lệnh nào in ra đường dẫn đầy đủ của thư mục bạn đang đứng hiện tại?', o: ['ls -l', 'cd', 'pwd', 'whoami'], a: 2, why: 'pwd (print working directory) in ra đường dẫn tuyệt đối của thư mục làm việc hiện tại.' },
      { q: 'Đang đứng ở "/home/hocvien/Documents", lệnh nào đưa bạn lùi lên 1 cấp về "/home/hocvien"?', o: ['cd .', 'cd ..', 'cd /', 'cd Documents'], a: 1, why: 'Ký hiệu ".." luôn đại diện cho thư mục cha cấp ngay phía trên.' },
      { q: 'Đường dẫn nào sau đây là ĐƯỜNG DẪN TUYỆT ĐỐI (Absolute path)?', o: ['Documents/baocao.txt', '../hocvien/ghichu.txt', '/etc/nginx/nginx.conf', './script.sh'], a: 2, why: 'Đường dẫn tuyệt đối luôn bắt đầu từ gốc "/" của cây thư mục.' },
      { q: 'Trên Linux, một tập tin hoặc thư mục được ẩn đi khi chạy ls thông thường nếu tên của nó:', o: ['Có đuôi .hidden', 'Bắt đầu bằng dấu chấm "." (vd .bashrc, .cauhinh)', 'Viết toàn bộ bằng chữ IN HOA', 'Nằm trong /tmp'], a: 1, why: 'Mọi mục có tên bắt đầu bằng "." đều ẩn mặc định; cần dùng "ls -a" để hiển thị.' },
      { q: 'Đang ở "/home/hocvien" rồi chạy "cd /var/log". Lệnh ngắn nhất quay ngay về thư mục vừa đứng trước đó là gì?', o: ['cd .', 'cd -', 'cd /', 'pwd -'], a: 1, why: '"cd -" chuyển ngược về thư mục làm việc ngay trước đó.' },
      { q: 'Sự khác nhau giữa "ls -l Documents" và "ls -ld Documents" là gì?', o: ['Không khác nhau', '"ls -l Documents" liệt kê bên trong Documents, còn "ls -ld Documents" chỉ hiện thông tin quyền của chính vỏ thư mục Documents', '"ls -ld" dùng để xóa thư mục', '"ls -l" chỉ hiện file ẩn'], a: 1, why: 'Cờ -d bảo ls hiển thị bản thân thư mục thay vì liệt kê các tệp con bên trong.' },
      { q: 'Khi chỉ gõ đúng chữ "cd" không đối số rồi bấm Enter, chuyện gì xảy ra?', o: ['Báo lỗi thiếu đối số', 'Đưa thẳng về thư mục cá nhân (Home directory, ~)', 'Đẩy ra thư mục gốc /', 'Không thay đổi gì'], a: 1, why: '"cd" không đối số hoàn toàn tương đương "cd ~".' },
      { q: 'Lệnh "mkdir -p du_an/{src,docs,logs}" tạo ra cấu trúc nào?', o: ['Một thư mục duy nhất tên là "{src,docs,logs}"', 'Ba thư mục con du_an/src, du_an/docs và du_an/logs trong một lần chạy', 'Báo lỗi cú pháp', 'Chỉ tạo thư mục du_an rỗng'], a: 1, why: 'Bash mở rộng dấu ngoặc nhọn (brace expansion) thành 3 đối số riêng cho mkdir -p.' }
    ]
  },

  {
    id: 'tap-tin', title: 'Quản lý tập tin, Liên kết, Lọc & Luồng chuẩn', minutes: 25, level: 'Cơ bản', src: 'Bài 2.4 / Chương 2',
    summary: 'mkdir/touch/cp/mv/rm an toàn, 7 kiểu file, Inode – Hard Link vs Soft Link, 3 luồng chuẩn stdin/stdout/stderr, redirect, pipe, grep, find, tar.',
    analogy: 'Đường ống <b>Pipe (<code>|</code>)</b> giống dây chuyền nhà máy: lệnh trước làm xong phần việc của mình rồi đặt kết quả lên băng chuyền đẩy thẳng sang lệnh sau lọc tiếp, không cần lưu file nháp trung gian.',
    practice: 'tao-file',
    body: `
<h3>1. Tạo, xem nội dung, sao chép, đổi tên và xóa an toàn</h3>
<pre><code># Tạo thư mục &amp; tập tin:
mkdir -p du-an/2026/baocao         # -p tạo cả chuỗi cha-con lồng nhau, không báo lỗi nếu đã có
touch nhatky.txt                   # Tạo tệp rỗng hoặc cập nhật mốc thời gian sửa
echo "Dong 1" > nhatky.txt         # >  GHI ĐÈ toàn bộ tệp (xóa nội dung cũ!)
echo "Dong 2" >> nhatky.txt        # >> GHI NỐI thêm vào cuối tệp (giữ nguyên nội dung cũ)

# Xem &amp; thống kê nội dung:
cat nhatky.txt                     # In toàn bộ tệp ngắn (-n để đánh số dòng)
head -n 5 /var/log/messages        # Xem 5 dòng đầu
tail -n 10 /var/log/messages       # Xem 10 dòng cuối (máy thật dùng tail -f theo dõi log trực tiếp)
wc -l nhatky.txt                   # Đếm số dòng (-w đếm từ, -c đếm byte)

# Sao chép, di chuyển/đổi tên &amp; xóa:
cp nhatky.txt backup.txt           # Sao chép tệp lẻ
cp -r du-an du-an-backup           # Sao chép THƯ MỤC: bắt buộc có -r (recursive)
mv backup.txt nhatky-cu.txt        # Đổi tên khi đích chưa phải thư mục có sẵn
mv nhatky-cu.txt Documents/        # Di chuyển khi đích là thư mục đang tồn tại
rmdir thumuc-rong                  # Chỉ xóa thư mục rỗng (an toàn)
rm -r du-an-backup                 # Xóa đệ quy cả thư mục và nội dung bên trong (KHÔNG CÓ THÙNG RÁC!)</code></pre>
<div class="warn"><b>Cảnh báo an toàn:</b> (1) Nhầm <code>&gt;&gt;</code> thành <code>&gt;</code> sẽ xóa trắng tệp log/cấu hình cũ. (2) Lệnh <code>rm</code> xóa vĩnh viễn không có Thùng rác — luôn chạy <code>ls thu_muc</code> kiểm tra trước khi chạy <code>rm -r thu_muc</code>.</div>

<h3>2. Bảy kiểu tập tin &amp; So sánh Hard Link vs Soft Link (Rất hay thi thực hành!)</h3>
<p>Ký tự đầu tiên trong <code>ls -l</code> cho biết bản chất của đối tượng: <code>-</code> (tệp thường), <code>d</code> (thư mục), <code>l</code> (liên kết mềm), <code>c</code> (thiết bị ký tự như <code>/dev/null</code>), <code>b</code> (thiết bị khối như <code>/dev/sda</code>), <code>p</code> (FIFO/pipe), <code>s</code> (socket). Dùng lệnh <code>file ten_file</code> để kiểm tra kiểu dữ liệu thật mà không phụ thuộc đuôi tên tệp.</p>
<table>
<tr><th>Tiêu chí</th><th>Hard Link (<code>ln goc.txt hard.txt</code>)</th><th>Soft / Symbolic Link (<code>ln -s /duong/dan/goc.txt soft.txt</code>)</th></tr>
<tr><td><b>Số Inode (<code>ls -li</code>)</b></td><td><b>Trùng hệt Inode</b> với tệp gốc; link count tăng lên <code>2</code></td><td>Có <b>Inode riêng</b>, kiểu <code>l</code>, chỉ lưu đường dẫn trỏ tới đích</td></tr>
<tr><td><b>Sửa nội dung qua link</b></td><td>Cả hai cùng thấy nội dung mới (vì trỏ chung 1 dữ liệu)</td><td>Cả hai cùng thấy nội dung mới (đọc/ghi xuyên sang tệp đích)</td></tr>
<tr><td><b>Đổi tên / xóa tệp gốc</b></td><td><b>Vẫn đọc bình thường!</b> Dữ liệu chỉ mất khi link count về <code>0</code></td><td><b>Bị đứt (broken link)</b> vì đường dẫn đích không còn tồn tại</td></tr>
<tr><td><b>Áp dụng cho thư mục / khác ổ?</b></td><td>Không (chỉ áp dụng cho tệp thường trong cùng phân vùng)</td><td><b>Được cả hai</b> (trỏ được tới thư mục và xuyên phân vùng)</td></tr>
</table>

<h3>3. Bộ công cụ tìm kiếm &amp; lọc dữ liệu: <code>find</code>, <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>cut</code>, <code>diff</code></h3>
<pre><code># Tìm tệp đệ quy theo tên / loại:
find . -type f -name "*.txt"               # Tìm mọi tệp thường (-type f) đuôi .txt
find /etc -name "*.conf" 2>/dev/null       # Tìm trong /etc và ẩn thông báo lỗi Permission denied

# Lọc dòng văn bản với grep:
grep -in "error" /var/log/messages         # -i bỏ hoa/thường, -n hiện số dòng, -c đếm, -v đảo ngược

# Sắp xếp, lọc trùng, cắt cột, so sánh:
sort ds.txt | uniq -c                      # Phải sort trước vì uniq chỉ gộp dòng trùng đứng liền nhau!
cut -d: -f1 /etc/passwd                    # Cắt cột 1 theo dấu phân cách ":" (lấy danh sách tên user)
diff cu.txt moi.txt                        # Chỉ ra chính xác từng dòng khác biệt giữa 2 tệp</code></pre>

<h3>4. Đường ống (Pipe <code>|</code>) và 3 luồng chuẩn (<code>stdin</code>, <code>stdout</code>, <code>stderr</code>)</h3>
<p>Mọi câu lệnh Linux khi chạy đều mở sẵn 3 kênh dữ liệu: <b><code>0</code> (stdin – đầu vào)</b>, <b><code>1</code> (stdout – kết quả bình thường)</b> và <b><code>2</code> (stderr – thông báo lỗi)</b>. Hai kênh 1 và 2 chạy hoàn toàn độc lập:</p>
<pre><code># Tách riêng kết quả đúng (1) và thông báo lỗi (2) ra hai tệp khác nhau:
ls ghichu.txt /khong_ton_tai > out.txt 2> err.txt

# Gộp cả stdout và stderr vào chung một tệp log (CHÚ Ý THỨ TỰ: > trước, 2>&1 sau!):
ls ghichu.txt /khong_ton_tai > full.log 2>&1

# Ẩn toàn bộ thông báo lỗi vào "hố đen" /dev/null:
find /etc -name "*.conf" 2>/dev/null

# Ghép ống dẫn Pipe (|): lấy stdout lệnh trái đưa sang stdin lệnh phải:
grep -i "failed" /var/log/messages | wc -l</code></pre>
` + SVG_PIPE_STREAMS + `

<details class="sec-fold">
<summary>Đóng gói &amp; nén sao lưu bằng <code>tar</code> (<code>-czf</code>, <code>-tzf</code>, <code>-xzf</code>, <code>-C</code>)</summary>
<div class="sec-content">
<pre><code>tar -czf backup.tar.gz Documents              # -c tạo gói, -z nén gzip, -f tên tệp nén đứng ngay sau
tar -tzf backup.tar.gz                        # -t liệt kê danh sách tệp bên trong mà không giải nén
tar -xzf backup.tar.gz -C /tmp                # -x giải nén vào thư mục chỉ định bởi -C</code></pre>
</div>
</details>`,
    lab: {
      intro: 'Tạo thư mục thực hành, ghi nối dữ liệu vào file log và dùng pipe lọc dòng lỗi:',
      steps: [
        { cmd: 'mkdir linux-lab && cd linux-lab', label: 'Tạo thư mục linux-lab và bước vào trong.', check: function (sh) { return sh.cwd === '/home/hocvien/linux-lab'; } },
        { cmd: 'echo "ERROR: mat ket noi" > test.log', label: 'Tạo file test.log với dòng lỗi đầu tiên (dùng >).', check: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/test.log'); return x != null && /ERROR/.test(x); } },
        { cmd: 'echo "INFO: binh thuong" >> test.log', label: 'Ghi nối thêm dòng INFO bằng >> (giữ nguyên dòng ERROR cũ).', check: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/test.log'); return x != null && /ERROR/.test(x) && /INFO/.test(x); } },
        { cmd: 'grep ERROR test.log | wc -l', label: 'Lọc các dòng ERROR rồi đếm số dòng bằng pipe | wc -l.', check: function (sh, h) { return h.some(function (x) { return /grep\s+.*ERROR.*\|.*wc/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd4_easy', diff: 'easy', title: 'Bài 4.1: Tạo thư mục lồng nhau & nối thêm nội dung không ghi đè',
        desc: 'Tạo cấu trúc thư mục a/b/c trong một lệnh, sau đó ghi 2 dòng "dong 1" và "dong 2" vào a/b/c/note.txt mà không mất dòng đầu.',
        hints: [
          { title: 'Hướng 1 (Dùng cờ -p và cặp > / >>)', body: 'Dùng <code>mkdir -p</code> để tạo liền nhiều tầng; dòng 1 dùng <code>&gt;</code>, dòng 2 dùng <code>&gt;&gt;</code>.' },
          { title: 'Hướng 2 (Tạo xong rồi cd vào viết)', body: 'Sau khi <code>mkdir -p a/b/c</code>, có thể <code>cd a/b/c</code> rồi ghi thẳng <code>note.txt</code>.' }
        ],
        answer: 'mkdir -p a/b/c && echo "dong 1" > a/b/c/note.txt && echo "dong 2" >> a/b/c/note.txt',
        expectedOut: '(Tệp /home/hocvien/a/b/c/note.txt chứa đủ 2 dòng: dong 1 và dong 2)',
        explain: [
          'Cờ <code>-p</code> tự tạo các thư mục cha chưa có và không báo lỗi nếu đã tồn tại.',
          '<code>&gt;&gt;</code> nối tiếp vào cuối tệp thay vì xóa trắng nội dung cũ như <code>&gt;</code>.'
        ],
        check: function (sh) { var x = sh.readFile('/home/hocvien/a/b/c/note.txt'); return x != null && /dong 1/.test(x) && /dong 2/.test(x); }
      },
      {
        id: 'd4_exam', diff: 'exam', title: 'Bài 4.2: Thí nghiệm Soft Link (ln -s), Hard Link (ln) & kiểm tra Inode (ls -li)',
        desc: 'Tạo soft link "hosts-link" trỏ tới /etc/hosts, kiểm tra bằng file & cat; đồng thời thử tạo hard link cho ghichu.txt rồi xem số Inode bằng ls -li.',
        hints: [
          { title: 'Hướng 1 (Dùng ln -s <đích> <tên_link> và file)', body: 'Chú ý thứ tự: đối số 1 là file gốc (<code>/etc/hosts</code>), đối số 2 là tên link mới (<code>hosts-link</code>). Kiểm tra bằng <code>file hosts-link</code>.' },
          { title: 'Hướng 2 (So sánh Inode của Hard Link)', body: 'Chạy <code>ln ghichu.txt ghichu_hard.txt &amp;&amp; ls -li ghichu.txt ghichu_hard.txt</code> sẽ thấy cột số Inode đầu tiên giống hệt nhau.' }
        ],
        answer: 'ln -s /etc/hosts hosts-link && file hosts-link && cat hosts-link && ln ghichu.txt ghichu_hard.txt && ls -li ghichu.txt ghichu_hard.txt',
        expectedOut: 'hosts-link: symbolic link to /etc/hosts\n127.0.0.1   localhost\n100003 -rw-r--r-- 2 hocvien hocvien ... ghichu.txt\n100003 -rw-r--r-- 2 hocvien hocvien ... ghichu_hard.txt',
        explain: [
          '<code>ln -s</code> tạo liên kết mềm (kiểu <code>l</code>), còn <code>ln</code> không cờ tạo Hard Link chia sẻ chung đúng 1 số Inode với tệp gốc.',
          'Lệnh <code>file</code> nhận diện bản chất đối tượng thay vì nhìn tên đuôi.'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/hosts-link'); return !!n && !!n.symlink && h.some(function (x) { return /\bfile\s+hosts-link/.test(x); }); }
      },
      {
        id: 'd4_hard', diff: 'hard', title: 'Bài 4.3: Lọc lỗi log, tách luồng stdout/stderr & nén sao lưu tar',
        desc: 'Đếm số dòng có chữ "failed" (không phân biệt hoa/thường) trong /var/log/messages, đồng thời đóng gói nén Documents thành backup.tar.gz.',
        hints: [
          { title: 'Hướng 1 (Dùng grep -i | wc -l và tar -czf)', body: 'Lọc bằng <code>grep -i failed /var/log/messages | wc -l</code> rồi gói bằng <code>tar -czf backup.tar.gz Documents</code>.' },
          { title: 'Hướng 2 (Kiểm chứng nội dung gói nén)', body: 'Sau khi tạo <code>backup.tar.gz</code>, chạy <code>tar -tzf backup.tar.gz</code> để xem danh sách tệp bên trong.' }
        ],
        answer: 'grep -i failed /var/log/messages | wc -l && tar -czf backup.tar.gz Documents',
        expectedOut: '2\n(Đã tạo gói nén backup.tar.gz chứa thư mục Documents)',
        explain: [
          '<code>grep -i</code> khớp cả chữ thường lẫn chữ hoa (<code>failed</code> và <code>Failed</code>).',
          '<code>tar -czf</code> tạo gói nén gzip; thứ tự chữ <code>f</code> luôn đặt cuối trước tên tệp đầu ra.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/backup.tar.gz') && h.some(function (x) { return /grep.*messages/.test(x); }); }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 4.1: Chứng minh Hard Link vs Soft Link qua Inode (Sát đề thực hành IUH)',
        goal: 'Tự tay quan sát sự khác biệt giữa Hard Link và Soft Link trước và sau khi đổi tên tệp gốc.',
        cmds: 'mkdir -p ~/linux-lab/chuong2/linklab && cd ~/linux-lab/chuong2/linklab\necho "Noi dung goc" > goc.txt\nln goc.txt hard.txt\nln -s "$(pwd)/goc.txt" soft.txt\nls -li goc.txt hard.txt soft.txt\necho "Sua qua hard link" >> hard.txt\ncat goc.txt\nmv goc.txt goc_doi_ten.txt\ncat hard.txt\ncat soft.txt\nls -li goc_doi_ten.txt hard.txt soft.txt',
        verify: 'Trước mv: goc.txt và hard.txt trùng số Inode (link count = 2), soft.txt khác Inode. Sau mv: hard.txt vẫn đọc đủ 2 dòng bình thường, còn cat soft.txt báo No such file or directory (đứt link).'
      },
      {
        title: 'Lab máy thật 4.2: Tách stdout/stderr (>, 2>) và gộp chung (2>&1)',
        goal: 'Phân biệt chính xác kênh kết quả (1) và kênh lỗi (2) khi ghi log.',
        cmds: 'mkdir -p ~/linux-lab/chuong2/redir && cd ~/linux-lab/chuong2/redir\ntouch ok.txt\nls ok.txt /khong_ton_tai > out.txt 2> err.txt\necho "--- out.txt ---"; cat out.txt\necho "--- err.txt ---"; cat err.txt\nls ok.txt /khong_ton_tai > full.log 2>&1\necho "--- full.log ---"; cat full.log',
        verify: 'out.txt chỉ có "ok.txt", err.txt chỉ có thông báo lỗi của /khong_ton_tai, còn full.log gom đủ cả hai dòng.'
      }
    ],
    quiz: [
      { q: 'Để ĐỔI TÊN tập tin "nhap.txt" thành "chinh-thuc.txt" trong cùng thư mục, bạn dùng lệnh nào?', o: ['rename nhap.txt chinh-thuc.txt', 'cp nhap.txt chinh-thuc.txt', 'mv nhap.txt chinh-thuc.txt', 'touch nhap.txt chinh-thuc.txt'], a: 2, why: 'Trên Linux, lệnh mv vừa dùng để di chuyển sang thư mục khác, vừa dùng để đổi tên trong cùng thư mục.' },
      { q: 'Sự khác biệt quan trọng giữa ">" và ">>" là gì?', o: ['Không có khác biệt', '">" xóa sạch nội dung cũ để ghi đè, còn ">>" giữ nguyên nội dung cũ và nối thêm vào cuối', '">" nối thêm, còn ">>" ghi đè', '">>" chỉ dùng cho thư mục'], a: 1, why: 'Một dấu > ghi đè toàn bộ tập tin; hai dấu >> ghi nối vào cuối.' },
      { q: 'Vì sao chạy "cp du-an du-an-backup" với thư mục "du-an" lại báo lỗi?', o: ['Lệnh cp không sao chép được thư mục', 'Thiếu tùy chọn đệ quy "-r" (cp -r du-an du-an-backup) để chép cả thư mục và nội dung bên trong', 'Tên thư mục có dấu gạch ngang', 'Phải dùng mv thay cho cp'], a: 1, why: 'Mặc định cp chỉ chép tệp lẻ; với thư mục bắt buộc thêm -r (hoặc -a).' },
      { q: 'Sự khác nhau giữa "rmdir rac" và "rm -r rac" là gì?', o: ['"rmdir" chỉ xóa được khi thư mục hoàn toàn RỖNG, còn "rm -r" xóa đệ quy cả thư mục đang chứa dữ liệu', '"rmdir" xóa nhanh hơn', '"rm -r" chỉ xóa tệp văn bản', 'Hai lệnh giống hệt nhau'], a: 0, why: 'rmdir từ chối xóa nếu thư mục còn tệp bên trong; rm -r xóa toàn bộ cây con.' },
      { q: 'Khi tạo chuỗi thư mục "mkdir -p a/b/c", cờ "-p" có tác dụng gì?', o: ['Đặt mật khẩu', 'Tự tạo luôn các thư mục cha chưa có và không báo lỗi nếu thư mục đã tồn tại', 'In tên ra máy in', 'Xóa thư mục sau khi tạo'], a: 1, why: '-p (parents) tạo tuần tự toàn bộ các cấp cha cần thiết.' },
      { q: 'Để xem 20 dòng nhật ký mới nhất ở cuối tệp "/var/log/messages", lệnh nào đúng nhất?', o: ['head -n 20 /var/log/messages', 'tail -n 20 /var/log/messages', 'wc -l /var/log/messages', 'ls -l /var/log/messages'], a: 1, why: 'tail đọc từ cuối tệp lên; -n 20 lấy đúng 20 dòng mới nhất.' },
      { q: 'Chuỗi "grep -i error log.txt | wc -l" làm việc gì?', o: ['Xóa các dòng có chữ error', 'Tìm các dòng chứa "error" không phân biệt hoa/thường rồi đếm tổng số dòng khớp', 'Đổi chữ error thành wc', 'Tạo file mới tên là error'], a: 1, why: 'grep -i lọc dòng khớp rồi đẩy qua ống dẫn | cho wc -l đếm số dòng.' },
      { q: 'Lệnh "rm *.tmp" sẽ xóa những tập tin nào trong thư mục hiện tại?', o: ['Chỉ xóa 1 file tên là "*.tmp"', 'Xóa mọi file không ẩn kết thúc bằng đuôi ".tmp"', 'Xóa toàn bộ mọi file', 'Chỉ xóa file có 1 ký tự trước .tmp'], a: 1, why: 'Ký tự * đại diện chuỗi bất kỳ nên *.tmp khớp mọi tệp có đuôi .tmp.' },
      { q: 'Sự khác biệt cốt lõi giữa Hard Link (ln a b) và Soft Link (ln -s a b) là gì?', o: ['Không có sự khác biệt', 'Hard link trỏ chung 1 số Inode với file gốc (vẫn đọc được nếu đổi tên/xóa file gốc), còn Soft link lưu đường dẫn nên sẽ bị đứt nếu đích mất', 'Soft link nhân đôi dung lượng đĩa', 'Hard link dùng được cho thư mục mọi lúc'], a: 1, why: 'Hard link chia sẻ cùng Inode; Soft link là lối tắt theo đường dẫn.' },
      { q: 'Ký hiệu "2>/dev/null" trong "find /etc -name *.conf 2>/dev/null" có tác dụng gì?', o: ['Lưu 2 tệp vào /dev', 'Ẩn toàn bộ luồng thông báo lỗi (stderr – kênh 2) để màn hình chỉ còn kết quả đúng', 'Chạy lệnh find 2 lần', 'Xóa thư mục hiện tại'], a: 1, why: 'Kênh 2 là stderr; chuyển hướng vào /dev/null loại bỏ các dòng Permission denied gây rối mắt.' }
    ]
  },

  {
    id: 'phan-quyen', title: 'Quản trị người dùng, nhóm & phân quyền', minutes: 30, level: 'Cơ bản', src: 'Bài 3 / Chương 3',
    summary: '4 tệp CSDL user/group, useradd/usermod -aG/passwd/sudo, giải phẫu ls -l, rwx trên File vs Thư mục, chmod, chown, umask, SUID/SGID/Sticky, ACL & SELinux.',
    analogy: 'Mỗi tệp giống một căn phòng có <b>3 ổ khóa riêng</b>: cho <b>Chủ sở hữu (u)</b>, cho <b>Nhóm (g)</b> và cho <b>Người khác (o)</b>. Với <i>Thư mục</i>, quyền <b><code>x</code></b> chính là chìa khóa mở cửa bước vào (<code>cd</code>) — mất quyền <code>x</code> thì đứng ngoài nhìn cũng không vào được.',
    practice: 'phan-quyen',
    body: `
<h3>1. Cơ sở dữ liệu User/Group &amp; Quản lý tài khoản</h3>
<p>Linux lưu toàn bộ thông tin tài khoản trong 4 tập tin văn bản nằm tại <code>/etc</code>:</p>
<table>
<tr><th>Tập tin</th><th>Chức năng &amp; Cấu trúc chính</th><th>Quyền truy cập</th></tr>
<tr><td><code>/etc/passwd</code></td><td>Danh bạ người dùng gồm 7 trường: <code>tên:x:UID:GID:mô_tả:thư_mục_home:shell</code> (UID 0 là <code>root</code>, UID ≥ 1000 là user thường).</td><td>Ai cũng đọc được (<code>644</code>)</td></tr>
<tr><td><code>/etc/shadow</code></td><td>Lưu chuỗi <b>mật khẩu đã băm</b> và chính sách hết hạn mật khẩu.</td><td>Chỉ <code>root</code> đọc được (<code>000</code> / <code>640</code>)</td></tr>
<tr><td><code>/etc/group</code></td><td>Danh bạ nhóm: <code>tên_nhóm:x:GID:danh_sách_thành_viên_phụ</code>.</td><td>Ai cũng đọc được (<code>644</code>)</td></tr>
<tr><td><code>/etc/gshadow</code></td><td>Thông tin bảo mật nhóm.</td><td>Chỉ <code>root</code> đọc được</td></tr>
</table>

<pre><code># Kiểm tra danh tính và thao tác tài khoản cơ bản:
whoami                              # Tên tài khoản hiện tại
id                                  # Xem UID, GID và danh sách các nhóm tham gia
groups                              # Liệt kê gọn các nhóm của mình

# Quản trị tài khoản (cần sudo trên máy thật):
sudo useradd -m -s /bin/bash an    # Tạo user 'an', home /home/an (-m), bash (-s)
sudo passwd an                     # Đặt hoặc đổi mật khẩu cho 'an'
sudo groupadd devteam              # Tạo nhóm mới tên 'devteam'
sudo usermod -aG wheel,devteam an  # Thêm (-a) vào nhóm phụ (-G); Ubuntu dùng 'sudo'
sudo userdel -r an                 # Xóa user 'an' kèm thư mục nhà (-r)
sudo chown an:devteam baocao.txt   # Đổi chủ sở hữu 'an' và nhóm 'devteam'</code></pre>
<div class="warn"><b>Lỗi kinh điển với <code>usermod</code>:</b> Khi thêm người dùng vào nhóm phụ, <b>luôn phải có chữ <code>-a</code> đi cùng <code>-G</code> (<code>usermod -aG</code>)</b>. Nếu thiếu <code>-a</code>, toàn bộ các nhóm phụ trước đó của người dùng sẽ bị xóa sạch!</div>

<h3>2. Giải phẫu 10 ký tự phân quyền trong <code>ls -l</code></h3>
<pre><code>-rwxr-xr--  1  hocvien  lophoc  120  Nov 2 12:00  baitap.sh
│└┬┘└┬┘└┬┘     └──┬──┘  └──┬─┘
│ │  │  │         │        └──── Nhóm sở hữu (Group: lophoc)
│ │  │  │         └───────────── Chủ sở hữu (User: hocvien)
│ │  │  └─ 3 ký tự cuối (Others – người khác): r-- (4) chỉ đọc
│ │  └──── 3 ký tự giữa (Group – cùng nhóm):   r-x (5) đọc + thực thi
│ └─────── 3 ký tự đầu (User – chủ sở hữu):    rwx (7) đọc + ghi + thực thi
└───────── Loại đối tượng: "-" tệp thường, "d" thư mục, "l" liên kết mềm</code></pre>
` + SVG_PERM_BREAKDOWN + `

<h4>Điểm bắt buộc phân biệt: <code>r</code>, <code>w</code>, <code>x</code> trên FILE khác trên THƯ MỤC!</h4>
<table>
<tr><th>Quyền</th><th>Giá trị số</th><th>Đối với TẬP TIN (File)</th><th>Đối với THƯ MỤC (Directory)</th></tr>
<tr><td><code>r</code> (read)</td><td><b>4</b></td><td>Đọc nội dung bên trong tệp (<code>cat</code>, <code>grep</code>).</td><td>Liệt kê tên các mục bên trong thư mục (<code>ls</code>).</td></tr>
<tr><td><code>w</code> (write)</td><td><b>2</b></td><td>Sửa nội dung bên trong tệp (<code>echo &gt;</code>, <code>nano</code>).</td><td>Tạo mới, đổi tên hoặc <b>xóa tệp</b> nằm bên trong thư mục đó (kết hợp cùng <code>x</code>).</td></tr>
<tr><td><code>x</code> (execute)</td><td><b>1</b></td><td>Chạy tệp như chương trình / script (<code>./script.sh</code>).</td><td><b>Đi vào (<code>cd</code>) và đi xuyên qua</b> để chạm tới các tệp bên trong!</td></tr>
</table>

<h3>3. Lệnh <code>chmod</code>: Ký hiệu chữ &amp; Mã số bát phân</h3>
<pre><code># Cách 1 — Ký hiệu chữ: chmod [u/g/o/a][+/-/=][r/w/x] ten_file
chmod u+x script.sh       # Bật quyền chạy cho chủ sở hữu
chmod go-w baocao.txt     # Tắt quyền sửa của nhóm và người khác
chmod u=rw,go= bimat.txt  # Chỉ chủ sở hữu đọc/ghi, nhóm &amp; người khác bị cấm hết

# Cách 2 — Mã số bát phân (cộng điểm r=4, w=2, x=1 cho từng cụm u-g-o):
chmod 644 file.txt        # -rw-r--r-- : tệp văn bản thông thường
chmod 755 script.sh       # -rwxr-xr-x : script / thư mục công khai
chmod 600 bimat.txt       # -rw------- : tệp mật khẩu, khóa riêng tư SSH (id_ed25519)
chmod 700 ho-so           # drwx------ : thư mục cá nhân riêng tư</code></pre>
<div class="warn"><b>Tuyệt đối không chữa lỗi bằng <code>chmod 777</code>:</b> Mở 777 cho phép mọi tài khoản trên máy sửa hoặc xóa tệp của bạn. Hãy đọc kỹ <code>ls -l</code> xem thiếu bit nào rồi cấp đúng mức tối thiểu.</div>

<h3>4. Quyền mặc định <code>umask</code>, Quyền đặc biệt (SUID/SGID/Sticky), ACL &amp; SELinux</h3>
<details class="sec-fold">
<summary>Chi tiết <code>umask</code>, SUID (<code>4</code>), SGID (<code>2</code>), Sticky Bit (<code>1</code>), ACL và SELinux trên CentOS</summary>
<div class="sec-content">
<ul>
<li><b>Mặt nạ <code>umask</code> (mặc định <code>0022</code>):</b> Tệp mới tạo lấy <code>666 - 022 = 644</code> (Linux không bao giờ tự cấp quyền <code>x</code> cho tệp mới vì lý do bảo mật); thư mục mới tạo lấy <code>777 - 022 = 755</code>.</li>
<li><b>SUID (<code>4</code>, chữ <code>s</code> ở vị trí User):</b> Khi chạy tệp thực thi có SUID (như <code>/usr/bin/passwd</code>), tiến trình tạm chạy với quyền của chủ tệp (<code>root</code>) để user tự đổi mật khẩu của mình. Rất nhạy cảm về bảo mật — không gắn SUID bừa bãi lên script hay lệnh hệ thống!</li>
<li><b>SGID (<code>2</code>, chữ <code>s</code> ở vị trí Group):</b> Áp dụng lên thư mục làm việc nhóm (<code>chmod 2770 /du_an</code>) để mọi tệp tạo mới bên trong <b>tự động kế thừa nhóm của thư mục</b> thay vì nhóm riêng của người tạo.</li>
<li><b>Sticky Bit (<code>1</code>, chữ <code>t</code> ở vị trí Others):</b> Gắn trên thư mục dùng chung như <code>/tmp</code> (<code>chmod 1777 /tmp</code> → <code>drwxrwxrwt</code>) để ai cũng tạo được tệp nhưng <b>chỉ chủ sở hữu tệp hoặc root mới được xóa tệp của mình</b>.</li>
<li><b>ACL &amp; SELinux:</b> Cần cấp quyền lẻ cho đúng 1 user mà không đổi chủ/nhóm chính → dùng <code>setfacl -m u:an:rw file.txt</code> (xem bằng <code>getfacl</code>). Trên CentOS/Rocky, kiểm tra bảo mật tăng cường SELinux bằng <code>getenforce</code> và <code>ls -Z</code>; khi di chuyển tệp cấu hình/web sai nhãn, khôi phục nhãn chuẩn bằng <code>sudo restorecon -Rv /duong/dan</code>.</li>
</ul>
</div>
</details>`,
    lab: {
      intro: 'Thư mục "ho-so" đang bị khóa quyền 000 (d---------). Hãy tự chạm vào lỗi Permission denied rồi mở khóa:',
      steps: [
        { cmd: 'ls -l', label: 'Quan sát chuỗi quyền d--------- của thư mục ho-so và file script.sh.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*l/.test(x); }); } },
        { cmd: 'cd ho-so', label: 'Thử đi vào ho-so để thấy tận mắt lỗi Permission denied (thiếu quyền x).', check: function (sh, h) { return h.some(function (x) { return /\bcd\s+ho-so/.test(x); }); } },
        { cmd: 'chmod 700 ho-so', label: 'Cấp lại quyền rwx------ (700) cho thư mục ho-so.', check: function (sh) { var n = sh.node('/home/hocvien/ho-so'); return !!n && ((n.mode >> 6) & 7) === 7; } },
        { cmd: 'cd ho-so && ls', label: 'Bước vào trong ho-so và xem tệp bên trong (luong.txt).', check: function (sh) { return sh.cwd === '/home/hocvien/ho-so'; } }
      ]
    },
    drills: [
      {
        id: 'd5_easy', diff: 'easy', title: 'Bài 5.1: Cấp quyền thực thi cho script.sh & chạy thử',
        desc: 'Tệp script.sh đang có quyền 644 (-rw-r--r--). Hãy thêm quyền thực thi (x) cho chủ sở hữu và chạy trực tiếp ./script.sh.',
        hints: [
          { title: 'Hướng 1 (Dùng chmod dạng ký hiệu u+x)', body: 'Cấp riêng quyền <code>x</code> cho chủ sở hữu (<code>u+x</code>), sau đó chạy bằng <code>./script.sh</code>.' },
          { title: 'Hướng 2 (Dùng mã số bát phân 755 hoặc 700)', body: 'Mã <code>755</code> đặt quyền thành <code>rwxr-xr-x</code>.' }
        ],
        answer: 'chmod u+x script.sh && ./script.sh',
        expectedOut: 'hi',
        explain: [
          '<code>u+x</code> chỉ bật bit thực thi cho chủ sở hữu mà giữ nguyên quyền hiện có của nhóm và người khác.',
          'Tiền tố <code>./</code> chỉ định chạy tệp tại thư mục hiện tại vì lý do bảo mật Linux không tự tìm lệnh trong <code>.</code>.'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/script.sh'); return !!n && ((n.mode >> 6) & 1) === 1 && h.some(function (x) { return /\.\/script\.sh/.test(x); }); }
      },
      {
        id: 'd5_exam', diff: 'exam', title: 'Bài 5.2: Khóa tệp bí mật 600 & kiểm tra danh tính tài khoản',
        desc: 'Đặt quyền cho tệp bimat.txt sao cho CHỈ chủ sở hữu được đọc và ghi (600), đồng thời kiểm tra thông tin UID/nhóm bằng id và groups.',
        hints: [
          { title: 'Hướng 1 (Quy đổi 6-0-0 sang bát phân)', body: '<code>rw-</code> = 4+2 = 6; nhóm và người khác = 0 → <code>chmod 600 bimat.txt</code>.' },
          { title: 'Hướng 2 (Dùng ký hiệu go=)', body: 'Hoặc gán rõ ràng <code>chmod u=rw,go= bimat.txt</code> để gỡ hết quyền Group và Others.' }
        ],
        answer: 'chmod 600 bimat.txt && id && groups',
        expectedOut: 'uid=1000(hocvien) gid=1000(hocvien) groups=1000(hocvien),10(wheel)\nhocvien wheel',
        explain: [
          '<code>600</code> (<code>-rw-------</code>) là chuẩn bắt buộc cho khóa bí mật SSH và tập tin mật khẩu.',
          '<code>id</code> xác nhận UID <code>1000</code> và việc tài khoản nằm trong nhóm <code>wheel</code>.'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/bimat.txt'); return !!n && (n.mode & 0o777) === 0o600 && h.some(function (x) { return /\b(id|groups)\b/.test(x); }); }
      },
      {
        id: 'd5_hard', diff: 'hard', title: 'Bài 5.3: Mở khóa thư mục ho-so (700) & đổi chủ sở hữu bằng sudo chown',
        desc: 'Mở khóa thư mục ho-so thành 700, đọc file bên trong và đổi chủ tệp bimat.txt sang user "an" nhóm "wheel" bằng sudo chown.',
        hints: [
          { title: 'Hướng 1 (Mở quyền thư mục trước khi đọc)', body: 'Đặt <code>chmod 700 ho-so</code> rồi <code>cat ho-so/luong.txt</code>; riêng <code>chown</code> bắt buộc đi kèm <code>sudo</code>.' },
          { title: 'Hướng 2 (Kiểm chứng lại bằng ls -l)', body: 'Chạy <code>ls -l bimat.txt</code> sau lệnh <code>sudo chown an:wheel bimat.txt</code> để thấy chủ/nhóm đã đổi.' }
        ],
        answer: 'chmod 700 ho-so && cat ho-so/luong.txt && sudo chown an:wheel bimat.txt',
        expectedOut: '1000',
        explain: [
          'Thư mục mất bit <code>x</code> chặn cả <code>cd</code> lẫn <code>cat ho-so/luong.txt</code>; mở lại <code>700</code> khắc phục ngay.',
          'Chỉ <code>root</code>/<code>sudo</code> mới có quyền chuyển chủ sở hữu tập tin bằng <code>chown user:group</code>.'
        ],
        check: function (sh) {
          var d = sh.node('/home/hocvien/ho-so');
          var f = sh.node('/home/hocvien/bimat.txt');
          return !!d && ((d.mode >> 6) & 7) === 7 && !!f && f.owner === 'an';
        }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 5.1: Tạo nhóm & thư mục làm việc chung chuẩn SGID (2770)',
        goal: 'Thực hành trọn bộ quy trình quản trị user/group chuẩn doanh nghiệp trên máy ảo CentOS/Ubuntu.',
        cmds: 'sudo groupadd duan_lab\nsudo useradd -m -s /bin/bash sv_a\nsudo useradd -m -s /bin/bash sv_b\nsudo usermod -aG duan_lab sv_a\nsudo usermod -aG duan_lab sv_b\nsudo mkdir -p /srv/duan_lab\nsudo chown root:duan_lab /srv/duan_lab\nsudo chmod 2770 /srv/duan_lab\nls -ld /srv/duan_lab\nsudo -u sv_a touch /srv/duan_lab/file_a.txt\nls -l /srv/duan_lab',
        verify: 'Thư mục /srv/duan_lab hiện drwxrws--- (có chữ s ở nhóm). Tệp file_a.txt do sv_a tạo tự động kế thừa nhóm duan_lab thay vì nhóm sv_a.'
      },
      {
        title: 'Lab máy thật 5.2: Kiểm chứng Sticky Bit (1777) và umask',
        goal: 'Hiểu cách thư mục /tmp bảo vệ tệp của từng người dùng và kiểm tra umask mặc định.',
        cmds: 'ls -ld /tmp\numask\n(umask 0027 && touch /tmp/test_umask.txt && ls -l /tmp/test_umask.txt && rm -f /tmp/test_umask.txt)',
        verify: 'ls -ld /tmp hiện drwxrwxrwt (chữ t = Sticky Bit). Trong subshell đặt umask 0027, tệp tạo mới có quyền 640 (-rw-r-----).'
      }
    ],
    quiz: [
      { q: 'Khi chạy "ls -l", chuỗi quyền là "-rwxr-xr--". Ba ký tự giữa ("r-x") quy định quyền cho đối tượng nào?', o: ['Chủ sở hữu (User)', 'Nhóm sở hữu (Group)', 'Người dùng khác (Others)', 'Chỉ riêng root'], a: 1, why: '9 ký tự quyền chia 3 cụm: 3 đầu cho User (u), 3 giữa cho Group (g), 3 cuối cho Others (o).' },
      { q: 'Lệnh "chmod 644 baocao.txt" thiết lập chuỗi quyền nào?', o: ['rwxr-xr-x', 'rw-r--r--', 'rwx------', 'rw-rw-r--'], a: 1, why: '6 = 4+2 (rw-), 4 = 4 (r--), 4 = 4 (r--).' },
      { q: 'Muốn cấp thêm quyền chạy cho chủ sở hữu file "backup.sh", lệnh nào đúng?', o: ['chmod u+x backup.sh', 'chmod u-x backup.sh', 'chown +x backup.sh', 'chmod 600 backup.sh'], a: 0, why: 'u = user, + = thêm, x = execute.' },
      { q: 'Đối với một THƯ MỤC, quyền "x" (execute) có ý nghĩa gì?', o: ['Cho phép xóa thư mục', 'Cho phép bước vào (cd) và đi xuyên qua thư mục để truy cập mục con', 'Biến thư mục thành chương trình chạy được', 'Không có tác dụng'], a: 1, why: 'Thiếu bit x trên thư mục sẽ bị Permission denied khi cd vào hoặc đọc tệp bên trong.' },
      { q: 'File khóa bí mật SSH cần bảo vệ để CHỈ chủ sở hữu đọc/ghi được. Mã số chmod chuẩn là gì?', o: ['777', '755', '600', '644'], a: 2, why: '600 (-rw-------) cấm hoàn toàn Group và Others.' },
      { q: 'Vì sao khi thêm user "an" vào nhóm phụ "wheel" phải viết "sudo usermod -aG wheel an" (có -a)?', o: ['Thiếu -a lệnh báo lỗi cú pháp', 'Chữ -a (append) nối thêm nhóm mới mà không xóa các nhóm phụ cũ của tài khoản', '-a dùng để tạo mật khẩu', '-a là viết tắt của admin'], a: 1, why: 'Dùng -G thiếu -a sẽ ghi đè danh sách nhóm phụ, làm mất các nhóm phụ trước đó.' },
      { q: 'Ký tự "d" ở đầu chuỗi "drwx------" cho biết điều gì?', o: ['Tệp đã bị xóa', 'Đây là thư mục (directory) với quyền 700', 'Đây là ổ đĩa cứng', 'Đây là liên kết mềm'], a: 1, why: 'Ký tự đầu: d = directory, - = file thường, l = symbolic link.' },
      { q: 'Lệnh nào đổi chủ sở hữu "web.conf" sang user "an" và nhóm "dev"?', o: ['sudo chmod an:dev web.conf', 'sudo chown an:dev web.conf', 'sudo usermod an:dev web.conf', 'sudo passwd an:dev web.conf'], a: 1, why: 'chown (change owner) nhận cú pháp user:group.' },
      { q: 'Chữ "t" (Sticky Bit) trong "drwxrwxrwt" của /tmp có tác dụng gì?', o: ['Ai cũng xóa được tệp của người khác', 'Mọi người đều tạo được tệp nhưng chỉ chủ tệp (hoặc root) mới xóa được tệp của mình', 'Tệp tự xóa sau 1 giây', 'Yêu cầu mật khẩu khi mở'], a: 1, why: 'Sticky Bit ngăn người dùng A xóa nhầm tệp của người dùng B trong thư mục công cộng.' },
      { q: 'Tệp nào trên Linux chứa mật khẩu đã băm của người dùng và cấm user thường đọc?', o: ['/etc/passwd', '/etc/shadow', '/etc/group', '/home/passwd'], a: 1, why: 'Mật khẩu băm lưu tách riêng trong /etc/shadow.' }
    ]
  },

  {
    id: 'mang-ssh', title: 'Cấu hình mạng, Tường lửa, SSH & Chia sẻ', minutes: 25, level: 'Trung bình', src: 'Bài 4 / Chương 4',
    summary: 'Đặt hostname, chẩn đoán mạng 4 tầng (ip a/route/ping/ss), đặt IP tĩnh nmcli, firewalld, Telnet vs SSH Key, scp/rsync và chia sẻ NFS/Samba/SSHFS.',
    analogy: 'Kiểm tra mạng trên Linux giống gửi thư bưu điện: <b><code>ip a</code></b> xem nhà bạn đã gắn số nhà (IP) chưa; <b><code>ip route</code></b> xem cổng ra đầu ngõ (Gateway); <b><code>ping 8.8.8.8</code></b> thử gửi thư qua bưu cục; còn <b><code>ping google.com</code></b> kiểm tra sổ danh bạ đổi tên thành địa chỉ (DNS).',
    body: `
<h3>1. Đặt tên máy &amp; Chẩn đoán mạng 4 tầng (Từ trong ra ngoài)</h3>
<p>Khi máy chủ Linux không vào được mạng, tuyệt đối không đoán mò — hãy kiểm tra lần lượt từng tầng:</p>
<pre><code># Xem và đổi tên máy (hostname):
hostnamectl                                # Xem tên máy, hệ điều hành, kernel
sudo hostnamectl set-hostname web01        # Đổi tên máy vĩnh viễn (lưu vào /etc/hostname)

# TẦNG 1: Card mạng đã UP và có IP chưa?
ip a
# 2: eth0: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; state UP
#     inet 192.168.1.50/24 ...

# TẦNG 2: Có cổng ra mạng mặc định (Default Gateway) chưa?
ip route
# default via 192.168.1.1 dev eth0

# TẦNG 3: Ra Internet bằng địa chỉ IP (nhớ thêm -c 4 để dừng sau 4 gói!)
ping -c 4 8.8.8.8

# TẦNG 4: Phân giải tên miền DNS (/etc/resolv.conf và ánh xạ tĩnh /etc/hosts)
ping -c 4 google.com</code></pre>
<div class="tip"><b>Khoanh vùng lỗi trong 30 giây:</b> Ping được <code>8.8.8.8</code> nhưng lỗi <code>google.com</code> → <b>lỗi DNS</b> (kiểm tra <code>/etc/resolv.conf</code>). Không ping được cả <code>8.8.8.8</code> → thử ping Gateway (<code>192.168.1.1</code>) để biết lỗi nằm ở cáp/card mạng nội bộ hay đường ra Internet.</div>

<h3>2. Cấu hình IP tĩnh (<code>nmcli</code>), Kiểm tra cổng (<code>ss</code>) &amp; Tường lửa (<code>firewalld</code>)</h3>
<pre><code># 1. Xem cổng dịch vụ đang mở lắng nghe (-t tcp, -u udp, -l listen, -n số cổng):
ss -tuln

# 2. Cấu hình IP tĩnh vĩnh viễn trên CentOS / Rocky Linux bằng NetworkManager (nmcli):
nmcli device status                        # Xem danh sách card mạng
nmcli connection show                      # Xem tên profile kết nối (vd: eth0 hoặc ens160)
sudo nmcli con mod eth0 ipv4.addresses 192.168.1.50/24 ipv4.gateway 192.168.1.1 ipv4.dns 8.8.8.8 ipv4.method manual
sudo nmcli con up eth0                     # Áp dụng cấu hình ngay (hoặc dùng giao diện phím: sudo nmtui)
# Ghi chú: Trên Ubuntu Server cấu hình IP tĩnh qua file YAML trong /etc/netplan/ rồi chạy sudo netplan apply.

# 3. Tường lửa firewalld trên CentOS / Rocky (Ubuntu dùng ufw):
firewall-cmd --state                       # Kiểm tra đang chạy (running)
firewall-cmd --list-all                    # Xem zone active và các dịch vụ/cổng đang mở
sudo firewall-cmd --add-service=http --permanent && sudo firewall-cmd --reload</code></pre>
<div class="tip"><b>Chọn card mạng trên VMware / VirtualBox khi làm Lab SSH:</b> <b>NAT</b> (mặc định, máy ảo ra Internet ngay và có thể SSH tới chính <code>127.0.0.1</code>); <b>Bridged</b> (máy ảo nhận IP cùng lớp mạng Wi-Fi/LAN với Windows để máy thật <code>ssh user@IP_VM</code> trực tiếp); <b>Host-Only</b> (mạng riêng cô lập giữa máy thật và các máy ảo, không ra Internet).</div>

<h3>3. SSH – Điều khiển từ xa, SSH Key &amp; Phân biệt với Telnet</h3>
<p><b>Telnet (cổng 23)</b> truyền toàn bộ tên đăng nhập, mật khẩu và lệnh dưới dạng <b>văn bản thuần không mã hóa</b> nên tuyệt đối không dùng để quản trị máy chủ — ngày nay chỉ mượn lệnh <code>telnet IP PORT</code> (hoặc <code>nc -zv IP PORT</code>) để kiểm tra xem cổng TCP có thông hay không. Toàn bộ quản trị và truyền dữ liệu từ xa phải dùng <b>SSH (cổng 22)</b>:</p>
<pre><code># 1. Đăng nhập máy từ xa:
ssh hocvien@192.168.1.50

# 2. Tạo cặp khóa SSH hiện đại (ed25519) &amp; gửi khóa công khai lên máy chủ:
ssh-keygen -t ed25519
#   ~/.ssh/id_ed25519      → Private Key (GIỮ BÍ MẬT TUYỆT ĐỐI, quyền 600!)
#   ~/.ssh/id_ed25519.pub  → Public Key (chép lên ~/.ssh/authorized_keys của máy chủ)
ssh-copy-id hocvien@192.168.1.50

# 3. Sao chép &amp; đồng bộ tệp an toàn qua SSH:
scp baocao.txt hocvien@192.168.1.50:~/         # Chép nhanh tệp lẻ
sftp hocvien@192.168.1.50                      # Phiên truyền tệp tương tác (get/put)
rsync -avz du-an/ hocvien@192.168.1.50:~/du-an/ # Đồng bộ thông minh phần thay đổi</code></pre>
<div class="warn"><b>Quy tắc sống còn khi sửa <code>/etc/ssh/sshd_config</code>:</b> Luôn giữ nguyên cửa sổ SSH đang kết nối mở sẵn, khởi động lại <code>sudo systemctl restart sshd</code> rồi mở một cửa sổ SSH mới để kiểm tra đăng nhập. Nếu cấu hình sai, bạn vẫn còn cửa sổ cũ để sửa lại thay vì tự khóa mình ngoài máy chủ.</div>

<h3>4. Chia sẻ &amp; kết nối dữ liệu giữa các máy (NFS, Samba, SSHFS)</h3>
<details class="sec-fold">
<summary>Bảng chọn giải pháp chia sẻ mạng: NFS, Samba (SMB/CIFS) và SSHFS</summary>
<div class="sec-content">
<table>
<tr><th>Giải pháp</th><th>Phù hợp khi nào?</th><th>Thành phần &amp; Lệnh chính trên CentOS/Rocky</th></tr>
<tr><td><b>NFS</b></td><td>Chia sẻ thư mục tốc độ cao giữa <b>Linux với Linux</b></td><td>Khai báo trong <code>/etc/exports</code>, xuất bằng <code>exportfs -arv</code>, mở dịch vụ <code>nfs</code> trên firewalld; máy khách gắn bằng <code>sudo mount -t nfs IP:/data/share /mnt/nfs</code>.</td></tr>
<tr><td><b>Samba (SMB)</b></td><td>Chia sẻ thư mục giữa <b>Linux và Windows</b></td><td>Cài <code>samba</code>, cấu hình <code>/etc/samba/smb.conf</code>, đặt mật khẩu Samba bằng <code>smbpasswd -a user</code>, mở dịch vụ <code>samba</code> trên firewalld, chú ý gán nhãn SELinux <code>samba_share_t</code>.</td></tr>
<tr><td><b>SSHFS</b></td><td>Gắn nhanh thư mục máy chủ từ xa qua chính tài khoản SSH</td><td>Không cần cấu hình server phụ: <code>sshfs user@IP:/duong/dan /mnt/remote</code> (gỡ bằng <code>fusermount -u /mnt/remote</code>).</td></tr>
</table>
</div>
</details>`,
    lab: {
      intro: 'Thực hành quy trình kiểm tra mạng 4 tầng và xem cổng dịch vụ đang lắng nghe:',
      steps: [
        { cmd: 'ip a', label: 'Xem địa chỉ IP của card mạng eth0 (192.168.1.50).', check: function (sh, h) { return h.some(function (x) { return /\bip\s+a/.test(x); }); } },
        { cmd: 'ip route', label: 'Tìm địa chỉ cổng mạng mặc định (default gateway).', check: function (sh, h) { return h.some(function (x) { return /\bip\s+r/.test(x); }); } },
        { cmd: 'ping -c 2 8.8.8.8', label: 'Kiểm tra kết nối Internet bằng IP (nhớ cờ -c 2).', check: function (sh, h) { return h.some(function (x) { return /\bping\b.*8\.8\.8\.8/.test(x); }); } },
        { cmd: 'ping -c 2 google.com', label: 'Kiểm tra phân giải tên miền DNS.', check: function (sh, h) { return h.some(function (x) { return /\bping\b.*google\.com/.test(x); }); } },
        { cmd: 'ss -tuln', label: 'Xem các cổng mạng (22, 80) đang lắng nghe.', check: function (sh, h) { return h.some(function (x) { return /\bss\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd6_easy', diff: 'easy', title: 'Bài 6.1: Kiểm tra tên máy, NetworkManager & DNS',
        desc: 'Xem tên máy chủ bằng hostnamectl, trạng thái card mạng bằng nmcli device status và đọc file DNS /etc/resolv.conf.',
        hints: [
          { title: 'Hướng 1 (Bộ ba lệnh mạng CentOS)', body: 'Chạy <code>hostnamectl</code>, <code>nmcli device status</code> và <code>cat /etc/resolv.conf</code>.' },
          { title: 'Hướng 2 (Viết tắt nmcli)', body: 'Có thể dùng <code>nmcli d</code> để xem gọn danh sách thiết bị mạng.' }
        ],
        answer: 'hostnamectl && nmcli device status && cat /etc/resolv.conf',
        expectedOut: 'Static hostname: linux-lab\neth0  ethernet  connected  eth0\nnameserver 8.8.8.8',
        explain: [
          '<code>nmcli</code> là công cụ chính thức của NetworkManager trên CentOS/Rocky.',
          '<code>/etc/resolv.conf</code> chứa các dòng <code>nameserver</code> cấu hình máy chủ DNS.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bhostnamectl\b/.test(x); }) && h.some(function (x) { return /\bnmcli\b/.test(x); }); }
      },
      {
        id: 'd6_exam', diff: 'exam', title: 'Bài 6.2: Khoanh vùng lỗi mạng 4 bước & soi cổng mở',
        desc: 'Kiểm tra IP (ip a), cổng gateway (ip route), gửi đúng 2 gói ping tới 8.8.8.8 rồi liệt kê các cổng lắng nghe với ss -tuln.',
        hints: [
          { title: 'Hướng 1 (Đi từ card mạng ra ngoài)', body: 'Nhớ truyền cờ <code>-c 2</code> cho <code>ping</code> để tự dừng sau 2 gói.' },
          { title: 'Hướng 2 (Soi cổng lắng nghe)', body: 'Bộ cờ <code>-tuln</code> của <code>ss</code> hiện nhanh cổng <code>:22</code> và <code>:80</code> dạng số.' }
        ],
        answer: 'ip a && ip route && ping -c 2 8.8.8.8 && ss -tuln',
        expectedOut: 'eth0: inet 192.168.1.50/24\ndefault via 192.168.1.1\n2 packets transmitted, 2 received\nLISTEN ... :22 ... :80',
        explain: [
          'Quy trình 4 tầng phân biệt ngay lỗi card mạng, lỗi gateway, lỗi đường truyền hay lỗi DNS.',
          '<code>-n</code> trong <code>ss -tuln</code> giữ nguyên số cổng để đọc nhanh.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bip\s+r/.test(x); }) && h.some(function (x) { return /\bping\b.*-c/.test(x); }) && h.some(function (x) { return /\bss\b/.test(x); }); }
      },
      {
        id: 'd6_hard', diff: 'hard', title: 'Bài 6.3: Kiểm tra & mở dịch vụ https trên firewalld',
        desc: 'Xem danh sách luật firewall hiện tại (firewall-cmd --list-all), mở dịch vụ https bằng sudo và kiểm tra lại.',
        hints: [
          { title: 'Hướng 1 (Dùng sudo firewall-cmd --add-service=https)', body: 'Xem luật cũ bằng <code>--list-all</code>; mở dịch vụ tường lửa bắt buộc cần <code>sudo</code>.' },
          { title: 'Hướng 2 (Kiểm tra trạng thái daemon)', body: 'Chạy <code>firewall-cmd --state</code> để xác nhận tường lửa đang <code>running</code>.' }
        ],
        answer: 'firewall-cmd --list-all && sudo firewall-cmd --add-service=https && firewall-cmd --list-all',
        expectedOut: 'public (active)\n  services: ssh http\nsuccess\n  services: ssh http https',
        explain: [
          '<code>--add-service=https</code> mở sẵn đúng cổng 443/tcp theo chuẩn dịch vụ firewalld.',
          'Trên máy thật thêm <code>--permanent &amp;&amp; sudo firewall-cmd --reload</code> để giữ luật sau reboot.'
        ],
        check: function (sh) { return sh.firewall && sh.firewall.services.indexOf('https') >= 0; }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 6.1: Tạo SSH Key và tự đăng nhập SSH không cần mật khẩu (1 máy ảo vẫn làm được!)',
        goal: 'Thực hành sinh khóa ed25519, cài đặt ssh-copy-id tới chính 127.0.0.1 và chép file qua scp.',
        cmds: 'systemctl status sshd --no-pager\nssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519_lab\nls -l ~/.ssh/id_ed25519_lab*\nssh-copy-id -i ~/.ssh/id_ed25519_lab.pub $(whoami)@127.0.0.1\nssh -i ~/.ssh/id_ed25519_lab $(whoami)@127.0.0.1 "hostname && date"\necho "test scp" > /tmp/gui_di.txt\nscp -i ~/.ssh/id_ed25519_lab /tmp/gui_di.txt $(whoami)@127.0.0.1:/tmp/nhan_ve.txt\ncat /tmp/nhan_ve.txt',
        verify: 'Khóa riêng tư có quyền 600; lệnh ssh chạy từ xa in hostname mà không hỏi lại mật khẩu; tệp /tmp/nhan_ve.txt nhận đủ chữ "test scp".'
      },
      {
        title: 'Lab máy thật 6.2: Kiểm tra cấu hình NetworkManager, Firewalld & mở cổng thử nghiệm',
        goal: 'Quan sát cấu hình IP và luật tường lửa trên CentOS Stream / Rocky Linux (Ubuntu dùng ip a + sudo ufw status).',
        cmds: 'hostnamectl\nip -br a\nip route\nnmcli device status\nsudo firewall-cmd --state\nsudo firewall-cmd --list-all\nsudo ss -tulnp | head -n 15',
        verify: 'Thấy rõ IP của card mạng đang UP, default gateway, firewalld ở trạng thái running và cổng 22 (sshd) đang LISTEN.'
      }
    ],
    quiz: [
      { q: 'Ping "8.8.8.8" thành công nhưng ping "google.com" báo lỗi không phân giải được tên miền. Nguyên nhân ở đâu?', o: ['Đứt dây mạng', 'Lỗi cấu hình DNS (không dịch được tên miền sang IP)', 'Đầy ổ cứng', 'Sai quyền /home'], a: 1, why: 'Ra được 8.8.8.8 chứng tỏ kết nối mạng thông suốt; lỗi nằm ở DNS (/etc/resolv.conf).' },
      { q: 'Tại sao trên Linux khi dùng ping thường thêm cờ "-c 4"?', o: ['Tăng tốc 4 lần', 'Chỉ gửi đúng 4 gói rồi tự dừng (mặc định ping trên Linux chạy mãi tới khi bấm Ctrl+C)', 'Ping 4 máy cùng lúc', 'Dùng IPv4'], a: 1, why: 'Khác Windows, ping trên Linux không tự dừng nếu thiếu -c.' },
      { q: 'Khi tạo cặp khóa SSH bằng "ssh-keygen -t ed25519", tệp nào là KHÓA RIÊNG TƯ tuyệt đối giữ bí mật (quyền 600)?', o: ['id_ed25519.pub', 'id_ed25519 (không có đuôi .pub)', 'authorized_keys', 'known_hosts'], a: 1, why: 'Tệp không đuôi .pub là Private Key; tệp .pub là Public Key gửi lên máy chủ.' },
      { q: 'Lệnh hiện đại chuẩn nhất để xem địa chỉ IP các card mạng trên Linux là gì?', o: ['ipconfig /all', 'ip a (hoặc ip addr)', 'ping localhost', 'ssh -ip'], a: 1, why: 'ip a thuộc gói iproute2 là chuẩn hiện đại thay thế ifconfig cũ.' },
      { q: 'Trong "ip route", dòng "default via 192.168.1.1 dev eth0" cho biết điều gì?', o: ['IP của máy bạn là 192.168.1.1', 'Cổng ra mạng mặc định (Default Gateway) là 192.168.1.1 qua card eth0', 'Có 100 kết nối', 'Card eth0 bị tắt'], a: 1, why: 'default via chỉ ra router/gateway mặc định.' },
      { q: 'Lệnh nào kiểm tra các cổng TCP/UDP đang mở lắng nghe dưới dạng số cổng?', o: ['sudo ss -tuln', 'ip route show', 'ping -l', 'ssh-copy-id'], a: 0, why: 'ss -tuln: tcp (-t), udp (-u), listening (-l), numeric (-n).' },
      { q: 'Lệnh nào sao chép "baocao.txt" lên thư mục nhà của user "an" ở máy 192.168.1.50 qua SSH?', o: ['cp baocao.txt an@192.168.1.50', 'scp baocao.txt an@192.168.1.50:~/', 'ssh baocao.txt an@192.168.1.50', 'mv baocao.txt 192.168.1.50'], a: 1, why: 'scp truyền tệp mã hóa qua SSH theo cú pháp scp nguồn user@host:đích.' },
      { q: 'Vì sao khi sửa "/etc/ssh/sshd_config" trên máy chủ từ xa phải giữ nguyên phiên SSH cũ trước khi test đăng nhập mới?', o: ['Tiết kiệm RAM', 'Nếu cấu hình sai không mở được phiên mới thì vẫn còn phiên đang mở để sửa lại, tránh tự khóa ngoài máy chủ', 'Linux yêu cầu mở 2 cửa sổ', 'Tăng tốc truyền'], a: 1, why: 'Giữ đường lui an toàn khi thay đổi cấu hình SSH.' },
      { q: 'Trên CentOS/Rocky Linux, công cụ chuẩn để đặt IP tĩnh bền vững và lệnh mở cổng web trên tường lửa lần lượt là gì?', o: ['ifconfig và iptables-save', 'nmcli (NetworkManager) và firewall-cmd --add-service=http --permanent', 'telnet và ping', 'vi /etc/passwd và chmod 777'], a: 1, why: 'CentOS/Rocky quản lý mạng qua NetworkManager (nmcli/nmtui) và tường lửa firewalld.' },
      { q: 'Vì sao tuyệt đối không dùng Telnet (cổng 23) để đăng nhập quản trị máy chủ qua mạng?', o: ['Telnet quá chậm', 'Telnet gửi tên đăng nhập, mật khẩu và dữ liệu dạng văn bản thuần không mã hóa, rất dễ bị nghe lén', 'Telnet chỉ có trên Windows', 'Telnet bắt buộc dùng SSH key'], a: 1, why: 'Luôn dùng SSH (cổng 22) vì mã hóa toàn bộ đường truyền.' }
    ]
  },

  {
    id: 'shell-script', title: 'Lập trình Shell (Bash Script) toàn tập', minutes: 45, level: 'Trung bình', src: 'Bài 5 / Chương 5 (thayduy)',
    summary: 'Đầy đủ 5.1 → 5.5: Shell & builtin, quy trình viết–debug, biến/quoting/mảng "${arr[@]}", test/[[ ]], if/case/for/while, redirect/tee/<<<, set -euo pipefail, trap EXIT, hàm local & cron.',
    analogy: 'Gõ từng lệnh lẻ giống nấu từng món rời rạc; còn <b>Bash Script</b> là bản công thức tự động chạy nối tiếp từ đầu tới cuối. Người mới chỉ cần nắm chắc 3 nguyên tắc vàng: <b>(1) gán biến KHÔNG dấu cách cạnh <code>=</code></b>, <b>(2) luôn bọc biến trong nháy kép <code>"$bien"</code></b> và <b>(3) trong <code>[ ... ]</code> / <code>[[ ... ]]</code> luôn có khoảng trắng sát hai mép</b>.',
    practice: 'shell-ham',
    body: `
<h3>5.1 Giới thiệu Shell &amp; Lệnh nội tại (Builtin) vs Lệnh ngoài</h3>
<p><b>Shell</b> là trình thông dịch nhận lệnh bạn gõ trực tiếp (<i>interactive shell</i>) hoặc đọc từ một tập tin văn bản gọi là <b>Shell Script</b> để tự động hóa công việc lặp đi lặp lại (sao lưu, kiểm tra ổ đĩa, giám sát dịch vụ, tạo tài khoản hàng loạt...). Trên CentOS, Rocky Linux và Ubuntu, shell tiêu chuẩn là <b><code>bash</code></b> (<code>/bin/bash</code>).</p>
<pre><code>echo "$SHELL"       # Xem shell mặc định của tài khoản (/bin/bash)
cat /etc/shells     # Danh sách các shell hợp lệ đã cài trên máy
type cd             # cd is a shell builtin (lệnh nội tại do chính bash thực thi)
type ls             # ls is /usr/bin/ls (lệnh ngoài nằm trong $PATH)</code></pre>

<h3>5.2 Quy trình 6 bước viết, cấp quyền, chạy và debug Script</h3>
<ol>
<li>Tạo tệp văn bản (bằng <code>nano hello.sh</code> hoặc dùng heredoc <code>cat &gt; hello.sh &lt;&lt; 'EOF'</code>).</li>
<li>Ghi dòng đầu tiên là <b>Shebang <code>#!/bin/bash</code></b> để kernel biết phải gọi đúng trình thông dịch <code>/bin/bash</code> (thiếu shebang hệ thống có thể rơi về <code>/bin/sh</code> gây khác hành vi).</li>
<li>Viết các lệnh (dùng dấu <code>#</code> để ghi chú thích).</li>
<li>Cấp quyền thực thi: <code>chmod +x hello.sh</code> (hoặc <code>chmod u+x hello.sh</code>).</li>
<li>Chạy script: <code>./hello.sh</code> — <b>vì sao phải có <code>./</code>?</b> Vì shell chỉ tìm lệnh trong các thư mục liệt kê ở <code>$PATH</code>, không tự tìm ở thư mục hiện tại để tránh chạy nhầm mã độc. Bạn cũng có thể gọi tường minh <code>bash hello.sh</code> (không cần <code>+x</code>).</li>
<li>Kiểm tra &amp; gỡ lỗi: <code>bash -n hello.sh</code> (chỉ kiểm tra lỗi cú pháp, chưa chạy) và <code>bash -x hello.sh</code> (in vết từng lệnh sau khi bung biến).</li>
</ol>
` + SVG_BASH_FLOW + `
<pre><code># Tạo nhanh script đầu tiên bằng Heredoc (dùng được ngay trên web Terminal lẫn máy thật!):
cat > thongtin.sh << 'EOF'
#!/bin/bash
echo "===== THONG TIN HE THONG ====="
echo "Ngay gio : $(date)"
echo "User     : $USER"
echo "Thu muc  : $(pwd)"
echo "Hostname : $(hostname)"
EOF
chmod +x thongtin.sh
./thongtin.sh</code></pre>

<h3>5.3 Biến, Quoting, Tham số, Số học &amp; Mảng Bash</h3>
<p><b>Quy tắc gán biến:</b> Tên biến chỉ gồm chữ cái, số và dấu <code>_</code> (không bắt đầu bằng số, phân biệt HOA/thường), và <b>tuyệt đối KHÔNG có dấu cách quanh dấu <code>=</code></b>:</p>
<pre><code>ten="An"                     # ĐÚNG (viết ten = "An" sẽ báo lỗi: ten: command not found!)
readonly PORT=8080           # Hằng số chỉ đọc — cấm sửa lại hoặc unset
unset tam                    # Xóa biến khỏi phiên hiện tại
export MON_HOC="Linux"       # Biến môi trường: truyền xuống cho script/tiến trình con nhìn thấy

# Tham chiếu an toàn, độ dài, giá trị mặc định &amp; cắt chuỗi:
file="baocao"
echo "\${file}_cu.txt"        # Dùng {} để tách tên biến khỏi chữ "_cu" → baocao_cu.txt
echo "Do dai: \${#file}"      # \${#bien} trả số ký tự → 6
echo "Chao \${TEN:-Khach}"    # Nếu TEN rỗng/chưa đặt → dùng giá trị mặc định "Khach"
path="/var/log/messages"
echo "\${path##*/}"           # Cắt tiền tố dài nhất tới "/" → messages
echo "\${path%/*}"            # Cắt hậu tố ngắn nhất từ "/" → /var/log</code></pre>

<h4>Quy tắc dấu nháy (Quoting) — Nguồn gốc số 1 của lỗi Script!</h4>
<table>
<tr><th>Cách viết</th><th>Hành vi của Bash</th><th>Ví dụ với <code>f="bao cao.txt"</code></th></tr>
<tr><td><code>"$f"</code> (nháy kép)</td><td><b>Mở rộng biến &amp; <code>$(...)</code></b>, đồng thời <b>giữ nguyên khoảng trắng</b> như 1 đối số duy nhất</td><td><code>touch "$f"</code> → tạo đúng 1 tệp <code>bao cao.txt</code> (<b>CHUẨN</b>)</td></tr>
<tr><td><code>'$f'</code> (nháy đơn)</td><td><b>Khóa cứng nguyên văn</b>, không bung <code>$f</code></td><td><code>echo '$f'</code> → in ra đúng chữ <code>$f</code></td></tr>
<tr><td><code>$f</code> (không nháy)</td><td>Bung biến rồi <b>tách từ theo khoảng trắng</b> (word-splitting) và bung glob <code>*</code></td><td><code>touch $f</code> → tạo nhầm 2 tệp <code>bao</code> và <code>cao.txt</code> (<b>LỖI!</b>)</td></tr>
</table>

<details class="sec-fold" open>
<summary>Tham số vị trí (<code>$1</code>, <code>$#</code>, <code>"$@"</code>), Biến đặc biệt (<code>$?</code>), Số học <code>$((...))</code> &amp; Mảng <code>"\${arr[@]}"</code></summary>
<div class="sec-content">
<pre><code># 1. Tham số truyền khi gọi script (vd: ./tinh.sh 10 25):
#   $0 = tên script  | $1, $2 = tham số 1, 2  | \${10} = tham số 10
#   $# = tổng số tham số (2)  | "$@" = giữ riêng từng đối số (an toàn khi có khoảng trắng)
#   $? = mã thoát lệnh vừa chạy (0 = thành công, khác 0 = lỗi) | $$ = PID script hiện tại

# 2. Thay thế lệnh $(...) và tính toán số nguyên $((...)):
hom_nay=$(date +%F)
a=10; b=3
echo "Tong=$((a + b)), Thuong nguyen=$((a / b)), Du=$((a % b))"
((a++))          # Tăng a lên 1 (11)
((b += 2))       # Cộng thêm 2 vào b (5)

# 3. Mảng chỉ số (Indexed Array) — đánh số từ 0:
files=("bao cao.txt" "ghi chu.log" "data.csv")
files+=("them.txt")                 # Nối thêm phần tử vào cuối mảng
echo "Phan tu dau : \${files[0]}"    # bao cao.txt
echo "So phan tu  : \${#files[@]}"   # 4
# BẮT BUỘC bọc nháy kép "\${files[@]}" khi duyệt mảng để giữ nguyên khoảng trắng trong từng phần tử!
for f in "\${files[@]}"; do
  echo "Dang xu ly: [$f]"
done
# Lưu ý CentOS 7 (bash 4.2): tránh dùng set -u khi duyệt mảng rỗng "\${empty[@]}"; hãy kiểm tra [[ \${#empty[@]} -gt 0 ]] trước.</code></pre>
</div>
</details>

<h3>5.4 Lệnh nội tại (Builtins), Cấu trúc điều khiển, Redirect, <code>pipefail</code> &amp; <code>trap</code></h3>
<p>Các lệnh nội tại (builtin) thiết yếu của Bash: <code>printf</code> (in định dạng chuẩn <code>printf "%-10s %5d\\n" "Linux" 100</code> ổn định hơn <code>echo</code>), <code>read -r -p</code> (đọc dữ liệu nhập, tôn trọng <code>IFS</code>), <code>shift</code> (dịch tham số vị trí <code>$2 → $1</code> khi duyệt tham số), <code>source file.sh</code> / <code>. file.sh</code> (nạp biến &amp; hàm vào chính shell hiện tại, khác <code>./file.sh</code> chạy trong tiến trình con), <code>set -euo pipefail</code>, <code>trap</code>, <code>alias</code> và <code>exec</code>.</p>

<details class="sec-fold" open>
<summary>Kiểm tra điều kiện <code>[ ... ]</code> vs <code>[[ ... ]]</code>, <code>if / elif / else</code> và <code>case</code></summary>
<div class="sec-content">
<table>
<tr><th>Nhóm kiểm tra</th><th>Phép thử hay dùng trong <code>[[ ... ]]</code> (khuyến nghị trong Bash)</th></tr>
<tr><td><b>Tập tin &amp; thư mục</b></td><td><code>-e</code> tồn tại &nbsp;|&nbsp; <code>-f</code> file thường &nbsp;|&nbsp; <code>-d</code> thư mục &nbsp;|&nbsp; <code>-r/-w/-x</code> quyền đọc/ghi/chạy &nbsp;|&nbsp; <code>-s</code> khác rỗng &nbsp;|&nbsp; <code>-L</code> symlink</td></tr>
<tr><td><b>Chuỗi ký tự</b></td><td><code>-z "$s"</code> rỗng &nbsp;|&nbsp; <code>-n "$s"</code> khác rỗng &nbsp;|&nbsp; <code>"$a" == "$b"</code> bằng nhau &nbsp;|&nbsp; <code>"$a" != "$b"</code> khác nhau &nbsp;|&nbsp; <code>"$a" == user*</code> khớp mẫu</td></tr>
<tr><td><b>Số nguyên</b></td><td><code>-eq</code> (=) &nbsp;|&nbsp; <code>-ne</code> (≠) &nbsp;|&nbsp; <code>-gt</code> (&gt;) &nbsp;|&nbsp; <code>-ge</code> (≥) &nbsp;|&nbsp; <code>-lt</code> (&lt;) &nbsp;|&nbsp; <code>-le</code> (≤) &nbsp;|&nbsp; Logic trong <code>[[ ]]</code>: <code>&amp;&amp;</code>, <code>||</code>, <code>!</code></td></tr>
</table>
<pre><code># Ví dụ if / elif / else:
p=\${1:-}
if [[ -z "$p" ]]; then
  echo "Cach dung: $0 &lt;duong_dan&gt;" &gt;&amp;2
  exit 1
elif [[ -f "$p" ]]; then
  echo "'$p' la tep thuong"
elif [[ -d "$p" ]]; then
  echo "'$p' la thu muc"
else
  echo "'$p' khong ton tai"
fi

# Ví dụ case (gọn gàng cho menu hoặc tham số lệnh):
case "\${1:-}" in
  start)  echo "Dang khoi dong..." ;;
  stop)   echo "Dang dung..." ;;
  status) echo "Dang kiem tra..." ;;
  *)      echo "Cach dung: $0 {start|stop|status}" &gt;&amp;2; exit 1 ;;
esac</code></pre>
</div>
</details>

<details class="sec-fold" open>
<summary>Vòng lặp <code>for</code>, <code>while</code>, <code>until</code> &amp; Mẫu vàng đọc từng dòng tệp (<code>while IFS= read -r</code>)</summary>
<div class="sec-content">
<pre><code># 1. Vòng for duyệt danh sách &amp; for kiểu C:
for srv in web01 web02 db01; do
  echo "Kiem tra may: $srv"
done

for ((i=1; i<=5; i++)); do
  echo "Lan lap thu $i"
done

# 2. Vòng for duyệt file an toàn (tránh in nhầm "*.txt" khi thư mục trống!):
for f in *.txt; do
  [ -f "$f" ] || continue
  echo "Tep: $f"
done

# 3. Vòng while + tăng biến số học:
n=1
while [[ $n -le 3 ]]; do
  echo "n=$n"
  ((n++))
done

# 4. Mẫu vàng đọc từng dòng tập tin (KHÔNG pipe cat | while read vì tạo subshell làm mất biến!):
dem=0
while IFS= read -r line || [[ -n "$line" ]]; do
  [[ -z "$line" || "$line" == \\#* ]] &amp;&amp; continue
  dem=$((dem + 1))
  echo "$dem: $line"
done &lt; /etc/hosts</code></pre>
</div>
</details>

<details class="sec-fold">
<summary>An toàn thực thi (<code>set -euo pipefail</code>), Redirect (<code>tee</code>, <code>&lt;&lt;&lt;</code>), <code>trap EXIT</code> &amp; Gắn <code>cron</code></summary>
<div class="sec-content">
<ul>
<li><b>Vì sao cần <code>set -o pipefail</code>?</b> Mặc định mã thoát của đường ống là mã của lệnh <i>cuối cùng</i>: <code>false | true</code> trả về <code>$? = 0</code> (che giấu lỗi của lệnh đầu!). Khi bật <code>set -euo pipefail</code>, chỉ cần 1 mắt xích lỗi là cả đường ống báo lỗi. Nếu 1 lệnh được phép thất bại có chủ đích, viết <code>grep -q "abc" file || true</code>.</li>
<li><b>Thứ tự redirect quan trọng:</b> <code>cmd &gt;all.log 2&gt;&amp;1</code> (đổi stdout vào <code>all.log</code> trước, rồi stderr theo stdout → cả hai vào file). Dùng <code>tee -a run.log</code> để vừa xem trên màn hình vừa ghi file; dùng here-string <code>read a b &lt;&lt;&lt; "10 20"</code> để cấp chuỗi trực tiếp vào stdin.</li>
<li><b>Dọn rác tự động với <code>trap</code>:</b> Tạo tệp tạm bằng <code>tmp=$(mktemp)</code> rồi đăng ký <code>trap 'rm -f "$tmp"' EXIT</code> (dùng <b>nháy đơn bên ngoài</b> để <code>$tmp</code> chỉ mở rộng lúc thoát). Dù script chạy xong hay gặp lỗi/Ctrl+C, tệp tạm luôn được xóa sạch (trừ khi bị <code>kill -9</code>).</li>
<li><b>4 quy tắc khi gắn script vào <code>crontab</code>:</b> (1) Tự đặt <code>PATH=/usr/bin:/bin:/usr/sbin</code> đầu script; (2) Không dùng <code>read</code> tương tác vì cron không có TTY; (3) Dùng đường dẫn tuyệt đối (không dùng <code>~/</code> trong crontab); (4) Ghi log <code>&gt;&gt; /home/USER/app.log 2&gt;&amp;1</code> và đặt <code>MAILTO=""</code>.</li>
</ul>
</div>
</details>

<h3>5.5 Hàm (Function), biến cục bộ <code>local</code> &amp; tổ chức Script chuyên nghiệp</h3>
<p>Hàm giúp gom logic dùng lại nhiều lần. Bên trong hàm, <code>$1</code>, <code>$2</code>, <code>$#</code>, <code>"$@"</code> là <b>tham số riêng của hàm</b>. Hãy nhớ hai nguyên tắc sống còn: luôn khai báo biến nội bộ bằng <b><code>local</code></b> (nếu quên sẽ đè lên biến toàn cục của cả script!), và phân biệt <b><code>return N</code></b> (trả mã trạng thái đúng/sai <code>0..255</code>) với <b><code>echo</code>/<code>printf</code></b> (trả chuỗi/số kết quả để bên ngoài hứng bằng <code>kq=$(ten_ham ...)</code>):</p>
<pre><code>#!/bin/bash
set -euo pipefail

die() {
  echo "[ERROR] $*" >&2
  exit 1
}

tinh_tong() {
  local a="$1"
  local b="$2"
  echo $((a + b))    # Trả dữ liệu bằng stdout
  return 0           # Trả trạng thái thành công (0)
}

main() {
  [[ $# -eq 2 ]] || die "Cach dung: $0 &lt;so1&gt; &lt;so2&gt;"
  local kq
  kq=$(tinh_tong "$1" "$2")
  echo "$1 + $2 = $kq"
}

main "$@"</code></pre>

<details class="sec-fold">
<summary>Bộ đôi tự động hóa kinh điển hay dùng trong Script: <code>find</code> và <code>tar</code></summary>
<div class="sec-content">
<pre><code>find . -name "*.txt"                         # Tìm đệ quy tất cả file .txt từ thư mục hiện tại
tar -czf backup_$(date +%Y%m%d).tar.gz Documents  # Đóng gói nén kèm dấu ngày tự động
tar -tzf backup_*.tar.gz                     # Xem danh sách tệp trong gói nén</code></pre>
</div>
</details>`,
    lab: {
      intro: 'Terminal web này chạy được Bash Script thật (if, for, case, mảng, hàm local, trap)! Hãy thử các bước cơ bản trước hoặc mở hộp "Soạn & chạy Script nhiều dòng" bên dưới:',
      steps: [
        { cmd: 'find . -name "*.txt"', label: 'Tìm toàn bộ các tệp .txt từ thư mục hiện tại trở xuống.', check: function (sh, h) { return h.some(function (x) { return /\bfind\b.*-name/.test(x); }); } },
        { cmd: 'mkdir -p backup && tar -czf backup/doc.tar.gz Documents', label: 'Tạo thư mục backup rồi đóng gói nén Documents thành backup/doc.tar.gz.', check: function (sh) { return sh.exists('/home/hocvien/backup/doc.tar.gz'); } },
        { cmd: 'tar -tzf backup/doc.tar.gz', label: 'Kiểm tra danh sách các tệp nằm bên trong gói nén vừa tạo.', check: function (sh, h) { return h.some(function (x) { return /\btar\b.*-.*t.*doc\.tar\.gz/.test(x); }); } }
      ]
    },
    scriptPresets: [
      {
        name: 'if_for_demo.sh',
        label: 'Mẫu 1: if/elif + for + mảng "${arr[@]}"',
        code: '#!/bin/bash\n# Duyệt mảng đường dẫn (có cả phần tử chứa khoảng trắng)\nitems=("ghichu.txt" "Documents" "/khong/ton/tai")\necho "Tong so muc: ${#items[@]}"\nfor p in "${items[@]}"; do\n  if [[ -f "$p" ]]; then\n    echo "[FILE] $p"\n  elif [[ -d "$p" ]]; then\n    echo "[DIR ] $p"\n  else\n    echo "[MISS] $p"\n  fi\ndone\n'
      },
      {
        name: 'ham_local.sh',
        label: 'Mẫu 2: Hàm local + return + trap EXIT',
        code: '#!/bin/bash\nset -euo pipefail\ntmp=$(mktemp)\ntrap \'rm -f "$tmp"; echo "[trap] Da don tep tam $tmp"\' EXIT\n\nx=100\ntinh_tong() {\n  local a="$1"\n  local b="$2"\n  local x=1\n  echo $((a + b))\n}\n\nkq=$(tinh_tong 12 8)\necho "12 + 8 = $kq (bien ngoai x van la $x)"\necho "Ghi tam: $kq" > "$tmp"\ncat "$tmp"\n'
      },
      {
        name: 'case_calc.sh',
        label: 'Mẫu 3: case + tham số + exit code',
        code: '#!/bin/bash\ncmd=${1:-status}\ncase "$cmd" in\n  start)  echo "Dang khoi dong dich vu..." ;;\n  stop)   echo "Dang dung dich vu..." ;;\n  status) echo "Trang thai sshd: $(systemctl is-active sshd)" ;;\n  *)      echo "Cach dung: $0 {start|stop|status}" >&2; exit 1 ;;\nesac\n'
      }
    ],
    drills: [
      {
        id: 'd7_easy', diff: 'easy', title: 'Bài 7.1: Biến không khoảng trắng & tính số học $((...))',
        desc: 'Tạo biến a=7, b=5, tính tong=$((a + b)) và in ra màn hình câu "Tong = 12".',
        hints: [
          { title: 'Hướng 1 (Gán liền quanh = và bọc $((...)))', body: 'Viết <code>a=7; b=5; tong=$((a + b))</code> không có dấu cách quanh <code>=</code>, rồi <code>echo "Tong = $tong"</code>.' },
          { title: 'Hướng 2 (Tính trực tiếp trong echo)', body: 'Bạn cũng có thể in ngay <code>echo "Tong = $((a + b))"</code> rồi gán biến <code>tong</code>.' }
        ],
        answer: 'a=7 && b=5 && tong=$((a + b)) && echo "Tong = $tong"',
        expectedOut: 'Tong = 12',
        explain: [
          'Nếu viết <code>a = 7</code> (có khoảng trắng), Bash hiểu <code>a</code> là tên chương trình cần chạy và báo lỗi <code>command not found</code>.',
          '<code>$(( ... ))</code> thực hiện phép tính số nguyên trong Bash.'
        ],
        check: function (sh) { return String(sh.vars.tong) === '12'; }
      },
      {
        id: 'd7_exam', diff: 'exam', title: 'Bài 7.2: Viết, kiểm tra cú pháp & chạy script nhận tham số ($1, $#)',
        desc: 'Tạo tệp chao.sh có shebang #!/bin/bash in "Xin chao $1 (co $# tham so)", kiểm tra bằng bash -n, cấp quyền +x rồi chạy ./chao.sh Minh.',
        hints: [
          { title: 'Hướng 1 (Dùng echo với nháy đơn bảo vệ $1)', body: 'Bọc trong nháy đơn <code>\'...\'</code> khi ghi vào tệp để Bash không bung <code>$1</code> quá sớm, hoặc dùng hộp Soạn Script nhiều dòng.' },
          { title: 'Hướng 2 (Cấp quyền +x rồi chạy bằng ./)', body: 'Chạy <code>bash -n chao.sh &amp;&amp; chmod +x chao.sh &amp;&amp; ./chao.sh Minh</code>.' }
        ],
        answer: 'echo \'#!/bin/bash\' > chao.sh && echo \'echo "Xin chao $1 (co $# tham so)"\' >> chao.sh && chmod +x chao.sh && ./chao.sh Minh',
        expectedOut: 'Xin chao Minh (co 1 tham so)',
        explain: [
          'Nháy đơn <code>\'...\'</code> giữ nguyên chữ <code>$1</code> và <code>$#</code> trong file script.',
          '<code>$1</code> nhận tham số đầu tiên (<code>Minh</code>), còn <code>$#</code> là tổng số tham số (<code>1</code>).'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/chao.sh'); return !!n && ((n.mode >> 6) & 1) === 1 && h.some(function (x) { return /\.\/chao\.sh/.test(x); }); }
      },
      {
        id: 'd7_hard', diff: 'hard', title: 'Bài 7.3: Điều kiện if / [[ -d ... ]] & ghi kết quả ra out.txt',
        desc: 'Viết tệp kt.sh kiểm tra: nếu $1 là thư mục ([[ -d "$1" ]] hoặc [ -d "$1" ]) thì in "THU MUC", ngược lại in "KHONG PHAI"; chạy thử với Documents và ghi ra out.txt.',
        hints: [
          { title: 'Hướng 1 (Viết khối if/else/fi hoặc rút gọn && / ||)', body: 'Bạn có thể viết đầy đủ <code>if [[ -d "$1" ]]; then echo "THU MUC"; else echo "KHONG PHAI"; fi</code> hoặc dùng hộp Soạn Script.' },
          { title: 'Hướng 2 (Chuyển hướng stdout vào out.txt)', body: 'Chạy <code>bash kt.sh Documents &gt; out.txt</code> rồi <code>cat out.txt</code> để kiểm tra.' }
        ],
        answer: 'echo \'if [[ -d "$1" ]]; then echo "THU MUC"; else echo "KHONG PHAI"; fi\' > kt.sh && bash kt.sh Documents > out.txt',
        expectedOut: '(Tệp out.txt chứa: THU MUC)',
        explain: [
          '<code>[[ -d "$1" ]]</code> trả mã thoát <code>0</code> khi <code>Documents</code> là thư mục đang tồn tại.',
          'Luôn bọc <code>"$1"</code> trong dấu nháy kép để an toàn cả khi tham số rỗng hoặc chứa khoảng trắng.'
        ],
        check: function (sh) { var r = sh.readFile('/home/hocvien/out.txt'); return r != null && r.trim() === 'THU MUC'; }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 7.1: Máy tính case & Duyệt mảng có khoảng trắng (Chuẩn Chương 5)',
        goal: 'Chạy 2 script thực tế trên CentOS/Ubuntu/WSL2 để nắm chắc case, quoting và mảng "${arr[@]}".',
        cmds: 'mkdir -p ~/linux-lab/chuong5 && cd ~/linux-lab/chuong5\ncat > calc.sh << \'EOF\'\n#!/bin/bash\nif [[ $# -ne 3 ]]; then\n  echo "Cach dung: $0 <so1> <+|-|*|/> <so2>" >&2; exit 1\nfi\na=$1 op=$2 b=$3\ncase "$op" in\n  +) echo $((a + b)) ;;\n  -) echo $((a - b)) ;;\n  \'*\') echo $((a * b)) ;;\n  /) [[ "$b" -eq 0 ]] && { echo "Loi chia 0" >&2; exit 1; }; echo $((a / b)) ;;\n  *) echo "Toan tu khong hop le" >&2; exit 1 ;;\nesac\nEOF\nchmod +x calc.sh\n./calc.sh 12 + 8\n./calc.sh 12 \'*\' 3\n./calc.sh 12 / 0 ; echo "exit=$?"',
        verify: 'In ra 20, 36; trường hợp chia 0 in lỗi ra stderr và trả mã thoát exit=1.'
      },
      {
        title: 'Lab máy thật 7.2: Script sao lưu tự động có hàm die(), trap EXIT và dòng crontab mẫu',
        goal: 'Kết hợp set -euo pipefail, hàm local, tar -czf, tee log và hiểu cách đưa script vào cron.',
        cmds: 'cd ~/linux-lab/chuong5\nmkdir -p du_lieu && echo "du lieu quan trong" > du_lieu/a.txt\ncat > backup_lab.sh << \'EOF\'\n#!/bin/bash\nset -euo pipefail\nPATH=/usr/bin:/bin\n\ndie() { echo "[ERROR] $*" >&2; exit 1; }\n\nbackup_dir() {\n  local src="$1"\n  [[ -d "$src" ]] || die "Khong thay thu muc: $src"\n  local stamp dest\n  stamp=$(date +%Y%m%d_%H%M%S)\n  dest="${src%/}_backup_${stamp}.tar.gz"\n  tar -czf "$dest" -C "$(dirname "$src")" "$(basename "$src")"\n  echo "$(date \'+%F %T\') OK $dest" | tee -a "$HOME/linux-lab/chuong5/backup.log"\n}\n\n[[ $# -eq 1 ]] || die "Cach dung: $0 <thu_muc>"\nbackup_dir "$1"\nEOF\nchmod +x backup_lab.sh\nbash -n backup_lab.sh\n./backup_lab.sh ~/linux-lab/chuong5/du_lieu\ncat backup.log',
        verify: 'Tạo thành công tệp du_lieu_backup_*.tar.gz và ghi dòng timestamp OK vào backup.log. Muốn hẹn chạy lúc 02:00 mỗi ngày trong crontab -e: 0 2 * * * /home/USER/linux-lab/chuong5/backup_lab.sh /home/USER/linux-lab/chuong5/du_lieu >> /home/USER/linux-lab/chuong5/cron.log 2>&1'
      },
      {
        title: 'Lab máy thật 7.3: Giám sát dung lượng ổ đĩa (disk_watch.sh)',
        goal: 'Viết script quản trị thực tế trích % đĩa từ df -P / bằng awk và cảnh báo khi vượt ngưỡng.',
        cmds: 'cd ~/linux-lab/chuong5\ncat > disk_watch.sh << \'EOF\'\n#!/bin/bash\nPATH=/usr/bin:/bin:/usr/sbin\nth=${1:-80}\npct=$(df -P / | awk \'NR==2 {gsub(/%/,"",$5); print $5}\')\nmsg="$(date \'+%F %T\') / used=${pct}% threshold=${th}%"\nif [[ "$pct" -ge "$th" ]]; then\n  echo "WARN $msg" >&2\n  exit 2\nfi\necho "OK $msg"\nEOF\nchmod +x disk_watch.sh\n./disk_watch.sh 80\n./disk_watch.sh 1 ; echo "exit=$?"',
        verify: 'Ngưỡng 80 thường in OK (exit 0); ngưỡng 1 in WARN ra stderr và trả exit=2.'
      }
    ],
    quiz: [
      { q: 'Dòng "#!/bin/bash" đặt ở dòng đầu tiên của file script gọi là gì và có tác dụng gì?', o: ['Chỉ là dòng ghi chú trang trí', 'Gọi là Shebang – báo hệ điều hành dùng trình thông dịch /bin/bash để chạy script', 'Dùng để xóa màn hình', 'Dùng để tự cấp quyền root'], a: 1, why: 'Shebang (#!) chỉ định chính xác trình thông dịch sẽ chạy tập tin khi gọi bằng ./script.sh.' },
      { q: 'Cách gán biến nào dưới đây ĐÚNG cú pháp trong Bash?', o: ['ten = "An"', 'ten="An" (không khoảng trắng quanh dấu =)', '$ten="An"', 'set ten = "An"'], a: 1, why: 'Khoảng trắng quanh dấu = khiến Bash tưởng tên biến là một câu lệnh cần chạy.' },
      { q: 'Khi chạy "./deploy.sh production 8080", bên trong script thì "$1" và "$#" mang giá trị gì?', o: ['$1 = "./deploy.sh", $# = 1', '$1 = "production", $# = 2', '$1 = "8080", $# = 8080', '$1 = cả dòng lệnh, $# = 0'], a: 1, why: '$0 là tên script, $1 là tham số thứ 1, $2 là tham số thứ 2, $# là tổng số tham số.' },
      { q: 'Tại sao khi duyệt mảng có phần tử chứa khoảng trắng, ta bắt buộc viết for f in "${arr[@]}"; thay vì for f in ${arr[@]};?', o: ['Cho đẹp mắt hơn', 'Nháy kép "${arr[@]}" giữ nguyên từng phần tử là một đối số riêng không bị tách từ theo khoảng trắng', 'Không có nháy kép sẽ bị lỗi biên dịch C', 'Để sắp xếp mảng tăng dần'], a: 1, why: 'Thiếu nháy kép gây word-splitting: phần tử "bao cao.txt" bị chẻ làm 2 từ "bao" và "cao.txt".' },
      { q: 'Khi bật "set -o pipefail", câu lệnh "false | true" trả về mã thoát ($?) bằng bao nhiêu?', o: ['Bằng 0 vì lệnh cuối là true', 'Khác 0 (bằng 1) vì pipefail bắt lỗi của mọi mắt xích trong đường ống', 'Luôn bằng 127', 'Script không chạy lệnh true'], a: 1, why: 'Không có pipefail, pipeline lấy mã của lệnh cuối (0); có pipefail, pipeline thất bại nếu bất kỳ lệnh nào trong ống thất bại.' },
      { q: 'Trong vòng lặp "for f in *.txt; do [ -f "$f" ] || continue; ... done", dòng kiểm tra -f phòng tránh bẫy nào?', o: ['Tránh ổ đĩa đầy', 'Tránh lỗi khi thư mục trống (khi không có file .txt, *.txt giữ nguyên thành chuỗi "*.txt" không phải file thật)', 'Tránh xóa /', 'Tăng tốc gấp đôi'], a: 1, why: 'Nếu thư mục không có file .txt, bash giữ nguyên literal "*.txt"; kiểm tra -f đảm bảo bỏ qua an toàn.' },
      { q: 'Sự khác nhau giữa "source lib.sh" và "./lib.sh" là gì?', o: ['Không khác gì nhau', '"source lib.sh" chạy trong chính shell hiện tại (giữ lại biến/hàm sau khi chạy), còn "./lib.sh" tạo tiến trình bash con riêng', '"source" chỉ dùng trên Windows', '"./lib.sh" không cần quyền +x'], a: 1, why: 'Khi tách thư viện hàm dùng chung, ta nạp bằng source để các hàm tồn tại trong shell đang chạy.' },
      { q: 'Bên trong một hàm Bash, từ khóa "local x=5" và lệnh "return 0" dùng để làm gì?', o: ['local biến x thành biến toàn cục', 'local giữ phạm vi x chỉ trong hàm (không đè biến toàn cục), còn return trả mã thoát 0..255', 'return trả về một chuỗi văn bản dài', 'local dùng để xóa ổ đĩa tạm'], a: 1, why: 'Biến trong Bash mặc định toàn cục; luôn dùng local trong hàm và dùng echo/printf nếu muốn trả chuỗi.' },
      { q: 'Lệnh "trap \'rm -f "$tmp"\' EXIT" trong Bash Script có ý nghĩa thực tế gì?', o: ['Cấm bấm Enter', 'Tự động xóa tệp tạm "$tmp" mỗi khi script kết thúc bình thường, gặp lỗi hoặc bị Ctrl+C', 'Biến script thành dịch vụ systemd', 'Khóa file không cho đọc'], a: 1, why: 'trap EXIT đảm bảo dọn dẹp tài nguyên sạch sẽ, bọc nháy đơn bên ngoài để $tmp mở rộng đúng lúc thoát.' },
      { q: 'Lệnh nào chỉ kiểm tra lỗi cú pháp của script "backup.sh" mà KHÔNG thực thi các lệnh bên trong?', o: ['bash -n backup.sh', 'bash -x backup.sh', 'chmod -n backup.sh', 'source backup.sh'], a: 0, why: 'bash -n (noexec) kiểm tra cú pháp trước khi chạy; còn bash -x (xtrace) chạy và in vết từng dòng.' }
    ]
  },

  {
    id: 'lap-trinh-c', title: 'Lập trình C & Đa tuyến (Pthread) trên Linux', minutes: 35, level: 'Trung bình', src: 'Bài 6 / Chương 6',
    summary: 'gcc 4 giai đoạn (-E/-S/-c/link), cờ -Wall -Wextra -g -pthread, Makefile chuẩn Tab, argc/argv, gdb, tạo/hủy tuyến POSIX và đồng bộ Mutex/Condition Variable/Semaphore.',
    analogy: 'Nếu chương trình 1 luồng giống 1 đầu bếp tự làm mọi việc thì <b>Đa tuyến (Multi-thread)</b> giống 2 đầu bếp cùng làm trong một căn bếp chung (<b>dùng chung Heap &amp; biến toàn cục</b>). Để 2 người không cùng sửa chung một nồi súp gây sai số liệu (<b>Race Condition</b>), ta treo chiếc chìa khóa <b>Mutex</b>: ai cầm chìa mới được vào vùng găng!',
    practice: 'c-pthread',
    body: `
<h3>1. Môi trường lập trình C &amp; 4 giai đoạn biên dịch của <code>gcc</code></h3>
<p>Linux được viết chủ yếu bằng ngôn ngữ C và cung cấp bộ công cụ biên dịch chuẩn công nghiệp GNU (<code>gcc</code>, <code>make</code>, <code>gdb</code>). Trên CentOS/Rocky cài bằng <code>sudo dnf groupinstall "Development Tools"</code>; trên Ubuntu cài bằng <code>sudo apt install build-essential gdb</code>.</p>
<pre><code># Biên dịch chuẩn kèm bật cảnh báo (-Wall -Wextra) và thông tin gỡ lỗi (-g):
gcc -Wall -Wextra -g hello.c -o hello
./hello

# Bốn giai đoạn bên trong gcc (có thể dừng ở từng bước để quan sát):
#   1. Tiền xử lý (-E): mở #include, bung #define       → gcc -E hello.c -o hello.i
#   2. Biên dịch  (-S): dịch mã C sang hợp ngữ Assembly → gcc -S hello.i -o hello.s
#   3. Hợp dịch   (-c): dịch Assembly sang file đối tượng .o → gcc -c hello.s -o hello.o
#   4. Liên kết  (ld): ghép các file .o + thư viện (-pthread, -lm...) → file thực thi ELF</code></pre>

<h3>2. Dự án nhiều file, <code>Makefile</code>, <code>argc/argv</code> &amp; Gỡ lỗi <code>gdb</code></h3>
<pre><code># File: Makefile (QUY TẮC BẮT BUỘC: dòng lệnh dưới mỗi target phải thụt bằng ký tự TAB thật, KHÔNG dùng Space!)
CC = gcc
CFLAGS = -Wall -Wextra -g

all: hello thread_demo

hello: hello.c
	$(CC) $(CFLAGS) hello.c -o hello

thread_demo: thread_demo.c
	$(CC) $(CFLAGS) -pthread thread_demo.c -o thread_demo

clean:
	rm -f hello thread_demo *.o</code></pre>
<ul>
<li><b>Tham số dòng lệnh &amp; Mã thoát trong C:</b> Hàm <code>int main(int argc, char *argv[])</code> nhận <code>argc</code> (số lượng chuỗi trên dòng lệnh tính cả <code>argv[0]</code> là tên chương trình) và <code>argv[1]..argv[argc-1]</code> là đối số người dùng truyền vào. Giá trị <code>return 0;</code> hay <code>return 1;</code> của hàm <code>main()</code> truyền thẳng sang biến <code>$?</code> của Bash!</li>
<li><b>Gỡ lỗi từng bước với <code>gdb ./hello</code>:</b> Biên dịch có <code>-g</code>, sau đó dùng <code>b main</code> (đặt breakpoint), <code>r</code> (chạy), <code>n</code> (qua 1 dòng), <code>s</code> (vào trong hàm), <code>p ten_bien</code> (xem giá trị biến), <code>bt</code> (xem ngăn xếp khi gặp <i>Segmentation fault</i>), <code>q</code> (thoát).</li>
</ul>

<h3>3. Tiến trình (Process) vs Tuyến (Thread) &amp; Tạo/Hủy tuyến (<code>&lt;pthread.h&gt;</code>)</h3>
<p>Một <b>Process</b> là chương trình đang chạy có không gian bộ nhớ cô lập riêng; còn nhiều <b>Thread (Tuyến/Luồng)</b> trong cùng một Process <b>dùng chung vùng nhớ Heap, biến toàn cục và mô tả tệp</b> (nhưng mỗi thread có <b>Stack và biến cục bộ riêng</b>) nên tạo nhanh và chia sẻ dữ liệu trực tiếp.</p>
<pre><code>#include &lt;stdio.h&gt;
#include &lt;pthread.h&gt;

// Chữ ký hàm thread bắt buộc: void *ten_ham(void *arg)
void *cong_viec(void *arg) {
    int id = *(int *)arg;
    printf("Tuyen %d dang chay!\\n", id);
    return NULL;
}

int main(void) {
    pthread_t tid[2];
    int ids[2] = {1, 2};   // Mỗi tuyến dùng 1 phần tử mảng riêng (KHÔNG truyền &amp;i dùng chung của vòng for!)
    for (int i = 0; i &lt; 2; i++) {
        pthread_create(&amp;tid[i], NULL, cong_viec, &amp;ids[i]);
    }
    for (int i = 0; i &lt; 2; i++) {
        pthread_join(tid[i], NULL);   // Chờ tuyến con xong và thu hồi tài nguyên
    }
    return 0;
}</code></pre>
<div class="warn"><b>Hai lỗi gặp nhiều nhất ở Bài 6:</b> (1) Quên cờ <code>-pthread</code> khi chạy <code>gcc</code> sẽ báo lỗi link <code>undefined reference to 'pthread_create'</code>. (2) Quên <code>pthread_join</code> khiến hàm <code>main()</code> thoát sớm làm ngắt ngang mọi tuyến con; hoặc truyền nhầm địa chỉ <code>&amp;i</code> biến đếm vòng <code>for</code> khiến các tuyến đọc trùng giá trị đã đổi! Khi cần dừng tuyến sạch sẽ, ưu tiên đặt biến cờ dùng chung thay vì gọi cưỡng chế <code>pthread_cancel</code> (dễ để lại mutex chưa mở khóa).</div>
<details class="sec-fold">
<summary>Bảng nguyên mẫu hàm tạo, kết thúc &amp; hủy tuyến chuẩn POSIX (Mục 6.4 Đề cương)</summary>
<div class="sec-content">
<table>
<tr><th>Hàm POSIX (<code>&lt;pthread.h&gt;</code>)</th><th>Vai trò &amp; Lưu ý thực tế</th></tr>
<tr><td><code>pthread_create(&amp;tid, NULL, fn, arg)</code></td><td>Tạo tuyến mới chạy hàm <code>void *fn(void *arg)</code>; trả <code>0</code> khi thành công.</td></tr>
<tr><td><code>pthread_join(tid, &amp;ret)</code></td><td>Đợi tuyến <b>joinable</b> hoàn tất, nhận giá trị trả về và thu hồi tài nguyên (tránh rò rỉ).</td></tr>
<tr><td><code>pthread_exit(retval)</code></td><td>Kết thúc tuyến hiện tại. Nếu gọi trong <code>main()</code>, tiến trình chờ các tuyến con chạy xong rồi mới tắt.</td></tr>
<tr><td><code>pthread_detach(tid)</code></td><td>Đánh dấu tuyến tự giải phóng tài nguyên khi xong (không cần và không được gọi <code>pthread_join</code> nữa).</td></tr>
<tr><td><code>pthread_self()</code> / <code>pthread_cancel(tid)</code></td><td>Lấy ID tuyến hiện tại / gửi yêu cầu hủy tuyến (chỉ nên dùng khi thật cần; ưu tiên cờ dừng <code>running = 0</code> để tránh kẹt khóa Mutex).</td></tr>
</table>
<p style="margin:6px 0 0"><small>Với khóa Mutex tạo động (hoặc trong <code>struct</code>), dùng cặp <code>pthread_mutex_init(&amp;m, NULL)</code> và <code>pthread_mutex_destroy(&amp;m)</code> sau khi các tuyến đã <code>join</code> xong.</small></p>
</div>
</details>

<h3>4. Đồng bộ hóa tuyến: Race Condition, Mutex, Deadlock &amp; Condition Variable</h3>
<p>Thao tác tưởng chừng 1 bước là <code>dem++;</code> thực chất gồm 3 lệnh máy (<i>Đọc RAM → Cộng 1 → Ghi RAM</i>). Khi 2 tuyến cùng chen vào <b>vùng găng (Critical Section)</b> mà không đồng bộ, kết quả cuối cùng sẽ bị hụt (<b>Race Condition</b>). Khóa <b>Mutex</b> đảm bảo tại một thời điểm chỉ duy nhất 1 tuyến được đi qua vùng găng:</p>
<pre><code>pthread_mutex_t khoa = PTHREAD_MUTEX_INITIALIZER;

pthread_mutex_lock(&amp;khoa);
dem++;                          // Vùng găng được bảo vệ an toàn
pthread_mutex_unlock(&amp;khoa);</code></pre>
` + SVG_GCC_MUTEX + `
<ul>
<li><b>Giữ phạm vi khóa ngắn nhất có thể &amp; Tránh Deadlock:</b> Không bao giờ giữ mutex khi đang chờ nhập liệu hoặc I/O chậm. Nếu cần giữ từ 2 khóa trở lên (khóa A và khóa B), <b>mọi tuyến phải khóa theo đúng cùng một thứ tự cố định</b> (luôn khóa A trước B sau) để triệt tiêu nguy cơ <b>Deadlock (chờ vòng lẫn nhau)</b>.</li>
<li><b>Condition Variable &amp; Semaphore:</b> Dùng <code>pthread_cond_wait</code> / <code>pthread_cond_signal</code> cho bài toán <i>Producer–Consumer</i> (tuyến ngủ yên không đốt 100% CPU như vòng lặp rỗng busy-waiting); dùng <b>Semaphore</b> (<code>sem_wait</code> / <code>sem_post</code> trong <code>&lt;semaphore.h&gt;</code>) khi cần giới hạn tối đa <i>N</i> tuyến dùng chung tài nguyên.</li>
</ul>`,
    lab: {
      intro: 'Trong thư mục ~/code đã chuẩn bị sẵn hello.c, thread_demo.c và Makefile. Hãy thực hành biên dịch và chạy thử:',
      steps: [
        { cmd: 'cd ~/code && ls', label: 'Di chuyển vào ~/code và kiểm tra 3 tệp hello.c, thread_demo.c, Makefile.', check: function (sh) { return sh.cwd === '/home/hocvien/code'; } },
        { cmd: 'gcc -Wall hello.c -o hello && ./hello', label: 'Biên dịch hello.c thành tệp chạy hello và chạy thử.', check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && h.some(function (x) { return /\.\/hello/.test(x); }); } },
        { cmd: 'gcc -Wall -pthread thread_demo.c -o thread_demo && ./thread_demo', label: 'Biên dịch thread_demo.c kèm cờ -pthread và chạy thử để thấy kết quả đồng bộ Mutex.', check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /thread_demo/.test(x); }); } },
        { cmd: 'make clean && make', label: 'Dọn file cũ bằng make clean rồi dựng lại cả dự án bằng 1 lệnh make.', check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /\bmake\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd8_easy', diff: 'easy', title: 'Bài 8.1: Biên dịch hello.c kèm cảnh báo & truyền đối số argv[1]',
        desc: 'Vào ~/code, biên dịch hello.c với cờ -Wall thành file chạy hello, kiểm tra định dạng ELF bằng lệnh file rồi chạy ./hello An.',
        hints: [
          { title: 'Hướng 1 (Dùng -Wall và -o đặt tên tệp chạy)', body: 'Chuyển sang <code>~/code</code>, chạy <code>gcc -Wall hello.c -o hello</code> rồi <code>file hello</code> và <code>./hello An</code>.' },
          { title: 'Hướng 2 (Thêm -g để sẵn sàng debug bằng gdb)', body: 'Có thể thêm cờ <code>-g</code> vào lệnh <code>gcc</code> rồi thử chạy <code>gdb ./hello</code>.' }
        ],
        answer: 'cd ~/code && gcc -Wall -g hello.c -o hello && file hello && ./hello An',
        expectedOut: 'hello: ELF 64-bit LSB pie executable, x86-64...\nXin chao An!',
        explain: [
          'Cờ <code>-o hello</code> đặt tên tệp thực thi đầu ra thay vì tên mặc định <code>a.out</code>.',
          'Chuỗi <code>An</code> đi thẳng vào <code>argv[1]</code> của hàm <code>main(int argc, char *argv[])</code>.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && h.some(function (x) { return /\.\/hello\s+\S+/.test(x); }); }
      },
      {
        id: 'd8_exam', diff: 'exam', title: 'Bài 8.2: Quan sát bẫy thiếu -pthread & biên dịch chuẩn thread_demo.c',
        desc: 'Vào ~/code, thử biên dịch thread_demo.c KHÔNG có -pthread để thấy lỗi link, sau đó thêm -pthread biên dịch thành thread_demo và chạy thử.',
        hints: [
          { title: 'Hướng 1 (Thấy lỗi undefined reference rồi thêm -pthread)', body: 'Thiếu <code>-pthread</code> trình liên kết <code>ld</code> báo <code>undefined reference to pthread_create</code>; thêm <code>-pthread</code> để sửa.' },
          { title: 'Hướng 2 (So sánh với bước hợp dịch -c)', body: 'Cờ <code>-c</code> chỉ tạo tệp đối tượng <code>.o</code> chưa thực hiện bước liên kết thư viện.' }
        ],
        answer: 'cd ~/code && gcc -Wall -pthread thread_demo.c -o thread_demo && ./thread_demo',
        expectedOut: 'Tong cuoi cung = 200000 (an toan nho mutex)',
        explain: [
          '<code>-pthread</code> gắn thư viện POSIX Threads ở cả giai đoạn biên dịch lẫn liên kết.',
          'Nhờ Mutex và <code>pthread_join</code>, kết quả đạt chính xác <code>200000</code>.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /-pthread/.test(x); }) && h.some(function (x) { return /thread_demo/.test(x); }); }
      },
      {
        id: 'd8_hard', diff: 'hard', title: 'Bài 8.3: Tự động hóa dựng dự án bằng Makefile & đọc mã thoát $?',
        desc: 'Đứng tại ~/code, đọc thử Makefile, dọn sạch build cũ bằng make clean, build lại toàn bộ bằng make và chạy ./thread_demo && echo "EXIT=$?".',
        hints: [
          { title: 'Hướng 1 (Đọc Makefile rồi chạy make clean && make)', body: 'Xem <code>cat Makefile</code> để nắm cấu trúc biến <code>CC</code>/<code>CFLAGS</code>, sau đó chạy <code>make clean &amp;&amp; make</code>.' },
          { title: 'Hướng 2 (Kiểm tra exit code từ return 0 của C)', body: 'Ngay sau khi chạy <code>./thread_demo</code>, in biến <code>$?</code> để thấy shell nhận mã thoát <code>0</code>.' }
        ],
        answer: 'cd ~/code && make clean && make && ./thread_demo && echo "EXIT=$?"',
        expectedOut: 'rm -f hello thread_demo *.o\ngcc -Wall -Wextra -g hello.c -o hello\ngcc -Wall -Wextra -g -pthread thread_demo.c -o thread_demo\nTong cuoi cung = 200000 (an toan nho mutex)\nEXIT=0',
        explain: [
          '<code>make clean</code> dọn file biên dịch cũ; <code>make</code> mặc định chạy target đầu tiên (<code>all</code>).',
          '<code>return 0;</code> trong C liên kết trực tiếp với <code>$?</code> trong Bash.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /\bmake\s+clean/.test(x); }); }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 8.1: Tận mắt chứng kiến Race Condition rồi khắc phục bằng Mutex',
        goal: 'Chạy chương trình C không khóa Mutex trên máy thật CentOS/Ubuntu để thấy tổng bị hụt dưới 200000, rồi bật Mutex để đạt đúng 200000.',
        cmds: 'mkdir -p ~/linux-lab/chuong6 && cd ~/linux-lab/chuong6\ncat > race.c << \'EOF\'\n#include <stdio.h>\n#include <pthread.h>\nlong dem = 0;\nvoid *tang(void *arg) { (void)arg; for (int i = 0; i < 100000; i++) dem++; return NULL; }\nint main(void) {\n  pthread_t t1, t2;\n  pthread_create(&t1, NULL, tang, NULL);\n  pthread_create(&t2, NULL, tang, NULL);\n  pthread_join(t1, NULL); pthread_join(t2, NULL);\n  printf("Khong mutex: dem = %ld (ky vong 200000)\\n", dem);\n  return 0;\n}\nEOF\ngcc -Wall -Wextra -pthread race.c -o race\nfor i in 1 2 3 4 5; do ./race; done',
        verify: 'Khi chạy lặp 5 lần, nhiều lần kết quả sẽ nhỏ hơn 200000 và đổi liên tục giữa các lần chạy. Sau đó thêm pthread_mutex_lock/unlock quanh dem++ và biên dịch lại: cả 5 lần đều ra chính xác 200000.'
      },
      {
        title: 'Lab máy thật 8.2: Tách 4 giai đoạn gcc (-E, -S, -c, link) và kiểm tra bằng file',
        goal: 'Quan sát các tập tin trung gian (.i, .s, .o) và tệp thực thi ELF trên máy thật.',
        cmds: 'cd ~/linux-lab/chuong6\nprintf \'#include <stdio.h>\\nint main(void){ puts("Xin chao GCC"); return 0; }\\n\' > demo.c\ngcc -E demo.c -o demo.i\ngcc -S demo.i -o demo.s\ngcc -c demo.s -o demo.o\ngcc demo.o -o demo\nfile demo.c demo.i demo.s demo.o demo\n./demo && echo "EXIT=$?"',
        verify: 'Lệnh file hiển thị lần lượt C source, ASCII text (assembly .s), ELF relocatable (.o) và ELF 64-bit executable (demo).'
      }
    ],
    quiz: [
      { q: 'Trong 4 giai đoạn biên dịch của gcc (-E, -S, -c, link), tùy chọn "-c" tạo ra tập tin đuôi gì?', o: ['Tệp tiền xử lý .i', 'Tệp đối tượng nhị phân (object file đuôi .o), chưa liên kết', 'Tệp thực thi chạy ngay', 'Xóa mã nguồn'], a: 1, why: 'gcc -c biên dịch thành file đối tượng .o để ghép ở bước link sau.' },
      { q: 'Biên dịch chương trình C dùng pthread_create() bị báo "undefined reference to pthread_create" do thiếu cờ nào?', o: ['-Wall', '-O2', '-pthread', '-g'], a: 2, why: 'Bắt buộc truyền cờ -pthread để liên kết thư viện POSIX Threads.' },
      { q: 'Lỗi "missing separator" trong Makefile thường xảy ra vì nguyên nhân gì?', o: ['Tên biến viết HOA', 'Dòng lệnh (recipe) bên dưới target thụt bằng dấu cách (Space) thay vì ký tự Tab thật', 'Thiếu dấu ; cuối dòng', 'File không có đuôi .txt'], a: 1, why: 'GNU Make bắt buộc dòng recipe phải bắt đầu bằng ký tự Tab thực sự.' },
      { q: 'Khi chạy "./hello Linux", trong main(int argc, char *argv[]) thì argc và argv[0] có giá trị gì?', o: ['argc = 1, argv[0] = "Linux"', 'argc = 2, argv[0] = "./hello" (argv[1] = "Linux")', 'argc = 0, argv[0] = "main"', 'argc = 2, argv[0] = "hello.c"'], a: 1, why: 'argc đếm cả tên chương trình ở argv[0].' },
      { q: 'Điểm khác biệt cốt lõi giữa Process và Thread là gì?', o: ['Thread không chạy song song được', 'Các Thread trong cùng Process dùng chung Heap, biến toàn cục và tệp mở, còn mỗi thread có Stack riêng', 'Mỗi Thread có ổ cứng riêng', 'Process dùng chung toàn bộ biến cục bộ'], a: 1, why: 'Process cô lập vùng nhớ riêng; Thread chia sẻ không gian địa chỉ chung trong cùng Process.' },
      { q: 'Vai trò của "pthread_join(tid, NULL);" trong hàm main() là gì?', o: ['Hủy ngang tuyến tid ngay lập tức', 'Cho luồng hiện tại đợi tuyến tid chạy xong và thu hồi tài nguyên trước khi đi tiếp', 'Khóa toàn bộ CPU', 'Tạo thêm tuyến mới'], a: 1, why: 'Không gọi pthread_join khiến main() có thể thoát sớm kết thúc luôn các tuyến con.' },
      { q: 'Vì sao thao tác "dem++;" trên biến toàn cục ở 2 tuyến song song không có Mutex thường cho kết quả nhỏ hơn kỳ vọng?', o: ['CPU cộng sai số nguyên', 'Hiện tượng Race Condition: dem++ gồm 3 bước Đọc–Cộng–Ghi nên 2 tuyến ghi đè kết quả của nhau', 'printf không in được số lớn', 'Biến toàn cục tự reset về 0'], a: 1, why: 'Phải khóa Mutex quanh vùng găng để đảm bảo tại một thời điểm chỉ 1 tuyến thực hiện dem++.' },
      { q: 'Nguyên tắc quan trọng hàng đầu để tránh Deadlock khi nhiều tuyến cùng cần giữ từ 2 Mutex trở lên là gì?', o: ['Dùng nhiều biến toàn cục', 'Mọi tuyến phải khóa các Mutex theo cùng một thứ tự cố định (Lock Ordering)', 'Không bao giờ gọi unlock', 'Tắt -Wall'], a: 1, why: 'Khóa theo đúng một thứ tự thống nhất loại bỏ chu trình chờ vòng gây Deadlock.' },
      { q: 'Để biên dịch chương trình C có đầy đủ thông tin dòng code phục vụ gỡ lỗi bằng gdb, cần thêm cờ nào?', o: ['-S', '-g', '-E', '-s'], a: 1, why: 'Cờ -g nhúng debug symbols vào tệp thực thi.' },
      { q: 'Khi nào nên dùng Condition Variable (pthread_cond_wait) thay cho vòng lặp while kiểm tra biến cờ liên tục?', o: ['Để CPU chạy nóng hơn', 'Để tuyến ngủ yên không đốt 100% CPU (tránh busy-waiting) và thức dậy ngay khi có tín hiệu pthread_cond_signal', 'Để thay thế gcc', 'Chỉ dùng cho 1 tuyến'], a: 1, why: 'pthread_cond_wait giúp chờ sự kiện hiệu quả mà không tiêu tốn CPU.' }
    ]
  },

  {
    id: 'van-hanh', title: 'Vận hành: Gói, Dịch vụ, Tiến trình, Lịch & Log', minutes: 30, level: 'Trung bình', src: 'Chương 7 (Vận hành thực tế)',
    summary: 'dnf/rpm vs apt, systemctl (status/start/enable/mask), ps/pgrep/kill/jobs, df/du/free, cron/at và đọc nhật ký journalctl.',
    analogy: 'Vận hành máy chủ Linux giống làm bác sĩ cấp cứu: <b><code>systemctl status</code></b> bắt mạch xem dịch vụ còn chạy không, <b><code>journalctl</code></b> đọc hồ sơ bệnh án (log), <b><code>df -h</code> / <code>free -h</code></b> kiểm tra ổ đĩa và RAM, còn <b><code>sudo systemctl start</code></b> khởi động lại dịch vụ.',
    practice: 'cuu-dich-vu',
    body: `
<h3>1. Quản lý phần mềm (Gói &amp; Kho Repo: <code>dnf</code> / <code>rpm</code> vs <code>apt</code>)</h3>
<table>
<tr><th>Thao tác</th><th>CentOS 8+/Stream, Rocky, Alma (<code>dnf</code>)</th><th>Ubuntu / Debian (<code>apt</code>)</th></tr>
<tr><td><b>Tìm kiếm gói</b></td><td><code>dnf search nginx</code></td><td><code>apt search nginx</code></td></tr>
<tr><td><b>Cài đặt gói</b></td><td><code>sudo dnf install -y nginx</code></td><td><code>sudo apt update &amp;&amp; sudo apt install -y nginx</code></td></tr>
<tr><td><b>Tìm gói chứa một lệnh</b></td><td><code>dnf provides */htop</code></td><td><code>apt-file search bin/htop</code></td></tr>
<tr><td><b>Cập nhật hệ thống</b></td><td><code>sudo dnf upgrade</code></td><td><code>sudo apt update &amp;&amp; sudo apt upgrade</code></td></tr>
<tr><td><b>Gỡ bỏ gói</b></td><td><code>sudo dnf remove nginx</code></td><td><code>sudo apt remove nginx</code></td></tr>
</table>
<p><small>Trên CentOS/Rocky còn hay dùng <code>rpm -qa | grep ssh</code> (tra gói đã cài), <code>rpm -qf /usr/bin/ls</code> (biết tệp thuộc gói nào) và cài kho bổ sung <code>sudo dnf install epel-release</code>.</small></p>

<h3>2. Điều khiển dịch vụ nền với <code>systemctl</code> (systemd)</h3>
<pre><code>systemctl status nginx                 # Bước 1: xem trạng thái active/inactive/failed và 3 dòng log cuối
systemctl is-active nginx              # Trả gọn "active" hoặc "inactive" (tiện viết trong script)
sudo systemctl start nginx             # Bật chạy NGAY BÂY GIỜ (không tự chạy lại sau reboot)
sudo systemctl stop nginx              # Dừng dịch vụ ngay
sudo systemctl restart nginx           # Khởi động lại sau khi sửa cấu hình
sudo systemctl reload nginx            # Nạp lại cấu hình không ngắt kết nối (nếu dịch vụ hỗ trợ)
sudo systemctl enable --now nginx      # Vừa đăng ký TỰ CHẠY KHI BOOT (enable), vừa START ngay lập tức!</code></pre>
<div class="tip"><b>Phân biệt <code>disable</code> vs <code>mask</code>:</b> <code>disable</code> chỉ tắt tự khởi động khi boot (vẫn có thể start tay); còn <code>mask</code> khóa cứng liên kết tới <code>/dev/null</code> cấm hoàn toàn dịch vụ khởi chạy (không bao giờ mask <code>sshd</code> trên máy từ xa!).</div>

<h3>3. Quản lý Tiến trình, Tín hiệu &amp; Tài nguyên (<code>ps</code>, <code>pgrep</code>, <code>kill</code>, <code>df</code>, <code>du</code>, <code>free</code>)</h3>
<table>
<tr><th>Câu lệnh</th><th>Ý nghĩa thực tế &amp; Lưu ý quan trọng</th></tr>
<tr><td><code>df -h</code> / <code>df -i</code></td><td>Xem dung lượng còn trống và % đã dùng (<code>Use%</code>) của từng phân vùng; nếu đĩa còn trống mà vẫn báo lỗi hết chỗ thì kiểm tra <code>df -i</code> (cạn Inode).</td></tr>
<tr><td><code>du -sh *</code></td><td>Đo tổng dung lượng của từng thư mục/tệp tại chỗ đang đứng để tìm thủ phạm làm đầy đĩa.</td></tr>
<tr><td><code>free -h</code></td><td>Xem RAM và Swap — luôn nhìn cột <b><code>available</code></b> (RAM thực sự sẵn sàng cấp mới), không hoảng khi thấy cột <code>free</code> nhỏ vì Linux dùng RAM rảnh làm <code>buff/cache</code>.</td></tr>
<tr><td><code>ps aux</code> / <code>pgrep -l</code></td><td>Xem danh sách tiến trình kèm PID, %CPU, %MEM. <code>pgrep -c nginx</code> đếm chính xác không bị dính tiến trình <code>grep</code>.</td></tr>
<tr><td><code>kill PID</code> vs <code>kill -9 PID</code></td><td>Ưu tiên <code>kill PID</code> (tín hiệu <code>15 SIGTERM</code> nhắc lưu dữ liệu và đóng lịch sự); chỉ dùng <code>kill -9 PID</code> (<code>SIGKILL</code>) khi bị treo cứng không phản hồi.</td></tr>
<tr><td><code>&amp;</code>, <kbd>Ctrl+Z</kbd>, <code>jobs</code>, <code>fg</code>, <code>bg</code></td><td>Chạy tiến trình ở nền (<code>sleep 60 &amp;</code>), tạm dừng (Ctrl+Z), xem danh sách job nền (<code>jobs</code>), đưa ra nền (<code>bg %1</code>) hoặc gọi lên trước (<code>fg %1</code>).</td></tr>
</table>

<h3>4. Lập lịch tự động (<code>cron</code>) &amp; Đọc nhật ký (<code>journalctl</code>)</h3>
<details class="sec-fold" open>
<summary>Cú pháp 5 trường <code>crontab</code> và bộ cờ <code>journalctl</code> chẩn đoán lỗi nhanh</summary>
<div class="sec-content">
<pre><code># 5 trường thời gian của crontab -e:
# phút (0-59) | giờ (0-23) | ngày (1-31) | tháng (1-12) | thứ (0-6, CN=0)
*/5 * * * *  /home/hocvien/check.sh >> /home/hocvien/check.log 2>&1   # Chạy mỗi 5 phút
0   2 * * *  /home/hocvien/backup.sh                                  # Chạy lúc 02:00 sáng hằng ngày

# Đọc nhật ký dịch vụ bằng journalctl:
journalctl -u nginx -n 50     # 50 dòng mới nhất của riêng dịch vụ nginx
journalctl -u nginx -p err    # Chỉ lọc các dòng mức độ LỖI (error trở lên)
journalctl -u nginx -f        # Theo dõi log mới nhảy theo thời gian thực (bấm Ctrl+C thoát)
journalctl -p err -b          # Mọi lỗi phát sinh kể từ lần khởi động máy gần nhất (-b)</code></pre>
</div>
</details>`,
    lab: {
      intro: 'Dịch vụ web nginx trong máy mô phỏng đang bị dừng đột ngột. Hãy thực hiện quy trình 4 bước của người quản trị:',
      steps: [
        { cmd: 'systemctl status nginx', label: 'Kiểm tra triệu chứng (sẽ thấy Active: inactive (dead)).', check: function (sh, h) { return h.some(function (x) { return /systemctl\s+status\s+nginx/.test(x); }); } },
        { cmd: 'journalctl -u nginx', label: 'Đọc nhật ký log của dịch vụ nginx.', check: function (sh, h) { return h.some(function (x) { return /journalctl.*-u\s+nginx/.test(x); }); } },
        { cmd: 'sudo systemctl start nginx', label: 'Khởi động lại dịch vụ nginx bằng quyền sudo.', check: function (sh) { return !!(sh.services.nginx && sh.services.nginx.active); } },
        { cmd: 'df -h', label: 'Kiểm tra dung lượng ổ đĩa (df -h) và RAM khả dụng (free -h).', check: function (sh, h) { return h.some(function (x) { return /\b(df|free)\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd9_easy', diff: 'easy', title: 'Bài 9.1: Khám sức khỏe ổ đĩa & RAM (df -h, du -sh *, free -h)',
        desc: 'Kiểm tra dung lượng phân vùng (df -h), dung lượng từng mục ở Home (du -sh *) và bộ nhớ RAM khả dụng (free -h).',
        hints: [
          { title: 'Hướng 1 (Bộ ba lệnh tài nguyên kèm -h)', body: 'Cờ <code>-h</code> đổi byte sang đơn vị dễ đọc cho cả <code>df</code>, <code>du</code> và <code>free</code>.' },
          { title: 'Hướng 2 (Kết hợp kiểm tra tiến trình)', body: 'Chạy thêm <code>ps aux</code> hoặc <code>pgrep -l sshd</code> để quan sát tiến trình hệ thống.' }
        ],
        answer: 'df -h && du -sh * && free -h',
        expectedOut: 'Filesystem   Size  Used Avail Use%\n/dev/sda1     20G  6.4G   14G  32%\nMem: 3.8Gi ... available 2.7Gi',
        explain: [
          '<code>df -h</code> xem tổng từng phân vùng; <code>du -sh *</code> tìm thư mục chiếm chỗ lớn nhất.',
          'Trong <code>free -h</code>, cột <code>available</code> phản ánh lượng RAM thực sự sẵn sàng cho ứng dụng mới.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bdf\b/.test(x); }) && h.some(function (x) { return /\bfree\b/.test(x); }); }
      },
      {
        id: 'd9_exam', diff: 'exam', title: 'Bài 9.2: Đọc nhật ký lỗi & khởi động lại dịch vụ nginx đang chết',
        desc: 'Xem nhật ký lỗi của nginx (journalctl -u nginx -p err), bật lại dịch vụ bằng sudo systemctl start nginx và kiểm tra bằng is-active.',
        hints: [
          { title: 'Hướng 1 (Log → Sudo Start → Is-active)', body: 'Đọc log lỗi bằng <code>journalctl -u nginx -p err</code> rồi dùng <code>sudo systemctl start nginx</code>.' },
          { title: 'Hướng 2 (Ghi nhớ start vs enable)', body: '<code>start</code> bật chạy ngay lúc này; <code>is-active</code> trả gọn chữ <code>active</code> hoặc <code>inactive</code>.' }
        ],
        answer: 'journalctl -u nginx -p err && sudo systemctl start nginx && systemctl is-active nginx',
        expectedOut: '... Service stopped unexpectedly\nactive',
        explain: [
          'Bật/tắt dịch vụ hệ thống đòi hỏi quyền quản trị <code>sudo</code>.',
          '<code>systemctl is-active nginx</code> trả mã thoát <code>0</code> khi đang chạy.'
        ],
        check: function (sh, h) { return !!(sh.services.nginx && sh.services.nginx.active) && h.some(function (x) { return /journalctl.*nginx/.test(x); }); }
      },
      {
        id: 'd9_hard', diff: 'hard', title: 'Bài 9.3: Săn lỗi trên toàn bộ log & kiểm tra tiến trình pgrep',
        desc: 'Tìm tất cả các dòng có chữ "fail" (không phân biệt hoa/thường) trong /var/log/messages, đếm tiến trình sshd bằng pgrep -c và kiểm tra cổng với ss -tuln.',
        hints: [
          { title: 'Hướng 1 (Kết hợp grep -i, pgrep -c và ss -tuln)', body: 'Dùng <code>grep -i fail /var/log/messages</code>, <code>pgrep -c sshd</code> và <code>ss -tuln</code>.' },
          { title: 'Hướng 2 (Bật nginx nếu muốn thấy cổng 80)', body: 'Sau khi <code>sudo systemctl start nginx</code>, kiểm tra <code>ss -tuln</code> sẽ thấy cả cổng <code>:22</code> và <code>:80</code>.' }
        ],
        answer: 'grep -i fail /var/log/messages && pgrep -c sshd && ss -tuln',
        expectedOut: '... bind() to 0.0.0.0:80 failed ...\n1\nLISTEN ... :22 ... :80',
        explain: [
          '<code>pgrep -c</code> tránh lỗi đếm thừa chính lệnh <code>grep</code> như khi dùng <code>ps aux | grep</code>.',
          'Kết hợp <code>grep</code> log + <code>pgrep</code> + <code>ss</code> là quy trình chẩn đoán máy chủ nhanh gọn.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /grep.*messages/.test(x); }) && h.some(function (x) { return /\bpgrep\b/.test(x); }); }
      }
    ],
    realLabs: [
      {
        title: 'Lab máy thật 9.1: Thực hành quản lý job nền (Ctrl+Z, jobs, bg, kill) & tín hiệu',
        goal: 'Tự kiểm soát tiến trình đang chạy trong Terminal mà không cần mở thêm cửa sổ mới.',
        cmds: 'sleep 120 &\njobs -l\npgrep -a sleep\nkill %1\njobs',
        verify: 'Thấy tiến trình sleep chạy nền với [1], pgrep -a hiện đúng PID, và lệnh kill %1 chấm dứt sạch tiến trình đó.'
      },
      {
        title: 'Lab máy thật 9.2: Kiểm tra systemd, journalctl & lập lịch crontab thử nghiệm',
        goal: 'Đọc nhật ký sshd từ lần boot gần nhất và tạo 1 lịch cron chạy mỗi phút ghi timestamp vào tệp log cá nhân.',
        cmds: 'systemctl status sshd --no-pager\njournalctl -u sshd -n 10 --no-pager\n(crontab -l 2>/dev/null; echo "* * * * * /usr/bin/date >> $HOME/cron_test.log") | crontab -\ncrontab -l\n# Đợi 1 phút rồi kiểm tra:\ncat ~/cron_test.log\n# Dọn sạch lịch thử nghiệm sau khi kiểm chứng:\ncrontab -l | grep -v cron_test.log | crontab -',
        verify: 'Sau 1 phút tệp ~/cron_test.log xuất hiện dòng ngày giờ mới tự động được cron ghi vào.'
      }
    ],
    quiz: [
      { q: 'Sự khác biệt giữa "sudo systemctl start nginx" và "sudo systemctl enable nginx" là gì?', o: ['Hai lệnh giống hệt nhau', '"start" bật chạy ngay lúc này, còn "enable" đăng ký tự khởi động mỗi khi máy bật nguồn (boot)', '"enable" dùng để cài đặt', '"start" không cần sudo'], a: 1, why: 'Dùng "sudo systemctl enable --now nginx" để làm cả hai cùng lúc.' },
      { q: 'Trong kết quả lệnh "free -h", cột nào cho biết lượng RAM thực sự sẵn sàng cấp cho ứng dụng mới?', o: ['free', 'available', 'shared', 'Swap'], a: 1, why: 'Linux mượn RAM rảnh làm buff/cache và sẽ trả lại ngay khi cần, nên cột available mới là con số thực tế.' },
      { q: 'Máy chủ báo đầy đĩa ("No space left on device"). Cặp lệnh nào tìm phân vùng đầy và thư mục chiếm dung lượng lớn nhất?', o: ['free -h và ps aux', 'df -h và du -sh *', 'ip a và ip route', 'ls -a và pwd'], a: 1, why: 'df -h xem tổng các phân vùng; du -sh * đo dung lượng từng thư mục/tệp.' },
      { q: 'Trong crontab, dòng "*/5 * * * * /home/an/check.sh" chạy khi nào?', o: ['5 giờ sáng mỗi ngày', 'Cứ mỗi 5 phút một lần', 'Ngày mùng 5 hằng tháng', 'Chạy 5 lần rồi dừng'], a: 1, why: 'Trường đầu tiên là Phút; */5 nghĩa là lặp lại mỗi 5 phút.' },
      { q: 'Để xem 50 dòng nhật ký mới nhất của riêng dịch vụ "sshd", bạn dùng lệnh nào?', o: ['journalctl -u sshd -n 50', 'systemctl log sshd 50', 'cat /etc/sshd -n 50', 'ps aux | sshd 50'], a: 0, why: '-u lọc theo unit dịch vụ, -n 50 lấy 50 dòng cuối.' },
      { q: 'Lệnh cài gói "nginx" trên CentOS 8+/Stream, Rocky Linux hoặc AlmaLinux là gì?', o: ['sudo apt install nginx', 'sudo dnf install nginx', 'sudo pacman -S nginx', 'sudo chmod install nginx'], a: 1, why: 'Họ Red Hat dùng dnf (hoặc yum trên CentOS 7 cũ).' },
      { q: 'Vì sao nên thử "kill 1234" trước khi dùng "kill -9 1234"?', o: ['kill 1234 nhanh hơn', 'kill 1234 (SIGTERM) cho phép chương trình kịp lưu dữ liệu và đóng kết nối an toàn, còn kill -9 (SIGKILL) ngắt đột ngột dễ hỏng dữ liệu đang ghi', 'kill -9 xóa luôn chương trình', 'kill 1234 không cần PID'], a: 1, why: 'Luôn dùng SIGTERM (15) trước; chỉ dùng SIGKILL (-9) khi tiến trình bị treo cứng.' },
      { q: 'Ưu điểm của "pgrep -c nginx" so với "ps aux | grep nginx | wc -l" là gì?', o: ['pgrep tự bật nginx', 'pgrep tìm thẳng theo tên tiến trình nên không đếm nhầm chính tiến trình "grep nginx"', 'pgrep xóa tiến trình trùng', 'Không khác nhau'], a: 1, why: 'ps aux | grep thường bị lẫn chính lệnh grep trong kết quả đếm.' }
    ]
  }
];
})();
