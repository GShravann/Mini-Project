import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import BloodReportPage from './pages/BloodReportPage';
import SymptomPage from './pages/SymptomPage';
import UltrasoundPage from './pages/UltrasoundPage';
import ResultsPage from './pages/ResultsPage';
import EducationPage from './pages/EducationPage';
import DoctorsPage from './pages/DoctorsPage';
import NotificationsPage from './pages/NotificationsPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';

function ProtectedRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#D63384] to-[#6F42C1]">
        <div className="text-center text-white">
          <div className="text-5xl mb-4 animate-bounce">🩺</div>
          <p className="font-semibold text-lg">Ova AI</p>
          <p className="text-sm text-white/75 mt-1">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <AppProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/"               element={<HomePage />} />
          <Route path="/blood-report"   element={<BloodReportPage />} />
          <Route path="/symptoms"       element={<SymptomPage />} />
          <Route path="/ultrasound"     element={<UltrasoundPage />} />
          <Route path="/results"        element={<ResultsPage />} />
          <Route path="/education"      element={<EducationPage />} />
          <Route path="/doctors"        element={<DoctorsPage />} />
          <Route path="/notifications"  element={<NotificationsPage />} />
          <Route path="/chat"           element={<ChatPage />} />
          <Route path="/profile"        element={<ProfilePage />} />
          <Route path="*"               element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <ProtectedRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: '#1f2937', color: '#fff', fontSize: '13px', borderRadius: '12px' },
            success: { iconTheme: { primary: '#D63384', secondary: '#fff' } },
          }}
        />
      </HashRouter>
    </AuthProvider>
  );
}
