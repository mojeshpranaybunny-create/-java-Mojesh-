import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';

// Student Pages
import HomePage from './pages/HomePage';
import YearPage from './pages/YearPage';
import BranchPage from './pages/BranchPage';
import SubjectPage from './pages/SubjectPage';
import UnitPage from './pages/UnitPage';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/year/:yearId" element={<YearPage />} />
          <Route path="/branch/:branchId" element={<BranchPage />} />
          <Route path="/subject/:subjectId" element={<SubjectPage />} />
          <Route path="/unit/:unitId" element={<UnitPage />} />
          
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Routes>
        <Toaster position="top-center" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;