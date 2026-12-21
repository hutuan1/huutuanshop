// ====================================================================
// GOOGLE APPS SCRIPT — KẾT NỐI 2 CHIỀU CHO KHO ACC + CÀI ĐẶT + BANNER
// ====================================================================
// Cách cài đặt (chỉ làm 1 lần):
// 1. Mở file Google Sheets kho acc của bạn
// 2. Chọn menu: Tiện ích mở rộng (Extensions) -> Apps Script
// 3. Xóa hết code cũ, dán toàn bộ đoạn code này vào
// 4. Trong Cài đặt dự án, tạo thuộc tính ADMIN_PASSWORD. Không lưu mật khẩu trong mã.
// 5. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment)
//    - Loại: Ứng dụng web (Web app)
//    - Thực thi với tư cách: Tôi (Me)
//    - Ai có quyền truy cập: Bất kỳ ai (Anyone)
// 6. Copy link Web App (đuôi /exec) dán vào ADMIN_API_URL trong config.js
// ====================================================================

const ACCOUNTS_SHEET_NAME = "";            // Để trống = tự lấy Trang tính đầu tiên
const SETTINGS_SHEET_NAME = "CaiDat";      // Tự tạo trang tính lưu Tên shop, Zalo, Link Box, Banner

const HEADERS = [
  "ma_acc", "tieu_de", "gia", "so_anh", "trang_thai", "rank",
  "diem_noi_bat", "anh_bia_1", "anh_bia_2", "anh_bia_3", "anh_bia_4",
  "link_full_anh", "ghi_chu", "loai_acc", "ho_tro"
];

function getAccountsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ACCOUNTS_SHEET_NAME ? ss.getSheetByName(ACCOUNTS_SHEET_NAME) : ss.getSheets()[0];
  if (!sheet || sheet.getLastRow() < 1 || sheet.getLastColumn() < HEADERS.length) {
    throw new Error("Accounts sheet requires the expected 15 columns");
  }
  const headers = sheet.getRange(1, 1, 1, HEADERS.length).getDisplayValues()[0];
  if (HEADERS.some((h, i) => headers[i].trim() !== h)) throw new Error("Accounts headers mismatch");
  return sheet;
}

function getSettingsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SETTINGS_SHEET_NAME);
    sh.getRange(1, 1, 1, 2).setValues([["key", "value_json"]]);
  }
  return sh;
}

function readSettings() {
  const sh = getSettingsSheet();
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === "SHOP_SETTINGS" && data[i][1]) {
      try { return publicSettings(JSON.parse(data[i][1])); } catch (e) { return null; }
    }
  }
  return null;
}

function writeSettings(settingsObj) {
  const sh = getSettingsSheet();
  const data = sh.getDataRange().getValues();
  const jsonStr = JSON.stringify(publicSettings(settingsObj));
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === "SHOP_SETTINGS") {
      sh.getRange(i + 1, 2).setValue(jsonStr);
      return;
    }
  }
  sh.appendRow(["SHOP_SETTINGS", jsonStr]);
}

function readAccounts() {
  const sheet = getAccountsSheet();
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headerRow = data[0].map(h => String(h).trim());
  const items = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row.some(c => String(c).trim() !== "")) continue;
    const obj = {};
    HEADERS.forEach((h, idx) => { obj[h] = row[idx]; });
    items.push(obj);
  }
  return items;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "all";
  if (action === "list") {
    return jsonResponse({ ok: true, items: readAccounts() });
  }
  if (action === "settings") {
    return jsonResponse({ ok: true, settings: readSettings() });
  }
  return jsonResponse({
    ok: true,
    items: readAccounts(),
    settings: readSettings()
  });
}

const PUBLIC_SETTINGS_KEYS = ["SHOP_NAME","LOGO_STYLE","LOGO_IMAGE_URL","SHOP_SUBTITLE","ONLINE_TEXT","HERO_BADGE","HERO_HEADING_1","HERO_HEADING_2","ZALO_PHONE","ZALO_GROUP_URL","ZALO_BOXES","TELEGRAM_URL","FACEBOOK_URL","TIKTOK_URL","ANNOUNCEMENT_ENABLED","ANNOUNCEMENT_TEXT","TRUST_ITEMS","TRUST_DEPOSIT_TITLE","TRUST_DEPOSIT_SUBTITLE","TRUST_DEPOSITS","BANNERS","FOOTER_NOTE"];

function safeHttpsUrl(value) {
  const raw = String(value || "").trim();
  if (!raw || raw.length > 2048) return "";
  return /^https:\/\/[^\s]+$/i.test(raw) && !/^https:\/\/[^/?#]*@/i.test(raw) ? raw : "";
}

function sanitizeTrustDeposits(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 20).map((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const str = (k, max) => String(item[k] || "").trim().slice(0, max);
    const url = safeHttpsUrl(item.url);
    const image = safeHttpsUrl(item.image);
    const name = str("name", 120);
    if (!name && !url) return null;
    return {
      id: str("id", 48) || ("td_" + (idx + 1)),
      name,
      subtitle: str("subtitle", 120),
      amount: str("amount", 80),
      badge: str("badge", 60),
      phone: str("phone", 40),
      note: str("note", 240),
      url,
      image,
      active: item.active !== false
    };
  }).filter(Boolean);
}

function publicSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out = {};
  PUBLIC_SETTINGS_KEYS.forEach(k => {
    if (Object.prototype.hasOwnProperty.call(value,k)) {
      if (k === "TRUST_DEPOSITS") out[k] = sanitizeTrustDeposits(value[k]);
      else if (k === "TRUST_DEPOSIT_TITLE") out[k] = String(value[k] || "").trim().slice(0, 160);
      else if (k === "TRUST_DEPOSIT_SUBTITLE") out[k] = String(value[k] || "").trim().slice(0, 300);
      else out[k] = value[k];
    }
  });
  return out;
}

function authDigest(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function tokenKey(token, password) {
  return "admin_session_" + authDigest(token + ":" + password);
}

function validSession(token, password) {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token) &&
    CacheService.getScriptCache().get(tokenKey(token,password)) === "1";
}

function loginAdmin(body, password, props) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return jsonResponse({ok:false,error:"Vui lòng thử lại sau."});
  try {
    const now = Date.now();
    const start = Number(props.getProperty("ADMIN_FAIL_START") || 0);
    const count = now - start < 300000 ? Number(props.getProperty("ADMIN_FAIL_COUNT") || 0) : 0;
    if (count >= 7) return jsonResponse({ok:false,error:"Thử sai quá nhiều lần. Chờ 5 phút."});
    if (typeof body.password !== "string" || body.password.length > 1024 || body.password !== password) {
      props.setProperties({ADMIN_FAIL_START: String(count ? start : now), ADMIN_FAIL_COUNT: String(count + 1)});
      return jsonResponse({ok:false,error:"Sai mật khẩu quản trị!"});
    }
    props.deleteProperty("ADMIN_FAIL_START");
    props.deleteProperty("ADMIN_FAIL_COUNT");
    const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g,"").toLowerCase();
    CacheService.getScriptCache().put(tokenKey(token,password),"1",1800);
    return jsonResponse({ok:true,token,message:"Đăng nhập thành công"});
  } finally { lock.releaseLock(); }
}

function safeCell(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string" || value.length > 5000) throw new Error("Invalid cell");
  return /^\s*[=+@-]/.test(value) ? "'" + value : value;
}

function checkedRow(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Invalid item");
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(String(item.ma_acc || ""))) throw new Error("Invalid code");
  return HEADERS.map(k => safeCell(item[k]));
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (typeof raw !== "string" || raw.length > 100000) return jsonResponse({ok:false,error:"Dữ liệu không hợp lệ"});
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) return jsonResponse({ok:false,error:"Dữ liệu không hợp lệ"});
    const props = PropertiesService.getScriptProperties();
    const adminPassword = props.getProperty("ADMIN_PASSWORD");
    if (!adminPassword) return jsonResponse({ok:false,error:"Chưa cấu hình quản trị"});
    const action = body.action;
    if (action === "login") return loginAdmin(body, adminPassword, props);
    if (!validSession(body.token,adminPassword)) return jsonResponse({ok:false,authRequired:true,error:"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."});
    if (action === "verifySession") return jsonResponse({ok:true});
    if (action === "logout") {
      CacheService.getScriptCache().remove(tokenKey(body.token,adminPassword));
      return jsonResponse({ok:true});
    }
    const writeLock = LockService.getScriptLock();
    if (!writeLock.tryLock(5000)) return jsonResponse({ok:false,error:"Shop đang bận. Vui lòng thử lại."});
    try {

    if (action === "saveTrustDeposits") {
      const requested = body.settings;
      if (!requested || !Array.isArray(requested.TRUST_DEPOSITS) ||
          requested.TRUST_DEPOSITS.length > 20) {
        return jsonResponse({ok:false,error:"Danh sách thẻ uy tín không hợp lệ"});
      }
      const cleaned = sanitizeTrustDeposits(requested.TRUST_DEPOSITS);
      if (cleaned.length !== requested.TRUST_DEPOSITS.length ||
          cleaned.some(v => !v.url)) {
        return jsonResponse({ok:false,error:"Thẻ uy tín phải có link HTTPS hợp lệ"});
      }
      const existing = readSettings() || {};
      existing.TRUST_DEPOSIT_TITLE = String(requested.TRUST_DEPOSIT_TITLE || "").trim().slice(0,160);
      existing.TRUST_DEPOSIT_SUBTITLE = String(requested.TRUST_DEPOSIT_SUBTITLE || "").trim().slice(0,300);
      existing.TRUST_DEPOSITS = cleaned;
      writeSettings(existing);
      return jsonResponse({ok:true,count:cleaned.length});
    }

    if (action === "saveSettings") {
      writeSettings(body.settings || {});
      return jsonResponse({ ok: true, message: "Đã lưu cài đặt web & banner lên Google Sheets!" });
    }

    const sheet = getAccountsSheet();

    if (action === "add") {
      const item = body.item || {};
      const rowValues = checkedRow(item);
      if (sheet.getDataRange().getValues().slice(1).some(r => String(r[0]).trim().toLowerCase() === String(item.ma_acc).trim().toLowerCase())) return jsonResponse({ok:false,error:"Mã acc đã tồn tại"});
      sheet.appendRow(rowValues);
      return jsonResponse({ ok: true, message: "Đã thêm acc mới" });
    }

    if (action === "update" || action === "toggle" || action === "delete") {
      const targetCode = String(body.code || "").trim().toLowerCase();
      const data = sheet.getDataRange().getValues();
      let rowIndex = -1;
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]).trim().toLowerCase() === targetCode) {
          rowIndex = i + 1;
          break;
        }
      }
      if (rowIndex === -1) {
        return jsonResponse({ ok: false, error: "Không tìm thấy mã acc: " + body.code });
      }

      if (action === "delete") {
        sheet.deleteRow(rowIndex);
        return jsonResponse({ ok: true, message: "Đã xóa acc " + body.code });
      }

      if (action === "toggle") {
        const statusCol = HEADERS.indexOf("trang_thai") + 1;
        if (!["Còn hàng","Đã bán"].includes(body.trang_thai)) return jsonResponse({ok:false,error:"Trạng thái không hợp lệ"});
        sheet.getRange(rowIndex, statusCol).setValue(body.trang_thai);
        return jsonResponse({ ok: true, message: "Đã đổi trạng thái " + body.code });
      }

      if (action === "update") {
        const item = body.item || {};
        const rowValues = checkedRow(item);
        if (data.some((r,i) => i > 0 && i + 1 !== rowIndex && String(r[0]).trim().toLowerCase() === String(item.ma_acc).trim().toLowerCase())) return jsonResponse({ok:false,error:"Mã acc đã tồn tại"});
        sheet.getRange(rowIndex, 1, 1, HEADERS.length).setValues([rowValues]);
        return jsonResponse({ ok: true, message: "Đã cập nhật acc " + body.code });
      }
    }

    return jsonResponse({ ok: false, error: "Hành động không hợp lệ" });
    } finally { writeLock.releaseLock(); }
  } catch (err) {
    return jsonResponse({ ok: false, error: "Dữ liệu không hợp lệ hoặc không lưu được. Kiểm tra lại." });
  }
}
