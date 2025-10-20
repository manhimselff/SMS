import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import About from './pages/About'
import ContactPage from './pages/ContactPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import StudentDashboard from './pages/StudentDashboard'
import Students from './pages/Students'
import Teachers from './pages/Teachers'
import Courses from './pages/Courses'
import Classes from './pages/Classes'
import Attendance from './pages/Attendance'
import Grades from './pages/Grades'
import Reports from './pages/Reports'
import Notifications from './pages/Notifications'
import Messages from './pages/Messages'
import Timetable from './pages/Timetable'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import AdminPanel from './pages/AdminPanel'
import AccountingDashboard from './pages/accounting/AccountingDashboard'
import Accounts from './pages/accounting/Accounts'
import Fees from './pages/accounting/Fees'
import Payments from './pages/accounting/Payments'
import Salaries from './pages/accounting/Salaries'
import FinancialReports from './pages/accounting/FinancialReports'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Old Dashboard (fallback) */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Role-based Protected Routes */}
          <Route 
            path="/dashboard/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/teacher" 
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard/student" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Phase 3: Core Module Routes */}
          <Route 
            path="/students" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                <Students />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/teachers" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Teachers />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/courses" 
            element={
              <ProtectedRoute>
                <Courses />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/classes" 
            element={
              <ProtectedRoute>
                <Classes />
              </ProtectedRoute>
            } 
          />
          
          {/* Phase 4: Attendance, Grades & Reports */}
          <Route 
            path="/attendance" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                <Attendance />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/grades" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                <Grades />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                <Reports />
              </ProtectedRoute>
            } 
          />
          
          {/* Phase 5: Notifications, Messages & Timetable */}
          <Route 
            path="/notifications" 
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/messages" 
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/timetable" 
            element={
              <ProtectedRoute>
                <Timetable />
              </ProtectedRoute>
            } 
          />
          
          {/* Phase 6: Profile, Settings & Admin Panel */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />

          {/* Phase 8: Accounting Routes */}
          <Route 
            path="/accounting/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <AccountingDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accounting/accounts" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <Accounts />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accounting/fees" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <Fees />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accounting/payments" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <Payments />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accounting/salaries" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <Salaries />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accounting/reports" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}>
                <FinancialReports />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </AuthProvider>
  )
}

export default App
