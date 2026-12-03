// Account-saved alarms, local timer and stopwatch, plus live world clocks.
names.clock = "Clock";
groupViews.tools.splice(groupViews.tools.indexOf("apps") + 1, 0, "clock");
document
  .querySelector('#nav button[data-view="apps"]')
  .insertAdjacentHTML(
    "afterend",
    '<button data-view="clock">◷ <span>Clock</span></button>',
  );
let activeClockOwner = null;
let clockState = null;
let clockAudio;
function clockStorageKey() {
  return `royal-clock:${user?.id || "guest"}`;
}
function getClockState() {
  if (activeClockOwner === user?.id && clockState) return clockState;
  activeClockOwner = user?.id;
  try {
    clockState = JSON.parse(localStorage.getItem(clockStorageKey())) || {};
  } catch {
    clockState = {};
  }
  clockState = {
    timerDuration: 25 * 60,
    timerRemaining: 25 * 60,
    timerDeadline: 0,
    stopwatchElapsed: 0,
    stopwatchStarted: 0,
    laps: [],
    ...clockState,
  };
  return clockState;
}
function saveClockState() {
  if (user) localStorage.setItem(clockStorageKey(), JSON.stringify(clockState));
}
function clockTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return (
    (hours ? `${String(hours).padStart(2, "0")}:` : "") +
    `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  );
}
function localDateTimeValue(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function nextAlarmDate(alarm, now = new Date()) {
  const base = new Date(alarm.due);
  if (!Number.isFinite(base.getTime())) return null;
  if (alarm.body !== "daily") return base;
  if (base > now) return base;
  const next = new Date(now);
  next.setHours(base.getHours(), base.getMinutes(), 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}
function alarmListHtml() {
  const alarms = items
    .filter((item) => item.kind === "alarm")
    .sort(
      (a, b) =>
        (nextAlarmDate(a)?.getTime() || Infinity) -
        (nextAlarmDate(b)?.getTime() || Infinity),
    );
  if (!alarms.length)
    return '<p class="empty">No alarms yet. Set one for a moment that matters.</p>';
  return alarms
    .map((item) => {
      const next = nextAlarmDate(item);
      return `<div class="clock-alarm"><span class="clock-alarm-icon" aria-hidden="true">♬</span><div><strong>${esc(item.title)}</strong><small>${next ? esc(next.toLocaleString(settings.language || "en", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) : "Invalid time"} · ${item.body === "daily" ? window.royalLabel?.("Every day") || "Every day" : window.royalLabel?.("Once") || "Once"}</small></div><button type="button" class="clock-delete" data-clock-delete="${item.id}" aria-label="Delete ${esc(item.title)}">×</button></div>`;
    })
    .join("");
}
function clockView() {
  const state = getClockState();
  const alarmCount = items.filter((item) => item.kind === "alarm").length;
  const now = new Date();
  return `<div class="page clock-page"><div class="page-head"><div><div class="eyebrow">YOUR TIME</div><h1>Clock</h1><p>Plan a moment, focus deeply, and keep time in view.</p></div></div><section class="clock-hero"><div><small>THE PRESENT MOMENT</small><h2 id="clockLocalTime">--:--</h2><p id="clockLocalDate"></p></div><div class="clock-hero-art" aria-hidden="true"><span>✦</span></div></section><div class="clock-grid"><section class="card clock-panel"><div class="panel-head"><div><div class="eyebrow">FOCUS</div><h2>Timer</h2></div><span class="clock-panel-icon" aria-hidden="true">⌛</span></div><div class="timer-ring" id="timerRing"><div><strong id="timerDisplay" role="timer" aria-live="off">${clockTime(state.timerRemaining)}</strong><small>STAY WITH IT</small></div></div><div class="clock-presets"><button type="button" data-clock-preset="5">5 min</button><button type="button" data-clock-preset="25">25 min</button><button type="button" data-clock-preset="50">50 min</button></div><div class="clock-controls"><button type="button" class="primary" id="timerToggle">${state.timerDeadline ? "Pause" : "Start"}</button><button type="button" class="secondary" id="timerReset">Reset</button></div><label class="clock-custom">Custom minutes<input id="timerMinutes" type="number" min="1" max="180" value="${Math.round(state.timerDuration / 60)}"></label><p class="clock-help">The timer keeps its time if you refresh this page.</p></section><section class="card clock-panel"><div class="panel-head"><div><div class="eyebrow">TRACK</div><h2>Stopwatch</h2></div><span class="clock-panel-icon" aria-hidden="true">◴</span></div><div class="stopwatch-face"><strong id="stopwatchDisplay" role="timer" aria-live="off">00:00.0</strong><span>TIME IN MOTION</span></div><div class="clock-controls"><button type="button" class="primary" id="stopwatchToggle">${state.stopwatchStarted ? "Pause" : "Start"}</button><button type="button" class="secondary" id="stopwatchLap">Lap</button><button type="button" class="secondary" id="stopwatchReset">Reset</button></div><div id="clockLaps" class="clock-laps"></div></section></div><section class="card clock-panel clock-alarm-panel"><div class="panel-head"><div><div class="eyebrow">REMEMBER</div><h2>Alarms <span class="clock-count">${alarmCount}</span></h2></div><span class="clock-panel-icon" aria-hidden="true">♬</span></div><p class="sub">Your alarms are saved to your Royal account.</p><form id="clockAlarmForm" class="clock-alarm-form"><label>Alarm name<input id="clockAlarmName" maxlength="100" placeholder="Morning plan" required></label><label>Date & time<input id="clockAlarmDate" type="datetime-local" min="${localDateTimeValue(now)}" value="${localDateTimeValue(new Date(now.getTime() + 3600000))}" required></label><label>Repeat<select id="clockAlarmRepeat"><option value="once">Once</option><option value="daily">Every day</option></select></label><button class="primary">+ Add alarm</button></form><div class="clock-alarm-actions"><button type="button" class="secondary" id="clockAlerts">Enable browser alerts</button><small>Alarms ring while Royal is open. Browser alerts need permission.</small></div><div id="clockAlarmList" class="clock-alarm-list">${alarmListHtml()}</div></section><section class="card clock-panel world-panel"><div class="panel-head"><div><div class="eyebrow">AROUND THE WORLD</div><h2>World clocks</h2></div><span class="clock-panel-icon" aria-hidden="true">◎</span></div><div class="world-grid" id="worldClocks"></div></section></div>`;
}
const oldRenderForClock = render;
render = function () {
  oldRenderForClock();
  if (view === "clock") {
    document.getElementById("content").innerHTML = clockView();
    checkClockTimer();
    paintClock();
    window.localizeRoyal?.();
  }
};
function checkClockTimer() {
  if (!user) return;
  const state = getClockState(),
    now = Date.now();
  if (!state.timerDeadline || state.timerDeadline > now) return;
  const wasRecent = now - state.timerDeadline < 60000;
  state.timerDeadline = 0;
  state.timerRemaining = 0;
  saveClockState();
  if (wasRecent)
    signalClock("Timer complete", "Your Royal timer has finished.");
}
function paintClock() {
  if (view !== "clock" || !user) return;
  const state = getClockState(),
    now = Date.now();
  let remaining = state.timerDeadline
    ? Math.ceil((state.timerDeadline - now) / 1000)
    : state.timerRemaining;
  const timer = document.getElementById("timerDisplay");
  if (!timer) return;
  const timerText = clockTime(remaining);
  if (timer.textContent !== timerText) timer.textContent = timerText;
  const timerAction =
    window.royalLabel?.(
      state.timerDeadline ? "Pause" : remaining ? "Start" : "Start again",
    ) || (state.timerDeadline ? "Pause" : remaining ? "Start" : "Start again");
  const timerButton = document.getElementById("timerToggle");
  if (timerButton.textContent !== timerAction)
    timerButton.textContent = timerAction;
  const progress = state.timerDuration
    ? Math.min(1, Math.max(0, remaining / state.timerDuration))
    : 0;
  document
    .getElementById("timerRing")
    .style.setProperty("--timer-progress", `${progress * 100}%`);
  const elapsed =
    state.stopwatchElapsed +
    (state.stopwatchStarted ? now - state.stopwatchStarted : 0);
  const stopwatchText =
    clockTime(elapsed / 1000) + "." + Math.floor((elapsed % 1000) / 100);
  const stopwatch = document.getElementById("stopwatchDisplay");
  if (stopwatch.textContent !== stopwatchText)
    stopwatch.textContent = stopwatchText;
  const stopwatchAction =
    window.royalLabel?.(state.stopwatchStarted ? "Pause" : "Start") ||
    (state.stopwatchStarted ? "Pause" : "Start");
  const stopwatchButton = document.getElementById("stopwatchToggle");
  if (stopwatchButton.textContent !== stopwatchAction)
    stopwatchButton.textContent = stopwatchAction;
  const lapBox = document.getElementById("clockLaps");
  if (lapBox.dataset.count !== String(state.laps.length)) {
    lapBox.dataset.count = String(state.laps.length);
    lapBox.innerHTML = state.laps
      .map(
        (lap, index) =>
          `<span><b>${window.royalLabel?.("Lap") || "Lap"} ${index + 1}</b>${clockTime(lap / 1000)}.${Math.floor((lap % 1000) / 100)}</span>`,
      )
      .join("");
  }
  const date = new Date();
  const localTime = date.toLocaleTimeString(settings.language || "en", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const localDate = date.toLocaleDateString(settings.language || "en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  if (document.getElementById("clockLocalTime").textContent !== localTime)
    document.getElementById("clockLocalTime").textContent = localTime;
  if (document.getElementById("clockLocalDate").textContent !== localDate)
    document.getElementById("clockLocalDate").textContent = localDate;
  const world = document.getElementById("worldClocks");
  const worldKey = `${settings.language || "en"}:${Math.floor(date.getTime() / 60000)}`;
  if (world.dataset.minute !== worldKey) {
    world.dataset.minute = worldKey;
    world.innerHTML = [
      ["Riyadh", "Asia/Riyadh"],
      ["London", "Europe/London"],
      ["New York", "America/New_York"],
      ["Tokyo", "Asia/Tokyo"],
    ]
      .map(([city, zone]) => {
        const zoneName =
          new Intl.DateTimeFormat(settings.language || "en", {
            timeZone: zone,
            timeZoneName: "short",
          })
            .formatToParts(date)
            .find((part) => part.type === "timeZoneName")?.value || "";
        return `<div class="world-city"><span class="world-city-dot" aria-hidden="true"></span><div><strong>${esc(window.royalLabel?.(city) || city)}</strong><small>${esc(zoneName)}</small></div><time>${date.toLocaleTimeString(settings.language || "en", { timeZone: zone, hour: "2-digit", minute: "2-digit" })}</time></div>`;
      })
      .join("");
  }
}
function unlockClockAudio() {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) {
      clockAudio ||= new AudioCtor();
      clockAudio.resume();
    }
  } catch {}
}
function signalClock(title, body) {
  toast(title);
  try {
    if (clockAudio) {
      clockAudio.resume();
      for (const offset of [0, 0.24, 0.48]) {
        const oscillator = clockAudio.createOscillator(),
          gain = clockAudio.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = offset === 0.24 ? 660 : 880;
        gain.gain.setValueAtTime(0.001, clockAudio.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(
          0.15,
          clockAudio.currentTime + offset + 0.02,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          clockAudio.currentTime + offset + 0.18,
        );
        oscillator.connect(gain).connect(clockAudio.destination);
        oscillator.start(clockAudio.currentTime + offset);
        oscillator.stop(clockAudio.currentTime + offset + 0.2);
      }
    }
  } catch {}
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: "/royal-logo.webp" });
    } catch {}
  }
}
function checkClockAlarms() {
  if (!user) return;
  const now = new Date();
  for (const alarm of items.filter((item) => item.kind === "alarm")) {
    const base = new Date(alarm.due);
    if (!Number.isFinite(base.getTime())) continue;
    const occurrence =
      alarm.body === "daily"
        ? new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            base.getHours(),
            base.getMinutes(),
          )
        : base;
    if (occurrence < base || now - occurrence < 0 || now - occurrence >= 60000)
      continue;
    const key = `royal-alarm-fired:${user.id}:${alarm.id}:${occurrence.toISOString()}`;
    if (localStorage.getItem(key)) continue;
    localStorage.setItem(key, "1");
    signalClock(
      `Royal alarm · ${alarm.title}`,
      `Scheduled for ${occurrence.toLocaleTimeString(settings.language || "en", { hour: "numeric", minute: "2-digit" })}`,
    );
    if (view === "clock")
      document.getElementById("clockAlarmList").innerHTML = alarmListHtml();
  }
}
setInterval(() => {
  checkClockTimer();
  paintClock();
  checkClockAlarms();
}, 250);
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button || !user) return;
  const state = getClockState();
  if (button.dataset.clockPreset) {
    const seconds = Number(button.dataset.clockPreset) * 60;
    state.timerDuration = seconds;
    state.timerRemaining = seconds;
    state.timerDeadline = 0;
    saveClockState();
    document.getElementById("timerMinutes").value = seconds / 60;
    paintClock();
    return;
  }
  if (button.id === "timerToggle") {
    unlockClockAudio();
    if (state.timerDeadline) {
      state.timerRemaining = Math.max(
        0,
        Math.ceil((state.timerDeadline - Date.now()) / 1000),
      );
      state.timerDeadline = 0;
    } else {
      if (!state.timerRemaining) state.timerRemaining = state.timerDuration;
      state.timerDeadline = Date.now() + state.timerRemaining * 1000;
    }
    saveClockState();
    paintClock();
    return;
  }
  if (button.id === "timerReset") {
    const value = Number(document.getElementById("timerMinutes")?.value);
    if (!Number.isInteger(value) || value < 1 || value > 180)
      return toast("Choose 1–180 minutes");
    state.timerDuration = value * 60;
    state.timerRemaining = value * 60;
    state.timerDeadline = 0;
    saveClockState();
    paintClock();
    return;
  }
  if (button.id === "stopwatchToggle") {
    if (state.stopwatchStarted) {
      state.stopwatchElapsed += Date.now() - state.stopwatchStarted;
      state.stopwatchStarted = 0;
    } else state.stopwatchStarted = Date.now();
    saveClockState();
    paintClock();
    return;
  }
  if (button.id === "stopwatchReset") {
    state.stopwatchStarted = 0;
    state.stopwatchElapsed = 0;
    state.laps = [];
    saveClockState();
    paintClock();
    return;
  }
  if (button.id === "stopwatchLap") {
    if (!state.stopwatchStarted) return toast("Start the stopwatch first");
    state.laps.push(
      state.stopwatchElapsed + Date.now() - state.stopwatchStarted,
    );
    state.laps = state.laps.slice(-20);
    saveClockState();
    paintClock();
    return;
  }
  if (button.id === "clockAlerts") {
    if (!("Notification" in window) || !isSecureContext)
      return toast("Browser alerts are unavailable here");
    const result = await Notification.requestPermission();
    toast(
      result === "granted"
        ? "Browser alerts enabled"
        : "Browser alerts unavailable",
    );
    return;
  }
  if (button.dataset.clockDelete) {
    try {
      await api("/api/items/" + button.dataset.clockDelete, "DELETE");
      items = items.filter((item) => item.id !== button.dataset.clockDelete);
      render();
      toast("Alarm deleted");
    } catch (error) {
      toast(error.message);
    }
  }
});
document.addEventListener("submit", async (event) => {
  if (event.target.id !== "clockAlarmForm") return;
  event.preventDefault();
  const due = document.getElementById("clockAlarmDate").value,
    title = document.getElementById("clockAlarmName").value.trim(),
    repeat = document.getElementById("clockAlarmRepeat").value;
  if (!title || !due || new Date(due) <= new Date())
    return toast("Choose a future date and time");
  unlockClockAudio();
  try {
    const alarm = await api("/api/items", "POST", {
      kind: "alarm",
      title,
      due,
      body: repeat,
    });
    items.unshift(alarm);
    render();
    toast("Alarm saved to your account");
  } catch (error) {
    toast(error.message);
  }
});
