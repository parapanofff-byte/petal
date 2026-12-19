import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import IcsPage from './components/IcsPage.jsx';
import { StoreProvider } from './lib/store.jsx';
import { initTelegram, applyTheme } from './lib/telegram.js';
import { parseIcsHash } from './lib/ics.js';
import { loadLocal, loadCloud, saveLocal } from './lib/storage.js';

initTelegram();
applyTheme();

const root = ReactDOM.createRoot(document.getElementById('root'));
const icsData = parseIcsHash(window.location.hash);

async function boot() {
  if (icsData) {
    root.render(<IcsPage data={icsData} />);
    return;
  }
  // Fresh device / cleared web-view storage → try the Telegram cloud backup first.
  if (!loadLocal()) {
    const fromCloud = await Promise.race([loadCloud(), new Promise((r) => setTimeout(() => r(null), 2500))]);
    if (fromCloud) saveLocal(fromCloud);
  }
  root.render(
    <React.StrictMode>
      <StoreProvider>
        <App />
      </StoreProvider>
    </React.StrictMode>,
  );
}

boot();
