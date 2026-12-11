/* Kỹ năng thực chiến: phòng đọc hiểu code, cẩm nang xử lý sự cố, checklist tốt nghiệp.
 * Mục tiêu: đọc hiểu được script/lệnh thực tế, dự đoán đúng hành vi và tự khoanh vùng xử lý sự cố. */

window.READING = [
  {
    id: 'chao', title: 'Script 1 – Chào theo tên', level: 'Dễ', lesson: 'shell-script',
    what: 'Script nhận một tên qua tham số và chào lại. Thiếu tham số thì hướng dẫn cách dùng và thoát mã lỗi 1.',
    code: '#!/bin/bash\nten="$1"\nif [ -z "$ten" ]; then\n  echo "Cách dùng: ./chao.sh TEN"\n  exit 1\nfi\necho "Xin chào, $ten!"',
    steps: [
      ['#!/bin/bash', 'Dòng shebang: báo hệ điều hành dùng /bin/bash để chạy tệp này.'],
      ['ten="$1"', 'Lấy tham số thứ nhất truyền sau tên script, gán vào biến ten (không có dấu cách quanh dấu =).'],
      ['if [ -z "$ten" ]; then', '-z nghĩa là chuỗi rỗng. Nếu biến ten rỗng (quên truyền tên) thì vào nhánh dưới.'],
      ['echo "Cách dùng…"; exit 1', 'In hướng dẫn sử dụng rồi thoát với mã 1 (mã khác 0 báo hiệu có lỗi).'],
      ['fi', 'Kết thúc khối điều kiện if.'],
      ['echo "Xin chào, $ten!"', 'Đến dòng này chắc chắn đã có tên nên in lời chào.']
    ],
    q: { q: 'Chạy ./chao.sh (không truyền tên) thì kết quả là gì?', o: ['In "Xin chào, !"', 'In "Cách dùng: ./chao.sh TEN" rồi dừng với mã thoát 1', 'Báo lỗi cú pháp', 'Không in gì'], a: 1, why: 'Biến ten rỗng nên điều kiện -z đúng, script in hướng dẫn và thoát ngay tại exit 1.' }
  },
  {
    id: 'dem-file', title: 'Script 2 – Đếm file .txt an toàn', level: 'Dễ', lesson: 'shell-script',
    what: 'Duyệt qua các file .txt trong thư mục hiện tại và đếm chính xác kể cả khi thư mục trống.',
    code: '#!/bin/bash\ndem=0\nfor f in *.txt; do\n  [ -f "$f" ] || continue\n  dem=$((dem + 1))\ndone\necho "Có $dem file .txt"',
    steps: [
      ['dem=0', 'Khởi tạo biến đếm bằng 0.'],
      ['for f in *.txt; do', 'Shell bung *.txt thành danh sách file .txt. Lưu ý: nếu không có file .txt nào, bash mặc định giữ nguyên chuỗi "*.txt" làm 1 phần tử.'],
      ['[ -f "$f" ] || continue', 'Kiểm tra "$f" có phải file thật (-f) không. Nếu sai (||) thì bỏ qua lượt lặp này (continue).'],
      ['dem=$((dem + 1))', 'Biểu thức số học $(( ... )) tăng biến đếm thêm 1 với mỗi file thật.'],
      ['done', 'Kết thúc vòng lặp for.'],
      ['echo "Có $dem file .txt"', 'In kết quả chính xác cho cả trường hợp 0 file.']
    ],
    q: { q: 'Nếu bỏ dòng "[ -f \"$f\" ] || continue" mà chạy trong thư mục KHÔNG có file .txt nào thì chuyện gì xảy ra?', o: ['In "Có 0 file .txt"', 'Đếm nhầm thành "Có 1 file .txt" vì chuỗi "*.txt" giữ nguyên', 'Máy bị treo', 'Xóa hết file'], a: 1, why: 'Khi không khớp file nào, *.txt giữ nguyên thành chuỗi "*.txt", vòng lặp vẫn chạy 1 lần nếu không kiểm tra [ -f "$f" ].' }
  },
  {
    id: 'sao-luu', title: 'Script 3 – Sao lưu có ghi log', level: 'Trung bình', lesson: 'shell-script',
    what: 'Sao chép thư mục linux-lab sang thư mục backup (tên kèm ngày) và ghi nối một dòng vào file log.',
    code: '#!/bin/bash\nnguon="$HOME/linux-lab"\ndich="$HOME/backup"\nmkdir -p "$dich"\ncp -r "$nguon" "$dich/lab-$(date +%Y%m%d)"\necho "$(date) da sao luu" >> "$dich/backup.log"',
    steps: [
      ['nguon="$HOME/linux-lab"', '$HOME là đường dẫn thư mục cá nhân. Biến nguon lưu thư mục cần sao lưu.'],
      ['dich="$HOME/backup"', 'Biến dich lưu vị trí chứa bản sao lưu.'],
      ['mkdir -p "$dich"', 'Tạo thư mục đích nếu chưa có (-p không báo lỗi nếu đã tồn tại).'],
      ['cp -r "$nguon" "$dich/lab-$(date +%Y%m%d)"', 'Sao chép đệ quy (-r). $(date +%Y%m%d) chèn ngày hiện tại vào tên thư mục bản sao.'],
      ['echo "$(date) da sao luu" >> "$dich/backup.log"', 'Toán tử >> ghi nối thêm vào cuối backup.log, giữ nguyên các dòng log cũ.']
    ],
    q: { q: 'Nếu thay ">>" bằng ">" ở dòng cuối thì điều gì thay đổi?', o: ['Không khác gì', 'Mỗi lần chạy sẽ xóa sạch log cũ, chỉ giữ lại 1 dòng mới nhất', 'Script báo lỗi', 'Log được lưu vào thư mục khác'], a: 1, why: '">" ghi đè toàn bộ tệp; nhật ký hoạt động luôn phải dùng ">>" để ghi nối.' }
  },
  {
    id: 'dich-vu', title: 'Script 4 – Kiểm tra dịch vụ', level: 'Trung bình', lesson: 'van-hanh',
    what: 'Kiểm tra dịch vụ sshd có đang hoạt động không và gợi ý lệnh khởi động lại nếu đã dừng.',
    code: '#!/bin/bash\ndichvu="sshd"\nif systemctl is-active --quiet "$dichvu"; then\n  echo "$dichvu đang chạy"\nelse\n  echo "$dichvu đã dừng - thử: sudo systemctl start $dichvu"\nfi',
    steps: [
      ['dichvu="sshd"', 'Tên dịch vụ cần kiểm tra (có thể thay bằng nginx, firewalld...).'],
      ['if systemctl is-active --quiet "$dichvu"; then', 'Cờ --quiet không in chữ ra màn hình mà chỉ trả về mã thoát (0 = đang chạy). Lệnh if kiểm tra trực tiếp mã thoát đó.'],
      ['echo "… đang chạy"', 'Nhánh khi lệnh trả về mã 0 (thành công).'],
      ['else … echo "… đã dừng - thử: …"', 'Nhánh khi mã thoát khác 0: thông báo và gợi ý lệnh bật lại dịch vụ.']
    ],
    q: { q: 'Vì sao lệnh systemctl is-active --quiet không in gì mà if vẫn biết kết quả?', o: ['Vì if tự đọc file log', 'Vì if dựa vào mã thoát (0 = đúng/thành công, khác 0 = sai) của câu lệnh', 'Vì --quiet làm lệnh luôn đúng', 'Vì systemctl ghi vào file'], a: 1, why: 'Trong Bash, cấu trúc if kiểm tra mã thoát (exit code) của lệnh: 0 là đúng, khác 0 là sai.' }
  },
  {
    id: 'one-liner', title: 'Script 5 – Đếm tiến trình (Pipe vs pgrep)', level: 'Trung bình', lesson: 'tap-tin',
    what: 'So sánh cách ghép ống dẫn cổ điển (ps | grep | wc) với lệnh chuyên dụng pgrep -c.',
    code: '# Cách 1 (luyện ghép ống dẫn pipe):\nps aux | grep nginx | grep -v grep | wc -l\n\n# Cách 2 (ngắn gọn, chuẩn thực tế):\npgrep -c nginx',
    steps: [
      ['ps aux', 'Liệt kê tất cả tiến trình đang chạy trên hệ thống.'],
      ['| grep nginx', 'Chỉ giữ các dòng có chứa chuỗi nginx.'],
      ['| grep -v grep', '-v (invert) loại bỏ dòng chứa chữ "grep" vì chính lệnh grep nginx cũng xuất hiện trong bảng tiến trình.'],
      ['| wc -l', 'Đếm tổng số dòng còn lại.'],
      ['pgrep -c nginx', 'Tìm thẳng theo tên tiến trình và đếm (-c), không bị dính bẫy đếm nhầm chính lệnh grep.']
    ],
    q: { q: 'Vì sao ở Cách 1 cần thêm "| grep -v grep"?', o: ['Để chạy nhanh hơn', 'Để loại bỏ chính tiến trình "grep nginx" khỏi kết quả đếm', 'Để sắp xếp thứ tự', 'Để tắt tiến trình nginx'], a: 1, why: 'Bản thân lệnh "grep nginx" cũng mang chữ nginx trong tên lệnh nên cần grep -v grep để loại ra (hoặc dùng pgrep -c nginx).' }
  },
  {
    id: 'cron', title: 'Script 6 – Dòng lập lịch cron sao lưu', level: 'Trung bình', lesson: 'van-hanh',
    what: 'Đọc hiểu một dòng crontab: chạy script định kỳ mỗi 10 phút và ghi gom cả stdout lẫn stderr vào file log.',
    code: '*/10 * * * * /home/an/backup.sh >> /home/an/backup.log 2>&1',
    steps: [
      ['*/10', 'Trường Phút: chạy lặp lại mỗi 10 phút một lần.'],
      ['* * * *', 'Giờ, ngày, tháng, thứ: dấu * nghĩa là mọi giá trị.'],
      ['/home/an/backup.sh', 'Luôn dùng đường dẫn tuyệt đối vì môi trường cron tối giản, không đọc ~/.bashrc.'],
      ['>> /home/an/backup.log', 'Ghi nối luồng kết quả chuẩn (stdout – kênh 1) vào cuối file log.'],
      ['2>&1', 'Chuyển luồng lỗi (stderr – kênh 2) đi theo cùng chỗ với stdout để log không bị sót lỗi.']
    ],
    q: { q: 'Dòng cấu hình trên chạy script vào lúc nào?', o: ['10 giờ sáng hằng ngày', 'Cứ mỗi 10 phút một lần', 'Mỗi 10 giờ một lần', 'Ngày 10 mỗi tháng'], a: 1, why: 'Trường đầu tiên là Phút; ký hiệu */10 nghĩa là mỗi 10 phút.' }
  },
  {
    id: 'ai-chain', title: 'Script 7 – Cú pháp tự động hóa (set -e, &&, ||)', level: 'Thực tế', lesson: 'shell-script',
    what: 'Đọc hiểu set -e, && và || — mẫu cú pháp cực phổ biến trong script thực tế để kiểm soát an toàn khi thực thi.',
    code: '#!/bin/bash\nset -e\nmkdir -p ~/du-an/logs && cd ~/du-an\ncp ~/ghichu.txt ./ban-sao.txt && chmod 600 ./ban-sao.txt\n[ -f ./ban-sao.txt ] && echo "Thành công!" || echo "Thất bại!"',
    steps: [
      ['set -e', 'Chế độ dừng sớm: nếu bất kỳ câu lệnh nào phía dưới trả về lỗi, dừng script ngay để tránh gây hỏng dây chuyền.'],
      ['mkdir -p ~/du-an/logs && cd ~/du-an', 'Toán tử && chỉ chạy lệnh sau khi lệnh trước thành công (mã thoát = 0).'],
      ['cp ~/ghichu.txt ./ban-sao.txt && chmod 600 ./ban-sao.txt', 'Sao chép xong thì siết ngay quyền 600 (chỉ chủ sở hữu đọc/ghi).'],
      ['[ -f ./ban-sao.txt ] && echo "Thành công!" || echo "Thất bại!"', 'Kiểm tra tệp tồn tại: đúng thì in nhánh &&, sai thì in nhánh ||.']
    ],
    q: { q: 'Trong chuỗi "lệnh_A && lệnh_B", khi nào lệnh_B được thực thi?', o: ['Luôn luôn chạy', 'Chỉ chạy khi lệnh_A thành công (mã thoát bằng 0)', 'Chỉ chạy khi lệnh_A bị lỗi', 'Chạy song song cùng lúc'], a: 1, why: 'Toán tử && yêu cầu vế trái thành công (exit code 0) mới chạy tiếp vế phải.' }
  },
  {
    id: 'find-tar', title: 'Script 8 – Tìm kiếm & đóng gói nén (find + tar)', level: 'Thực tế', lesson: 'van-hanh',
    what: 'Tìm toàn bộ tệp cấu hình .conf trong dự án và đóng gói nén thành một tệp .tar.gz duy nhất.',
    code: '#!/bin/bash\nmkdir -p ~/backup\nfind ~/du-an -name "*.conf" > ~/backup/ds-conf.txt\ntar -czf ~/backup/du-an.tar.gz ~/du-an\nls -lh ~/backup/du-an.tar.gz',
    steps: [
      ['mkdir -p ~/backup', 'Đảm bảo thư mục chứa bản sao lưu đã tồn tại.'],
      ['find ~/du-an -name "*.conf" > ~/backup/ds-conf.txt', 'Tìm đệ quy mọi file .conf trong ~/du-an và ghi danh sách ra tệp.'],
      ['tar -czf ~/backup/du-an.tar.gz ~/du-an', 'Đóng gói và nén: -c (create), -z (gzip), -f (tên tệp đầu ra đứng ngay sau).'],
      ['ls -lh ~/backup/du-an.tar.gz', 'Kiểm tra lại kích thước dễ đọc (-h) của gói nén vừa tạo.']
    ],
    q: { q: 'Trong lệnh "tar -czf backup.tar.gz thu-muc/", ba cờ -c, -z, -f lần lượt có nghĩa là gì?', o: ['Copy – Zip – Folder', 'Create (tạo gói) – gzip (nén) – File (chỉ định tên file)', 'Check – Zero – Force', 'Cut – Zoom – Find'], a: 1, why: '-c tạo archive mới, -z nén bằng gzip (.tar.gz), -f chỉ định tên tệp archive.' }
  },
  {
    id: 'c-mutex', title: 'Script 9 – Chương trình C đa tuyến & Mutex (<pthread.h>)', level: 'Thực tế', lesson: 'lap-trinh-c',
    what: 'Đọc hiểu cách tạo 2 tuyến (Thread) tăng biến đếm dùng chung an toàn không bị Race Condition nhờ pthread_mutex_t.',
    code: 'pthread_mutex_t khoa = PTHREAD_MUTEX_INITIALIZER;\nvoid *tang(void *arg) {\n    pthread_mutex_lock(&khoa);\n    dem++;\n    pthread_mutex_unlock(&khoa);\n    return NULL;\n}\n// Trong main(): pthread_create(&t1, NULL, tang, NULL); pthread_join(t1, NULL);',
    steps: [
      ['pthread_mutex_t khoa = PTHREAD_MUTEX_INITIALIZER;', 'Khởi tạo khóa Mutex tĩnh để bảo vệ vùng găng (Critical Section).'],
      ['pthread_mutex_lock(&khoa); ... pthread_mutex_unlock(&khoa);', 'Tại một thời điểm chỉ 1 tuyến được giữ khóa đi qua dem++; loại bỏ hoàn toàn Race Condition.'],
      ['pthread_create(&t1, NULL, tang, NULL);', 'Tạo luồng mới chạy hàm tang (chữ ký hàm thread trong C luôn là void *fn(void *arg)).'],
      ['pthread_join(t1, NULL);', 'Bắt hàm main() đợi luồng t1 hoàn tất trước khi in tổng hoặc thoát tiến trình.']
    ],
    q: { q: 'Khi biên dịch đoạn mã dùng pthread_create trên Linux, cần thêm cờ nào và vì sao phải có pthread_join()?', o: ['Không cần cờ gì; pthread_join để hủy luồng trước khi chạy', 'Thêm -pthread khi link; pthread_join() giúp main() chờ luồng con chạy xong trước khi thoát', 'Thêm -E; pthread_join để khóa mutex', 'Thêm -S; pthread_join để tắt tiến trình'], a: 1, why: 'Thiếu -pthread trình liên kết báo undefined reference to pthread_create; thiếu pthread_join() hàm main có thể thoát sớm làm kết thúc ngang luồng con.' }
  },
  {
    id: 'bash-func-trap', title: 'Script 10 – Hàm local, set -euo pipefail & trap EXIT', level: 'Thực tế', lesson: 'shell-script',
    what: 'Mẫu viết Bash Script chuẩn Chương 5: khóa lỗi đường ống, hàm có biến cục bộ và tự dọn tệp tạm khi thoát.',
    code: '#!/bin/bash\nset -euo pipefail\ntmp=$(mktemp)\ntrap \'rm -f "$tmp"\' EXIT\n\ndem_dong() {\n  local file="$1"\n  [[ -f "$file" ]] || return 1\n  wc -l < "$file"\n}\n\nprintf "a\\nb\\nc\\n" > "$tmp"\necho "So dong: $(dem_dong "$tmp")"',
    steps: [
      ['set -euo pipefail', 'Bật 3 cơ chế an toàn: dừng khi lỗi (-e), báo lỗi biến chưa đặt (-u), bắt lỗi giữa đường ống (pipefail).'],
      ['tmp=$(mktemp) & trap \'rm -f "$tmp"\' EXIT', 'Tạo tệp tạm duy nhất rồi đăng ký trap EXIT (bọc nháy đơn) để tự xóa tệp tạm dù script xong hay lỗi giữa chừng.'],
      ['local file="$1"', 'Biến cục bộ chỉ tồn tại bên trong hàm dem_dong, không làm ghi đè biến trùng tên bên ngoài.'],
      ['[[ -f "$file" ]] || return 1', 'Nếu không phải file thật thì hàm trả về mã lỗi 1 (return chỉ trả số 0..255).'],
      ['echo "So dong: $(dem_dong "$tmp")"', 'Hàm trả dữ liệu qua stdout (wc -l), bên ngoài hứng bằng $(...).']
    ],
    q: { q: 'Vì sao trong lệnh trap \'rm -f "$tmp"\' EXIT, ta nên bọc lệnh dọn dẹp trong dấu nháy đơn bên ngoài thay vì nháy kép?', o: ['Để xóa nhanh hơn', 'Để biến $tmp chỉ được mở rộng tại thời điểm trap thực sự chạy (lúc script thoát) và giữ nguyên nháy kép bảo vệ khoảng trắng', 'Vì Bash cấm dùng nháy kép với trap', 'Để biến $tmp thành số nguyên'], a: 1, why: 'Nháy đơn bên ngoài lưu nguyên chuỗi lệnh và mở rộng "$tmp" khi EXIT kích hoạt, tránh vỡ đường dẫn có khoảng trắng hoặc mất giá trị mới nhất của $tmp.' }
  }
];

window.PLAYBOOK = [
  {
    id: 'khong-thay-file', icon: '01', title: 'Không tìm thấy file / "No such file or directory"',
    sign: 'Lệnh báo No such file or directory, hoặc bạn không nhớ file đang nằm ở đâu.',
    steps: [
      ['pwd', 'Kiểm tra mình đang đứng ở đâu – đứng sai thư mục là nguyên nhân phổ biến nhất.'],
      ['ls -la', 'Xem tên file thực tế, kiểm tra cả file ẩn và đúng chữ HOA/thường.'],
      ['find ~ -name "baocao*"', 'Tìm đệ quy trong thư mục home theo mẫu tên.'],
      ['find / -name "sshd_config" 2>/dev/null', 'Tìm toàn hệ thống và ẩn các dòng báo Permission denied bằng 2>/dev/null.']
    ],
    note: 'Linux phân biệt tuyệt đối chữ HOA và chữ thường (File.txt khác file.txt). Hãy tập thói quen bấm phím Tab để máy tự điền tên chính xác.'
  },
  {
    id: 'permission', icon: '02', title: 'Lỗi "Permission denied"',
    sign: 'Không đọc/ghi/chạy được tập tin, hoặc không cd được vào thư mục.',
    steps: [
      ['ls -l ten_file', 'Đọc 10 ký tự quyền hạn (rwx) và chủ sở hữu của tệp.'],
      ['id', 'Xem mình là user nào, thuộc nhóm nào để đối chiếu với quyền của tệp.'],
      ['ls -ld thu_muc_cha', 'Kiểm tra vỏ thư mục cha có quyền x (đi qua) không – thiếu x sẽ không cd vào được.'],
      ['chmod u+x script.sh', 'Nếu là file script mới tạo chưa chạy được bằng ./ thì cấp thêm bit thực thi x.'],
      ['sudo lenh', 'Chỉ dùng sudo khi thật sự là thao tác quản trị hệ thống (sửa /etc, cài gói, bật dịch vụ).']
    ],
    note: 'Tuyệt đối không chữa cháy bằng chmod 777. Hãy đọc đúng thiếu quyền gì rồi cấp mức tối thiểu (644, 755, 600 hoặc 700).'
  },
  {
    id: 'o-dia-day', icon: '03', title: 'Ổ đĩa đầy / "No space left on device"',
    sign: 'Hệ thống báo hết chỗ lưu trữ, dịch vụ không ghi được log hoặc bị dừng.',
    steps: [
      ['df -h', 'Kiểm tra phân vùng nào có cột Use% gần hoặc bằng 100%.'],
      ['du -sh /var/*', 'Tìm xem thư mục con nào trong /var đang phình to nhất.'],
      ['du -ah /var/log | sort -r | head -n 10', 'Soi các tập tin log lớn nhất trong /var/log.'],
      ['df -i', 'Nếu df -h vẫn còn trống mà vẫn báo đầy: kiểm tra xem có bị cạn Inode (quá nhiều file nhỏ) không.']
    ],
    note: 'Đọc kỹ mục đích tệp trước khi dọn. Với nhật ký hệ thống, nên nén sao lưu (tar -czf) hoặc cấu hình xoay vòng logrotate.'
  },
  {
    id: 'dich-vu-loi', icon: '04', title: 'Dịch vụ nền không chạy (nginx / sshd)',
    sign: 'Trang web không truy cập được, SSH báo từ chối kết nối, systemctl báo inactive hoặc failed.',
    steps: [
      ['systemctl status nginx', 'Bước 1 (Triệu chứng): xem trạng thái active/failed và vài dòng cảnh báo cuối.'],
      ['journalctl -u nginx -n 20', 'Bước 2 (Nguyên nhân): đọc 20 dòng nhật ký gần nhất của riêng dịch vụ.'],
      ['sudo systemctl restart nginx', 'Bước 3 (Khắc phục): sửa cấu hình nếu sai rồi khởi động lại bằng sudo.'],
      ['systemctl is-active nginx', 'Bước 4 (Kiểm chứng): xác nhận dịch vụ trả về active.']
    ],
    note: 'Luôn tuân thủ quy trình 4 bước: Triệu chứng (status) → Nguyên nhân (journalctl) → Sửa & khởi động lại → Kiểm chứng lại.'
  },
  {
    id: 'mang', icon: '05', title: 'Không vào được mạng / SSH không kết nối',
    sign: 'Không ping được ra ngoài, không truy cập tên miền, hoặc SSH bị timeout.',
    steps: [
      ['ip a', 'Tầng 1: card mạng đã bật (state UP) và có địa chỉ IP chưa?'],
      ['ip route', 'Tầng 2: kiểm tra địa chỉ Default Gateway (router ra ngoài).'],
      ['ping -c 3 8.8.8.8', 'Tầng 3: kiểm tra kết nối ra Internet bằng địa chỉ IP.'],
      ['ping -c 3 google.com', 'Tầng 4: đi được IP nhưng lỗi tên miền → kiểm tra DNS trong /etc/resolv.conf.'],
      ['systemctl status sshd', 'Tầng 5 (dịch vụ & tường lửa): kiểm tra sshd đang chạy và firewall-cmd đã mở port 22 chưa.']
    ],
    note: 'Khoanh vùng tuần tự theo tầng: IP → Gateway → Internet (IP) → DNS → Dịch vụ & Tường lửa. Không đoán mò.'
  },
  {
    id: 'treo', icon: '06', title: 'Máy chậm / tiến trình bị treo',
    sign: 'Hệ thống phản hồi chậm, CPU hoặc RAM tăng cao, một tiến trình không chịu dừng.',
    steps: [
      ['ps aux', 'Xem danh sách tiến trình kèm PID, %CPU và %MEM.'],
      ['pgrep -l nginx', 'Tìm nhanh số PID chính xác theo tên tiến trình.'],
      ['free -h', 'Kiểm tra cột available để biết RAM thực sự còn trống bao nhiêu.'],
      ['kill 1234', 'Gửi tín hiệu SIGTERM (15) yêu cầu tiến trình PID 1234 lưu dữ liệu và đóng lịch sự.'],
      ['kill -9 1234', 'Chỉ dùng tín hiệu SIGKILL (-9) khi kill thường không có tác dụng.']
    ],
    note: 'Kiểm tra thật kỹ số PID trước khi chạy kill để không tắt nhầm tiến trình hệ thống.'
  },
  {
    id: 'lenh-cu', icon: '07', title: 'Quên lệnh vừa gõ / gặp câu lệnh lạ',
    sign: 'Muốn xem lại các lệnh đã chạy hoặc hiểu rõ một lệnh mới trước khi thực thi.',
    steps: [
      ['history', 'Xem lại danh sách lịch sử câu lệnh đã gõ trong phiên.'],
      ['man ten_lenh', 'Mở sổ tay chính thức đọc mô tả và danh sách tùy chọn.'],
      ['type ten_lenh', 'Xem lệnh là builtin của shell, hàm hay đường dẫn chương trình ngoài.']
    ],
    note: 'Với lệnh dài lấy trên mạng, dán vào explainshell.com hoặc shellcheck.net để hiểu rõ từng thành phần. Không chạy lệnh chưa hiểu trên máy thật.'
  }
];

window.FINAL_CHECK = [
  ['Giải thích được Kernel, Distro (CentOS/Rocky vs Ubuntu), Open Source, chuỗi khởi động và cây thư mục /', 'gioi-thieu'],
  ['Đọc đúng dấu nhắc prompt, phân biệt lệnh – tùy chọn – đối số và tự tra cứu bằng man / type', 'terminal'],
  ['Thành thạo pwd, ls (-la, -lh, -ld, -i), cd (-, ~, ..) và đường dẫn tuyệt đối vs tương đối', 'thu-muc'],
  ['Quản lý file/thư mục an toàn, phân biệt Hard Link vs Soft Link, dùng pipe | và redirect (> >> 2> 2>&1)', 'tap-tin'],
  ['Đọc 10 ký tự ls -l, phân biệt rwx giữa File và Thư mục, dùng chmod (644/755/600/2770/1777), chown, useradd/usermod -aG', 'phan-quyen'],
  ['Khoanh vùng lỗi mạng 4 tầng (ip a → ip route → ping IP → ping tên miền), cấu hình nmcli/firewalld, SSH Key & chia sẻ NFS/Samba', 'mang-ssh'],
  ['Viết được Bash script hoàn chỉnh: shebang, biến & quoting "$var", mảng "${arr[@]}", if/case/for/while, hàm local, trap EXIT và gắn cron', 'shell-script'],
  ['Biên dịch C bằng gcc (-Wall -g -pthread), viết Makefile chuẩn Tab, tạo tuyến pthread và đồng bộ Mutex tránh Race Condition', 'lap-trinh-c'],
  ['Cài gói (dnf/apt), chẩn đoán dịch vụ (systemctl status + journalctl), đo đĩa/RAM (df -h, du -sh, free -h) và đóng gói tar', 'van-hanh'],
  ['Tự xử lý ít nhất 3 tình huống trong Cẩm nang sự cố mà không cần nhìn đáp án', 'problems']
];
