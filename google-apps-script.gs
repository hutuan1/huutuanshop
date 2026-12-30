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

    if (SALES_ACTIONS_V1.includes(action)) return jsonResponse(salesDispatch_(body,props));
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

/* Private sale ledger. This does not touch the public account catalog. */
const SALES_ACTIONS_V1 = Object.freeze(["salesList","salesInit","salesCreate","salesPayment","salesSchedule","salesCheck"]);
const SALES_HEADERS_V1 = ["event_v1"];
function salesFail_(message){throw new Error(message);}
function salesText_(v,max,required=false){
  if(typeof v!=="string")salesFail_("Dữ liệu chữ không hợp lệ.");
  v=v.trim(); if(v.length>max||(required&&!v)||/[\x00-\x1f\x7f]/.test(v))salesFail_("Dữ liệu chữ không hợp lệ."); return v;
}
function salesMoney_(v,min=0){
  if(typeof v!=="number"||!Number.isSafeInteger(v)||v<min||v>1000000000)salesFail_("Số tiền phải là số nguyên VND hợp lệ.");return v;
}
function salesDate_(v,optional=false){
  if(optional&&v==="")return "";
  if(typeof v!=="string"||!/^20\d{2}-\d{2}-\d{2}$/.test(v))salesFail_("Ngày không hợp lệ.");
  const d=new Date(v+"T00:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)salesFail_("Ngày không hợp lệ.");return v;
}
function salesDue_(v){
  if(v==="")return "";
  if(typeof v!=="string"||!/^20\d{2}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(v))salesFail_("Hạn nhắc không hợp lệ.");
  salesDate_(v.slice(0,10));return v;
}
function salesId_(v){if(typeof v!=="string"||!/^[A-Za-z0-9_-]{16,80}$/.test(v))salesFail_("Mã thao tác không hợp lệ.");return v;}
function salesSheet_(props,init=false){
  const id=props.getProperty("SALES_LEDGER_SPREADSHEET_ID");
  if(typeof id!=="string"||!/^[A-Za-z0-9_-]{20,150}$/.test(id))salesFail_("Chưa cấu hình sổ công nợ riêng. Không lưu vào bảng acc công khai.");
  const publicId=getAccountsSheet().getParent().getId();if(id===publicId)salesFail_("Sổ công nợ phải là bảng tính riêng.");
  const file=DriveApp.getFileById(id);
  if(file.getSharingAccess()!==DriveApp.Access.PRIVATE)salesFail_("Sổ công nợ chưa đặt riêng tư.");
  const owner=file.getOwner();const email=owner&&owner.getEmail();
  if(!email||[...file.getEditors(),...file.getViewers()].some(u=>u.getEmail()!==email))salesFail_("Sổ công nợ đang chia sẻ với tài khoản khác.");
  const ss=SpreadsheetApp.openById(id);let sh=ss.getSheetByName("SalesEventsV1");
  if(!sh&&init){sh=ss.insertSheet("SalesEventsV1");sh.getRange(1,1,1,1).setValues([SALES_HEADERS_V1]);}
  if(!sh||sh.getLastRow()<1||sh.getLastColumn()!==1||sh.getRange(1,1).getValue()!==SALES_HEADERS_V1[0])salesFail_("Cấu trúc sổ chưa được khởi tạo hoặc không hợp lệ.");
  return sh;
}
function salesNormalize_(body){
  const op=body.action;const id=salesId_(body.requestId);
  if(op==="salesCreate"){
    const code=salesText_(body.code,50,true);if(!/^[A-Za-z0-9_-]{1,50}$/.test(code))salesFail_("Mã acc không hợp lệ.");
    const soldOn=salesDate_(body.soldOn);const total=salesMoney_(body.total,1);const deposit=salesMoney_(body.deposit);
    if(deposit>total)salesFail_("Cọc không được lớn hơn giá bán.");
    return {id,op,code,customer:salesText_(body.customer,80,true),soldOn,total,deposit,
      depositOn:deposit?salesDate_(body.depositOn||soldOn):"",pickup:salesDue_(body.pickup||""),deliveryOn:salesDate_(body.deliveryOn||"",true),due:salesDue_(body.due||""),check:salesDue_(body.check||""),note:salesText_(body.note||"",300)};
  }
  const orderId=salesId_(body.orderId);
  if(op==="salesPayment")return {id,op,orderId,amount:salesMoney_(body.amount,1),paidOn:salesDate_(body.paidOn),reference:salesText_(body.reference||"",120,true)};
  if(op==="salesSchedule")return {id,op,orderId,pickup:salesDue_(body.pickup||""),deliveryOn:salesDate_(body.deliveryOn||"",true),due:salesDue_(body.due||""),check:salesDue_(body.check||"")};
  if(op==="salesCheck")return {id,op,orderId,nextCheck:salesDue_(body.nextCheck||"")};
  salesFail_("Thao tác không hợp lệ.");
}
function salesReplay_(sh){
  let rows=sh.getLastRow();if(rows>10001)salesFail_("Sổ đã lớn; cần sao lưu trước khi tiếp tục.");
  const orders=new Map(),events=new Map();
  function apply(input,at){
    if(orders.has(input.id)||events.has(input.id))salesFail_("Mã thao tác đã dùng.");
    if(input.op==="salesCreate"){
      if([...orders.values()].some(o=>o.code.toLowerCase()===input.code.toLowerCase()))salesFail_("Acc đã có hồ sơ bán. Mở hồ sơ cũ để ghi góp.");
      if(input.pickup&&input.pickup.slice(0,10)<input.soldOn||input.deliveryOn&&input.deliveryOn<input.soldOn||input.due&&input.due.slice(0,10)<input.soldOn||input.check&&input.check.slice(0,10)<input.soldOn)salesFail_("Ngày giao hoặc hạn nhắc trước ngày bán.");
      orders.set(input.id,{id:input.id,code:input.code,customer:input.customer,soldOn:input.soldOn,total:input.total,paid:input.deposit,pickup:input.pickup,deliveryOn:input.deliveryOn,due:input.due,check:input.check,note:input.note,lastCheck:"",payments:input.deposit?[{date:input.depositOn,amount:input.deposit,kind:"Cọc",reference:""}]:[]});
    }else{
      const o=orders.get(input.orderId);if(!o)salesFail_("Không tìm thấy đơn.");
      if(input.op==="salesPayment"){
        if(input.paidOn<o.soldOn)salesFail_("Ngày góp trước ngày bán.");
        if(input.amount>o.total-o.paid)salesFail_("Tiền góp vượt số tiền còn lại.");
        if([...orders.values()].some(x=>x.payments.some(p=>p.reference&&p.reference.toLowerCase()===input.reference.toLowerCase())))salesFail_("Mã bill đã được ghi nhận.");
        o.paid+=input.amount;o.payments.push({date:input.paidOn,amount:input.amount,kind:"Góp",reference:input.reference});
      }else if(input.op==="salesSchedule"){
        if(input.pickup&&input.pickup.slice(0,10)<o.soldOn||input.deliveryOn&&input.deliveryOn<o.soldOn||input.due&&input.due.slice(0,10)<o.soldOn||input.check&&input.check.slice(0,10)<o.soldOn)salesFail_("Ngày giao hoặc hạn nhắc trước ngày bán.");
        o.pickup=input.pickup;o.deliveryOn=input.deliveryOn;o.due=input.due;o.check=input.check;
      }else if(input.op==="salesCheck"){o.lastCheck=at;o.check=input.nextCheck;}
      else salesFail_("Sổ chứa sự kiện không hợp lệ.");
    }
    events.set(input.id,input);
  }
  if(rows>1)for(const [cell] of sh.getRange(2,1,rows-1,1).getValues()){
    if(typeof cell!=="string"||!cell.startsWith("J:"))salesFail_("Sổ có dữ liệu bất thường.");
    const e=JSON.parse(cell.slice(2));if(!e||e.v!==1||typeof e.at!=="string"||!e.input)salesFail_("Sổ có dữ liệu bất thường.");
    const canonical=salesNormalize_(Object.assign({},e.input,{action:e.input.op,requestId:e.input.id}));
    if(JSON.stringify(canonical)!==JSON.stringify(e.input))salesFail_("Sổ có dữ liệu bất thường.");
    apply(canonical,e.at);
  }
  return {orders,events,apply};
}
function salesView_(state,now){
  const orders=[...state.orders.values()].map(o=>Object.assign({},o,{remaining:o.total-o.paid})).sort((a,b)=>b.soldOn.localeCompare(a.soldOn)||a.code.localeCompare(b.code));
  const tasks=[];let paid=0,remaining=0;
  for(const o of orders){
    paid+=o.paid;remaining+=o.remaining;
    if(o.remaining>0&&o.due)tasks.push({orderId:o.id,code:o.code,kind:"payment",at:o.due,overdue:o.due<now});
    if(o.pickup&&!o.deliveryOn)tasks.push({orderId:o.id,code:o.code,kind:"delivery",at:o.pickup,overdue:o.pickup<now});
    if(o.check)tasks.push({orderId:o.id,code:o.code,kind:"check",at:o.check,overdue:o.check<now});
  }
  tasks.sort((a,b)=>a.at.localeCompare(b.at));
  return {ok:true,orders,tasks,summary:{paid,remaining,overdue:tasks.filter(t=>t.overdue).length,awaitDelivery:orders.filter(o=>!o.deliveryOn).length}};
}
function salesDispatch_(body,props){
  try{
    if(!SALES_ACTIONS_V1.includes(body.action))salesFail_("Thao tác không hợp lệ.");
    const sh=salesSheet_(props,body.action==="salesInit");
    const state=salesReplay_(sh);const now=Utilities.formatDate(new Date(),"Asia/Ho_Chi_Minh","yyyy-MM-dd'T'HH:mm");
    if(body.action==="salesList"||body.action==="salesInit")return salesView_(state,now);
    const input=salesNormalize_(body),prior=state.events.get(input.id);
    if(prior){
      if(JSON.stringify(input)!==JSON.stringify(prior))salesFail_("Mã thao tác trùng với nội dung khác.");
      return salesView_(state,now);
    }
    state.apply(input,now);
    // One append-only row per accepted operation. Leading J: ensures Sheets never interprets values as formulas.
    sh.appendRow(["J:"+JSON.stringify({v:1,at:now,input})]);
    return salesView_(state,now);
  }catch(e){
    // Fail closed instead of exposing file IDs, private sheet rows, or stack traces.
    return {ok:false,error:(e&&typeof e.message==="string"&&/^(Sổ|Chưa|Dữ liệu chữ|Số tiền|Ngày|Hạn|Mã|Cọc|Acc|Không tìm thấy|Tiền góp|Thao tác)/.test(e.message))?e.message:"Không thể mở hoặc ghi sổ công nợ riêng. Kiểm tra cấu hình."};
  }
}
