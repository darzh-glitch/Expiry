import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import  CreatorDashboard  from './pages/CreatorDashboard';
import  TrackerDashboard  from './pages/TrackerDashboard';
import { Scanner } from './pages/Scanner';
import { StatusBar, Style } from '@capacitor/status-bar';

function App() {
  useEffect(() => {
    // Configure the status bar only after WebView is ready
    const configureStatusBar = async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: false }); // Prevents content from going under status bar
        await StatusBar.setStyle({ style: Style.Light }); // Light or Dark depending on theme
      } catch (err) {
        console.warn('StatusBar plugin not available in web environment:', err);
      }
    };

    configureStatusBar();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/creator/dashboard"
            element={
              <ProtectedRoute>
                <CreatorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/tracker/dashboard"
            element={
              <ProtectedRoute>
                <TrackerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/tracker/scanner"
            element={
              <ProtectedRoute>
                <Scanner />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
