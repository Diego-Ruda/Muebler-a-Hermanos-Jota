import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { House } from '@gravity-ui/icons';
import { useAlerts } from './AlertsProvider';
import { useAuth } from '../auth/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, role } = useAuth();
  const { showAlert } = useAlerts();
  const location = useLocation();
  const isDenied = Boolean(allowedRoles && !allowedRoles.includes(role));

  useEffect(() => {
    if (isAuthenticated && !isLoading && isDenied) {
      showAlert({
        severity: 'warning',
        title: 'Acceso denegado',
        message: 'No tenés permisos para acceder a esta sección.',
      });
    }
  }, [isAuthenticated, isLoading, isDenied, showAlert]);

  if (isLoading) {
    return (
      <main>
        <p className="producto-loading" role="status">
          Validando sesión…
        </p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isDenied) {
    return (
      <main>
        <section className="container access-denied" role="alert">
          <h1>Acceso denegado</h1>
          <p>No tienes permisos para acceder a esta sección.</p>
          <Link className="btn-primary button-with-icon" to="/">
            <House aria-hidden="true" />
            Volver al inicio
          </Link>
        </section>
      </main>
    );
  }

  return children;
}

export default ProtectedRoute;
