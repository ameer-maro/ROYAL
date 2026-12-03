<div align="center">

<img src="public/royal-logo.png" width="160" alt="Transparent crowned Royal R logo"/>

<img src="docs/royal-banner.svg" width="100%" alt="Original animated Royal banner"/>

# ROYAL

### Your day. Your ideas. Your kingdom.

A personal workspace for planning, creating, exploring and staying informed.

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&duration=3000&pause=1000&color=B88AEF&center=true&vCenter=true&width=650&lines=Plan+your+day.;Create+something+new.;Explore+the+world.;Make+your+workspace+your+own." alt="Animated Royal feature headline"/>

[![GitHub](https://img.shields.io/badge/Repository-ROYAL-211638?style=for-the-badge&logo=github)](https://github.com/ameer-maro/ROYAL)
[![Portfolio](https://img.shields.io/badge/Creator-Ameer-C9A45C?style=for-the-badge)](https://ameer-protofilo.vercel.app/)
![Node](https://img.shields.io/badge/Node.js-24%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Vercel](https://img.shields.io/badge/Hosting-Vercel-000000?style=for-the-badge&logo=vercel)
![Neon](https://img.shields.io/badge/Database-Neon-00E599?style=for-the-badge&logo=postgresql&logoColor=white)

[Feature guide](#feature-guide) · [Architecture](#architecture) · [Setup](#local-setup)

[Dashboard preview](docs/images/dashboard.png) · [News preview](docs/images/news.png) · [Plans preview](docs/images/plans.png) · [Clock preview](docs/images/clock.png) · [Royal Oracle preview](docs/images/oracle.png) · [Themes preview](docs/images/settings.png)

[Saved code preview](docs/images/code-studio.png) · [Translator preview](docs/images/translator.png) · [3D Earth preview](docs/images/weather-earth.png) · [Apps library preview](docs/images/apps-library.png)

[Explore preview](docs/images/explore.png) · [Drawing notes preview](docs/images/notes-drawing.png)

</div>

---

## The vision

ROYAL brings everyday productivity and useful internet tools together in a single account-based workspace. Rather than switching between disconnected calendars, notes, research pages and coding tools, users can organize their work and explore information in one consistent interface.

The visual experience uses responsive glass surfaces, moving clouds, glowing stars, a draggable 3D Earth, animated details and seven appearance choices. Desktop, tablet and mobile layouts are supported. Motion can be expressive, calm or still, and follows the device's reduced-motion preference.

The sky and section artwork respond to mouse, touch and pen movement with a soft glow. A language switch in the top bar changes the interface between English, Spanish, French and Arabic; Arabic uses right-to-left layout.

Visitors can continue as a guest without signing in. Guest tasks, notes, drawings, gallery images and preferences are stored in that browser and can be downloaded as JSON. Public news, weather, research, translation and Explore remain available without an account. Guest work is separate from signed-in account data and does not sync across devices.

## Product mind map

```mermaid
mindmap
  root((ROYAL))
    Workspace
      Plans
        Tasks
        Projects
        Goals
      Notes
        Drawing with Apple Pencil, touch or mouse
      Events
      Monthly calendar
    Explore
      Searchable Wikimedia image discovery
      Save images to private gallery
      World news with article images
      Apps library with 100 icons
      Clock with world times
      Weather
      GPS and maps
      Wikipedia research
      Translation
    Create
      JavaScript runner
      HTML and CSS runner
      Private gallery
      Image downloads
    Account
      Registration
      Email or username login
      Profile
      Password changes
      Sessions
      Profile photo
    Personalization
      Seven themes
      Motion and text size
      Interface language
      Default city
      Data export
      App favorites
      Saved alarms
    Royal Oracle
      50 curated facts
      Focus timer
      Task suggestions
      Quick navigation
      Goal and event reminders
```

## Feature guide

| Module          | What it offers                                                                               | Why it matters                      |
| --------------- | -------------------------------------------------------------------------------------------- | ----------------------------------- |
| Home            | Workspace overview, original sky artwork and hourly BBC World headlines with images          | Start the day with useful context   |
| Plans           | Account-owned tasks, projects and goals in one searchable section                            | Turn objectives into action         |
| Notes           | Written notes with a drawing canvas for touch, mouse, or Apple Pencil                        | Capture ideas visually              |
| Explore         | Live image search across 30 curated topics and free search, with source links and gallery saving | Discover and collect inspiration |
| Calendar        | Monthly view and events                                                                      | Plan around important dates         |
| Gallery         | Private uploads, saved Explore images, source links and PNG, JPG or WebP downloads           | Keep visual assets accessible       |
| Weather and GPS | Current weather, draggable 3D Earth, three-day forecast and OpenStreetMap location           | Understand local conditions         |
| Apps library    | 100 official links with locally stored icons, search, filters and account-saved favorites    | Reach useful services quickly       |
| Clock           | Timer, stopwatch with laps, account-saved alarms and four world clocks                       | Focus and keep appointments visible |
| Translation     | MyMemory translation across 30 languages                                                     | Explore multilingual text           |
| Research        | Wikipedia summaries, source links and available images                                       | Find starting points for learning   |
| News            | BBC World headlines with brief caching                                                       | Stay informed                       |
| Code studio     | JavaScript and HTML/CSS browser runner, account-owned saved projects, and file downloads     | Experiment and continue work later  |
| Account         | Registration, profile photos, unique usernames, login and password changes                   | Separate personal workspaces        |
| Royal Oracle    | 50 curated facts, focus timer, upcoming goal, task and event reminders, and quick navigation | Keep useful tools one tap away      |
| Settings        | Seven themes, motion and text size controls, city, four interface languages and JSON export  | Customize the experience            |

### Workspace: organize and plan

Tasks, projects and goals are stored per account and shown together in **Plans**, with progress counts and a shared search. Notes and calendar events stay in their own sections. Existing links to Tasks or Projects open Plans.

### Tools: discover and create

Weather uses Open-Meteo; maps use OpenStreetMap. Translation uses MyMemory, research uses Wikipedia, and Home news uses BBC RSS. BBC supplies each article thumbnail and description; Royal links to the original story. These are external services, so availability and response quality depend on their providers.

The app directory includes 100 locally stored service icons, so its visual identity does not depend on live icon requests. Service names and logos belong to their owners. Royal uses each icon to identify the external link.

Clock includes a timer with presets, a stopwatch with laps, four world clocks and account-saved one-time or daily alarms. Timer and stopwatch state stays on the current device. Alarms and timer sounds run while Royal is open. Browser alerts require a secure site, browser support and notification permission; background alarms after closing Royal are not provided.

The code studio is a browser-based JavaScript and HTML/CSS experiment space, not a general-purpose compiler or server-side execution environment. Users can save, reopen, update, delete and download source files. Saved projects use the same account-owned database as tasks and notes.

Each main section has an illustrated quote banner. Translator uses a collage of letters from several writing systems, while Weather & GPS shows a textured 3D Earth and current conditions from Open-Meteo. The Earth texture is from the [three.js planet texture collection](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg).

Royal Oracle opens from the corner of the workspace. Royal Toggle cycles through 50 curated facts in all four interface languages, while Focus offers a 25-minute timer and suggests an open task. Quick jump opens common sections; Ctrl/⌘+K opens it directly. Oracle works without an AI service and does not claim to generate AI responses. The Reminders tab lists upcoming dated tasks, goals and events from the signed-in account. Optional browser alerts fire up to ten minutes before a due time while Royal is open, when browser notification permission is granted. Royal does not send background push notifications after the tab is closed.

### Account: make it yours

ROYAL supports email registration, unique usernames, sign-in by email or username, profile editing, password changes and sign-out. Personal workspace records, profile photos, app favorites and gallery images are scoped to their owner. Profile photos up to 20 MB are resized in the browser to a small JPEG before upload, then served through the authenticated API. Guests can save a profile photo in their current browser.

New accounts use six-digit email verification codes. To enable delivery in Vercel, add `RESEND_API_KEY`, `ROYAL_EMAIL_FROM` with a verified Resend sender, and optionally `ROYAL_VERIFICATION_SECRET`. Codes expire after 10 minutes, resend requests are limited to once per minute, and existing accounts remain verified.
Royal also sends a sign-in notice to the account email after a successful password login when email delivery is configured. Royal Oracle's AI Research tab uses the public research API and shows source links; it is a research interface, not a language model.

### Personalization

| Setting            | Behavior                                                                         |
| ------------------ | -------------------------------------------------------------------------------- |
| Appearance         | Automatic, Sky, Midnight, Aurora, Rose, Sand or Graphite                         |
| Motion             | Expressive, calm or still; reduced-motion system preference is respected         |
| Text size          | Standard or larger                                                               |
| Interface language | English, Spanish, French or Arabic across navigation, pages, controls and quotes |
| Default city       | Preferred weather location                                                       |
| Display name       | Personal profile identity                                                        |
| Export             | JSON data export                                                                 |

User-written content and results from external providers stay in their original language.

## User journey

```mermaid
flowchart TD
 A[Open ROYAL] --> B{Have an account?}
 B -->|No| C[Register]
 B -->|Yes| D[Sign in]
 C --> E[Home dashboard]
 D --> E
 E --> F[Workspace]
 E --> G[Tools]
 E --> H[Account and settings]
 F --> I[Tasks, notes, projects, goals, calendar]
 G --> J[Weather, maps, translation, research, code, apps]
 H --> K[Profile, gallery, preferences]
 I --> L[Account-specific storage]
 K --> L
 classDef royal fill:#352354,color:#fff,stroke:#c9a45c
 class A,E,F,G,H royal
```

## Architecture

ROYAL uses a browser frontend with HTML, CSS and JavaScript, and two server environments: a local Node.js API with SQLite and a Vercel Function with Neon Postgres.

```mermaid
flowchart TB
 U[Browser] --> UI[HTML / CSS / JavaScript]
 UI --> API[Same-origin API requests]
 API --> L[Local Node.js server]
 API --> V[Vercel Function]
 L --> S[(SQLite)]
 V --> P[(Neon Postgres)]
 L --> X[External services]
 V --> X
 X --> W[Open-Meteo]
 X --> M[OpenStreetMap]
 X --> T[MyMemory]
 X --> R[Wikipedia]
 X --> N[BBC RSS]
 classDef royal fill:#352354,color:#fff,stroke:#c9a45c
 class UI,API,L,V royal
```

### Technology stack

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

| Layer              | Responsibility                                                           |
| ------------------ | ------------------------------------------------------------------------ |
| Browser            | Render pages, navigation, theme and interactions                         |
| API                | Authentication, authorization, workspace operations and service adapters |
| SQLite             | Local account and workspace persistence                                  |
| Neon Postgres      | Hosted account and workspace persistence                                 |
| External providers | Weather, maps, news, research and translation                            |

## Security and data flow

```mermaid
sequenceDiagram
 participant U as User
 participant B as Browser
 participant A as Royal API
 participant D as Database
 U->>B: Sign in
 B->>A: Submit credentials
 A->>D: Look up account
 D-->>A: Account and password hash
 A->>A: Verify salted scrypt hash
 A-->>B: HTTP-only session cookie
 B->>A: Request workspace
 A->>D: Query records scoped to owner
 D-->>A: Authorized records
 A-->>B: Personal workspace
```

Passwords use salted scrypt hashes. Sessions use HTTP-only, SameSite cookies. Password changes end other sessions. Workspace and gallery API operations check record ownership. These are documented safeguards, not a claim of an independent security audit.

## Local setup

Install [Node.js 24 or newer](https://nodejs.org/), then:

```bash
git clone https://github.com/ameer-maro/ROYAL.git
cd ROYAL
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) and register an account.

| Environment variable | Purpose                                     |
| -------------------- | ------------------------------------------- |
| PORT                 | Override local listening port               |
| ROYAL_DB_PATH        | Choose an alternative local SQLite database |
| ROYAL_DATABASE_URL   | Hosted Neon connection string               |

The local server creates a Git-ignored `workspace.sqlite` database on first run. If upgrading an older database containing pre-account records, create the first account yourself before sharing the server; the first account receives those existing records.

## Cloud deployment

```mermaid
flowchart LR
 A[GitHub push] --> B[Vercel deployment]
 B --> C[Vercel Function]
 C --> D[(Neon Postgres)]
 C --> E[API health check]
 E --> F{Database ready?}
 F -->|Yes| G[Register and verify persistence]
 F -->|No| H[Check connection and redeploy]
```

In Vercel, open **Royal → Storage → Neon → Connect project**, select **royal** and both **Production** and **Preview**, then choose the `ROYAL_` prefix. Ensure `ROYAL_DATABASE_URL` is available to the function, then redeploy. Tables are created on first use.

Check `/api/health` for a successful response:

```json
{ "ok": true, "database": true }
```

If the database flag is false, reconnect Neon and redeploy. Local and hosted databases contain separate accounts and records. The Royal production URL is [royal-nine-flame.vercel.app](https://royal-nine-flame.vercel.app/). Account features require the Neon connection described above.

## Project structure

```text
ROYAL/
├── public/
│   ├── index.html       # Application shell
│   ├── app.js           # Pages and interactions
│   ├── style.css        # Base responsive interface
│   ├── experience.css   # Themes, motion and Oracle styles
│   ├── experience.js    # Royal Oracle and curated facts
│   ├── studio.js        # Account-owned code projects
│   ├── apps-library.js  # 100 official app links and favorites
│   ├── app-icons/       # Local service icons
│   ├── plans.js         # Combined tasks, projects and goals
│   ├── clock.js         # Timer, stopwatch, alarms and world clocks
│   ├── royal-sky.webp   # Original sky artwork
│   ├── earth.js         # Three.js globe source
│   ├── earth.bundle.js  # Bundled globe for static hosting
│   ├── earth-texture.jpg # Globe texture
│   ├── enhancements.js  # Photos, weather caption, reminders
│   ├── section-art.js   # Illustrated quote banners
│   ├── localization.js  # English, Spanish, French and Arabic UI
│   ├── facts-localized.js # Royal Oracle facts in four languages
│   ├── royal-logo.png  # Crowned R used across the site
│   └── logo.svg         # Previous logo (retained for reference)
├── api/
│   └── index.js         # Vercel API and Neon storage
├── docs/
│   ├── royal-banner.svg # Original animated banner
│   └── images/
│       ├── dashboard.png
│       ├── account.png
│       ├── oracle.png
│       └── settings.png
├── server.js            # Local API and SQLite
└── vercel.json          # API routing
```

## Limitations

- Gallery uploads are limited to 600 KB per image; profile photos to 300 KB.
- Oracle and Clock browser alerts only work while Royal is open, on a secure origin with notification permission.
- Timer and stopwatch state is stored per account on the current device; alarms are stored in the account database.
- Apps library entries are outbound links, not integrations with those services.
- The code runner supports JavaScript and HTML/CSS only.
- External providers can have downtime, rate limits or incomplete results.
- Interface translation covers four languages; user content and external provider results keep their original language.
- README animations depend on GitHub's SVG rendering and external image service availability.

## Suggested roadmap

These are possible future improvements, not promises or implemented features.

```mermaid
mindmap
 root((Future ROYAL))
   Productivity
     Search across workspace
     Recurring tasks
     Link tasks directly to projects
     Calendar improvements
     Background alarms through an installed PWA
   Experience
     More interface translations
     Accessibility testing
     Mobile refinements
   Reliability
     Provider error handling
     Automated tests
     Backup and recovery
   Creativity
     More code studio tools
     Gallery organization
```

## Contributing

Open an [issue](https://github.com/ameer-maro/ROYAL/issues) for a bug or improvement. For code changes, use a focused branch and describe how you tested the change in your [pull request](https://github.com/ameer-maro/ROYAL/pulls). Never commit database credentials, session secrets or private user data.

---

<div align="center">

<img src="docs/royal-blue-logo.webp" width="60" alt="Royal logo"/>

**ROYAL · A workspace with a personality.**

[GitHub](https://github.com/ameer-maro/ROYAL) · [Portfolio](https://ameer-protofilo.vercel.app/)

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:211638,50:684395,100:C9A45C&height=120&section=footer" width="100%" alt="Purple and gold decorative footer"/>

</div>
