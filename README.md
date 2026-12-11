# Linux Khởi Đầu – Giáo trình & Thực hành Linux từ con số 0

Trang web tĩnh (HTML/CSS/JS thuần, **không cần build, không cần server**). Bạn sở hữu toàn bộ mã nguồn.

Nguồn tham khảo cấu trúc nội dung: <https://thayduy.github.io/he-dieu-hanh-linux/> (repo: <https://github.com/thayduy/he-dieu-hanh-linux>) & Đề cương học phần Hệ điều hành Linux (IUH – 2101478). Nội dung bài học được biên soạn rõ ràng, sạch sẽ, không biểu tượng lòe loét.

## Chạy thử trên máy
Mở `index.html` bằng trình duyệt (double-click) là chạy được ngay.
Hoặc chạy server cục bộ (nếu có Python): `python -m http.server 8080` rồi mở <http://localhost:8080>.

## Tính năng
- **9 bài học cốt lõi** (Tổng quan & Cài đặt → Terminal → Cây thư mục → Tập tin & Liên kết → Người dùng & Phân quyền → Mạng, Firewalld & SSH → Lập trình Shell 5.1–5.5 → Lập trình C & Đa tuyến Pthread → Vận hành hệ thống), mỗi bài chia gọn 3 tab: **1. Lý thuyết & Ví dụ**, **2. Thực hành (Web & Máy thật)**, **3. Trắc nghiệm**
- **84 câu trắc nghiệm cuối bài**, tự chấm, giải thích chi tiết từng câu & cho phép làm lại
- **27 bài tập tự luyện phân 3 mức** (Cơ bản / Chuẩn kiểm tra / Vận dụng) kèm gợi ý hướng tư duy tách riêng khỏi đáp án, và **19 bài Lab máy thật** sao chép chạy trực tiếp trên CentOS Stream / Rocky Linux / Ubuntu / WSL2
- **Terminal Bash mô phỏng & Trình chạy Script nhiều dòng trên trình duyệt** an toàn:
  - Hỗ trợ đầy đủ lệnh tập tin, liên kết (`ln` hard link dùng chung inode & `ln -s` soft link, `ls -li`, `file`, `readlink`, `dirname`, `basename`, `mktemp`), tìm kiếm/nén (`find`, `tar -czf/-tzf/-xzf/-C`), lọc văn bản (`grep`, `sort`, `uniq`, `diff`, `cut`, `tr`, `awk`, `tee`), quyền & vận hành (`chmod`, `chown`, `umask`, `sudo`, `df -Th/-i`, `du`, `free`, `ps`, `pgrep`, `systemctl`, `journalctl`), mạng (`ip`, `ss`, `nmcli`, `firewall-cmd`, `hostnamectl`, `ping`) và lập trình C (`gcc -pthread`, `make`, `gdb`)
  - Thông dịch Bash Script thật: `if/elif/else/fi`, `case/esac` (giữ nguyên mẫu có nháy như `'*'`), `for in`, `for ((;;))`, `while`/`until` (`done < file`, `done <<< str`, `cmd | while read`), `{ ...; }` command groups, `break`/`continue`/`shift`, hàm `fn() { ... }` với `local` & `return`, mảng `arr=(...)` & `"${arr[@]}"`, mở rộng tham số (`${#v}`, `${v:-def}`, `${p##*/}`, `${p%/*}`), số học `$((...))` & `((...))`, `[[ ... ]]`, `set -euo pipefail`, `trap EXIT`, `read` hỗ trợ `IFS`, heredoc (`<< 'EOF'`, `<< EOF`), here-string (`<<<`), brace expansion (`{a,b}`, `{1..5}`), `bash -n`/`-x`, `source`/`.`, và bộ **Soi lỗi lệnh thông minh**
- **9 thử thách thực hành tự chấm theo trạng thái thực tế** (bao gồm C/Pthread và Bash Script)
- **Phòng đọc hiểu Script (10 bài)**, **Cẩm nang xử lý sự cố (7 tình huống)** & **Checklist tốt nghiệp (10 mục tiêu)**
- **Tìm kiếm toàn trang (phím `/`)** hỗ trợ gõ tiếng Việt không dấu, và **Sao lưu / Khôi phục tiến độ** bằng JSON
- **31 video ngắn hướng dẫn YouTube đã kiểm chứng** (xem trực tiếp ngay trong trang hoặc mở YouTube)
- **Tra cứu 97 lệnh nhanh** (phân biệt rõ lệnh gõ thử được trên web vs máy thật), trang Cách học kèm mẫu Báo cáo thực hành (Lab Report)
- **Gia sư AI tùy chọn** (Gemini API, lưu khóa cục bộ trong trình duyệt, tự động dò và chuyển sang mô hình dự phòng)

## Cấu trúc
```
index.html          khung trang
css/style.css       giao diện sáng/tối & bố cục 3 cột cân đối
js/lessons.js       nội dung 9 bài học, sơ đồ SVG, 27 bài tập web & 19 lab máy thật
js/reading.js       phòng đọc hiểu script, cẩm nang sự cố & checklist tốt nghiệp
js/videos.js        danh sách 31 video YouTube đã kiểm chứng
js/data.js          bảng tra 97 lệnh, 9 thử thách tự chấm & tài nguyên tham khảo
js/shell.js         bộ máy terminal mô phỏng & trình thông dịch Bash Script
js/ai.js            trợ lý AI tùy chọn (tự động dự phòng model)
js/app.js           điều hướng, tìm kiếm, trình chạy script & terminal đồng bộ
tests/              kiểm thử đơn vị (run.html, shell.test.js) và E2E (e2e.html)
```

## Đăng web
**GitHub Pages (khuyên dùng):** tạo repo → tải toàn bộ thư mục này → Settings → Pages → Branch `main` / root → Save.

**Firebase Hosting (Google):**
```bash
npm i -g firebase-tools
firebase login
firebase init hosting     # public directory: .   | single-page app: No
firebase deploy
```
(đã có sẵn `firebase.json`).

## Bật AI (tùy chọn)
1. Tạo khóa API tại <https://aistudio.google.com/apikey>.
2. Trên web: bấm nút **Hỏi gia sư AI** → **Khóa API** → dán khóa (hoặc bấm **Tự dò model**).
3. Khi đăng công khai: **không nhúng khóa API vào mã nguồn**; giới hạn khóa theo domain (HTTP referrer) trong Google Cloud Console.
