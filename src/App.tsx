import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { DataProvider } from './components/DataProvider'
import { AppShell } from './components/layout/AppShell'
import { ToastContainer } from './components/ui/Toast'
import { SplashPage } from './pages/SplashPage'
import { HomePage } from './pages/HomePage'
import { QuestionBankPage } from './pages/QuestionBankPage'
import { QuestionEditorPage } from './pages/QuestionEditorPage'
import { ExamListPage } from './pages/ExamListPage'
import { ExamBuilderPage } from './pages/ExamBuilderPage'
import { ExamSessionPage } from './pages/ExamSessionPage'
import { ResultPage } from './pages/ResultPage'
import { HistoryPage } from './pages/HistoryPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { ReviewPage } from './pages/ReviewPage'
import { useModeStore } from './store/modeStore'

function AppRoutes() {
  const mode = useModeStore((s) => s.mode)

  return (
    <AnimatePresence mode="wait">
      {mode === null ? (
        <SplashPage key="splash" />
      ) : (
        <DataProvider key="app">
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/questions" element={<QuestionBankPage />} />
              <Route path="/questions/new" element={<QuestionEditorPage />} />
              <Route path="/questions/:id/edit" element={<QuestionEditorPage />} />
              <Route path="/exams" element={<ExamListPage />} />
              <Route path="/exams/new" element={<ExamBuilderPage />} />
              <Route path="/exams/:id/edit" element={<ExamBuilderPage />} />
              <Route path="/exams/:id/solve" element={<ExamSessionPage />} />
              <Route path="/results/:id" element={<ResultPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/review" element={<ReviewPage />} />
            </Route>
          </Routes>
        </DataProvider>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastContainer />
    </BrowserRouter>
  )
}
