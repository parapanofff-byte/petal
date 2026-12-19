/**
 * i18n.js — tiny EN/RU dictionary with Russian plural forms.
 * Usage: t('periodIn', { n: 5 })  →  "Period in 5 days" / "Месячные через 5 дней"
 */

/** Russian plural: [one, few, many] e.g. ['день','дня','дней'] */
export function ruPlural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

const days = {
  en: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
  ru: (n) => `${n} ${ruPlural(n, ['день', 'дня', 'дней'])}`,
};

const dict = {
  en: {
    appName: 'Petal',
    tagline: 'cycle for two',
    // nav
    navToday: 'Today', navCalendar: 'Calendar', navPartner: 'Partner', navSettings: 'Settings',
    // hero
    periodIn: ({ n }) => `in ${days.en(n)}`,
    periodLabel: 'Period',
    periodDay: 'Period',
    dayN: ({ n }) => `Day ${n}`,
    late: 'Period late',
    lateBy: ({ n }) => `by ${days.en(n)}`,
    dueToday: 'Period expected',
    today: 'today',
    ovulationWindow: 'Ovulation window',
    noData: 'Welcome',
    noDataSub: 'Log your last period to start',
    cycleDayN: ({ n }) => `Cycle day ${n}`,
    fertility: { low: 'Low chance of pregnancy', medium: 'Medium chance of pregnancy', high: 'High chance of pregnancy' },
    // actions
    logPeriodStart: 'Log period start',
    periodEndedToday: 'Period ended today',
    editPeriod: 'Edit period dates',
    logSymptoms: 'Log symptoms',
    howDoYouFeel: 'How do you feel today?',
    // health card
    cycleHealth: 'Cycle health',
    regularity: 'Regularity',
    regular: 'Regular', irregular: 'Irregular', unknown: 'Not enough data',
    regularHint: ({ sd }) => `Varies ±${sd} days`,
    needMoreCycles: 'Log 3+ periods to check',
    avgCycle: 'Avg cycle', prevCycle: 'Previous cycle',
    avgPeriod: 'Avg period', prevPeriod: 'Previous period',
    estOvulation: 'Est. ovulation', nextPeriod: 'Next period',
    fertileWindow: 'Fertile window',
    daysUnit: ({ n }) => days.en(n),
    confirmedBySymptoms: 'confirmed by your symptoms',
    adjustedBy: ({ n }) => `Forecast moved ${n > 0 ? 'later' : 'earlier'} by ${days.en(Math.abs(n))} based on your symptoms`,
    adjOvulation: ({ date }) => `High libido + high energy on ${date} → ovulation peak anchored`,
    adjPms: ({ date }) => `Sore breasts / bloating / cravings from ${date} → luteal (PMS) phase confirmed`,
    // phases
    phaseNow: 'Your phase now',
    yourBody: "What's happening",
    selfCare: 'Self-care',
    youUsuallyFeel: 'You usually feel',
    // week strip
    thisWeek: 'This week',
    // calendar
    legendPeriod: 'Period', legendPredicted: 'Predicted', legendFertile: 'Fertile', legendOvulation: 'Ovulation',
    // symptom modal
    symptomsFor: 'Symptoms',
    periodSection: 'Period',
    periodStartedThisDay: 'Period started this day',
    periodEndedThisDay: 'Period ended this day',
    removePeriod: 'Remove this period',
    removePeriodConfirm: 'Remove this period from your history?',
    notes: 'Notes',
    notesPlaceholder: 'Anything else today?',
    tipsForHim: 'Tips for him',
    futureNoLog: "You can't log symptoms for future days yet",
    done: 'Done', save: 'Save', cancel: 'Cancel', close: 'Close', back: 'Back', next: 'Next', skip: 'Skip',
    start: 'Start', end: 'End',
    // partner
    partnerTitle: "His guide",
    bfQuest: 'Boyfriend quest',
    avoid: 'Avoid',
    symptomTips: 'Because she logged…',
    shareStatus: 'Share status with him',
    shareCardHeader: ({ name }) => `🌸 ${name}'s cycle update`,
    currentPhase: 'Current phase',
    boyfriendQuestLine: 'Boyfriend quest',
    sheFeels: 'She feels',
    wantsTitle: 'Send a wish',
    wantsSub: 'Pick what you want. He gets it as an alert.',
    viaBot: 'Send as bot alert',
    viaBotHint: 'Arrives within ~10–20 min from the bot',
    viaChat: 'Send in chat now',
    viaChatHint: 'Opens Telegram, pick his chat',
    addWant: 'Add your own',
    customWantPlaceholder: 'e.g. Sushi tonight 🍣',
    tooLongForBot: 'Too long for a bot alert, it can still be sent in chat',
    connectTitle: 'Connect your partner',
    connectSub: 'Free automatic alerts for him: 4 per month + your wishes.',
    step1: 'Connect me & sync my cycle',
    step1Hint: 'Opens the bot. Tap START.',
    step2: 'Send the invite to him',
    step2Hint: 'He opens the link and taps START.',
    step3: 'Re-sync after changes',
    syncNow: 'Sync with partner',
    syncOutdated: 'Your forecast changed since the last sync',
    syncedAt: ({ when }) => `Last synced ${when}`,
    neverSynced: 'Not synced yet',
    inviteText: ({ name }) => `💌 ${name} invites you to Petal, so you know exactly when to bring flowers, chocolate and hugs. Tap the link, then START:`,
    botMissing: 'Set your bot username in Settings first',
    allPhases: 'All phases explained',
    alertsHeTitle: 'His automatic alerts',
    alertsHe: [
      '🚨 3 days before your period: BUY FLOWERS',
      '🔥 Day 1 of your period: comfort mode',
      '🎉 After your period: plan a date',
      '💋 Ovulation window: romance',
    ],
    // settings
    settingsTitle: 'Settings',
    language: 'Language',
    yourName: 'Your name',
    cycleSettings: 'Cycle',
    defaultPeriodLen: 'Default period length',
    defaultCycleLen: 'Cycle length (until you have history)',
    lutealLen: 'Luteal phase length',
    lutealHint: 'Days from ovulation to period. 14 is typical.',
    partnerSettings: 'Partner & bot',
    botUsername: 'Bot username',
    shareSymptoms: 'Share my symptoms with him',
    shareSymptomsHint: 'Off: he only sees the phase and what to do.',
    alertHour: 'Alert time',
    pairCode: 'Pairing code',
    resetPairing: 'Reset pairing',
    resetPairingConfirm: 'Generate a new pairing code? You will need to connect and invite again. Send /unlink to the bot to remove the old link.',
    reminders: 'Reminders',
    addIcs: 'Add 3-day warnings to my calendar',
    icsHint: 'Downloads an .ics file with the next 6 predicted periods',
    history: 'Period history',
    addPastPeriod: 'Add past period',
    noPeriods: 'No periods logged yet',
    backup: 'Backup',
    exportJson: 'Export backup (.json)',
    copyJson: 'Copy backup to clipboard',
    importJson: 'Import backup',
    pasteJson: 'Paste backup JSON',
    importDone: 'Backup restored',
    importFailed: 'That file doesn’t look like a Petal backup',
    copied: 'Copied!',
    cloudBackup: 'Telegram cloud backup',
    cloudOn: 'On: your data is saved to your Telegram account automatically',
    cloudOff: 'Available only inside Telegram',
    cloudRestore: 'Restore from Telegram cloud',
    cloudRestored: 'Restored from Telegram cloud',
    cloudEmpty: 'No cloud backup found',
    dangerZone: 'Danger zone',
    resetAll: 'Delete all data',
    resetAllConfirm: 'Delete ALL cycle data on this device and in the Telegram cloud? This cannot be undone.',
    redoOnboarding: 'Run setup again',
    disclaimerTitle: 'Note',
    // onboarding
    obWelcome: 'Hi! I’m Petal',
    obWelcomeSub: 'A cozy cycle tracker for you, and a cheat sheet for him.',
    obChooseLang: 'Choose your language',
    obNameQ: 'What should I call you?',
    obModeQ: 'What would you like to do?',
    modeTrack: 'Track my cycle', modeTrackSub: 'Periods, ovulation, symptoms and partner tips',
    modeTtc: 'Trying to conceive', modePreg: 'Pregnancy',
    comingSoon: 'Coming soon',
    obHistoryQ: 'When did your past periods start?',
    obHistorySub: 'Tap the first day of each period. The more you add (up to 2+ years), the smarter the predictions.',
    obPasteDates: 'Or paste dates (one per line)',
    obPastePlaceholder: '2026-11-20\n21.10.2026\n2026-09-23',
    obAddDates: 'Add dates',
    obSelected: ({ n }) => `${n} selected`,
    obTypicalLen: 'Your typical period length',
    obTooClose: 'Some starts are less than 15 days apart. Double-check them.',
    obSymptomsQ: 'What do you usually feel?',
    obSymptomsSub: 'Pick your typical symptoms for each phase. This personalizes your tips.',
    obDone: 'All set! 🌸',
    obDoneSub: 'Your cycle is ready. Invite your partner from the Partner tab.',
    obFinish: 'Open Petal',
    obNeedOne: 'Add at least your last period start',
    // ics page
    icsTitle: 'Calendar reminders',
    icsDownload: 'Download .ics file',
    icsHelp: 'Open the file to add the reminders to your calendar app.',
    // misc
    weekdaysShort: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    weekStart: 1,
  },

  ru: {
    appName: 'Petal',
    tagline: 'цикл на двоих',
    navToday: 'Сегодня', navCalendar: 'Календарь', navPartner: 'Партнёр', navSettings: 'Настройки',
    periodIn: ({ n }) => `через ${days.ru(n)}`,
    periodLabel: 'Месячные',
    periodDay: 'Месячные',
    dayN: ({ n }) => `День ${n}`,
    late: 'Задержка',
    lateBy: ({ n }) => days.ru(n),
    dueToday: 'Месячные ожидаются',
    today: 'сегодня',
    ovulationWindow: 'Окно овуляции',
    noData: 'Привет',
    noDataSub: 'Отметь последние месячные, чтобы начать',
    cycleDayN: ({ n }) => `День цикла ${n}`,
    fertility: { low: 'Низкий шанс беременности', medium: 'Средний шанс беременности', high: 'Высокий шанс беременности' },
    logPeriodStart: 'Начались месячные',
    periodEndedToday: 'Месячные закончились',
    editPeriod: 'Изменить даты',
    logSymptoms: 'Отметить симптомы',
    howDoYouFeel: 'Как ты себя чувствуешь?',
    cycleHealth: 'Здоровье цикла',
    regularity: 'Регулярность',
    regular: 'Регулярный', irregular: 'Нерегулярный', unknown: 'Мало данных',
    regularHint: ({ sd }) => `Разброс ±${sd} дн.`,
    needMoreCycles: 'Нужно 3+ записи месячных',
    avgCycle: 'Средний цикл', prevCycle: 'Прошлый цикл',
    avgPeriod: 'Средние месячные', prevPeriod: 'Прошлые месячные',
    estOvulation: 'Овуляция (оценка)', nextPeriod: 'Следующие месячные',
    fertileWindow: 'Фертильное окно',
    daysUnit: ({ n }) => days.ru(n),
    confirmedBySymptoms: 'подтверждено симптомами',
    adjustedBy: ({ n }) => `Прогноз сдвинут ${n > 0 ? 'позже' : 'раньше'} на ${days.ru(Math.abs(n))} по твоим симптомам`,
    adjOvulation: ({ date }) => `Высокое либидо + энергия ${date} → пик овуляции подтверждён`,
    adjPms: ({ date }) => `Грудь / вздутие / тяга к сладкому с ${date} → лютеиновая фаза (ПМС) подтверждена`,
    phaseNow: 'Твоя фаза сейчас',
    yourBody: 'Что происходит',
    selfCare: 'Забота о себе',
    youUsuallyFeel: 'Обычно ты чувствуешь',
    thisWeek: 'Эта неделя',
    legendPeriod: 'Месячные', legendPredicted: 'Прогноз', legendFertile: 'Фертильные', legendOvulation: 'Овуляция',
    symptomsFor: 'Симптомы',
    periodSection: 'Месячные',
    periodStartedThisDay: 'Месячные начались в этот день',
    periodEndedThisDay: 'Месячные закончились в этот день',
    removePeriod: 'Удалить эти месячные',
    removePeriodConfirm: 'Удалить эти месячные из истории?',
    notes: 'Заметки',
    notesPlaceholder: 'Что-то ещё сегодня?',
    tipsForHim: 'Подсказки для него',
    futureNoLog: 'Симптомы для будущих дней пока нельзя отметить',
    done: 'Готово', save: 'Сохранить', cancel: 'Отмена', close: 'Закрыть', back: 'Назад', next: 'Далее', skip: 'Пропустить',
    start: 'Начало', end: 'Конец',
    partnerTitle: 'Шпаргалка для него',
    bfQuest: 'Квест для парня',
    avoid: 'Не делать',
    symptomTips: 'Потому что она отметила…',
    shareStatus: 'Отправить статус ему',
    shareCardHeader: ({ name }) => `🌸 Цикл ${name}: обновление`,
    currentPhase: 'Текущая фаза',
    boyfriendQuestLine: 'Квест для парня',
    sheFeels: 'Она чувствует',
    wantsTitle: 'Отправить желание',
    wantsSub: 'Выбери, чего хочется. Он получит это как тревогу.',
    viaBot: 'Отправить через бота',
    viaBotHint: 'Придёт от бота в течение ~10–20 мин',
    viaChat: 'Отправить в чат сейчас',
    viaChatHint: 'Откроется Telegram — выбери его чат',
    addWant: 'Своё желание',
    customWantPlaceholder: 'например, Суши вечером 🍣',
    tooLongForBot: 'Слишком длинно для бота — можно отправить в чат',
    connectTitle: 'Подключи партнёра',
    connectSub: 'Бесплатные автонапоминания для него: 4 в месяц + твои желания.',
    step1: 'Подключить меня и синхронизировать',
    step1Hint: 'Откроется бот — нажми START.',
    step2: 'Отправить ему приглашение',
    step2Hint: 'Он открывает ссылку и жмёт START.',
    step3: 'Синхронизируй после изменений',
    syncNow: 'Синхронизировать с партнёром',
    syncOutdated: 'Прогноз изменился после последней синхронизации',
    syncedAt: ({ when }) => `Синхронизировано ${when}`,
    neverSynced: 'Ещё не синхронизировано',
    inviteText: ({ name }) => `💌 ${name} приглашает тебя в Petal — чтобы ты точно знал, когда нужны цветы, шоколад и обнимашки. Открой ссылку и нажми START:`,
    botMissing: 'Сначала укажи имя бота в настройках',
    allPhases: 'Все фазы цикла',
    alertsHeTitle: 'Его автонапоминания',
    alertsHe: [
      '🚨 За 3 дня до месячных: КУПИ ЦВЕТЫ',
      '🔥 1-й день месячных: режим заботы',
      '🎉 После месячных: свидание',
      '💋 Окно овуляции: романтика',
    ],
    settingsTitle: 'Настройки',
    language: 'Язык',
    yourName: 'Твоё имя',
    cycleSettings: 'Цикл',
    defaultPeriodLen: 'Длительность месячных',
    defaultCycleLen: 'Длина цикла (пока нет истории)',
    lutealLen: 'Длина лютеиновой фазы',
    lutealHint: 'Дней от овуляции до месячных. Обычно 14.',
    partnerSettings: 'Партнёр и бот',
    botUsername: 'Имя бота',
    shareSymptoms: 'Показывать ему мои симптомы',
    shareSymptomsHint: 'Выкл: он видит только фазу и что делать.',
    alertHour: 'Время напоминаний',
    pairCode: 'Код пары',
    resetPairing: 'Сбросить пару',
    resetPairingConfirm: 'Создать новый код? Нужно будет заново подключиться и пригласить. Отправь боту /unlink, чтобы удалить старую связь.',
    reminders: 'Напоминания',
    addIcs: 'Добавить напоминания за 3 дня в календарь',
    icsHint: 'Файл .ics с 6 ближайшими прогнозами',
    history: 'История месячных',
    addPastPeriod: 'Добавить прошлые месячные',
    noPeriods: 'Записей пока нет',
    backup: 'Резервная копия',
    exportJson: 'Скачать копию (.json)',
    copyJson: 'Скопировать копию',
    importJson: 'Восстановить из копии',
    pasteJson: 'Вставь JSON копии',
    importDone: 'Данные восстановлены',
    importFailed: 'Это не похоже на копию Petal',
    copied: 'Скопировано!',
    cloudBackup: 'Облако Telegram',
    cloudOn: 'Вкл: данные автоматически сохраняются в твоём аккаунте Telegram',
    cloudOff: 'Доступно только внутри Telegram',
    cloudRestore: 'Восстановить из облака Telegram',
    cloudRestored: 'Восстановлено из облака',
    cloudEmpty: 'Копия в облаке не найдена',
    dangerZone: 'Опасная зона',
    resetAll: 'Удалить все данные',
    resetAllConfirm: 'Удалить ВСЕ данные на устройстве и в облаке Telegram? Это нельзя отменить.',
    redoOnboarding: 'Пройти настройку заново',
    disclaimerTitle: 'Важно',
    obWelcome: 'Привет! Я Petal',
    obWelcomeSub: 'Уютный трекер цикла для тебя и шпаргалка для него.',
    obChooseLang: 'Выбери язык',
    obNameQ: 'Как тебя называть?',
    obModeQ: 'Что будем делать?',
    modeTrack: 'Отслеживать цикл', modeTrackSub: 'Месячные, овуляция, симптомы и подсказки партнёру',
    modeTtc: 'Планирую беременность', modePreg: 'Беременность',
    comingSoon: 'Скоро',
    obHistoryQ: 'Когда начинались прошлые месячные?',
    obHistorySub: 'Отметь первый день каждых месячных. Чем больше (до 2+ лет), тем точнее прогноз.',
    obPasteDates: 'Или вставь даты (по одной в строке)',
    obPastePlaceholder: '20.11.2026\n21.10.2026\n2026-09-23',
    obAddDates: 'Добавить даты',
    obSelected: ({ n }) => `Выбрано: ${n}`,
    obTypicalLen: 'Обычная длительность месячных',
    obTooClose: 'Некоторые даты ближе 15 дней друг к другу — проверь их.',
    obSymptomsQ: 'Что ты обычно чувствуешь?',
    obSymptomsSub: 'Выбери типичные симптомы для каждой фазы — так подсказки станут личными.',
    obDone: 'Готово! 🌸',
    obDoneSub: 'Цикл настроен. Пригласи партнёра во вкладке «Партнёр».',
    obFinish: 'Открыть Petal',
    obNeedOne: 'Добавь хотя бы начало последних месячных',
    icsTitle: 'Напоминания в календарь',
    icsDownload: 'Скачать файл .ics',
    icsHelp: 'Открой файл, чтобы добавить напоминания в календарь.',
    weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    weekStart: 1,
  },
};

export function makeT(lang) {
  const d = dict[lang] || dict.en;
  return (key, vars) => {
    const v = d[key] ?? dict.en[key];
    if (typeof v === 'function') return v(vars || {});
    return v ?? key;
  };
}

/** Picks the right language from a bilingual KB field { en, ru }. */
export const L = (obj, lang) => (obj ? obj[lang] ?? obj.en : '');

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
};
const MONTHS_GEN_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const monthName = (m, lang) => (MONTHS[lang] || MONTHS.en)[m];

/** "Dec 18" / "18 декабря" */
export function fmtDate(iso, lang) {
  if (!iso) return '–';
  const [, m, d] = iso.split('-').map(Number);
  return lang === 'ru' ? `${d} ${MONTHS_GEN_RU[m - 1]}` : `${MONTHS_SHORT_EN[m - 1]} ${d}`;
}

/** "Saturday, Dec 19" style header */
export function fmtLong(iso, lang) {
  const dt = new Date(`${iso}T12:00:00`);
  const wd = dt.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { weekday: 'long' });
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)}, ${fmtDate(iso, lang)}`;
}

export function relativeTime(ts, lang) {
  if (!ts) return '';
  const mins = Math.round((Date.now() - ts) / 60000);
  const rtf = new Intl.RelativeTimeFormat(lang === 'ru' ? 'ru' : 'en', { numeric: 'auto' });
  if (mins < 60) return rtf.format(-mins, 'minute');
  if (mins < 60 * 24) return rtf.format(-Math.round(mins / 60), 'hour');
  return rtf.format(-Math.round(mins / 1440), 'day');
}
