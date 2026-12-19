import { useCallback, useEffect, useState } from 'react';
import { useStore } from './lib/store.jsx';
import { applyTheme, haptic, onThemeChange } from './lib/telegram.js';
import Dashboard from './components/Dashboard.jsx';
import CalendarView from './components/CalendarView.jsx';
import SymptomModal from './components/SymptomModal.jsx';
import PartnerGuide from './components/PartnerGuide.jsx';
import Onboarding from './components/Onboarding.jsx';
import Settings from './components/Settings.jsx';
import PartnerHome from './components/PartnerHome.jsx';

const TABS = [
  { id: 'today', icon: '🌸', key: 'navToday' },
  { id: 'calendar', icon: '📅', key: 'navCalendar' },
  { id: 'partner', icon: '💌', key: 'navPartner' },
  { id: 'settings', icon: '⚙️', key: 'navSettings' },
];

function BottomNav({ tab, setTab }) {
  const { t } = useStore();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md">
        {TABS.map((x) => (
          <button key={x.id} type="button"
            onClick={() => { haptic.select(); setTab(x.id); window.scrollTo(0, 0); }}
            className={`flex flex-1 flex-col items-center gap-0.5 pt-2 text-[11px] font-bold transition ${tab === x.id ? 'text-rose' : 'text-muted'}`}>
            <span className={`text-xl transition ${tab === x.id ? 'scale-110' : 'grayscale opacity-70'}`}>{x.icon}</span>
            {t(x.key)}
          </button>
        ))}
      </div>
    </nav>
  );
}

function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div key={toast.id} className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4 animate-pop">
      <div className={`rounded-full px-5 py-3 text-sm font-extrabold shadow-soft ${toast.tone === 'warn' ? 'bg-peach text-ink' : 'bg-ink text-bg'}`}>{toast.text}</div>
    </div>
  );
}

export default function App() {
  const { state, lang } = useStore();
  const [tab, setTab] = useState('today');
  const [openDay, setOpenDay] = useState(null);

  useEffect(() => {
    applyTheme();
    return onThemeChange(applyTheme);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const closeDay = useCallback(() => setOpenDay(null), []);

  if (!state.onboarded || !state.settings.role) return <Onboarding />;
  if (state.settings.role === 'partner') return <><PartnerHome /><Toast /></>;

  return (
    <div className="mx-auto min-h-full max-w-md px-4 pb-24">
      {tab === 'today' && <Dashboard onOpenDay={setOpenDay} onNav={setTab} />}
      {tab === 'calendar' && <CalendarView onOpenDay={setOpenDay} />}
      {tab === 'partner' && <PartnerGuide />}
      {tab === 'settings' && <Settings />}
      <BottomNav tab={tab} setTab={setTab} />
      <SymptomModal date={openDay} onClose={closeDay} />
      <Toast />
    </div>
  );
}
