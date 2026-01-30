
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Registro de SW más permisivo para forzar la detección de PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Intentamos cargar el SW; si falla por no estar en HTTPS o entorno local, no bloqueamos la app
    navigator.serviceWorker.register('./sw.js').catch(() => {
      console.log('SW no disponible en este entorno.');
    });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
