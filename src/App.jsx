import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './shared/context/ThemeContext.jsx';
import { ToastProvider } from './shared/context/ToastContext.jsx';
import { AuthProvider } from './features/auth/context/AuthContext.jsx';
import Navbar from './shared/components/Navbar.jsx';
import FeedPage from './features/posts/pages/FeedPage.jsx';
import LoginPage from './features/auth/pages/LoginPage.jsx';
import SignupPage from './features/auth/pages/SignupPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="app-shell">
              <Navbar />
              <main className="main-container">
                <Routes>
                  <Route path="/" element={<FeedPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
