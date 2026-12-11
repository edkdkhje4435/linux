/* Nội dung bài học. Cấu trúc tham khảo từ giáo trình "Hệ điều hành Linux (CentOS)"
 * https://thayduy.github.io/he-dieu-hanh-linux/ — nội dung dưới đây được viết lại bằng lời riêng.
 * Bạn là chủ sở hữu: cứ sửa/thêm bài ngay trong file này. */
(function () {
  var SVG_LINUX_ARCH_TREE = '<div class="diagram-wrap"><svg viewBox="0 0 640 165" class="diagram-svg" aria-label="4 tầng kiến trúc Linux và cây thư mục gốc">' +
    '<rect x="10" y="10" width="275" height="32" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
    '<text x="147" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">4. Ứng dụng &amp; Shell (bash, gcc, nginx)</text>' +
    '<rect x="10" y="50" width="275" height="30" rx="6" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.5"/>' +
    '<text x="147" y="69" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">3. Thư viện chuẩn C (glibc / Syscall)</text>' +
    '<rect x="10" y="88" width="275" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
    '<text x="147" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">2. Linux Kernel (Process, RAM, VFS, Net)</text>' +
    '<rect x="10" y="128" width="275" height="28" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
    '<text x="147" y="146" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">1. Phần cứng (CPU, RAM, Ổ đĩa, Mạng)</text>' +
    '<line x1="295" y1="15" x2="295" y2="152" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
    '<rect x="315" y="14" width="315" height="140" rx="8" fill="#0f172a" stroke="#334155"/>' +
    '<text x="472" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#38bdf8">Cây thư mục chuẩn bắt đầu từ gốc /</text>' +
    '<text x="332" y="60" font-size="11.5" font-family="monospace" fill="#f8fafc">/ (Gốc) ──┬── /home/hocvien (~)  Nhà người dùng</text>' +
    '<text x="332" y="82" font-size="11.5" font-family="monospace" fill="#cbd5e1">          ├── /etc/              Cấu hình (.conf)</text>' +
    '<text x="332" y="104" font-size="11.5" font-family="monospace" fill="#cbd5e1">          ├── /var/log/          Nhật ký hệ thống</text>' +
    '<text x="332" y="126" font-size="11.5" font-family="monospace" fill="#cbd5e1">          ├── /usr/bin/          Chương trình cài đặt</text>' +
    '<text x="332" y="146" font-size="11.5" font-family="monospace" fill="#86efac">          └── /tmp/              File tạm dùng chung</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 1: 4 tầng vận hành từ Phần cứng tới Shell và bản đồ 5 nhánh cốt lõi dưới gốc /</div></div>';

  var SVG_PIPE_STREAMS = '<div class="diagram-wrap"><svg viewBox="0 0 640 135" class="diagram-svg" aria-label="Sơ đồ 3 luồng chuẩn stdin stdout stderr và Pipe">' +
    '<rect x="10" y="48" width="115" height="42" rx="7" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
    '<text x="67" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">0: stdin</text>' +
    '<text x="67" y="81" text-anchor="middle" font-size="10.5" fill="#334155">(Bàn phím / &lt;)</text>' +
    '<line x1="125" y1="69" x2="170" y2="69" stroke="#0284c7" stroke-width="2"/>' +
    '<polygon points="170,64 179,69 170,74" fill="#0284c7"/>' +
    '<rect x="180" y="42" width="145" height="54" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
    '<text x="252" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#38bdf8">Câu lệnh Linux</text>' +
    '<text x="252" y="83" text-anchor="middle" font-size="10.5" fill="#cbd5e1">vd: grep, find, ls</text>' +
    '<line x1="325" y1="54" x2="395" y2="34" stroke="#16a34a" stroke-width="2"/>' +
    '<polygon points="393,29 403,32 396,39" fill="#16a34a"/>' +
    '<rect x="405" y="10" width="225" height="48" rx="7" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>' +
    '<text x="517" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#14532d">1: stdout (Kết quả đúng)</text>' +
    '<text x="517" y="47" text-anchor="middle" font-size="10.5" fill="#166534">&gt; ghi đè | &gt;&gt; nối thêm | | sang lệnh sau</text>' +
    '<line x1="325" y1="84" x2="395" y2="102" stroke="#dc2626" stroke-width="2"/>' +
    '<polygon points="396,97 403,104 393,107" fill="#dc2626"/>' +
    '<rect x="405" y="78" width="225" height="48" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>' +
    '<text x="517" y="98" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7f1d1d">2: stderr (Thông báo lỗi)</text>' +
    '<text x="517" y="115" text-anchor="middle" font-size="10.5" fill="#991b1b">2&gt;/dev/null ẩn lỗi | 2&gt;&amp;1 gộp vào stdout</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 2: Phân tách 3 luồng chuẩn 0 (stdin), 1 (stdout), 2 (stderr) trong mọi lệnh Linux</div></div>';

  var SVG_PERM_BREAKDOWN = '<div class="diagram-wrap"><svg viewBox="0 0 640 130" class="diagram-svg" aria-label="Sơ đồ giải phẫu chuỗi quyền 10 ký tự ls -l">' +
    '<rect x="14" y="18" width="50" height="40" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
    '<text x="39" y="43" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#0f172a">-</text>' +
    '<text x="39" y="76" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">Loại</text>' +
    '<text x="39" y="92" text-anchor="middle" font-size="10" fill="#64748b">- / d / l</text>' +
    '<rect x="78" y="18" width="160" height="40" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>' +
    '<text x="158" y="43" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#14532d">r w x (7)</text>' +
    '<text x="158" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">User (u) – Chủ file</text>' +
    '<text x="158" y="92" text-anchor="middle" font-size="10" fill="#166534">r=4 + w=2 + x=1 = 7</text>' +
    '<rect x="252" y="18" width="160" height="40" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>' +
    '<text x="332" y="43" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#1e3a8a">r - x (5)</text>' +
    '<text x="332" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">Group (g) – Nhóm</text>' +
    '<text x="332" y="92" text-anchor="middle" font-size="10" fill="#1e40af">r=4 + -=0 + x=1 = 5</text>' +
    '<rect x="426" y="18" width="198" height="40" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
    '<text x="525" y="43" text-anchor="middle" font-size="16" font-weight="700" font-family="monospace" fill="#78350f">r - - (4)</text>' +
    '<text x="525" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">Others (o) – Người khác</text>' +
    '<text x="525" y="92" text-anchor="middle" font-size="10" fill="#92400e">r=4 + -=0 + -=0 = 4</text>' +
    '<text x="320" y="118" text-anchor="middle" font-size="11" font-weight="600" fill="#0284c7">Gộp số: chmod 754 file | Quyền đặc biệt đứng đầu: SUID=4, SGID=2, Sticky=1 (vd: 1777)</text>' +
    '</svg><div class="diagram-cap">Sơ đồ 3: Giải phẫu 10 ký tự phân quyền trong ls -l và quy đổi bát phân 4-2-1</div></div>';

  var SVG_GCC_MUTEX = '<div class="diagram-wrap"><svg viewBox="0 0 640 140" class="diagram-svg" aria-label="4 bước biên dịch gcc và Mutex bảo vệ biến dùng chung">' +
    '<rect x="10" y="12" width="115" height="36" rx="6" fill="#e0f2fe" stroke="#0284c7"/><text x="67" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">1. -E (.c → .i)</text>' +
    '<text x="137" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="150" y="12" width="120" height="36" rx="6" fill="#eef2ff" stroke="#4f46e5"/><text x="210" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">2. -S (.i → .s)</text>' +
    '<text x="282" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="295" y="12" width="125" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="357" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">3. -c (.s → .o)</text>' +
    '<text x="432" y="34" font-size="13" fill="#64748b">→</text>' +
    '<rect x="445" y="12" width="185" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="537" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#14532d">4. Link (-pthread) → ELF</text>' +
    '<rect x="25" y="68" width="145" height="54" rx="7" fill="#0f172a" stroke="#38bdf8"/><text x="97" y="91" text-anchor="middle" font-size="11.5" font-weight="700" fill="#38bdf8">Thread 1</text><text x="97" y="108" text-anchor="middle" font-size="10" fill="#cbd5e1">lock() → dem++ → unlock()</text>' +
    '<rect x="245" y="68" width="150" height="54" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/><text x="320" y="90" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7f1d1d">🔒 Mutex (Chìa khóa)</text><text x="320" y="108" text-anchor="middle" font-size="10.5" fill="#991b1b">Biến chung: dem = 200000</text>' +
    '<rect x="470" y="68" width="145" height="54" rx="7" fill="#0f172a" stroke="#38bdf8"/><text x="542" y="91" text-anchor="middle" font-size="11.5" font-weight="700" fill="#38bdf8">Thread 2</text><text x="542" y="108" text-anchor="middle" font-size="10" fill="#cbd5e1">đợi tới lượt → dem++</text>' +
    '<line x1="170" y1="95" x2="245" y2="95" stroke="#16a34a" stroke-width="2"/><line x1="395" y1="95" x2="470" y2="95" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>' +
    '</svg><div class="diagram-cap">Sơ đồ 4: Chuỗi biên dịch gcc 4 bước (trên) &amp; Mutex ngăn Race Condition giữa 2 luồng (dưới)</div></div>';

window.LESSONS = [
  {
    id: 'gioi-thieu', title: 'Linux là gì? Vì sao nên học?', minutes: 15, level: 'Nhập môn', src: 'Chương 1',
    summary: 'Hiểu Linux, kernel, distro, mã nguồn mở, cây thư mục / và cách chuẩn bị máy thực hành an toàn.',
    analogy: 'Hãy tưởng tượng máy tính như một chiếc ô tô: <b>Linux Kernel</b> là khối động cơ giấu dưới nắp ca-pô điều khiển bánh xe (CPU, RAM, ổ đĩa), còn <b>Ubuntu hay CentOS/Rocky</b> là chiếc xe hoàn chỉnh có vô-lăng và bảng điều khiển để bạn ngồi vào lái mỗi ngày.',
    body: `
<h3>1. Linux thực chất là gì? (Phân biệt Kernel và Distro)</h3>
<p>Nhiều người gọi chung hệ điều hành là "Linux", nhưng chính xác thì:</p>
<ul>
<li><b>Linux Kernel (Nhân hệ điều hành):</b> giống như <b>động cơ ô tô</b>. Nó là phần lõi nằm sâu bên dưới, làm nhiệm vụ nói chuyện trực tiếp với phần cứng: chia sẻ CPU, cấp phát RAM, đọc/ghi ổ đĩa, điều khiển card mạng. Bạn không thể lái một cái động cơ rời.</li>
<li><b>Bản phân phối (Distribution / Distro):</b> giống như <b>chiếc ô tô hoàn chỉnh</b>. Khi người ta lắp <i>Linux Kernel</i> vào cùng với vỏ xe, vô-lăng, bảng điều khiển (gồm trình dòng lệnh <code>bash</code>, các công cụ hệ thống GNU, trình cài đặt phần mềm, giao diện...), ta được một <b>Distro</b> hoàn chỉnh để cài lên máy tính: <b>Ubuntu, Debian, Fedora, CentOS, Rocky Linux, AlmaLinux</b>.</li>
</ul>
<div class="tip"><b>Tư duy chọn Distro:</b> Đừng mất thời gian hỏi "Linux nào tốt nhất?". Các câu lệnh cốt lõi (<code>ls</code>, <code>cd</code>, <code>cp</code>, <code>chmod</code>, <code>grep</code>...) giống nhau đến 95% trên mọi bản Linux! Chúng chỉ khác nhau chủ yếu ở <b>công cụ cài đặt phần mềm</b>:
<br>• Nhánh <b>Red Hat (CentOS / Rocky Linux / AlmaLinux / RHEL)</b>: rất phổ biến ở máy chủ doanh nghiệp, dùng lệnh <code>dnf</code> (hoặc <code>yum</code>) để cài gói đuôi <code>.rpm</code>.
<br>• Nhánh <b>Debian (Ubuntu / Debian / Linux Mint)</b>: rất phổ biến trên máy cá nhân và đám mây, dùng lệnh <code>apt</code> để cài gói đuôi <code>.deb</code>.</div>

<h3>2. Mã nguồn mở (Open Source) nghĩa là gì?</h3>
<ul>
<li>Bạn được quyền <b>xem toàn bộ mã nguồn</b> tạo nên hệ điều hành, <b>chạy</b> cho mọi mục đích (cá nhân hay thương mại), <b>tự sửa đổi</b> và <b>phân phối lại</b> (theo giấy phép như GPL, MIT, Apache).</li>
<li>"Miễn phí" chỉ là hệ quả thường gặp; <b>quyền tự do kiểm soát phần mềm và không bị khóa chặt vào một hãng</b> mới là điểm cốt lõi khiến hầu hết máy chủ Internet, đám mây (AWS, Google Cloud), container Docker và điện thoại Android đều chạy trên nhân Linux.</li>
</ul>

<h3>3. Linux khác Windows ở điểm nào quan trọng nhất?</h3>
<table>
<tr><th>Khía cạnh</th><th>Windows</th><th>Linux</th><th>Ví dụ thực tế bạn sẽ gặp</th></tr>
<tr><td><b>Cấu trúc ổ đĩa</b></td><td>Chia thành <code>C:\\</code>, <code>D:\\</code></td><td>Một cây thư mục duy nhất bắt đầu từ gốc <code>/</code></td><td>Đường dẫn trên Linux dùng dấu gạch chéo xuôi: <code>/home/hocvien/ghichu.txt</code></td></tr>
<tr><td><b>Chữ HOA / thường</b></td><td>Không phân biệt</td><td><b>Phân biệt tuyệt đối</b></td><td><code>BaoCao.txt</code> và <code>baocao.txt</code> là <b>2 file hoàn toàn khác nhau</b> có thể nằm cạnh nhau!</td></tr>
<tr><td><b>Quyền quản trị</b></td><td>Administrator</td><td><code>root</code> (siêu quản trị) / <code>sudo</code></td><td>Bình thường bạn dùng tài khoản thường; khi cần cài phần mềm mới thêm chữ <code>sudo</code> ở đầu lệnh.</td></tr>
<tr><td><b>Cài phần mềm</b></td><td>Tải file <code>.exe</code> trên mạng về bấm Next</td><td>Tải tự động từ kho chính thức (repo) bằng 1 dòng lệnh</td><td>Gõ <code>sudo dnf install nginx</code> (Rocky) hoặc <code>sudo apt install nginx</code> (Ubuntu).</td></tr>
<tr><td><b>Cấu hình hệ thống</b></td><td>Registry, hộp thoại tích chọn</td><td>Tất cả đều là <b>file văn bản</b> nằm trong <code>/etc</code></td><td>Muốn đổi cấu hình web hay SSH, bạn chỉ cần mở file văn bản trong <code>/etc</code> ra sửa.</td></tr>
</table>

<h3>4. Cây thư mục Linux – 7 địa danh bạn cần nhớ mặt</h3>
<p>Trên Linux, mọi thứ đều bắt đầu từ thư mục gốc <code>/</code> (đọc là <i>root slash</i>). Hãy hình dung <code>/</code> như gốc của một cái cây lớn:</p>
<pre><code>/                 ← Thư mục gốc (tất cả ổ đĩa, thư mục đều nằm dưới gốc này)
├── home/         ← Khu nhà ở của người dùng thường (ví dụ: /home/hocvien, viết tắt là ~)
├── etc/          ← Phòng điều khiển: chứa toàn bộ file cấu hình hệ thống (hostname, mạng, ssh, nginx...)
├── var/          ← Nơi dữ liệu thay đổi liên tục: đặc biệt là nhật ký hệ thống nằm ở /var/log
├── usr/          ← Chứa các phần mềm và thư viện đã cài đặt (/usr/bin)
├── bin/, sbin/   ← Chứa các câu lệnh thiết yếu nhất (ls, cp, cat, mkdir...)
├── tmp/          ← Thư mục nháp (chứa file tạm, thường tự xóa khi khởi động lại máy)
└── root/         ← Nhà riêng của siêu quản trị viên root (khác với gốc / nhé!)</code></pre>
` + SVG_LINUX_ARCH_TREE + `

<h3>5. Chuẩn bị môi trường thực hành an toàn</h3>
<ol>
<li><b>Ngay trên trang web này (Bắt đầu ngay không cần cài đặt):</b> Chuyển sang tab <b>2. Terminal gõ thử</b> hoặc vào <a href="#/practice">Phòng luyện tập</a> để gõ lệnh trên Terminal mô phỏng – an toàn tuyệt đối 100%, không thể làm hỏng máy tính của bạn.</li>
<li><b>WSL2 trên Windows 10/11 (Nhẹ, thật):</b> Mở PowerShell bằng quyền Admin, gõ <code>wsl --install</code> rồi khởi động lại máy là có ngay một hệ thống Linux thật chạy song song trong Windows.</li>
<li><b>Máy ảo VirtualBox / VMware (Chuẩn nhất để luyện quản trị hệ thống):</b> Cài Rocky Linux hoặc Ubuntu lên máy ảo. <b>Mẹo sống còn:</b> Trước khi thử bất kỳ lệnh xóa hay sửa cấu hình hệ thống nào, hãy bấm chụp <b>Snapshot</b> (ảnh chụp trạng thái máy ảo) – nếu làm hỏng máy, chỉ mất 5 giây bấm Restore là máy sống lại nguyên vẹn!</li>
</ol>
<div class="warn"><b>Quy tắc vàng cho người mới:</b> Luôn đăng nhập bằng tài khoản người dùng thường và dùng <code>sudo</code> khi cần quyền quản trị; không đăng nhập trực tiếp bằng tài khoản <code>root</code> để làm việc hằng ngày.</div>

<h3>6. Bốn quyền tự do Open Source, Kiến trúc Kernel &amp; Chuỗi khởi động (Chuẩn Chương 1)</h3>
<ul>
<li><b>4 quyền tự do theo chuẩn GNU (Số 0 → 3):</b> (0) <i>Chạy</i> chương trình cho mọi mục đích; (1) <i>Nghiên cứu &amp; sửa đổi</i> mã nguồn; (2) <i>Phân phối lại</i> bản sao gốc; (3) <i>Phân phối</i> phiên bản bạn đã sửa cho cộng đồng.</li>
<li><b>Nhóm giấy phép hay gặp:</b> <b>GPL (Copyleft)</b> buộc mã sửa đổi phân phối ra cũng phải mở nguồn theo GPL (Kernel Linux dùng GPLv2); còn <b>MIT / BSD / Apache 2.0 (Permissive)</b> cho phép nhúng cả vào sản phẩm thương mại đóng miễn giữ ghi công.</li>
<li><b>User mode vs Kernel mode:</b> Chương trình bạn mở chạy ở <i>User mode</i> (bị cô lập an toàn; hỏng chỉ tắt app đó). Để đọc đĩa hay gửi gói mạng, app phải xin qua <b>System Call</b> xuống <i>Kernel mode</i>. <b>6 phân hệ cốt lõi của Kernel:</b> Quản lý tiến trình, Quản lý bộ nhớ (RAM/ảo), Hệ thống tập tin ảo (VFS), Ngăn xếp mạng, Trình điều khiển thiết bị (Drivers) và Giao tiếp liên tiến trình (IPC).</li>
<li><b>Chuỗi bật máy &amp; Khái niệm cài máy ảo:</b> Nguồn điện → <b>BIOS/UEFI</b> kiểm tra phần cứng → bộ nạp khởi động <b>GRUB</b> chọn Kernel → nạp <b>Kernel + initramfs</b> → khởi chạy tiến trình số 1 <b><code>systemd</code></b> mở dịch vụ &amp; màn hình đăng nhập. Trước khi cài máy ảo từ file ảnh <code>.iso</code>, luôn kiểm tra mã băm <code>sha256sum</code>; phân vùng <b>Swap</b> đóng vai trò RAM phụ trên đĩa; và mọi ổ đĩa phụ phải được <b>mount</b> vào một thư mục trên cây <code>/</code> mới đọc/ghi được.</li>
<li><b>Inode, Journal &amp; Filesystem trên CentOS:</b> Mỗi file gồm <b>Superblock</b> (thông tin tổng phân vùng), <b>Inode</b> (siêu dữ liệu: quyền, chủ sở hữu, kích thước, con trỏ tới dữ liệu — <i>không</i> chứa tên file!) và <b>Data block</b> (nội dung). Nhờ có <b>Journal (nhật ký ghi trước)</b> ở <code>ext3/ext4</code> và <b>XFS</b> (mặc định trên CentOS 7/8/9, Rocky Linux), hệ thống phục hồi cực nhanh khi mất điện đột ngột.</li>
</ul>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 1:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> ngay phía trên để chạy 3 lệnh khám phá thư mục gốc <code>/</code>, <code>/etc</code> và <code>/var/log</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b> (đạt 8/8 bài học tự động đánh dấu hoàn thành ✓).</div>`,
    lab: {
      intro: 'Chạm tay vào Terminal lần đầu! Hãy gõ từng lệnh dưới đây rồi nhấn Enter để quan sát cây thư mục Linux:',
      steps: [
        { cmd: 'ls /', label: 'Liệt kê các thư mục nằm ngay dưới gốc / (etc, home, tmp, var).', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\//.test(x); }); } },
        { cmd: 'cat /etc/hostname', label: 'Đọc file cấu hình tên máy nằm trong /etc.', check: function (sh, h) { return h.some(function (x) { return /\bcat\b.*\/etc\/hostname/.test(x); }); } },
        { cmd: 'ls /var/log', label: 'Xem nơi chứa các file nhật ký (log) của hệ thống.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\/var\/log/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd1_easy', diff: 'easy', title: 'Bài 1.1: Khám phá thư mục gốc / và thông tin Kernel',
        desc: 'Liệt kê các thư mục cấp cao nhất ngay dưới / và kiểm tra tên nhân (Kernel) đang chạy bằng lệnh uname -a.',
        hints: [
          { title: 'Hướng 1 (Chạy lần lượt từng lệnh)', body: 'Liệt kê gốc bằng lệnh <code>ls</code> kèm đối số <code>/</code>, sau đó gõ lệnh xem thông tin hệ thống kèm cờ hiển thị tất cả <code>-a</code>.' },
          { title: 'Hướng 2 (Ghép nối một dòng bằng &&)', body: 'Dùng toán tử <code>&&</code> để chạy nối hai lệnh định vị gốc và kiểm tra kernel trên cùng một dòng Enter.' }
        ],
        answer: 'ls / && uname -a',
        expectedOut: 'etc  home  tmp  var\nLinux linux-lab 6.1.0 #1 SMP x86_64 GNU/Linux',
        explain: [
          '<code>ls /</code> liệt kê toàn bộ cây thư mục cấp 1 tính từ gốc hệ thống (khác với <code>ls</code> không đối số chỉ xem thư mục nhà).',
          '<code>uname -a</code> (<i>all</i>) in đầy đủ tên nhân Linux, hostname, phiên bản kernel <code>6.1.0</code> và kiến trúc CPU <code>x86_64</code>.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*\//.test(x); }) && h.some(function (x) { return /\buname\b/.test(x); }); }
      },
      {
        id: 'd1_exam', diff: 'exam', title: 'Bài 1.2: Đọc nhanh cấu hình mạng & tên máy trong /etc',
        desc: 'Mở xem đồng thời nội dung tệp /etc/hostname và /etc/hosts (cấu hình tên máy & ánh xạ IP cục bộ).',
        hints: [
          { title: 'Hướng 1 (Truyền nhiều đối số cho một lệnh cat)', body: 'Lệnh <code>cat</code> cho phép nối liên tiếp nhiều đường dẫn file cách nhau bằng dấu cách trong một lần gọi.' },
          { title: 'Hướng 2 (Đọc tách từng file)', body: 'Kiểm tra từng file cấu hình trong <code>/etc</code> bằng 2 lệnh <code>cat</code> riêng biệt.' }
        ],
        answer: 'cat /etc/hostname /etc/hosts',
        expectedOut: 'linux-lab\n127.0.0.1   localhost\n192.168.1.50 linux-lab',
        explain: [
          'Đường dẫn bắt đầu bằng <code>/etc/...</code> là đường dẫn tuyệt đối nên chạy đúng bất kể bạn đang đứng ở thư mục nào.',
          '<code>/etc/hostname</code> lưu tên định danh máy, còn <code>/etc/hosts</code> ánh xạ tĩnh địa chỉ IP với tên máy trước khi cần hỏi DNS.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /hostname/.test(x); }) && h.some(function (x) { return /hosts/.test(x); }); }
      },
      {
        id: 'd1_hard', diff: 'hard', title: 'Bài 1.3: Điều tra nhật ký hệ thống & danh bạ tài khoản',
        desc: 'Xem chi tiết các file log nằm trong /var/log bằng ls -l và đọc 5 dòng đầu của file /etc/passwd.',
        hints: [
          { title: 'Hướng 1 (Kiểm tra log + giới hạn dòng đọc)', body: 'Truyền cờ định dạng dài vào <code>ls</code> cho đường dẫn <code>/var/log</code>, sau đó dùng lệnh cắt phần đầu file với <code>-n 5</code>.' },
          { title: 'Hướng 2 (Dùng cat kết hợp pipe)', body: 'Sau khi <code>ls -l /var/log</code>, có thể dùng <code>cat /etc/passwd | head -n 5</code> thay cho đọc trực tiếp.' }
        ],
        answer: 'ls -l /var/log && head -n 5 /etc/passwd',
        expectedOut: 'total 12\n-rw-r--r-- 1 hocvien hocvien ... messages\nroot:x:0:0:root:/root:/bin/bash\n...',
        explain: [
          '<code>ls -l /var/log</code> cho biết kích thước và thời gian sửa đổi của các tệp nhật ký lỗi hệ thống (<code>messages</code>, <code>secure.log</code>).',
          '<code>head -n 5 /etc/passwd</code> chỉ lấy 5 dòng đầu giúp xem nhanh cấu trúc danh bạ tài khoản mà không làm trôi màn hình.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /ls\s+.*-.*l.*\/var\/log/.test(x); }) && h.some(function (x) { return /\/etc\/passwd/.test(x); }); }
      }
    ],
    quiz: [
      { q: 'Thành phần nào chính xác là "Linux" theo nghĩa hẹp kỹ thuật?', o: ['Toàn bộ hệ điều hành gồm giao diện và phần mềm văn phòng', 'Kernel (nhân hệ điều hành) quản lý phần cứng', 'Trình duyệt web mã nguồn mở', 'Một ngôn ngữ lập trình'], a: 1, why: 'Linux chính xác là Kernel (nhân); khi ghép Kernel với bộ công cụ GNU, shell, trình quản lý gói... ta mới có một bản phân phối (Distro) như Ubuntu hay Rocky Linux.' },
      { q: 'Trên Linux, hai tên file "BaoCao.txt" và "baocao.txt" trong cùng một thư mục được hiểu là:', o: ['Cùng một file (ghi đè lên nhau)', 'Hai file hoàn toàn khác nhau', 'Tên không hợp lệ trên Linux', 'Chỉ khác nhau khi chạy trên máy chủ'], a: 1, why: 'Khác với Windows, hệ thống tập tin của Linux phân biệt chữ HOA và chữ thường tuyệt đối.' },
      { q: 'Linux quản lý đường dẫn ổ đĩa và thư mục như thế nào?', o: ['Chia thành các ổ C:, D:, E: giống Windows', 'Một cây thư mục duy nhất bắt đầu từ gốc /', 'Mỗi phần mềm nằm trên một cây riêng biệt', 'Chỉ có thư mục Desktop và My Documents'], a: 1, why: 'Mọi thư mục, tập tin và thiết bị lưu trữ trên Linux đều được gắn (mount) vào một cây thư mục duy nhất bắt đầu từ gốc "/".' },
      { q: 'Trong cây thư mục Linux, các file cấu hình của hệ thống và dịch vụ (như cấu hình mạng, SSH, Nginx) nằm ở đâu?', o: ['/home', '/tmp', '/etc', '/var/log'], a: 2, why: 'Thư mục /etc là nơi chứa toàn bộ các file văn bản cấu hình của hệ thống và các dịch vụ.' },
      { q: 'Khi một dịch vụ bị lỗi, quản trị viên thường vào thư mục nào để đọc các file nhật ký (log) của hệ thống?', o: ['/var/log', '/usr/bin', '/home/log', '/root'], a: 0, why: 'Thư mục /var/log là nơi lưu trữ các tập tin nhật ký hoạt động và báo lỗi của hệ thống.' },
      { q: 'Sự khác biệt phổ biến nhất khi sử dụng dòng lệnh giữa nhánh Red Hat (CentOS/Rocky/Alma) và nhánh Debian (Ubuntu) là gì?', o: ['Lệnh ls và cd viết hoàn toàn khác nhau', 'Trình quản lý gói cài đặt phần mềm (dnf/yum so với apt)', 'Ubuntu không có thư mục /etc', 'Rocky Linux không phân biệt chữ hoa/thường'], a: 1, why: 'Các lệnh cơ bản gần như giống hệt nhau; điểm khác biệt chính là trình quản lý gói: họ Red Hat dùng dnf/yum (.rpm), còn họ Debian/Ubuntu dùng apt (.deb).' },
      { q: 'Ký hiệu "~" (dấu ngã) trên Linux là viết tắt của thư mục nào?', o: ['Thư mục gốc /', 'Thư mục cá nhân của người dùng hiện tại (ví dụ /home/hocvien)', 'Thư mục chứa file tạm /tmp', 'Thư mục cấu hình /etc'], a: 1, why: 'Dấu "~" luôn đại diện cho thư mục nhà (Home directory) của tài khoản bạn đang đăng nhập.' },
      { q: 'Cách an toàn nhất khi bạn muốn thử nghiệm một câu lệnh nguy hiểm hoặc chỉnh sửa sâu hệ thống trong lúc học là gì?', o: ['Chạy thẳng trên máy tính chính bằng tài khoản root', 'Thử trên Terminal mô phỏng hoặc chụp Snapshot trên máy ảo trước khi chạy', 'Tắt phần mềm diệt virus rồi chạy', 'Thêm chữ force vào mọi câu lệnh'], a: 1, why: 'Terminal mô phỏng không ảnh hưởng máy thật, còn Snapshot trên máy ảo giúp bạn khôi phục lại trạng thái máy chỉ trong vài giây nếu lỡ làm hỏng.' },
      { q: 'Trong quá trình khởi động Linux chuẩn hiện đại, trình nạp khởi động (Bootloader) tên là gì và tiến trình đầu tiên (PID 1) được Kernel gọi chạy sau đó là gì?', o: ['cmd.exe và explorer.exe', 'GRUB nạp Kernel/initramfs, sau đó chạy tiến trình systemd (PID 1)', 'apt và bash', 'mount và swap'], a: 1, why: 'Chuỗi khởi động chuẩn: BIOS/UEFI -> GRUB -> Kernel + initramfs -> systemd (PID 1) chịu trách nhiệm bật toàn bộ dịch vụ hệ thống.' },
      { q: 'Vì sao các bản CentOS / Rocky Linux / RHEL hiện đại mặc định dùng hệ thống tập tin XFS hoặc ext4 (đều có Journal)?', o: ['Vì không phân biệt chữ HOA và thường', 'Nhờ cơ chế Journal (ghi nháp giao dịch trước khi ghi chính thức), hệ thống tránh hỏng cấu trúc đĩa và phục hồi rất nhanh khi mất điện đột ngột', 'Vì không cần gắn (mount) vào cây thư mục /', 'Để chạy trực tiếp file .exe của Windows'], a: 1, why: 'Cả ext4 và XFS đều là journaling filesystem; riêng XFS xử lý rất tốt file dung lượng lớn và khối lượng I/O cao trên máy chủ CentOS/RHEL.' }
    ]
  },

  {
    id: 'terminal', title: 'Terminal & cấu trúc một dòng lệnh', minutes: 20, level: 'Nhập môn', src: 'Chương 2 (2.0)',
    summary: 'Đọc dấu nhắc prompt, hiểu rõ tùy chọn (-l, -a) thay đổi kết quả thế nào, ví dụ thực tế phím Tab, ↑/↓, Ctrl+C.',
    analogy: 'Coi <b>Terminal</b> như cái loa và bàn phím, còn <b>Shell (bash)</b> như người phiên dịch thông minh đứng giữa: câu lệnh theo đúng cú pháp <code>Động_từ (Lệnh) + Trạng_từ (-l, -a) + Tân_ngữ (tên file)</code>.',
    body: `
<h3>1. Phân biệt Terminal, Shell và Lệnh</h3>
<ul>
<li><b>Terminal (Thiết bị đầu cuối):</b> là <b>cửa sổ ứng dụng</b> màu đen bạn mở lên để gõ chữ và nhìn kết quả. Bản thân Terminal không hiểu lệnh – nó chỉ nhận phím bạn gõ và hiển thị chữ lên màn hình.</li>
<li><b>Shell (Vỏ bọc – phổ biến nhất là <code>bash</code>):</b> là <b>bộ thông dịch chạy bên trong Terminal</b>. Khi bạn nhấn Enter, Shell đọc dòng chữ bạn vừa gõ, kiểm tra cú pháp, gọi chương trình tương ứng chạy rồi trả kết quả ra màn hình.</li>
<li><b>Lệnh (Command):</b> là yêu cầu cụ thể bạn ra cho máy, ví dụ <code>pwd</code> (cho biết đang đứng ở đâu) hay <code>ls</code> (liệt kê danh sách file).</li>
</ul>

<h3>2. Đọc hiểu dấu nhắc (Prompt) trên màn hình</h3>
<p>Trước khi bạn gõ bất cứ chữ gì, Terminal luôn hiện sẵn một dòng gọi là <b>dấu nhắc (Prompt)</b>. Dòng này cực kỳ hữu ích vì nó báo cho bạn biết 4 thông tin:</p>
<pre><code>hocvien@linux-lab:~$
│        │         │ └─ Dấu $ = tài khoản thường (nếu hiện dấu # nghĩa là bạn đang là siêu quản trị root!)
│        │         └─── Đang đứng ở thư mục nào (~ nghĩa là đang ở nhà /home/hocvien)
│        └───────────── Tên máy tính / máy chủ (hostname: linux-lab)
└────────────────────── Tên tài khoản đang đăng nhập (hocvien)</code></pre>
<p>Ví dụ: Khi bạn di chuyển vào thư mục <code>Documents</code>, dấu nhắc sẽ tự động đổi thành <code>hocvien@linux-lab:~/Documents$</code> để bạn luôn biết mình đang đứng ở đâu.</p>

<h3>3. Giải phẫu một dòng lệnh: Lệnh – Tùy chọn – Đối số</h3>
<p>Mọi câu lệnh Linux đều tuân theo công thức 3 phần:</p>
<pre><code>ls     -l     Documents
│      │      └─ 3. ĐỐI SỐ (Argument): Tác động lên cái gì? (ở đây là thư mục Documents)
│      └──────── 2. TÙY CHỌN (Option / Flag): Chạy theo chế độ nào? (bắt đầu bằng dấu -)
└─────────────── 1. TÊN LỆNH (Command): Muốn làm hành động gì? (ls = list = liệt kê)</code></pre>

<details class="sec-fold" open>
<summary>🔍 Bấm để xem: So sánh 5 trường hợp màn hình thực tế khi thêm tùy chọn (-l, -a, -la)</summary>
<div class="sec-content">
<p>Hãy tưởng tượng <b>Tên lệnh (<code>ls</code>)</b> là chiếc quạt máy, còn <b>Tùy chọn (<code>-l</code>, <code>-a</code>)</b> là các nút bấm chế độ. Cùng là hành động "liệt kê file" (<code>ls</code>), nhưng khi gắn thêm tùy chọn, <b>kết quả hiển thị ra màn hình sẽ thay đổi hẳn</b>:</p>
<pre><code># 1. Gõ lệnh trần (chỉ hiện tên file ngang hàng, giấu file ẩn)
hocvien@linux-lab:~$ ls
Documents  Downloads  ghichu.txt

# 2. Thêm -l (long = dạng chi tiết: hiện rõ Quyền rwx, Chủ sở hữu, Dung lượng byte, Ngày sửa)
hocvien@linux-lab:~$ ls -l
total 12
drwxr-xr-x 1 hocvien hocvien  4096 Nov  2 12:00 Documents
drwxr-xr-x 1 hocvien hocvien  4096 Nov  2 12:00 Downloads
-rw-r--r-- 1 hocvien hocvien    45 Nov  2 12:00 ghichu.txt

# 3. Thêm -a (all = tất cả: hiện thêm cả file ẩn bắt đầu bằng dấu chấm như .cauhinh)
hocvien@linux-lab:~$ ls -a
.  ..  .cauhinh  Documents  Downloads  ghichu.txt

# 4. Gộp thành -la: vừa hiện file ẩn (-a), vừa in chi tiết từng dòng (-l)
hocvien@linux-lab:~$ ls -la

# 5. Thêm đối số Documents (ls -l Documents): xem chi tiết bên trong Documents
hocvien@linux-lab:~$ ls -l Documents
total 4
-rw-r--r-- 1 hocvien hocvien    15 Nov  2 12:00 baocao.txt</code></pre>
<div class="tip"><b>Mẹo nhớ cực dễ:</b> Các tùy chọn là chữ cái đầu tiếng Anh: <code>-l</code> = <b>l</b>ong &nbsp;|&nbsp; <code>-a</code> = <b>a</b>ll &nbsp;|&nbsp; <code>-h</code> = <b>h</b>uman-readable &nbsp;|&nbsp; <code>-r</code> = <b>r</b>ecursive &nbsp;|&nbsp; <code>-n</code> = <b>n</b>umber.</div>
</div>
</details>

<h3>4. Ba phím cứu hộ – Kịch bản gõ thực tế trên Terminal</h3>
<p>Dân chuyên nghiệp dùng 3 phím này để gõ nhanh gấp 5 lần và không bao giờ sợ sai chính tả:</p>

<details class="sec-fold" open>
<summary>⌨️ Bấm để xem: Kịch bản dùng phím Tab, mũi tên ↑ và Ctrl+C</summary>
<div class="sec-content">
<h4>① Phím <kbd>Tab</kbd>: Tự động điền nốt tên lệnh / tên file</h4>
<pre><code># KỊCH BẢN A: Có duy nhất 1 tên khớp → Bấm Tab 1 lần là tự điền xong!
# Muốn đọc "ghichu.txt", chỉ cần gõ "cat ghi" rồi bấm [Tab]:
hocvien@linux-lab:~$ cat ghi[Tab]  → tự biến thành →  hocvien@linux-lab:~$ cat ghichu.txt

# KỊCH BẢN B: Trùng chữ cái đầu (Documents và Downloads cùng bắt đầu bằng "Do"):
hocvien@linux-lab:~$ cd Do[Tab]    → in ra gợi ý: Documents/  Downloads/
hocvien@linux-lab:~$ cd Doc[Tab]   → tự điền xong: cd Documents/</code></pre>

<h4>② Phím mũi tên <kbd>↑</kbd> / <kbd>↓</kbd>: Gọi lại câu lệnh vừa gõ</h4>
<pre><code># Lỡ gõ thiếu chữ: cat ghichu.tx (báo lỗi No such file)
# Bấm phím mũi tên lên [↑] 1 lần: dòng cũ hiện lại ngay, chỉ việc gõ thêm chữ "t" rồi Enter!</code></pre>

<h4>③ Tổ hợp phím <kbd>Ctrl</kbd> + <kbd>C</kbd>: Hủy dòng đang gõ dở hoặc dừng lệnh</h4>
<pre><code>hocvien@linux-lab:~$ cp -r thu_muc_nham /duong/dan/sai[Ctrl + C]
hocvien@linux-lab:~$ cp -r thu_muc_nham /duong/dan/sai^C   ← hủy ngay, không bị chạy nhầm!</code></pre>
</div>
</details>

<details class="sec-fold">
<summary>📖 Bấm để xem: Tự tra cứu lệnh với man, --help và type</summary>
<div class="sec-content">
<pre><code>man ls          # Xem sổ tay hướng dẫn đầy đủ (thoát bằng phím q)
cp --help       # Xem tóm tắt nhanh cách dùng của lệnh cp
type cd         # Kiểm tra cd là lệnh nội bộ (builtin) hay file thực thi ngoài</code></pre>
<div class="tip"><b>Cách đọc 3 lỗi kinh điển:</b>
<br>• <code>command not found</code>: Gõ sai tên lệnh hoặc chưa cài phần mềm.
<br>• <code>No such file or directory</code>: Sai tên file, sai chữ hoa/thường hoặc đứng sai thư mục.
<br>• <code>Permission denied</code>: Không đủ quyền truy cập (file bị khóa hoặc thư mục thiếu quyền x).</div>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 2:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để tự tay kiểm chứng tùy chọn <code>-l</code>, <code>-la</code>, phím <kbd>Tab</kbd>, mũi tên <kbd>↑</kbd> và <code>man</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi học tiếp <b>Bài 3</b> (bắt đầu có thử thách tự chấm!).</div>`,
    lab: {
      intro: 'Thực hành cấu trúc lệnh – tùy chọn và 3 phím tăng tốc (Tab, ↑, Ctrl+C):',
      steps: [
        { cmd: 'ls -l', label: 'Xem danh sách chi tiết (quyền hạn, dung lượng, ngày sửa).', check: function (sh, h) { return h.some(function (x) { return /\bls\s+-[a-z]*l/.test(x); }); } },
        { cmd: 'ls -la', label: 'Hiện thêm cả file ẩn bắt đầu bằng dấu chấm (.cauhinh).', check: function (sh, h) { return h.some(function (x) { return /\bls\s+-(la|al)\b/.test(x) || (/\bls\b/.test(x) && /-l/.test(x) && /-a/.test(x)); }); } },
        { cmd: 'cat ghichu.txt', label: 'Gõ "cat gh" rồi nhấn phím Tab để máy tự điền tên file.', check: function (sh, h) { return h.some(function (x) { return /\bcat\s+ghichu\.txt/.test(x); }); } },
        { cmd: 'man cp', label: 'Mở sổ tay tra cứu nhanh của một lệnh (hoặc thử ls --help, type cd).', check: function (sh, h) { return h.some(function (x) { return /\b(man\s+\S+|\S+\s+--help|type\s+\S+)/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd2_easy', diff: 'easy', title: 'Bài 2.1: Xem chi tiết cả file ẩn trong thư mục nhà',
        desc: 'Dùng lệnh ls với 2 cờ kết hợp để vừa hiển thị chi tiết từng dòng vừa lộ các file ẩn bắt đầu bằng dấu chấm.',
        hints: [
          { title: 'Hướng 1 (Gộp 2 chữ cái cờ vào 1 dấu gạch ngang)', body: 'Kết hợp <code>-l</code> (chi tiết) và <code>-a</code> (tất cả kể cả file ẩn) thành một tùy chọn gộp.' },
          { title: 'Hướng 2 (Tách riêng hai cờ hoặc đổi thứ tự)', body: 'Trong Unix/Linux bạn có thể viết tách <code>ls -l -a</code> hoặc đảo vị trí <code>ls -al</code> đều cho kết quả giống nhau.' }
        ],
        answer: 'ls -la',
        expectedOut: 'drwxr-xr-x 1 hocvien hocvien 4096 Nov  2 12:00 .\n-rw-r--r-- 1 hocvien hocvien    5 Nov  2 12:00 .cauhinh\n...',
        explain: [
          'Cờ <code>-a</code> (<i>all</i>) ép <code>ls</code> hiển thị thêm các file cấu hình ẩn như <code>.cauhinh</code>, dấu <code>.</code> và <code>..</code>.',
          'Gộp cờ đơn chữ cái (<code>-l</code> + <code>-a</code> → <code>-la</code>) giúp gõ nhanh hơn mà ý nghĩa hoàn toàn không đổi.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*(la|al)/.test(x) || (/\bls\b/.test(x) && /-l/.test(x) && /-a/.test(x)); }); }
      },
      {
        id: 'd2_exam', diff: 'exam', title: 'Bài 2.2: Phân biệt lệnh nội bộ vs file ngoài & Tự tra cứu man',
        desc: 'Kiểm tra lệnh "cd" thuộc loại nào bằng type, sau đó mở sổ tay man của lệnh grep.',
        hints: [
          { title: 'Hướng 1 (Dùng type và man)', body: 'Chạy <code>type cd</code> để xem shell giải thích nguồn gốc lệnh <code>cd</code>, rồi gõ <code>man grep</code> để xem hướng dẫn sử dụng.' },
          { title: 'Hướng 2 (Dùng --help thay cho man)', body: 'Gõ <code>grep --help</code> trên mọi hệ thống Linux đều mở ra bảng tóm tắt tùy chọn tương tự.' }
        ],
        answer: 'type cd && man grep',
        expectedOut: 'cd is a shell builtin\nGREP(1)\nMÔ TẢ ...',
        explain: [
          '<code>type cd</code> báo <code>shell builtin</code> nghĩa là <code>cd</code> nằm sẵn bên trong chương trình <code>bash</code> để thay đổi thư mục cho chính shell.',
          '<code>man &lt;lệnh&gt;</code> là kỹ năng tự học quan trọng nhất để tra ý nghĩa các cờ lạ mà không cần nhớ vẹt.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\btype\s+cd/.test(x); }) && h.some(function (x) { return /\b(man\s+grep|grep\s+--help)/.test(x); }); }
      },
      {
        id: 'd2_hard', diff: 'hard', title: 'Bài 2.3: Kích hoạt lỗi & dùng dấu nhắc, history kiểm tra lại',
        desc: 'Kiểm tra danh tính bằng whoami, xem nhật sử lệnh vừa gõ bằng history và thử lệnh date +%Y để xem năm.',
        hints: [
          { title: 'Hướng 1 (Kiểm tra bộ 3 thông tin phiên)', body: 'Chạy lần lượt <code>whoami</code>, <code>date +%Y</code> và <code>history</code>.' },
          { title: 'Hướng 2 (Kết hợp nháy kép cùng $(...))', body: 'Thử chạy <code>echo "$(whoami)-$(date +%Y)"</code> sau đó xem lại qua <code>history</code>.' }
        ],
        answer: 'whoami && date +%Y && history',
        expectedOut: 'hocvien\n2026\n   1  whoami && date +%Y && history',
        explain: [
          '<code>date +%Y</code> truyền đối số định dạng <code>+%Y</code> để trích riêng năm 4 chữ số (rất hay dùng khi đặt tên file backup theo ngày).',
          '<code>history</code> liệt kê toàn bộ các câu lệnh bạn đã gõ trong phiên để tái sử dụng hoặc rà lại thao tác trước khi gặp lỗi.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bhistory\b/.test(x); }) && h.some(function (x) { return /\bdate\b/.test(x); }); }
      }
    ],
    quiz: [
      { q: 'Trong câu lệnh "ls -la /etc", thành phần nào là TÙY CHỌN (Option / Flag) và thành phần nào là ĐỐI SỐ (Argument)?', o: ['"ls" là tùy chọn, "-la" là đối số', '"-la" là tùy chọn (thay đổi chế độ hiển thị), còn "/etc" là đối số (thư mục cần liệt kê)', '"/etc" là tùy chọn, "-la" là tên lệnh', 'Cả "-la" và "/etc" đều là tên lệnh'], a: 1, why: 'Tùy chọn bắt đầu bằng dấu gạch ngang (-la) để đổi chế độ chạy của lệnh ls; còn /etc là đối số chỉ định đối tượng mà lệnh ls cần liệt kê.' },
      { q: 'Khi bạn gõ "ls -l" thay vì chỉ gõ "ls", tùy chọn "-l" (long) thay đổi kết quả như thế nào?', o: ['Xóa toàn bộ các file trong thư mục', 'Chỉ hiện các file ẩn bắt đầu bằng dấu chấm', 'Hiển thị dạng danh sách chi tiết từng dòng (gồm quyền hạn, chủ sở hữu, dung lượng, ngày giờ)', 'Sắp xếp các file theo thứ tự ngẫu nhiên'], a: 2, why: '-l là viết tắt của "long format" (định dạng dài/chi tiết), giúp hiển thị đầy đủ quyền hạn (rwx), chủ sở hữu, kích thước và thời gian sửa đổi của từng mục.' },
      { q: 'Trong thư mục hiện tại có file tên là "ghichu.txt". Khi bạn mới gõ "cat ghi" rồi nhấn phím Tab trên bàn phím, điều gì sẽ xảy ra?', o: ['Terminal xóa hết dòng đang gõ', 'Shell tự động điền nốt phần còn lại thành "cat ghichu.txt"', 'Máy báo lỗi command not found', 'File ghichu.txt bị đổi tên thành ghi'], a: 1, why: 'Phím Tab dùng để tự động hoàn thành (auto-complete) tên lệnh hoặc tên file/thư mục khi phần đầu bạn gõ đã khớp duy nhất.' },
      { q: 'Trong thư mục có 2 thư mục cùng bắt đầu bằng chữ "Do" là "Documents" và "Downloads". Khi bạn gõ "cd Do" rồi nhấn phím Tab, Terminal sẽ làm gì?', o: ['Tự chọn đại một thư mục để đi vào', 'Báo lỗi Permission denied', 'Hiển thị danh sách cả 2 gợi ý "Documents/  Downloads/" để bạn gõ thêm chữ phân biệt', 'Tạo thêm thư mục mới tên là Do'], a: 2, why: 'Khi có nhiều file/thư mục cùng khớp với phần đầu, nhấn Tab sẽ liệt kê các ứng viên để bạn biết và gõ thêm ký tự tiếp theo (ví dụ "cd Doc" + Tab).' },
      { q: 'Bạn vừa gõ một câu lệnh dài nhưng bị thiếu 1 chữ cái ở cuối nên báo lỗi. Cách nhanh nhất để gọi lại nguyên câu lệnh vừa gõ ra sửa là bấm phím nào?', o: ['Phím mũi tên lên (↑)', 'Phím Tab', 'Tổ hợp phím Ctrl + C', 'Phím Esc'], a: 0, why: 'Phím mũi tên lên (↑) và xuống (↓) giúp duyệt lại lịch sử các câu lệnh vừa gõ để sửa nhanh mà không cần gõ lại từ đầu.' },
      { q: 'Dấu "$" ở cuối dấu nhắc "hocvien@linux-lab:~$" cho bạn biết điều gì?', o: ['Bạn đang đăng nhập bằng tài khoản siêu quản trị root', 'Bạn đang làm việc với tư cách người dùng thường (không phải root)', 'Máy chủ đang bị lỗi kết nối mạng', 'Thư mục hiện tại đang bị khóa'], a: 1, why: 'Dấu "$" biểu thị người dùng thường; còn dấu "#" mới biểu thị tài khoản siêu quản trị root.' },
      { q: 'Khi đang gõ dở một câu lệnh bị nhầm hoặc một chương trình đang chạy mãi trên Terminal mà bạn muốn dừng/hủy ngay lập tức, bạn bấm phím gì?', o: ['Ctrl + V', 'Ctrl + C', 'Ctrl + Z rồi tắt máy', 'Alt + F4'], a: 1, why: 'Ctrl + C gửi tín hiệu ngắt (SIGINT) để dừng lệnh đang chạy hoặc hủy bỏ dòng lệnh đang gõ dở (hiện ^C và xuống dòng mới).' },
      { q: 'Khi chạy một lệnh và nhận được thông báo lỗi "No such file or directory", nguyên nhân thường gặp nhất là gì?', o: ['Bạn chưa có quyền quản trị sudo', 'Bạn gõ sai tên file/thư mục (hoặc nhầm chữ HOA/thường, sai đường dẫn)', 'Máy tính bị hết dung lượng RAM', 'Lệnh đó không tồn tại trong Linux'], a: 1, why: '"No such file or directory" nghĩa là không tìm thấy tập tin hay thư mục đó – thường do gõ sai chính tả, nhầm chữ hoa/thường hoặc đứng sai thư mục.' }
    ]
  },

  {
    id: 'thu-muc', title: 'Cây thư mục & di chuyển (pwd, ls, cd)', minutes: 20, level: 'Cơ bản', src: 'Chương 2',
    summary: 'Đường dẫn tuyệt đối/tương đối, các lệnh định vị pwd, ls, cd và thực hành điều hướng.',
    analogy: 'Di chuyển trong Terminal giống như đi trong tòa nhà tối bằng đèn pin: <b><code>pwd</code></b> soi xem bạn đang ở tầng nào phòng nào, <b><code>ls</code></b> chiếu xung quanh xem có những cửa nào, còn <b><code>cd</code></b> là bước chân qua cửa.',
    practice: 'dieu-huong',
    body: `
<h3>1. Ba lệnh định vị "sống còn" khi vào Terminal</h3>
<p>Khi làm việc trên giao diện đồ họa (Windows Explorer), mắt bạn luôn nhìn thấy mình đang mở thư mục nào và bên trong có những icon gì. Còn trong màn hình chữ của Terminal, bạn dùng 3 lệnh sau để thay thế đôi mắt và đôi chân:</p>
<pre><code># 1. pwd (print working directory) = "Tôi đang đứng ở đâu?"
hocvien@linux-lab:~$ pwd
/home/hocvien

# 2. ls (list) = "Xung quanh chỗ tôi đứng có những gì?"
hocvien@linux-lab:~$ ls
Documents  Downloads  ghichu.txt

# 3. cd (change directory) = "Bước chân đi vào thư mục khác"
hocvien@linux-lab:~$ cd Documents
hocvien@linux-lab:~/Documents$ pwd
/home/hocvien/Documents</code></pre>

<h3>2. Các tùy chọn quan trọng của lệnh <code>ls</code> (và kết quả thay đổi ra sao)</h3>
<table>
<tr><th>Câu lệnh</th><th>Ý nghĩa tùy chọn</th><th>Kết quả trên màn hình thay đổi thế nào?</th></tr>
<tr><td><code>ls</code></td><td>Không có tùy chọn</td><td>Chỉ in tên các file/thư mục thường trên cùng 1 dòng.</td></tr>
<tr><td><code>ls -l</code></td><td><code>-l</code> (<b>l</b>ong format)</td><td>In dạng bảng chi tiết từng dòng: quyền hạn, chủ sở hữu, kích thước (byte), ngày giờ, tên.</td></tr>
<tr><td><code>ls -lh</code></td><td><code>-l</code> + <code>-h</code> (<b>h</b>uman-readable)</td><td>Giống <code>ls -l</code> nhưng đổi cột kích thước từ byte (<code>4096</code>) sang đơn vị dễ đọc (<code>4K</code>, <code>15B</code>).</td></tr>
<tr><td><code>ls -a</code></td><td><code>-a</code> (<b>a</b>ll)</td><td>Hiện thêm cả các <b>file ẩn</b> (tên bắt đầu bằng dấu <code>.</code> như <code>.cauhinh</code>, <code>.bashrc</code>).</td></tr>
<tr><td><code>ls -ld Documents</code></td><td><code>-d</code> (<b>d</b>irectory itself)</td><td>Xem quyền hạn của <b>chính vỏ thư mục</b> <code>Documents</code> thay vì liệt kê các file nằm bên trong nó.</td></tr>
</table>

<h3>3. Đường dẫn Tuyệt đối (Absolute) và Tương đối (Relative)</h3>
<p>Để chỉ cho Linux biết một file hay thư mục nằm ở đâu, có 2 cách viết đường dẫn:</p>
<table>
<tr><th>Loại đường dẫn</th><th>Dấu hiệu nhận biết</th><th>Ví dụ thực tế</th><th>Khi nào nên dùng?</th></tr>
<tr><td><b>Tuyệt đối (Absolute)</b></td><td>Luôn bắt đầu bằng dấu <code>/</code> (tính từ gốc cây thư mục)</td><td><code>cd /etc/nginx</code><br><code>cat /home/hocvien/Documents/baocao.txt</code></td><td>Dùng khi muốn nhảy tới một vị trí ở xa mà <b>không phụ thuộc vào việc bạn đang đứng ở đâu</b> (đặc biệt trong script và cron).</td></tr>
<tr><td><b>Tương đối (Relative)</b></td><td><b>Không</b> bắt đầu bằng dấu <code>/</code> (tính từ chỗ bạn đang đứng hiện tại)</td><td>Đang ở <code>/home/hocvien</code>:<br><code>cd Documents</code><br><code>cat Documents/baocao.txt</code></td><td>Dùng khi thao tác nhanh với các thư mục/file nằm ngay cạnh hoặc bên trong chỗ bạn đang đứng.</td></tr>
</table>

<h4>4 ký hiệu đường dẫn đặc biệt cần thuộc lòng:</h4>
<ul>
<li><code>.</code> (một dấu chấm) = <b>thư mục hiện tại</b> (chỗ bạn đang đứng). Ví dụ: <code>./script.sh</code> nghĩa là "chạy file <code>script.sh</code> nằm ngay tại thư mục đang đứng".</li>
<li><code>..</code> (hai dấu chấm) = <b>thư mục cha</b> (lùi lên 1 cấp).</li>
<li><code>~</code> (dấu ngã) = <b>thư mục nhà (Home)</b> của bạn (<code>/home/hocvien</code>).</li>
<li><code>-</code> (dấu gạch ngang khi đi với <code>cd</code>) = <b>thư mục vừa đứng trước đó</b> (giống nút Back trên trình duyệt).</li>
</ul>

<pre><code># Ví dụ thực tế di chuyển qua lại trong Terminal:
hocvien@linux-lab:~$ cd /var/log          # Nhảy thẳng tới /var/log (đường dẫn tuyệt đối)
hocvien@linux-lab:/var/log$ cd ..         # Lùi lên 1 cấp → về /var
hocvien@linux-lab:/var$ cd -              # Quay lại nơi vừa đứng trước đó → về lại /var/log
hocvien@linux-lab:/var/log$ cd ~          # Về thẳng nhà /home/hocvien (hoặc chỉ cần gõ: cd)
hocvien@linux-lab:~$</code></pre>

<div class="tip"><b>Tư duy "Bản đồ":</b> Trước khi gõ bất kỳ lệnh nào tác động lên file, hãy tạo phản xạ tự hỏi 2 câu: <b>(1) Mình đang đứng ở đâu? (<code>pwd</code>)</b> và <b>(2) File mình cần nằm ở đâu so với chỗ mình đứng?</b> 90% lỗi <code>No such file or directory</code> của người mới là do đứng ở thư mục A nhưng lại gõ đường dẫn tương đối của thư mục B!</div>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 3:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để luyện đi vào <code>Documents</code>, đọc file rồi quay ra bằng <code>cd ..</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi chinh phục <a href="#/practice/dieu-huong">🎯 Thử thách 1: Điều hướng</a>!</div>`,
    lab: {
      intro: 'Luyện 3 lệnh định vị pwd, ls, cd và thao tác với đường dẫn tương đối:',
      steps: [
        { cmd: 'pwd', label: 'Kiểm tra vị trí hiện tại (/home/hocvien).', check: function (sh, h) { return h.some(function (x) { return /\bpwd\b/.test(x); }); } },
        { cmd: 'ls -la', label: 'Xem mọi thư mục và file ẩn (.cauhinh) xung quanh.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*a/.test(x); }); } },
        { cmd: 'cd Documents', label: 'Bước vào thư mục Documents (dấu nhắc đổi thành ~/Documents$).', check: function (sh, h) { return h.some(function (x) { return /\bcd\s+Documents/.test(x); }); } },
        { cmd: 'cat baocao.txt', label: 'Đọc nội dung file baocao.txt bên trong Documents.', check: function (sh, h) { return h.some(function (x) { return /\bcat\s+.*baocao\.txt/.test(x); }); } },
        { cmd: 'cd ..', label: 'Lùi lên 1 cấp để quay về /home/hocvien.', check: function (sh) { return sh.cwd === '/home/hocvien'; } }
      ]
    },
    drills: [
      {
        id: 'd3_easy', diff: 'easy', title: 'Bài 3.1: Đọc file ở xa bằng đường dẫn tuyệt đối không cần cd',
        desc: 'Giữ nguyên vị trí đang đứng ở ~ (hoặc bất kỳ đâu), đọc nội dung tệp /etc/nginx/nginx.conf rồi kiểm tra lại pwd.',
        hints: [
          { title: 'Hướng 1 (Dùng đường dẫn bắt đầu từ /)', body: 'Truyền thẳng đường dẫn đầy đủ tính từ gốc <code>/etc/nginx/nginx.conf</code> vào lệnh <code>cat</code>.' },
          { title: 'Hướng 2 (Đi tới rồi quay về với cd -)', body: 'Bạn cũng có thể <code>cd /etc/nginx</code>, đọc file rồi dùng <code>cd -</code> để nhảy lùi về đúng thư mục cũ.' }
        ],
        answer: 'cat /etc/nginx/nginx.conf && pwd',
        expectedOut: 'worker_processes auto;\nhttp { server { listen 80; } }\n/home/hocvien',
        explain: [
          'Đường dẫn tuyệt đối (<code>/etc/...</code>) luôn hoạt động chính xác từ mọi thư mục mà không làm thay đổi vị trí làm việc hiện tại.',
          'Kết hợp <code>&& pwd</code> xác nhận con trỏ thư mục của bạn vẫn đứng yên ở <code>/home/hocvien</code>.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /nginx\.conf/.test(x); }) && sh.cwd === '/home/hocvien'; }
      },
      {
        id: 'd3_exam', diff: 'exam', title: 'Bài 3.2: Xem quyền vỏ thư mục Documents với -ld',
        desc: 'Kiểm tra thông tin quyền & kích thước của chính thư mục Documents (không liệt kê các file con bên trong) bằng cờ -ld.',
        hints: [
          { title: 'Hướng 1 (Thêm cờ -d vào ls -l)', body: 'Khi chạy <code>ls -l Documents</code>, máy liệt kê bên trong thư mục; thêm chữ cái <code>d</code> (directory itself) để xem chính vỏ thư mục.' },
          { title: 'Hướng 2 (Kiểm tra từ thư mục cha bằng grep)', body: 'Hoặc đứng tại <code>~</code> chạy <code>ls -la | grep Documents</code> để đối chiếu cùng kết quả.' }
        ],
        answer: 'ls -ld Documents',
        expectedOut: 'drwxr-xr-x 1 hocvien hocvien  4096 Nov  2 12:00 Documents',
        explain: [
          'Chữ cái <code>-d</code> bảo <code>ls</code> chỉ mô tả bản thân đối tượng thư mục thay vì mở nắp xem bên trong.',
          'Chuỗi quyền bắt đầu bằng <code>drwxr-xr-x</code>: đây là cách kiểm tra nhanh xem mình có quyền <code>x</code> để <code>cd</code> vào thư mục hay không.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-[a-z]*d/.test(x) && /Documents/.test(x); }); }
      },
      {
        id: 'd3_hard', diff: 'hard', title: 'Bài 3.3: Di chuyển vòng quanh với /var/log, cd - và ~',
        desc: 'Đi sang /var/log, liệt kê file với ls -lh, quay lại ngay thư mục trước đó bằng cd -, rồi vào ~/code.',
        hints: [
          { title: 'Hướng 1 (Nhảy tuyệt đối rồi dùng cd - làm nút Back)', body: 'Chạy <code>cd /var/log && ls -lh</code>, sau đó gõ <code>cd -</code> để lùi về vị trí trước rồi <code>cd ~/code</code>.' },
          { title: 'Hướng 2 (Dùng ký hiệu ~ mở từ Home)', body: 'Dù đang ở bất kỳ đâu (kể cả sâu trong <code>/var/log</code>), <code>cd ~/code</code> luôn nhảy thẳng vào <code>/home/hocvien/code</code>.' }
        ],
        answer: 'cd /var/log && ls -lh && cd - && cd ~/code',
        expectedOut: '...\n/home/hocvien\nhocvien@linux-lab:~/code$',
        explain: [
          '<code>cd -</code> hoạt động như nút Back: nhảy qua lại tức thì giữa hai thư mục làm việc gần nhất (tiết kiệm gõ lại đường dẫn dài).',
          'Kết thúc ở <code>/home/hocvien/code</code> giúp bạn sẵn sàng cho các bài lập trình Shell/C kế tiếp.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /cd\s+\/var\/log/.test(x); }) && h.some(function (x) { return /\bcd\s+-/.test(x); }) && sh.cwd === '/home/hocvien/code'; }
      }
    ],
    quiz: [
      { q: 'Câu lệnh nào cho biết đường dẫn đầy đủ của thư mục mà bạn đang đứng hiện tại?', o: ['ls -l', 'cd', 'pwd', 'whoami'], a: 2, why: 'pwd (print working directory) in ra đường dẫn tuyệt đối của thư mục hiện tại.' },
      { q: 'Bạn đang đứng ở "/home/hocvien/Documents". Gõ lệnh nào dưới đây sẽ đưa bạn lùi lên 1 cấp về "/home/hocvien"?', o: ['cd .', 'cd ..', 'cd /', 'cd Documents'], a: 1, why: 'Ký hiệu ".." luôn đại diện cho thư mục cha (cấp ngay phía trên thư mục hiện tại).' },
      { q: 'Đường dẫn nào dưới đây là ĐƯỜNG DẪN TUYỆT ĐỐI (Absolute path)?', o: ['Documents/baocao.txt', '../hocvien/ghichu.txt', '/etc/nginx/nginx.conf', './script.sh'], a: 2, why: 'Đường dẫn tuyệt đối luôn bắt đầu bằng dấu gạch chéo "/" (gốc của cây thư mục).' },
      { q: 'Trên Linux, một tập tin hoặc thư mục được coi là "ẩn" (hidden) khi tên của nó có đặc điểm gì?', o: ['Có đuôi là .hidden', 'Bắt đầu bằng một dấu chấm "." (ví dụ: .bashrc, .cauhinh)', 'Viết toàn bộ bằng chữ in hoa', 'Nằm trong thư mục /tmp'], a: 1, why: 'Mọi file/thư mục có tên bắt đầu bằng dấu "." đều được ẩn đi khi chạy ls thông thường; cần dùng "ls -a" để nhìn thấy.' },
      { q: 'Bạn đang ở "/home/hocvien", sau đó gõ "cd /var/log". Muốn quay ngược lại ngay thư mục vừa đứng trước đó (/home/hocvien), bạn có thể gõ lệnh nào?', o: ['cd .', 'cd -', 'cd /', 'pwd -'], a: 1, why: 'Lệnh "cd -" đưa bạn quay trở lại đúng thư mục làm việc ngay trước đó (tương tự nút Back). Ngoài ra "cd ~" hoặc "cd" cũng đưa bạn về thư mục home.' },
      { q: 'Sự khác nhau giữa lệnh "ls -l Documents" và "ls -ld Documents" là gì?', o: ['Không có gì khác nhau', '"ls -l Documents" liệt kê các file bên trong Documents, còn "ls -ld Documents" chỉ hiện thông tin quyền hạn của chính vỏ thư mục Documents', '"ls -ld" dùng để xóa thư mục Documents', '"ls -l" chỉ hiện file ẩn'], a: 1, why: 'Tùy chọn -d (directory) bảo lệnh ls hiển thị thông tin của bản thân thư mục đó chứ không liệt kê nội dung bên trong.' },
      { q: 'Khi bạn chỉ gõ đúng chữ "cd" (không kèm đối số nào) rồi nhấn Enter, chuyện gì sẽ xảy ra?', o: ['Terminal báo lỗi thiếu đối số', 'Bạn được đưa thẳng về thư mục nhà (Home directory, tức ~)', 'Bạn bị đẩy ra thư mục gốc /', 'Không có gì thay đổi'], a: 1, why: 'Gõ "cd" không đối số hoàn toàn tương đương với "cd ~", luôn đưa bạn về thư mục cá nhân (/home/ten_ban).' },
      { q: 'Khi gõ "ls -lh", chữ "-h" (human-readable) có tác dụng gì?', o: ['Ẩn các file dung lượng lớn', 'Hiển thị dung lượng file kèm đơn vị dễ đọc như B, K (KB), M (MB), G (GB) thay vì dãy số byte dài', 'Mở trang trợ giúp của lệnh ls', 'Chỉ liệt kê các file nằm trong /home'], a: 1, why: 'Tùy chọn -h giúp định dạng kích thước tập tin sang đơn vị thân thiện với con người (4K, 12M, 2G...).' }
    ]
  },

  {
    id: 'tap-tin', title: 'Làm việc với tập tin & thư mục', minutes: 25, level: 'Cơ bản', src: 'Chương 2',
    summary: 'Tạo, sao chép, đổi tên, xóa; đọc nội dung; chuyển hướng (>, >>) và ghép ống dẫn (pipe |).',
    analogy: 'Dây chuyền <b>Pipe (<code>|</code>)</b> giống như nhà máy đóng hộp: lệnh trước làm xong phần việc của mình rồi đặt sản phẩm lên băng chuyền đưa thẳng cho lệnh sau xử lý tiếp, thay vì phải lưu ra file nháp ở giữa mỗi bước.',
    practice: 'tao-file',
    body: `
<h3>1. Tạo thư mục và tập tin: <code>mkdir</code>, <code>touch</code>, <code>echo &gt;</code></h3>
<pre><code># 1. mkdir (make directory) = Tạo thư mục mới
hocvien@linux-lab:~$ mkdir linux-lab

# Tùy chọn -p (parents): Tạo cả chuỗi thư mục cha-con lồng nhau chỉ bằng 1 lệnh
# (Nếu không có -p, khi thư mục "du-an" chưa tồn tại thì lệnh tạo "du-an/2026/baocao" sẽ báo lỗi ngay!)
hocvien@linux-lab:~$ mkdir -p du-an/2026/baocao

# 2. touch = Tạo nhanh một tập tin rỗng (0 byte)
hocvien@linux-lab:~$ touch nhatky.txt

# 3. Dùng echo kết hợp dấu chuyển hướng > (ghi mới/ghi đè) và >> (ghi nối thêm vào cuối)
hocvien@linux-lab:~$ echo "Dong 1: Bat dau hoc" > nhatky.txt
hocvien@linux-lab:~$ echo "Dong 2: Da hieu lenh" >> nhatky.txt
hocvien@linux-lab:~$ cat nhatky.txt
Dong 1: Bat dau hoc
Dong 2: Da hieu lenh</code></pre>
<div class="warn"><b>Cảnh báo cực kỳ quan trọng giữa <code>&gt;</code> và <code>&gt;&gt;</code>:</b>
<br>• Một dấu <code>&gt;</code> sẽ <b>XÓA SẠCH nội dung cũ</b> của file rồi mới ghi dòng mới vào (ghi đè).
<br>• Hai dấu <code>&gt;&gt;</code> sẽ <b>GIỮ NGUYÊN nội dung cũ</b> và nối thêm dòng mới xuống dưới cùng. Nhầm <code>&gt;&gt;</code> thành <code>&gt;</code> là nguyên nhân hàng đầu làm mất dữ liệu cấu hình và log!</div>

<h3>2. Xem nội dung tập tin: <code>cat</code>, <code>head</code>, <code>tail</code>, <code>wc</code></h3>
<p>Tùy vào độ dài của file, ta chọn công cụ đọc phù hợp:</p>
<table>
<tr><th>Câu lệnh & Tùy chọn</th><th>Từ gốc tiếng Anh</th><th>Tác dụng thực tế & Ví dụ</th></tr>
<tr><td><code>cat nhatky.txt</code></td><td>con<b>cat</b>enate</td><td>In toàn bộ nội dung file ra màn hình (chỉ dùng cho file ngắn vài chục dòng).</td></tr>
<tr><td><code>head -n 5 log.txt</code></td><td><b>head</b> + <b>n</b>umber</td><td>Chỉ lấy <b>5 dòng đầu tiên</b> của file (mặc định không có <code>-n</code> sẽ lấy 10 dòng đầu).</td></tr>
<tr><td><code>tail -n 5 log.txt</code></td><td><b>tail</b> + <b>n</b>umber</td><td>Chỉ lấy <b>5 dòng cuối cùng</b> của file – <b>cực kỳ hay dùng để đọc các dòng lỗi mới nhất vừa sinh ra ở cuối file log!</b></td></tr>
<tr><td><code>wc -l log.txt</code></td><td><b>w</b>ord <b>c</b>ount + <b>l</b>ines</td><td>Đếm tổng <b>số dòng</b> (<code>-l</code>) của file. (Nếu dùng <code>-w</code> là đếm số từ, <code>-c</code> là đếm số byte).</td></tr>
</table>

<h3>3. Sao chép (<code>cp</code>) – Đổi tên / Di chuyển (<code>mv</code>) – Xóa (<code>rm</code>)</h3>
<pre><code># 1. cp (copy): cp [nguồn] [đích]
hocvien@linux-lab:~$ cp nhatky.txt backup.txt          # Sao chép file nhatky.txt thành bản sao backup.txt
hocvien@linux-lab:~$ cp -r du-an du-an-sao-luu         # Sao chép cả THƯ MỤC: bắt buộc phải có tùy chọn -r (recursive = đệ quy)!

# 2. mv (move): Vừa dùng để ĐỔI TÊN, vừa dùng để DI CHUYỂN (tùy vào đích đến là tên mới hay thư mục!)
hocvien@linux-lab:~$ mv backup.txt nhatky-cu.txt       # Đích chưa phải thư mục → ĐỔI TÊN backup.txt thành nhatky-cu.txt
hocvien@linux-lab:~$ mv nhatky-cu.txt Documents/       # Đích là thư mục có sẵn → DI CHUYỂN file đó vào trong Documents/

# 3. rm (remove) và rmdir (remove empty directory): XÓA
hocvien@linux-lab:~$ rmdir thumuc-rong                 # rmdir chỉ xóa được thư mục RỖNG (có file bên trong sẽ báo lỗi)
hocvien@linux-lab:~$ rm nhatky.txt                     # Xóa 1 file
hocvien@linux-lab:~$ rm -r du-an-sao-luu               # Xóa cả thư mục và toàn bộ bên trong (cần -r = recursive)</code></pre>
<div class="warn"><b>Linux ở dòng lệnh KHÔNG có Thùng rác (Recycle Bin)!</b> Lệnh <code>rm</code> đã chạy là dữ liệu mất vĩnh viễn.
<br><b>Thói quen an toàn:</b> Trước khi gõ <code>rm -r ten_thu_muc</code>, hãy gõ <code>ls ten_thu_muc</code> trước để nhìn tận mắt mình sắp xóa cái gì. Tuyệt đối không chạy <code>rm -rf /</code> hay <code>rm -rf ~</code>!</div>

<details class="sec-fold">
<summary>✨ Mở rộng: Ký tự đại diện (Wildcard / Glob: * và ?)</summary>
<div class="sec-content">
<p>Khi muốn thao tác với hàng loạt file có tên gần giống nhau cùng lúc:</p>
<ul>
<li><code>*</code> (dấu sao): đại diện cho <b>bất kỳ chuỗi ký tự nào</b> (kể cả rỗng). Ví dụ: <code>ls *.txt</code> sẽ khớp với mọi file có đuôi <code>.txt</code> (<code>ghichu.txt</code>, <code>baocao.txt</code>...).</li>
<li><code>?</code> (dấu hỏi): đại diện cho <b>đúng 1 ký tự đơn lẻ</b>. Ví dụ: <code>ls bai?.txt</code> sẽ khớp với <code>bai1.txt</code>, <code>bai2.txt</code> nhưng không khớp với <code>bai10.txt</code>.</li>
</ul>
</div>
</details>

<h3>4. Đường ống (Pipe <code>|</code>) và Lọc văn bản (<code>grep</code>) – Sức mạnh ghép lệnh</h3>
<p>Ký hiệu <code>|</code> (gạch đứng, nằm trên phím Enter) gọi là <b>Pipe (Ống dẫn)</b>. Nó lấy <b>toàn bộ kết quả đầu ra của lệnh bên trái</b> bơm thẳng làm <b>đầu vào cho lệnh bên phải</b>, giống như dây chuyền lắp ráp:</p>
<pre><code># Ví dụ thực tế: Giả sử file log.txt có hàng trăm dòng, ta chỉ muốn tìm các dòng có chữ "ERROR":
hocvien@linux-lab:~$ grep ERROR log.txt
2026-11-02 10:01 ERROR Disk full
2026-11-02 10:05 ERROR Permission denied

# Tùy chọn hữu ích của grep:
#   -i (ignore-case): tìm không phân biệt chữ HOA/thường (khớp cả error, Error, ERROR)
#   -n (line number): in kèm số thứ tự dòng tìm thấy
#   -c (count): chỉ in ra số lượng dòng khớp
#   -v (invert): lọc ngược lại – chỉ lấy các dòng KHÔNG chứa từ khóa đó!

# Ghép dây chuyền bằng ống dẫn (|) và lưu kết quả ra file (>):
# Bước 1: Lọc các dòng chứa ERROR trong log.txt → Bước 2: Đếm xem có bao nhiêu dòng bằng wc -l
hocvien@linux-lab:~$ grep ERROR log.txt | wc -l
2

# Lưu toàn bộ các dòng lỗi tìm được sang một file riêng tên là loi.txt:
hocvien@linux-lab:~$ grep ERROR log.txt > loi.txt</code></pre>
` + SVG_PIPE_STREAMS + `

<details class="sec-fold">
<summary>🗂️ 5. Kiểu tập tin, Inode – Hard/Soft Link (<code>ln</code>), <code>find</code>, <code>sort/uniq/diff</code> &amp; Chuyển hướng đầy đủ (Chuẩn Chương 2)</summary>
<div class="sec-content">
<ul>
<li><b>7 kiểu file khi nhìn ký tự đầu của <code>ls -l</code>:</b> <code>-</code> (file thường), <code>d</code> (thư mục), <code>l</code> (liên kết mềm / symlink), <code>c</code> (thiết bị ký tự như <code>/dev/null</code>), <code>b</code> (thiết bị khối như <code>/dev/sda</code>), <code>p</code> (FIFO/pipe), <code>s</code> (socket). Dùng lệnh <code>file ten_file</code> để nhận diện đúng định dạng bất kể đuôi mở rộng!</li>
<li><b>Hard Link vs Soft Link (Symbolic Link):</b> Dùng <code>ln goc.txt lien_ket</code> tạo <b>Hard Link</b> cùng trỏ vào một số Inode (xóa file gốc file liên kết vẫn đọc được dữ liệu). Dùng <code>ln -s goc.txt loi_tat</code> tạo <b>Soft Link</b> trỏ theo tên đường dẫn giống Shortcut (có thể trỏ sang thư mục và sang phân vùng khác; nếu xóa file gốc sẽ thành link gãy).</li>
<li><b>Tự tra cứu không cần Google:</b> <code>man ls</code> mở sổ tay chi tiết (bấm <code>/tu_khoa</code> để tìm, <code>q</code> để thoát) hoặc gõ <code>ls --help</code> để xem tóm tắt các cờ.</li>
<li><b>Chuyển hướng &amp; Trích dẫn chuẩn Bash:</b> <code>&gt;</code> ghi đè stdout, <code>&gt;&gt;</code> ghi nối, <code>2&gt;/dev/null</code> ẩn thông báo lỗi (stderr), <code>2&gt;&amp;1</code> gộp stderr chung luồng với stdout. Nháy đơn <code>'...'</code> khóa cứng mọi ký tự (kể cả <code>$HOME</code>), còn nháy kép <code>"..."</code> giữ khoảng trắng nhưng vẫn bung biến và <code>$(lệnh)</code>.</li>
<li><b>Bộ lọc mở rộng đi cùng <code>find</code> &amp; <code>tar</code>:</b> <code>sort file | uniq -c</code> đếm tần suất dòng trùng (lưu ý <code>uniq</code> chỉ gộp dòng trùng <i>đứng cạnh nhau</i> nên phải <code>sort</code> trước!); <code>diff file1 file2</code> so sánh khác biệt từng dòng; <code>tar -czf goi.tar.gz thu_muc</code> nén sao lưu.</li>
</ul>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 4:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để tự tạo file log và lọc bằng <code>grep ... | wc -l</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi chinh phục 3 thử thách: <a href="#/practice/tao-file">Tạo – sao chép</a>, <a href="#/practice/don-dep">Dọn dẹp</a>, <a href="#/practice/loc-log">Săn lỗi trong log</a>.</div>`,
    lab: {
      intro: 'Tạo thư mục thực hành, ghi nối dữ liệu vào file log và dùng pipe lọc dòng lỗi:',
      steps: [
        { cmd: 'mkdir linux-lab && cd linux-lab', label: 'Tạo thư mục linux-lab và bước vào trong.', check: function (sh) { return sh.cwd === '/home/hocvien/linux-lab'; } },
        { cmd: 'echo "ERROR: mat ket noi" > test.log', label: 'Tạo file test.log với dòng lỗi đầu tiên (dùng >).', check: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/test.log'); return x != null && /ERROR/.test(x); } },
        { cmd: 'echo "INFO: binh thuong" >> test.log', label: 'Ghi nối thêm dòng INFO bằng >> (không làm mất dòng ERROR cũ!).', check: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/test.log'); return x != null && /ERROR/.test(x) && /INFO/.test(x); } },
        { cmd: 'grep ERROR test.log | wc -l', label: 'Lọc các dòng ERROR rồi đếm số dòng bằng pipe | wc -l.', check: function (sh, h) { return h.some(function (x) { return /grep\s+.*ERROR.*\|.*wc/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd4_easy', diff: 'easy', title: 'Bài 4.1: Tạo thư mục lồng nhau & nối thêm nội dung không ghi đè',
        desc: 'Tạo cấu trúc thư mục a/b/c trong một lệnh, sau đó ghi 2 dòng "dong 1" và "dong 2" vào a/b/c/note.txt mà không mất dòng đầu.',
        hints: [
          { title: 'Hướng 1 (Dùng cờ -p và cặp > / >>)', body: 'Dùng <code>mkdir -p</code> để tạo liền nhiều tầng thư mục; dòng 1 dùng <code>&gt;</code> tạo file mới, dòng 2 dùng <code>&gt;&gt;</code> ghi nối.' },
          { title: 'Hướng 2 (Tạo xong rồi cd vào viết)', body: 'Nếu đã <code>mkdir -p a/b/c</code>, có thể <code>cd a/b/c</code> rồi ghi thẳng <code>note.txt</code> bằng tên ngắn.' }
        ],
        answer: 'mkdir -p a/b/c && echo "dong 1" > a/b/c/note.txt && echo "dong 2" >> a/b/c/note.txt',
        expectedOut: '(File /home/hocvien/a/b/c/note.txt có đủ 2 dòng: dong 1 và dong 2)',
        explain: [
          'Cờ <code>-p</code> (<i>parents</i>) tự tạo các thư mục cha <code>a</code>, <code>b</code> nếu chưa có và không báo lỗi nếu thư mục đã tồn tại.',
          '<code>&gt;&gt;</code> giữ nguyên nội dung cũ và ghi nối tiếp vào cuối file, tránh sai lầm mất dữ liệu khi dùng nhầm <code>&gt;</code> lần 2.'
        ],
        check: function (sh) { var x = sh.readFile('/home/hocvien/a/b/c/note.txt'); return x != null && /dong 1/.test(x) && /dong 2/.test(x); }
      },
      {
        id: 'd4_exam', diff: 'exam', title: 'Bài 4.2: Tạo liên kết mềm (ln -s) và kiểm tra kiểu bằng file',
        desc: 'Tạo soft link tên "hosts-link" trỏ tới /etc/hosts, sau đó dùng lệnh file và cat kiểm tra nội dung qua link đó.',
        hints: [
          { title: 'Hướng 1 (Dùng ln -s <đích> <tên_link>)', body: 'Chú ý thứ tự: đối số thứ nhất là file gốc (<code>/etc/hosts</code>), đối số thứ hai là tên shortcut bạn muốn tạo.' },
          { title: 'Hướng 2 (Kiểm tra bằng ls -l và file)', body: 'Sau khi tạo xong, chạy <code>file hosts-link</code> và <code>cat hosts-link</code> để thấy link đọc xuyên suốt sang file gốc.' }
        ],
        answer: 'ln -s /etc/hosts hosts-link && file hosts-link && cat hosts-link',
        expectedOut: 'hosts-link: symbolic link to /etc/hosts\n127.0.0.1   localhost\n192.168.1.50 linux-lab',
        explain: [
          '<code>ln -s /etc/hosts hosts-link</code> tạo liên kết mềm trỏ theo đường dẫn (kiểu <code>l</code> trong <code>ls -l</code>).',
          'Lệnh <code>file</code> đọc metadata để báo đúng bản chất đối tượng (<code>symbolic link</code>) thay vì đoán qua đuôi tên file.'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/hosts-link'); return !!n && !!n.symlink && h.some(function (x) { return /\bfile\s+hosts-link/.test(x); }); }
      },
      {
        id: 'd4_hard', diff: 'hard', title: 'Bài 4.3: Tìm lỗi trong log, gộp lọc uniq & nén sao lưu tar',
        desc: 'Đếm số dòng lỗi trong /var/log/messages (không phân biệt hoa/thường), đồng thời đóng gói nén thư mục Documents thành backup.tar.gz.',
        hints: [
          { title: 'Hướng 1 (Dùng grep -i kết hợp | wc -l và tar -czf)', body: 'Tìm chữ <code>failed</code> hoặc <code>error</code> kèm cờ <code>-i</code> rồi nối sang <code>wc -l</code>; gói thư mục bằng <code>tar -czf</code>.' },
          { title: 'Hướng 2 (Ẩn lỗi phụ với 2>/dev/null nếu quét hệ thống)', body: 'Khi chạy <code>find /etc -name "*.conf" 2&gt;/dev/null</code>, luồng lỗi kênh 2 được triệt tiêu sạch sẽ khỏi kết quả chính.' }
        ],
        answer: 'grep -i failed /var/log/messages | wc -l && tar -czf backup.tar.gz Documents',
        expectedOut: '2\n(Đã tạo gói nén backup.tar.gz chứa Documents)',
        explain: [
          '<code>grep -i</code> bỏ qua phân biệt HOA/thường nên khớp được cả <code>failed</code> lẫn <code>Failed</code> trong file nhật ký.',
          '<code>tar -czf backup.tar.gz Documents</code> gồm 3 cờ ghép: <code>c</code> (tạo gói), <code>z</code> (nén gzip), <code>f</code> (chỉ định tên tệp đầu ra đứng ngay kế sau).'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/backup.tar.gz') && h.some(function (x) { return /grep.*messages/.test(x); }); }
      }
    ],
    quiz: [
      { q: 'Để ĐỔI TÊN tập tin "nhap.txt" thành "chinh-thuc.txt" trong cùng thư mục, bạn dùng lệnh nào?', o: ['rename nhap.txt chinh-thuc.txt', 'cp nhap.txt chinh-thuc.txt', 'mv nhap.txt chinh-thuc.txt', 'touch nhap.txt chinh-thuc.txt'], a: 2, why: 'Trên Linux, lệnh mv (move) vừa dùng để di chuyển file sang thư mục khác, vừa dùng để đổi tên file khi đứng cùng thư mục.' },
      { q: 'Sự khác biệt sống còn giữa hai toán tử chuyển hướng ">" và ">>" là gì?', o: ['Không có sự khác biệt nào', '">" xóa sạch nội dung cũ để ghi đè, còn ">>" giữ nguyên nội dung cũ và nối thêm vào cuối file', '">" nối thêm vào cuối file, còn ">>" ghi đè', '">>" chỉ dùng được cho thư mục'], a: 1, why: 'Một mũi tên (>) sẽ ghi đè toàn bộ tập tin; hai mũi tên (>>) sẽ ghi nối tiếp vào dòng cuối cùng.' },
      { q: 'Khi bạn muốn sao chép cả một thư mục "du-an" sang "du-an-backup", vì sao gõ "cp du-an du-an-backup" lại báo lỗi?', o: ['Vì lệnh cp không bao giờ sao chép được thư mục', 'Vì thiếu tùy chọn đệ quy "-r" (cp -r du-an du-an-backup) để sao chép cả thư mục và nội dung bên trong', 'Vì tên thư mục không được có dấu gạch ngang', 'Vì phải dùng lệnh mv thay cho cp'], a: 1, why: 'Mặc định cp chỉ chép file lẻ; muốn chép cả thư mục cùng các file/thư mục con bên trong, bắt buộc phải thêm tùy chọn -r (recursive).' },
      { q: 'Sự khác nhau giữa lệnh "rmdir rac" và "rm -r rac" là gì?', o: ['"rmdir" chỉ xóa được khi thư mục "rac" hoàn toàn RỖNG, còn "rm -r" xóa được cả thư mục đang chứa file bên trong', '"rmdir" xóa nhanh hơn "rm -r"', '"rm -r" chỉ xóa được file văn bản', 'Hai lệnh hoạt động giống hệt nhau'], a: 0, why: 'rmdir (remove empty directory) rất an toàn vì sẽ từ chối xóa nếu bên trong còn bất kỳ file nào; còn rm -r xóa đệ quy toàn bộ thư mục và mọi thứ bên trong.' },
      { q: 'Khi muốn tạo liền một mạch chuỗi thư mục lồng nhau "mkdir -p a/b/c", tùy chọn "-p" (parents) có tác dụng gì?', o: ['Đặt mật khẩu cho thư mục', 'Tự động tạo luôn các thư mục cha (a, b) nếu chúng chưa tồn tại và không báo lỗi nếu thư mục đã có sẵn', 'In tên thư mục ra máy in', 'Xóa thư mục sau khi tạo'], a: 1, why: 'Tùy chọn -p giúp tạo toàn bộ các thư mục cấp cha trên đường dẫn nếu chưa có và không báo lỗi "File exists" nếu thư mục đã tồn tại.' },
      { q: 'Bạn muốn xem nhanh 20 dòng nhật ký MỚI NHẤT nằm ở cuối cùng của file "/var/log/messages". Lệnh nào phù hợp nhất?', o: ['head -n 20 /var/log/messages', 'tail -n 20 /var/log/messages', 'wc -l /var/log/messages', 'ls -l /var/log/messages'], a: 1, why: 'Lệnh tail lấy phần đuôi (cuối) của file; tùy chọn -n 20 chỉ định lấy đúng 20 dòng cuối cùng.' },
      { q: 'Chuỗi lệnh "grep -i error log.txt | wc -l" thực hiện công việc gì?', o: ['Xóa tất cả các dòng có chữ error trong log.txt', 'Tìm các dòng có chữ "error" (không phân biệt hoa/thường nhờ -i) rồi đếm xem có tổng cộng bao nhiêu dòng như vậy', 'Đổi chữ error thành chữ wc trong file log.txt', 'Lưu số dòng của log.txt vào file tên là error'], a: 1, why: 'grep -i error lọc ra các dòng chứa error/ERROR/Error, sau đó dấu ống dẫn (|) chuyển kết quả đó sang lệnh wc -l để đếm số dòng.' },
      { q: 'Ký tự đại diện trong câu lệnh "rm *.tmp" sẽ xóa những tập tin nào trong thư mục hiện tại?', o: ['Chỉ xóa đúng 1 file tên là "*.tmp"', 'Xóa tất cả các file không ẩn có phần đuôi kết thúc bằng ".tmp" (ví dụ a.tmp, nhap123.tmp)', 'Xóa toàn bộ mọi file trong thư mục hiện tại', 'Chỉ xóa các file có đúng 1 ký tự trước .tmp'], a: 1, why: 'Dấu * khớp với chuỗi ký tự bất kỳ, nên *.tmp khớp với mọi tập tin kết thúc bằng đuôi .tmp.' },
      { q: 'Sự khác biệt cốt lõi giữa Hard link (ln a b) và Symbolic/Soft link (ln -s a b) là gì?', o: ['Không có sự khác biệt nào', 'Hard link trỏ trực tiếp chung một số Inode với file gốc (chỉ dùng cho file cùng phân vùng), còn Soft link là lối tắt trỏ theo đường dẫn tên file (trỏ được cả thư mục và khác phân vùng)', 'Soft link tự động nhân đôi dung lượng đĩa', 'Hard link dùng được cho thư mục mọi lúc'], a: 1, why: 'Nếu xóa file gốc, Hard link vẫn giữ nguyên dữ liệu chừng nào số đếm liên kết > 0, còn Soft link sẽ bị đứt (broken link).' },
      { q: 'Khi chạy "ls khong_ton_tai 2>/dev/null", ký hiệu "2>/dev/null" có tác dụng gì?', o: ['Lưu tên 2 file vào thư mục dev', 'Đẩy toàn bộ luồng thông báo lỗi (Standard Error – kênh số 2) vào "hố đen" /dev/null để màn hình gọn sạch', 'Chạy lệnh ls 2 lần liên tiếp', 'Xóa luôn thư mục hiện tại'], a: 1, why: 'Trong Linux, 0 là stdin, 1 là stdout, 2 là stderr. 2>/dev/null loại bỏ các dòng báo lỗi như "Permission denied" khi quét thư mục hệ thống.' }
    ]
  },

  {
    id: 'phan-quyen', title: 'Người dùng, nhóm & phân quyền', minutes: 30, level: 'Cơ bản', src: 'Chương 3',
    summary: 'Đọc ls -l từng ký tự, hiểu khác biệt rwx giữa File và Thư mục, chmod chữ & số, chown, sudo.',
    analogy: 'Mỗi file giống một căn phòng có <b>3 chiếc ổ khóa riêng</b>: khóa cho <b>Chủ nhà (u)</b>, khóa cho <b>Nhóm bạn (g)</b> và khóa cho <b>Khách lạ (o)</b>. Với <i>Thư mục</i>, quyền <b><code>x</code></b> chính là chìa khóa mở cửa bước chân vào phòng (<code>cd</code>) — mất quyền <code>x</code> thì đứng ngoài nhìn cũng không được vào!',
    practice: 'phan-quyen',
    body: `
<h3>1. Ba câu hỏi Linux tự hỏi mỗi khi bạn chạm vào một File hay Thư mục</h3>
<p>Linux là hệ điều hành đa người dùng (nhiều người có thể cùng đăng nhập vào 1 máy chủ). Vì vậy, mỗi file/thư mục đều gắn liền với 3 nhóm đối tượng:</p>
<ol>
<li><b>User (<code>u</code> – Chủ sở hữu):</b> Người tạo ra hoặc đứng tên sở hữu file đó.</li>
<li><b>Group (<code>g</code> – Nhóm):</b> Các đồng nghiệp cùng thuộc một nhóm chung (ví dụ nhóm <code>lophoc</code>, nhóm <code>dev</code>).</li>
<li><b>Others (<code>o</code> – Người khác):</b> Tất cả những tài khoản còn lại trên máy.</li>
</ol>
<pre><code># Kiểm tra xem mình là ai và đang thuộc những nhóm nào:
hocvien@linux-lab:~$ whoami
hocvien
hocvien@linux-lab:~$ id
uid=1000(hocvien) gid=1000(hocvien) groups=1000(hocvien),10(wheel)</code></pre>

<h3>2. Giải phẫu dòng kết quả <code>ls -l</code> từng ký tự một</h3>
<p>Khi gõ <code>ls -l</code>, cột đầu tiên gồm 10 ký tự chính là "bảng quyền hạn" của file/thư mục đó:</p>
<pre><code>-rwxr-xr--  1  hocvien  lophoc  120  Nov 2 12:00  baitap.sh
│└┬┘└┬┘└┬┘     └──┬──┘  └──┬─┘
│ │  │  │         │        └──── Nhóm sở hữu (Group: lophoc)
│ │  │  │         └───────────── Chủ sở hữu (User: hocvien)
│ │  │  └─ 3 ký tự cuối (Others - người khác): r-- (chỉ được đọc, không sửa, không chạy)
│ │  └──── 3 ký tự giữa (Group - cùng nhóm):   r-x (được đọc và chạy, dấu - ở giữa là không được sửa)
│ └─────── 3 ký tự đầu (User - chủ sở hữu):    rwx (toàn quyền: đọc + ghi + chạy)
└───────── Ký tự thứ 1 (Loại): "-" là tập tin thường, "d" là thư mục (directory), "l" là liên kết (link)</code></pre>
` + SVG_PERM_BREAKDOWN + `

<h4>⚠️ Điểm cực kỳ quan trọng: Ý nghĩa của <code>r</code>, <code>w</code>, <code>x</code> trên FILE khác với trên THƯ MỤC!</h4>
<p>Rất nhiều người mới thắc mắc: <i>"Tại sao thư mục lại cần quyền thực thi <code>x</code>?"</i> Hãy nhìn bảng so sánh dưới đây:</p>
<table>
<tr><th>Quyền</th><th>Giá trị số</th><th>Đối với TẬP TIN (File)</th><th>Đối với THƯ MỤC (Directory)</th></tr>
<tr><td><b><code>r</code> (read)</b></td><td><b>4</b></td><td>Đọc được nội dung bên trong file (<code>cat</code>, <code>less</code>).</td><td>Xem được danh sách tên file bên trong thư mục (<code>ls</code>).</td></tr>
<tr><td><b><code>w</code> (write)</b></td><td><b>2</b></td><td>Sửa đổi nội dung bên trong file (<code>echo &gt;</code>, <code>nano</code>).</td><td>Tạo file mới, xóa file hoặc đổi tên file nằm bên trong thư mục đó (<code>touch</code>, <code>rm</code>, <code>mv</code>).</td></tr>
<tr><td><b><code>x</code> (execute)</b></td><td><b>1</b></td><td>Chạy file đó như một chương trình / script (<code>./script.sh</code>).</td><td><b>Quyền bước chân đi vào thư mục (<code>cd</code>) và đi xuyên qua nó!</b> (Nếu thư mục mất quyền <code>x</code>, bạn không thể <code>cd</code> vào được dù có quyền <code>r</code>!).</td></tr>
<tr><td><b><code>-</code></b></td><td><b>0</b></td><td>Không có quyền tương ứng.</td><td>Không có quyền tương ứng.</td></tr>
</table>

<h3>3. Lệnh <code>chmod</code> (change mode) – 2 cách đổi quyền hạn</h3>

<h4>Cách 1: Dùng ký hiệu chữ (Dễ nhớ khi chỉ muốn bật/tắt 1 quyền cụ thể)</h4>
<p>Công thức: <code>chmod [Đối tượng: u/g/o/a][Toán tử: + hoặc - hoặc =][Quyền: r/w/x] tên_file</code></p>
<pre><code>chmod u+x script.sh     # Thêm (+) quyền chạy (x) cho chủ sở hữu (u) → biến file văn bản thành script chạy được!
chmod go-w baocao.txt   # Bỏ (-) quyền ghi (w) của cả nhóm (g) và người khác (o)
chmod a+r thongbao.txt  # Cho phép tất cả mọi người (a = all = ugo) đều được đọc (r)</code></pre>

<h4>Cách 2: Dùng 3 chữ số (Cộng điểm: <code>r=4</code>, <code>w=2</code>, <code>x=1</code>, <code>-=0</code> cho từng cụm User – Group – Others)</h4>
<pre><code># Ví dụ cách tính nhẩm cực nhanh:
# • rwx = 4 + 2 + 1 = 7 (toàn quyền)
# • rw- = 4 + 2 + 0 = 6 (đọc + ghi, không chạy)
# • r-x = 4 + 0 + 1 = 5 (đọc + chạy/đi vào, không sửa)
# • r-- = 4 + 0 + 0 = 4 (chỉ đọc)
# • --- = 0 + 0 + 0 = 0 (cấm hoàn toàn)</code></pre>
<details class="sec-fold">
<summary>📋 Bảng tra nhanh các con số chmod thường gặp nhất (644, 755, 600, 700)</summary>
<div class="sec-content">
<table>
<tr><th>Lệnh mẫu</th><th>Tương ứng chữ</th><th>Giải thích từng số</th><th>Khi nào sử dụng trong thực tế?</th></tr>
<tr><td><code>chmod 644 file.txt</code></td><td><code>-rw-r--r--</code></td><td>u=6 (rw-), g=4 (r--), o=4 (r--)</td><td>File văn bản, trang web tĩnh thông thường (chủ sửa được, người khác chỉ đọc).</td></tr>
<tr><td><code>chmod 755 script.sh</code></td><td><code>-rwxr-xr-x</code></td><td>u=7 (rwx), g=5 (r-x), o=5 (r-x)</td><td>File chương trình/script hoặc thư mục công khai (cần có <code>x</code> để chạy/đi vào).</td></tr>
<tr><td><code>chmod 600 bimat.txt</code></td><td><code>-rw-------</code></td><td>u=6 (rw-), g=0 (---), o=0 (---)</td><td>File mật khẩu, khóa riêng tư SSH (<code>id_ed25519</code>) – chỉ mình chủ sở hữu đọc/ghi.</td></tr>
<tr><td><code>chmod 700 ho-so</code></td><td><code>drwx------</code></td><td>u=7 (rwx), g=0 (---), o=0 (---)</td><td>Thư mục riêng tư – chỉ chủ sở hữu mới được <code>cd</code> vào và xem bên trong.</td></tr>
</table>
</div>
</details>
<div class="warn"><b>Tuyệt đối tránh thói quen xấu <code>chmod 777</code>:</b> Khi gặp lỗi <code>Permission denied</code>, đừng bao giờ "chữa cháy" bằng <code>chmod 777</code> (cho phép cả thế giới sửa/xóa file của bạn). Hãy kiểm tra bằng <code>ls -l</code> xem thiếu quyền gì rồi cấp đúng quyền đó (ví dụ <code>644</code>, <code>755</code> hoặc <code>700</code>).</div>

<h3>4. Quyền quản trị <code>sudo</code> và quản lý tài khoản</h3>
<pre><code>sudo lenh                           # Thực thi 1 lệnh với quyền tối cao root (sẽ hỏi mật khẩu của BẠN)
sudo useradd -m -s /bin/bash an     # Tạo user 'an' kèm thư mục nhà /home/an (-m) và dùng shell bash (-s)
sudo passwd an                      # Đặt hoặc đổi mật khẩu cho user 'an'
sudo usermod -aG wheel an           # Thêm (-a = append) user 'an' vào nhóm quản trị phụ (-G wheel trên CentOS/Rocky)
sudo chown an:lophoc baocao.txt     # Đổi chủ sở hữu thành 'an' và nhóm sở hữu thành 'lophoc'</code></pre>
<div class="warn">Khi thêm người dùng vào nhóm phụ bằng <code>usermod</code>, <b>luôn phải có chữ <code>-a</code> đi kèm <code>-G</code> (<code>usermod -aG</code>)</b>. Nếu chỉ viết <code>usermod -G wheel an</code> (thiếu <code>-a</code>), người đó sẽ bị xóa khỏi tất cả các nhóm phụ cũ!</div>

<details class="sec-fold">
<summary>🗄️ 5. Bốn tệp CSDL User/Group, <code>umask</code>, Quyền đặc biệt (SUID/SGID/Sticky), ACL &amp; SELinux (Chuẩn Chương 3)</summary>
<div class="sec-content">
<ul>
<li><b>4 tệp cơ sở dữ liệu tài khoản:</b> <code>/etc/passwd</code> (danh bạ user, UID, home, shell), <code>/etc/shadow</code> (mật khẩu đã băm &amp; hạn đổi mật khẩu — quyền <code>000</code>/chỉ root đọc), <code>/etc/group</code> (danh bạ nhóm) và <code>/etc/gshadow</code>. Dùng <code>id</code>, <code>whoami</code>, <code>groups</code> để xem danh tính hiện tại, <code>su - an</code> để chuyển sang user khác, <code>sudo visudo</code> để sửa cấu hình ủy quyền an toàn, và <code>userdel -r an</code> để xóa user kèm thư mục nhà.</li>
<li><b>Mặt nạ quyền mặc định <code>umask</code>:</b> Thường mặc định là <code>0022</code>. File mới bắt đầu từ <code>666 - 022 = 644</code> (không tự cấp quyền chạy <code>x</code> để an toàn); Thư mục mới bắt đầu từ <code>777 - 022 = 755</code>.</li>
<li><b>3 Quyền đặc biệt (số bát phân thứ 4 đứng đầu):</b>
  <br>• <b>SUID (<code>4</code>, chữ <code>s</code> ở vị trí u):</b> Khi chạy file, tiến trình tạm mượn quyền của chủ sở hữu file (ví dụ <code>/usr/bin/passwd</code> giúp user tự đổi mật khẩu của mình dù <code>/etc/shadow</code> thuộc root).
  <br>• <b>SGID (<code>2</code>, chữ <code>s</code> ở vị trí g):</b> Áp lên thư mục làm việc chung (<code>chmod 2770 du-an</code>) giúp mọi file tạo mới bên trong <i>tự kế thừa nhóm của thư mục</i>!
  <br>• <b>Sticky Bit (<code>1</code>, chữ <code>t</code> ở vị trí o):</b> Gắn trên thư mục dùng chung như <code>/tmp</code> (<code>chmod 1777 /tmp</code> → <code>drwxrwxrwt</code>) để ai cũng tạo được file nhưng <i>chỉ chủ sở hữu file hoặc root mới được xóa file của mình</i>.</li>
<li><b>ACL &amp; SELinux trên CentOS:</b> Khi cần cấp quyền lẻ cho đúng 1 user cụ thể mà không đổi owner/group chính, dùng <b>ACL</b> (<code>setfacl -m u:an:rw file.txt</code>, xem bằng <code>getfacl file.txt</code>). Ngoài quyền chuẩn, CentOS mặc định bật <b>SELinux</b> kiểm soát ngữ cảnh tiến trình (kiểm tra bằng <code>getenforce</code> và <code>ls -Z</code>; dịch vụ hay bị chặn truy cập nếu chép file sai ngữ cảnh nhãn SELinux).</li>
</ul>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 5:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để trải nghiệm trực tiếp lỗi <code>Permission denied</code> trên thư mục khóa <code>000</code> và mở khóa bằng <code>chmod 700</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi làm <a href="#/practice/phan-quyen">🎯 Thử thách 4: Phân quyền đúng chỗ</a>.</div>`,
    lab: {
      intro: 'Trong thư mục hiện tại có thư mục "ho-so" đang bị khóa quyền 000 (d---------). Hãy thử tự chạm vào lỗi Permission denied rồi mở khóa nó:',
      steps: [
        { cmd: 'ls -l', label: 'Quan sát chuỗi quyền d--------- của thư mục ho-so và file script.sh.', check: function (sh, h) { return h.some(function (x) { return /\bls\b.*-.*l/.test(x); }); } },
        { cmd: 'cd ho-so', label: 'Thử đi vào ho-so để tận mắt thấy lỗi Permission denied (thiếu quyền x).', check: function (sh, h) { return h.some(function (x) { return /\bcd\s+ho-so/.test(x); }); } },
        { cmd: 'chmod 700 ho-so', label: 'Cấp lại quyền rwx------ (700) cho thư mục ho-so.', check: function (sh) { var n = sh.node('/home/hocvien/ho-so'); return !!n && ((n.mode >> 6) & 7) === 7; } },
        { cmd: 'cd ho-so && ls', label: 'Bước vào trong ho-so và liệt kê xem file gì nằm bên trong (luong.txt).', check: function (sh) { return sh.cwd === '/home/hocvien/ho-so'; } }
      ]
    },
    drills: [
      {
        id: 'd5_easy', diff: 'easy', title: 'Bài 5.1: Cấp quyền thực thi cho script.sh & chạy thử',
        desc: 'Tệp script.sh hiện đang có quyền 644 (-rw-r--r--). Hãy thêm quyền thực thi (x) cho chủ sở hữu và chạy trực tiếp ./script.sh.',
        hints: [
          { title: 'Hướng 1 (Dùng chmod dạng ký hiệu u+x)', body: 'Cấp riêng quyền <code>x</code> cho <code>u</code> (user/chủ file), sau đó chạy bằng tiền tố thư mục hiện tại <code>./</code>.' },
          { title: 'Hướng 2 (Dùng mã số bát phân 755 hoặc 700)', body: 'Mã <code>755</code> đặt thành <code>rwxr-xr-x</code>: chủ sở hữu đủ đọc/ghi/chạy (7), người khác chỉ đọc/chạy (5).' }
        ],
        answer: 'chmod u+x script.sh && ./script.sh',
        expectedOut: 'hi',
        explain: [
          '<code>u+x</code> chỉ bật thêm bit thực thi cho chủ sở hữu mà vẫn giữ nguyên các quyền đọc/ghi hiện có của nhóm và người khác.',
          'Gõ <code>./script.sh</code> yêu cầu shell chạy file tại thư mục hiện tại vì lý do bảo mật Linux không tìm file chạy tự động ở <code>.</code>.'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/script.sh'); return !!n && ((n.mode >> 6) & 1) === 1 && h.some(function (x) { return /\.\/script\.sh/.test(x); }); }
      },
      {
        id: 'd5_exam', diff: 'exam', title: 'Bài 5.2: Khóa tệp bí mật 600 & kiểm tra danh tính tài khoản',
        desc: 'Đặt quyền cho tệp bimat.txt sao cho CHỈ chủ sở hữu được đọc và ghi (600), đồng thời kiểm tra thông tin UID/nhóm bằng id và groups.',
        hints: [
          { title: 'Hướng 1 (Quy đổi 6-0-0 sang bát phân)', body: '<code>rw-</code> = 4+2 = 6; nhóm và người khác không có quyền gì = 0 → truyền <code>600</code> cho <code>chmod</code>.' },
          { title: 'Hướng 2 (Dùng ký hiệu go=)', body: 'Hoặc gán rõ ràng <code>chmod u=rw,go= bimat.txt</code> để xóa sạch mọi quyền của Group và Others.' }
        ],
        answer: 'chmod 600 bimat.txt && id && groups',
        expectedOut: 'uid=1000(hocvien) gid=1000(hocvien) groups=1000(hocvien),10(wheel)\nhocvien wheel',
        explain: [
          '<code>600</code> (<code>-rw-------</code>) là chuẩn bắt buộc cho khóa bí mật SSH (<code>~/.ssh/id_ed25519</code>) hoặc tệp mật khẩu cá nhân.',
          '<code>id</code> cho biết UID <code>1000</code> (user thường, còn root là <code>0</code>) và việc bạn nằm trong nhóm <code>wheel</code> (nhóm được phép dùng <code>sudo</code> trên CentOS/Rocky).'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/bimat.txt'); return !!n && (n.mode & 0o777) === 0o600 && h.some(function (x) { return /\b(id|groups)\b/.test(x); }); }
      },
      {
        id: 'd5_hard', diff: 'hard', title: 'Bài 5.3: Mở khóa thư mục ho-so (700) & đổi chủ sở hữu bằng sudo chown',
        desc: 'Thư mục ho-so đang bị khóa 000. Hãy mở khóa thành 700, đọc file bên trong, và đổi chủ tệp bimat.txt sang user "an" nhóm "wheel" bằng sudo chown.',
        hints: [
          { title: 'Hướng 1 (Mở quyền thư mục trước khi đọc bên trong)', body: 'Đặt <code>chmod 700 ho-so</code> rồi <code>cat ho-so/luong.txt</code>; riêng lệnh <code>chown</code> bắt buộc đi kèm <code>sudo</code>.' },
          { title: 'Hướng 2 (Kiểm tra lại bằng ls -l)', body: 'Chạy <code>ls -l bimat.txt</code> sau lệnh <code>sudo chown an:wheel bimat.txt</code> để xác nhận cột chủ/nhóm đã đổi.' }
        ],
        answer: 'chmod 700 ho-so && cat ho-so/luong.txt && sudo chown an:wheel bimat.txt',
        expectedOut: '1000',
        explain: [
          'Thư mục mất bit <code>x</code> sẽ chặn cả <code>cd</code> lẫn <code>cat ho-so/luong.txt</code> (Permission denied ở tầng duyệt đường dẫn); khôi phục <code>700</code> giải quyết ngay lỗi này.',
          'Chỉ <code>root</code>/<code>sudo</code> mới được phép chuyển quyền sở hữu tệp cho tài khoản khác qua <code>chown user:group</code> để tránh mạo danh sở hữu.'
        ],
        check: function (sh) {
          var d = sh.node('/home/hocvien/ho-so');
          var f = sh.node('/home/hocvien/bimat.txt');
          return !!d && ((d.mode >> 6) & 7) === 7 && !!f && f.owner === 'an';
        }
      }
    ],
    quiz: [
      { q: 'Khi chạy "ls -l", bạn thấy chuỗi quyền "-rwxr-xr--". Ba ký tự ở giữa ("r-x") quy định quyền hạn cho đối tượng nào?', o: ['Chủ sở hữu tập tin (User)', 'Những người cùng nhóm sở hữu (Group)', 'Tất cả những người dùng khác (Others)', 'Chỉ riêng tài khoản root'], a: 1, why: 'Sau ký tự đầu tiên chỉ loại file (-/d), 9 ký tự tiếp theo chia làm 3 cụm: 3 ký tự đầu cho User (rwx), 3 ký tự giữa cho Group (r-x), và 3 ký tự cuối cho Others (r--).' },
      { q: 'Lệnh "chmod 644 baocao.txt" sẽ thiết lập quyền hạn nào dưới đây?', o: ['rwxr-xr-x', 'rw-r--r--', 'rwx------', 'rw-rw-r--'], a: 1, why: '6 = 4(r) + 2(w) = rw-; 4 = 4(r) = r--. Do đó 644 tương ứng với rw-r--r--.' },
      { q: 'Bạn mới viết xong file "backup.sh". Muốn cấp thêm quyền thực thi (chạy) cho chủ sở hữu tập tin này, bạn gõ lệnh nào?', o: ['chmod u+x backup.sh', 'chmod u-x backup.sh', 'chown +x backup.sh', 'chmod 600 backup.sh'], a: 0, why: 'u là user (chủ sở hữu), + là thêm quyền, x là execute (thực thi). Ngoài ra chmod +x hoặc chmod 755 cũng giúp file chạy được.' },
      { q: 'Đối với một THƯ MỤC (Directory), quyền "x" (execute) có ý nghĩa thực tế là gì?', o: ['Cho phép xóa thư mục đó', 'Cho phép bước chân đi vào thư mục đó bằng lệnh cd và truy cập các mục bên trong', 'Biến thư mục thành một chương trình chạy được', 'Không có tác dụng gì đối với thư mục'], a: 1, why: 'Trên thư mục, quyền x là quyền "đi qua / bước vào" (traverse). Nếu thư mục không có quyền x, lệnh cd vào thư mục đó sẽ bị báo lỗi Permission denied.' },
      { q: 'Một tập tin chứa khóa bí mật SSH (như id_ed25519 hoặc bimat.txt) cần được bảo vệ để CHỈ chủ sở hữu mới đọc/ghi được, còn nhóm và người khác bị cấm hoàn toàn. Bạn dùng lệnh nào?', o: ['chmod 777 bimat.txt', 'chmod 755 bimat.txt', 'chmod 600 bimat.txt', 'chmod 644 bimat.txt'], a: 2, why: '600 tương ứng với -rw-------: chủ sở hữu có quyền đọc+ghi (6), còn group (0) và others (0) hoàn toàn không có quyền gì.' },
      { q: 'Vì sao khi thêm người dùng "an" vào nhóm phụ "wheel", ta phải gõ "sudo usermod -aG wheel an" (có chữ -a) thay vì chỉ gõ "-G"?', o: ['Vì không có -a thì lệnh không chạy được', 'Vì -a (append) giúp nối thêm vào nhóm mới mà KHÔNG làm mất các nhóm phụ cũ của người dùng đó', 'Vì -a dùng để đặt mật khẩu tự động', 'Vì -a có nghĩa là admin'], a: 1, why: 'Nếu dùng -G mà thiếu -a (append), danh sách nhóm phụ của user sẽ bị ghi đè hoàn toàn bằng nhóm mới, làm mất mọi nhóm phụ trước đó.' },
      { q: 'Trong chuỗi quyền "drwx------", chữ cái "d" đứng đầu tiên cho biết điều gì?', o: ['Đây là một tập tin đã bị xóa (deleted)', 'Đây là một thư mục (directory), chỉ chủ sở hữu mới có quyền truy cập (700)', 'Đây là một ổ đĩa cứng', 'Tập tin này đang được tải xuống (download)'], a: 1, why: 'Ký tự đầu tiên trong ls -l cho biết loại đối tượng: "d" là directory (thư mục), "-" là file thường.' },
      { q: 'Lệnh nào dùng để đổi chủ sở hữu của tập tin "web.conf" sang cho người dùng "an" và nhóm "dev"?', o: ['sudo chmod an:dev web.conf', 'sudo chown an:dev web.conf', 'sudo usermod an:dev web.conf', 'sudo passwd an:dev web.conf'], a: 1, why: 'chown (change owner) dùng để đổi người sở hữu và nhóm sở hữu theo cú pháp user:group.' },
      { q: 'Thư mục /tmp có chuỗi quyền là "drwxrwxrwt" (chmod 1777). Chữ "t" (Sticky Bit) ở cuối có ý nghĩa gì?', o: ['Ai cũng có thể xóa file của người khác trong /tmp', 'Mọi người đều có thể tạo file trong /tmp, nhưng chỉ chủ nhân của file đó (hoặc root) mới có quyền xóa/đổi tên file của chính mình', 'Thư mục chỉ tồn tại tạm trong RAM 1 giây', 'Bắt buộc dùng mật khẩu khi mở thư mục'], a: 1, why: 'Sticky Bit (giá trị bát phân đầu = 1) bảo vệ file trong các thư mục dùng chung công cộng như /tmp để người dùng A không xóa nhầm file của người dùng B.' },
      { q: 'Trên Linux, tệp nào lưu mật khẩu đã được mã hóa (băm) của người dùng và được bảo vệ chặt chẽ không cho tài khoản thường đọc?', o: ['/etc/passwd', '/etc/shadow', '/etc/group', '/home/passwd'], a: 1, why: '/etc/passwd lưu danh bạ thông tin công khai (UID, home, shell) ai cũng đọc được; còn chuỗi mật khẩu băm nằm tách riêng trong /etc/shadow.' }
    ]
  },

  {
    id: 'mang-ssh', title: 'Mạng cơ bản & SSH', minutes: 25, level: 'Trung bình', src: 'Chương 4',
    summary: 'Đọc kết quả ip a, ip route, khoanh vùng lỗi mạng với ping, đăng nhập từ xa bằng SSH và cặp khóa.',
    analogy: 'Kiểm tra mạng trên Linux giống đi bưu điện gửi thư: <b><code>ip a</code></b> xem nhà bạn đã gắn số nhà (IP) chưa; <b><code>ip route</code></b> xem cổng ra đầu ngõ (Gateway); <b><code>ping 8.8.8.8</code></b> thử gửi thư qua đường bưu cục; còn <b><code>ping google.com</code></b> kiểm tra cuốn danh bạ đổi tên sang địa chỉ (DNS).',
    body: `
<h3>1. Quy trình kiểm tra mạng 4 bước (Từ trong ra ngoài)</h3>
<p>Khi một máy chủ Linux báo "không vào được mạng", đừng đoán mò! Hãy kiểm tra tuần tự từng tầng từ trong máy ra ngoài Internet bằng 4 lệnh sau:</p>

<pre><code># BƯỚC 1: Xem máy đã có địa chỉ IP chưa? (lệnh: ip a   – viết tắt của ip address)
hocvien@linux-lab:~$ ip a
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP
    inet 192.168.1.50/24 brd 192.168.1.255 scope global eth0</code></pre>
<ul>
<li><code>lo</code> (Loopback <code>127.0.0.1</code>): đường mạng tự nói chuyện với chính mình trong máy.</li>
<li><code>eth0</code> (hoặc <code>ens33</code>, <code>enp0s3</code>): card mạng thật. Nhìn chữ <code>state UP</code> (đã bật) và dòng <code>inet 192.168.1.50/24</code> (địa chỉ IP của máy là <code>192.168.1.50</code>).</li>
</ul>

<pre><code># BƯỚC 2: Xem đường ra cổng mạng (Gateway) là IP nào? (lệnh: ip route)
hocvien@linux-lab:~$ ip route
default via 192.168.1.1 dev eth0 proto static metric 100
# → Cổng ra mạng (default gateway / router) có IP là 192.168.1.1

# BƯỚC 3: Thử ping ra ngoài Internet bằng ĐỊA CHỈ IP (8.8.8.8 là máy chủ Google)
# Tùy chọn -c 4 (count = 4): chỉ gửi đúng 4 gói tin rồi tự dừng (trên Linux nếu không có -c, lệnh ping sẽ chạy mãi tới khi bấm Ctrl+C!)
hocvien@linux-lab:~$ ping -c 4 8.8.8.8
PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=115 time=12.4 ms
--- 8.8.8.8 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss   ← 0% loss nghĩa là đường truyền Internet THÔNG!

# BƯỚC 4: Thử ping bằng TÊN MIỀN chữ (google.com) để kiểm tra DNS (dịch tên miền thành IP)
hocvien@linux-lab:~$ ping -c 4 google.com</code></pre>

<div class="tip"><b>Tư duy khoanh vùng lỗi mạng trong 30 giây:</b>
<br>• Nếu <code>ping 8.8.8.8</code> <b>thành công</b> nhưng <code>ping google.com</code> <b>báo lỗi không tìm thấy</b> → Đường mạng vẫn thông, chỉ bị lỗi cấu hình <b>DNS</b> (máy không dịch được tên miền ra số IP, kiểm tra <code>/etc/resolv.conf</code>).
<br>• Nếu <code>ping 8.8.8.8</code> cũng lỗi → Thử <code>ping 192.168.1.1</code> (Gateway). Nếu không tới được cả Gateway → Lỗi cáp mạng, card mạng chưa <code>UP</code> hoặc sai IP nội bộ.</div>

<h3>2. Xem cổng dịch vụ đang lắng nghe: <code>ss -tuln</code></h3>
<p>Khi cài web (cổng 80/443) hay SSH (cổng 22), làm sao biết dịch vụ đã thực sự mở cổng chờ kết nối?</p>
<pre><code>sudo ss -tuln
# Giải thích từng chữ cái trong tùy chọn -tuln:
#   -t (tcp): hiện kết nối TCP
#   -u (udp): hiện kết nối UDP
#   -l (listening): chỉ hiện các cổng đang mở lắng nghe
#   -n (numeric): hiện số hiệu cổng (22, 80, 443) thay vì đổi thành chữ</code></pre>

<details class="sec-fold">
<summary>🖥️ Mở rộng: Cấu hình mạng &amp; tên máy trên họ Red Hat (hostnamectl, nmcli)</summary>
<div class="sec-content">
<pre><code>hostnamectl                                # Xem tên máy (hostname) và phiên bản hệ điều hành
sudo hostnamectl set-hostname may-chu-01   # Đổi tên máy thành may-chu-01
nmcli device status                        # Xem trạng thái các card mạng bằng NetworkManager
nmcli connection show                      # Xem danh sách cấu hình kết nối mạng</code></pre>
</div>
</details>

<h3>3. SSH – Điều khiển máy chủ từ xa & Đăng nhập bằng cặp khóa (SSH Key)</h3>
<p>Trong công việc thực tế, máy chủ Linux đặt ở trung tâm dữ liệu không có màn hình. Bạn ngồi ở laptop cá nhân và dùng lệnh <code>ssh</code> để mở Terminal của máy chủ từ xa:</p>
<pre><code># 1. Đăng nhập từ xa bằng mật khẩu (cú pháp: ssh ten_user@dia_chi_ip)
ssh hocvien@192.168.1.50

# 2. Tạo cặp khóa SSH (an toàn hơn mật khẩu rất nhiều, chống dò mật khẩu):
# Tùy chọn -t ed25519: chọn thuật toán mã hóa hiện đại, ngắn gọn và bảo mật cao
ssh-keygen -t ed25519
# → Sinh ra 2 file trong thư mục ẩn ~/.ssh/:
#   • ~/.ssh/id_ed25519      (KHÓA RIÊNG TƯ / Private Key – giữ bí mật tuyệt đối, quyền 600!)
#   • ~/.ssh/id_ed25519.pub  (KHÓA CÔNG KHAI / Public Key – giống ổ khóa để đem gắn lên máy chủ)

# 3. Gửi khóa công khai (.pub) lên máy chủ từ xa:
ssh-copy-id hocvien@192.168.1.50

# 4. Sao chép file qua lại giữa máy bạn và máy chủ từ xa qua đường SSH (lệnh scp):
scp baocao.txt hocvien@192.168.1.50:/home/hocvien/</code></pre>
<div class="warn"><b>Cẩn thận khi sửa cấu hình SSH (<code>/etc/ssh/sshd_config</code>):</b> Trước khi tắt đăng nhập bằng mật khẩu (<code>PasswordAuthentication no</code>) và khởi động lại <code>sshd</code>, hãy <b>giữ nguyên cửa sổ SSH hiện tại đừng đóng</b>, đồng thời mở một cửa sổ Terminal thứ hai đăng nhập thử. Nếu cấu hình sai, bạn vẫn còn cửa sổ đầu tiên để sửa lại, tránh tự khóa mình ở ngoài máy chủ!</div>

<details class="sec-fold">
<summary>🛡️ 4. Cấu hình IP tĩnh với <code>nmcli</code>, Tường lửa <code>firewalld</code>, Telnet vs SSH &amp; Chia sẻ mạng NFS / Samba (Chuẩn Chương 4)</summary>
<div class="sec-content">
<ul>
<li><b>Đặt tên máy &amp; Ánh xạ tên cục bộ:</b> Dùng <code>hostnamectl</code> xem tên máy và <code>sudo hostnamectl set-hostname web01</code> để đổi vĩnh viễn; sửa <code>/etc/hosts</code> để ánh xạ nhanh <code>IP ↔ tên nội bộ</code> khi chưa cần DNS riêng. Tệp <code>/etc/resolv.conf</code> khai báo máy chủ DNS (ví dụ <code>nameserver 8.8.8.8</code>).</li>
<li><b>Đặt IP tĩnh chuẩn trên CentOS 7/8/9 bằng NetworkManager (<code>nmcli</code>):</b> Kiểm tra bằng <code>nmcli device status</code> và <code>nmcli con show</code>. Tránh đổi trực tiếp bằng <code>ip addr add</code> vì bị mất sau reboot — hãy dùng <code>nmcli con mod eth0 ipv4.addresses 192.168.1.50/24 ipv4.gateway 192.168.1.1 ipv4.dns 8.8.8.8 ipv4.method manual</code> rồi chạy <code>nmcli con up eth0</code> (hoặc dùng giao diện TUI <code>nmtui</code>).</li>
<li><b>Tường lửa <code>firewalld</code> trên CentOS:</b> Kiểm tra trạng thái <code>firewall-cmd --state</code> và luật hiện tại <code>firewall-cmd --list-all</code>. Muốn mở cổng web cố định qua reboot: <code>sudo firewall-cmd --add-service=http --permanent &amp;&amp; sudo firewall-cmd --reload</code>.</li>
<li><b>Telnet vs SSH &amp; Truyền tệp:</b> <b>Telnet (port 23)</b> truyền toàn bộ dữ liệu và mật khẩu dạng <i>văn bản thuần không mã hóa</i> nên tuyệt đối <b>không dùng để đăng nhập quản trị</b> — ngày nay chỉ mượn lệnh <code>telnet IP PORT</code> (hoặc <code>nc -zv</code>) để kiểm tra cổng có đang thông không. Toàn bộ quản trị và truyền file đều qua <b>SSH (port 22)</b>: dùng <code>scp</code> (chép nhanh 1 file), <code>sftp</code> (phiên tương tác giống FTP nhưng mã hóa), hoặc <code>rsync -avz</code> (đồng bộ thông minh phần thay đổi).</li>
<li><b>Chia sẻ thư mục qua mạng (Share):</b> <b>NFS</b> là chuẩn tốc độ cao giữa các máy Linux với nhau (<code>/etc/exports</code>, <code>mount -t nfs</code>); <b>Samba (SMB/CIFS)</b> dùng chia sẻ chung với máy Windows; còn <b>SSHFS</b> gắn nhanh thư mục máy chủ từ xa thông qua chính tài khoản SSH mà không cần mở thêm dịch vụ chia sẻ mới.</li>
</ul>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 6:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để tự kiểm tra <code>ip a</code>, <code>ip route</code>, <code>ping</code> và <code>ss -tuln</code>.
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi xem thêm <a href="#/problems">🧰 Cẩm nang xử lý sự cố</a> (mục Mất mạng / SSH).</div>`,
    lab: {
      intro: 'Thực hành quy trình kiểm tra mạng từ trong ra ngoài và xem cổng dịch vụ đang lắng nghe:',
      steps: [
        { cmd: 'ip a', label: 'Xem địa chỉ IP của card mạng eth0 (192.168.1.50).', check: function (sh, h) { return h.some(function (x) { return /\bip\s+a/.test(x); }); } },
        { cmd: 'ip route', label: 'Tìm địa chỉ cổng mạng mặc định (default gateway).', check: function (sh, h) { return h.some(function (x) { return /\bip\s+r/.test(x); }); } },
        { cmd: 'ping -c 2 8.8.8.8', label: 'Kiểm tra kết nối Internet bằng IP (nhớ thêm -c 2).', check: function (sh, h) { return h.some(function (x) { return /\bping\b.*8\.8\.8\.8/.test(x); }); } },
        { cmd: 'ping -c 2 google.com', label: 'Kiểm tra phân giải tên miền (DNS) bằng tên miền.', check: function (sh, h) { return h.some(function (x) { return /\bping\b.*google\.com/.test(x); }); } },
        { cmd: 'ss -tuln', label: 'Xem các cổng mạng (port 22, 80) đang mở lắng nghe.', check: function (sh, h) { return h.some(function (x) { return /\bss\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd6_easy', diff: 'easy', title: 'Bài 6.1: Kiểm tra tên máy, trạng thái NetworkManager & DNS',
        desc: 'Xem tên máy chủ bằng hostnamectl, trạng thái card mạng bằng nmcli device status và đọc file DNS /etc/resolv.conf.',
        hints: [
          { title: 'Hướng 1 (Dùng bộ ba lệnh trạng thái mạng CentOS)', body: 'Lần lượt kiểm tra hostname bằng <code>hostnamectl</code>, trạng thái interface qua <code>nmcli device status</code> và đọc file cấu hình DNS trong <code>/etc</code>.' },
          { title: 'Hướng 2 (Kiểm tra IP và kết nối ngắn gọn)', body: 'Ngoài <code>nmcli</code>, bạn có thể viết tắt <code>nmcli d</code> để xem danh sách thiết bị mạng đang kết nối.' }
        ],
        answer: 'hostnamectl && nmcli device status && cat /etc/resolv.conf',
        expectedOut: 'Static hostname: linux-lab\neth0  ethernet  connected  eth0\nnameserver 8.8.8.8',
        explain: [
          '<code>nmcli</code> là công cụ chính thức của NetworkManager trên CentOS/Rocky để kiểm tra và đặt IP tĩnh vĩnh viễn.',
          '<code>/etc/resolv.conf</code> chứa các dòng <code>nameserver</code> quy định địa chỉ máy chủ phân giải tên miền DNS.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bhostnamectl\b/.test(x); }) && h.some(function (x) { return /\bnmcli\b/.test(x); }); }
      },
      {
        id: 'd6_exam', diff: 'exam', title: 'Bài 6.2: Khoanh vùng lỗi mạng 4 bước & soi cổng đang mở',
        desc: 'Kiểm tra IP (ip a), cổng gateway (ip route), gửi đúng 2 gói ping tới 8.8.8.8 rồi liệt kê các cổng lắng nghe với ss -tuln.',
        hints: [
          { title: 'Hướng 1 (Đi từ card mạng ra ngoài)', body: 'Nhớ truyền cờ <code>-c 2</code> cho <code>ping</code> để chỉ gửi 2 gói tin thay vì chạy vô hạn trên Linux.' },
          { title: 'Hướng 2 (Soi cổng lắng nghe SSH & Web)', body: 'Bộ cờ <code>-tuln</code> của <code>ss</code> giúp xem nhanh port <code>:22</code> (SSH) và <code>:80</code> (HTTP) dưới dạng số.' }
        ],
        answer: 'ip a && ip route && ping -c 2 8.8.8.8 && ss -tuln',
        expectedOut: 'eth0: inet 192.168.1.50/24\ndefault via 192.168.1.1\n2 packets transmitted, 2 received\nLISTEN ... :22 ... :80',
        explain: [
          'Quy trình 4 tầng giúp phân biệt ngay mất mạng do đứt card, mất gateway, đứt đường truyền hay lỗi DNS.',
          '<code>-n</code> (<i>numeric</i>) trong <code>ss -tuln</code> giữ nguyên số cổng <code>22, 80</code> thay vì dịch sang chữ.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bip\s+r/.test(x); }) && h.some(function (x) { return /\bping\b.*-c/.test(x); }) && h.some(function (x) { return /\bss\b/.test(x); }); }
      },
      {
        id: 'd6_hard', diff: 'hard', title: 'Bài 6.3: Kiểm tra & mở thêm dịch vụ https trên tường lửa firewalld',
        desc: 'Kiểm tra danh sách luật firewall hiện tại (firewall-cmd --list-all), sau đó mở dịch vụ https bằng quyền sudo và kiểm tra lại.',
        hints: [
          { title: 'Hướng 1 (Dùng firewall-cmd kèm --add-service=https)', body: 'Xem luật cũ bằng <code>--list-all</code>; thao tác thay đổi tường lửa hệ thống cần <code>sudo</code> ở đầu lệnh.' },
          { title: 'Hướng 2 (Kiểm tra trạng thái daemon trước)', body: 'Có thể kiểm tra <code>firewall-cmd --state</code> để chắc chắn tường lửa đang chạy (<code>running</code>).' }
        ],
        answer: 'firewall-cmd --list-all && sudo firewall-cmd --add-service=https && firewall-cmd --list-all',
        expectedOut: 'public (active)\n  services: ssh http\nsuccess\n  services: ssh http https',
        explain: [
          'Cờ <code>--add-service=https</code> mở sẵn đúng port <code>443/tcp</code> theo cấu hình định nghĩa dịch vụ chuẩn của <code>firewalld</code>.',
          'Trên máy chủ CentOS thật, thêm <code>--permanent &amp;&amp; sudo firewall-cmd --reload</code> để luật tồn tại sau khi khởi động lại.'
        ],
        check: function (sh) { return sh.firewall && sh.firewall.services.indexOf('https') >= 0; }
      }
    ],
    quiz: [
      { q: 'Khi kiểm tra mạng, bạn gõ "ping -c 4 8.8.8.8" thì thành công (0% packet loss), nhưng gõ "ping -c 4 google.com" lại báo lỗi không phân giải được tên miền. Nguyên nhân nằm ở đâu?', o: ['Đứt dây mạng hoặc hỏng card mạng', 'Lỗi cấu hình DNS (máy không dịch được tên miền chữ sang địa chỉ IP)', 'Máy chủ bị đầy ổ cứng', 'Bị sai quyền hạn trên thư mục /home'], a: 1, why: 'Ping tới được 8.8.8.8 chứng tỏ kết nối mạng ra Internet đã thông suốt; việc không ping được tên miền google.com chỉ ra lỗi ở khâu phân giải tên miền (DNS).' },
      { q: 'Tại sao trên Linux khi dùng lệnh ping kiểm tra nhanh, người ta thường thêm tùy chọn "-c 4" (ví dụ: ping -c 4 8.8.8.8)?', o: ['Để tăng tốc độ mạng lên 4 lần', 'Để chỉ gửi đúng 4 gói tin rồi tự dừng lại (vì mặc định ping trên Linux sẽ chạy liên tục cho đến khi bấm Ctrl+C)', 'Để ping cùng lúc 4 máy chủ khác nhau', 'Để dùng giao thức IPv4'], a: 1, why: 'Khác với Windows (mặc định ping 4 lần rồi dừng), lệnh ping trên Linux chạy liên tục vô hạn nếu không có tùy chọn -c (count).' },
      { q: 'Khi tạo cặp khóa SSH bằng lệnh "ssh-keygen -t ed25519", tập tin nào là KHÓA RIÊNG TƯ (Private Key) mà bạn tuyệt đối KHÔNG được gửi cho ai?', o: ['id_ed25519.pub', 'id_ed25519 (file không có đuôi .pub)', 'authorized_keys', 'known_hosts'], a: 1, why: 'File id_ed25519 (không có đuôi .pub) là khóa riêng tư, phải giữ bí mật tuyệt đối với quyền 600; còn id_ed25519.pub là khóa công khai dùng để chép lên máy chủ.' },
      { q: 'Câu lệnh hiện đại và chuẩn xác nhất để xem địa chỉ IP của các card mạng trên Linux hiện nay là gì?', o: ['ipconfig /all', 'ip a (hoặc ip addr)', 'ping localhost', 'ssh -ip'], a: 1, why: '"ip a" (thuộc bộ iproute2) là lệnh chuẩn trên mọi bản Linux hiện đại; còn "ipconfig" là lệnh của Windows.' },
      { q: 'Khi gõ lệnh "ip route", dòng kết quả "default via 192.168.1.1 dev eth0" cho bạn biết thông tin gì?', o: ['Địa chỉ IP của chính máy bạn là 192.168.1.1', 'Cổng ra mạng mặc định (Default Gateway / Router) là 192.168.1.1 đi qua card mạng eth0', 'Có 100 máy tính đang kết nối vào eth0', 'Card mạng eth0 đang bị tắt'], a: 1, why: '"default via 192.168.1.1" chỉ ra địa chỉ của Default Gateway (cổng router để đi ra ngoài mạng nội bộ).' },
      { q: 'Để kiểm tra xem trên máy chủ đang có những cổng mạng (port) TCP/UDP nào đang mở ở trạng thái lắng nghe (Listening), bạn dùng lệnh nào?', o: ['sudo ss -tuln', 'ip route show', 'ping -l', 'ssh-copy-id'], a: 0, why: 'Lệnh "ss -tuln" hiển thị các socket TCP (-t), UDP (-u) đang lắng nghe (-l) với số hiệu cổng dạng số (-n).' },
      { q: 'Lệnh nào dùng để sao chép tập tin "baocao.txt" từ máy hiện tại lên thư mục nhà của người dùng "an" trên máy chủ 192.168.1.50 qua giao thức SSH?', o: ['cp baocao.txt an@192.168.1.50', 'scp baocao.txt an@192.168.1.50:~/', 'ssh baocao.txt an@192.168.1.50', 'mv baocao.txt 192.168.1.50'], a: 1, why: 'scp (secure copy) dùng để chép file qua kết nối mã hóa SSH theo cú pháp: scp <file_nguồn> <user>@<host>:<đường_dẫn_đích>.' },
      { q: 'Vì sao khi chỉnh sửa file cấu hình "/etc/ssh/sshd_config" trên máy chủ từ xa, bạn luôn nên giữ nguyên phiên SSH đang mở và thử kết nối ở một cửa sổ mới trước?', o: ['Để tiết kiệm bộ nhớ RAM cho máy chủ', 'Đề phòng cấu hình mới bị sai làm không đăng nhập mới được thì vẫn còn phiên đang mở để sửa lại, tránh tự khóa mình ngoài máy chủ', 'Vì Linux bắt buộc phải mở 2 cửa sổ mới lưu được file', 'Để tăng tốc độ truyền file'], a: 1, why: 'Khi khởi động lại dịch vụ sshd, phiên SSH đang kết nối sẵn thường không bị ngắt; giữ lại phiên đó làm "đường lui" giúp bạn sửa lại nếu cấu hình mới có lỗi.' },
      { q: 'Trên CentOS/Rocky Linux, công cụ khuyến nghị để cấu hình địa chỉ IP tĩnh lâu dài (lưu qua lần khởi động lại) và lệnh mở cổng HTTP trên tường lửa firewalld lần lượt là gì?', o: ['ifconfig và iptables-save', 'nmcli (NetworkManager) và firewall-cmd --add-service=http --permanent', 'telnet và ping', 'vi /etc/passwd và chmod 777'], a: 1, why: 'CentOS 7/8/9 quản lý mạng qua NetworkManager (nmcli/nmtui) và tường lửa mặc định là firewalld (firewall-cmd).' },
      { q: 'Vì sao không bao giờ nên dùng Telnet để đăng nhập quản trị máy chủ từ xa qua mạng?', o: ['Vì Telnet quá chậm so với CPU', 'Vì Telnet truyền toàn bộ tên đăng nhập, mật khẩu và nội dung phiên làm việc dưới dạng văn bản thuần (plaintext) không mã hóa, rất dễ bị nghe lén', 'Vì Telnet chỉ chạy trên Windows', 'Vì Telnet bắt buộc dùng khóa SSH'], a: 1, why: 'Mọi dữ liệu qua Telnet (port 23) đều gửi trần; hãy luôn dùng SSH (port 22) vì SSH mã hóa toàn bộ đường truyền. Ngày nay Telnet chỉ còn hay dùng để test xem 1 cổng TCP có đang mở hay không.' }
    ]
  },

  {
    id: 'shell-script', title: 'Lập trình Shell (Bash Script)', minutes: 35, level: 'Trung bình', src: 'Chương 5',
    summary: 'Biến, tham số, điều kiện if/case, vòng lặp for/while, hàm (local/return), trap, find & tar.',
    analogy: 'Nếu gõ tay từng lệnh là nấu từng món rời rạc thì <b>Shell Script</b> là tờ công thức tuần tự giúp máy tự làm một lèo từ sáng tới tối. Chỉ cần nhớ 2 quy tắc thép của Bash: <b>gán biến không dấu cách cạnh <code>=</code></b> và <b>trong <code>[ ... ]</code> phải có khoảng trắng sát hai mép</b>.',
    practice: 'tim-nen',
    body: `
<h3>1. Shell Script thực chất là gì &amp; Quy trình chạy chuẩn</h3>
<p>Thay vì mỗi ngày phải gõ tay lặp đi lặp lại 10 câu lệnh để tạo thư mục, tìm file, nén sao lưu và ghi log, bạn viết 10 câu lệnh đó vào một tập tin văn bản có đuôi <code>.sh</code> – tập tin đó gọi là <b>Shell Script (Kịch bản dòng lệnh)</b>.</p>
<pre><code>#!/bin/bash
# Dòng đầu tiên "#!/bin/bash" gọi là Shebang – báo cho Linux biết phải dùng trình bash để đọc file này.
# Các dòng bắt đầu bằng dấu # ở dưới chỉ là lời chú thích cho người đọc, máy sẽ bỏ qua.

echo "Xin chào, $(whoami)!"
echo "Thư mục hiện tại là: $(pwd)"
echo "Hôm nay là ngày: $(date +%d/%m/%Y)"</code></pre>
<p><b>Giải thích ký hiệu <code>$(lệnh)</code>:</b> Khi viết <code>$(whoami)</code> bên trong dấu ngoặc kép, Bash sẽ <b>chạy lệnh <code>whoami</code> trước</b>, lấy kết quả (<code>hocvien</code>) rồi thế vào chỗ đó để in ra <code>Xin chào, hocvien!</code>.</p>
<pre><code># Để chạy một file script, luôn nhớ 2 bước:
chmod +x hello.sh     # Bước 1: Cấp quyền thực thi (x) cho file (chỉ cần làm 1 lần đầu)
./hello.sh            # Bước 2: Gõ "./" (nghĩa là chạy file nằm ngay ở thư mục hiện tại)
bash -x hello.sh      # Mẹo debug: in ra từng dòng lệnh và giá trị biến khi đang chạy (-x)!</code></pre>

<h3>2. Biến, Tham số (<code>$1</code>, <code>$#</code>, <code>$@</code>), Đọc nhập (<code>read</code>) &amp; Mảng</h3>
<pre><code>#!/bin/bash
# QUY TẮC SỐ 1 CỦA BASH: Khi gán biến, TUYỆT ĐỐI KHÔNG ĐƯỢC CÓ DẤU CÁCH quanh dấu "=" !
ten="An"                     # ĐÚNG (Nếu viết ten = "An" có dấu cách, Bash sẽ tưởng "ten" là tên câu lệnh!)
readonly PORT=8080           # Biến chỉ đọc (hằng số), không thể gán lại hoặc unset
echo "Xin chào bạn $ten"     # Khi lấy giá trị của biến ra dùng thì thêm dấu $ ở trước tên biến

read -p "Nhập tên máy: " host_name    # Đọc dữ liệu từ bàn phím gắn vào biến
tong=$((10 + 5 * 2))                  # Tính số học nguyên trong $(( ... )) -> 20
ds=(web01 web02 db01)                 # Mảng đánh số từ 0: phần tử đầu là \${ds[0]}, độ dài \${#ds[@]}

# Nhận dữ liệu từ bên ngoài truyền vào khi gọi script (ví dụ gọi: ./chao.sh Minh 20):
#   $0 = tên file script (./chao.sh)  |  $1, $2 = tham số 1, 2
#   $# = tổng số tham số (2)          |  "$@" = toàn bộ tham số tách riêng từng đối số
#   $? = mã thoát lệnh vừa chạy       |  $$ = PID của tiến trình script hiện tại</code></pre>

<h3>3. Câu lệnh điều kiện (<code>if</code>, <code>case</code>), Vòng lặp (<code>for/while</code>) &amp; Builtin</h3>
<pre><code>#!/bin/bash
# QUY TẮC SỐ 2: Bên trong ngoặc vuông [ ... ] BẮT BUỘC PHẢI CÓ DẤU CÁCH ở sát mép trong!
if [ -f "$1" ]; then
    echo "Đối tượng $1 là một TẬP TIN (file) đang tồn tại"
elif [ -d "$1" ]; then
    echo "Đối tượng $1 là một THƯ MỤC (directory) đang tồn tại"
else
    echo "Không tìm thấy $1"
fi

# Nhánh nhiều lựa chọn với case (rất gọn khi viết menu):
case "$1" in
    start)  echo "Đang bật dịch vụ..." ;;
    stop)   echo "Đang tắt dịch vụ..." ;;
    *)      echo "Cách dùng: $0 {start|stop}" ;;
esac</code></pre>
<table>
<tr><th>Phép kiểm tra trong <code>[ ... ]</code></th><th>Ý nghĩa dễ nhớ</th><th>Ví dụ</th></tr>
<tr><td><code>[ -f "$duong_dan" ]</code></td><td>Kiểm tra có phải là <b>F</b>ile thường và tồn tại không</td><td><code>[ -f "baocao.txt" ]</code></td></tr>
<tr><td><code>[ -d "$duong_dan" ]</code></td><td>Kiểm tra có phải là <b>D</b>irectory (thư mục) không</td><td><code>[ -d "/var/log" ]</code></td></tr>
<tr><td><code>[ -z "$chuoi" ]</code></td><td>Kiểm tra chuỗi có <b>rỗng</b> (<b>z</b>ero length) không</td><td><code>[ -z "$1" ]</code> (người dùng quên truyền tham số)</td></tr>
<tr><td><code>[ "$a" -eq "$b" ]</code></td><td>So sánh 2 số bằng nhau (<b>eq</b>ual). Lớn hơn: <code>-gt</code>, nhỏ hơn: <code>-lt</code></td><td><code>[ "$dem" -gt 0 ]</code></td></tr>
</table>
<p><b>Lệnh nội tại (Builtin) quan trọng:</b> Dùng <code>type cd</code> để phân biệt lệnh tích hợp sẵn trong shell (<code>cd</code>, <code>export</code>, <code>source</code>, <code>read</code>, <code>exit</code>) với lệnh ngoài nằm trên đĩa (<code>grep</code>, <code>ls</code>). Muốn biến môi trường truyền xuống cho tiến trình con nhìn thấy, dùng <code>export BIEN="gia_tri"</code>.</p>

<h3>4. Ghép chuỗi lệnh (<code>&amp;&amp;</code>, <code>||</code>), Hàm (<code>local</code>) &amp; Dọn dẹp an toàn (<code>trap</code>)</h3>
<p>Mỗi câu lệnh trong Linux khi chạy xong đều ngầm trả về một <b>mã thoát (Exit code)</b>: <b><code>0</code> là Thành công</b>, còn <b>khác 0 (1, 2, 127...) là Thất bại / Có lỗi</b>. Nhờ đó ta viết hàm, dọn dẹp lỗi và rẽ nhánh cực gọn:</p>
<pre><code>set -euo pipefail   # Chuẩn an toàn: -e dừng khi lỗi, -u cấm biến chưa khai báo, pipefail bắt lỗi trong pipe

# Hàm có biến cục bộ (local), return trả mã đúng/sai (0..255), echo trả chuỗi kết quả:
chao_hoi() {
    local ten="$1"
    [ -z "$ten" ] &amp;&amp; return 1
    echo "Xin chao $ten"
    return 0
}

# trap dọn file tạm ngay cả khi script lỗi giữa chừng hoặc bấm Ctrl+C:
tmp="/tmp/bao_cao_$$.tmp"
trap 'rm -f "$tmp"' EXIT

# Vòng lặp for an toàn kết hợp || continue (tránh lặp nhầm khi thư mục không có file .txt):
for f in *.txt; do
    [ -f "$f" ] || continue
    echo "Đang xử lý file: $f"
done</code></pre>

<details class="sec-fold">
<summary>📦 5. Tìm kiếm (find) và Đóng gói nén sao lưu (tar)</summary>
<div class="sec-content">
<p>Trong các script tự động hóa và sao lưu thực tế, bộ đôi <code>find</code> và <code>tar</code> luôn đi cùng nhau:</p>
<pre><code># 1. Lệnh find: Tìm file/thư mục xuyên suốt mọi thư mục con
find . -name "*.txt"              # Tìm mọi file đuôi .txt tính từ thư mục hiện tại (.) trở xuống
find /etc -name "*.conf"          # Tìm mọi file cấu hình .conf nằm trong /etc

# 2. Lệnh tar: Đóng gói và nén toàn bộ thư mục thành 1 file .tar.gz duy nhất
#   -c (create): tạo gói mới | -z (gzip): nén | -t: xem danh sách | -x: giải nén | -f: tên file đích
tar -czf backup.tar.gz Documents  # Nén toàn bộ thư mục Documents thành file backup.tar.gz
tar -tzf backup.tar.gz            # Xem danh sách các file nằm bên trong gói mà không cần giải nén
tar -xzf backup.tar.gz            # Giải nén gói backup.tar.gz ra lại</code></pre>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 7:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để thực hành <code>find</code>, <code>&amp;&amp;</code> và <code>tar -czf/-tzf</code>.
<br>2. Làm <b>10 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi chinh phục <a href="#/practice/tim-nen">🎯 Thử thách 6: Tìm kiếm &amp; đóng gói sao lưu</a> và <a href="#/reading/ai-chain">👓 Script 7 (set -e, &amp;&amp;, ||)</a>.</div>`,
    lab: {
      intro: 'Thực hành ghép lệnh điều kiện &&, tìm kiếm đệ quy với find và đóng gói nén bằng tar:',
      steps: [
        { cmd: 'find . -name "*.txt"', label: 'Tìm toàn bộ các file .txt từ thư mục hiện tại trở xuống.', check: function (sh, h) { return h.some(function (x) { return /\bfind\b.*-name/.test(x); }); } },
        { cmd: 'mkdir -p backup && tar -czf backup/doc.tar.gz Documents', label: 'Tạo thư mục backup rồi đóng gói nén Documents thành backup/doc.tar.gz.', check: function (sh) { return sh.exists('/home/hocvien/backup/doc.tar.gz'); } },
        { cmd: 'tar -tzf backup/doc.tar.gz', label: 'Kiểm tra danh sách các file nằm bên trong file nén vừa tạo.', check: function (sh, h) { return h.some(function (x) { return /\btar\b.*-.*t.*doc\.tar\.gz/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd7_easy', diff: 'easy', title: 'Bài 7.1: Biến không khoảng trắng & tính số học $((...))',
        desc: 'Tạo biến a=7, b=5, tính tong=$((a + b)) và in ra màn hình câu "Tong = 12".',
        hints: [
          { title: 'Hướng 1 (Gán liền quanh = và bọc $((...)))', body: 'Viết <code>a=7; b=5; tong=$((a + b))</code> không có dấu cách quanh <code>=</code>, rồi <code>echo "Tong = $tong"</code>.' },
          { title: 'Hướng 2 (Tính trực tiếp trong echo)', body: 'Bạn cũng có thể tính thẳng <code>echo "Tong = $((a + b))"</code> khi dùng nháy kép.' }
        ],
        answer: 'a=7 && b=5 && tong=$((a + b)) && echo "Tong = $tong"',
        expectedOut: 'Tong = 12',
        explain: [
          'Nếu viết nhầm <code>a = 7</code> (có khoảng trắng), Bash hiểu <code>a</code> là tên một chương trình cần chạy và báo lỗi <code>command not found</code>.',
          'Cặp ngoặc <code>$(( ... ))</code> báo cho Bash tính biểu thức số nguyên rồi thay kết quả vào chuỗi.'
        ],
        check: function (sh) { return String(sh.vars.tong) === '12'; }
      },
      {
        id: 'd7_exam', diff: 'exam', title: 'Bài 7.2: Viết và chạy script nhận tham số dòng lệnh ($1, $#)',
        desc: 'Tạo file chao.sh chứa "#!/bin/bash" và "echo Xin chao $1 (co $# tham so)", cấp quyền +x rồi chạy ./chao.sh Minh.',
        hints: [
          { title: 'Hướng 1 (Dùng echo ghi ra file + nháy đơn bảo vệ $1)', body: 'Khi tạo nội dung chứa <code>$1</code> bằng <code>echo</code>, dùng nháy đơn <code>\'...\'</code> để Bash không bung biến quá sớm lúc ghi file!' },
          { title: 'Hướng 2 (Cấp quyền +x rồi chạy bằng ./)', body: 'Chạy <code>chmod +x chao.sh</code> trước khi gọi <code>./chao.sh Minh</code> (hoặc test trước bằng <code>bash chao.sh Minh</code>).' }
        ],
        answer: 'echo \'#!/bin/bash\' > chao.sh && echo \'echo "Xin chao $1 (co $# tham so)"\' >> chao.sh && chmod +x chao.sh && ./chao.sh Minh',
        expectedOut: 'Xin chao Minh (co 1 tham so)',
        explain: [
          'Nháy đơn <code>\'...\'</code> giữ nguyên chữ <code>$1</code> và <code>$#</code> nằm lại bên trong file <code>chao.sh</code> thay vì thay thành rỗng ngay lúc gõ lệnh tạo file.',
          '<code>$1</code> nhận đối số đầu tiên (<code>Minh</code>) và <code>$#</code> đếm tổng số đối số truyền vào (<code>1</code>).'
        ],
        check: function (sh, h) { var n = sh.node('/home/hocvien/chao.sh'); return !!n && ((n.mode >> 6) & 1) === 1 && h.some(function (x) { return /\.\/chao\.sh/.test(x); }); }
      },
      {
        id: 'd7_hard', diff: 'hard', title: 'Bài 7.3: Kiểm tra điều kiện [ -d ... ] với && / || & đọc mã thoát $?',
        desc: 'Viết file kt.sh kiểm tra: nếu đối số $1 là thư mục ([ -d "$1" ]) thì in "THU MUC", ngược lại in "KHONG PHAI"; chạy thử với Documents và ghi kết quả vào out.txt.',
        hints: [
          { title: 'Hướng 1 (Dùng cú pháp rút gọn && và ||)', body: 'Trong script viết dòng <code>[ -d "$1" ] &amp;&amp; echo "THU MUC" || echo "KHONG PHAI"</code> (nhớ có dấu cách sát hai đầu ngoặc vuông!).' },
          { title: 'Hướng 2 (Chuyển hướng stdout vào out.txt)', body: 'Chạy <code>bash kt.sh Documents &gt; out.txt</code> để lưu kết quả kiểm tra ra tệp.' }
        ],
        answer: 'echo \'[ -d "$1" ] && echo "THU MUC" || echo "KHONG PHAI"\' > kt.sh && bash kt.sh Documents > out.txt',
        expectedOut: '(File out.txt chứa: THU MUC)',
        explain: [
          '<code>[ -d "$1" ]</code> trả mã thoát <code>0</code> (Đúng) khi <code>Documents</code> là thư mục hợp lệ, giúp nhánh sau <code>&amp;&amp;</code> được thực thi.',
          'Luôn bọc <code>"$1"</code> trong dấu nháy kép để tránh lỗi cú pháp nếu tham số truyền vào bị rỗng hoặc chứa dấu cách.'
        ],
        check: function (sh) { var r = sh.readFile('/home/hocvien/out.txt'); return r != null && r.trim() === 'THU MUC'; }
      }
    ],
    quiz: [
      { q: 'Dòng "#!/bin/bash" đặt ở dòng đầu tiên của một file script được gọi là gì và có tác dụng gì?', o: ['Chỉ là dòng ghi chú trang trí, không có tác dụng gì', 'Gọi là Shebang – chỉ định cho hệ điều hành dùng trình thông dịch /bin/bash để thực thi script đó', 'Dùng để xóa màn hình trước khi chạy script', 'Dùng để cấp quyền root tự động cho script'], a: 1, why: 'Ký hiệu #! ở dòng đầu tiên gọi là Shebang, báo cho hệ điều hành biết trình thông dịch nào (/bin/bash, /usr/bin/python3...) sẽ được gọi để chạy file.' },
      { q: 'Trong Bash script, cách gán giá trị cho biến nào dưới đây là ĐÚNG cú pháp?', o: ['ten = "An" (có dấu cách quanh dấu =)', 'ten="An" (viết liền, KHÔNG có dấu cách quanh dấu =)', '$ten="An"', 'set ten = "An"'], a: 1, why: 'Trong Bash, phép gán biến bắt buộc không được có khoảng trắng xung quanh dấu "=". Nếu viết "ten = An", Bash sẽ hiểu "ten" là tên một câu lệnh cần chạy và báo lỗi command not found.' },
      { q: 'Khi người dùng chạy lệnh "./deploy.sh production 8080", bên trong file deploy.sh thì biến "$1" và "$#" mang giá trị gì?', o: ['$1 là "./deploy.sh", $# là 1', '$1 là "production" (tham số thứ nhất), $# là 2 (tổng số tham số truyền vào)', '$1 là "8080", $# là 8080', '$1 là toàn bộ dòng lệnh, $# là 0'], a: 1, why: '$0 là tên script (./deploy.sh), $1 là tham số thứ nhất (production), $2 là tham số thứ hai (8080), và $# là tổng số lượng tham số (2).' },
      { q: 'Sau khi tạo mới một file script tên là "backup.sh", bạn phải chạy lệnh gì trước thì mới thực thi được bằng "./backup.sh"?', o: ['chmod +x backup.sh (hoặc chmod u+x / chmod 755) để cấp quyền thực thi', 'mv backup.sh backup.exe', 'cat backup.sh', 'Không cần làm gì, file mới tạo luôn tự chạy được'], a: 0, why: 'Mặc định tập tin văn bản mới tạo chỉ có quyền đọc/ghi (644, rw-r--r--), chưa có quyền thực thi (x); cần chạy chmod +x trước.' },
      { q: 'Trong câu lệnh ghép "mkdir backup && tar -czf backup/data.tar.gz data", toán tử "&&" hoạt động như thế nào?', o: ['Chạy cả hai lệnh cùng một lúc bất kể đúng sai', 'Chỉ chạy lệnh tar ở vế sau NẾU lệnh mkdir ở vế trước đã chạy THÀNH CÔNG (mã thoát bằng 0)', 'Chỉ chạy lệnh tar nếu lệnh mkdir bị lỗi', 'Gửi văn bản của lệnh mkdir sang lệnh tar'], a: 1, why: 'Toán tử && (AND logic) đảm bảo lệnh phía sau chỉ được thực thi khi lệnh phía trước hoàn thành mà không gặp lỗi.' },
      { q: 'Trong vòng lặp "for f in *.txt; do [ -f "$f" ] || continue; ... done", dòng "[ -f \"$f\" ] || continue" giúp phòng tránh lỗi gì?', o: ['Tránh việc ổ cứng bị đầy', 'Tránh lỗi khi thư mục không có file .txt nào (lúc đó *.txt giữ nguyên thành chuỗi "*.txt" không phải file thật, nên cần kiểm tra -f và bỏ qua bằng continue)', 'Tránh xóa nhầm thư mục gốc /', 'Giúp vòng lặp chạy nhanh gấp đôi'], a: 1, why: 'Trong Bash mặc định, nếu không có file nào khớp với *.txt, biến f sẽ nhận chuỗi nguyên văn "*.txt". Kiểm tra [ -f "$f" ] || continue đảm bảo chỉ xử lý khi đó là file tồn tại thật.' },
      { q: 'Trong lệnh đóng gói nén "tar -czf sao-luu.tar.gz du-an", ba tùy chọn "-c", "-z", "-f" lần lượt có nghĩa là gì?', o: ['copy, zip, force', 'create (tạo gói mới), gzip (nén bằng thuật toán gzip), file (chỉ định tên file nén đầu ra)', 'check, zero, find', 'clear, zone, format'], a: 1, why: '-c = create (tạo gói), -z = nén gzip (.gz), -f = tên tập tin gói đích. Còn khi muốn xem danh sách bên trong dùng -tzf, giải nén dùng -xzf.' },
      { q: 'Lệnh nào tìm tất cả các tập tin có đuôi ".conf" nằm trong thư mục "du-an" và các thư mục con của nó?', o: ['grep "*.conf" du-an', 'find du-an -name "*.conf"', 'ls -a du-an/*.conf', 'tar -tzf du-an "*.conf"'], a: 1, why: 'Lệnh find tìm kiếm đệ quy qua toàn bộ cây thư mục con của "du-an" và lọc những mục có tên khớp với mẫu -name "*.conf".' },
      { q: 'Bên trong một hàm Bash (ví dụ: xu_ly() { ... }), từ khóa "local x=5" và lệnh "return 0" dùng để làm gì?', o: ['local biến x thành biến toàn cục cho mọi máy tính', 'local giữ phạm vi biến x chỉ tồn tại bên trong hàm (không đè biến trùng tên bên ngoài), còn return trả về mã thoát 0..255 báo thành công/thất bại', 'return in chuỗi văn bản dài ra màn hình', 'local dùng để xóa ổ đĩa tạm'], a: 1, why: 'Trong Bash, biến mặc định là toàn cục toàn script; khai báo "local" giúp tránh xung đột biến giữa các hàm. Muốn trả về chuỗi chữ hãy dùng echo/printf, còn return chỉ trả mã số 0..255.' },
      { q: 'Lệnh "trap \'rm -f "$tmp"\' EXIT" trong Shell Script có ý nghĩa thực tế gì?', o: ['Cấm người dùng bấm phím Enter', 'Đăng ký lệnh dọn xóa file tạm "$tmp" tự động chạy mỗi khi script kết thúc bình thường, gặp lỗi hoặc bị Ctrl+C', 'Biến script thành dịch vụ systemd', 'Khóa không cho ai đọc nội dung script'], a: 1, why: 'trap bắt tín hiệu thoát (EXIT) để đảm bảo tài nguyên/file tạm luôn được dọn sạch, tránh rác tích tụ trên máy chủ.' }
    ]
  },

  {
    id: 'lap-trinh-c', title: 'Lập trình C & Đa tuyến (Pthread) trên Linux', minutes: 35, level: 'Trung bình', src: 'Chương 6',
    summary: 'gcc 4 giai đoạn, cờ -Wall -Wextra -g -pthread, Makefile (Tab!), argc/argv, gdb, POSIX Thread & Mutex tránh Race Condition.',
    analogy: 'Nếu chương trình 1 luồng giống 1 đầu bếp tự làm mọi việc thì <b>Multi-thread</b> giống 2 đầu bếp cùng làm trong một căn bếp chung (<b>dùng chung Heap &amp; biến toàn cục</b>). Để 2 người không cùng sửa chung một nồi súp làm sai công thức (<b>Race Condition</b>), người ta treo một chiếc chìa khóa <b>Mutex</b>: ai cầm chìa mới được đụng vào biến dùng chung!',
    practice: 'c-pthread',
    body: `
<h3>1. Môi trường lập trình C &amp; 4 giai đoạn biên dịch của <code>gcc</code></h3>
<p>Linux được viết chủ yếu bằng ngôn ngữ C nên là môi trường chuẩn mực để lập trình hệ thống. Trên CentOS/Rocky Linux, bạn cài trọn bộ trình biên dịch bằng lệnh <code>sudo dnf groupinstall "Development Tools"</code> (hoặc <code>sudo apt install build-essential</code> trên Ubuntu).</p>
<pre><code># Biên dịch 1 file C chuẩn kèm bật cảnh báo và đặt tên file chạy:
gcc -Wall -Wextra -g hello.c -o hello
./hello

# Bốn giai đoạn bên trong lệnh gcc (nếu gõ 1 dòng, gcc tự làm liền mạch cả 4 bước):
#   1. Tiền xử lý (-E): mở #include, bung #define       -> hello.i
#   2. Biên dịch  (-S): dịch mã C sang hợp ngữ Assembly -> hello.s
#   3. Hợp dịch   (-c): dịch Assembly sang mã máy object -> hello.o
#   4. Liên kết  (ld): ghép các file .o + thư viện (-pthread, -lm...) -> file chạy ELF</code></pre>
<p><b>Cờ biên dịch luôn dùng trong lab:</b> <code>-Wall -Wextra</code> (bật cảnh báo lỗi tiềm ẩn), <code>-g</code> (nhúng thông tin dòng code để gỡ lỗi bằng <code>gdb</code>), <code>-O2</code> (tối ưu tốc độ chạy bản chính thức), và <code>-pthread</code> (nối thư viện POSIX Threads khi dùng luồng).</p>

<h3>2. Dự án nhiều file, <code>Makefile</code>, <code>argc/argv</code> &amp; Gỡ lỗi <code>gdb</code></h3>
<p>Khi chương trình có nhiều file hoặc nhiều cờ biên dịch dài, thay vì gõ lại lệnh <code>gcc</code> mỗi lần sửa code, lập trình viên dùng tệp <b><code>Makefile</code></b> và gõ <code>make</code>:</p>
<pre><code># File: Makefile (QUY TẮC SỐNG CÒN: dòng lệnh thụt lề BẮT BUỘC phải là ký tự Tab thật, KHÔNG dùng Space!)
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
<li><b>Tham số dòng lệnh &amp; Mã thoát trong C:</b> Hàm <code>int main(int argc, char *argv[])</code> nhận <code>argc</code> là số lượng đối số và <code>argv[1]..argv[argc-1]</code> là từng chuỗi đối số truyền từ terminal; giá trị <code>return 0;</code> hay <code>return 1;</code> được shell đọc lại ngay qua biến <code>$?</code>!</li>
<li><b>Gỡ lỗi nhanh với <code>gdb ./hello</code>:</b> Biên dịch kèm <code>-g</code> rồi gõ <code>b main</code> (đặt điểm dừng), <code>r</code> (chạy), <code>n</code> (qua từng dòng), <code>p bien</code> (xem giá trị biến), <code>bt</code> (xem ngăn xếp gọi hàm khi bị lỗi <i>Segmentation fault</i>), <code>q</code> (thoát).</li>
</ul>

<h3>3. Tiến trình (Process) vs Tuyến / Luồng (Thread) &amp; POSIX Threads (<code>&lt;pthread.h&gt;</code>)</h3>
<p>Một <b>Process</b> là một chương trình đang chạy có không gian bộ nhớ riêng biệt; còn nhiều <b>Thread (tuyến)</b> nằm bên trong <i>cùng một Process</i> sẽ <b>dùng chung vùng nhớ Heap, biến toàn cục và tệp đang mở</b> (nhưng mỗi thread có <b>Stack và biến cục bộ riêng</b>) nên trao đổi dữ liệu cực nhanh:</p>
<pre><code>#include &lt;stdio.h&gt;
#include &lt;pthread.h&gt;

// Hàm chạy của thread BẮT BUỘC có chữ ký: void *ten_ham(void *arg)
void *cong_viec(void *arg) {
    printf("Tuyen con dang chay!\n");
    return NULL;
}

int main(void) {
    pthread_t tid;
    pthread_create(&amp;tid, NULL, cong_viec, NULL);  // 1. Tạo và khởi chạy tuyến mới
    pthread_join(tid, NULL);                      // 2. Chờ tuyến tid chạy xong (tránh main thoát sớm!)
    return 0;
}</code></pre>
<div class="warn"><b>Lỗi link kinh điển:</b> Quên cờ <code>-pthread</code> khi chạy <code>gcc thread_demo.c -o thread_demo</code> sẽ báo lỗi <code>undefined reference to 'pthread_create'</code>. Và nếu quên gọi <code>pthread_join</code>, hàm <code>main()</code> có thể kết thúc làm chết toàn bộ tiến trình trước khi các tuyến con kịp chạy xong!</div>

<h3>4. Tranh chấp dữ liệu (Race Condition), Mutex &amp; Tránh Deadlock</h3>
<p>Vì các thread dùng chung biến toàn cục, thao tác tưởng như 1 dòng là <code>dem++;</code> thực chất gồm 3 bước máy tính (<i>Đọc từ RAM → Cộng 1 → Ghi lại RAM</i>). Nếu 2 thread chạy song song chen ngang nhau vào <b>Critical Section (vùng găng)</b>, kết quả sẽ bị mất lượt cập nhật (<b>Race Condition</b>)!</p>
<pre><code>pthread_mutex_t khoa = PTHREAD_MUTEX_INITIALIZER;

// Khóa trước khi chạm dữ liệu dùng chung, và LUÔN mở khóa ngay sau đó:
pthread_mutex_lock(&amp;khoa);
dem++;                          // Vùng găng được bảo vệ an toàn – tại 1 thời điểm chỉ 1 thread đi qua
pthread_mutex_unlock(&amp;khoa);</code></pre>
` + SVG_GCC_MUTEX + `
<ul>
<li><b>Giữ phạm vi khóa thật ngắn &amp; Tránh Deadlock:</b> Không bao giờ giữ mutex khi đang chờ người dùng nhập hoặc thực hiện I/O dài. Khi dùng nhiều mutex (khóa A và khóa B), <b>tất cả mọi thread phải khóa theo đúng một thứ tự thống nhất</b> (luôn khóa A trước B sau) để không xảy ra <b>Deadlock (khóa chết lẫn nhau)</b>.</li>
<li><b>Công cụ phối hợp thêm:</b> <b>Condition Variable</b> (<code>pthread_cond_wait</code> / <code>pthread_cond_signal</code>) dùng cho bài toán <i>Producer–Consumer</i> (chờ điều kiện mà không đốt 100% CPU vòng lặp rỗng), và <b>Semaphore</b> (<code>sem_wait</code> / <code>sem_post</code>) khi cần cấp phát tối đa <i>N</i> tài nguyên dùng đồng thời.</li>
</ul>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 8:</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> ngay bây giờ: vào thư mục <code>~/code</code> đã chuẩn bị sẵn, thử biên dịch lỗi khi thiếu <code>-pthread</code> rồi biên dịch chuẩn và chạy <code>./thread_demo</code>!
<br>2. Làm <b>10 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi chinh phục <a href="#/practice/c-pthread">🎯 Thử thách 8: Biên dịch C &amp; Đa tuyến (Pthread)</a> và đọc <a href="#/reading/c-mutex">👓 Đọc code 9: Chương trình C + Mutex</a>.</div>`,
    lab: {
      intro: 'Trong thư mục ~/code đã chuẩn bị sẵn hello.c, thread_demo.c và Makefile. Hãy thực hành biên dịch & chạy thử:',
      steps: [
        { cmd: 'cd ~/code && ls', label: 'Di chuyển vào ~/code và kiểm tra 3 tệp hello.c, thread_demo.c, Makefile.', check: function (sh) { return sh.cwd === '/home/hocvien/code'; } },
        { cmd: 'gcc -Wall hello.c -o hello && ./hello', label: 'Biên dịch hello.c thành tệp chạy hello và chạy thử ./hello.', check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && h.some(function (x) { return /\.\/hello/.test(x); }); } },
        { cmd: 'gcc -Wall -pthread thread_demo.c -o thread_demo && ./thread_demo', label: 'Biên dịch thread_demo.c kèm cờ -pthread và chạy thử để thấy kết quả đồng bộ Mutex.', check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /thread_demo/.test(x); }); } },
        { cmd: 'make clean && make', label: 'Dọn file biên dịch cũ bằng make clean rồi dựng lại cả dự án bằng 1 lệnh make.', check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /\bmake\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd8_easy', diff: 'easy', title: 'Bài 8.1: Biên dịch hello.c kèm cảnh báo & truyền đối số argv[1]',
        desc: 'Vào ~/code, biên dịch hello.c với cờ -Wall thành file chạy hello, kiểm tra định dạng ELF bằng lệnh file, rồi chạy ./hello An.',
        hints: [
          { title: 'Hướng 1 (Dùng -Wall và -o đặt tên tệp chạy)', body: 'Chuyển sang <code>~/code</code>, dùng <code>gcc -Wall hello.c -o hello</code> rồi gõ <code>file hello</code> và <code>./hello An</code>.' },
          { title: 'Hướng 2 (Thêm -g để sẵn sàng debug bằng gdb)', body: 'Bạn có thể thêm cờ <code>-g</code> vào lệnh <code>gcc</code>, sau đó thử gõ <code>gdb ./hello</code> để xem thông tin symbols.' }
        ],
        answer: 'cd ~/code && gcc -Wall -g hello.c -o hello && file hello && ./hello An',
        expectedOut: 'hello: ELF 64-bit LSB pie executable, x86-64...\nXin chao An!',
        explain: [
          'Cờ <code>-o hello</code> đặt tên file thực thi đầu ra là <code>hello</code> thay cho tên mặc định <code>a.out</code>.',
          'Chuỗi <code>An</code> truyền ngay sau <code>./hello</code> đi thẳng vào <code>argv[1]</code> của hàm <code>main(int argc, char *argv[])</code>.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && h.some(function (x) { return /\.\/hello\s+\S+/.test(x); }); }
      },
      {
        id: 'd8_exam', diff: 'exam', title: 'Bài 8.2: Thực hành bẫy thiếu cờ -pthread & biên dịch đúng thread_demo.c',
        desc: 'Vào ~/code, thử biên dịch thread_demo.c KHÔNG có -pthread để quan sát lỗi link, sau đó thêm -pthread biên dịch thành thread_demo và chạy thử.',
        hints: [
          { title: 'Hướng 1 (Quan sát lỗi link trước rồi thêm -pthread)', body: 'Chạy thử <code>gcc thread_demo.c -o thread_demo</code> sẽ báo <code>undefined reference to pthread_create</code>; thêm cờ <code>-pthread</code> để sửa.' },
          { title: 'Hướng 2 (So sánh với bước hợp dịch -c)', body: 'Cờ <code>-c</code> biên dịch ra file đối tượng <code>.o</code> mà chưa cần link thư viện <code>-pthread</code> ở bước cuối.' }
        ],
        answer: 'cd ~/code && gcc -Wall -pthread thread_demo.c -o thread_demo && ./thread_demo',
        expectedOut: 'Tong cuoi cung = 200000 (an toan nho mutex)',
        explain: [
          'Cờ <code>-pthread</code> báo cho cả trình biên dịch lẫn trình liên kết <code>ld</code> gắn thư viện POSIX Threads vào file chạy.',
          'Nhờ <code>pthread_mutex_lock/unlock</code> và <code>pthread_join</code>, cả 2 luồng cộng đủ chính xác <code>200000</code> không bị Race Condition.'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /-pthread/.test(x); }) && h.some(function (x) { return /thread_demo/.test(x); }); }
      },
      {
        id: 'd8_hard', diff: 'hard', title: 'Bài 8.3: Tự động hóa dựng dự án với Makefile & kiểm tra mã thoát $?',
        desc: 'Đứng tại ~/code, đọc thử Makefile, dọn sạch build cũ bằng make clean, build lại toàn bộ bằng make và chạy ./thread_demo && echo "EXIT=$?".',
        hints: [
          { title: 'Hướng 1 (Đọc Makefile rồi chạy make clean && make)', body: 'Dùng <code>cat Makefile</code> để quan sát biến <code>CC</code>, <code>CFLAGS</code> và thụt lề Tab; rồi chạy <code>make clean &amp;&amp; make</code>.' },
          { title: 'Hướng 2 (Kiểm tra exit code từ return 0 của C)', body: 'Ngay sau khi chạy <code>./thread_demo</code>, in biến <code>$?</code> để thấy shell nhận được mã thoát <code>0</code> từ <code>return 0;</code> trong C.' }
        ],
        answer: 'cd ~/code && make clean && make && ./thread_demo && echo "EXIT=$?"',
        expectedOut: 'rm -f hello thread_demo *.o\ngcc -Wall -Wextra -g hello.c -o hello\ngcc -Wall -Wextra -g -pthread thread_demo.c -o thread_demo\nTong cuoi cung = 200000 (an toan nho mutex)\nEXIT=0',
        explain: [
          '<code>make clean</code> thực thi target dọn file nhị phân cũ; <code>make</code> mặc định chạy target đầu tiên (<code>all</code>) để build lại toàn dự án.',
          'Giá trị trả về ở cuối hàm <code>main()</code> trong C liên kết thẳng với <code>$?</code> trong shell (<code>0</code> = thành công, rất hữu ích khi viết script C gọi từ Bash).'
        ],
        check: function (sh, h) { return sh.exists('/home/hocvien/code/hello') && sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /\bmake\s+clean/.test(x); }); }
      }
    ],
    quiz: [
      { q: 'Trong 4 giai đoạn biên dịch của gcc (-E, -S, -c, link), tùy chọn "-c" dừng lại ở bước nào và tạo ra tệp đuôi gì?', o: ['Chỉ chạy tiền xử lý tạo tệp .i', 'Dịch tới tệp đối tượng nhị phân (object file đuôi .o), chưa thực hiện liên kết (link)', 'Tạo thẳng tệp thực thi chạy ngay', 'Xóa mã nguồn sau khi dịch'], a: 1, why: 'gcc -c <file.c> thực hiện biên dịch ra file đối tượng (.o) để có thể ghép nhiều file .o lại ở bước link sau đó.' },
      { q: 'Khi biên dịch một chương trình C sử dụng pthread_create() trên Linux mà thiếu cờ nào thì trình liên kết (ld) sẽ báo lỗi "undefined reference to pthread_create"?', o: ['-Wall', '-O2', '-pthread', '-g'], a: 2, why: 'Thư viện POSIX Threads không được link mặc định trong libc chuẩn ở mọi hệ thống/chuẩn cũ; cần truyền cờ -pthread khi biên dịch và link.' },
      { q: 'Trong tệp Makefile, lỗi "missing separator" xuất hiện rất nhiều với người mới. Nguyên nhân chính xác là gì?', o: ['Dùng chữ HOA cho tên biến CC', 'Dòng lệnh (recipe) bên dưới target thụt lề bằng dấu cách (Spaces) thay vì ký tự Tab thật', 'Thiếu dấu chấm phẩy ; cuối dòng', 'Tên tệp không có đuôi .txt'], a: 1, why: 'Quy tắc bắt buộc của GNU Make là các dòng lệnh thực thi dưới mỗi target phải bắt đầu bằng ký tự Tab thực sự.' },
      { q: 'Trong hàm "int main(int argc, char *argv[])", biến argc và argv[0] mang giá trị gì khi chạy "./hello Linux"?', o: ['argc = 1, argv[0] = "Linux"', 'argc = 2, argv[0] = "./hello" (argv[1] = "Linux")', 'argc = 0, argv[0] = "main"', 'argc = 2, argv[0] = "hello.c"'], a: 1, why: 'argc đếm tổng số chuỗi trên dòng lệnh tính cả tên chương trình (argv[0] = "./hello", argv[1] = "Linux").' },
      { q: 'Sự khác biệt quan trọng nhất giữa hai tiến trình (Process) độc lập và hai tuyến (Thread) trong cùng một tiến trình là gì?', o: ['Thread không bao giờ chạy song song được', 'Các Thread trong cùng Process dùng chung không gian địa chỉ (biến toàn cục, Heap, file đang mở) nên trao đổi nhanh, còn mỗi thread chỉ có Stack riêng', 'Mỗi Thread có ổ cứng riêng', 'Process dùng chung toàn bộ biến cục bộ với mọi Process khác'], a: 1, why: 'Process được hệ điều hành cô lập vùng nhớ riêng; Thread nhẹ hơn vì chia sẻ Heap & dữ liệu toàn cục trong cùng Process.' },
      { q: 'Vai trò của hàm "pthread_join(tid, NULL);" trong hàm main() là gì?', o: ['Hủy ngang luồng tid ngay lập tức', 'Cho luồng hiện tại tạm dừng chờ cho đến khi luồng tid chạy xong rồi mới đi tiếp (và thu hồi tài nguyên luồng joinable)', 'Khóa toàn bộ CPU', 'Tạo thêm 1 luồng mới giống tid'], a: 1, why: 'Nếu main() không gọi pthread_join() mà return 0 luôn, toàn bộ tiến trình kết thúc khiến luồng con bị ngắt giữa chừng.' },
      { q: 'Vì sao thao tác tưởng chừng rất đơn giản là "dem++;" trên biến toàn cục khi chạy ở 2 thread song song lại thường ra kết quả sai (nhỏ hơn 200000)?', o: ['Vì CPU cộng sai số nguyên', 'Hiện tượng Race Condition: "dem++" gồm 3 bước Đọc-Cộng-Ghi nên 2 thread có thể cùng đọc chung một giá trị cũ rồi ghi đè kết quả của nhau', 'Vì lệnh printf không hỗ trợ số lớn', 'Vì biến toàn cục luôn tự đặt lại về 0 mỗi giây'], a: 1, why: 'Thao tác Read-Modify-Write không nguyên tử dẫn đến tranh chấp dữ liệu (Race Condition); phải bọc bằng Mutex để bảo vệ Critical Section.' },
      { q: 'Nguyên tắc quan trọng hàng đầu để phòng tránh Deadlock (khóa chết lẫn nhau) khi nhiều thread cần giữ từ 2 Mutex trở lên là gì?', o: ['Dùng thật nhiều biến toàn cục', 'Mọi thread đều phải thực hiện pthread_mutex_lock các Mutex theo cùng một thứ tự cố định (ví dụ luôn khóa A trước B sau)', 'Không bao giờ gọi pthread_mutex_unlock', 'Tắt cờ -Wall khi biên dịch'], a: 1, why: 'Deadlock xảy ra khi Thread 1 giữ A chờ B còn Thread 2 giữ B chờ A. Khóa theo cùng thứ tự toàn cục (Lock ordering) triệt tiêu hoàn toàn chu trình chờ vòng.' },
      { q: 'Để biên dịch chương trình C chứa thông tin dòng code phục vụ gỡ lỗi từng bước bằng trình gdb (như đặt breakpoint, soi biến), cần thêm cờ nào vào lệnh gcc?', o: ['-S', '-g', '-E', '-s'], a: 1, why: 'Cờ -g nhúng bảng ký hiệu gỡ lỗi (debug symbols) vào tệp thực thi để gdb có thể hiển thị tên biến và số dòng mã nguồn.' },
      { q: 'Trong đồng bộ hóa đa tuyến, khi nào nên dùng Condition Variable (pthread_cond_wait) thay cho một vòng lặp while liên tục kiểm tra biến cờ?', o: ['Khi muốn làm CPU nóng hơn', 'Để thread ngủ yên không tốn CPU (tránh busy-waiting) và chỉ thức dậy ngay khi thread khác báo tín hiệu pthread_cond_signal rằng điều kiện đã thỏa', 'Khi muốn thay thế hoàn toàn lệnh gcc', 'Chỉ dùng được cho 1 thread duy nhất'], a: 1, why: 'Vòng lặp thăm dò liên tục (busy-wait) ngốn 100% một nhân CPU một cách lãng phí; pthread_cond_wait đưa luồng vào trạng thái ngủ chờ tín hiệu đánh thức.' }
    ]
  },

  {
    id: 'van-hanh', title: 'Vận hành: gói, dịch vụ, tiến trình, lịch, log', minutes: 30, level: 'Trung bình', src: 'Chương 7',
    summary: 'dnf/apt, systemctl, ps/pgrep/top/kill, df/du/free, cron, journalctl – bộ kỹ năng quản trị cốt lõi.',
    analogy: 'Quản trị hệ thống giống làm bác sĩ cấp cứu cho máy chủ: <b><code>systemctl status</code></b> bắt mạch xem dịch vụ còn thở không, <b><code>journalctl</code></b> đọc hồ sơ bệnh án (log), <b><code>df -h</code> / <code>free -h</code></b> kiểm tra phổi (ổ đĩa) và máu (RAM), còn <b><code>sudo systemctl start</code></b> là kích tim cho dịch vụ sống lại!',
    practice: 'cuu-dich-vu',
    body: `
<h3>1. Quản lý phần mềm bằng Trình quản lý gói (<code>dnf</code> và <code>apt</code>)</h3>
<p>Trên Linux, bạn hầu như không lên web tải file cài đặt trôi nổi, mà cài trực tiếp từ kho phần mềm chính thức (Repository) của bản phân phối:</p>
<table>
<tr><th>Thao tác</th><th>Nhánh Red Hat (CentOS 8+, Rocky, AlmaLinux)</th><th>Nhánh Debian (Ubuntu, Debian)</th></tr>
<tr><td><b>Tìm kiếm gói</b></td><td><code>dnf search nginx</code></td><td><code>apt search nginx</code></td></tr>
<tr><td><b>Cài đặt gói</b></td><td><code>sudo dnf install nginx</code></td><td><code>sudo apt install nginx</code></td></tr>
<tr><td><b>Cập nhật hệ thống</b></td><td><code>sudo dnf upgrade</code></td><td><code>sudo apt update &amp;&amp; sudo apt upgrade</code></td></tr>
<tr><td><b>Gỡ bỏ gói</b></td><td><code>sudo dnf remove nginx</code></td><td><code>sudo apt remove nginx</code></td></tr>
</table>
<p><small>(Lưu ý: Thêm tùy chọn <code>-y</code> như <code>sudo dnf install -y nginx</code> nghĩa là tự động trả lời "Yes" khi hệ thống hỏi xác nhận cài đặt).</small></p>

<h3>2. Quản lý dịch vụ nền với <code>systemctl</code> (systemd)</h3>
<p>Các chương trình chạy ngầm liên tục trên máy chủ (như web <code>nginx</code>, <code>sshd</code>, cơ sở dữ liệu...) được gọi là <b>Dịch vụ (Service / Daemon)</b>. Bạn điều khiển chúng bằng lệnh <code>systemctl</code>:</p>
<pre><code># 1. Xem trạng thái dịch vụ (không cần sudo):
hocvien@linux-lab:~$ systemctl status nginx
● nginx.service - The nginx HTTP and reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled)
     Active: active (running)                ← Đang chạy tốt! (Nếu thấy inactive/dead hoặc failed là đang dừng/lỗi)
   Main PID: 1120 (nginx)

# 2. Bật / Tắt / Khởi động lại dịch vụ (thay đổi trạng thái hệ thống nên CẦN sudo!):
sudo systemctl start nginx                   # Bật dịch vụ chạy NGAY BÂY GIỜ
sudo systemctl stop nginx                    # Dừng dịch vụ NGAY BÂY GIỜ
sudo systemctl restart nginx                 # Khởi động lại (dùng sau khi bạn vừa sửa file cấu hình)

# 3. Cho phép tự khởi động cùng máy chủ:
sudo systemctl enable nginx                  # Bật chế độ tự chạy mỗi khi máy chủ khởi động lại (boot)
sudo systemctl enable --now nginx            # Tùy chọn --now: Vừa đăng ký tự chạy khi boot, vừa start ngay lập tức!
systemctl is-active nginx                    # Trả về gọn 1 chữ: "active" hoặc "inactive" (rất tiện dùng trong script)</code></pre>
<div class="tip"><b>Phân biệt rõ <code>start</code> và <code>enable</code>:</b>
<br>• <code>start</code> = nổ máy chạy <b>ngay lúc này</b> (nhưng nếu tắt nguồn bật lại máy chủ mà chưa <code>enable</code> thì dịch vụ sẽ nằm im).
<br>• <code>enable</code> = hẹn tự nổ máy <b>mỗi khi bật nguồn</b> (nhưng nếu không có <code>--now</code> hay <code>start</code> thì lúc này nó vẫn chưa chạy). Muốn cả hai: dùng <code>sudo systemctl enable --now ten_dich_vu</code>!</div>

<h3>3. Kiểm tra Tiến trình (<code>ps</code>, <code>pgrep</code>, <code>kill</code>) &amp; Tài nguyên (<code>df</code>, <code>du</code>, <code>free</code>)</h3>
<p>Khi máy chủ bị chậm hoặc báo đầy ổ đĩa, đây là bộ lệnh chẩn đoán tức thì:</p>
<table>
<tr><th>Câu lệnh &amp; Tùy chọn</th><th>Ý nghĩa các chữ cái tùy chọn</th><th>Màn hình trả về gì &amp; Cách đọc</th></tr>
<tr><td><code>df -h</code></td><td><b>d</b>isk <b>f</b>ree + <b>h</b>uman-readable</td><td>Xem <b>các phân vùng ổ đĩa</b> còn trống bao nhiêu GB, phần trăm đã dùng (<code>Use%</code>). Nếu <code>Use%</code> = <code>100%</code> là đầy ổ đĩa!</td></tr>
<tr><td><code>du -sh *</code></td><td><b>d</b>isk <b>u</b>sage + <b>s</b>ummary (tổng hợp) + <b>h</b>uman</td><td>Đo xem <b>từng thư mục/file trong chỗ đang đứng</b> chiếm bao nhiêu dung lượng (để tìm thủ phạm gây đầy đĩa).</td></tr>
<tr><td><code>free -h</code></td><td>RAM <b>free</b> + <b>h</b>uman-readable</td><td>Xem bộ nhớ RAM. <b>Lưu ý:</b> Hãy nhìn cột <b><code>available</code></b> (RAM thực sự sẵn sàng cấp cho ứng dụng mới), đừng hoảng khi thấy cột <code>free</code> nhỏ vì Linux tận dụng RAM rảnh làm bộ đệm <code>buff/cache</code>!</td></tr>
<tr><td><code>ps aux</code></td><td><b>p</b>rocess <b>s</b>tatus (all users)</td><td>Liệt kê toàn bộ các tiến trình đang chạy kèm số định danh <b>PID</b>, %CPU, %MEM.</td></tr>
<tr><td><code>pgrep -l nginx</code></td><td><b>p</b>rocess <b>grep</b> + <b>l</b>ist name</td><td>Tìm thẳng PID của tiến trình theo tên (gọn và chính xác hơn <code>ps aux | grep</code> vì không bị lẫn chính dòng lệnh <code>grep</code>).</td></tr>
<tr><td><code>kill 1234</code><br><code>kill -9 1234</code></td><td>Gửi tín hiệu dừng cho tiến trình có <b>PID = 1234</b></td><td><code>kill 1234</code> (tín hiệu 15) nhắc chương trình tự lưu dữ liệu rồi đóng lịch sự; chỉ khi bị treo cứng không tắt mới dùng <code>kill -9 1234</code> (cưỡng chế tắt ngay).</td></tr>
</table>

<details class="sec-fold">
<summary>⏰ Mở rộng: Lập lịch tự động với cron (crontab -e) &amp; Đọc log bằng journalctl</summary>
<div class="sec-content">
<h4>4. Lập lịch tự động với <code>cron</code></h4>
<pre><code># Mỗi dòng trong crontab gồm 5 dấu sao chỉ thời gian + câu lệnh cần chạy:
# ┌───────────── phút (0 - 59)
# │ ┌─────────── giờ (0 - 23)
# │ │ ┌───────── ngày trong tháng (1 - 31)
# │ │ │ ┌─────── tháng (1 - 12)
# │ │ │ │ ┌───── thứ trong tuần (0 - 6, Chủ nhật = 0)
# * * * * *  /duong/dan/tuyet/doi/script.sh

*/5 * * * *  /home/hocvien/check.sh >> /home/hocvien/check.log 2>&1   # Lặp lại mỗi 5 phút
0   2 * * *  /home/hocvien/backup.sh                                  # Chạy đúng 02:00 sáng mỗi ngày</code></pre>

<h4>5. Đọc nhật ký dịch vụ bằng <code>journalctl</code> – Kỹ năng "Thám tử"</h4>
<pre><code>journalctl -u nginx -n 50     # Xem 50 dòng log mới nhất (-n 50) của riêng dịch vụ (-u = unit) nginx
journalctl -u nginx -f        # Theo dõi log nhảy trực tiếp theo thời gian thực (-f = follow, bấm Ctrl+C thoát)
journalctl -p err -b          # Chỉ lọc các dòng mức độ LỖI (-p err) từ lần khởi động gần nhất (-b)</code></pre>
</div>
</details>

<div class="tip"><b>🧭 Bước tiếp theo sau Bài 9 (Hoàn thiện toàn khóa!):</b>
<br>1. Sang tab <b>2. Terminal gõ thử</b> để chẩn đoán và bật lại dịch vụ <code>nginx</code> đang bị dừng!
<br>2. Làm <b>8 câu trắc nghiệm</b> ở tab <b>3. Trắc nghiệm</b>, rồi làm <a href="#/practice/cuu-dich-vu">🎯 Thử thách 7: Chẩn đoán &amp; cứu dịch vụ web</a> và hoàn thành <a href="#/final">🎯 Checklist cuối khóa</a>!</div>`,
    lab: {
      intro: 'Dịch vụ web nginx trong máy mô phỏng đang bị dừng đột ngột! Hãy thực hiện đúng quy trình 4 bước của người quản trị:',
      steps: [
        { cmd: 'systemctl status nginx', label: 'Kiểm tra triệu chứng (bạn sẽ thấy Active: inactive (dead)).', check: function (sh, h) { return h.some(function (x) { return /systemctl\s+status\s+nginx/.test(x); }); } },
        { cmd: 'journalctl -u nginx', label: 'Đọc nhật ký log của dịch vụ nginx.', check: function (sh, h) { return h.some(function (x) { return /journalctl.*-u\s+nginx/.test(x); }); } },
        { cmd: 'sudo systemctl start nginx', label: 'Khởi động lại dịch vụ nginx bằng quyền quản trị sudo.', check: function (sh) { return !!(sh.services.nginx && sh.services.nginx.active); } },
        { cmd: 'df -h', label: 'Kiểm tra dung lượng đĩa (df -h) và RAM khả dụng (free -h).', check: function (sh, h) { return h.some(function (x) { return /\b(df|free)\b/.test(x); }); } }
      ]
    },
    drills: [
      {
        id: 'd9_easy', diff: 'easy', title: 'Bài 9.1: Khám sức khỏe ổ đĩa & RAM (df -h, free -h)',
        desc: 'Kiểm tra dung lượng các phân vùng ổ đĩa (df -h), dung lượng từng mục ở Home (du -sh *) và bộ nhớ RAM khả dụng (free -h).',
        hints: [
          { title: 'Hướng 1 (Dùng bộ ba lệnh đọc tài nguyên -h)', body: 'Cờ <code>-h</code> (<i>human-readable</i>) quy đổi byte thành KB/MB/GB dễ đọc cho cả <code>df</code>, <code>du</code> và <code>free</code>.' },
          { title: 'Hướng 2 (Kiểm tra tiến trình đang chạy)', body: 'Kết hợp thêm <code>ps aux</code> hoặc <code>pgrep -l sshd</code> để biết dịch vụ nào đang chiếm tài nguyên.' }
        ],
        answer: 'df -h && du -sh * && free -h',
        expectedOut: 'Filesystem   Size  Used Avail Use%\n/dev/sda1     20G  4.2G   16G  21%\nMem: 3.8Gi  ... available 2.9Gi',
        explain: [
          '<code>df -h</code> xem tổng dung lượng từng phân vùng ổ cứng, còn <code>du -sh *</code> đi tìm xem thư mục nào phình to nhất.',
          'Trong <code>free -h</code>, cột <code>available</code> mới là dung lượng RAM thực sự sẵn sàng cho ứng dụng mới (không bị nhầm do buff/cache).'
        ],
        check: function (sh, h) { return h.some(function (x) { return /\bdf\b/.test(x); }) && h.some(function (x) { return /\bfree\b/.test(x); }); }
      },
      {
        id: 'd9_exam', diff: 'exam', title: 'Bài 9.2: Đọc nhật ký lỗi & khởi động lại dịch vụ nginx đang chết',
        desc: 'Xem nhật ký lỗi của nginx (journalctl -u nginx -p err), bật lại dịch vụ bằng sudo systemctl start nginx và kiểm tra trạng thái gọn is-active.',
        hints: [
          { title: 'Hướng 1 (Theo thứ tự Log → Sudo Start → Is-active)', body: 'Đọc riêng log lỗi bằng <code>journalctl -u nginx -p err</code> rồi dùng <code>sudo</code> để start <code>nginx</code>.' },
          { title: 'Hướng 2 (Ghi nhớ phân biệt start vs enable)', body: '<code>start</code> bật chạy ngay lúc này, còn <code>is-active</code> trả gọn chữ <code>active</code> hoặc <code>inactive</code>.' }
        ],
        answer: 'journalctl -u nginx -p err && sudo systemctl start nginx && systemctl is-active nginx',
        expectedOut: '... Service stopped unexpectedly\nactive',
        explain: [
          'Bật/tắt dịch vụ hệ thống đòi hỏi quyền quản trị <code>sudo</code> (nếu quên <code>sudo</code> sẽ báo <i>Permission denied</i>).',
          '<code>systemctl is-active nginx</code> trả mã thoát <code>0</code> khi đang chạy — rất tiện dùng kết hợp trong Shell script giám sát.'
        ],
        check: function (sh, h) { return !!(sh.services.nginx && sh.services.nginx.active) && h.some(function (x) { return /journalctl.*nginx/.test(x); }); }
      },
      {
        id: 'd9_hard', diff: 'hard', title: 'Bài 9.3: Săn lỗi trên toàn bộ log & kiểm tra tiến trình pgrep',
        desc: 'Tìm tất cả các dòng có chữ "fail" (không phân biệt hoa/thường) trong /var/log/messages, đếm tiến trình sshd đang chạy bằng pgrep -c và kiểm tra lại cổng 22, 80 với ss -tuln.',
        hints: [
          { title: 'Hướng 1 (Kết hợp grep -i, pgrep -c và ss -tuln)', body: 'Dùng <code>grep -i fail /var/log/messages</code> tìm dòng lỗi, <code>pgrep -c sshd</code> đếm đúng tiến trình, và <code>ss -tuln</code> xem cổng.' },
          { title: 'Hướng 2 (Bật nginx trước nếu muốn thấy port 80)', body: 'Sau khi <code>sudo systemctl start nginx</code>, kiểm tra <code>ps aux</code> và <code>ss -tuln</code> để xác nhận dịch vụ đã mở cổng.' }
        ],
        answer: 'grep -i fail /var/log/messages && pgrep -c sshd && ss -tuln',
        expectedOut: '... bind() to 0.0.0.0:80 failed ...\n1\nLISTEN ... :22 ... :80',
        explain: [
          '<code>pgrep -c</code> tìm chính xác theo tên tiến trình mà không bị dính lỗi đếm thừa chính tiến trình <code>grep</code> như khi dùng <code>ps aux | grep</code>.',
          'Kết hợp <code>grep</code> log + <code>pgrep</code> + <code>ss</code> là quy trình chẩn đoán sự cố máy chủ thực tế nhanh nhất.'
        ],
        check: function (sh, h) { return h.some(function (x) { return /grep.*messages/.test(x); }) && h.some(function (x) { return /\bpgrep\b/.test(x); }); }
      }
    ],
    quiz: [
      { q: 'Sự khác biệt giữa hai lệnh "sudo systemctl start nginx" và "sudo systemctl enable nginx" là gì?', o: ['Hai lệnh hoàn toàn giống nhau', '"start" bật dịch vụ chạy ngay lúc này, còn "enable" đăng ký để dịch vụ tự động chạy mỗi khi máy chủ khởi động (boot)', '"enable" dùng để cài đặt nginx, còn "start" dùng để gỡ bỏ', '"start" không cần quyền sudo'], a: 1, why: 'start tác động lên trạng thái chạy hiện tại; enable cấu hình tự khởi động cùng hệ thống khi bật máy. Dùng "enable --now" để làm cả hai cùng lúc.' },
      { q: 'Khi kiểm tra bộ nhớ RAM bằng lệnh "free -h", bạn nên nhìn vào cột nào để biết dung lượng RAM thực tế sẵn sàng cấp cho các ứng dụng mới?', o: ['Cột free', 'Cột available', 'Cột shared', 'Cột Swap'], a: 1, why: 'Linux thường mượn RAM nhàn rỗi để làm bộ nhớ đệm (buff/cache) giúp tăng tốc đọc đĩa và sẽ trả lại ngay khi ứng dụng cần; do đó cột "available" mới phản ánh đúng lượng RAM thực sự khả dụng.' },
      { q: 'Máy chủ báo lỗi hết dung lượng ổ đĩa ("No space left on device"). Cặp lệnh nào giúp bạn (1) kiểm tra phân vùng nào bị đầy 100% và (2) đo xem thư mục con nào đang chiếm nhiều dung lượng nhất?', o: ['free -h và ps aux', 'df -h (xem phân vùng ổ đĩa) và du -sh * (đo dung lượng từng thư mục/file)', 'ip a và ip route', 'ls -a và pwd'], a: 1, why: 'df -h hiển thị tổng dung lượng và % đã dùng của các phân vùng đĩa; còn du -sh * tính tổng dung lượng của từng mục trong thư mục hiện tại để tìm ra nơi chiếm chỗ.' },
      { q: 'Trong bảng lập lịch crontab, dòng cấu hình "*/5 * * * * /home/an/check.sh" có nghĩa là chạy script đó khi nào?', o: ['Chạy vào lúc 5 giờ sáng mỗi ngày', 'Chạy lặp lại cứ mỗi 5 phút một lần', 'Chạy vào ngày mùng 5 hàng tháng', 'Chỉ chạy 5 lần rồi dừng hẳn'], a: 1, why: 'Trường đầu tiên trong 5 trường thời gian của cron là Phút; ký hiệu "*/5" ở trường phút có nghĩa là "mỗi 5 phút một lần".' },
      { q: 'Để xem 50 dòng nhật ký (log) mới nhất của riêng dịch vụ "sshd", bạn dùng câu lệnh nào?', o: ['journalctl -u sshd -n 50', 'systemctl log sshd 50', 'cat /etc/sshd -n 50', 'ps aux | sshd 50'], a: 0, why: 'Trong journalctl, tùy chọn -u <tên_dịch_vụ> lọc theo dịch vụ (unit), và -n 50 lấy 50 dòng cuối cùng.' },
      { q: 'Lệnh cài đặt gói phần mềm "nginx" trên Rocky Linux / AlmaLinux / CentOS 8+ là gì?', o: ['sudo apt install nginx', 'sudo dnf install nginx', 'sudo pacman -S nginx', 'sudo chmod install nginx'], a: 1, why: 'Các bản phân phối thuộc nhánh Red Hat (CentOS 8+, Rocky, AlmaLinux, Fedora, RHEL) sử dụng trình quản lý gói dnf (hoặc yum).' },
      { q: 'Vì sao khi muốn dừng một tiến trình đang chạy (ví dụ PID 1234), ta nên dùng "kill 1234" trước, và chỉ dùng "kill -9 1234" khi tiến trình bị treo cứng?', o: ['Vì kill 1234 chạy nhanh hơn', 'Vì "kill 1234" (SIGTERM) cho phép chương trình kịp lưu dữ liệu dở dang và đóng kết nối an toàn trước khi tắt, còn "kill -9" (SIGKILL) cưỡng chế ngắt đột ngột dễ gây hỏng dữ liệu đang ghi', 'Vì kill -9 sẽ xóa luôn file cài đặt của chương trình', 'Vì kill 1234 không cần biết số PID'], a: 1, why: 'Tín hiệu mặc định của kill (15 - SIGTERM) là yêu cầu dừng lịch sự để ứng dụng dọn dẹp và lưu trạng thái; chỉ khi ứng dụng treo không phản hồi mới dùng -9 (SIGKILL).' },
      { q: 'Ưu điểm của việc dùng lệnh "pgrep -c nginx" so với "ps aux | grep nginx | wc -l" khi muốn đếm số tiến trình nginx đang chạy là gì?', o: ['pgrep tự động khởi động lại nginx', 'pgrep chỉ tìm đúng tên tiến trình nên không bị đếm nhầm chính dòng lệnh "grep nginx" như khi dùng ps aux | grep', 'pgrep xóa luôn các tiến trình bị trùng', 'Không có sự khác biệt nào'], a: 1, why: 'Khi chạy "ps aux | grep nginx", đôi khi bản thân tiến trình "grep nginx" cũng xuất hiện trong danh sách của ps làm kết quả đếm bị cộng dư 1; còn pgrep tránh được bẫy này.' }
    ]
  }
];
})();
