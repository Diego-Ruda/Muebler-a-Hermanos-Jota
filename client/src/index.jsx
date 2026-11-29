import { BrowserRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import App from './App';
import AuthAlerts from './components/AuthAlerts';
import { AlertsProvider } from './components/AlertsProvider';
import { AuthProvider } from './auth/AuthProvider';
import './App.css';
import './styles.css';

const root = createRoot(document.getElementById('root'));

root.render(
  <BrowserRouter>
    <AlertsProvider>
      <AuthProvider>
        <AuthAlerts />
        <App />
      </AuthProvider>
    </AlertsProvider>
  </BrowserRouter>
);
