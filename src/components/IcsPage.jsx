import { useEffect } from 'react';
import { buildIcs } from '../lib/ics.js';
import { downloadText } from '../lib/storage.js';
import { fmtDate, makeT } from '../lib/i18n.js';

/**
 * Shown when the app is opened in the system browser with "#ics=…" in the URL
 * (Telegram's in-app web view can't download files, so the app hands off here).
 */
export default function IcsPage({ data }) {
  const t = makeT(data.lang);
  const download = () => downloadText('petal-reminders.ics', buildIcs(data.starts, data.lang, data.hour), 'text/calendar');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const id = setTimeout(download, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-6 text-center">
      <div className="text-6xl">📅</div>
      <h1 className="h-display mt-4 text-2xl">{t('icsTitle')}</h1>
      <ul className="mt-4 space-y-1 text-sm font-bold">
        {data.starts.map((s) => <li key={s}>🩸 {fmtDate(s, data.lang)} {s.slice(0, 4)}</li>)}
      </ul>
      <button type="button" className="btn-primary mt-6 w-full" onClick={download}>{t('icsDownload')}</button>
      <p className="mt-3 text-sm text-muted">{t('icsHelp')}</p>
    </div>
  );
}
