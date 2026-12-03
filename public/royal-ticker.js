(() => {
  const items = [
    ["</>", "HTML & CSS"], ["JS", "JavaScript"], ["N", "Neon database"],
    ["▲", "Vercel"], ["⌘", "GitHub"], ["◎", "OpenStreetMap"],
    ["✉", "Resend email"], ["◉", "Three.js"], ["☀", "Weather data"],
  ];
  const strip = () => `<div class="royal-ticker" aria-label="Royal technologies"><div class="royal-ticker-track">${[...items, ...items].map(([icon, label]) => `<span class="royal-ticker-item"><i>${icon}</i>${label}</span>`).join("")}</div></div>`;
  const oldRender = render;
  render = function () {
    oldRender();
    if (view === "home" || view === "apps") {
      const page = document.querySelector("#content .page");
      if (page && !page.querySelector(".royal-ticker")) page.insertAdjacentHTML("afterbegin", strip());
    }
  };
})();
