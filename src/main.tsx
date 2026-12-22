import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './paper.css';
import App from './App';

const root = document.getElementById('root');
// getElementById voi palauttaa null, joten tarkistetaan ennen käyttöä.
if (!root) throw new Error('Elementtiä #root ei löytynyt.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker rekisteröidään vain tuotantoversiossa, jotta kehitys ei käytä välimuistia.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sovellus toimii ilman service workeriakin.
    });
  });
}
