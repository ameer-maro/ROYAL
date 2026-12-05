const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let items = [],
  settings = {},
  view = "home",
  editing = null,
  user = null,
  gallery = [];
const names = {
  home: "Overview",
  tasks: "Tasks",
  notes: "Notes",
  events: "Calendar & events",
  projects: "Projects",
  weather: "Weather & GPS",
  map: "Map & location",
  translate: "Translator",
  code: "Code studio",
  search: "Research",
  gallery: "Gallery",
  apps: "Apps library",
  about: "About Ameer",
  account: "Account",
  settings: "Settings",
  calculator: "Calculator",
};
const languages = {
  en: "English",
  es: "Spanish",
  fr: "French",
  ar: "Arabic",
  de: "German",
  pt: "Portuguese",
  hi: "Hindi",
  it: "Italian",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
  ru: "Russian",
  tr: "Turkish",
  nl: "Dutch",
  sv: "Swedish",
  da: "Danish",
  no: "Norwegian",
  fi: "Finnish",
  pl: "Polish",
  uk: "Ukrainian",
  el: "Greek",
  he: "Hebrew",
  id: "Indonesian",
  ms: "Malay",
  th: "Thai",
  vi: "Vietnamese",
  bn: "Bengali",
  ur: "Urdu",
  fa: "Persian",
  sw: "Swahili",
};
const interfaceWords = {
  en: [
    "Overview",
    "Tasks",
    "Notes",
    "Calendar & events",
    "Projects",
    "Weather",
    "Map & location",
    "Translator",
    "Code studio",
    "Answers",
    "AI image studio",
    "About Ameer",
    "Settings",
  ],
  es: [
    "Resumen",
    "Tareas",
    "Notas",
    "Calendario y eventos",
    "Proyectos",
    "Tiempo",
    "Mapa y ubicación",
    "Traductor",
    "Estudio de código",
    "Respuestas",
    "Estudio de imágenes IA",
    "Sobre Ameer",
    "Ajustes",
  ],
  fr: [
    "Vue d’ensemble",
    "Tâches",
    "Notes",
    "Calendrier et événements",
    "Projets",
    "Météo",
    "Carte et lieu",
    "Traducteur",
    "Studio de code",
    "Réponses",
    "Studio d’images IA",
    "À propos d’Ameer",
    "Paramètres",
  ],
  ar: [
    "نظرة عامة",
    "المهام",
    "الملاحظات",
    "التقويم والأحداث",
    "المشاريع",
    "الطقس",
    "الخريطة والموقع",
    "الترجمة",
    "استوديو البرمجة",
    "إجابات",
    "استوديو الصور",
    "عن أمير",
    "الإعدادات",
  ],
};
const navOrder = [
  "home",
  "tasks",
  "notes",
  "events",
  "projects",
  "weather",
  "map",
  "translate",
  "code",
  "search",
  "image",
  "calculator",
  "about",
  "settings",
];
function localizeNav() {
  const words = interfaceWords[settings.language] || interfaceWords.en;
  document.querySelectorAll("#nav button[data-view]").forEach((b) => {
    const span = b.querySelector("span");
    if (span)
      span.textContent =
        words[navOrder.indexOf(b.dataset.view)] || names[b.dataset.view];
  });
  document.querySelectorAll("#nav button[data-view]").forEach((b) => {
    b.setAttribute(
      "aria-label",
      b.querySelector("span")?.textContent || names[b.dataset.view],
    );
  });
  document.documentElement.lang = settings.language || "en";
}
$('#nav button[data-view="map"]').remove();
$('#nav button[data-view="image"]').remove();
$("#nav").insertAdjacentHTML("beforeend", '<button data-view="calculator">⌗ <span>Calculator</span></button>');
$("#nav").insertAdjacentHTML(
  "beforeend",
  '<button data-view="weather">☀ <span>Weather & GPS</span></button><button data-view="gallery">▧ <span>Gallery</span></button><button data-view="about">✦ <span>About Ameer</span></button>',
);
$("#nav").insertAdjacentHTML(
  "beforeend",
  '<button data-view="apps">▦ <span>Apps library</span></button>',
);
$("#nav").insertAdjacentHTML(
  "beforeend",
  '<button data-view="account">♙ <span>Account</span></button>',
);
$("#nav").insertAdjacentHTML(
  "beforebegin",
  '<div class="nav-groups" aria-label="Navigation groups"><button data-group="workspace" class="selected">Workspace</button><button data-group="tools">Tools</button><button data-group="account">Account</button></div>',
);
const groupViews = {
  workspace: ["home", "tasks", "notes", "events", "projects"],
  tools: ["weather", "translate", "code", "search", "apps", "explore", "gallery", "about", "calculator"],
  account: ["account", "settings"],
};
function showGroup(group) {
  document
    .querySelectorAll("#nav button[data-view]")
    .forEach((b) => (b.hidden = !groupViews[group].includes(b.dataset.view)));
  document
    .querySelectorAll(".nav-groups button")
    .forEach((b) => b.classList.toggle("selected", b.dataset.group === group));
}
showGroup("workspace");
document.title = "Royal — Your workspace";
document.querySelector(".brand strong").textContent = "ROYAL";
function authScreen() {
  document.body.classList.add("auth-mode");
  $("#content").innerHTML =
    `<div class="auth-screen"><div class="auth-card card"><img src="/royal-logo.png" alt="Royal crowned R logo" width="62"><div class="eyebrow">ROYAL WORKSPACE</div><h1>Welcome to Royal</h1><p class="sub">Your plans, notes, and memories in one place.</p><div class="auth-tabs"><button id="showLogin" class="secondary">Sign in</button><button id="showRegister" class="secondary">Create account</button></div><form id="authForm"><input type="hidden" id="authMode" value="login"><label id="usernameLabel">Unique username<input id="authUsername" pattern="[a-zA-Z0-9_]{3,24}" minlength="3" maxlength="24" autocomplete="username" placeholder="your_name"></label><label id="authPhotoLabel" hidden>Profile photo (optional)<input id="authPhoto" type="file" accept="image/*,.heic,.heif"><small>Choose a photo up to 20 MB. Royal resizes it for your profile.</small><img id="authPhotoPreview" class="photo-preview" alt="Selected profile photo preview" hidden></label><label>Email or username<input id="authEmail" required autocomplete="username"></label><label>Password<input id="authPassword" type="password" required minlength="10" autocomplete="current-password"></label><button class="primary" id="authSubmit">Sign in</button></form><p id="authError" role="alert"></p><div class="guest-entry"><span>Just looking around?</span><button type="button" class="secondary" id="enterGuest">Continue as guest →</button><small>Guest work is saved only in this browser. Download it before clearing browser data.</small></div></div></div>`;
  setAuthMode("login");
  window.localizeRoyal?.();
}
function verificationScreen(email) {
  document.body.classList.add('auth-mode');
  $('#content').innerHTML = `<div class="auth-screen"><div class="auth-card card"><img src="/royal-logo.png" alt="Royal crowned R logo" width="62"><div class="eyebrow">CHECK YOUR INBOX</div><h1>Verify your email</h1><p class="sub">We sent a six-digit code to <strong>${esc(email)}</strong>. It expires in 10 minutes.</p><form id="verificationForm"><input type="hidden" id="verificationEmail" value="${esc(email)}"><label>Verification code<input id="verificationCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000"></label><button class="primary">Verify email</button></form><button type="button" class="secondary" id="resendVerification">Resend code</button><button type="button" class="link auth-back" id="backToAuth">Use a different email</button><p id="verificationError" role="alert"></p></div></div>`;
  $('#verificationCode').focus();
}
function setAuthMode(mode) {
  $("#authMode").value = mode;
  $("#authSubmit").textContent =
    mode === "login" ? "Sign in" : "Create account";
  $("#authPassword").autocomplete =
    mode === "login" ? "current-password" : "new-password";
  $("#usernameLabel").hidden = mode === "login";
  $("#authPhotoLabel").hidden = mode === "login";
  $("#authUsername").required = mode === "register";
  $("#authEmail").type = mode === "register" ? "email" : "text";
  $("#authEmail").placeholder =
    mode === "register" ? "you@example.com" : "Email or username";
  $("#showLogin").classList.toggle("selected", mode === "login");
  $("#showRegister").classList.toggle("selected", mode === "register");
}
const kindOf = {
  tasks: "task",
  notes: "note",
  events: "event",
  projects: "project",
};
const api = async (url, method = "GET", body) => {
  if (window.royalGuest?.active && !url.startsWith('/api/auth/')) {
    if (/^\/api\/(items|settings|gallery)(?:\/|$)/.test(url)) return window.royalGuest.request(url, method, body);
  }
  if (url === "/api/auth/register")
    body = { ...body, username: $("#authUsername")?.value };
  const r = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data;
  try {
    data = await r.json();
  } catch {
    throw Error("Royal service is temporarily unavailable");
  }
  if (!r.ok) { const error = Error(data.error || "Request failed"); Object.assign(error, data); throw error; }
  return data;
};
const toast = (m) => {
  if (m === "Settings saved") applyTheme();
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
};
const niceDate = (s) =>
  s
    ? new Date(s).toLocaleString(settings.language || undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const saved = settings.theme || "blue";
  const palette = ({system:"blue",sky:"blue",midnight:"blue",aurora:"blue",rose:"gold",sand:"gold",graphite:"black"})[saved] || saved;
  const mode = settings.themeMode || (systemTheme.matches ? "dark" : "light");
  const resolved = `${["black","blue","gold"].includes(palette) ? palette : "blue"}-${mode}`;
  document.body.dataset.theme = resolved;
  document.body.dataset.motion = settings.motion || "full";
  document.body.dataset.typeScale = settings.typeScale || "standard";
  document.body.classList.toggle(
    "dark",
    mode === "dark",
  );
  $("#themeToggle").title =
    `Switch to ${mode === "dark" ? "light" : "dark"} theme`;
  $("#themeToggle").setAttribute("aria-label", `Switch to ${mode === "dark" ? "light" : "dark"} theme`);
  if ($('#quickLanguage')) $('#quickLanguage').value = settings.language || 'en';
}
systemTheme.addEventListener("change", applyTheme);
async function load() {
  const auth = window.royalGuest.active ? {user:window.royalGuest.user} : await api("/api/auth/me");
  user = auth.user;
  if (user?.guest) user.hasAvatar = !!window.royalGuest.avatarUrl();
  if (!user) return authScreen();
  document.body.classList.remove("auth-mode");
  [items, settings, gallery] = await Promise.all([
    api("/api/items"),
    api("/api/settings"),
    api("/api/gallery"),
  ]);
  applyTheme();
  window.paintRoyalAvatar?.();
  localizeNav();
  setView(view);
}
function setView(v) {
  view = v;
  const group =
    Object.keys(groupViews).find((g) => groupViews[g].includes(v)) ||
    "workspace";
  showGroup(group);
  $("#breadcrumbs").textContent = "ROYAL / " + names[v].toUpperCase();
  document
    .querySelectorAll("#nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  render();
}
function header(title, sub, button) {
  return `<div class="page-head"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${button ? `<button class="primary" data-add="${button}">+ New ${button}</button>` : ""}</div>`;
}
function itemHTML(i) {
  const note = i.kind === "note" ? window.royalNoteDrawing?.parse(i.body) : null;
  const details = note ? note.text : i.body;
  const drawingUrl = user?.guest ? window.royalGuest.imageUrl(note?.drawingId) : `/api/gallery/${note?.drawingId}/image`;
  const drawing = note?.drawingId && /^[a-f0-9-]{36}$/.test(note.drawingId) ? `<img class="note-preview" src="${esc(drawingUrl)}" alt="Drawing in ${esc(i.title)}" loading="lazy">` : "";
  return `<div class="item"><input class="check" type="checkbox" data-check="${i.id}" ${i.status === "done" ? "checked" : ""} aria-label="Complete ${esc(i.title)}"><div class="grow"><strong style="${i.status === "done" ? "text-decoration:line-through;opacity:.6" : ""}">${esc(i.title)}</strong>${details ? `<p>${esc(details)}</p>` : ""}${drawing}<small>${i.due ? niceDate(i.due) + " · " : ""}${i.kind.toUpperCase()}</small></div><div class="item-actions"><button data-edit="${i.id}" title="Edit">✎</button><button data-delete="${i.id}" title="Delete">✕</button></div></div>`;
}
function listHTML(arr, empty = "Nothing here yet. Add your first item.") {
  return arr.length
    ? arr.map(itemHTML).join("")
    : `<div class="empty">${empty}</div>`;
}
function home() {
  const open = items.filter((i) => i.kind === "task" && i.status === "open"),
    events = items
      .filter((i) => i.kind === "event" && i.status === "open")
      .sort((a, b) => a.due.localeCompare(b.due));
  return `<div class="page"><section class="hero"><div><div class="eyebrow">WELCOME TO ROYAL</div><h1>Everything in its place.<br>Every day with purpose.</h1><p>Plan your days, keep your ideas, and move your work forward.</p><button class="primary" data-add="task">+ Plan something</button><p class="hero-quote">“Small steps create great things.”</p></div><img class="mark hero-logo" src="/royal-logo.png" alt="" aria-hidden="true"></section><div class="stats"><div class="card stat"><small>Open tasks</small><strong>${open.length}</strong><em>Keep moving</em></div><div class="card stat"><small>Projects</small><strong>${items.filter((i) => i.kind === "project").length}</strong><em>In your workspace</em></div><div class="card stat"><small>Goals</small><strong>${items.filter((i) => i.kind === "goal").length}</strong><em>What matters</em></div><div class="card stat"><small>Events</small><strong>${events.length}</strong><em>On your calendar</em></div></div><div class="grid2"><div class="card panel"><div class="panel-head"><h2>What’s next</h2><button class="link" data-view="tasks">View all</button></div>${listHTML(open.slice(0, 5), "No open tasks. Add one when you are ready.")}</div><div class="card panel"><div class="panel-head"><h2>Upcoming events</h2><button class="link" data-view="events">Calendar</button></div>${listHTML(events.slice(0, 4), "No events scheduled yet.")}</div></div><div class="card panel" style="margin-top:20px"><div class="panel-head"><h2>Quick access</h2></div><div class="quick"><button data-add="note"><b>▤</b>New note<br><small>Capture a thought</small></button><button data-add="goal"><b>◇</b>New goal<br><small>Set a direction</small></button><button data-view="weather"><b>☀</b>Weather & GPS<br><small>See local conditions</small></button><button data-view="clock"><b>◷</b>Clock<br><small>Timer and alarms</small></button></div></div></div>`;
}
function collection(v) {
  const k = kindOf[v],
    arr = items.filter((i) => i.kind === k),
    sub = {
      tasks: "Turn plans into progress.",
      notes: "Your thoughts, always within reach.",
      events: "Everything important, on your calendar.",
      projects: "Keep your biggest work organized.",
    };
  let content = v === "events" ? calendar(arr) : "";
  if (v === "projects")
    content += `<div class="card panel" style="margin:18px 0"><div class="panel-head"><h2>Goals</h2><button class="primary" data-add="goal">+ New goal</button></div>${listHTML(
      items.filter((i) => i.kind === "goal"),
      "Set a goal to guide your projects.",
    )}</div>`;
  return `<div class="page">${header(names[v], sub[v], k)}${content}<div class="toolbar"><input id="filter" placeholder="Search ${v}..."></div><div class="card list" id="itemList">${listHTML(arr)}</div></div>`;
}
function calendar(events) {
  const now = new Date(),
    y = now.getFullYear(),
    m = now.getMonth(),
    first = new Date(y, m, 1).getDay(),
    days = new Date(y, m + 1, 0).getDate();
  let cells = "";
  for (let n = 0; n < first + days; n++) {
    let d = n - first + 1,
      dayEvents = events.filter(
        (e) =>
          e.due &&
          new Date(e.due).getFullYear() === y &&
          new Date(e.due).getMonth() === m &&
          new Date(e.due).getDate() === d,
      );
    cells += `<div class="day ${d < 1 ? "muted" : ""} ${d === now.getDate() ? "today" : ""}"><b>${d > 0 ? d : ""}</b>${dayEvents.map((e) => `<span class="dot">${esc(e.title)}</span>`).join("")}</div>`;
  }
  const language = settings.language || "en";
  const weekdays = Array.from({ length: 7 }, (_, day) =>
    new Intl.DateTimeFormat(language, { weekday: "short" }).format(
      new Date(2023, 0, 1 + day),
    ),
  );
  return `<div class="card panel"><div class="panel-head"><h2>${now.toLocaleString(language, { month: "long", year: "numeric" })}</h2><span class="sub">${events.length} ${events.length === 1 ? "event" : "events"}</span></div><div class="calendar">${weekdays.map((d) => `<div class="sub">${d}</div>`).join("")}${cells}</div></div>`;
}
function toolsView(v) {
  let body = "";
  if (v === "map")
    body = `<div class="card"><h2>Explore a place</h2><p class="sub">Search a city on OpenStreetMap or use your current location.</p><form id="mapForm"><input id="place" placeholder="City or address" value="${esc(settings.city || "New York")}"><button class="primary">Show map</button><button class="secondary" type="button" id="locate">Use my GPS</button></form><div id="mapHolder"></div><p class="notice">Map data: OpenStreetMap. Location requires your browser’s permission.</p></div>`;
  if (v === "translate")
    body = `<div class="card"><h2>Translate text</h2><p class="sub">Translate between 30 languages with the public MyMemory service.</p><textarea id="sourceText" rows="6" placeholder="Write your text..."></textarea><form id="translateForm" style="margin-top:12px"><label>From <select id="sourceLang">${Object.entries(
      languages,
    )
      .map(
        ([k, n]) =>
          `<option value="${k}" ${k === "en" ? "selected" : ""}>${n}</option>`,
      )
      .join(
        "",
      )}</select></label><label>To <select id="targetLang">${Object.entries(
      languages,
    )
      .map(
        ([k, n]) =>
          `<option value="${k}" ${k === "es" ? "selected" : ""}>${n}</option>`,
      )
      .join(
        "",
      )}</select></label><button class="primary">Translate</button></form><div class="result" id="translation">Your translation will appear here.</div><p class="notice">Some language pairs have limited public data. Check important translations with a fluent speaker.</p></div>`;
  if (v === "weather")
    body = `<div class="card weather-card"><h2>Weather & GPS</h2><p class="sub">Live conditions, forecast, and location in one place.</p><form id="weatherForm"><input id="weatherCity" value="${esc(settings.city || "New York")}" placeholder="City" required><button class="primary">Get weather</button><button type="button" class="secondary" id="locate">Use my GPS</button></form><div id="weatherResult" class="result">Loading weather...</div><div id="mapHolder"></div><p class="notice">Weather: Open-Meteo · Map: OpenStreetMap. GPS requires browser permission.</p></div>`;
  if (v === "gallery")
    body = `<div class="card"><h2>Your gallery</h2><p class="sub">Upload and organize your own images. Each image is stored in your account.</p><form id="galleryForm"><input id="galleryFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required><input id="galleryName" placeholder="Image name" maxlength="120"><button class="primary">Add image</button></form><p class="notice">PNG, JPEG, WebP or GIF, up to 600 KB each.</p><div id="galleryGrid" class="gallery-grid"></div></div>`;
  if (v === "about")
    body = `<div class="card"><div class="eyebrow">AMEER THE PRINCE</div><h2>About Ameer</h2><p>Explore Ameer’s portfolio and projects.</p><div class="about-links"><a class="primary" href="https://ameer-protofilo.vercel.app/" target="_blank" rel="noopener noreferrer">Portfolio ↗</a><a class="secondary" href="https://github.com/ameer-maro" target="_blank" rel="noopener noreferrer">GitHub: ameer-maro ↗</a><a class="secondary" href="https://github.com/ameer-maro/ROYAL" target="_blank" rel="noopener noreferrer">Royal repository ↗</a></div></div>`;
  if (v === "code")
    body = `<div class="card"><h2>Code runner</h2><p class="sub">Choose JavaScript or HTML/CSS and run it in an isolated browser frame.</p><label>Language <select id="codeLanguage"><option value="js">JavaScript</option><option value="html">HTML & CSS</option></select></label><textarea class="codearea" id="codeText" spellcheck="false">const message = 'Hello, Royal!';\nconsole.log(message);\nconsole.log(2 + 2);</textarea><button class="primary" id="runCode" style="margin-top:12px">Run code</button><div class="result" id="codeOutput">Output will appear here.</div><p class="notice">This browser runner supports JavaScript and HTML/CSS. Other languages need a separate sandbox service.</p></div>`;
  if (v === "search")
    body = `<div class="card"><h2>Research</h2><p class="sub">Explore an encyclopedia topic with a summary, source, and image when available.</p><form id="searchForm"><input id="searchQuery" placeholder="What do you want to research?" style="flex:1" required><button class="primary">Research</button></form><div id="searchImage"></div><div class="result" id="searchAnswer">Start researching a topic.</div><div id="searchSources" class="notice"></div><p class="notice">Research comes from Wikipedia. It may not cover current news.</p></div>`;
  return `<div class="page toolbox">${header(names[v], { translate: "Bridge language barriers.", weather: "Live conditions and location.", gallery: "Your personal images.", about: "Meet the person behind the workspace.", code: "Experiment with code instantly.", search: "Explore a topic." }[v])}${body}</div>`;
}
function settingsView() {
  const themes = [
    ["black", "Black & white", "Clean monochrome"],
    ["blue", "Blue & white", "Royal blue glass"],
    ["gold", "Gold & black", "Warm royal contrast"],
  ];
  const current = ({system:"blue",sky:"blue",midnight:"blue",aurora:"blue",rose:"gold",sand:"gold",graphite:"black"})[settings.theme] || settings.theme || "blue";
  return `<div class="page settings-page">${header("Settings", "Shape Royal around your day.")}
    <div class="settings-intro card"><span class="settings-intro-mark">✦</span><div><div class="eyebrow">MAKE IT YOURS</div><h2>Your space, your atmosphere.</h2><p>Choose a look, set your pace, and make every detail feel right.</p></div></div>
    <div class="settings-grid"><section class="card panel"><h2>Appearance</h2><p class="sub">${user?.guest ? 'Your theme is saved in this browser.' : 'Your theme follows you across devices.'} Choose a palette here; use the top bar to switch between its light and dark style.</p><label>Display name<input id="settingName" value="${esc(settings.name || "")}" placeholder="What should Royal call you?"></label><label class="theme-select-label">Palette<select id="settingTheme">${themes.map(([value, label]) => `<option value="${value}" ${current === value ? "selected" : ""}>${label}</option>`).join("")}</select></label><div class="theme-grid" role="group" aria-label="Choose theme">${themes.map(([value, label, description]) => `<button type="button" class="theme-choice ${current === value ? "selected" : ""}" data-theme-choice="${value}" aria-pressed="${current === value}"><span class="theme-swatch theme-swatch-${value}"></span><strong>${label}</strong><small>${description}</small></button>`).join("")}</div></section>
    <section class="card panel"><h2>Comfort & language</h2><p class="sub">Tune the rhythm and readability.</p><label>Motion<select id="settingMotion"><option value="full" ${settings.motion !== "calm" && settings.motion !== "off" ? "selected" : ""}>Expressive</option><option value="calm" ${settings.motion === "calm" ? "selected" : ""}>Calm</option><option value="off" ${settings.motion === "off" ? "selected" : ""}>Still</option></select></label><label>Text size<select id="settingTypeScale"><option value="standard" ${settings.typeScale !== "large" ? "selected" : ""}>Standard</option><option value="large" ${settings.typeScale === "large" ? "selected" : ""}>Larger</option></select></label><label>Interface language<select id="settingLanguage"><option value="en" ${settings.language === "en" || !settings.language ? "selected" : ""}>English</option><option value="es" ${settings.language === "es" ? "selected" : ""}>Español</option><option value="fr" ${settings.language === "fr" ? "selected" : ""}>Français</option><option value="ar" ${settings.language === "ar" ? "selected" : ""}>العربية</option></select></label><label>Default city<input id="settingCity" value="${esc(settings.city || "New York")}" placeholder="City for weather and map"></label><p class="notice">Royal’s interface is available in four languages. Your own notes and external results keep their original language.</p></section></div><div class="settings-actions"><button class="primary" id="saveSettings">Save preferences</button><span id="settingsSaveStatus" role="status"></span></div><section class="card panel data-panel"><h2>Your data</h2><p class="sub">Download your tasks, notes, events, projects, goals, and preferences.</p><button class="secondary" id="exportData">Download JSON</button></section></div>`;
}
function accountView() {
  if (user?.guest) return `<div class="page">${header('Guest workspace','Your work is saved in this browser only.')}<section class="account-hero card"><div class="account-avatar">G</div><div><div class="eyebrow">GUEST PROFILE</div><h2>${esc(settings.name || 'Guest')}</h2><p>Only on this device</p></div><button class="secondary account-signout" id="leaveGuest">Exit guest mode</button></section><section class="card panel photo-card"><div><h2>Profile photo</h2><p class="sub">Choose a photo for this browser.</p></div><form id="guestPhotoForm"><input id="profilePhoto" type="file" accept="image/*,.heic,.heif" aria-label="Choose profile photo" required><img id="profilePhotoPreview" class="photo-preview" alt="Selected profile photo preview" hidden><button class="secondary">Save photo</button></form><p class="notice" id="photoResult" role="status">Choose a photo up to 20 MB. Royal resizes it for your profile.</p></section><section class="card panel"><h2>You are exploring as a guest</h2><p class="sub">Tasks, notes, drawings, gallery images and preferences stay on this device. They do not sync with an account.</p><div class="quick"><button id="guestSignIn"><b>♙</b>Sign in or create an account<br><small>Use Royal on more devices</small></button><button id="exportData"><b>⇩</b>Download guest data<br><small>Keep a copy of your work</small></button></div></section></div>`;
  const counts = {
    tasks: items.filter((i) => i.kind === "task").length,
    notes: items.filter((i) => i.kind === "note").length,
    projects: items.filter((i) => i.kind === "project").length,
    goals: items.filter((i) => i.kind === "goal").length,
  };
  return `<div class="page">${header("Your account", "Manage your identity and keep your workspace secure.")}<section class="account-hero card"><div class="account-avatar">${esc((settings.name || user.email)[0].toUpperCase())}</div><div><div class="eyebrow">ROYAL MEMBER</div><h2>${esc(settings.name || window.royalLabel?.("Your account") || "Your account")}</h2><p>${esc(user.email)}</p><small>Member since ${new Date(user.created).toLocaleDateString(settings.language || "en", { year: "numeric", month: "long", day: "numeric" })}</small></div><button class="secondary account-signout" id="logout">Sign out</button></section><div class="account-stats">${Object.entries(
    counts,
  )
    .map(
      ([key, count]) =>
        `<div class="card"><b>${count}</b><span>${key}</span></div>`,
    )
    .join(
      "",
    )}</div><div class="settings-grid"><div class="card panel"><h2>Security</h2><p class="sub">Change your password. Other sessions will be signed out.</p><form id="passwordForm" class="account-form"><label>Current password<input type="password" id="currentPassword" autocomplete="current-password" required></label><label>New password<input type="password" id="newPassword" autocomplete="new-password" minlength="10" required></label><button class="primary">Update password</button><p id="passwordResult" role="status"></p></form></div><div class="card panel"><h2>Workspace controls</h2><p class="sub">Customize your display and export your data.</p><button class="secondary" data-view="settings">Open settings</button><p class="sub" style="margin-top:22px">This session belongs to ${esc(user.email)}.</p></div></div></div>`;
}
function render() {
  const c = $("#content");
  c.innerHTML =
    view === "home"
      ? home()
      : kindOf[view]
        ? collection(view)
        : view === "settings"
          ? settingsView()
    : view === "calculator" ? `<div class="page"><div class="page-head"><div><h1>Calculator</h1><p class="sub">Quick arithmetic for your day.</p></div></div></div>`
    : view === "account"
            ? accountView()
            : toolsView(view);
  if (view === "home") {
    c.querySelector(".page").insertAdjacentHTML(
      "beforeend",
      '<section class="card panel news-panel"><div class="panel-head"><h2>World news</h2><small>BBC News · refreshes hourly</small></div><div id="newsList" class="news-list"><p class="sub">Loading headlines...</p></div></section>',
    );
    loadNews();
  }
  if (view === "account" && !user?.guest) {
    c.querySelector(".page").insertAdjacentHTML(
      "beforeend",
      `<section class="card panel profile-card"><h2>Profile</h2><p class="sub">Choose a unique username for your Royal account.</p><form id="usernameForm"><label>Username<input id="profileUsername" required pattern="[a-zA-Z0-9_]{3,24}" maxlength="24" value="${esc(user.username || "")}"></label><button class="primary">Save username</button></form><p id="usernameResult" role="status"></p></section>`,
    );
    c.querySelector(".account-hero .eyebrow").textContent =
      "@" + (user.username || "member");
    c.querySelector(".page").insertAdjacentHTML(
      "beforeend",
      `<section class="card panel account-data-panel"><div class="panel-head"><h2>Stored in your account</h2><span class="sub">Private to ${esc(user.username || user.email)}</span></div><div class="account-data-grid"><div><strong>${items.filter((item) => item.kind === "task").length}</strong><span>Tasks</span></div><div><strong>${items.filter((item) => item.kind === "note").length}</strong><span>Notes</span></div><div><strong>${items.filter((item) => item.kind === "event").length}</strong><span>Events</span></div><div><strong>${items.filter((item) => item.kind === "project").length}</strong><span>Projects</span></div><div><strong>${items.filter((item) => item.kind === "goal").length}</strong><span>Goals</span></div><div><strong>${items.filter((item) => item.kind === "snippet").length}</strong><span>Code projects</span></div><div><strong>${items.filter((item) => item.kind === "alarm").length}</strong><span>Alarms</span></div><div><strong>${gallery.length}</strong><span>Gallery images</span></div></div><p class="notice">Your workspace, saved code, gallery, and preferences are linked to your account. Sign in on another device to find them again.</p></section>`,
    );
  }
  if (view === "weather") {
    showWeather(settings.city || "New York");
    showMap(settings.city || "New York");
  }
  if (view === "gallery") loadGallery();
}
async function loadNews() {
  const box = $("#newsList");
  try {
    const result = await api("/api/news");
    if (!box.isConnected) return;
    box.innerHTML = result.items.length
      ? result.items
          .map(
            (n) =>
              `<a class="news-item" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer"><span class="news-thumb">${n.image ? `<img src="${esc(n.image)}" alt="" loading="lazy" onerror="this.hidden=true">` : ""}<span class="news-thumb-fallback" aria-hidden="true">✦</span></span><span class="news-copy"><span class="news-source"><b class="news-bbc-logo">BBC</b> WORLD</span><strong>${esc(n.title)}</strong>${n.description ? `<span class="news-description">${esc(n.description)}</span>` : ""}<small>${esc(n.date ? new Date(n.date).toLocaleDateString(settings.language || "en", { month: "short", day: "numeric" }) : "BBC News")} · ${esc(window.royalLabel?.("Read story") || "Read story")} ↗</small></span></a>`,
          )
          .join("")
      : '<p class="sub">No headlines available right now.</p>';
  } catch (error) {
    if (box.isConnected) box.textContent = "News is temporarily unavailable.";
  }
}
setInterval(() => { if (view === 'home' && user) loadNews(); }, 3600000);
async function showWeather(city) {
  const box = $("#weatherResult");
  box.textContent = "Loading weather...";
  try {
    const w = await api("/api/weather?q=" + encodeURIComponent(city));
    const c = w.current;
    const mood =
      [71, 73, 75, 77, 85, 86].includes(c.weather_code) || c.temperature_2m <= 0
        ? "snow"
        : c.precipitation > 0 ||
            [
              51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
            ].includes(c.weather_code)
          ? "rain"
          : c.weather_code <= 2
            ? "sun"
            : "cloud";
    document.querySelector(".weather-card")?.setAttribute("data-mood", mood);
    window.updateRoyalEarth?.(w);
    box.innerHTML = `<strong style="font-size:24px">${esc(w.place)} · ${Math.round(c.temperature_2m)}°C</strong><p>Feels like ${Math.round(c.apparent_temperature)}°C · Humidity ${c.relative_humidity_2m}% · Wind ${c.wind_speed_10m} km/h</p><div class="forecast">${w.daily.time.map((date, i) => `<div><b>${esc(date)}</b><span>${Math.round(w.daily.temperature_2m_min[i])}° – ${Math.round(w.daily.temperature_2m_max[i])}°C</span></div>`).join("")}</div>`;
  } catch (e) {
    box.textContent = e.message;
  }
}
async function loadGallery() {
  gallery = await api("/api/gallery");
  const grid = $("#galleryGrid");
  if (!grid) return;
  grid.innerHTML = gallery.length
    ? gallery
        .map(
          (g) =>
            `<figure><img src="${user?.guest ? esc(window.royalGuest.imageUrl(g.id)) : `/api/gallery/${g.id}/image`}" alt="${esc(g.name)}"><figcaption>${esc(g.name)} <button type="button" data-photo-delete="${g.id}" aria-label="Delete ${esc(g.name)}">✕</button></figcaption>${g.source ? `<a class="gallery-source" href="${esc(g.source)}" target="_blank" rel="noopener noreferrer">Creator & license ↗</a>` : ''}<div class="gallery-download"><select aria-label="Download format" data-photo-format="${g.id}"><option value="png">PNG</option><option value="jpeg">JPG</option><option value="webp">WebP</option></select><button type="button" class="secondary" data-photo-download="${g.id}">Download</button></div></figure>`,
        )
        .join("")
    : '<p class="sub">No images yet. Add your first one above.</p>';
}
function openEditor(kind, id) {
  editing = id || null;
  const item = items.find((i) => i.id === id);
  $("#formKind").textContent = (id ? "EDIT " : "NEW ") + kind.toUpperCase();
  $("#formHeading").textContent = id ? "Edit " + kind : "Create " + kind;
  $("#itemTitle").value = item?.title || "";
  const note = kind === "note" ? window.royalNoteDrawing?.parse(item?.body || "") : null;
  $("#itemBody").value = note ? note.text : item?.body || "";
  $("#itemDue").value = item?.due || "";
  $("#dueLabel").style.display = ["event", "task", "goal"].includes(kind)
    ? "flex"
    : "none";
  $("#editor").dataset.kind = kind;
  $("#editor").showModal();
  window.royalNoteDrawing?.open(kind === "note", note?.drawingId || null);
}
async function showMap(place) {
  const holder = $("#mapHolder");
  if (!holder) return;
  holder.textContent = "Finding place...";
  try {
    const p = await api("/api/geocode?q=" + encodeURIComponent(place));
    if (!holder.isConnected) return;
    const q = encodeURIComponent(place),
      lat = p.lat,
      lon = p.lon;
    holder.innerHTML = `<iframe class="mapframe" title="Map of ${esc(place)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.025}%2C${lat - 0.025}%2C${lon + 0.025}%2C${lat + 0.025}&layer=mapnik&marker=${lat}%2C${lon}"></iframe><p class="notice">${esc(p.name)} · <a href="https://www.openstreetmap.org/search?query=${q}" target="_blank" rel="noopener">Open in OpenStreetMap ↗</a></p>`;
  } catch (e) {
    if (holder.isConnected) holder.textContent = e.message;
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === 'enterGuest') { window.royalGuest.enter(); await load(); return; }
  if (b.id === 'guestSignIn') { window.royalGuest.leave(); user = null; authScreen(); return; }
    if (b.id === 'leaveGuest') { window.royalGuest.leave(); user = null; items = []; settings = {}; gallery = []; authScreen(); return; }
  try {
    if (b.dataset.themeChoice) {
      $("#settingTheme").value = b.dataset.themeChoice;
      const preview = `${b.dataset.themeChoice}-${settings.themeMode || (systemTheme.matches?"dark":"light")}`;
      document.body.dataset.theme = preview;
      document.body.classList.toggle(
        "dark",
        preview.endsWith("-dark"),
      );
      document.querySelectorAll(".theme-choice").forEach((choice) => {
        const selected = choice === b;
        choice.classList.toggle("selected", selected);
        choice.setAttribute("aria-pressed", String(selected));
      });
      return;
    }
    if (b.dataset.view) return setView(b.dataset.view);
    if (b.dataset.add) return openEditor(b.dataset.add);
    if (b.dataset.edit) {
      const i = items.find((x) => x.id === b.dataset.edit);
      return openEditor(i.kind, i.id);
    }
    if (b.dataset.delete) {
      if (!confirm("Delete this item?")) return;
      await api("/api/items/" + b.dataset.delete, "DELETE");
      items = items.filter((i) => i.id !== b.dataset.delete);
      render();
      toast("Item deleted");
    }
    if (b.id === "closeDialog" || b.id === "cancelDialog") $("#editor").close();
    if (b.id === "themeToggle") {
      const themeMode = document.body.classList.contains("dark") ? "light" : "dark";
      await api("/api/settings", "PUT", { themeMode });
      settings.themeMode = themeMode;
      applyTheme();
    }
    if (b.id === "locate") {
      navigator.geolocation?.getCurrentPosition(
        (p) => {
          $("#mapHolder").innerHTML =
            `<iframe class="mapframe" title="Your location" src="https://www.openstreetmap.org/export/embed.html?bbox=${p.coords.longitude - 0.01}%2C${p.coords.latitude - 0.01}%2C${p.coords.longitude + 0.01}%2C${p.coords.latitude + 0.01}&layer=mapnik&marker=${p.coords.latitude}%2C${p.coords.longitude}"></iframe>`;
        },
        () => toast("Location permission was denied"),
      );
    }
    if (b.id === "runCode") runCode();
    if (b.id === "saveSettings") {
      settings = {
        ...settings,
        name: $("#settingName").value,
        theme: $("#settingTheme").value,
        motion: $("#settingMotion").value,
        typeScale: $("#settingTypeScale").value,
        language: $("#settingLanguage").value,
        city: $("#settingCity").value,
      };
      await api("/api/settings", "PUT", settings);
      applyTheme();
      localizeNav();
      toast("Settings saved");
      $("#settingsSaveStatus").textContent = user?.guest ? "Saved in this browser." : "Saved across your devices.";
    }
    if (b.id === "exportData") {
      const blob = new Blob([JSON.stringify(user?.guest ? window.royalGuest.exportData() : { items, settings }, null, 2)], {
          type: "application/json",
        }),
        a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "royal-workspace.json";
      a.click();
      URL.revokeObjectURL(a.href);
    }
  } catch (err) {
    toast(err.message);
  }
});
document.addEventListener("change", async (e) => {
  if (e.target.dataset.check) {
    try {
      await api("/api/items/" + e.target.dataset.check, "PATCH", {
        status: e.target.checked ? "done" : "open",
      });
      items = await api("/api/items");
      render();
    } catch (err) {
      toast(err.message);
    }
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "filter") {
    const q = e.target.value.toLowerCase();
    $("#itemList").innerHTML = listHTML(
      items.filter(
        (i) =>
          i.kind === kindOf[view] &&
          (i.title + " " + i.body).toLowerCase().includes(q),
      ),
    );
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    if (e.target.id === "itemForm") {
      const kind = $("#editor").dataset.kind,
        body = {
          kind,
          title: $("#itemTitle").value,
          body: $("#itemBody").value,
          due: $("#itemDue").value,
        };
      if (kind === "note") body.body = await window.royalNoteDrawing.save(body.body, body.title);
      await api(
        editing ? "/api/items/" + editing : "/api/items",
        editing ? "PATCH" : "POST",
        body,
      );
      $("#editor").close();
      items = await api("/api/items");
      render();
      toast(editing ? "Item updated" : "Item created");
    }
    if (e.target.id === "searchForm") {
      $("#searchAnswer").textContent = "Finding an answer...";
      $("#searchSources").textContent = "";
      const result = await api(
        "/api/search?q=" + encodeURIComponent($("#searchQuery").value),
      );
      $("#searchAnswer").textContent = result.answer;
      $("#searchSources").innerHTML = result.sources
        .map(
          (s) =>
            `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)} ↗</a>`,
        )
        .join(" · ");
    }
    if (e.target.id === "mapForm") showMap($("#place").value);
    if (e.target.id === "weatherForm") showWeather($("#weatherCity").value);
    if (e.target.id === "translateForm") {
      $("#translation").textContent = "Translating...";
      const result = await api("/api/translate", "POST", {
        text: $("#sourceText").value,
        source: $("#sourceLang").value,
        lang: $("#targetLang").value,
      });
      $("#translation").textContent = result.text;
    }
    if (e.target.id === "imageForm") {
      $("#imageResult").textContent = "Generating...";
      const result = await api("/api/image", "POST", {
        prompt: $("#imagePrompt").value,
      });
      $("#imageResult").innerHTML =
        `<img alt="Generated artwork" style="max-width:100%" src="${result.image}">`;
    }
  } catch (err) {
    toast(err.message);
    if (view === "image") $("#imageResult").textContent = err.message;
    if (view === "translate") $("#translation").textContent = err.message;
    if (view === "search") $("#searchAnswer").textContent = err.message;
  }
});
function runCode() {
  const output = $("#codeOutput");
  output.textContent = "Running...";
  const frame = document.createElement("iframe");
  frame.sandbox = "allow-scripts";
  frame.style.display = "none";
  document.body.append(frame);
  const id = crypto.randomUUID(),
    listener = (e) => {
      if (e.source !== frame.contentWindow || e.data?.id !== id) return;
      output.textContent = e.data.lines.join("\n");
      window.removeEventListener("message", listener);
      frame.remove();
    };
  window.addEventListener("message", listener);
  const code = $("#codeText").value;
  frame.srcdoc = `<script>const lines=[];console.log=(...a)=>lines.push(a.map(x=>String(x)).join(' '));try{(new Function(${JSON.stringify(code)}))()}catch(e){lines.push(e.toString())}parent.postMessage({id:${JSON.stringify(id)},lines},'*')<\/script>`;
  setTimeout(() => {
    if (frame.isConnected) {
      output.textContent = "Execution timed out or produced no output.";
      frame.remove();
      window.removeEventListener("message", listener);
    }
  }, 2000);
}
$("#today").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "short",
  day: "numeric",
});
load().catch((e) => {
  authScreen();
  $('#authError').textContent = e.message;
});
document.addEventListener(
  "click",
  async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "showLogin") setAuthMode("login");
    if (b.id === "showRegister") setAuthMode("register");
    if (b.id === "logout") {
      await api("/api/auth/logout", "POST");
      user = null;
      window.paintRoyalAvatar?.();
      items = [];
      view = "home";
      authScreen();
    }
    if (b.dataset.photoDelete) {
      if (items.some(i => i.kind === 'note' && window.royalNoteDrawing?.parse(i.body).drawingId === b.dataset.photoDelete)) {
        toast('This image belongs to a note. Remove the sketch from the note first.');
        return;
      }
      if (!confirm("Delete this image?")) return;
      await api("/api/gallery/" + b.dataset.photoDelete, "DELETE");
      await loadGallery();
    }
  },
  true,
);
document.addEventListener(
  "submit",
  async (e) => {
    if (e.target.id === "authForm") {
      e.preventDefault();
      e.stopPropagation();
      $("#authError").textContent = "Signing in...";
      try {
        const mode = $("#authMode").value;
        const result = await api(
          "/api/auth/" + (mode === "register" ? "register" : "login"),
          "POST",
          {
            email: $("#authEmail").value,
            password: $("#authPassword").value,
            avatar:
              mode === "register"
                ? await window.royalSelectedPhoto?.()
                : undefined,
          },
        );
        user = result.user;
        window.royalGuest.leave();
        await load();
      } catch (error) {
        if (error.requiresVerification) verificationScreen(error.email || $('#authEmail').value);
        else $("#authError").textContent = error.message;
      }
    }
    if (e.target.id === 'verificationForm') {
      e.preventDefault(); e.stopPropagation();
      try { const result = await api('/api/auth/verify','POST',{email:$('#verificationEmail').value,code:$('#verificationCode').value}); user=result.user; await load(); }
      catch(error) { $('#verificationError').textContent=error.message; }
    }
    if (e.target.id === "galleryForm") {
      e.preventDefault();
      e.stopPropagation();
      try {
        const file = $("#galleryFile").files[0];
        if (!file || file.size > 600000)
          throw Error("Choose an image under 600 KB");
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        await api("/api/gallery", "POST", {
          name: $("#galleryName").value || file.name,
          data,
        });
        await loadGallery();
        toast("Image added");
      } catch (error) {
        toast(error.message);
      }
    }
    if (e.target.id === "searchForm") {
      e.preventDefault();
      e.stopPropagation();
      try {
        $("#searchAnswer").textContent = "Researching...";
        const result = await api(
          "/api/search?q=" + encodeURIComponent($("#searchQuery").value),
        );
        $("#searchAnswer").textContent = result.answer;
        $("#searchImage").innerHTML = result.image
          ? `<img src="${esc(result.image)}" alt="Illustration from Wikipedia" class="research-image">`
          : "";
        $("#searchSources").innerHTML = result.sources
          .map(
            (s) =>
              `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a>`,
          )
          .join(" · ");
      } catch (error) {
        $("#searchAnswer").textContent = error.message;
      }
    }
  },
  true,
);
document.addEventListener('click', async e => {
  if (e.target.id === 'backToAuth') authScreen();
  if (e.target.id === 'resendVerification') {
    e.target.disabled=true;
    try { await api('/api/auth/resend-verification','POST',{email:$('#verificationEmail').value}); $('#verificationError').textContent='A new code was sent.'; }
    catch(error) { $('#verificationError').textContent=error.message; }
    finally { setTimeout(()=>e.target.disabled=false,60000); }
  }
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.id !== "locate" || view !== "weather") return;
    e.stopImmediatePropagation();
    if (!navigator.geolocation) return toast("GPS is not available here");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const { latitude: lat, longitude: lon } = p.coords;
        $("#mapHolder").innerHTML =
          `<iframe class="mapframe" title="Your location" src="https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.02}%2C${lat - 0.02}%2C${lon + 0.02}%2C${lat + 0.02}&layer=mapnik&marker=${lat}%2C${lon}"></iframe>`;
        try {
          const w = await api("/api/weather?lat=" + lat + "&lon=" + lon);
          const c = w.current;
          window.updateRoyalEarth?.(w);
          $("#weatherResult").innerHTML =
            `<strong style="font-size:24px">Your location · ${Math.round(c.temperature_2m)}°C</strong><p>Feels like ${Math.round(c.apparent_temperature)}°C · Humidity ${c.relative_humidity_2m}%</p>`;
        } catch (error) {
          toast(error.message);
        }
      },
      () => toast("Location permission was denied"),
    );
  },
  true,
);
const originalRunCode = runCode;
runCode = function () {
  if ($("#codeLanguage")?.value !== "html") return originalRunCode();
  const out = $("#codeOutput");
  out.textContent = "";
  const frame = document.createElement("iframe");
  frame.sandbox = "allow-scripts";
  frame.title = "HTML preview";
  frame.className = "html-preview";
  frame.srcdoc = $("#codeText").value;
  out.append(frame);
};
document.addEventListener("change", (e) => {
  if (e.target.id === 'quickLanguage') {
    settings.language = e.target.value;
    api('/api/settings','PUT',{language:settings.language}).then(() => {
      render(); localizeNav();
      toast(window.royalLabel?.('Language updated') || 'Language updated');
    }).catch(error => toast(error.message));
  }
  if (e.target.id === "codeLanguage") {
    $("#codeText").value =
      e.target.value === "html"
        ? "<style>body { font-family: sans-serif; padding: 24px; background: #eef3ff; }</style>\n<h1>Hello, Royal!</h1>\n<p>Edit this HTML and CSS, then run it.</p>"
        : "console.log('Hello, Royal!');";
    $("#codeOutput").textContent = "Output will appear here.";
  }
});
document.addEventListener(
  "click",
  async (e) => {
    const button = e.target.closest("button[data-photo-download]");
    if (!button) return;
    const id = button.dataset.photoDownload,
      photo = gallery.find((g) => g.id === id),
      format = document.querySelector(`[data-photo-format="${id}"]`).value;
    try {
      const source = new Image();
      source.src = user?.guest ? window.royalGuest.imageUrl(id) : `/api/gallery/${id}/image`;
      await source.decode();
      const canvas = document.createElement("canvas");
      canvas.width = source.naturalWidth;
      canvas.height = source.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (format === "jpeg") {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(source, 0, 0);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/" + format, 0.92);
      a.download =
        (photo?.name || "royal-image").replace(/[^a-z0-9 _-]/gi, "_") +
        "." +
        (format === "jpeg" ? "jpg" : format);
      a.click();
    } catch (error) {
      toast("Could not download image");
    }
  },
  true,
);
document.addEventListener(
  "click",
  (e) => {
    const group = e.target.closest("button[data-group]");
    if (group) {
      setView(groupViews[group.dataset.group][0]);
      return;
    }
    if (e.target.closest(".avatar") && user) setView("account");
  },
  true,
);
document.addEventListener(
  "submit",
  async (e) => {
    if (e.target.id !== "passwordForm") return;
    e.preventDefault();
    e.stopPropagation();
    const status = $("#passwordResult");
    status.textContent = "Updating password...";
    try {
      await api("/api/auth/change-password", "POST", {
        currentPassword: $("#currentPassword").value,
        newPassword: $("#newPassword").value,
      });
      status.textContent = "Password updated. Other sessions were signed out.";
      e.target.reset();
    } catch (error) {
      status.textContent = error.message;
    }
  },
  true,
);
document.addEventListener(
  "submit",
  async (e) => {
    if (e.target.id !== "usernameForm") return;
    e.preventDefault();
    e.stopPropagation();
    const status = $("#usernameResult");
    status.textContent = "Saving...";
    try {
      const result = await api("/api/auth/username", "PUT", {
        username: $("#profileUsername").value,
      });
      user.username = result.username;
      status.textContent = "Username saved";
      document.querySelector(".account-hero .eyebrow").textContent =
        "@" + result.username;
      window.paintRoyalAvatar?.();
    } catch (error) {
      status.textContent = error.message;
    }
  },
  true,
);
document.addEventListener("click", (e) => {
  if (e.target.id === "retryLoad") location.reload();
});
