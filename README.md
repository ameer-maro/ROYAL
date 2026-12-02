# ROYAL

Your Digital Mind. A personal workspace with accounts, goals, tasks, notes, calendar events, gallery, weather and GPS, translation, research, and a browser code runner. The interface uses grouped top navigation and a responsive glass design.

## Run locally

Use Node.js 24 or newer. Run `npm start` and open `http://localhost:3000`. No package installation is needed. Data is stored in `workspace.sqlite`, which is ignored by Git.

The first account created on a fresh local database becomes its owner. If upgrading an older local Royal database, that first account receives the existing pre-account records. Subsequent accounts have separate items, settings, and gallery images. Passwords are hashed with scrypt and sessions use HTTP-only cookies. The Account section shows workspace counts and lets a signed-in user change their password or sign out.

## Hosting

This repository contains a Node.js server backed by local SQLite. It is not yet configured for Vercel production hosting: Vercel requires a persistent managed database and image storage for accounts and gallery content. Deploying the source alone would not provide durable user data. The Cloud preview is owner-only.

The translator, map, weather, and research features use public services with their own availability and accuracy limits. The runner supports JavaScript and HTML/CSS. The navigation language selector supports English, Spanish, French, and Arabic; page copy remains in English.
