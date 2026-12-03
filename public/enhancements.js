// Account photo, live Earth caption, and account-specific Oracle reminders.
const royalPhotoUrl = () =>
  `/api/auth/avatar?v=${encodeURIComponent(user?.id || "")}&t=${Date.now()}`;
window.paintRoyalAvatar = function () {
  const initial = (user?.username ||
    settings.name ||
    user?.email ||
    "A")[0].toUpperCase();
  for (const node of document.querySelectorAll(
    ".top-actions .avatar,.account-avatar",
  )) {
    node.textContent = initial;
    if (user?.hasAvatar) {
      const img = document.createElement("img");
      img.alt = "Your profile photo";
      img.onload = () => { if (node.isConnected) { node.replaceChildren(img); node.classList.add('has-photo'); } };
      img.onerror = () => { node.textContent = initial; node.classList.remove('has-photo'); };
      img.src = user.guest ? window.royalGuest.avatarUrl() : royalPhotoUrl();
    }
  }
};
const readRoyalPhoto = async (file) => {
  if (!file) return undefined;
  if ((!file.type.startsWith('image/') && !/\.hei[cf]$/i.test(file.name)) || file.size > 20_000_000)
    throw Error('Choose a photo under 20 MB');
  const url = URL.createObjectURL(file);
  let image;
  try {
    image = await new Promise((resolve, reject) => {
      const candidate = new Image();
      candidate.onload = () => resolve(candidate);
      candidate.onerror = () => reject(Error('This photo format could not be opened. Try JPG or PNG.'));
      candidate.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) throw Error('Photo processing is unavailable in this browser');
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const x = (image.naturalWidth - side) / 2, y = (image.naturalHeight - side) / 2;
    context.drawImage(image, x, y, side, side, 0, 0, 512, 512);
    let result = canvas.toDataURL('image/jpeg', .82);
    if (result.length > 400000) result = canvas.toDataURL('image/jpeg', .65);
    if (result.length > 400000) result = canvas.toDataURL('image/jpeg', .48);
    if (!result.startsWith('data:image/jpeg;base64,') || result.length > 400000)
      throw Error('Could not prepare this photo. Try another image.');
    return result;
  } finally { URL.revokeObjectURL(url); }
};
window.royalSelectedPhoto = () =>
  readRoyalPhoto(document.getElementById("authPhoto")?.files?.[0]);
document.addEventListener("change", async (event) => {
  if (event.target.id !== "authPhoto") return;
  const preview = document.getElementById("authPhotoPreview");
  try {
    const data = await readRoyalPhoto(event.target.files[0]);
    preview.hidden = !data;
    preview.src = data || "";
    document.getElementById("authError").textContent = "";
  } catch (error) {
    event.target.value = "";
    preview.hidden = true;
    document.getElementById("authError").textContent = error.message;
  }
});
document.addEventListener('change', async event => {
  if (event.target.id !== 'profilePhoto') return;
  const preview = document.getElementById('profilePhotoPreview');
  const status = document.getElementById('photoResult');
  try {
    status.textContent = 'Preparing photo…';
    const data = await readRoyalPhoto(event.target.files[0]);
    preview.src = data || '';
    preview.hidden = !data;
    status.textContent = 'Photo ready. Select Save photo.';
  } catch (error) {
    event.target.value = '';
    preview.hidden = true;
    status.textContent = error.message;
  }
});
const previousRoyalRender = render;
render = function () {
  previousRoyalRender();
  if (view === "account" && !user?.guest) {
    const hero = document.querySelector(".account-hero");
    hero?.insertAdjacentHTML(
      "afterend",
      '<section class="card panel photo-card"><div><h2>Profile photo</h2><p class="sub">Choose a photo that follows your Royal account.</p></div><form id="profilePhotoForm"><input id="profilePhoto" type="file" accept="image/*,.heic,.heif" aria-label="Choose profile photo" required><img id="profilePhotoPreview" class="photo-preview" alt="Selected profile photo preview" hidden><button class="secondary">Save photo</button></form><p class="notice" id="photoResult" role="status">Choose a photo up to 20 MB. Royal resizes it for your profile.</p></section>',
    );
  }
  if (view === 'account') window.paintRoyalAvatar();
  if (view === "weather") window.mountRoyalEarth?.();
};
document.addEventListener(
  "submit",
  async (event) => {
    if (!['profilePhotoForm','guestPhotoForm'].includes(event.target.id)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const status = document.getElementById("photoResult");
    status.textContent = "Saving photo…";
    try {
      const avatar = await readRoyalPhoto(
        document.getElementById("profilePhoto").files[0],
      );
      if (user.guest) window.royalGuest.setAvatar(avatar);
      else await api("/api/auth/avatar", "PUT", { avatar });
      user.hasAvatar = true;
      window.paintRoyalAvatar();
      status.textContent = user.guest ? 'Profile photo saved in this browser.' : "Profile photo saved to your account.";
    } catch (error) {
      status.textContent = error.message;
    }
  },
  true,
);
const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Cloudy",
  45: "Fog",
  48: "Freezing fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm",
  99: "Thunderstorm",
};
window.updateRoyalEarth = (w) => {
  const label = document.getElementById("earthWeather");
  if (!label) return;
  const c = w.current,
    description = weatherDescriptions[c.weather_code] || "Current conditions";
  label.innerHTML = `<strong>${esc(w.place)} · ${Math.round(c.temperature_2m)}°C</strong><span>${description} · Feels like ${Math.round(c.apparent_temperature)}°C</span><small>Live forecast by Open-Meteo</small>`;
};
const reminderTab = document.createElement("button");
reminderTab.dataset.oracleTab = "reminders";
reminderTab.setAttribute("role", "tab");
reminderTab.setAttribute("aria-selected", "false");
reminderTab.textContent = "Reminders";
document.querySelector(".oracle-tabs").append(reminderTab);
const reminderSection = document.createElement("section");
reminderSection.className = "oracle-content";
reminderSection.dataset.oracleSection = "reminders";
reminderSection.hidden = true;
reminderSection.innerHTML =
  '<p class="oracle-kicker">WHAT IS COMING UP</p><div id="oracleReminders" class="oracle-reminders"></div><button id="oracleNotify" class="oracle-soft" type="button">Enable browser alerts</button><p class="oracle-hint">Alerts run while Royal is open. Upcoming dates remain visible here.</p>';
document.querySelector(".oracle-foot").before(reminderSection);
function royalDueItems() {
  return items
    .filter(
      (i) =>
        ["task", "event", "goal"].includes(i.kind) &&
        i.status !== "done" &&
        i.due &&
        Number.isFinite(new Date(i.due).getTime()),
    )
    .sort((a, b) => new Date(a.due) - new Date(b.due));
}
function paintReminders() {
  const box = document.getElementById("oracleReminders");
  if (!box || !user) return;
  const upcoming = royalDueItems()
    .filter((i) => new Date(i.due).getTime() > Date.now() - 86400000)
    .slice(0, 8);
  box.innerHTML = upcoming.length
    ? upcoming
        .map(
          (i) =>
            `<div class="reminder-row"><span>${i.kind === "event" ? "▦" : i.kind === "goal" ? "◇" : "☑"}</span><div><strong>${esc(i.title)}</strong><small>${i.kind} · ${esc(niceDate(i.due))}</small></div></div>`,
        )
        .join("")
    : '<p class="sub">No dated goals, events, or tasks yet.</p>';
  const button = document.getElementById("oracleNotify");
  button.hidden = !("Notification" in window) || !isSecureContext;
  if (!button.hidden)
    button.textContent =
      Notification.permission === "granted"
        ? "Browser alerts enabled"
        : "Enable browser alerts";
}
reminderTab.addEventListener("click", paintReminders);
document
  .getElementById("oracleLauncher")
  .addEventListener("click", () => setTimeout(paintReminders, 0));
document.getElementById("oracleNotify").addEventListener("click", async () => {
  if (!("Notification" in window)) return;
  const permission = await Notification.requestPermission();
  paintReminders();
  if (permission === "granted") toast("Alerts enabled while Royal is open");
});
function checkRoyalReminders() {
  if (
    !user ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  )
    return;
  const now = Date.now();
  for (const item of royalDueItems()) {
    const due = new Date(item.due).getTime(),
      key = `royal-reminded:${user.id}:${item.id}:${item.due}`;
    if (
      due - now >= 0 &&
      due - now <= 10 * 60000 &&
      !sessionStorage.getItem(key)
    ) {
      try {
        new Notification(`Royal · ${item.kind} coming up`, {
          body: `${item.title} · ${niceDate(item.due)}`,
          icon: "/royal-logo.png",
          tag: key,
        });
        sessionStorage.setItem(key, "1");
      } catch {}
    }
  }
}
setInterval(() => {
  paintReminders();
  checkRoyalReminders();
}, 60000);
