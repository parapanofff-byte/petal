# 🌸 Petal: cycle for two

A free, serverless cycle tracker for couples, built as a **Telegram Mini App**.
She tracks her cycle; he gets a cheat sheet plus automatic alerts like **"🚨 ALERT! BUY FLOWERS 💐"**.

- **$0, no server**: the app is static files on GitHub Pages; the partner bot runs on a GitHub Actions schedule.
- **No AI / no paid APIs**: predictions come from a deterministic rule engine (`src/lib/cycleEngine.js`) and a local knowledge base (`src/data/cycleKnowledgeBase.json`).
- **English + Russian**, switchable at any time. The bot speaks each person's own language.
- **Private by default**: her data stays on her phone (localStorage + her own Telegram cloud storage). The bot only gets the forecast numbers she syncs, and symptoms only if she turns sharing on.

---

## Features

| | |
|---|---|
| **Onboarding** | Language + name → mode (Track Cycle; *Trying to Conceive* and *Pregnancy* shown as "Coming soon") → bulk history import (tap start dates on a calendar up to 3 years back, or paste a list) → typical symptoms per phase |
| **Dashboard** | Countdown ring (*Period in X days* / *Period, Day X* / *Ovulation window* / *Period late by X days*), week strip, one-tap **Log period start** (auto-fills her average duration; the end can be edited), phase card, cycle-health card (regularity, average and previous cycle and period length, ovulation, fertile window, gentle health hints) |
| **Calendar** | Logged period, predicted period, fertile window and ovulation day; tap any day to open the symptom sheet |
| **Symptom check-in** | 13 symptoms in 3 categories, notes, period start/end editing, instant "tips for him" |
| **Hormonal ladder** | High Libido + High Energy near the expected ovulation anchors ovulation. Sore Breasts / Bloating / Craving Sweets after ovulation confirm PMS. Both refine the countdown (max ±5 days) |
| **Partner tab** | Today's *Boyfriend Quest*, symptom-triggered tips, **Share status** card, **Send a wish** (16 presets + her own), partner pairing and sync |
| **Partner bot** | Invite-link pairing, 4 alerts per cycle for him, her 3-day warning, "did it start?" nudge, wishes relayed as alerts, `/status`, `/lang`, `/unlink` |
| **Reminders** | `.ics` export with "period in 3 days" warnings for the next 6 cycles |
| **Backup** | Automatic mirror to Telegram CloudStorage, JSON export/import (file or clipboard) |

### His 4 alerts per cycle (sent at her chosen hour, in her time zone)

| When | Alert |
|---|---|
| 3 days before her period | 🚨 **ALERT! BUY FLOWERS 💐** + sweets, hugs, "you look beautiful" |
| Day 1 of her period | 🚨 **CODE RED: COMFORT MODE 🔥** heating pad, tea, chocolate |
| Day after her period ends | 🎉 **ALERT! PLAN A DATE** |
| Start of the ovulation window | 💋 **ALERT! ROMANCE WINDOW** |

Plus **wishes** whenever she wants: she taps e.g. "🍫 I want chocolate" → he gets *"🚨 ALERT FROM ANNA! 🍫 I want chocolate"*.
Each wish can be sent via the bot (arrives within ~10–20 min) or instantly as a normal Telegram message.

---

## Setup (about 10 minutes)

### 1. Create the bot
1. In Telegram, open **@BotFather** → `/newbot` → pick a name and a username (e.g. `anna_petal_bot`).
2. Copy the **token** (looks like `123456:ABC-...`). Keep it secret.
3. Still in BotFather, send `/setcommands`, choose your bot, and paste:
   ```
   status - Current phase and today's quest
   lang - Switch English / Russian
   unlink - Disconnect
   ```

### 2. Put the code on GitHub
1. Create a **public** repository named `petal`. GitHub Pages is free for public repos. The bot's saved data is encrypted, so nothing personal is readable.
2. Upload this folder (or `git init && git add . && git commit -m init && git push`).

### 3. Add secrets and variables
Repo → **Settings → Secrets and variables → Actions**

**Secrets** tab:
| Name | Value |
|---|---|
| `BOT_TOKEN` | the token from BotFather |
| `STATE_KEY` | any long random string, e.g. run `openssl rand -hex 32`. **Don't lose it**: it decrypts the bot's state |

**Variables** tab:
| Name | Value |
|---|---|
| `BOT_USERNAME` | your bot's username without `@`, e.g. `anna_petal_bot` |
| `MINI_APP_URL` | `https://<your-github-username>.github.io/petal/` (adds an "Open Petal" button to bot messages) |

### 4. Turn on GitHub Pages
Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Then **Actions → "Deploy Mini App to GitHub Pages" → Run workflow**. When it finishes, the app is live at
`https://<your-github-username>.github.io/petal/`

> Repo not called `petal`? It just works: the workflow uses the repo name as the path.

### 5. Attach the app to the bot
In **@BotFather**:
- `/mybots` → your bot → **Bot Settings → Menu Button → Configure** → paste the Pages URL, title `Petal`.
- Optional: `/newapp` gives a direct link like `t.me/anna_petal_bot/petal`.

### 6. Start the partner bot
**Actions → "Partner bot" → Enable workflow → Run workflow** once.
From then on it runs every 10 minutes by itself.

### 7. Use it
**Her:** open the bot → tap the **Petal** menu button → go through setup → **Partner** tab:
1. **Connect me & sync my cycle** → the bot opens → tap **START**.
2. **Send the invite to him** → pick his chat in Telegram.

**Him:** tap the invite link → **START**. Done. Within ~10–20 minutes both get a confirmation.

After she logs a new period (or changes the settings), the Partner tab shows **"Sync with partner"**. One tap keeps his alerts accurate.
The bot also reminds her 3 days before, and nudges her if the period was expected 2 days ago and she hasn't synced.

---

## How it works

```
 ┌───────────── her phone ─────────────┐          ┌──────── GitHub (free) ────────┐
 │ Petal Mini App (GitHub Pages)       │          │ Actions: every 10 min         │
 │  • cycleEngine.js (rules)           │  t.me    │  bot/bot.mjs                  │
 │  • localStorage + Telegram cloud    │ ───────► │   getUpdates → pair/sync/wish │
 │  • "Sync" = deep link /start s_...  │  START   │   alerts → sendMessage        │
 └─────────────────────────────────────┘          │   state.enc (AES-256-GCM)     │
                                                  └──────────────┬────────────────┘
                                                                 ▼
                                                        his Telegram chat 🚨💐
```

**Why links instead of a server?** A Mini App on GitHub Pages can't receive messages. Telegram does keep a bot's
incoming messages for 24 hours, so the scheduled job collects them with `getUpdates`. Her app packs the
forecast into a ≤64-character `/start` payload (`src/lib/syncCodec.js`), for example:

```
s_<pairCode>_<lastStart>_<nextStart>_<avgCycle>_<avgPeriod>_<flags>_<tz>_<hour>_<luteal>_<symptomDate>_<symptomMask>
```

The bot keeps only: chat IDs, first names, language, and these forecast numbers. The state file is encrypted with your `STATE_KEY`.

### Cycle engine rules (`src/lib/cycleEngine.js`)
- **Average cycle** = rolling mean of the last 6 valid cycles (15–60 days; gaps from missed logs are ignored).
- **Regularity** = `Regular` if the standard deviation of the last 12 cycle lengths ≤ 3 days, otherwise `Irregular` (needs 3+ periods).
- **Average period** = mean of the last 6 finished periods (confirmed ends preferred), default 5.
- **Next period** = last start + average cycle; **ovulation** = next period − luteal length (14 by default, adjustable); **fertile window** = ovulation −5 … +1.
- **Phases**: menstrual (logged/predicted period) → follicular → ovulation (ovulation −1 … +2) → luteal (PMS = last 7 days, or from symptom-confirmed onset).
- **Hormonal ladder** (current cycle only):
  - *Ovulation anchor*: a day within ±6 days of the predicted ovulation scoring ≥ 3.5 (High Libido 2 + High Energy 1.5). Next period estimate = anchor + luteal.
  - *PMS onset*: first day ≥ 2 days after ovulation scoring ≥ 2 (Sore Breasts 1, Bloating 1, Craving Sweets 1, mood symptoms 0.5). Next period estimate = onset + 6.
  - The calendar, ovulation and PMS estimates are blended (weights 1 / 1.5 / 1) and clamped to ±5 days.

All tunables are at the top of the file (`LADDER`, `REGULARITY_SD`, `ROLLING_WINDOW`...).

### Knowledge base (`src/data/cycleKnowledgeBase.json`)
Bilingual content for the 4 phases (hormones, her state, self-care, boyfriend quest, things to avoid), 13 symptoms with partner tips and
doctor hints, 16 wishes, all bot alert texts, and health hints. Edit freely: the app and the bot both read it.

---

## Project structure

```
petal/
├─ index.html                     # loads telegram-web-app.js + fonts
├─ package.json · vite.config.js  # base path for GitHub Pages
├─ tailwind.config.js · postcss.config.js
├─ src/
│  ├─ main.jsx · App.jsx · index.css
│  ├─ components/
│  │  ├─ Onboarding.jsx   Dashboard.jsx   HeroCircle.jsx
│  │  ├─ CalendarView.jsx SymptomModal.jsx
│  │  ├─ PartnerGuide.jsx Settings.jsx    IcsPage.jsx   ui.jsx
│  ├─ lib/
│  │  ├─ cycleEngine.js   # date maths, averages, regularity, ladder, alerts
│  │  ├─ syncCodec.js     # deep-link payloads (shared with the bot)
│  │  ├─ store.jsx        # React state + persistence
│  │  ├─ storage.js       # localStorage, JSON backup, Telegram CloudStorage
│  │  ├─ telegram.js      # safe wrapper: theme, haptics, links, dialogs
│  │  ├─ i18n.js · ics.js
│  └─ data/cycleKnowledgeBase.json
├─ bot/bot.mjs                    # partner bot (Node 20+, zero dependencies)
├─ test/engine.test.mjs · test/bot.test.mjs
└─ .github/workflows/
   ├─ deploy.yml                  # build → GitHub Pages
   └─ partner-bot.yml             # every 10 min: bot run + commit encrypted state
```

## Local development
```bash
cp .env.example .env.local   # set VITE_BOT_USERNAME
npm install
npm run dev                  # http://localhost:5173/petal/ (works in a normal browser too)
npm test                     # engine + bot end-to-end tests (fake Telegram server)
```
Telegram only opens Mini Apps over HTTPS, so test inside Telegram with the Pages URL.

## Good to know
- **Timing**: GitHub runs schedules "best effort", so an alert or wish can arrive a few minutes late at busy times. Alerts are sent once, after her chosen hour (default 10:00 her time).
- **Don't set a webhook** for this bot. `getUpdates` stops working if one is set (`/deleteWebhook` fixes it).
- **Inactive repos**: GitHub pauses scheduled workflows after 60 days without commits. The bot commits a heartbeat weekly to prevent that.
- **Downloads in Telegram**: mobile Telegram can't save files from Mini Apps, so the `.ics` button opens the app in the phone's browser and downloads from there. For backups use **Copy backup**. The automatic Telegram cloud backup restores everything on a new phone anyway.
- **SDK**: the app uses Telegram's official `telegram-web-app.js` (script tag in `index.html`) through a small wrapper (`src/lib/telegram.js`) instead of `@twa-dev/sdk`. It's the same API, always current, and has one fewer dependency. Loading both at once causes double initialization.
- **Not medical advice and not contraception**: predictions are estimates.
