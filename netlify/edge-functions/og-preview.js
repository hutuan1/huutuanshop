// Netlify Edge Function: Tự động chèn ảnh bìa, tiêu đề và giá riêng cho từng mã ?acc=MS01
// khi chia sẻ link lên Zalo, Facebook, Messenger, Telegram.

const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSIo5eI3wGK8p0TZzE-psZDJ3m60TwU81QDEDHKo5rR9Jk21AzMWIRGFTBV9fyG8zsnB9-ChEWPMfMZ/pub?output=csv";

const DEFAULT_SHOP_NAME = "Nguyễn Hữu Tuấn Shop Acc";
const DEFAULT_ZALO = "0382.092.634";

function parseCSV(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQ = false;

  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    const n = clean[i + 1];
    if (inQ) {
      if (c === '"' && n === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQ = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQ = true;
      } else if (c === ",") {
        row.push(field.trim());
        field = "";
      } else if (c === "\r" && n === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (c === "\n" || c === "\r") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  if (field.length || row.length) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x !== ""));
}

function normKey(h) {
  return String(h || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function parsePrice(raw) {
  const s = String(raw || "").toLowerCase().trim().replace(/\s+/g, "");
  if (!s) return 0;
  const tr = s.match(/^(\d+(?:[.,]\d+)?)(?:tr|trieu|m)(\d*)$/);
  if (tr) {
    return Math.round(
      (parseFloat(tr[1].replace(",", ".")) + (tr[2] ? parseFloat("0." + tr[2]) : 0)) * 1000000
    );
  }
  const k = s.match(/^(\d+(?:[.,]\d+)?)k$/);
  if (k) return Math.round(parseFloat(k[1].replace(",", ".")) * 1000);
  const d = s.replace(/[^\d]/g, "");
  return d ? parseInt(d, 10) : 0;
}

function formatVND(num) {
  if (!num || isNaN(num)) return "Liên hệ";
  return Number(num).toLocaleString("vi-VN") + "đ";
}

function extractDriveId(url) {
  const u = String(url || "").trim();
  if (!u) return "";
  const m1 = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) return m1[1];
  const m2 = u.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?.*[?&]?id=([a-zA-Z0-9_-]+)/);
  if (m2) return m2[1];
  return "";
}

function escAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function findAccount(rows, targetCode) {
  if (rows.length < 2) return null;
  const headers = rows[0].map(normKey);
  const getVal = (r, keys) => {
    for (const k of keys) {
      const i = headers.indexOf(k);
      if (i !== -1 && r[i]) return r[i];
    }
    return "";
  };

  const want = targetCode.trim().toLowerCase();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const code = getVal(r, ["ma_acc", "ma", "code", "id", "ms"]);
    if (code && code.trim().toLowerCase() === want) {
      const statusRaw = getVal(r, ["trang_thai", "status", "tinh_trang"]).toLowerCase();
      const sold = ["đã bán", "da ban", "hết", "het", "sold", "0"].includes(statusRaw);
      const rawImg =
        getVal(r, ["anh_bia_1", "anh_bia", "anh_1", "cover", "image"]) ||
        getVal(r, ["anh_bia_2", "anh_2"]) ||
        getVal(r, ["anh_bia_3", "anh_3"]) ||
        getVal(r, ["anh_bia_4", "anh_4"]);

      return {
        code: code.trim().toUpperCase(),
        title: getVal(r, ["tieu_de", "ten", "mo_ta", "title", "name"]) || `Acc Free Fire ${code}`,
        price: parsePrice(getVal(r, ["gia", "gia_ban", "price"])),
        photos: parseInt(getVal(r, ["so_anh", "photos"]), 10) || 80,
        rank: getVal(r, ["rank", "bac_rank"]),
        tags: getVal(r, ["diem_noi_bat", "tags", "thong_tin", "skin"]),
        note: getVal(r, ["ghi_chu", "note"]),
        sold,
        rawImg: rawImg.trim()
      };
    }
  }
  return null;
}

export default async (request, context) => {
  const url = new URL(request.url);
  const accCode = url.searchParams.get("acc");

  // Nếu là truy cập trang chủ bình thường (không có ?acc=...) thì trả thẳng file tĩnh
  if (!accCode) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const csvRes = await fetch(`${SHEET_CSV_URL}&_t=${Math.floor(Date.now() / 60000)}`, {
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!csvRes.ok) return response;
    const csvText = await csvRes.text();
    const acc = findAccount(parseCSV(csvText), accCode);
    if (!acc) return response;

    const origin = url.origin;
    const priceText = formatVND(acc.price);
    const soldPrefix = acc.sold ? "[ĐÃ BÁN] " : "";

    const ogTitle = `${soldPrefix}[${acc.code}] 💰 ${priceText} — ${acc.title}`;
    const descParts = [
      `📌 Mã: #${acc.code}`,
      `💰 Giá: ${priceText}`,
      `📷 Full ${acc.photos} ảnh chi tiết`,
      acc.rank ? `🏆 Rank: ${acc.rank}` : "",
      acc.tags ? `🎯 ${acc.tags}` : "",
      `💬 Zalo chốt đơn: ${DEFAULT_ZALO} (${DEFAULT_SHOP_NAME})`
    ].filter(Boolean);
    const ogDesc = descParts.join(" | ");

    // Xác định ảnh bìa chuẩn cho Zalo / Facebook bot
    let ogImage = `${origin}/meo-than-tai-avatar.jpg`;
    if (acc.rawImg) {
      const driveId = extractDriveId(acc.rawImg);
      if (driveId) {
        // Phục vụ qua /og-img cùng tên miền giúp Zalo & FB tải ảnh Drive ổn định 100%
        ogImage = `${origin}/og-img?id=${encodeURIComponent(driveId)}`;
      } else if (/^https?:\/\//i.test(acc.rawImg)) {
        ogImage = acc.rawImg;
      }
    }

    const ogUrl = `${origin}/?acc=${encodeURIComponent(acc.code)}`;

    let html = await response.text();
    // Xóa các thẻ OG/Twitter mặc định cũ rồi chèn thẻ động riêng của acc
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(ogTitle)}</title>`)
      .replace(/<meta\s+name="description"[^>]*>/gi, "")
      .replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, "")
      .replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, "");

    const dynamicMeta = `
  <meta name="description" content="${escAttr(ogDesc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${escAttr(DEFAULT_SHOP_NAME)}" />
  <meta property="og:url" content="${escAttr(ogUrl)}" />
  <meta property="og:title" content="${escAttr(ogTitle)}" />
  <meta property="og:description" content="${escAttr(ogDesc)}" />
  <meta property="og:image" content="${escAttr(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escAttr(ogTitle)}" />
  <meta name="twitter:description" content="${escAttr(ogDesc)}" />
  <meta name="twitter:image" content="${escAttr(ogImage)}" />
`;

    html = html.replace("</head>", `${dynamicMeta}</head>`);

    const headers = new Headers(response.headers);
    headers.set("content-type", "text/html; charset=utf-8");
    headers.set("cache-control", "public, max-age=60");
    return new Response(html, { status: response.status, headers });
  } catch (err) {
    // Nếu lỗi mạng tạm thời, trả về HTML gốc để web vẫn mở bình thường
    return response;
  }
};
