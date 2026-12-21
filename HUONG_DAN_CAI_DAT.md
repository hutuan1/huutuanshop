# Hướng dẫn đưa Kho Acc FF & Trang Admin lên mạng (Miễn phí 100%)

Bộ file trong thư mục này đã cài sẵn cho **Nguyễn Hữu Tuấn Shop Acc** — Zalo **0382.092.634** — tự chỉnh sáng/tối theo hệ thống.

## Danh sách file trong dự án
- `index.html` — Trang web cho **khách xem** (giao diện Esports Glassmorphism + Bento Grid + Logo Mèo Thần Tài + Banner Slider).
- `admin.html` — **Trang quản trị Admin** dành riêng cho chủ shop (thêm/sửa/xóa acc, đổi trạng thái Đã bán 1 chạm, đổi Tên shop/SĐT/Link Box/Logo/Banner, tạo bài đăng FB an toàn).
- `logos.js` & `meo-than-tai-avatar.jpg` — Bộ logo chuyển động & ảnh Avatar Mèo Thần Tài Esports.
- `config.js` — File cấu hình chung (tên shop, Zalo, link Google Sheets, link Admin API).
- `mau-google-sheets.csv` — File bảng mẫu để nhập lên Google Sheets.
- `google-apps-script.gs` — Đoạn script miễn phí giúp `admin.html` lưu dữ liệu 2 chiều trực tiếp lên Google Sheets có mật khẩu bảo vệ.

---

## Bước 1: Tạo bảng Google Sheets kho acc
1. Vào [sheets.google.com](https://sheets.google.com) → tạo **Bảng tính trống**.
2. Chọn **Tệp → Nhập → Tải lên** → chọn file `mau-google-sheets.csv` → bấm **Nhập dữ liệu**.
3. Chọn **Tệp → Chia sẻ → Công bố lên web** → chọn trang tính hiện tại và định dạng **Giá trị được phân tách bằng dấu phẩy (.csv)** → bấm **Công bố** → copy đường link đuôi `output=csv`.
4. Dán link đó vào dòng `GOOGLE_SHEET_CSV_URL` trong file `config.js`. Bảng kho và cột `ghi_chu` là nội dung công khai; không nhập mật khẩu, dữ liệu khách hàng hay thông tin riêng tư. Thêm hai cột N/O `loai_acc` và `ho_tro` ngay sau `ghi_chu` nếu dùng file mẫu cũ. Không đổi các cột đang có.

---

## Bước 2: Bật lưu 1 chạm cho Trang Quản Trị `admin.html`
1. Ngay trong file Google Sheets ở Bước 1, chọn menu **Tiện ích mở rộng (Extensions) → Apps Script**.
2. Xóa hết code mặc định, mở file `google-apps-script.gs` copy toàn bộ nội dung dán vào.
3. Vào **Cài đặt dự án → Thuộc tính của tập lệnh**. Tạo `ADMIN_PASSWORD` với mật khẩu mới, riêng cho shop, rồi lưu. Không dán mật khẩu vào mã hoặc GitHub.
4. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Chọn biểu tượng bánh răng → **Ứng dụng web (Web app)**
   - Thực thi với tư cách: **Tôi (Me)**
   - Ai có quyền truy cập: **Bất kỳ ai (Anyone)**
5. Bấm **Triển khai** → cấp quyền → copy link Web App (đuôi `/exec`).
6. Dán link đó vào dòng `ADMIN_API_URL` trong file `config.js` và URL cố định `ADMIN_URL` trong `api/ai-scan.js` nếu đổi dự án Apps Script. Phiên quản trị hết hạn sau 30 phút và không lưu mật khẩu trong trình duyệt. Khi mở lại trang, đăng nhập lại. Khóa Gemini chỉ nhập tạm thời vào trang admin; không đặt khóa dùng chung trong Vercel, không đưa khóa vào mã. Chỉ gửi ảnh mẫu hoặc ảnh đã che thông tin riêng tư.

---

## Bước 3: Đưa lên mạng miễn phí bằng Cloudflare Pages
1. Đăng nhập [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Upload assets**.
2. Kéo thả cả thư mục dự án `nguyen-huu-tuan-shop-acc` vào → bấm **Deploy site**.
3. Sau 15 giây bạn sẽ có 2 đường link chạy thật:
   - **Link cho khách (gắn Bio FB):** `https://ten-shop.pages.dev`
   - **Link cho chủ shop (Admin):** `https://ten-shop.pages.dev/admin.html`
