import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MainLayout } from './components/layout/MainLayout';
import { AuthPage } from './pages/auth/AuthPage';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Spinner } from './components/ui/Spinner';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <Spinner size="large" />
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <Spinner size="large" />
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/dashboard" /> : <>{children}</>;
};

const ComingSoon: React.FC<{ title: string }> = ({ title }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '60vh',
      gap: '1rem'
    }}>
      <h1 style={{ fontSize: '2rem', color: 'var(--color-text-primary)' }}>{title}</h1>
      <p style={{ color: 'var(--color-text-secondary)' }}>This feature is coming soon</p>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={
            <PublicRoute>
              <AuthPage initialMode="login" />
            </PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute>
              <AuthPage initialMode="signup" />
            </PublicRoute>
          } />
          <Route path="/forgot-password" element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/products" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Products" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/receipts" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Receipts" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/deliveries" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Deliveries" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/transfers" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Internal Transfers" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/adjustments" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Inventory Adjustments" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/move-history" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Move History" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="Settings" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <MainLayout>
                <ComingSoon title="My Profile" />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

