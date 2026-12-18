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
  "link_full_anh", "ghi_chu"
];

function getAccountsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ACCOUNTS_SHEET_NAME ? ss.getSheetByName(ACCOUNTS_SHEET_NAME) : ss.getSheets()[0];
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
      try { return JSON.parse(data[i][1]); } catch (e) { return null; }
    }
  }
  return null;
}

function writeSettings(settingsObj) {
  const sh = getSettingsSheet();
  const data = sh.getDataRange().getValues();
  const jsonStr = JSON.stringify(settingsObj);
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
    const obj = { _row: i + 1 };
    headerRow.forEach((h, idx) => { obj[h] = row[idx]; });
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

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const adminPassword = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
    if (!adminPassword || typeof body?.password !== 'string' || body.password !== adminPassword) {
      return jsonResponse({ ok: false, error: "Sai mật khẩu quản trị!" });
    }

    const action = body.action;
    if (action === "login") {
      return jsonResponse({ ok: true, message: "Đăng nhập thành công" });
    }

    if (action === "saveSettings") {
      writeSettings(body.settings || {});
      return jsonResponse({ ok: true, message: "Đã lưu cài đặt web & banner lên Google Sheets!" });
    }

    const sheet = getAccountsSheet();

    if (action === "add") {
      const item = body.item || {};
      const rowValues = HEADERS.map(k => item[k] !== undefined ? item[k] : "");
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
        sheet.getRange(rowIndex, statusCol).setValue(body.trang_thai || "Đã bán");
        return jsonResponse({ ok: true, message: "Đã đổi trạng thái " + body.code });
      }

      if (action === "update") {
        const item = body.item || {};
        const rowValues = HEADERS.map(k => item[k] !== undefined ? item[k] : "");
        sheet.getRange(rowIndex, 1, 1, HEADERS.length).setValues([rowValues]);
        return jsonResponse({ ok: true, message: "Đã cập nhật acc " + body.code });
      }
    }

    return jsonResponse({ ok: false, error: "Hành động không hợp lệ" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
