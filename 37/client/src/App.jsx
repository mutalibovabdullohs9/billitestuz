import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminTests from './pages/AdminTests';
import AdminTestDetails from './pages/AdminTestDetails';
import AdminStudents from './pages/AdminStudents';
import AdminTeachers from './pages/AdminTeachers';
import AdminStudentProfile from './pages/AdminStudentProfile';
import AdminClasses from './pages/AdminClasses';
import AdminParents from './pages/AdminParents';
import AdminResults from './pages/AdminResults';
import AdminSettings from './pages/AdminSettings';
import StudentDashboard from './pages/StudentDashboard';
import TakeTest from './pages/TakeTest';
import StudentProfile from './pages/StudentProfile';

// Placeholder components for missing pages
const HomeRedirect = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return <Navigate to="/login" />;
    if (user.role === 'admin') return <Navigate to="/admin/tests" />;
    return <Navigate to="/student/dashboard" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} />}>
             <Route path="" element={<Outlet />}>
             <Route path="tests" element={<AdminTests />} />
             <Route path="test/:id" element={<AdminTestDetails />} />
             <Route path="students" element={<AdminStudents />} />
             <Route path="teachers" element={<AdminTeachers />} />
             <Route path="student/:id" element={<AdminStudentProfile />} />
             <Route path="classes" element={<AdminClasses />} />
             <Route path="parents" element={<AdminParents />} />
             <Route path="results" element={<AdminResults />} />
             <Route path="settings" element={<AdminSettings />} />
             </Route>
          </Route>

          <Route path="/student" element={<ProtectedRoute allowedRoles={['student', 'parent', 'teacher']} />}>
             <Route path="" element={<Outlet />}>
             <Route path="dashboard" element={<StudentDashboard />} />
             <Route path="test/:testId" element={<TakeTest />} />
             <Route path="profile" element={<StudentProfile />} />
             </Route>
          </Route>

          <Route path="/" element={<HomeRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
