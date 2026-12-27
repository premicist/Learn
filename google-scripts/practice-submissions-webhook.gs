/**
 * Google Apps Script Webhook for Economics Practice Submissions (100% Google Drive + Sheets)
 *
 * Setup Instructions:
 * 1. Create a Google Sheet named e.g. "Economics Student Practice Submissions".
 * 2. Click "Extensions" -> "Apps Script", paste this entire file, and Save.
 * 3. In Project Settings -> Script Properties, add:
 *    - TEACHER_API_TOKEN = random 32+ character secret
 * 4. Click "Deploy" -> "Manage deployments" -> Edit -> "New version" -> "Deploy".
 * 5. Copy the Web App URL into .env:
 *    VITE_GOOGLE_SCRIPT_URL="https://script.google.com/macros/s/.../exec"
 */

const ROOT_FOLDER_NAME = "Economics Practice Submissions";
const ALLOWED_MIME_TYPES = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf"
};

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB decoded file limit
const GLOBAL_BURST_LIMIT = 25; // max 25 practice submissions per 2 minutes
const STUDENT_COOLDOWN_SECONDS = 300; // 1 submission per student per 5 minutes
const NAME_COOLDOWN_SECONDS = 120; // block same student_name rotating sections/rolls within 2 min

function sanitizeCell_(val) {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  if (/^[=+\-@]/.test(trimmed)) return "'" + trimmed;
  return trimmed;
}

function isAllowedPracticeSet_(practiceSetId) {
  if (!practiceSetId || !/^[a-z0-9][a-z0-9-]{2,79}$/.test(practiceSetId)) return false;
  const raw = PropertiesService.getScriptProperties().getProperty("ALLOWED_PRACTICE_IDS") || "";
  if (raw.trim()) {
    const allowed = raw.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    return allowed.indexOf(practiceSetId) !== -1;
  }
  return practiceSetId.indexOf("practice-") === 0;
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

    if (action === "list") {
      return responseJson({ ok: false, error: "Use POST for teacher actions" });
    }

    return responseJson({
      ok: true,
      status: "ok",
      service: "Economics Practice Submissions Webhook",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    Logger.log("doGet Error: " + err.toString());
    return responseJson({ ok: false, error: "Internal server error" });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return responseJson({ ok: false, error: "No post data received" });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = String(payload.action || "submit_practice").trim();

    // Action 1: Individual file upload (Image or PDF) — runs OUTSIDE LockService so uploads never block others
    if (action === "upload_file") {
      return handleFileUpload_(payload);
    }

    // Action 2: Teacher list submissions (POST + token)
    if (action === "list") {
      if (!isValidToken_(payload.token)) {
        return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
      }
      const rows = listPracticeSubmissions_({
        practiceSetId: String(payload.practiceSetId || "").trim(),
        studentClass: String(payload.class || "").trim(),
        section: String(payload.section || "").trim()
      });
      return responseJson({ ok: true, rows: rows });
    }

    // Action 3: Teacher grading update
    if (action === "grade_practice") {
      return handleGradePractice_(payload);
    }

    // Action 3: Final practice submission (supports both pre-uploaded URLs and legacy inline base64)
    return handleSubmitPractice_(payload);
  } catch (err) {
    Logger.log("Webhook Error: " + err.toString());
    return responseJson({ ok: false, error: "Internal server error" });
  }
}

function handleFileUpload_(payload) {
  const practiceSetId = String(payload.practice_set_id || "").trim();
  const qKey = String(payload.question_key || "q1").trim();
  const rollNo = String(payload.roll_no || "").trim();
  const studentName = String(payload.student_name || "Anonymous").trim();
  const mimeType = String(payload.file_mime || "image/jpeg").toLowerCase();
  const rawBase64 = String(payload.file_base64 || "");

  if (!isAllowedPracticeSet_(practiceSetId)) {
    return responseJson({ ok: false, error: "Invalid practice set ID" });
  }
  if (!rawBase64) {
    return responseJson({ ok: false, error: "Missing file data" });
  }

  const ext = ALLOWED_MIME_TYPES[mimeType] || (mimeType.indexOf("image/") === 0 ? "jpg" : null);
  if (!ext) {
    return responseJson({ ok: false, error: "Unsupported file type: " + mimeType });
  }

  const base64Data = rawBase64.replace(/^data:[^;]+;base64,/, "");
  if (base64Data.length > Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 16) {
    return responseJson({ ok: false, error: "File too large (max 2 MB)" });
  }

  // Basic per-(roll, question) rate limit: max 8 uploads per 10 minutes
  const cleanRoll = rollNo.replace(/[^a-zA-Z0-9_-]/g, "_") || "anon";
  const cache = CacheService.getScriptCache();
  const rateKey = "up_" + practiceSetId.slice(0, 30) + "_" + cleanRoll + "_" + qKey;
  const count = Number(cache.get(rateKey) || 0);
  if (count >= 8) {
    return responseJson({ ok: false, error: "Upload rate limit reached — please wait a few minutes" });
  }
  cache.put(rateKey, String(count + 1), 600);

  const decodedBytes = Utilities.base64Decode(base64Data);
  if (decodedBytes.length > MAX_UPLOAD_BYTES) {
    return responseJson({ ok: false, error: "File too large (max 2 MB)" });
  }

  const driveFolder = getOrCreateDriveFolder_(practiceSetId);
  const cleanName = studentName.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "student";
  const fileName = qKey + "_Roll" + cleanRoll + "_" + cleanName + "_" + Date.now() + "." + ext;

  const blob = Utilities.newBlob(decodedBytes, mimeType, fileName);
  const driveFile = driveFolder.createFile(blob);

  // Remove the line below if you only grade inside Google Sheets logged into your own Google account:
  driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return responseJson({
    ok: true,
    url: driveFile.getUrl(),
    fileId: driveFile.getId(),
    fileName: fileName
  });
}

function handleSubmitPractice_(payload) {
  const practiceSetId = String(payload.practice_set_id || "").trim();
  const subjectId = String(payload.subject_id || "").trim();
  const studentName = String(payload.student_name || "").trim();
  const studentClass = String(payload.class || "").trim();
  const studentSection = String(payload.section || "").trim();
  const rollNo = String(payload.roll_no || "").trim();

  if (!isAllowedPracticeSet_(practiceSetId) || !subjectId) {
    return responseJson({ ok: false, error: "Invalid practice set or subject ID" });
  }
  if (!studentName || !studentClass || !studentSection || !rollNo) {
    return responseJson({ ok: false, error: "Missing required student details" });
  }
  if (studentName.length > 80 || studentClass.length > 20 || studentSection.length > 20 || rollNo.length > 20) {
    return responseJson({ ok: false, error: "Invalid student field length" });
  }

  const answers = payload.answers || {};
  const questionKeys = Object.keys(answers).sort(sortQuestionKeys_);
  if (questionKeys.length === 0) {
    return responseJson({ ok: false, error: "Please answer at least one question before submitting" });
  }
  let hasContent = false;
  for (let i = 0; i < questionKeys.length; i++) {
    const val = answers[questionKeys[i]];
    if (typeof val === "object" && val !== null) {
      if (String(val.text || "").trim() || String(val.file_url || val.image_url || val.image_base64 || "").trim()) {
        hasContent = true;
        break;
      }
    } else if (val !== null && val !== undefined && String(val).trim() !== "") {
      hasContent = true;
      break;
    }
  }
  if (!hasContent) {
    return responseJson({ ok: false, error: "Please answer at least one question before submitting" });
  }

  // Anti-spam cooldown (per student & per name) & global flood circuit-breaker
  const cache = CacheService.getScriptCache();
  const globalKey = "p_global_burst";
  const globalCount = Number(cache.get(globalKey) || 0);
  if (globalCount >= GLOBAL_BURST_LIMIT) {
    return responseJson({ ok: false, error: "Too many submissions right now — please try again in a few minutes" });
  }
  const studentKey = (
    "p_cd_" +
    practiceSetId.slice(0, 25) +
    "_" +
    studentClass.toLowerCase().replace(/[^a-z0-9]/g, "") +
    "_" +
    studentSection.toLowerCase().replace(/[^a-z0-9]/g, "") +
    "_" +
    rollNo.toLowerCase().replace(/[^a-z0-9]/g, "")
  ).slice(0, 120);
  const nameKey = (
    "p_nm_" +
    practiceSetId.slice(0, 25) +
    "_" +
    studentName.toLowerCase().replace(/[^a-z0-9]/g, "")
  ).slice(0, 120);
  if (cache.get(studentKey) || cache.get(nameKey)) {
    return responseJson({ ok: false, error: "You already submitted recently. Please wait a few minutes before submitting again." });
  }
  cache.put(globalKey, String(globalCount + 1), 120);
  cache.put(studentKey, "1", STUDENT_COOLDOWN_SECONDS);
  cache.put(nameKey, "1", NAME_COOLDOWN_SECONDS);

  const numericalScore =
    payload.numerical_score !== undefined && payload.numerical_score !== null ? Number(payload.numerical_score) : "";
  const numericalTotal =
    payload.numerical_total !== undefined && payload.numerical_total !== null ? Number(payload.numerical_total) : "";

  // Process any inline legacy base64 outside the lock
  const processedAnswers = {};
  let driveFolder = null;

  for (let i = 0; i < questionKeys.length; i++) {
    const qKey = questionKeys[i];
    const ans = answers[qKey];

    if (typeof ans === "object" && ans !== null) {
      const textPart = String(ans.text || "").trim();
      let fileUrl = String(ans.file_url || ans.image_url || "").trim();

      if (!fileUrl && ans.image_base64) {
        const base64Data = String(ans.image_base64).replace(/^data:[^;]+;base64,/, "");
        if (base64Data.length > Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 16) {
          return responseJson({ ok: false, error: "Attached image too large (max 2 MB)" });
        }
        const decodedBytes = Utilities.base64Decode(base64Data);
        if (decodedBytes.length > MAX_UPLOAD_BYTES) {
          return responseJson({ ok: false, error: "Attached image too large (max 2 MB)" });
        }
        if (!driveFolder) driveFolder = getOrCreateDriveFolder_(practiceSetId);
        const mimeType = String(ans.image_mime || "image/jpeg");
        const ext = ALLOWED_MIME_TYPES[mimeType] || "jpg";
        const cleanRoll = rollNo.replace(/[^a-zA-Z0-9_-]/g, "_") || "anon";
        const cleanName = studentName.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
        const fileName = qKey + "_Roll" + cleanRoll + "_" + cleanName + "_" + Date.now() + "." + ext;
        const blob = Utilities.newBlob(decodedBytes, mimeType, fileName);
        const driveFile = driveFolder.createFile(blob);
        driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        fileUrl = driveFile.getUrl();
      }

      if (textPart && fileUrl) {
        processedAnswers[qKey] = sanitizeCell_(textPart) + "\n\n[Attachment]: " + fileUrl;
      } else if (fileUrl) {
        processedAnswers[qKey] = fileUrl;
      } else {
        processedAnswers[qKey] = sanitizeCell_(textPart) || "(No answer)";
      }
    } else {
      processedAnswers[qKey] = ans !== undefined && ans !== null ? sanitizeCell_(ans) : "(No answer)";
    }
  }

  // Acquire short ScriptLock ONLY for Sheet tab creation + appendRow
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return responseJson({ ok: false, error: "Server busy — please retry in a moment" });
  }

  try {
    const sheetResult = appendToGoogleSheet_({
      practiceSetId: practiceSetId,
      subjectId: subjectId,
      studentName: studentName,
      studentClass: studentClass,
      studentSection: studentSection,
      rollNo: rollNo,
      numericalScore: numericalScore,
      numericalTotal: numericalTotal,
      processedAnswers: processedAnswers,
      questionKeys: questionKeys
    });

    return responseJson({
      ok: true,
      message: "Submission saved to Google Drive & Google Sheets successfully",
      sheetRow: sheetResult.row
    });
  } finally {
    lock.releaseLock();
  }
}

function handleGradePractice_(payload) {
  if (!isValidToken_(payload.token)) {
    return responseJson({ ok: false, error: "Unauthorized: Invalid teacher access token" });
  }

  const practiceSetId = String(payload.practice_set_id || "").trim();
  const rowNumber = Number(payload.row_number || 0);
  const grade = String(payload.teacher_grade || "").trim();
  const remarks = String(payload.teacher_remarks || "").trim();

  if (!practiceSetId || rowNumber < 2) {
    return responseJson({ ok: false, error: "Invalid practice set or row number" });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return responseJson({ ok: false, error: "Server busy — please retry" });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(practiceSetId);
    if (!sheet || rowNumber > sheet.getLastRow()) {
      return responseJson({ ok: false, error: "Submission row not found" });
    }
    sheet.getRange(rowNumber, 8).setValue(grade);   // Col H: Teacher Total / Grade
    sheet.getRange(rowNumber, 9).setValue(remarks); // Col I: Teacher Remarks
    return responseJson({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function listPracticeSubmissions_(filter) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return [];

  const sheets = filter.practiceSetId
    ? [ss.getSheetByName(filter.practiceSetId)].filter(Boolean)
    : ss.getSheets();

  const rows = [];
  for (let s = 0; s < sheets.length; s++) {
    const sheet = sheets[s];
    const practiceSetId = sheet.getName();
    const values = sheet.getDataRange().getValues();
    if (values.length < 2) continue;

    const headers = values[0].map(function (h) { return String(h || "").trim(); });
    for (let r = 1; r < values.length; r++) {
      const row = values[r];
      const studentName = String(row[1] || "").trim();
      const studentClass = String(row[2] || "").trim();
      const studentSection = String(row[3] || "").trim();
      const rollNo = String(row[4] || "").trim();
      if (!studentName && !rollNo) continue;

      if (filter.studentClass && studentClass.toLowerCase() !== filter.studentClass.toLowerCase()) continue;
      if (filter.section && studentSection.toLowerCase() !== filter.section.toLowerCase()) continue;

      const rawScore = row[5];
      const rawTotal = row[6];
      const numScore = rawScore !== "" && rawScore !== "N/A" && !isNaN(Number(rawScore)) ? Number(rawScore) : null;
      const numTotal = rawTotal !== "" && rawTotal !== "N/A" && !isNaN(Number(rawTotal)) ? Number(rawTotal) : null;

      const answers = {};
      for (let c = 9; c < headers.length; c++) {
        const qKey = headers[c].toLowerCase();
        const cellVal = String(row[c] || "").trim();
        if (!cellVal) continue;

        const urlMatch = cellVal.match(/https:\/\/drive\.google\.com\/[^\s]+/);
        if (urlMatch) {
          const textOnly = cellVal
            .replace(/\n*\[(?:Attachment|Handwritten Sheet)\]:\s*https:\/\/drive\.google\.com\/[^\s]+/g, "")
            .replace(urlMatch[0], "")
            .trim();
          answers[qKey] = {
            text: textOnly || undefined,
            image_url: urlMatch[0]
          };
        } else {
          const asNum = Number(cellVal);
          answers[qKey] = !isNaN(asNum) && cellVal !== "" ? asNum : { text: cellVal };
        }
      }

      const ts = row[0] instanceof Date ? row[0].toISOString() : String(row[0] || "");
      rows.push({
        id: practiceSetId + "-row-" + (r + 1),
        row_number: r + 1,
        practice_set_id: practiceSetId,
        subject_id: "",
        student_name: studentName,
        class: studentClass,
        section: studentSection,
        roll_no: rollNo,
        answers: answers,
        numerical_score: numScore,
        numerical_total: numTotal,
        teacher_grade: String(row[7] || ""),
        teacher_remarks: String(row[8] || ""),
        submitted_at: ts
      });
    }
  }

  rows.sort(function (a, b) {
    return String(b.submitted_at).localeCompare(String(a.submitted_at));
  });
  return rows;
}

function getOrCreateDriveFolder_(practiceSetId) {
  let rootFolder;
  const rootFolders = DriveApp.getFoldersByName(ROOT_FOLDER_NAME);
  rootFolder = rootFolders.hasNext() ? rootFolders.next() : DriveApp.createFolder(ROOT_FOLDER_NAME);

  const subFolders = rootFolder.getFoldersByName(practiceSetId);
  return subFolders.hasNext() ? subFolders.next() : rootFolder.createFolder(practiceSetId);
}

function appendToGoogleSheet_(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create("Economics Student Practice Submissions");
  let sheet = ss.getSheetByName(data.practiceSetId);

  if (!sheet) {
    sheet = ss.insertSheet(data.practiceSetId);
    const headers = [
      "Timestamp",
      "Student Name",
      "Class",
      "Section",
      "Roll No",
      "Auto Numerical Score",
      "Numerical Total",
      "Teacher Total / Grade",
      "Teacher Remarks"
    ];
    for (let i = 0; i < data.questionKeys.length; i++) {
      headers.push(data.questionKeys[i].toUpperCase());
    }
    sheet.appendRow(headers);

    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#146b63");
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
    headerRange.setFontFamily("Arial");
    sheet.setFrozenRows(1);

    // Resize columns only once on sheet creation (never per submission)
    for (let col = 1; col <= Math.min(headers.length, 15); col++) {
      sheet.autoResizeColumn(col);
    }
  }

  const timestampStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+5:45", "yyyy-MM-dd HH:mm:ss");
  const rowData = [
    timestampStr,
    sanitizeCell_(data.studentName),
    sanitizeCell_(data.studentClass),
    sanitizeCell_(data.studentSection),
    sanitizeCell_(data.rollNo),
    data.numericalScore !== "" ? data.numericalScore : "N/A",
    data.numericalTotal !== "" ? data.numericalTotal : "N/A",
    "",
    ""
  ];

  for (let i = 0; i < data.questionKeys.length; i++) {
    const val = data.processedAnswers[data.questionKeys[i]];
    rowData.push(val !== undefined && val !== null ? val : "");
  }

  sheet.appendRow(rowData);
  return { row: sheet.getLastRow() };
}

function sortQuestionKeys_(a, b) {
  const numA = parseInt(a.replace(/[^0-9]/g, ""), 10) || 0;
  const numB = parseInt(b.replace(/[^0-9]/g, ""), 10) || 0;
  return numA - numB;
}

function responseJson(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
