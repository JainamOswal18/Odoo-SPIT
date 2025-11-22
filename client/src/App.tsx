import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LenisProvider } from './components/LenisProvider';
import { MainLayout } from './components/layout/MainLayout';
import { AuthPage } from './pages/auth/AuthPage';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Receipts } from './pages/Receipts';
import { Deliveries } from './pages/Deliveries';
import { Transfers } from './pages/Transfers';
import { Adjustments } from './pages/Adjustments';
import { MoveHistory } from './pages/MoveHistory';
import { Settings } from './pages/Settings';
import { Profile } from './pages/Profile';
import { Spinner } from './components/ui/Spinner';
import { hasPermission } from './utils/permissions';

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

// Route that requires specific permission
interface ManagerRouteProps {
  children: React.ReactNode;
  permission: string;
}

const ManagerRoute: React.FC<ManagerRouteProps> = ({ children, permission }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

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

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Check if user has the required permission
  const hasRequiredPermission = hasPermission(user?.role, permission as keyof ReturnType<typeof import('./utils/permissions').getPermissions>);

  if (!hasRequiredPermission) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LenisProvider>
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
                <Products />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/receipts" element={
            <ProtectedRoute>
              <MainLayout>
                <Receipts />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/deliveries" element={
            <ProtectedRoute>
              <MainLayout>
                <Deliveries />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/transfers" element={
            <ProtectedRoute>
              <MainLayout>
                <Transfers />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/adjustments" element={
            <ManagerRoute permission="canAdjustStock">
              <MainLayout>
                <Adjustments />
              </MainLayout>
            </ManagerRoute>
          } />

          <Route path="/move-history" element={
            <ProtectedRoute>
              <MainLayout>
                <MoveHistory />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ManagerRoute permission="canAccessSettings">
              <MainLayout>
                <Settings />
              </MainLayout>
            </ManagerRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <MainLayout>
                <Profile />
              </MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
        </LenisProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

