import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const AuthGuard = ({ children, requiredRole, requireAuth = true }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Se requer autenticação e usuário não está logado
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/cadastro" state={{ from: location }} replace />;
  }

  // Se não requer autenticação e usuário está logado, redirecionar para dashboard apropriado
  if (!requireAuth && isAuthenticated) {
    const dashboardRoutes = {
      client: '/clientdashboard',
      cleaner: '/cleanerdashboard',
      admin: '/admindashboard'
    };
    return <Navigate to={dashboardRoutes[user.user_type] || '/'} replace />;
  }

  // Verificar permissões específicas
  if (requiredRole && user?.user_type !== requiredRole) {
    // Redirecionar para dashboard apropriado se não tem permissão
    const dashboardRoutes = {
      client: '/clientdashboard',
      cleaner: '/cleanerdashboard',
      admin: '/admindashboard'
    };
    return <Navigate to={dashboardRoutes[user?.user_type] || '/'} replace />;
  }

  return children;
};

// Componentes específicos para cada tipo de usuário
export const ClientGuard = ({ children }) => (
  <AuthGuard requiredRole="client">{children}</AuthGuard>
);

export const CleanerGuard = ({ children }) => (
  <AuthGuard requiredRole="cleaner">{children}</AuthGuard>
);

export const AdminGuard = ({ children }) => (
  <AuthGuard requiredRole="admin">{children}</AuthGuard>
);

export const GuestGuard = ({ children }) => (
  <AuthGuard requireAuth={false}>{children}</AuthGuard>
);

export default AuthGuard;