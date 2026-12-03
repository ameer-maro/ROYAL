// Small, local interactions for the Royal corner companion.
const royalFacts = [
  "Octopuses have three hearts.",
  "Venus rotates more slowly than it orbits the Sun.",
  "A day on Venus is longer than a Venus year.",
  "The Moon moves about 3.8 centimeters farther from Earth each year.",
  "Saturn would float in water if a tub large enough existed.",
  "Neptune was discovered through mathematical predictions.",
  "Sunlight takes about eight minutes to reach Earth.",
  "The International Space Station circles Earth roughly every 90 minutes.",
  "Jupiter has the shortest day of the eight planets.",
  "Mars has the largest volcano known in the solar system: Olympus Mons.",
  "The Great Red Spot is a long-lived storm on Jupiter.",
  "Mercury has almost no atmosphere to trap heat.",
  "Sound cannot travel through the vacuum of space.",
  "A light-year measures distance, not time.",
  "The Milky Way is a barred spiral galaxy.",
  "The Sun contains more than 99 percent of the solar system's mass.",
  "Earth's magnetic field helps shield us from charged solar particles.",
  "The deepest known point in the ocean is Challenger Deep.",
  "Water expands when it freezes.",
  "Ice floats because it is less dense than liquid water.",
  "The blue color of the sky comes from scattered sunlight.",
  "A rainbow is seen opposite the Sun.",
  "Lightning can heat nearby air hotter than the Sun's surface.",
  "The largest desert on Earth is Antarctica.",
  "The Amazon River carries more water than any other river.",
  "Mount Everest is the highest mountain above sea level.",
  "The Pacific Ocean is larger than all of Earth's land combined.",
  "Tectonic plates move at rates of a few centimeters per year.",
  "The continents were once joined in the supercontinent Pangaea.",
  "A cloud can contain millions of tiny water droplets.",
  "Honeybees communicate food locations with a waggle dance.",
  "Butterflies taste with sensors on their feet.",
  "Hummingbirds can fly backward.",
  "Dolphins use echolocation to navigate and find prey.",
  "An elephant's trunk has thousands of muscles.",
  "A giraffe has seven neck vertebrae, like a human.",
  "Sea otters often use stones to crack open shellfish.",
  "Corals are animals that build reefs from calcium carbonate.",
  "Sharks existed before trees.",
  "Trees release oxygen during photosynthesis.",
  "Bamboo is a type of grass.",
  "The world's smallest flowering plants are duckweeds.",
  "Mushrooms are more closely related to animals than to plants.",
  "Your heart beats about 100,000 times in a typical day.",
  "The human body has more than 200 bones at birth.",
  "Adult humans usually have 206 bones.",
  "Your fingerprints form before you are born.",
  "The human brain uses about one fifth of the body's resting energy.",
  "Written language appeared thousands of years after spoken language.",
  "The first computer mouse was made of wood.",
];

document.body.insertAdjacentHTML(
  "afterbegin",
  '<div class="sky-scene" aria-hidden="true"><span class="sky-orb"></span><span class="sky-cloud sky-cloud-one"></span><span class="sky-cloud sky-cloud-two"></span><span class="sky-cloud sky-cloud-three"></span><span class="sky-stars"></span></div>',
);

const oracle = document.createElement("aside");
oracle.id = "royalOracle";
oracle.className = "royal-oracle";
oracle.innerHTML = `<button id="oracleLauncher" class="oracle-launcher" aria-expanded="false" aria-controls="oraclePanel" aria-label="Open Royal Oracle"><span class="oracle-spark">✦</span><span>Royal Oracle</span><span class="oracle-badge">AI</span></button>
  <div id="oraclePanel" class="oracle-panel" hidden><div class="oracle-head"><div><small>YOUR CORNER COMPANION</small><h2>Royal Oracle <span>✦</span></h2></div><button id="oracleClose" class="oracle-close" aria-label="Close Royal Oracle">×</button></div>
  <div class="oracle-tabs" role="tablist" aria-label="Oracle tools"><button data-oracle-tab="research" role="tab" aria-selected="true">AI Research</button><button data-oracle-tab="facts" role="tab" aria-selected="false">Royal Toggle</button><button data-oracle-tab="focus" role="tab" aria-selected="false">Focus</button><button data-oracle-tab="quick" role="tab" aria-selected="false">Quick jump</button></div>
  <section class="oracle-content" data-oracle-section="research"><p class="oracle-kicker">RESEARCH A TOPIC</p><form id="oracleResearchForm"><input id="oracleResearchQuery" maxlength="180" required placeholder="Ask about a topic"><button class="oracle-action">Research</button></form><div id="oracleResearchResult" aria-live="polite">Ask a question to see a sourced answer.</div></section>
  <section class="oracle-content" data-oracle-section="facts" hidden><div class="oracle-fact-icon">✧</div><p class="oracle-kicker">A LITTLE DISCOVERY</p><p id="oracleFact" class="oracle-fact" aria-live="polite"></p><button id="oracleNextFact" class="oracle-action">Another fact <span>→</span></button></section>
  <section class="oracle-content" data-oracle-section="focus" hidden><p class="oracle-kicker">ONE THING AT A TIME</p><div id="oracleTimer" class="oracle-timer" aria-live="off">25:00</div><p id="oracleFocusHint" class="oracle-hint">Choose a task, then give it your full attention.</p><div class="oracle-controls"><button id="oracleTimerToggle" class="oracle-action">Start focus</button><button id="oracleTimerReset" class="oracle-soft">Reset</button></div><button id="oracleSuggest" class="oracle-text-button">Suggest my next task</button></section>
  <section class="oracle-content" data-oracle-section="quick" hidden><p class="oracle-kicker">GO WHERE YOU NEED TO BE</p><div class="oracle-shortcuts"><button data-oracle-view="plans">◈ <span>Plans</span> ↗</button><button data-oracle-view="notes">▤ <span>Notes</span> ↗</button><button data-oracle-view="events">▦ <span>Calendar</span> ↗</button><button data-oracle-view="weather">☀ <span>Weather & GPS</span> ↗</button><button data-oracle-view="clock">◷ <span>Clock</span> ↗</button><button data-oracle-view="settings">⚙ <span>Settings</span> ↗</button></div></section>
  <div class="oracle-foot">Research summaries come from Wikipedia. Open the source to check details.</div></div>`;
document.body.append(oracle);

let factIndex = Number(sessionStorage.getItem("royalFactIndex") || -1);
if (
  !Number.isInteger(factIndex) ||
  factIndex < 0 ||
  factIndex >= royalFacts.length
)
  factIndex = Math.floor(Math.random() * royalFacts.length);
let remaining = 25 * 60;
let timerDeadline = 0;
let timerInterval = null;
const oraclePanel = document.getElementById("oraclePanel");
const oracleLauncher = document.getElementById("oracleLauncher");
function showFact() {
  const localized =
    royalFactTranslations[settings.language]?.[factIndex] ||
    royalFacts[factIndex];
  const label = document.getElementById("oracleFact");
  if (label.textContent !== localized) label.textContent = localized;
  sessionStorage.setItem("royalFactIndex", String(factIndex));
}
window.showRoyalFact = showFact;
oracle.addEventListener('submit', async event => {
  if (event.target.id !== 'oracleResearchForm') return;
  event.preventDefault();
  const result = document.getElementById('oracleResearchResult');
  result.textContent = 'Researching…';
  try {
    const query = document.getElementById('oracleResearchQuery').value.trim();
    const data = await api('/api/search?q=' + encodeURIComponent(query));
    result.replaceChildren();
    const answer = document.createElement('p'); answer.textContent = data.answer;
    result.append(answer);
    for (const source of data.sources || []) {
      const link = document.createElement('a'); link.href = source.url; link.textContent = source.title + ' ↗'; link.target = '_blank'; link.rel = 'noopener noreferrer'; result.append(link);
    }
  } catch (error) { result.textContent = error.message; }
});
function setOracleOpen(open) {
  oracle.classList.toggle("is-open", open);
  oraclePanel.hidden = !open;
  oracleLauncher.setAttribute("aria-expanded", String(open));
  oracleLauncher.setAttribute(
    "aria-label",
    open ? "Close Royal Oracle" : "Open Royal Oracle",
  );
  if (open) document.getElementById("oracleClose").focus();
  else oracleLauncher.focus();
}
function showOracleTab(tab) {
  oracle
    .querySelectorAll("[data-oracle-tab]")
    .forEach((button) =>
      button.setAttribute(
        "aria-selected",
        String(button.dataset.oracleTab === tab),
      ),
    );
  oracle
    .querySelectorAll("[data-oracle-section]")
    .forEach(
      (section) => (section.hidden = section.dataset.oracleSection !== tab),
    );
}
function paintTimer() {
  if (timerDeadline)
    remaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  document.getElementById("oracleTimer").textContent =
    `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  if (timerDeadline && remaining === 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerDeadline = 0;
    document.getElementById("oracleTimerToggle").textContent = "Start focus";
    document.getElementById("oracleFocusHint").textContent =
      "Focus session complete. Take a short break.";
  }
}
showFact();
oracle.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.id === "oracleLauncher") return setOracleOpen(oraclePanel.hidden);
  if (button.id === "oracleClose") return setOracleOpen(false);
  if (button.dataset.oracleTab) return showOracleTab(button.dataset.oracleTab);
  if (button.id === "oracleNextFact") {
    factIndex = (factIndex + 1) % royalFacts.length;
    showFact();
    if (
      document.body.dataset.motion !== "off" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.getElementById("oracleFact").animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 300 },
      );
    }
  }
  if (button.id === "oracleTimerToggle") {
    if (timerDeadline) {
      remaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
      timerDeadline = 0;
      clearInterval(timerInterval);
      timerInterval = null;
      button.textContent = "Resume focus";
    } else {
      timerDeadline = Date.now() + remaining * 1000;
      timerInterval = setInterval(paintTimer, 1000);
      button.textContent = "Pause focus";
      document.getElementById("oracleFocusHint").textContent =
        "A quiet moment for meaningful work.";
    }
    return;
  }
  if (button.id === "oracleTimerReset") {
    timerDeadline = 0;
    remaining = 25 * 60;
    clearInterval(timerInterval);
    timerInterval = null;
    paintTimer();
    document.getElementById("oracleTimerToggle").textContent = "Start focus";
    document.getElementById("oracleFocusHint").textContent =
      "Choose a task, then give it your full attention.";
  }
  if (button.id === "oracleSuggest") {
    const openTasks = items
      .filter((item) => item.kind === "task" && item.status === "open")
      .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
    document.getElementById("oracleFocusHint").textContent = openTasks.length
      ? `Your next step: ${openTasks[0].title}`
      : "No open tasks yet. Add one from Tasks to begin.";
  }
  if (button.dataset.oracleView) {
    setView(button.dataset.oracleView);
    setOracleOpen(false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !oraclePanel.hidden) setOracleOpen(false);
  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "k" &&
    user
  ) {
    event.preventDefault();
    showOracleTab("quick");
    setOracleOpen(true);
  }
});
document.addEventListener("change", (event) => {
  if (event.target.id === "settingMotion")
    document.body.dataset.motion = event.target.value;
  if (event.target.id === "settingTypeScale")
    document.body.dataset.typeScale = event.target.value;
});
