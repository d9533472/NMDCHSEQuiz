/**
 * HSE 每月有獎徵答 — 後端
 * 答案只存在這裡，前端看不到；分數由後端計算。
 * 換月份時：改 QUIZ_ID 與 ANSWERS（前端 index.html 的 QUESTIONS 也要同步換）。
 */
const QUIZ_ID = '2026-12 高架作業';
// 1~10 題答案；是非題用 O（對）/ X（錯）
const ANSWERS = ['C', 'D', 'D', 'X', 'B', 'C', 'B', 'O', 'C', 'A'];

const PER_Q = 10;      // 每題分數
const FREE_SEC = 30;   // 幾秒內答完不扣分（10 題合計）
const STEP_SEC = 5;    // 超過後每幾秒
const STEP_PTS = 2;    // 扣幾分
const OFFICES = ['台北', '台中'];

const SHEET = '作答紀錄';
const HEADERS = ['送出時間', '測驗', '姓名', '辦公室', '作答', '答對題數', '原始分數', '用時(秒)', '扣分', '總分', '伺服器計時(秒)', '開始作答時間'];

/** 第一次部署前，在編輯器執行一次以授權並建立工作表 */
function setup() {
  sheet_();
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  return run_(() => {
    if (p.action === 'board') return board_();
    if (p.action === 'check') return check_(p.name, p.office);
    throw new Error('unknown action');
  });
}

function doPost(e) {
  return run_(() => {
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'start') return start_(body);
    if (body.action === 'submit') return submit_(body);
    throw new Error('unknown action');
  });
}

function run_(fn) {
  let out;
  try {
    out = fn();
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  } else if (sh.getLastColumn() < HEADERS.length) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  }
  return sh;
}

function cleanName_(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
}

function key_(name, office) {
  return QUIZ_ID + '|' + office + '|' + cleanName_(name).toLowerCase();
}

function validate_(name, office) {
  if (!cleanName_(name)) throw new Error('請填寫姓名');
  if (OFFICES.indexOf(office) < 0) throw new Error('請選擇辦公室');
}

function rows_() {
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, HEADERS.length).getValues()
    .filter(r => r[1] === QUIZ_ID)
    .map(r => ({ name: String(r[2]), office: String(r[3]), elapsed: Number(r[7]), score: Number(r[9]) }));
}

function findDone_(name, office) {
  const k = key_(name, office);
  return rows_().find(r => key_(r.name, r.office) === k) || null;
}

function check_(name, office) {
  validate_(name, office);
  const done = findDone_(name, office);
  return { ok: true, done: !!done, score: done ? done.score : null };
}

function start_(body) {
  validate_(body.name, body.office);
  if (findDone_(body.name, body.office)) return { ok: false, error: 'already' };
  PropertiesService.getScriptProperties().setProperty('start:' + key_(body.name, body.office), String(Date.now()));
  return { ok: true };
}

function submit_(body) {
  validate_(body.name, body.office);
  const answers = body.answers;
  if (!Array.isArray(answers) || answers.length !== ANSWERS.length) throw new Error('作答資料不完整');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (findDone_(body.name, body.office)) return { ok: false, error: 'already' };

    const k = key_(body.name, body.office);
    const props = PropertiesService.getScriptProperties();
    const startedAt = Number(props.getProperty('start:' + k)) || 0;
    const serverSec = startedAt ? (Date.now() - startedAt) / 1000 : null;
    let clientSec = Number(body.elapsed);
    if (!isFinite(clientSec) || clientSec < 0) clientSec = 0;
    // 以前端計時為準，但不能比後端量到的時間少太多（扣掉約 8 秒網路延遲）
    const elapsed = Math.round(Math.max(clientSec, serverSec != null ? serverSec - 8 : 0) * 10) / 10;

    const correct = answers.reduce((n, a, i) => n + (String(a) === ANSWERS[i] ? 1 : 0), 0);
    const raw = correct * PER_Q;
    const deduction = elapsed <= FREE_SEC ? 0 : Math.ceil((elapsed - FREE_SEC) / STEP_SEC) * STEP_PTS;
    const total = Math.max(0, raw - deduction);

    sheet_().appendRow([
      new Date(), QUIZ_ID, cleanName_(body.name), body.office, answers.join(','),
      correct, raw, elapsed, deduction, total, serverSec != null ? Math.round(serverSec * 10) / 10 : '',
      startedAt ? new Date(startedAt) : '',
    ]);
    props.deleteProperty('start:' + k);
    return { ok: true, correct, total: ANSWERS.length, raw, elapsed, deduction, score: total };
  } finally {
    lock.releaseLock();
  }
}

function board_() {
  const list = rows_().sort((a, b) => b.score - a.score || a.elapsed - b.elapsed);
  return { ok: true, quiz: QUIZ_ID, list };
}
