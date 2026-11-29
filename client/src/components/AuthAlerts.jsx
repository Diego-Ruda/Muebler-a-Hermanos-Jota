import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useAlerts } from './AlertsProvider';

function AuthAlerts() {
  const {
    authError,
    isAuthenticated,
    isLoading,
    justLoggedOut,
    sessionExpired,
    clearAuthNotice,
  } = useAuth();
  const { showAlert } = useAlerts();
  const location = useLocation();
  const handledNoticeRef = useRef('');

  useEffect(() => {
    if (isAuthenticated) {
      handledNoticeRef.current = '';
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    let notice;

    if (sessionExpired) {
      notice = {
        key: 'session-expired',
        severity: 'warning',
        title: 'Sesión expirada',
        message: (
          <>
            Iniciá sesión nuevamente para continuar.{' '}
            <Link to="/login">Ir a iniciar sesión</Link>
          </>
        ),
        persistent: true,
      };
    } else if (justLoggedOut) {
      notice = {
        key: 'logged-out',
        severity: 'success',
        title: 'Sesión cerrada',
        message: 'Cerraste sesión correctamente.',
      };
    } else if (authError) {
      notice = {
        key: 'auth-error',
        severity: 'error',
        title: 'No pudimos validar tu sesión',
        message: authError,
      };
    } else if (location.pathname === '/login' && location.state?.from) {
      notice = {
        key: 'login-required',
        severity: 'info',
        title: 'Iniciá sesión para continuar',
        message: 'Necesitás una cuenta para acceder a esa sección.',
      };
    }

    if (!notice || handledNoticeRef.current === notice.key) {
      return;
    }

    handledNoticeRef.current = notice.key;
    showAlert(notice);
    clearAuthNotice();
  }, [
    authError,
    clearAuthNotice,
    isLoading,
    justLoggedOut,
    location.pathname,
    location.state,
    sessionExpired,
    showAlert,
  ]);

  return null;
}

export default AuthAlerts;
