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
      return responseJson({
        ok: true,
        published: isResultsPublished_(testId),
        rows: getLeaderboard_(testId)
      });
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
    return responseJson({ ok: false, error: err.toString() });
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

    if (action === "sync_roster") {
      return handleSyncRoster_(payload);
    }

    if (action === "grade_test") {
      return handleGradeTest_(payload);
    }

    if (action === "publish_results") {
      return handlePublishResults_(payload);
    }

    return responseJson({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    Logger.log("Scheduled doPost Error: " + err.toString());
    return responseJson({ ok: false, error: err.toString() });
  }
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

  // 1. Check roster (uses 60s ScriptCache)
  if (!isOnClassRoster_(studentClass, studentSection, rollNo, studentName)) {
    return responseJson({ ok: true, reason: "not_on_roster" });
  }

  // 2. Server-side grading if Test_Keys exist for this testId (otherwise use client score)
  const keys = getTestKeys_(testId);
  let score = Number(payload.numerical_score || 0);
  let total = Number(payload.numerical_total || 0);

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
      testId,
      subjectId,
      studentName,
      studentClass,
      studentSection,
      rollNo,
      score,
      total,
      JSON.stringify(answers),
      "",
      ""
    ]);

    // Invalidate leaderboard cache for this test
    CacheService.getScriptCache().remove("lb_" + testId);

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
