# Royal

![Animated Royal banner](docs/royal-banner.svg)

Royal is a personal workspace for planning, creating, and staying informed. Its glass interface adapts to desktop, tablet, and mobile screens. Moving clouds, glowing stars, animated details, and seven themes give the workspace its own atmosphere.

[See the dashboard](docs/images/dashboard.png) · [Meet Royal Oracle](docs/images/oracle.png) · [Explore Settings](docs/images/settings.png) · [Ameer's portfolio](https://ameer-protofilo.vercel.app/)

## A look inside

![Royal dashboard screenshot](docs/images/dashboard.png)

![Royal Oracle on a tablet](docs/images/oracle.png)

![Aurora theme and appearance settings](docs/images/settings.png)

![Royal account screenshot](docs/images/account.png)

## What it does

| Area | Features |
| --- | --- |
| Workspace | Tasks, notes, projects, goals, events, and a monthly calendar stored per account. |
| Account | Email registration, unique usernames, sign-in using email or username, sign-out, password change, and profile editing. |
| Gallery | Private image uploads and PNG, JPG, or WebP downloads. |
| Weather & GPS | Current conditions and a three-day forecast from Open-Meteo, with OpenStreetMap location display. |
| Translation | Source and target choices across 30 languages through MyMemory. |
| Research | Wikipedia summary, source links, and an image when the article has one. |
| News | Live BBC World headlines on Home, cached briefly to avoid excessive requests. |
| Code studio | Browser runner for JavaScript and HTML/CSS experiments. |
| Royal Oracle | Corner companion with 50 curated facts, a 25-minute focus timer, task suggestions from open tasks, quick navigation, and Ctrl/⌘+K. It works without an AI service and does not claim to generate AI responses. |
| Settings | Seven themes, expressive/calm/still motion, larger text, display name, navigation language, default city, and JSON data export. |

The top navigation groups pages into Workspace, Tools, and Account. The star-and-R logo is in [`public/logo.svg`](public/logo.svg). Motion respects the device's reduced-motion setting.

## Run locally

1. Install [Node.js 24 or newer](https://nodejs.org/).
2. Clone this repository, run `npm install`, then run `npm start` from its root.
3. Open `http://localhost:3000` and create an account.

Royal creates a local `workspace.sqlite` file on first run. Git ignores this file. You can set `PORT` to change the listening port and `ROYAL_DB_PATH` to choose another SQLite file, for example for an isolated test.

On an older Royal database, the first account created receives existing records that were saved before accounts existed. Create that first account yourself before sharing the server. Other accounts have separate items, settings, and gallery images.

## How it works

```text
Browser UI (HTML, CSS, JavaScript)
          ↓ same-origin requests
Local Node.js API → SQLite (users, sessions, workspace data, gallery)
Vercel Function API → Neon Postgres (users, sessions, workspace data, gallery)
          ↘ BBC RSS / Open-Meteo / OpenStreetMap / MyMemory / Wikipedia
```

Passwords use salted scrypt hashes. Sessions use HTTP-only, SameSite cookies. Gallery images are returned only to their owner. Changing a password ends other sessions. The API checks ownership for workspace and gallery records.

## Hosting and limits

Royal's `api/index.js` runs as a Vercel Function and stores account and workspace data in Neon Postgres. In Vercel, connect a Neon database to the `royal` project for Production and Preview with the `ROYAL_` prefix. The connection must provide `ROYAL_DATABASE_URL`. Pushes to the linked GitHub repository trigger deployments. The API creates its tables on first use. The local SQLite database and hosted Neon database hold separate accounts and data.

Check `/api/health` on the deployment. It should return `{"ok":true,"database":true}` after verifying the database schema. Then create an account on the hosted site; sign-in and saved items should persist across reloads. If the health route reports `database:false`, reconnect Neon and redeploy so the new environment variable reaches the deployment.

The Cloud preview is owner-only. The public weather, map, translation, research, and news providers may have downtime, rate limits, or incomplete information. The language setting translates navigation in English, Spanish, French, and Arabic; the rest of the interface currently uses English. The runner supports JavaScript and HTML/CSS only. Gallery uploads are limited to 600 KB per image.

## Project layout

```text
public/index.html       App shell
public/app.js           Pages and interactions
public/style.css        Base responsive design
public/experience.css   Themes, motion, Oracle, and visual details
public/experience.js    Royal Oracle and its 50 facts
public/logo.svg         Royal star mark
server.js               API, accounts, SQLite, and service adapters
api/index.js            Vercel Function API and Neon Postgres storage
vercel.json             Vercel API route mapping
docs/                   Banner and real app screenshots
```
