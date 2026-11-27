import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MatchesPage from './pages/MatchesPage';
import MatchDetailPage from './pages/MatchDetailPage';
import HostMatchPage from './pages/HostMatchPage';
import PlayersPage from './pages/PlayersPage';
import PlayerProfilePage from './pages/PlayerProfilePage';
import ProfilePage from './pages/ProfilePage';
import MyMatchesPage from './pages/MyMatchesPage';

// ─── Route Guards ────────────────────────────────────────────────────────────

/** Blocks access for unauthenticated users → redirects to /login */
const ProtectedRoute = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) return <AppLoader />;
  return user ? children : <Navigate to="/login" replace />;
};

/** Blocks access for already-logged-in users → redirects to /matches */
const GuestRoute = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) return <AppLoader />;
  return user ? <Navigate to="/matches" replace /> : children;
};

// ─── Full-screen loader shown while verifying session ────────────────────────
const AppLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '100vh', background: 'var(--bg-primary, #080c14)',
    flexDirection: 'column', gap: '1rem',
  }}>
    <span style={{ fontSize: '2.5rem' }}>⚽</span>
    <span className="spinner" style={{ width: 36, height: 36 }} />
    <p style={{ color: 'var(--text-muted, #8899aa)', fontFamily: 'Inter, sans-serif' }}>
      Loading KickConnect…
    </p>
  </div>
);

// ─── App Content ─────────────────────────────────────────────────────────────
const AppContent = () => {
  const { authLoading } = useAuth();

  // Keep the navbar mounted but show a loader for the page area while verifying
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />

        {/* Guest-only routes — redirect logged-in users to /matches */}
        <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

        {/* Public routes */}
        <Route path="/matches"     element={<MatchesPage />} />
        <Route path="/matches/:id" element={<MatchDetailPage />} />
        <Route path="/players"     element={<PlayersPage />} />
        <Route path="/players/:id" element={<PlayerProfilePage />} />

        {/* Protected routes */}
        <Route path="/host"       element={<ProtectedRoute><HostMatchPage /></ProtectedRoute>} />
        <Route path="/profile"    element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/my-matches" element={<ProtectedRoute><MyMatchesPage /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#172236',
            color: '#f0f4ff',
            border: '1px solid rgba(0, 230, 118, 0.2)',
            fontFamily: "'Inter', sans-serif",
            fontSize: '0.9rem',
            borderRadius: '12px',
          },
          success: {
            iconTheme: { primary: '#00e676', secondary: '#080c14' },
          },
          error: {
            iconTheme: { primary: '#ff3d57', secondary: '#fff' },
          },
        }}
      />
    </AuthProvider>
  );
};

export default App;
