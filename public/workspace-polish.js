(() => {
  const previousRender = render;
  render = function () {
    previousRender();
    const page = document.querySelector("#content .page");
    if (!page) return;
    page.classList.add("royal-view-enter");
    if(view==="settings"&&!page.querySelector("#replayRoyalIntro")){
      const introCard=document.createElement("section");
      introCard.className="card panel data-panel";
      introCard.innerHTML='<h2>Royal intro</h2><p class="sub">Watch the Royal wordmark reveal again.</p><button type="button" class="secondary" id="replayRoyalIntro">Replay intro</button>';
      page.append(introCard);
    }
    if (view !== "home" || page.querySelector(".overview-live-grid")) return;
    const tasks = items.filter(x => x.kind === "task" && x.status !== "done");
    const notes = items.filter(x => x.kind === "note").slice(0, 3);
    const events = items.filter(x => x.kind === "event" && x.status !== "done" && x.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
    const firstTask = tasks[0];
    const widget = document.createElement("section");
    widget.className = "overview-live-grid";
    widget.innerHTML = `<article class="card live-widget focus-widget"><small>TODAY’S FOCUS</small><h2>${firstTask ? esc(firstTask.title) : "Make space for what matters"}</h2><p>${firstTask ? esc(firstTask.body || "Your next step is ready when you are.") : "Add a task and give your day a clear next step."}</p><button class="link" data-view="plans">${firstTask ? "Open plans →" : "Create a task →"}</button></article>
      <article class="card live-widget"><small>UP NEXT</small><h2>${events[0] ? esc(events[0].title) : "Your calendar is clear"}</h2><p>${events[0] ? esc(new Date(events[0].due).toLocaleString(settings.language || "en",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})) : "Add an event to keep a moment in view."}</p><button class="link" data-view="events">Open calendar →</button></article>
      <article class="card live-widget"><small>QUICK NOTES</small><div class="live-note-list">${notes.length ? notes.map(n=>`<button class="live-note" data-view="notes"><b>${esc(n.title)}</b><span>${esc(n.body || "Open note")}</span></button>`).join("") : '<p>Catch an idea before it slips away.</p>'}</div><button class="link" data-add="note">+ New note</button></article>
      <article class="card live-widget clock-widget"><small>LOCAL TIME</small><strong id="overviewClock">${new Date().toLocaleTimeString(settings.language || "en",{hour:"numeric",minute:"2-digit"})}</strong><p>Keep your pace in view.</p><button class="link" data-view="clock">Open Clock →</button></article>`;
    const stats=page.querySelector(".stats");
    if(stats) stats.insertAdjacentElement("afterend",widget); else page.prepend(widget);
    const timer=setInterval(()=>{const clock=document.getElementById("overviewClock");if(!clock){clearInterval(timer);return;}clock.textContent=new Date().toLocaleTimeString(settings.language||"en",{hour:"numeric",minute:"2-digit"});},15000);
  };
  document.addEventListener("click",event=>{if(event.target.closest("#replayRoyalIntro"))window.playRoyalIntro?.();});
})();
