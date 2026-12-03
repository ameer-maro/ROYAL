const sectionArt = {
  tasks: {
    symbol: "01 · ✓",
    quote: "Great things begin with one small step.",
    caption: "MAKE PROGRESS",
  },
  notes: {
    symbol: "✎ · ✧",
    quote: "An idea becomes real when you give it a place to live.",
    caption: "KEEP THE THOUGHT",
  },
  events: {
    symbol: "12 · 24",
    quote: "Make room for the moments that matter.",
    caption: "OWN YOUR TIME",
  },
  projects: {
    symbol: "◇ · ◆",
    quote: "Build the future one deliberate move at a time.",
    caption: "THINK BIG",
  },
  weather: {
    symbol: "",
    quote: "There is always a new horizon to explore.",
    caption: "MAP & SKY",
  },
  translate: {
    symbol: "A  あ  ع  É  文",
    quote: "Every language opens another window to the world.",
    caption: "WORDS WITHOUT BORDERS",
  },
  code: {
    symbol: "< / > { }",
    quote: "Make an idea visible, one line at a time.",
    caption: "CREATE & RUN",
  },
  search: {
    symbol: "?  ✦  !",
    quote: "Curiosity is where every discovery begins.",
    caption: "KEEP EXPLORING",
  },
  gallery: {
    symbol: "▧  ✧  ▤",
    quote: "Keep the moments and images worth returning to.",
    caption: "YOUR COLLECTION",
  },
  about: {
    symbol: "A  ✦  R",
    quote: "Behind every creation is a story worth telling.",
    caption: "MEET AMEER",
  },
  account: {
    symbol: "♙  ✦  ♙",
    quote: "Your ideas deserve a space that is truly yours.",
    caption: "YOUR ROYAL SPACE",
  },
  settings: {
    symbol: "◐  ✧  ◑",
    quote: "Make your space feel like home.",
    caption: "MAKE IT YOURS",
  },
};
const oldRenderForArt = render;
render = function () {
  oldRenderForArt();
  const art = sectionArt[view];
  const head = document.querySelector("#content .page-head");
  if (art && head) {
    if (view === "weather")
      art.quote = "Live weather, wherever your day takes you.";
    head.insertAdjacentHTML(
      "afterend",
      `<section class="section-art" data-section-art="${view}" aria-label="Section inspiration"><div class="section-art-copy"><small>${art.caption}</small><blockquote>“${art.quote}”</blockquote></div><div class="section-art-symbol" aria-hidden="true">${view === "weather" ? `<div id="royalEarth" class="earth-globe"></div>` : esc(art.symbol)}</div>${view === "weather" ? `<div id="earthWeather" class="earth-weather" aria-live="polite">Finding current conditions…</div>` : ""}</section>`,
    );
  }
  window.localizeRoyal?.();
};
