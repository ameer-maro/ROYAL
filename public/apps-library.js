// A curated directory of official services. Links open the service itself; Royal does not request credentials.
const royalAppGroups = {
  AI: [
    ["ChatGPT", "https://chatgpt.com"],
    ["Gemini", "https://gemini.google.com"],
    ["Claude", "https://claude.ai"],
    ["Grok", "https://grok.com"],
    ["DeepSeek", "https://chat.deepseek.com"],
    ["Perplexity", "https://www.perplexity.ai"],
    ["Microsoft Copilot", "https://copilot.microsoft.com"],
    ["Poe", "https://poe.com"],
    ["HuggingChat", "https://huggingface.co/chat"],
    ["Mistral Le Chat", "https://chat.mistral.ai"],
  ],
  Communication: [
    ["Gmail", "https://mail.google.com"],
    ["Outlook", "https://outlook.live.com"],
    ["Proton Mail", "https://mail.proton.me"],
    ["Slack", "https://slack.com"],
    ["Discord", "https://discord.com"],
    ["Microsoft Teams", "https://teams.microsoft.com"],
    ["Zoom", "https://zoom.us"],
    ["Google Meet", "https://meet.google.com"],
    ["Telegram", "https://web.telegram.org"],
    ["WhatsApp", "https://web.whatsapp.com"],
  ],
  Development: [
    ["GitHub", "https://github.com"],
    ["GitLab", "https://gitlab.com"],
    ["Bitbucket", "https://bitbucket.org"],
    ["Stack Overflow", "https://stackoverflow.com"],
    ["CodePen", "https://codepen.io"],
    ["Replit", "https://replit.com"],
    ["Vercel", "https://vercel.com"],
    ["Netlify", "https://www.netlify.com"],
    ["Docker Hub", "https://hub.docker.com"],
    ["Hugging Face", "https://huggingface.co"],
  ],
  Productivity: [
    ["Notion", "https://www.notion.so"],
    ["Trello", "https://trello.com"],
    ["Asana", "https://asana.com"],
    ["ClickUp", "https://clickup.com"],
    ["Todoist", "https://todoist.com"],
    ["Airtable", "https://airtable.com"],
    ["Monday.com", "https://monday.com"],
    ["Evernote", "https://evernote.com"],
    ["Obsidian", "https://obsidian.md"],
    ["Linear", "https://linear.app"],
  ],
  Design: [
    ["Figma", "https://figma.com"],
    ["Canva", "https://canva.com"],
    ["Adobe Express", "https://express.adobe.com"],
    ["Photopea", "https://photopea.com"],
    ["Pixlr", "https://pixlr.com"],
    ["Framer", "https://framer.com"],
    ["Webflow", "https://webflow.com"],
    ["Dribbble", "https://dribbble.com"],
    ["Behance", "https://behance.net"],
    ["Unsplash", "https://unsplash.com"],
  ],
  Research: [
    ["Wikipedia", "https://wikipedia.org"],
    ["Google Scholar", "https://scholar.google.com"],
    ["arXiv", "https://arxiv.org"],
    ["PubMed", "https://pubmed.ncbi.nlm.nih.gov"],
    ["Semantic Scholar", "https://semanticscholar.org"],
    ["Internet Archive", "https://archive.org"],
    ["Project Gutenberg", "https://gutenberg.org"],
    ["Our World in Data", "https://ourworldindata.org"],
    ["WolframAlpha", "https://wolframalpha.com"],
    ["OpenAlex", "https://openalex.org"],
  ],
  Learning: [
    ["Khan Academy", "https://khanacademy.org"],
    ["Coursera", "https://coursera.org"],
    ["edX", "https://edx.org"],
    ["Duolingo", "https://duolingo.com"],
    ["freeCodeCamp", "https://freecodecamp.org"],
    ["MDN Web Docs", "https://developer.mozilla.org"],
    ["W3Schools", "https://w3schools.com"],
    ["Brilliant", "https://brilliant.org"],
    ["MIT OpenCourseWare", "https://ocw.mit.edu"],
    ["TED", "https://ted.com"],
  ],
  Media: [
    ["YouTube", "https://youtube.com"],
    ["Spotify", "https://open.spotify.com"],
    ["Apple Music", "https://music.apple.com"],
    ["SoundCloud", "https://soundcloud.com"],
    ["Vimeo", "https://vimeo.com"],
    ["Twitch", "https://twitch.tv"],
    ["Netflix", "https://netflix.com"],
    ["Disney+", "https://disneyplus.com"],
    ["Letterboxd", "https://letterboxd.com"],
    ["Goodreads", "https://goodreads.com"],
  ],
  Files: [
    ["Google Drive", "https://drive.google.com"],
    ["Dropbox", "https://dropbox.com"],
    ["OneDrive", "https://onedrive.live.com"],
    ["iCloud", "https://icloud.com"],
    ["Box", "https://box.com"],
    ["WeTransfer", "https://wetransfer.com"],
    ["Adobe Acrobat", "https://acrobat.adobe.com"],
    ["Google Docs", "https://docs.google.com"],
    ["Google Sheets", "https://sheets.google.com"],
    ["Google Photos", "https://photos.google.com"],
  ],
  Planning: [
    ["Google Calendar", "https://calendar.google.com"],
    ["Outlook Calendar", "https://outlook.live.com/calendar"],
    ["Google Maps", "https://maps.google.com"],
    ["OpenStreetMap", "https://openstreetmap.org"],
    ["Google Translate", "https://translate.google.com"],
    ["DeepL", "https://deepl.com/translator"],
    ["Google Flights", "https://google.com/travel/flights"],
    ["Booking.com", "https://booking.com"],
    ["Wise", "https://wise.com"],
    ["XE", "https://xe.com"],
  ],
};
const royalApps = Object.entries(royalAppGroups).flatMap(([category, list]) =>
  list.map(([name, url]) => ({ name, url, category })),
);
function royalAppsView() {
  return `<div class="page"><div class="page-head"><div><div class="eyebrow">EXPLORE</div><h1>Apps library</h1><p>100 useful destinations, organized for your work and life.</p></div></div><section class="section-art" data-section-art="apps"><div class="section-art-copy"><small>OPEN NEW POSSIBILITIES</small><blockquote>“The right tool can change how far an idea goes.”</blockquote></div><span class="section-art-symbol" aria-hidden="true">✦ 100</span></section><div class="card apps-toolbar"><label>Find an app<input id="appsSearch" type="search" placeholder="Search apps, tools, or categories" autocomplete="off"></label><label>Category<select id="appsCategory"><option value="all">All categories</option><option value="favorites">My favorites</option>${Object.keys(
    royalAppGroups,
  )
    .map((c) => `<option value="${c}">${c}</option>`)
    .join(
      "",
    )}</select></label><span id="appsCount" aria-live="polite"></span></div><div id="appsGrid" class="apps-grid"></div><p class="notice">Official links open in a new tab. Sign in to each service on its own website.</p></div>`;
}
function royalFavoriteSet() {
  try {
    return new Set(JSON.parse(settings.appFavorites || "[]"));
  } catch {
    return new Set();
  }
}
const royalAppIcon = (name) =>
  "/app-icons/" +
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") +
  ".png";
function paintRoyalApps() {
  const grid = document.getElementById("appsGrid");
  if (!grid) return;
  const term = document.getElementById("appsSearch").value.trim().toLowerCase(),
    category = document.getElementById("appsCategory").value,
    favorites = royalFavoriteSet();
  const matches = royalApps.filter(
    (a) =>
      (category === "all" ||
        (category === "favorites"
          ? favorites.has(a.name)
          : a.category === category)) &&
      (!term || `${a.name} ${a.category}`.toLowerCase().includes(term)),
  );
  document.getElementById("appsCount").textContent =
    {
      es: `${matches.length} de 100 aplicaciones`,
      fr: `${matches.length} sur 100 applications`,
      ar: `${matches.length} من ١٠٠ تطبيق`,
    }[settings.language] || `${matches.length} of 100 apps`;
  grid.innerHTML =
    matches
      .map(
        (a) =>
          `<article class="app-tile card" data-app-url="${esc(a.url)}" tabindex="0" role="link" aria-label="Open ${esc(a.name)}"><div class="app-icon" aria-hidden="true"><span>${esc(a.name[0])}</span><img src="${royalAppIcon(a.name)}" alt="" loading="lazy" onerror="this.remove()"></div><div><strong>${esc(a.name)}</strong><small>${esc(a.category)}</small></div><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(a.name)}">Open ↗</a><button type="button" data-favorite="${esc(a.name)}" aria-pressed="${favorites.has(a.name)}" aria-label="${favorites.has(a.name) ? "Remove" : "Add"} ${esc(a.name)} ${favorites.has(a.name) ? "from" : "to"} favorites">${favorites.has(a.name) ? "★" : "☆"}</button></article>`,
      )
      .join("") || '<p class="sub">No apps match this search.</p>';
}
const oldRenderForApps = render;
render = function () {
  oldRenderForApps();
  if (view === "apps") {
    document.getElementById("content").innerHTML = royalAppsView();
    paintRoyalApps();
    window.localizeRoyal?.();
  }
};
document.addEventListener("input", (e) => {
  if (e.target.id === "appsSearch") paintRoyalApps();
});
document.addEventListener("change", (e) => {
  if (e.target.id === "appsCategory") paintRoyalApps();
});
document.addEventListener("click", async (e) => {
  const tile = e.target.closest(".app-tile[data-app-url]");
  if (tile && !e.target.closest("a,button")) window.open(tile.dataset.appUrl, "_blank", "noopener,noreferrer");
  const button = e.target.closest("[data-favorite]");
  if (!button) return;
  const favorites = royalFavoriteSet(),
    name = button.dataset.favorite;
  if (favorites.has(name)) favorites.delete(name);
  else favorites.add(name);
  settings.appFavorites = JSON.stringify([...favorites]);
  paintRoyalApps();
  try {
    await api("/api/settings", "PUT", { appFavorites: settings.appFavorites });
  } catch (error) {
    toast(error.message);
  }
});
document.addEventListener("keydown", (e) => {
  const tile = e.target.closest(".app-tile[data-app-url]");
  if (tile && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); window.open(tile.dataset.appUrl, "_blank", "noopener,noreferrer"); }
});
