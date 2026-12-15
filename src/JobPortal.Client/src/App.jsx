import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import CandidateDashboardPage from './pages/CandidateDashboardPage'
import EmployerDashboardPage from './pages/EmployerDashboardPage'
import HomePage from './pages/HomePage'
import JobsPage from './pages/JobsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import JobDetailsPage from './pages/JobDetailsPage'
import CandidateProfilePage from './pages/CandidateProfilePage'
import CandidateApplicationsPage from './pages/CandidateApplicationsPage'
import EmployerCompanyPage from './pages/EmployerCompanyPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/candidate"
          element={
            <ProtectedRoute allowedRole="Candidate">
              <CandidateDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate/profile"
          element={
            <ProtectedRoute allowedRole="Candidate">
              <CandidateProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate/applications"
          element={
            <ProtectedRoute allowedRole="Candidate">
              <CandidateApplicationsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employer"
          element={
            <ProtectedRoute allowedRole="Employer">
              <EmployerDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employer/company"
          element={
            <ProtectedRoute allowedRole="Employer">
              <EmployerCompanyPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App