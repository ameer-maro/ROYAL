(() => {
  const items = [
    ["github", "GitHub"], ["vercel", "Vercel"], ["openstreetmap", "OpenStreetMap"],
    ["gmail", "Email"], ["google-calendar", "Calendar"], ["google-translate", "Translation"],
    ["figma", "Design tools"], ["replit", "Code studio"], ["wikipedia", "Research"],
  ];
  const strip = () => `<div class="royal-ticker" aria-label="Royal apps and tools"><div class="royal-ticker-track">${[...items, ...items].map(([icon, label]) => `<span class="royal-ticker-item"><img src="/app-icons/${icon}.png" alt="" loading="lazy">${label}</span>`).join("")}</div></div>`;
  const oldRender = render;
  render = function () {
    oldRender();
    if (view === "home" || view === "apps") {
      const page = document.querySelector("#content .page");
      if (page && !page.querySelector(".royal-ticker")) page.insertAdjacentHTML("afterbegin", strip());
    }
  };
})();
