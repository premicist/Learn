import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MoveToTop from './components/MoveToTop'
import ScrollToTop from './components/ScrollToTop'
import ErrorBoundary from './components/ErrorBoundary'

const Home = lazy(() => import('./pages/Home'))
const Subjects = lazy(() => import('./pages/Subjects'))
const LevelDetails = lazy(() => import('./pages/LevelDetails'))
const SubjectDetails = lazy(() => import('./pages/SubjectDetails'))
const Notes = lazy(() => import('./pages/Notes'))
const NotePage = lazy(() => import('./pages/NotePage'))
const Blogs = lazy(() => import('./pages/Blogs'))
const BlogPage = lazy(() => import('./pages/BlogPage'))
const Quizzes = lazy(() => import('./pages/Quizzes'))
const QuizPage = lazy(() => import('./pages/QuizPage'))
const PracticeSets = lazy(() => import('./pages/PracticeSets'))
const PracticeSetPage = lazy(() => import('./pages/PracticeSetPage'))
const ScheduledTestPage = lazy(() => import('./pages/ScheduledTestPage'))
const Videos = lazy(() => import('./pages/Videos'))
const VideoPage = lazy(() => import('./pages/VideoPage'))
const About = lazy(() => import('./pages/About'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'))
const EconomicsLabs = lazy(() => import('./pages/EconomicsLabs'))
const FormulasPage = lazy(() => import('./pages/FormulasPage'))
const CmsPage = lazy(() => import('./pages/CmsPage'))
const NotFound = lazy(() => import('./pages/NotFound'))
// Whiteboard loads lazily so the 2–4 MB Excalidraw bundle never blocks
// other pages. Lazy-load the inner canvas too so it renders in its own chunk.
const Whiteboard = lazy(() => import('./pages/Whiteboard'))

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <ErrorBoundary
          fallbackTitle="Page Encountered an Issue"
          fallbackMessage="We had trouble rendering this section. Please try refreshing or return to the previous page."
        >
          <Suspense fallback={<div className="route-loading" role="status">Loading page…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/subjects/:subjectId" element={<SubjectDetails />} />
              <Route path="/levels/:levelId" element={<LevelDetails />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/notes/:noteId" element={<NotePage />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:blogId" element={<BlogPage />} />
              <Route path="/quizzes" element={<Quizzes />} />
              <Route path="/quizzes/:quizId" element={<QuizPage />} />
              <Route path="/practice-sets" element={<PracticeSets section="all" />} />
              <Route path="/practice-sets/scheduled" element={<PracticeSets section="scheduled" />} />
              <Route path="/practice-sets/tests" element={<PracticeSets section="practice" />} />
              <Route path="/practice-sets/:practiceSetId" element={<PracticeSetPage />} />
              <Route path="/tests" element={<PracticeSets section="scheduled" />} />
              <Route path="/scheduled-tests/:scheduledTestId" element={<ScheduledTestPage />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/videos/:videoId" element={<VideoPage />} />
              <Route path="/labs" element={<EconomicsLabs />} />
              <Route path="/formulas" element={<FormulasPage />} />
              <Route path="/teacher" element={<TeacherDashboard />} />
              <Route path="/cms" element={<CmsPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/whiteboard" element={<Whiteboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <MoveToTop />
    </>
  )
}

export default App
