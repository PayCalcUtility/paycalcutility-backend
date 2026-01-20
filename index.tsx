import * as React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } frm './contexts/AuthContext';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Target container 'root' not found in the DOM.");
}

try {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </AuthProvider>
    </React.StrictMode>
  );
  
  // Signal that initialization completed
  window.dispatchEvent(new CustomEvent('paycalc:mounted'));
} catch (error) {
  console.error("Critical Error during React hydration:", error);
  rootElement.innerHTML = `
    <div style="height: 100vh; display: flex; align-items: center; justify-content: center; background: #0f172a; color: white; font-family: sans-serif; text-align: center; padding: 20px;">
      <div>
        <h1 style="font-size: 20px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em;">Boot Sequence Failed</h1>
        <p style="color: #64748b; font-size: 12px; margin-top: 10px;">The logic engine could not be initialized. Check console for details.</p>
      </div>
    </div>
  `;
}