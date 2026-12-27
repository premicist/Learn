/**
 * Google Apps Script Webhook for Scheduled Tests (100% Google Sheets)
 * Replaces Supabase for: Class Roster, Tamper-Proof Answer Keys, One-Attempt Enforcement, & Top 10 Leaderboard.
 *
 * Setup Instructions:
 * 1. Create a SEPARATE Google Sheet named e.g. "Economics Scheduled Tests".
 * 2. Click "Extensions" -> "Apps Script", paste this entire file, and Save.
 * 3. Run `setupScheduledTestSheets` once from the Apps Script editor (or via "Exam Tools" menu) to create tabs:
 *    - Class_Roster (class | section | roll_no | student_name | active)
 *    - Test_Keys (scheduled_test_id | question_index | answer | tolerance | points)
 *    - Scheduled_Submissions
 * 4. In Project Settings -> Script Properties, set TEACHER_API_TOKEN to a random 32+ character secret.
 * 5. Deploy -> Manage deployments -> Edit -> New version -> Deploy.
 * 6. Copy the Web App URL into .env:
 *    VITE_GOOGLE_SCHEDULED_SCRIPT_URL="https://script.google.com/macros/s/.../exec"
 */

const TAB_ROSTER = "Class_Roster";
const TAB_KEYS = "Test_Keys";
const TAB_SUBMISSIONS = "Scheduled_Submissions";

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Exam Tools")
    .addItem("Initialize Tabs", "setupScheduledTestSheets")
    .addItem("Refresh Roster & Keys Cache", "clearExamCaches")
    .addToUi();
}

const ACTIVE_SESSION_TTL_SECONDS = 180;
const ACTIVE_SESSION_STALE_MS = 90000;
const MAX_ACTIVE_SESSIONS = 50;
const SUBMIT_GRACE_MS = 2 * 60 * 1000; // 2-minute grace window after closesAt for auto-submit
const SUBMIT_GLOBAL_BURST_LIMIT = 40; // max 40 submissions per 60 seconds
const SUBMIT_NAME_COOLDOWN_SECONDS = 120; // block same student_name rotating sections within 2 min

function sanitizeCell_(val) {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  if (/^[=+\-@]/.test(trimmed)) return "'" + trimmed;
  return trimmed;
}

function getTestWindow_(testId) {
  if (!testId) return null;
  const raw = PropertiesService.getScriptProperties().getProperty("TEST_WINDOWS_JSON") || "";
  if (!raw) return null;
  try {
    const map = JSON.parse(raw);
    const w = map && map[testId];
    if (!w || !w.opensAt || !w.closesAt) return null;
    return { opensAt: Number(w.opensAt), closesAt: Number(w.closesAt) };
  } catch (e) {
    return null;
  }
}

function checkTestWindow_(testId, allowGrace) {
  const w = getTestWindow_(testId);
  if (!w || !isFinite(w.opensAt) || !isFinite(w.closesAt)) return { ok: true };
  const now = Date.now();
  if (now < w.opensAt) {
    return { ok: false, reason: "test_not_open", message: "This test has not opened yet." };
  }
  const cutoff = w.closesAt + (allowGrace ? SUBMIT_GRACE_MS : 0);
  if (now >= cutoff) {
    return { ok: false, reason: "test_closed", message: "This test window has closed." };
  }
  return { ok: true };
}

function setupScheduledTestSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureTab_(ss, TAB_ROSTER, ["class", "section", "roll_no", "student_name", "active"]);
  ensureTab_(ss, TAB_KEYS, ["scheduled_test_id", "question_index", "answer", "tolerance", "points"]);
  ensureTab_(ss, TAB_SUBMISSIONS, [
    "Timestamp",
    "Test ID",
    "Subject ID",
    "Student Name",
    "Class",
    "Section",
    "Roll No",
    "Numerical Score",
    "Numerical Total",
    "Answers JSON",
    "Teacher Grade",
    "Teacher Remarks"
  ]);
}

function clearExamCaches() {
  const cache = CacheService.getScriptCache();
  cache.remove("roster_v2");
  cache.remove("keys_v1");
}

function isRosterSkippedForTest_(testId) {
  if (!testId) return false;
  const raw = PropertiesService.getScriptProperties().getProperty("OPEN_TEST_IDS") || "";
  if (!raw) return false;
  const list = raw.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  return list.indexOf(testId) !== -1;
}

function isValidToken_(provided) {
  const expected = PropertiesService.getScriptProperties().getProperty("TEACHER_API_TOKEN");
  if (!expected || !provided || typeof provided !== "string") return false;
  const cleanExpected = expected.trim();
  const cleanProvided = provided.trim();
  if (!cleanExpected || cleanProvided.length !== cleanExpected.length) return false;
  let diff = 0;
  for (let i = 0; i < cleanExpected.length; i++) {
    diff |= cleanProvided.charCodeAt(i) ^ cleanExpected.charCodeAt(i);
  }
  return diff === 0;
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = String(params.action || "").trim();

    if (action === "check_roster") {
      const allowed = isOnClassRoster_(
        String(params.class || ""),
        String(params.section || ""),
        String(params.roll_no || ""),
        String(params.name || "")
      );
      return responseJson({ ok: true, allowed: allowed });
    }

    if (action === "check_attempt") {
      const taken = hasSubmittedTest_(
        String(params.testId || ""),
        String(params.class || ""),
        String(params.section || ""),
        String(params.roll_no || "")
      );
      return responseJson({ ok: true, taken: taken });
    }

    if (action === "leaderboard") {
      const testId = String(params.testId || "").trim();
      const published = isResultsPublished_(testId);
      return responseJson({
        ok: true,
        published: published,
        rows: published ? getLeaderboard_(testId) : []
      });
    }

    if (action === "live_activity") {
      return responseJson({ ok: false, error: "Use POST for teacher actions" });
    }

    if (action === "list_submissions") {
      return responseJson({ ok: false, error: "Use POST for teacher actions" });
    }

    return responseJson({
      ok: true,
      status: "ok",
      service: "Economics Scheduled Tests Webhook",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    Logger.log("Scheduled doGet Error: " + err.toString());
    return responseJson({ ok: false, error: "Internal server error" });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return responseJson({ ok: false, error: "No post data received" });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = String(payload.action || "submit_test").trim();

    if (action === "submit_test") {
      return handleSubmitTest_(payload);
    }

    if (action === "list_submissions") {
      if (!isValidToken_(payload.token)) {
        return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
      }
      return responseJson({ ok: true, rows: listScheduledSubmissions_(String(payload.testId || "").trim()) });
    }

    if (action === "live_activity") {
      if (!isValidToken_(payload.token)) {
        return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
      }
      const testId = String(payload.testId || "").trim();
      const active = getActiveSessions_(testId);
      return responseJson({
        ok: true,
        active_count: active.length,
        active_students: active,
        submissions_count: countSubmissionsForTest_(testId),
        roster_size: activeRosterCount_(),
        timestamp: new Date().toISOString()
      });
    }

    if (action === "end_session") {
      return handleSessionAction_(payload, false);
    }

    if (action === "start_session") {
      return handleSessionAction_(payload, true);
    }

    if (action === "ping_session") {
      return handleSessionAction_(payload, true);
    }

    if (action === "sync_roster") {
      return handleSyncRoster_(payload);
    }

    if (action === "grade_test") {
      return handleGradeTest_(payload);
    }

    if (action === "publish_results") {
      return handlePublishResults_(payload);
    }

    if (action === "sync_test_config") {
      return handleSyncTestConfig_(payload);
    }

    return responseJson({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    Logger.log("Scheduled doPost Error: " + err.toString());
    return responseJson({ ok: false, error: "Internal server error" });
  }
}

function handleSessionAction_(payload, isActive) {
  const testId = String(payload.scheduled_test_id || "").trim();
  const studentClass = String(payload.class || "").trim();
  const studentSection = String(payload.section || "").trim();
  const rollNo = String(payload.roll_no || "").trim();
  const studentName = String(payload.student_name || "").trim();

  if (!testId || !studentClass || !studentSection || !rollNo) {
    return responseJson({ ok: false, reason: "error", message: "Missing required session details" });
  }

  if (isActive) {
    const winCheck = checkTestWindow_(testId, false);
    if (!winCheck.ok) {
      return responseJson({ ok: false, reason: winCheck.reason, message: winCheck.message });
    }
  }

  // 1. Roster gate first (open mode when roster is empty or testId is in ScriptProperties OPEN_TEST_IDS)
  if (!isRosterSkippedForTest_(testId) && !isOnClassRoster_(studentClass, studentSection, rollNo, studentName)) {
    return responseJson({ ok: false, reason: "not_on_roster" });
  }

  // 2. Students who already submitted are no longer "active"
  if (hasSubmittedTest_(testId, studentClass, studentSection, rollNo)) {
    removeActiveSession_(testId, studentClass, studentSection, rollNo);
    return responseJson({ ok: true, reason: "submitted" });
  }

  if (isActive) {
    const activeCount = upsertActiveSession_(testId, studentClass, studentSection, rollNo, studentName);
    return responseJson({ ok: true, active_count: activeCount });
  }
  removeActiveSession_(testId, studentClass, studentSection, rollNo);
  return responseJson({ ok: true });
}

function getActiveSessions_(testId) {
  if (!testId) return [];
  const cached = CacheService.getScriptCache().get("active_sessions_" + testId);
  if (!cached) return [];
  let map = {};
  try {
    map = JSON.parse(cached);
  } catch (e) {
    return [];
  }

  const now = Date.now();
  const active = [];
  for (const key in map) {
    const s = map[key];
    if (s && now - Number(s.lastPing || 0) < ACTIVE_SESSION_STALE_MS) {
      active.push({
        session_id: key,
        roll_no: String(s.rollNo || ""),
        student_class: String(s.studentClass || ""),
        section: String(s.section || ""),
        student_name: String(s.studentName || ""),
        started_at: Number(s.startedAt || 0),
        last_ping: Number(s.lastPing || 0)
      });
    }
  }
  active.sort(function (a, b) { return a.started_at - b.started_at; });
  return active;
}

function upsertActiveSession_(testId, studentClass, studentSection, rollNo, studentName) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "active_sessions_" + testId;
  const now = Date.now();

  let map = {};
  const cached = cache.get(cacheKey);
  if (cached) {
    try { map = JSON.parse(cached); } catch (e) { map = {}; }
  }

  const identityKey = studentClass + "|" + studentSection + "|" + rollNo;
  const existing = map[identityKey];
  map[identityKey] = {
    startedAt: existing ? Number(existing.startedAt || now) : now,
    lastPing: now,
    rollNo: rollNo,
    studentClass: studentClass,
    section: studentSection,
    studentName: studentName || (existing && existing.studentName) || ""
  };

  cache.put(cacheKey, JSON.stringify(map), ACTIVE_SESSION_TTL_SECONDS);
  return Object.keys(map).length;
}

function removeActiveSession_(testId, studentClass, studentSection, rollNo) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "active_sessions_" + testId;
  const cached = cache.get(cacheKey);
  if (!cached) return;
  let map = {};
  try { map = JSON.parse(cached); } catch (e) { map = {}; }
  delete map[studentClass + "|" + studentSection + "|" + rollNo];
  cache.put(cacheKey, JSON.stringify(map), ACTIVE_SESSION_TTL_SECONDS);
}

function activeRosterCount_() {
  return getRosterEntries_().length;
}

function countSubmissionsForTest_(testId) {
  if (!testId) return 0;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TAB_SUBMISSIONS);
  if (!sheet || sheet.getLastRow() < 2) return 0;
  const values = sheet.getDataRange().getValues();
  let count = 0;
  const seen = {};
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][1] || "").trim() !== testId) continue;
    const parsed = parseCompositeIdentity_(values[i][4], values[i][5], values[i][6]);
    const idKey = parsed.cls + "|" + parsed.sec + "|" + parsed.roll;
    if (!seen[idKey]) {
      seen[idKey] = true;
      count++;
    }
  }
  return count;
}

function handleSubmitTest_(payload) {
  const testId = String(payload.scheduled_test_id || "").trim();
  const subjectId = String(payload.subject_id || "").trim();
  const studentName = String(payload.student_name || "").trim();
  const studentClass = String(payload.class || "").trim();
  const studentSection = String(payload.section || "").trim();
  const rollNo = String(payload.roll_no || "").trim();
  const answers = payload.answers || {};

  if (!testId || !studentName || !studentClass || !studentSection || !rollNo) {
    return responseJson({ ok: false, reason: "error", message: "Missing required student or test details" });
  }
  if (studentName.length > 80 || studentClass.length > 20 || studentSection.length > 20 || rollNo.length > 20) {
    return responseJson({ ok: false, reason: "error", message: "Invalid student field length" });
  }
  if (!answers || typeof answers !== "object" || Object.keys(answers).length === 0) {
    return responseJson({ ok: false, reason: "error", message: "Missing answers" });
  }

  // 0. Server-side test window check (enforces opensAt/closesAt synced via sync_test_config)
  const winCheck = checkTestWindow_(testId, true);
  if (!winCheck.ok) {
    return responseJson({ ok: false, reason: winCheck.reason, message: winCheck.message });
  }

  // 0b. Anti-spam burst & per-name cooldown (blocks scripts rotating sections K/L/M/N/O)
  const cache = CacheService.getScriptCache();
  const burstKey = "st_burst_" + testId.slice(0, 40);
  const burstCount = Number(cache.get(burstKey) || 0);
  if (burstCount >= SUBMIT_GLOBAL_BURST_LIMIT) {
    return responseJson({ ok: false, reason: "error", message: "Too many submissions right now — please retry shortly" });
  }
  const cleanNameKey = ("st_nm_" + testId.slice(0, 25) + "_" + normalizeName_(studentName)).slice(0, 120);
  if (cache.get(cleanNameKey)) {
    return responseJson({ ok: false, reason: "error", message: "Duplicate submission rate-limit reached" });
  }
  cache.put(burstKey, String(burstCount + 1), 60);
  cache.put(cleanNameKey, "1", SUBMIT_NAME_COOLDOWN_SECONDS);

  // 1. Check roster (uses 60s ScriptCache; skipped when testId is in ScriptProperties OPEN_TEST_IDS)
  if (!isRosterSkippedForTest_(testId) && !isOnClassRoster_(studentClass, studentSection, rollNo, studentName)) {
    return responseJson({ ok: true, reason: "not_on_roster" });
  }

  // 2. Server-side grading from Test_Keys (never trust client-supplied numerical_score)
  const keys = getTestKeys_(testId);
  let score = 0;
  let total = 0;

  if (keys.length > 0) {
    score = 0;
    total = 0;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      total += k.points;
      const qKey = "q" + (k.questionIndex + 1);
      const raw = answers[qKey] !== undefined ? answers[qKey] : answers[String(k.questionIndex)];
      if (raw !== null && raw !== undefined && raw !== "") {
        const given = Number(raw);
        if (!isNaN(given) && Math.abs(given - k.answer) <= k.tolerance) {
          score += k.points;
        }
      }
    }
  }

  // 3. Acquire short ScriptLock for duplicate check + appendRow
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return responseJson({ ok: false, error: "Server busy — please retry" });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ensureTab_(ss, TAB_SUBMISSIONS, [
      "Timestamp", "Test ID", "Subject ID", "Student Name", "Class", "Section", "Roll No",
      "Numerical Score", "Numerical Total", "Answers JSON", "Teacher Grade", "Teacher Remarks"
    ]);

    if (hasSubmittedInSheet_(sheet, testId, studentClass, studentSection, rollNo)) {
      return responseJson({ ok: true, reason: "duplicate" });
    }

    const timestampStr = new Date().toISOString();
    sheet.appendRow([
      timestampStr,
      sanitizeCell_(testId),
      sanitizeCell_(subjectId),
      sanitizeCell_(studentName),
      sanitizeCell_(studentClass),
      sanitizeCell_(studentSection),
      sanitizeCell_(rollNo),
      score,
      total,
      JSON.stringify(answers),
      "",
      ""
    ]);

    // Invalidate leaderboard cache for this test
    CacheService.getScriptCache().remove("lb_" + testId);

    // Student is no longer active after a successful submission
    removeActiveSession_(testId, studentClass, studentSection, rollNo);

    return responseJson({
      ok: true,
      numerical_score: score,
      numerical_total: total
    });
  } finally {
    lock.releaseLock();
  }
}

function handleSyncRoster_(payload) {
  if (!isValidToken_(payload.token)) {
    return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
  }

  const students = Array.isArray(payload.students) ? payload.students : [];
  const targetClass = normalizeClassSection_(payload.class || (students[0] && students[0].class) || "");
  const targetSection = normalizeClassSection_(payload.section || (students[0] && students[0].section) || "");
  if (!targetClass || !targetSection) {
    return responseJson({ ok: false, error: "Missing class or section for roster sync" });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return responseJson({ ok: false, error: "Server busy — please retry" });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ensureTab_(ss, TAB_ROSTER, ["class", "section", "roll_no", "student_name", "active"]);
    const lastRow = sheet.getLastRow();

    // Preserve rows belonging to other classes/sections
    const keptRows = [];
    if (lastRow > 1) {
      const existing = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
      for (let i = 0; i < existing.length; i++) {
        const rowCls = normalizeClassSection_(existing[i][0]);
        const rowSec = normalizeClassSection_(existing[i][1]);
        if (rowCls !== targetClass || rowSec !== targetSection) {
          keptRows.push(existing[i]);
        }
      }
      sheet.getRange(2, 1, lastRow - 1, 5).clearContent();
    }

    const newRows = students.map(function (s) {
      return [
        String(s.class || payload.class || "").trim(),
        String(s.section || payload.section || "").trim(),
        String(s.roll_no || "").trim(),
        String(s.student_name || "").trim(),
        s.active !== false
      ];
    });

    const merged = keptRows.concat(newRows);
    if (merged.length > 0) {
      sheet.getRange(2, 1, merged.length, 5).setValues(merged);
    }

    CacheService.getScriptCache().remove("roster_v2");
    return responseJson({ ok: true, count: newRows.length });
  } finally {
    lock.releaseLock();
  }
}

function handleGradeTest_(payload) {
  if (!isValidToken_(payload.token)) {
    return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
  }
  const rowNumber = Number(payload.row_number || 0);
  if (rowNumber < 2) return responseJson({ ok: false, error: "Invalid row number" });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return responseJson({ ok: false, error: "Server busy" });
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(TAB_SUBMISSIONS);
    if (!sheet || rowNumber > sheet.getLastRow()) {
      return responseJson({ ok: false, error: "Row not found" });
    }
    sheet.getRange(rowNumber, 11).setValue(String(payload.teacher_grade || ""));
    sheet.getRange(rowNumber, 12).setValue(String(payload.teacher_remarks || ""));
    const tid = String(sheet.getRange(rowNumber, 2).getValue() || "").trim();
    if (tid) CacheService.getScriptCache().remove("lb_" + tid);
    return responseJson({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function handleSyncTestConfig_(payload) {
  if (!isValidToken_(payload.token)) {
    return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
  }
  const testId = String(payload.test_id || payload.scheduled_test_id || "").trim();
  if (!testId) return responseJson({ ok: false, error: "Missing test_id" });

  const keys = Array.isArray(payload.keys) ? payload.keys : [];
  const skipRoster = payload.skip_roster_check === true;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return responseJson({ ok: false, error: "Server busy — please retry" });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ensureTab_(ss, TAB_KEYS, ["scheduled_test_id", "question_index", "answer", "tolerance", "points"]);
    const lastRow = sheet.getLastRow();
    const keptRows = [];
    if (lastRow > 1) {
      const existing = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
      for (let i = 0; i < existing.length; i++) {
        if (String(existing[i][0] || "").trim() !== testId) {
          keptRows.push(existing[i]);
        }
      }
      sheet.getRange(2, 1, lastRow - 1, 5).clearContent();
    }

    const newRows = keys.map(function (k) {
      return [
        testId,
        Number(k.question_index || 0),
        Number(k.answer || 0),
        Number(k.tolerance || 0),
        Number(k.points || 1)
      ];
    });

    const merged = keptRows.concat(newRows);
    if (merged.length > 0) {
      sheet.getRange(2, 1, merged.length, 5).setValues(merged);
    }

    // Update OPEN_TEST_IDS in ScriptProperties
    const props = PropertiesService.getScriptProperties();
    const rawOpen = props.getProperty("OPEN_TEST_IDS") || "";
    const openList = rawOpen.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    const idx = openList.indexOf(testId);
    if (skipRoster && idx === -1) openList.push(testId);
    if (!skipRoster && idx !== -1) openList.splice(idx, 1);
    props.setProperty("OPEN_TEST_IDS", openList.join(","));

    // Update TEST_WINDOWS_JSON in ScriptProperties when opens_at / closes_at are provided
    const opensAtMs = payload.opens_at ? Date.parse(String(payload.opens_at)) : NaN;
    const closesAtMs = payload.closes_at ? Date.parse(String(payload.closes_at)) : NaN;
    if (isFinite(opensAtMs) && isFinite(closesAtMs) && closesAtMs > opensAtMs) {
      let winMap = {};
      try {
        winMap = JSON.parse(props.getProperty("TEST_WINDOWS_JSON") || "{}") || {};
      } catch (e) {
        winMap = {};
      }
      winMap[testId] = { opensAt: opensAtMs, closesAt: closesAtMs };
      props.setProperty("TEST_WINDOWS_JSON", JSON.stringify(winMap));
    }

    CacheService.getScriptCache().remove("keys_v1");
    return responseJson({ ok: true, keysCount: newRows.length, skipRoster: skipRoster });
  } finally {
    lock.releaseLock();
  }
}

function handlePublishResults_(payload) {
  if (!isValidToken_(payload.token)) {
    return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
  }
  const testId = String(payload.test_id || payload.scheduled_test_id || "").trim();
  if (!testId) return responseJson({ ok: false, error: "Missing test_id" });

  const published = payload.published !== false;
  const props = PropertiesService.getScriptProperties();
  let map = {};
  try { map = JSON.parse(props.getProperty("PUBLISHED_TESTS") || "{}"); } catch (e) { map = {}; }
  if (published) {
    map[testId] = new Date().toISOString();
  } else {
    delete map[testId];
  }
  props.setProperty("PUBLISHED_TESTS", JSON.stringify(map));
  CacheService.getScriptCache().remove("lb_" + testId);
  return responseJson({ ok: true, test_id: testId, published: published });
}

function isResultsPublished_(testId) {
  if (!testId) return false;
  const props = PropertiesService.getScriptProperties();
  try {
    const map = JSON.parse(props.getProperty("PUBLISHED_TESTS") || "{}");
    return Boolean(map[testId]);
  } catch (e) {
    return false;
  }
}

function getRosterEntries_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get("roster_v2");
  if (cached) return JSON.parse(cached);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TAB_ROSTER);
  if (!sheet || sheet.getLastRow() < 2) {
    cache.put("roster_v2", JSON.stringify([]), 60);
    return [];
  }

  const values = sheet.getDataRange().getValues();
  const entries = [];
  for (let i = 1; i < values.length; i++) {
    const activeVal = values[i][4];
    const isActive = activeVal === true || String(activeVal).toLowerCase() === "true" || activeVal === "";
    const parsed = parseCompositeIdentity_(values[i][0], values[i][1], values[i][2]);
    const name = normalizeName_(values[i][3]);
    if (isActive && parsed.cls && parsed.roll) {
      entries.push({ cls: parsed.cls, sec: parsed.sec, roll: parsed.roll, name: name });
    }
  }
  cache.put("roster_v2", JSON.stringify(entries), 60);
  return entries;
}

function isOnClassRoster_(studentClass, section, rollNo, studentName) {
  const entries = getRosterEntries_();
  if (entries.length === 0) return true; // Open mode when roster is empty

  const parsed = parseCompositeIdentity_(studentClass, section, rollNo);
  const n = normalizeName_(studentName);

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry.cls === parsed.cls && entry.sec === parsed.sec && entry.roll === parsed.roll) {
      if (!entry.name || !n || entry.name === n) {
        return true;
      }
    }
  }
  return false;
}

function getTestKeys_(testId) {
  const cache = CacheService.getScriptCache();
  let allKeys = null;
  const cached = cache.get("keys_v1");
  if (cached) {
    allKeys = JSON.parse(cached);
  } else {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(TAB_KEYS);
    allKeys = [];
    if (sheet && sheet.getLastRow() >= 2) {
      const values = sheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        const tid = String(values[i][0] || "").trim();
        if (!tid) continue;
        allKeys.push({
          testId: tid,
          questionIndex: Number(values[i][1] || 0),
          answer: Number(values[i][2] || 0),
          tolerance: Number(values[i][3] || 0),
          points: Number(values[i][4] || 1)
        });
      }
    }
    cache.put("keys_v1", JSON.stringify(allKeys), 300);
  }

  return allKeys.filter(function (k) { return k.testId === testId; });
}

function hasSubmittedTest_(testId, studentClass, section, rollNo) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TAB_SUBMISSIONS);
  if (!sheet || sheet.getLastRow() < 2) return false;
  return hasSubmittedInSheet_(sheet, testId, studentClass, section, rollNo);
}

function hasSubmittedInSheet_(sheet, testId, studentClass, section, rollNo) {
  const values = sheet.getDataRange().getValues();
  const target = parseCompositeIdentity_(studentClass, section, rollNo);

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][1] || "").trim() !== testId) continue;
    const rowId = parseCompositeIdentity_(values[i][4], values[i][5], values[i][6]);
    if (rowId.cls === target.cls && rowId.sec === target.sec && rowId.roll === target.roll) {
      return true;
    }
  }
  return false;
}

function getLeaderboard_(testId) {
  if (!testId) return [];
  const cache = CacheService.getScriptCache();
  const cacheKey = "lb_" + testId;
  const cached = cache.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TAB_SUBMISSIONS);
  if (!sheet || sheet.getLastRow() < 2) return [];

  const values = sheet.getDataRange().getValues();
  const seen = {};
  const attempts = [];

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][1] || "").trim() !== testId) continue;
    const rawTeacherGrade = String(values[i][10] || "").trim();
    const parsedTeacherGrade = parseFloat(rawTeacherGrade);
    const hasTeacherGrade = rawTeacherGrade !== "" && !isNaN(parsedTeacherGrade);
    const total = Number(values[i][8] || 0);
    if (!hasTeacherGrade && total <= 0) continue;

    const cls = String(values[i][4] || "").trim();
    const sec = String(values[i][5] || "").trim();
    const roll = String(values[i][6] || "").trim();
    const identity = normalizeClassSection_(cls) + "|" + normalizeClassSection_(sec) + "|" + normalizeRollNo_(roll);
    if (seen[identity]) continue;
    seen[identity] = true;

    attempts.push({
      roll_no: roll,
      class: cls,
      section: sec,
      score: hasTeacherGrade ? parsedTeacherGrade : Number(values[i][7] || 0),
      submitted_at: String(values[i][0] || "")
    });
  }

  attempts.sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return a.submitted_at.localeCompare(b.submitted_at);
  });

  const top10 = attempts.slice(0, 10).map(function (row, idx) {
    return {
      position: idx + 1,
      roll_no: row.roll_no,
      class: row.class,
      section: row.section,
      score: row.score
    };
  });

  cache.put(cacheKey, JSON.stringify(top10), 45);
  return top10;
}

function listScheduledSubmissions_(testId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TAB_SUBMISSIONS);
  if (!sheet || sheet.getLastRow() < 2) return [];

  const values = sheet.getDataRange().getValues();
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const tid = String(values[i][1] || "").trim();
    if (testId && tid !== testId) continue;
    let parsedAnswers = {};
    try { parsedAnswers = JSON.parse(String(values[i][9] || "{}")); } catch (e) {}
    rows.push({
      row_number: i + 1,
      submitted_at: String(values[i][0] || ""),
      scheduled_test_id: tid,
      subject_id: String(values[i][2] || ""),
      student_name: String(values[i][3] || ""),
      class: String(values[i][4] || ""),
      section: String(values[i][5] || ""),
      roll_no: String(values[i][6] || ""),
      numerical_score: Number(values[i][7] || 0),
      numerical_total: Number(values[i][8] || 0),
      answers: parsedAnswers,
      teacher_grade: String(values[i][10] || ""),
      teacher_remarks: String(values[i][11] || "")
    });
  }
  return rows;
}

function ensureTab_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#146b63");
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function normalizeClassSection_(val) {
  return String(val || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizeClass_(val) {
  const base = normalizeClassSection_(val);
  const numMatch = base.match(/\d+/);
  return numMatch ? numMatch[0] : base;
}

function normalizeName_(val) {
  return String(val || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizeRollNo_(val) {
  const cleaned = String(val || "").trim().replace(/\s+/g, "").toLowerCase();
  if (!cleaned) return "";
  if (/^0+$/.test(cleaned)) return "0";
  return cleaned.replace(/^0+/, "");
}

function parseCompositeIdentity_(rawClass, rawSection, rawRoll) {
  const rollStr = String(rawRoll || "").trim();
  const compMatch = rollStr.match(/^(\d+)\s*([a-zA-Z]+)\s*-\s*(\d+)$/);
  if (compMatch) {
    return {
      cls: normalizeClass_(compMatch[1]),
      sec: compMatch[2].toLowerCase(),
      roll: normalizeRollNo_(compMatch[3])
    };
  }
  return {
    cls: normalizeClass_(rawClass),
    sec: normalizeClassSection_(rawSection),
    roll: normalizeRollNo_(rawRoll)
  };
}

function responseJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
