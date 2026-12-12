import Seo from '../components/Seo'

function PrivacyPolicy() {
  return (
    <section>
      <Seo
        title="Privacy Policy | Classroom LMS & Prem Pokhrel ECON"
        description="Privacy policy for the Classroom LMS Android app and prempokhrel.com.np learning resources."
      />
      <span className="eyebrow">Legal &amp; Data Protection</span>
      <h2>Privacy Policy</h2>
      <p>
        <strong>Effective Date:</strong> December 12, 2026
      </p>
      <p>
        This Privacy Policy explains how <strong>Classroom LMS</strong> (Android application,
        package <code>com.aistudio.classroomlms.kxpyv</code>) and{' '}
        <strong>Prem Pokhrel ECON</strong> (<code>prempokhrel.com.np</code>) handle data.
      </p>

      <h3>1. Offline-First Local Storage (Classroom LMS)</h3>
      <p>
        Classroom LMS is designed to work offline. Classrooms, student rosters, attendance records,
        assignments, grades, exam marks, discipline logs, lesson plans, and daily diaries are stored
        locally on the teacher&apos;s device inside an <strong>encrypted SQLCipher database</strong>.
        Android cloud backup and device-to-device transfer are explicitly disabled for the database,
        student photos, settings, and exported reports.
      </p>

      <h3>2. On-Device Facial Recognition &amp; Biometric Data</h3>
      <p>
        When a teacher chooses to use Face Attendance, camera frames are processed{' '}
        <strong>strictly on the device</strong> using ML Kit Face Detection and a local TensorFlow
        Lite model to match enrolled student portraits.
      </p>
      <ul>
        <li>
          Facial recognition templates (embeddings) are stored only inside the encrypted local
          database on the device.
        </li>
        <li>
          Templates are <strong>never uploaded</strong> to any server, never shared with third
          parties, and <strong>never included</strong> in exported JSON backups.
        </li>
        <li>
          Teachers can permanently delete all facial recognition templates at any time in{' '}
          <strong>Settings → Security &amp; Student Data Privacy → Delete Face Data</strong>.
        </li>
        <li>
          Deleting a student or classroom automatically deletes their stored portrait photo and
          associated face template.
        </li>
      </ul>

      <h3>3. Optional Google Sign-In &amp; Sync</h3>
      <p>
        If a teacher voluntarily signs in with Google, Classroom LMS uses OAuth access only to sync
        data with spreadsheets chosen by that teacher in their own Google Drive / Google Sheets
        account. The developer does not receive, collect, or store copies of those spreadsheets.
      </p>

      <h3>4. Optional Web Exam Sync</h3>
      <p>
        Teachers who connect Classroom LMS to their own Google Apps Script webhooks configure their
        own Web App URLs and secret API tokens. Tokens are encrypted on-device using the Android
        Keystore and sent over HTTPS <code>POST</code> requests directly to the configured endpoint.
      </p>

      <h3>5. Permissions Used</h3>
      <ul>
        <li>
          <strong>Camera:</strong> Used solely for optional on-device Face Attendance scanning.
        </li>
        <li>
          <strong>Notifications &amp; Exact Alarms:</strong> Used for optional lesson-plan reminders
          and update alerts.
        </li>
        <li>
          <strong>Biometric / Device Credential:</strong> Used locally to lock/unlock the app when
          enabled by the teacher.
        </li>
        <li>
          <strong>Internet:</strong> Used only for optional Google Sheets sync, Web Exam sync, and
          checking for app updates.
        </li>
      </ul>

      <h3>6. JSON Backups &amp; PDF Reports</h3>
      <p>
        Classroom LMS allows teachers to export JSON backups and PDF reports to a location they
        choose. Exported files leave the encrypted app database, so teachers are responsible for
        storing and sharing them securely in accordance with their school&apos;s policies.
      </p>

      <h3>7. Children&apos;s &amp; Student Privacy</h3>
      <p>
        Classroom LMS is a teacher productivity tool and is not marketed directly to children.
        Schools and teachers are responsible for obtaining any required institutional or guardian
        permissions before entering student records, portrait photos, or using Face Attendance.
      </p>

      <h3>8. Website Data (prempokhrel.com.np)</h3>
      <p>
        This website stores study preferences (such as theme, bookmarks, and lesson progress)
        locally in your browser. When students voluntarily submit practice work or scheduled tests,
        submitted details and answers are transmitted directly to the teacher&apos;s configured
        Google Sheets / Google Drive webhook for grading.
      </p>

      <h3>9. Data Deletion &amp; Contact</h3>
      <p>
        Because Classroom LMS stores data locally on the teacher&apos;s device, uninstalling the app
        or clearing app storage removes all local records, photos, and biometric templates. For
        privacy questions or requests regarding submissions sent through{' '}
        <code>prempokhrel.com.np</code>, please use the contact form linked on the{' '}
        <a href="https://forms.gle/fwU1Fyxs3RKVEHxT7" target="_blank" rel="noopener noreferrer">
          About page
        </a>
        .
      </p>
    </section>
  )
}

export default PrivacyPolicy
