# Royal

![Animated Royal banner](docs/royal-banner.svg)

Royal is a personal workspace for planning, creating, and staying informed. Its glass interface adapts to desktop and tablet screens, with moving sky details and a light, dark, or automatic system theme.

[See the dashboard](docs/images/dashboard.png) · [See the account page](docs/images/account.png) · [Ameer's portfolio](https://ameer-protofilo.vercel.app/)

## A look inside

![Royal dashboard screenshot](docs/images/dashboard.png)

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
| Settings | Display name, navigation language, default city, theme, and JSON data export. |

The top navigation groups pages into Workspace, Tools, and Account. The new star-and-R logo is in [`public/logo.svg`](public/logo.svg).

## Run locally

1. Install [Node.js 24 or newer](https://nodejs.org/).
2. Clone this repository and run `npm start` from its root. No npm dependencies are required.
3. Open `http://localhost:3000` and create an account.

Royal creates a local `workspace.sqlite` file on first run. Git ignores this file. You can set `PORT` to change the listening port and `ROYAL_DB_PATH` to choose another SQLite file, for example for an isolated test.

On an older Royal database, the first account created receives existing records that were saved before accounts existed. Create that first account yourself before sharing the server. Other accounts have separate items, settings, and gallery images.

## How it works

```text
Browser UI (HTML, CSS, JavaScript)
          ↓ same-origin requests
Node.js HTTP API → SQLite (users, sessions, workspace data, gallery)
          ↘ BBC RSS / Open-Meteo / OpenStreetMap / MyMemory / Wikipedia
```

Passwords use salted scrypt hashes. Sessions use HTTP-only, SameSite cookies. Gallery images are returned only to their owner. Changing a password ends other sessions. The API checks ownership for workspace and gallery records.

## Hosting and limits

This repository runs locally or on a persistent Node server. It is **not yet a durable Vercel deployment**. Vercel needs managed database and image storage wired to the backend before accounts or gallery content can persist reliably there. Pushing this source to GitHub does not deploy it.

The Cloud preview is owner-only. The public weather, map, translation, research, and news providers may have downtime, rate limits, or incomplete information. The language setting translates navigation in English, Spanish, French, and Arabic; the rest of the interface currently uses English. The runner supports JavaScript and HTML/CSS only. Gallery uploads are limited to 600 KB per image.

## Project layout

```text
public/index.html       App shell
public/app.js           Pages and interactions
public/style.css        Responsive glass design
public/logo.svg         Royal star mark
server.js               API, accounts, SQLite, and service adapters
docs/                   Banner and real app screenshots
```
