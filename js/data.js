/* Dữ liệu: bảng tra lệnh thống nhất, thử thách thực hành tự chấm, tài nguyên tham khảo. */

window.CHEATSHEET = [
  // Điều hướng
  { g: 'Điều hướng', cmd: 'pwd', sim: true, desc: 'Hiển thị đường dẫn tuyệt đối của thư mục hiện tại.', ex: 'pwd' },
  { g: 'Điều hướng', cmd: 'ls', sim: true, desc: 'Liệt kê file/thư mục. -l chi tiết, -a hiện file ẩn, -h dễ đọc, -d vỏ thư mục, -i hiện inode.', ex: 'ls -lah' },
  { g: 'Điều hướng', cmd: 'cd', sim: true, desc: 'Đổi thư mục. cd .. lên cấp trên, cd ~ về home, cd - quay lại chỗ trước.', ex: 'cd /etc' },
  { g: 'Điều hướng', cmd: 'tree', desc: 'Hiển thị cây thư mục trực quan (trên máy thật cài bằng dnf/apt install tree).', ex: 'tree -L 2' },

  // Tập tin & Liên kết
  { g: 'Tập tin & Liên kết', cmd: 'mkdir', sim: true, desc: 'Tạo thư mục. -p tạo chuỗi thư mục cha-con lồng nhau; hỗ trợ brace {a,b}.', ex: 'mkdir -p du-an/{src,docs,logs}' },
  { g: 'Tập tin & Liên kết', cmd: 'touch', sim: true, desc: 'Tạo tập tin rỗng mới hoặc cập nhật mốc thời gian sửa đổi.', ex: 'touch ghi_chu.txt' },
  { g: 'Tập tin & Liên kết', cmd: 'cp', sim: true, desc: 'Sao chép tập tin. Bắt buộc thêm -r (hoặc -a) khi sao chép thư mục.', ex: 'cp -r thumuc1 thumuc2' },
  { g: 'Tập tin & Liên kết', cmd: 'mv', sim: true, desc: 'Di chuyển sang vị trí khác hoặc đổi tên ngay trong cùng thư mục.', ex: 'mv cu.txt moi.txt' },
  { g: 'Tập tin & Liên kết', cmd: 'rm', sim: true, desc: 'Xóa vĩnh viễn (không có thùng rác). -r xóa thư mục, -- kết thúc cờ để xóa file bắt đầu bằng dấu -.', ex: 'rm -- -temp.dat' },
  { g: 'Tập tin & Liên kết', cmd: 'rmdir', sim: true, desc: 'Chỉ xóa được thư mục hoàn toàn rỗng (an toàn).', ex: 'rmdir thu-muc-rong' },
  { g: 'Tập tin & Liên kết', cmd: 'ln', sim: true, desc: 'Tạo liên kết. Không cờ = Hard link (chung inode); -s = Soft link (symlink trỏ đường dẫn).', ex: 'ln -s /etc/hosts ~/hosts-link' },
  { g: 'Tập tin & Liên kết', cmd: 'readlink', sim: true, desc: 'Xem đường dẫn đích thật mà liên kết mềm (-f giải tuyệt đối) đang trỏ tới.', ex: 'readlink -f ~/hosts-link' },
  { g: 'Tập tin & Liên kết', cmd: 'file', sim: true, desc: 'Kiểm tra loại dữ liệu thật của tệp (văn bản, symlink, script, mã nguồn C, ELF...).', ex: 'file ~/code/hello.c' },
  { g: 'Tập tin & Liên kết', cmd: 'find', sim: true, desc: 'Tìm đệ quy theo tên (-name), loại (-type f/d/l), độ sâu (-maxdepth).', ex: 'find . -type f -name "*.txt"' },
  { g: 'Tập tin & Liên kết', cmd: 'dirname', sim: true, desc: 'Trích phần thư mục cha từ một đường dẫn đầy đủ (hay dùng trong script).', ex: 'dirname /var/log/messages' },
  { g: 'Tập tin & Liên kết', cmd: 'basename', sim: true, desc: 'Trích riêng tên tệp cuối cùng từ một đường dẫn đầy đủ.', ex: 'basename /var/log/messages' },
  { g: 'Tập tin & Liên kết', cmd: 'mktemp', sim: true, desc: 'Tạo tệp tạm duy nhất, an toàn trong /tmp (thường ghép với trap EXIT).', ex: 'tmp=$(mktemp)' },

  // Nội dung & Lọc
  { g: 'Nội dung & Lọc', cmd: 'cat', sim: true, desc: 'In toàn bộ nội dung tập tin (thêm -n để đánh số dòng).', ex: 'cat -n ghichu.txt' },
  { g: 'Nội dung & Lọc', cmd: 'less', desc: 'Xem tập tin dài theo trang trên máy thật (phím / tìm kiếm, q thoát).', ex: 'less /var/log/messages' },
  { g: 'Nội dung & Lọc', cmd: 'head', sim: true, desc: 'Xem N dòng đầu của tập tin hoặc đầu vào pipe.', ex: 'head -n 5 /etc/passwd' },
  { g: 'Nội dung & Lọc', cmd: 'tail', sim: true, desc: 'Xem N dòng cuối (trên máy thật thêm -f để theo dõi log trực tiếp).', ex: 'tail -n 10 /var/log/messages' },
  { g: 'Nội dung & Lọc', cmd: 'wc', sim: true, desc: 'Đếm số dòng (-l), số từ (-w), số byte (-c).', ex: 'wc -l log.txt' },
  { g: 'Nội dung & Lọc', cmd: 'grep', sim: true, desc: 'Lọc dòng theo mẫu: -i không phân biệt hoa/thường, -n hiện số dòng, -c đếm, -v đảo ngược, -q im lặng.', ex: 'grep -in "error" log.txt' },
  { g: 'Nội dung & Lọc', cmd: 'sort', sim: true, desc: 'Sắp xếp các dòng theo thứ tự chữ cái (-n theo số, -r đảo ngược).', ex: 'sort -r ten.txt' },
  { g: 'Nội dung & Lọc', cmd: 'uniq', sim: true, desc: 'Gộp các dòng trùng đứng liền nhau (cần sort trước). -c đếm số lần lặp.', ex: 'sort a.txt | uniq -c' },
  { g: 'Nội dung & Lọc', cmd: 'diff', sim: true, desc: 'So sánh sự khác biệt từng dòng giữa 2 tập tin.', ex: 'diff cu.txt moi.txt' },
  { g: 'Nội dung & Lọc', cmd: 'cut', sim: true, desc: 'Cắt cột dữ liệu theo ký tự ngăn cách (-d) và số thứ tự cột (-f).', ex: 'cut -d: -f1 /etc/passwd' },
  { g: 'Nội dung & Lọc', cmd: 'awk', sim: true, desc: 'Trích xuất và xử lý cột văn bản mạnh mẽ trong pipeline và script.', ex: "df -P / | awk 'NR==2 {print $5}'" },
  { g: 'Nội dung & Lọc', cmd: 'tr', sim: true, desc: 'Đổi hoặc xóa ký tự trong luồng văn bản (vd đổi thường sang hoa).', ex: 'echo "linux" | tr a-z A-Z' },
  { g: 'Nội dung & Lọc', cmd: 'tee', sim: true, desc: 'Vừa in đầu ra lên màn hình vừa ghi vào tệp (-a để nối thêm).', ex: 'echo "OK" | tee -a run.log' },
  { g: 'Nội dung & Lọc', cmd: 'nano', desc: 'Trình soạn thảo dễ dùng nhất cho người mới (Ctrl+O lưu, Ctrl+X thoát).', ex: 'nano hello.sh' },
  { g: 'Nội dung & Lọc', cmd: 'vim', desc: 'Trình soạn thảo tiêu chuẩn trên mọi máy chủ (i nhập, Esc rồi :wq lưu thoát, :q! hủy).', ex: 'vim file.txt' },

  // Quyền & Người dùng
  { g: 'Quyền & Người dùng', cmd: 'whoami', sim: true, desc: 'In tên tài khoản hiện tại đang đăng nhập.', ex: 'whoami' },
  { g: 'Quyền & Người dùng', cmd: 'id', sim: true, desc: 'Xem UID, GID và danh sách các nhóm của người dùng.', ex: 'id' },
  { g: 'Quyền & Người dùng', cmd: 'groups', sim: true, desc: 'Liệt kê các nhóm mà tài khoản hiện tại thuộc về.', ex: 'groups' },
  { g: 'Quyền & Người dùng', cmd: 'chmod', sim: true, desc: 'Đổi quyền truy cập bằng ký hiệu (u+x, go-w) hoặc số bát phân (644, 755, 600, 2770, 1777).', ex: 'chmod 755 script.sh' },
  { g: 'Quyền & Người dùng', cmd: 'chown', sim: true, desc: 'Đổi chủ sở hữu và nhóm sở hữu theo dạng user:group (cần sudo).', ex: 'sudo chown an:wheel baocao.txt' },
  { g: 'Quyền & Người dùng', cmd: 'umask', sim: true, desc: 'Xem hoặc đặt mặt nạ quyền mặc định khi tạo file/thư mục mới (thường 0022).', ex: 'umask' },
  { g: 'Quyền & Người dùng', cmd: 'sudo', sim: true, desc: 'Thực thi một câu lệnh với đặc quyền quản trị viên (root).', ex: 'sudo systemctl restart nginx' },
  { g: 'Quyền & Người dùng', cmd: 'useradd', desc: 'Tạo tài khoản mới (-m tạo thư mục home, -s chỉ định shell /bin/bash).', ex: 'sudo useradd -m -s /bin/bash an' },
  { g: 'Quyền & Người dùng', cmd: 'passwd', desc: 'Đặt hoặc đổi mật khẩu cho tài khoản.', ex: 'sudo passwd an' },
  { g: 'Quyền & Người dùng', cmd: 'usermod', desc: 'Chỉnh sửa tài khoản. Luôn dùng -aG (có -a) khi thêm nhóm phụ.', ex: 'sudo usermod -aG wheel an' },
  { g: 'Quyền & Người dùng', cmd: 'userdel', desc: 'Xóa tài khoản (-r xóa kèm thư mục nhà).', ex: 'sudo userdel -r an' },
  { g: 'Quyền & Người dùng', cmd: 'groupadd', desc: 'Tạo một nhóm người dùng mới.', ex: 'sudo groupadd nhom_du_an' },
  { g: 'Quyền & Người dùng', cmd: 'setfacl', desc: 'Cấp quyền chi tiết ACL cho riêng 1 user/group (xem lại bằng getfacl).', ex: 'setfacl -m u:an:rw baocao.txt' },
  { g: 'Quyền & Người dùng', cmd: 'getenforce', desc: 'Kiểm tra trạng thái bảo mật SELinux trên CentOS/Rocky (Enforcing/Permissive).', ex: 'getenforce' },

  // Mạng & SSH
  { g: 'Mạng & SSH', cmd: 'ip', sim: true, desc: 'Xem/quản lý mạng hiện đại: ip a xem IP, ip route xem Default Gateway.', ex: 'ip a' },
  { g: 'Mạng & SSH', cmd: 'ping', sim: true, desc: 'Kiểm tra thông mạng tới IP hoặc tên miền. Luôn dùng -c N trên Linux để tự dừng.', ex: 'ping -c 4 8.8.8.8' },
  { g: 'Mạng & SSH', cmd: 'ss', sim: true, desc: 'Xem các cổng TCP/UDP đang mở lắng nghe (-t tcp, -u udp, -l listen, -n số cổng).', ex: 'ss -tuln' },
  { g: 'Mạng & SSH', cmd: 'hostnamectl', sim: true, desc: 'Xem thông tin hệ thống và đổi tên máy (set-hostname) vĩnh viễn.', ex: 'hostnamectl' },
  { g: 'Mạng & SSH', cmd: 'nmcli', sim: true, desc: 'Công cụ dòng lệnh NetworkManager để xem và đặt IP tĩnh trên CentOS/Rocky.', ex: 'nmcli device status' },
  { g: 'Mạng & SSH', cmd: 'nmtui', desc: 'Giao diện chọn mạng bằng bàn phím trực quan của NetworkManager trên CentOS/Rocky.', ex: 'sudo nmtui' },
  { g: 'Mạng & SSH', cmd: 'firewall-cmd', sim: true, desc: 'Quản lý tường lửa firewalld trên CentOS/Rocky (--state, --list-all, --add-service).', ex: 'firewall-cmd --list-all' },
  { g: 'Mạng & SSH', cmd: 'ssh', desc: 'Đăng nhập điều khiển máy chủ từ xa có mã hóa an toàn (cổng 22).', ex: 'ssh hocvien@192.168.1.50' },
  { g: 'Mạng & SSH', cmd: 'ssh-keygen', desc: 'Tạo cặp khóa SSH (Private Key giữ kín 600, Public Key .pub gửi lên máy chủ).', ex: 'ssh-keygen -t ed25519' },
  { g: 'Mạng & SSH', cmd: 'ssh-copy-id', desc: 'Gửi khóa công khai lên máy chủ để đăng nhập SSH không cần mật khẩu.', ex: 'ssh-copy-id hocvien@192.168.1.50' },
  { g: 'Mạng & SSH', cmd: 'scp', desc: 'Sao chép tệp an toàn qua đường truyền mã hóa SSH.', ex: 'scp baocao.txt hocvien@192.168.1.50:~/' },
  { g: 'Mạng & SSH', cmd: 'rsync', desc: 'Đồng bộ thư mục thông minh qua SSH (chỉ truyền phần thay đổi).', ex: 'rsync -avz du-an/ hocvien@192.168.1.50:~/du-an/' },
  { g: 'Mạng & SSH', cmd: 'curl', desc: 'Gọi kiểm tra HTTP/HTTPS hoặc tải dữ liệu từ dòng lệnh.', ex: 'curl -I https://example.com' },

  // Lập trình Shell
  { g: 'Lập trình Shell', cmd: 'bash', sim: true, desc: 'Chạy kịch bản Shell. -n chỉ kiểm tra cú pháp; -x in vết từng dòng để debug.', ex: 'bash -x script.sh' },
  { g: 'Lập trình Shell', cmd: 'echo', sim: true, desc: 'In chuỗi (-n không xuống dòng, -e xử lý \\n \\t). Kết hợp > hoặc >> để ghi tệp.', ex: 'echo "Xin chao $USER"' },
  { g: 'Lập trình Shell', cmd: 'printf', sim: true, desc: 'In chuỗi có định dạng (%s, %d, căn lề) chuẩn xác và ổn định hơn echo.', ex: 'printf "%-10s %5d\\n" "Linux" 100' },
  { g: 'Lập trình Shell', cmd: 'read', sim: true, desc: 'Đọc dữ liệu đầu vào vào biến (-p nhắc nhập, -r giữ nguyên \\, kết hợp <<< hoặc while).', ex: 'read ten diem <<< "An 9.5"' },
  { g: 'Lập trình Shell', cmd: 'export', sim: true, desc: 'Xuất biến thành biến môi trường để tiến trình/script con nhìn thấy.', ex: 'export APP_ENV=production' },
  { g: 'Lập trình Shell', cmd: 'unset', sim: true, desc: 'Xóa biến khỏi phiên shell hiện tại.', ex: 'unset tam' },
  { g: 'Lập trình Shell', cmd: 'readonly', sim: true, desc: 'Khai báo hằng số chỉ đọc, cấm ghi đè hoặc unset.', ex: 'readonly PORT=8080' },
  { g: 'Lập trình Shell', cmd: 'source', sim: true, desc: 'Nạp và chạy file trong chính shell hiện tại (giữ lại biến và hàm sau khi chạy).', ex: 'source common.sh' },
  { g: 'Lập trình Shell', cmd: 'set', sim: true, desc: 'Bật tùy chọn an toàn cho script: set -euo pipefail (dừng khi lỗi, bắt lỗi trong pipe).', ex: 'set -euo pipefail' },
  { g: 'Lập trình Shell', cmd: 'trap', sim: true, desc: 'Đăng ký lệnh dọn dẹp (ví dụ xóa file tạm) tự chạy khi script kết thúc (EXIT).', ex: "trap 'rm -f \"$tmp\"' EXIT" },
  { g: 'Lập trình Shell', cmd: 'shift', sim: true, desc: 'Dịch các tham số vị trí ($2→$1, $3→$2...) sang trái khi duyệt danh sách tham số.', ex: 'shift' },
  { g: 'Lập trình Shell', cmd: 'test / [[ ]]', sim: true, desc: 'Kiểm tra điều kiện file (-f, -d), chuỗi (-z, ==), số (-eq, -gt) trong if/while.', ex: '[[ -f ghichu.txt ]] && echo Co' },

  // Lập trình C
  { g: 'Lập trình C', cmd: 'gcc', sim: true, desc: 'Trình biên dịch C chuẩn GNU (-Wall bật cảnh báo, -g debug, -c file .o, -pthread đa tuyến).', ex: 'gcc -Wall -pthread thread_demo.c -o thread_demo' },
  { g: 'Lập trình C', cmd: 'make', sim: true, desc: 'Đọc Makefile và tự động biên dịch dự án nhiều file (dòng lệnh bên dưới target phải thụt bằng Tab).', ex: 'make clean && make' },
  { g: 'Lập trình C', cmd: 'gdb', sim: true, desc: 'Trình gỡ lỗi chương trình C (b đặt breakpoint, r chạy, n đi từng dòng, p xem biến, bt vết lỗi).', ex: 'gdb ./hello' },

  // Vận hành
  { g: 'Vận hành', cmd: 'dnf', desc: 'Trình quản lý gói trên CentOS 8+/Stream/Rocky/Alma (CentOS 7 dùng yum).', ex: 'sudo dnf install nginx' },
  { g: 'Vận hành', cmd: 'apt', desc: 'Trình quản lý gói trên Ubuntu và Debian.', ex: 'sudo apt update && sudo apt install nginx' },
  { g: 'Vận hành', cmd: 'systemctl', sim: true, desc: 'Điều khiển dịch vụ systemd: status, is-active, start, stop, restart, enable --now.', ex: 'sudo systemctl start nginx' },
  { g: 'Vận hành', cmd: 'journalctl', sim: true, desc: 'Đọc nhật ký systemd: -u tên dịch vụ, -n số dòng cuối, -p err lọc mức lỗi.', ex: 'journalctl -u nginx -n 20' },
  { g: 'Vận hành', cmd: 'ps', sim: true, desc: 'Liệt kê tiến trình đang chạy kèm PID, %CPU, %MEM.', ex: 'ps aux' },
  { g: 'Vận hành', cmd: 'pgrep', sim: true, desc: 'Tìm/đếm PID tiến trình theo tên (-c đếm, -l hiện tên) tránh đếm nhầm grep.', ex: 'pgrep -c nginx' },
  { g: 'Vận hành', cmd: 'top', desc: 'Theo dõi CPU, RAM và tiến trình trực tiếp theo thời gian thực (bấm q thoát).', ex: 'top' },
  { g: 'Vận hành', cmd: 'kill', desc: 'Gửi tín hiệu dừng tiến trình theo PID (mặc định 15 SIGTERM lịch sự; -9 cưỡng chế).', ex: 'kill 1234' },
  { g: 'Vận hành', cmd: 'df', sim: true, desc: 'Xem dung lượng phân vùng đĩa (-h dễ đọc, -i xem inode, -Th hiện loại filesystem).', ex: 'df -Th' },
  { g: 'Vận hành', cmd: 'du', sim: true, desc: 'Đo dung lượng thư mục/file chiếm dụng (-sh tổng gọn, -ah liệt kê cả file).', ex: 'du -sh /var/log' },
  { g: 'Vận hành', cmd: 'lsblk', desc: 'Liệt kê cấu trúc ổ đĩa, phân vùng và điểm gắn mount trên máy thật.', ex: 'lsblk -f' },
  { g: 'Vận hành', cmd: 'free', sim: true, desc: 'Xem RAM và Swap (-h dễ đọc; chú ý cột available là RAM thực sự khả dụng).', ex: 'free -h' },
  { g: 'Vận hành', cmd: 'crontab', desc: 'Lập lịch chạy script định kỳ (-e chỉnh sửa, -l xem danh sách).', ex: 'crontab -l' },
  { g: 'Vận hành', cmd: 'tar', sim: true, desc: 'Đóng gói & nén: -czf tạo .tar.gz, -tzf xem danh sách, -xzf giải nén, -C đổi thư mục gốc.', ex: 'tar -czf backup.tar.gz Documents' },

  // Trợ giúp
  { g: 'Trợ giúp', cmd: 'man', sim: true, desc: 'Mở sổ tay hướng dẫn chi tiết của câu lệnh (bấm q để thoát).', ex: 'man ls' },
  { g: 'Trợ giúp', cmd: 'type', sim: true, desc: 'Kiểm tra một lệnh là builtin của shell, hàm hay tệp thực thi ngoài.', ex: 'type cd' },
  { g: 'Trợ giúp', cmd: 'which', sim: true, desc: 'Tìm đường dẫn tệp thực thi của câu lệnh trong biến $PATH.', ex: 'which grep' },
  { g: 'Trợ giúp', cmd: 'history', sim: true, desc: 'Xem danh sách các câu lệnh đã gõ trong phiên làm việc.', ex: 'history' },
  { g: 'Trợ giúp', cmd: 'date', sim: true, desc: 'Hiển thị ngày giờ theo định dạng (+%F, +%Y%m%d_%H%M%S).', ex: 'date +%Y%m%d' },
  { g: 'Trợ giúp', cmd: 'uname', sim: true, desc: 'Xem thông tin nhân Linux và kiến trúc CPU (-a đầy đủ).', ex: 'uname -a' },
  { g: 'Trợ giúp', cmd: 'hostname', sim: true, desc: 'In nhanh tên máy chủ (-I in địa chỉ IP).', ex: 'hostname' },
  { g: 'Trợ giúp', cmd: 'clear', sim: true, desc: 'Làm sạch màn hình Terminal (phím tắt Ctrl+L).', ex: 'clear' },
  { g: 'Trợ giúp', cmd: 'help', sim: true, desc: 'Liệt kê các lệnh được hỗ trợ trong Terminal mô phỏng.', ex: 'help' }
];

(function () {
  var S = window.Shell;
  var d = S.dir, f = S.file;

  function emptyHome(extra) {
    var home = extra || {};
    return d({
      home: d({ hocvien: d(home) }),
      etc: d({ hostname: f('linux-lab\n'), nginx: d({ 'nginx.conf': f('worker_processes auto;\n') }) }),
      var: d({ log: dirLog() }),
      tmp: d({}, 0o1777)
    });
  }
  function dirLog() {
    return d({ messages: f('Nov 02 10:00:01 linux-lab systemd[1]: Started OpenSSH server daemon.\n') });
  }

  window.CHALLENGES = [
    {
      id: 'dieu-huong', title: '1. Điều hướng', level: 'Dễ', lesson: 'thu-muc',
      goal: 'Đọc nội dung file baocao.txt nằm trong thư mục Documents (bằng lệnh cat), rồi để lại terminal đang đứng ở chính thư mục Documents.',
      setup: function () { return { tree: S.defaultTree(), cwd: '/home/hocvien' }; },
      tasks: [
        { t: 'Đã dùng lệnh cat để đọc baocao.txt', c: function (sh, h) { return h.some(function (x) { return /\bcat\s+.*baocao\.txt/.test(x); }); } },
        { t: 'Đang đứng ở /home/hocvien/Documents', c: function (sh) { return sh.cwd === '/home/hocvien/Documents'; } }
      ],
      hints: ['Hãy bắt đầu bằng pwd và ls để biết mình đang ở đâu và có gì xung quanh.', 'Dùng cd Documents để vào thư mục. Sau đó chạy cat baocao.txt.', 'Đáp án: cd Documents  rồi  cat baocao.txt']
    },
    {
      id: 'tao-file', title: '2. Tạo – sao chép – đổi tên', level: 'Dễ', lesson: 'tap-tin',
      goal: 'Tạo thư mục linux-lab trong home và đứng trong đó. Tạo file nhatky.txt có chứa chữ "hello", sao chép nó thành backup.txt, rồi đổi tên nhatky.txt thành nhatky-cu.txt.',
      setup: function () { return { tree: emptyHome({}), cwd: '/home/hocvien' }; },
      tasks: [
        { t: 'Thư mục /home/hocvien/linux-lab tồn tại và bạn đang đứng trong đó', c: function (sh) { var n = sh.node('/home/hocvien/linux-lab'); return !!n && n.type === 'dir' && sh.cwd === '/home/hocvien/linux-lab'; } },
        { t: 'backup.txt tồn tại và chứa "hello"', c: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/backup.txt'); return x != null && /hello/.test(x); } },
        { t: 'nhatky-cu.txt tồn tại và chứa "hello"', c: function (sh) { var x = sh.readFile('/home/hocvien/linux-lab/nhatky-cu.txt'); return x != null && /hello/.test(x); } },
        { t: 'nhatky.txt (tên cũ) không còn', c: function (sh) { return !sh.exists('/home/hocvien/linux-lab/nhatky.txt') && sh.exists('/home/hocvien/linux-lab/nhatky-cu.txt'); } }
      ],
      hints: ['Thứ tự gợi ý: mkdir → cd → echo ... > → cp → mv.', 'Ghi nội dung: echo hello > nhatky.txt', 'Đáp án: mkdir linux-lab && cd linux-lab && echo hello > nhatky.txt && cp nhatky.txt backup.txt && mv nhatky.txt nhatky-cu.txt']
    },
    {
      id: 'don-dep', title: '3. Dọn dẹp an toàn', level: 'Trung bình', lesson: 'tap-tin',
      goal: 'Trong home có thư mục rac (bên trong còn nhiều file) và file quan-trong.txt. Hãy xóa SẠCH thư mục rac nhưng phải giữ nguyên quan-trong.txt. (Gợi ý tư duy: dùng ls xem trước khi xóa.)',
      setup: function () {
        return { tree: emptyHome({ rac: d({ 'a.tmp': f('x'), 'b.tmp': f('y'), sub: d({ 'c.tmp': f('z') }) }), 'quan-trong.txt': f('Dữ liệu cực kỳ quan trọng\n') }), cwd: '/home/hocvien' };
      },
      tasks: [
        { t: 'Thư mục rac đã bị xóa hoàn toàn', c: function (sh) { return !sh.exists('/home/hocvien/rac'); } },
        { t: 'quan-trong.txt vẫn còn nguyên nội dung', c: function (sh) { return sh.readFile('/home/hocvien/quan-trong.txt') === 'Dữ liệu cực kỳ quan trọng\n'; } }
      ],
      hints: ['Thử rmdir rac trước và đọc lỗi – vì sao không xóa được?', 'Thư mục có nội dung cần rm với tùy chọn đệ quy (-r).', 'Đáp án: ls rac  rồi  rm -r rac']
    },
    {
      id: 'phan-quyen', title: '4. Phân quyền file & thư mục', level: 'Trung bình', lesson: 'phan-quyen',
      goal: 'Cho script.sh quyền chạy với chủ sở hữu (vẫn giữ quyền đọc/ghi). Làm cho bimat.txt chỉ chủ sở hữu mới đọc/ghi được (600). Mở quyền đi vào (x) cho thư mục ho-so (hiện đang bị khóa quyền 000) để đọc được file bên trong.',
      setup: function () {
        return { tree: emptyHome({ 'script.sh': f('#!/bin/bash\necho hi\n', 0o644), 'bimat.txt': f('mat khau: 123\n', 0o644), 'ho-so': d({ 'ketqua.txt': f('Mo khoa thanh cong!\n') }, 0o000) }), cwd: '/home/hocvien' };
      },
      tasks: [
        { t: 'script.sh: chủ sở hữu có quyền r, w, x', c: function (sh) { var n = sh.node('/home/hocvien/script.sh'); return !!n && ((n.mode >> 6) & 7) === 7; } },
        { t: 'bimat.txt có quyền 600 (rw-------)', c: function (sh) { var n = sh.node('/home/hocvien/bimat.txt'); return !!n && n.mode === 0o600; } },
        { t: 'Thư mục ho-so đã được cấp quyền rwx cho chủ sở hữu (700 hoặc 755)', c: function (sh) { var n = sh.node('/home/hocvien/ho-so'); return !!n && ((n.mode >> 6) & 7) === 7; } }
      ],
      hints: ['Thử cd ho-so trước khi chmod để thấy lỗi Permission denied khi thư mục thiếu quyền x.', 'Dùng chmod u+x script.sh, chmod 600 bimat.txt và chmod 700 ho-so.', 'Đáp án: chmod u+x script.sh && chmod 600 bimat.txt && chmod 700 ho-so']
    },
    {
      id: 'loc-log', title: '5. Săn lỗi trong log', level: 'Khó', lesson: 'tap-tin',
      goal: 'File log.txt có nhiều dòng. (1) Ghi riêng các dòng chứa ERROR vào file loi.txt. (2) Ghi số lượng dòng ERROR vào file dem.txt (chỉ cần con số).',
      setup: function () {
        var log = '10:00 INFO khoi dong\n10:01 ERROR mat ket noi db\n10:02 INFO nguoi dung dang nhap\n10:03 WARN dia day 85%\n10:04 ERROR timeout api\n10:05 INFO dong bo xong\n10:06 ERROR het bo nho\n';
        return { tree: emptyHome({ 'log.txt': f(log) }), cwd: '/home/hocvien' };
      },
      tasks: [
        { t: 'loi.txt chứa đúng 3 dòng ERROR và không có dòng khác', c: function (sh) {
          var x = sh.readFile('/home/hocvien/loi.txt'); if (x == null) return false;
          var l = x.split('\n').filter(Boolean); return l.length === 3 && l.every(function (s) { return /ERROR/.test(s); });
        } },
        { t: 'dem.txt chứa số 3', c: function (sh) { var x = sh.readFile('/home/hocvien/dem.txt'); return x != null && x.trim() === '3'; } }
      ],
      hints: ['Dùng grep để lọc dòng, và > để lưu ra file.', 'Để đếm: ghép grep với wc -l bằng pipe, rồi chuyển hướng kết quả.', 'Đáp án: grep ERROR log.txt > loi.txt   và   grep ERROR log.txt | wc -l > dem.txt']
    },
    {
      id: 'tim-nen', title: '6. Tìm kiếm & đóng gói sao lưu', level: 'Thực tế', lesson: 'shell-script',
      goal: 'Trong thư mục du-an có nhiều file nằm ở các thư mục con. Hãy: (1) dùng lệnh find tìm mọi file có đuôi "*.conf" trong du-an và lưu danh sách đường dẫn vào file ds-conf.txt; (2) dùng lệnh tar nén toàn bộ thư mục du-an thành file backup.tar.gz.',
      setup: function () {
        return {
          tree: emptyHome({
            'du-an': d({
              'README.md': f('# Du an\n'),
              config: d({ 'app.conf': f('port=8080\n'), 'db.conf': f('host=localhost\n') }),
              src: d({ 'main.sh': f('echo ok\n') })
            })
          }),
          cwd: '/home/hocvien'
        };
      },
      tasks: [
        { t: 'ds-conf.txt chứa đường dẫn của cả app.conf và db.conf', c: function (sh) {
          var x = sh.readFile('/home/hocvien/ds-conf.txt');
          return x != null && /app\.conf/.test(x) && /db\.conf/.test(x) && !/main\.sh/.test(x);
        } },
        { t: 'backup.tar.gz là gói tar hợp lệ chứa thư mục du-an', c: function (sh) {
          var raw = sh.readFile('/home/hocvien/backup.tar.gz'); if (!raw) return false;
          try { var j = JSON.parse(raw); return j._tar === 1 && j.entries.some(function (e) { return /app\.conf/.test(e.path); }); } catch (e) { return false; }
        } }
      ],
      hints: ['Tìm file .conf: find du-an -name "*.conf" > ds-conf.txt', 'Đóng gói nén: tar -czf backup.tar.gz du-an (có thể kiểm tra lại bằng tar -tzf backup.tar.gz).', 'Đáp án: find du-an -name "*.conf" > ds-conf.txt && tar -czf backup.tar.gz du-an']
    },
    {
      id: 'cuu-dich-vu', title: '7. Chẩn đoán & cứu dịch vụ web', level: 'Thực tế', lesson: 'van-hanh',
      goal: 'Máy chủ báo web nginx không truy cập được. Hãy: (1) kiểm tra trạng thái hoặc đọc log của dịch vụ nginx (systemctl status nginx hoặc journalctl -u nginx); (2) khởi động lại dịch vụ nginx bằng quyền quản trị (sudo systemctl start nginx); (3) ghi kết quả của lệnh systemctl is-active nginx vào file trang-thai.txt.',
      setup: function () {
        var sv = S.defaultServices();
        sv.nginx.active = false;
        sv.nginx.logs.push('Nov 02 11:55:00 linux-lab systemd[1]: nginx.service: Service stopped unexpectedly.');
        return { tree: emptyHome({}), cwd: '/home/hocvien', services: sv };
      },
      tasks: [
        { t: 'Đã kiểm tra triệu chứng/log (systemctl status nginx hoặc journalctl -u nginx)', c: function (sh, h) {
          return h.some(function (x) { return /(systemctl\s+status|journalctl.*-u)\s+nginx/.test(x); });
        } },
        { t: 'Dịch vụ nginx đã được bật lại (active)', c: function (sh) { return sh.services.nginx && sh.services.nginx.active === true; } },
        { t: 'File trang-thai.txt có nội dung "active"', c: function (sh) {
          var x = sh.readFile('/home/hocvien/trang-thai.txt'); return x != null && x.trim() === 'active';
        } }
      ],
      hints: ['Bước 1: gõ systemctl status nginx để xem triệu chứng.', 'Bước 2: bật dịch vụ cần quyền quản trị → sudo systemctl start nginx.', 'Bước 3: systemctl is-active nginx > trang-thai.txt']
    },
    {
      id: 'c-pthread', title: '8. Biên dịch C & Đa tuyến (gcc / -pthread)', level: 'Thực tế', lesson: 'lap-trinh-c',
      goal: 'Đi vào thư mục ~/code (có sẵn hello.c và thread_demo.c): (1) biên dịch hello.c thành tệp chạy hello; (2) biên dịch thread_demo.c với cờ -pthread thành tệp thread_demo; (3) chạy ./thread_demo và lưu kết quả đầu ra vào ~/code/kq.txt.',
      setup: function () { return { tree: S.defaultTree(), cwd: '/home/hocvien' }; },
      tasks: [
        { t: 'Đã biên dịch tệp thực thi ~/code/hello', c: function (sh) { return sh.exists('/home/hocvien/code/hello'); } },
        { t: 'Đã biên dịch ~/code/thread_demo với cờ -pthread (hoặc make)', c: function (sh, h) {
          return sh.exists('/home/hocvien/code/thread_demo') && h.some(function (x) { return /-pthread|\bmake\b/.test(x); });
        } },
        { t: 'File ~/code/kq.txt chứa kết quả "200000" khi chạy ./thread_demo', c: function (sh) {
          var r = sh.readFile('/home/hocvien/code/kq.txt');
          return r != null && /200000/.test(r);
        } }
      ],
      hints: [
        'Vào thư mục: cd ~/code rồi biên dịch hello.c: gcc -Wall hello.c -o hello',
        'Biên dịch chương trình đa tuyến bắt buộc thêm -pthread: gcc -Wall -pthread thread_demo.c -o thread_demo',
        'Chạy và lưu đầu ra: ./thread_demo > kq.txt'
      ]
    },
    {
      id: 'shell-ham', title: '9. Viết & chạy Bash Script (hàm + if + for)', level: 'Thực tế', lesson: 'shell-script',
      goal: 'Tạo file ktra.sh có shebang #!/bin/bash: kiểm tra đối số $1 — nếu là thư mục ([[ -d "$1" ]]) thì in "CO THU MUC", ngược lại in "KHONG CO". Sau đó cấp quyền +x cho ktra.sh, chạy ./ktra.sh Documents và lưu kết quả vào kq-ktra.txt.',
      setup: function () { return { tree: S.defaultTree(), cwd: '/home/hocvien' }; },
      tasks: [
        { t: 'Tệp ktra.sh tồn tại, có shebang #!/bin/bash và đã cấp quyền thực thi (+x)', c: function (sh) {
          var n = sh.node('/home/hocvien/ktra.sh');
          return !!n && n.type === 'file' && /^#!\/bin\/bash/.test(n.content) && ((n.mode >> 6) & 1) === 1;
        } },
        { t: 'Đã chạy thử ./ktra.sh và lưu kết quả "CO THU MUC" vào kq-ktra.txt', c: function (sh) {
          var out = sh.readFile('/home/hocvien/kq-ktra.txt');
          return out != null && /CO THU MUC/.test(out);
        } }
      ],
      hints: [
        'Tạo nhanh file bằng lệnh: echo \'#!/bin/bash\' > ktra.sh && echo \'if [[ -d "$1" ]]; then echo "CO THU MUC"; else echo "KHONG CO"; fi\' >> ktra.sh',
        'Cấp quyền thực thi: chmod +x ktra.sh (có thể kiểm tra cú pháp trước bằng bash -n ktra.sh).',
        'Đáp án đầy đủ: ./ktra.sh Documents > kq-ktra.txt'
      ]
    }
  ];
})();

window.RESOURCES = [
  { g: 'Giáo trình chuẩn & tài liệu tham khảo', items: [
    { t: 'Giáo trình "Hệ điều hành Linux (CentOS)" – Thầy Duy', u: 'https://thayduy.github.io/he-dieu-hanh-linux/', d: 'Giáo trình chi tiết 7 chương bám sát chuẩn đại học (bao gồm Chương 5 Lập trình Shell, Chương 6 C & Pthread, Chương 7 Vận hành).' },
    { t: 'Kho mã nguồn GitHub giáo trình Thầy Duy', u: 'https://github.com/thayduy/he-dieu-hanh-linux', d: 'Toàn bộ mã nguồn Markdown và 25 bài tập thực hành cho mỗi chương.' },
    { t: 'Rocky Linux Documentation', u: 'https://docs.rockylinux.org/', d: 'Tài liệu chính thức chuẩn doanh nghiệp cho họ Red Hat / CentOS.' }
  ] },
  { g: 'Công cụ kiểm tra lệnh & script miễn phí', items: [
    { t: 'ShellCheck (Soi lỗi Bash Script online)', u: 'https://www.shellcheck.net/', d: 'Dán Bash script của bạn vào để máy tự phát hiện lỗi quên nháy kép, sai cú pháp và gợi ý sửa chuẩn chuyên nghiệp.' },
    { t: 'explainshell', u: 'https://explainshell.com/', d: 'Dán một câu lệnh Linux bất kỳ để xem giải thích chi tiết từng cờ và tùy chọn.' },
    { t: 'tldr pages', u: 'https://tldr.sh/', d: 'Ví dụ ngắn gọn, thực dụng cho từng lệnh – nhanh và dễ đọc hơn man.' }
  ] },
  { g: 'Môi trường Linux thật miễn phí để thực hành', items: [
    { t: 'Google Cloud Shell', u: 'https://shell.cloud.google.com/', d: 'Terminal Linux thật miễn phí của Google trên trình duyệt – phù hợp khi muốn thử dnf/apt/ssh mà chưa cài máy ảo.' },
    { t: 'WSL – Cài Linux chính chủ trên Windows', u: 'https://learn.microsoft.com/vi-vn/windows/wsl/install', d: 'Hướng dẫn chính thức của Microsoft để chạy Ubuntu/Linux trực tiếp trong Windows 10/11.' }
  ] },
  { g: 'Luyện tập & mở rộng kiến thức', items: [
    { t: 'Linux Journey', u: 'https://linuxjourney.com/', d: 'Học Linux từng bước bằng tiếng Anh, bài bản và dễ tiếp cận.' },
    { t: 'OverTheWire – Bandit', u: 'https://overthewire.org/wargames/bandit/', d: 'Trò chơi giải đố qua SSH thật – rèn luyện phản xạ dòng lệnh rất hiệu quả.' },
    { t: 'The Art of Command Line (GitHub)', u: 'https://github.com/jlevy/the-art-of-command-line', d: 'Tổng hợp kinh nghiệm dòng lệnh thiết thực cho người làm kỹ thuật.' }
  ] }
];
