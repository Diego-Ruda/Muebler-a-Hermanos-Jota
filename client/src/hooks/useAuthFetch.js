import { useCallback } from 'react';
import { getAuthHeaders } from '../config/api';
import { useAuth } from '../auth/AuthContext';
import { useAlerts } from '../components/AlertsProvider';

export function useAuthFetch() {
  const { token, markSessionExpired } = useAuth();
  const { showAlert } = useAlerts();

  return useCallback(
    async (url, options = {}) => {
      const headers = { ...getAuthHeaders(token), ...options.headers };

      if (
        options.body &&
        !(options.body instanceof FormData) &&
        !headers['Content-Type']
      ) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => null);

      if (response.status === 401) {
        markSessionExpired();
        const error = new Error(data?.mensaje || 'Sesión expirada.');
        error.status = 401;
        error.authHandled = true;
        throw error;
      }

      if (response.status === 403) {
        const message =
          data?.mensaje || 'No tenés permisos para realizar esta acción.';
        showAlert({
          severity: 'warning',
          title: 'Acceso denegado',
          message,
        });
        const error = new Error(message);
        error.status = 403;
        error.authHandled = true;
        throw error;
      }

      if (!response.ok) {
        const details = Array.isArray(data?.errores)
          ? data.errores.join('. ')
          : '';
        const message = details
          ? `${data?.mensaje || 'No se pudo completar la solicitud.'}: ${details}`
          : data?.mensaje ||
            `No se pudo completar la solicitud (${response.status}).`;
        const error = new Error(message);
        error.status = response.status;
        throw error;
      }

      return data;
    },
    [markSessionExpired, showAlert, token]
  );
}
