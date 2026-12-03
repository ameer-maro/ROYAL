// Tasks, projects, and goals share one view; existing deep links still open it.
names.plans = "Plans";
groupViews.workspace = ["home", "plans", "notes", "events"];
for (const old of ["tasks", "projects"])
  document.querySelector(`#nav button[data-view="${old}"]`)?.remove();
document
  .querySelector('#nav button[data-view="home"]')
  .insertAdjacentHTML(
    "afterend",
    '<button data-view="plans">◈ <span>Plans</span></button>',
  );
showGroup("workspace");
const originalSetViewForPlans = setView;
setView = function (next) {
  return originalSetViewForPlans(
    next === "tasks" || next === "projects" ? "plans" : next,
  );
};
function planSection(kind, title, sub, empty) {
  const records = items
    .filter((item) => item.kind === kind)
    .sort(
      (a, b) =>
        (a.status === "done") - (b.status === "done") ||
        (a.due || "9999").localeCompare(b.due || "9999"),
    );
  return `<section class="card panel plan-section"><div class="panel-head"><div><div class="eyebrow">${records.length} ${esc(window.royalLabel?.(title) || title).toUpperCase()}</div><h2>${title}</h2><p class="sub">${sub}</p></div><button class="secondary" data-add="${kind}" aria-label="Add ${kind}">+ Add</button></div><div class="plan-items">${records.length ? records.map((item) => `<div class="plan-search-item" data-search="${esc(`${item.title} ${item.body}`.toLowerCase())}">${itemHTML(item)}</div>`).join("") : `<p class="empty">${empty}</p>`}</div></section>`;
}
function plansView() {
  const taskCount = items.filter((item) => item.kind === "task").length;
  const doneCount = items.filter(
    (item) => item.kind === "task" && item.status === "done",
  ).length;
  const projectCount = items.filter((item) => item.kind === "project").length;
  const goalCount = items.filter((item) => item.kind === "goal").length;
  const progress = taskCount ? Math.round((doneCount / taskCount) * 100) : 0;
  return `<div class="page plans-page"><div class="page-head"><div><div class="eyebrow">YOUR WORKSPACE</div><h1>Plans</h1><p>Tasks, projects, and goals moving together.</p></div></div><section class="plans-hero"><div><small>MAKE TODAY COUNT</small><h2>Make the next move.</h2><p>Give every goal a place and every project a next step.</p><div class="plans-hero-actions"><button class="primary" data-add="task">+ Task</button><button class="secondary" data-add="project">+ Project</button><button class="secondary" data-add="goal">+ Goal</button></div></div><div class="plans-hero-orbit" aria-hidden="true">${progress}%<span>tasks complete</span></div></section><div class="plan-metrics"><div class="card"><strong>${taskCount - doneCount}</strong><span>Open tasks</span></div><div class="card"><strong>${projectCount}</strong><span>Projects</span></div><div class="card"><strong>${goalCount}</strong><span>Goals</span></div><div class="card"><strong>${progress}%</strong><span>Task progress</span></div></div><label class="plans-search">Find in plans<input id="plansSearch" type="search" placeholder="Search tasks, projects, or goals" autocomplete="off"></label><div class="plans-grid">${planSection("task", "Tasks", "The next actions that move work forward.", "Add a task to begin.")}${planSection("project", "Projects", "The bigger work you are building.", "Start a project worth finishing.")}</div>${planSection("goal", "Goals", "The outcomes you are working toward.", "Set a goal for what matters.")}</div>`;
}
const oldRenderForPlans = render;
render = function () {
  oldRenderForPlans();
  if (view === "plans") {
    document.getElementById("content").innerHTML = plansView();
    window.localizeRoyal?.();
  }
};
document.addEventListener("input", (event) => {
  if (event.target.id !== "plansSearch") return;
  const term = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".plan-search-item").forEach((node) => {
    node.hidden = !node.dataset.search.includes(term);
  });
});
