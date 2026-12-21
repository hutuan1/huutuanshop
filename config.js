// ============================================================
// CẤU HÌNH MẶC ĐỊNH CỦA SHOP
// Lưu ý: Bạn có thể chỉnh sửa trực tiếp toàn bộ thông tin này
// ngay trên trang quản trị admin.html (Tab Cài đặt & Banner)!
// ============================================================

window.SHOP_CONFIG = {
  // 1. Thông tin cơ bản & Logo chuyển động
  SHOP_NAME: "Nguyễn Hữu Tuấn Shop Acc",
  // Chọn 1 trong 5 mẫu logo chuyển động: "lucky-cat" | "fire-shield" | "cyber-reticle" | "gold-crown" | "neon-bolt"
  LOGO_STYLE: "lucky-cat",
  // Hoặc dán link ảnh Avatar riêng (Google Drive / link ảnh) — nếu có ảnh riêng sẽ bọc khung ánh sáng xoay quanh ảnh
  LOGO_IMAGE_URL: "",
  SHOP_SUBTITLE: "Kho Acc FF cập nhật liên tục • Xem full ảnh chi tiết • Giao dịch trực tiếp Zalo",
  ONLINE_TEXT: "Online • Chốt đơn Zalo 24/7",
  HERO_BADGE: "🔥 KHO ACC CẬP NHẬT LIÊN TỤC • FULL 60–80 ẢNH/ACC",
  HERO_HEADING_1: "KHO ACC FREE FIRE",
  HERO_HEADING_2: "SOI FULL ẢNH — CHỐT NHANH ZALO",

  // 2. Liên hệ & Link Box cộng đồng (để trống "" nút sẽ tự ẩn)
  ZALO_PHONE: "0382092634",
  ZALO_GROUP_URL: "",     // Giữ tương thích cũ (tự lấy từ Box Zalo đầu tiên)
  // Danh sách nhiều Box Acc Zalo (thêm/sửa/xóa thoải mái ngay trong admin.html)
  ZALO_BOXES: [
    { name: "Box Acc Zalo 1", url: "https://zalo.me/g/k9exaznfmcuxbdfjt9vv" },
    { name: "Box Acc Zalo 2", url: "https://zalo.me/g/ubghvr130" },
    { name: "Box Acc VIP", url: "" }
  ],
  TELEGRAM_URL: "",       // Link Kênh / Box Telegram
  FACEBOOK_URL: "",       // Link Facebook / Fanpage
  TIKTOK_URL: "https://www.tiktok.com/@zai.dep.hoi.mat", // Link kênh TikTok

  // 3. Thanh thông báo khuyến mãi đầu trang
  ANNOUNCEMENT_ENABLED: true,
  ANNOUNCEMENT_TEXT: "🎉 Lô acc FF mới về cực nhiều skin nâng cấp Lv7 — Nhắn trực tiếp Zalo 0382.092.634 để được hỗ trợ giữ acc nhanh nhất!",

  // 4. 3 điểm cam kết uy tín dưới Hero
  TRUST_ITEMS: [
    "Giao dịch trực tiếp 1–1",
    "Full 60–80 ảnh thật không che",
    "Hỗ trợ đổi pass bảo mật A–Z"
  ],

  // 4b. Danh sách các nơi shop đã cọc bảo hiểm / check uy tín (quản lý trực tiếp trong admin.html -> Tab Cọc Uy Tín)
  TRUST_DEPOSIT_TITLE: "THẺ UY TÍN CHECK TRƯỚC KHI GIAO DỊCH — TỔNG CỌC 15M",
  TRUST_DEPOSIT_SUBTITLE: "Bấm trực tiếp vào thẻ bảo hiểm bên dưới để kiểm tra ký quỹ chính chủ trước khi giao dịch.",
  TRUST_DEPOSITS: [
    {
      id: "gdtg_default",
      name: "Ng Hữu Tuấn",
      subtitle: "Admin ký quỹ từ 12/2025",
      badge: "GDTG.VN • THẺ UY TÍN",
      amount: "ĐANG KÝ QUỸ 5.000.000đ",
      phone: "0382092634",
      note: "Thẻ chỉ thật khi bấm kiểm tra ra đúng trang gdtg.vn/ng-huu-tuan.",
      url: "https://gdtg.vn/ng-huu-tuan",
      image: "",
      active: true
    }
  ],

  // 5. Danh sách Banner quảng cáo (thêm/sửa/xóa dễ dàng trong admin.html)
  // image: có thể dán link ảnh Google Drive hoặc để trống để dùng nền Esports tự động
  BANNERS: [
    {
      id: "bn1",
      active: true,
      title: "LÔ ACC FREE FIRE MỚI VỀ — FULL 80 ẢNH CHI TIẾT",
      subtitle: "Đủ phân khúc từ 100k học sinh tới dàn Siêu VIP 9 Súng Nâng Cấp Lv7",
      buttonText: "Xem kho acc ngay",
      link: "#kho-acc",
      image: ""
    },
    {
      id: "bn2",
      active: true,
      title: "GIAO DỊCH CHÍNH CHỦ — CHỐT ĐƠN ZALO 0382.092.634",
      subtitle: "Hỗ trợ kiểm tra acc trực tiếp, đổi thông tin trắng sạch chỉ trong 2 phút",
      buttonText: "Nhắn Zalo ngay",
      link: "https://zalo.me/0382092634",
      image: ""
    }
  ],

  // 6. Kết nối Google Sheets & Admin API (xem HUONG_DAN_CAI_DAT.md)
  GOOGLE_SHEET_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSIo5eI3wGK8p0TZzE-psZDJ3m60TwU81QDEDHKo5rR9Jk21AzMWIRGFTBV9fyG8zsnB9-ChEWPMfMZ/pub?output=csv",
  ADMIN_API_URL: "https://script.google.com/macros/s/AKfycbzM1gc7-nq0q07LzOmpad3xxWzgljiGtGlFMHHhVg_Oitdi55AQDDAUIEpC_LVnXpGW/exec",
  GOOGLE_SHEET_EDIT_URL: "https://docs.google.com/spreadsheets/d/1dgDUZNxksKblbO9kmlayxA3RGcn4F-9MEO73cEifkCU/edit?gid=493094868#gid=493094868",

  // 7. Các mức lọc giá (VNĐ)
  PRICE_FILTERS: [
    { id: "all", label: "Tất cả" },
    { id: "under200", label: "Dưới 200k", min: 0, max: 199999 },
    { id: "200to500", label: "200k – 500k", min: 200000, max: 500000 },
    { id: "500to1m", label: "500k – 1Tr", min: 500001, max: 1000000 },
    { id: "over1m", label: "👑 VIP 1Tr+", min: 1000001, max: null }
  ],

  // 8. Ghi chú chân trang
  FOOTER_NOTE: "Lưu ý: Vui lòng nhắn đúng số Zalo 0382.092.634 để tránh giả mạo. Kiểm tra kỹ mã acc trước khi giao dịch."
};
