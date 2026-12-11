/* Danh sách video ngắn & bài giảng hướng dẫn học Linux (đã kiểm tra tồn tại & cho phép nhúng qua YouTube oEmbed).
 * Mọi bài học từ Bài 1 đến Bài 9 đều có video ngắn liên kết trực tiếp để xem nhanh hoặc mở trên YouTube. */
window.VIDEOS = [
  // ---- Ngắn gọn (2–10 phút) — xem nhanh nắm ý cốt lõi ----
  { id: 'rrB13utjYV4', g: 'Video ngắn – Nắm ý trong vài phút', t: 'Linux in 100 Seconds', a: 'Fireship', m: 2, y: 2021, v: '2,8 Tr', lessons: ['gioi-thieu'], why: 'Tóm gọn Linux Kernel, GNU và hệ sinh thái chỉ trong 2 phút.' },
  { id: 'I4EWvMFj37g', g: 'Video ngắn – Nắm ý trong vài phút', t: 'Bash in 100 Seconds', a: 'Fireship', m: 2, y: 2022, v: '1,9 Tr', lessons: ['terminal', 'shell-script'], why: 'Tổng quan cực nhanh về Shell, biến, điều kiện và Bash script trong 2 phút.' },
  { id: 'v45p_kJV9i4', g: 'Video ngắn – Nắm ý trong vài phút', t: 'Learn SSH In 6 Minutes - Beginners Guide to SSH Tutorial', a: 'Code With Bubb', m: 6, y: 2020, v: '210 N', lessons: ['mang-ssh'], why: 'Hiểu SSH, cặp khóa Public/Private và chép file chỉ trong 6 phút.' },
  { id: 'uA8X5zNOGw8', g: 'Video ngắn – Nắm ý trong vài phút', t: 'How to create and join threads in C (pthreads)', a: 'Jacob Sorber', m: 8, y: 2019, v: '460 N', lessons: ['lap-trinh-c'], why: 'Trực quan từng dòng pthread_create và pthread_join trên Linux.' },
  { id: '9axu8CUvOKY', g: 'Video ngắn – Nắm ý trong vài phút', t: 'Safety and Speed Issues with Threads (pthreads, mutex, locks)', a: 'Jacob Sorber', m: 10, y: 2019, v: '350 N', lessons: ['lap-trinh-c'], why: 'Minh họa tận mắt Race Condition và cách khóa Mutex bảo vệ biến dùng chung.' },
  { id: 'gd7BXuUQ91w', g: 'Video ngắn – Nắm ý trong vài phút', t: '60 Linux Commands you NEED to know (in 10 minutes)', a: 'NetworkChuck', m: 11, y: 2022, v: '2,6 Tr', lessons: ['tap-tin', 'van-hanh'], why: 'Ôn nhanh 60 lệnh Linux hay dùng nhất chỉ trong 10 phút.' },

  // ---- Tiếng Việt — Linux từ cơ bản đến quản trị ----
  { id: 'w8s6gL2LiMg', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 06: Cấu trúc cây thư mục', a: 'TITV', m: 10, y: 2024, v: '30 N', lessons: ['gioi-thieu', 'thu-muc'], why: 'Hiểu cây thư mục chuẩn FHS: /, /etc, /home, /var, /tmp (Bài 1 & 3).' },
  { id: 'ddTQpPxKQSU', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 07: Cách sử dụng Terminal và cú pháp câu lệnh', a: 'TITV', m: 15, y: 2024, v: '31 N', lessons: ['terminal'], why: 'Khớp Bài 2: dấu nhắc prompt, cấu trúc lệnh – tùy chọn – đối số.' },
  { id: 'FCYkyJVmxDg', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'Tự học Linux #1: Các lệnh cơ bản và thủ thuật khi gõ lệnh', a: 'Sharky Lập Trình', m: 19, y: 2022, v: '81 N', lessons: ['terminal', 'thu-muc', 'tap-tin'], why: 'Lệnh cơ bản kèm mẹo dùng phím Tab và mũi tên lịch sử.' },
  { id: 'vQzBCmzuSzs', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 10: Các lệnh quản lý file và thư mục', a: 'TITV', m: 49, y: 2024, v: '33 N', lessons: ['tap-tin'], why: 'Đầy đủ ví dụ thực hành cp, mv, rm, mkdir, find (Bài 4).' },
  { id: 't-ZHMrUGMpY', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 08: Lệnh sudo và mật khẩu root', a: 'TITV', m: 10, y: 2024, v: '26 N', lessons: ['phan-quyen'], why: 'Hiểu đúng bản chất root và cách dùng sudo an toàn (Bài 5).' },
  { id: 'Nv8tEj1DejQ', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 27: Các câu lệnh quản trị người dùng', a: 'TITV', m: 19, y: 2024, v: '5 N', lessons: ['phan-quyen'], why: 'Thực hành useradd, usermod, passwd, userdel (Bài 5).' },
  { id: 'Gw8OMZr2yos', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'LPI – Tự học Linux Bài 33: Cấu hình mạng trong Linux', a: 'TITV', m: 16, y: 2024, v: '8 N', lessons: ['mang-ssh'], why: 'Hướng dẫn kiểm tra card mạng, địa chỉ IP và cấu hình mạng (Bài 6).' },
  { id: 'K6VvakN6Hv8', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'Thực Chiến Cấu Hình SSH Server Trên Linux (Demo Từ A-Z)', a: 'CuliOps', m: 18, y: 2024, v: '12 N', lessons: ['mang-ssh'], why: 'Demo thực tế cài đặt SSH server, kết nối và cấu hình SSH Key (Bài 6).' },
  { id: 'WuvA-Lp_U7g', g: 'Tiếng Việt – Linux cơ bản & quản trị', t: 'Toàn bộ kiến thức hệ điều hành Linux áp dụng trong công việc', a: 'Trần Quốc Huy – Wecommit', m: 30, y: 2023, v: '64 N', lessons: ['van-hanh'], why: 'Tổng quan vận hành Linux thực tế khi đi làm (Bài 9).' },

  // ---- Tiếng Việt — Lập trình Shell & Lập trình C trên Linux ----
  { id: '1cGeqHGENHM', g: 'Tiếng Việt – Lập trình Shell & C trên Linux', t: 'LPI – Tự học Linux Bài 44: Giới thiệu về lập trình Shell Bash', a: 'TITV', m: 15, y: 2024, v: '6 N', lessons: ['shell-script'], why: 'Bước đầu viết file script, shebang #!/bin/bash và chmod +x (Bài 7).' },
  { id: 'QR-qsacG1ow', g: 'Tiếng Việt – Lập trình Shell & C trên Linux', t: 'Bài 15: Cách viết Shell script trong Linux (Linux thật là đơn giản)', a: 'InfraLab42', m: 14, y: 2023, v: '15 N', lessons: ['shell-script'], why: 'Giải thích dễ hiểu cách viết, cấp quyền và chạy kịch bản Shell (Bài 7).' },
  { id: 'WwxhieGazx0', g: 'Tiếng Việt – Lập trình Shell & C trên Linux', t: 'LPI – Tự học Linux Bài 50: Cách sử dụng mảng trong lập trình Shell Bash', a: 'TITV', m: 14, y: 2024, v: '3 N', lessons: ['shell-script'], why: 'Khai báo, duyệt mảng và xử lý phần tử đúng cách trong Bash (Bài 7).' },
  { id: 'FRSj_2D4Bkk', g: 'Tiếng Việt – Lập trình Shell & C trên Linux', t: 'Hướng dẫn Bước đầu làm quen với lập trình C trên Linux', a: 'Dang Koo', m: 12, y: 2022, v: '18 N', lessons: ['lap-trinh-c'], why: 'Thực hành soạn thảo, biên dịch bằng gcc và chạy chương trình C trên Linux (Bài 8).' },
  { id: '67rT06t1Q8w', g: 'Tiếng Việt – Lập trình Shell & C trên Linux', t: 'Sử dụng dòng lệnh (Command Line) để làm việc hiệu quả hơn', a: 'Vũ Nguyễn Coder', m: 37, y: 2021, v: '209 N', lessons: ['terminal'], why: 'Góc nhìn thực tế vì sao dân kỹ thuật cần thành thạo dòng lệnh.' },

  // ---- English — Khóa chuyên sâu ----
  { id: 'hREnP0HslK8', g: 'English – Thực hành chuyên sâu', t: 'Linux Terminal Crash Course – For Absolute Beginners', a: 'NeuralNine', m: 52, y: 2025, v: '13 N', lessons: ['thu-muc', 'tap-tin', 'phan-quyen'], why: 'Thực hành nhanh: điều hướng, phân quyền và quản lý tiến trình.' },
  { id: 'tK9Oc6AEnR4', g: 'English – Thực hành chuyên sâu', t: 'Bash Scripting Tutorial for Beginners', a: 'freeCodeCamp.org', m: 48, y: 2023, v: '1,2 Tr', lessons: ['shell-script'], why: 'Biến, if/case, vòng lặp, mảng, hàm – khớp trọn vẹn Bài 7.' },
  { id: 'PNhq_4d-5ek', g: 'English – Thực hành chuyên sâu', t: 'Bash Scripting Tutorial for Beginners (DevOps)', a: 'TechWorld with Nana', m: 66, y: 2025, v: '345 N', lessons: ['shell-script'], why: 'Ứng dụng Bash script vào tự động hóa vận hành máy chủ.' },
  { id: '6WatcfENsOU', g: 'English – Thực hành chuyên sâu', t: 'Linux Crash Course for Beginners with Labs', a: 'freeCodeCamp.org', m: 141, y: 2024, v: '321 N', lessons: ['phan-quyen', 'van-hanh'], why: 'Khóa có lab thực hành kèm theo về file, quyền và quản trị.' },
  { id: 'sWbUDq4S6Y8', g: 'English – Thực hành chuyên sâu', t: 'Introduction to Linux – Full Course for Beginners', a: 'freeCodeCamp.org', m: 368, y: 2023, v: '3,5 Tr', lessons: ['gioi-thieu'], why: 'Khóa nền tảng đầy đủ nhất (6 tiếng) để xem dần theo từng chương.' },

  // ---- Git / GitHub & API AI ----
  { id: '1JuYQgpbrW0', g: 'Git & GitHub (để đăng web)', t: 'Từ gà tới pro Git và Github trong 20 phút', a: 'Phạm Huy Hoàng', m: 18, y: 2019, v: '894 N', lessons: ['publish'], why: 'Tiếng Việt, nắm khái niệm commit và push.' },
  { id: 'e5AwNU3Y2es', g: 'Git & GitHub (để đăng web)', t: 'How to Host a Website on GitHub Pages Free', a: 'IdeaSpot', m: 6, y: 2024, v: '524 N', lessons: ['publish'], why: 'Đúng thao tác đăng web tĩnh miễn phí bằng GitHub Pages.' },
  { id: '5XhxR9Vs6zc', g: 'Git & GitHub (để đăng web)', t: 'How to Use GitHub Pages (Beginner\'s Guide)', a: 'The Common Coder', m: 7, y: 2024, v: '148 N', lessons: ['publish'], why: 'Hướng dẫn GitHub Pages từng bước từ đầu.' },
  { id: '7ooASvse2mw', g: 'API & khóa API (AI)', t: 'Giải thích đơn giản nhất API là gì', a: 'Phổ Cập Lập Trình', m: 2, y: 2023, v: '8,7 N', lessons: ['publish'], why: 'Hiểu khái niệm API trong 2 phút.' },
  { id: 'OGAjIhmXsKQ', g: 'API & khóa API (AI)', t: 'Hướng dẫn chi tiết cách tạo API key của Google AI Studio', a: 'Ứng dụng AI vào giảng dạy', m: 9, y: 2026, v: '1,3 N', lessons: ['publish'], why: 'Thao tác lấy khóa API từng bước.' },
  { id: 'jEGxfZk1Bik', g: 'API & khóa API (AI)', t: 'Hướng dẫn cách lấy API Key từ AI Studio Google', a: 'Thầy Lam TV', m: 2, y: 2026, v: '1,9 N', lessons: ['publish'], why: 'Bản rút gọn 2 phút.' }
];
