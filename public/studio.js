let activeSnippetId = null;
const startingCode = {
  js: "console.log('Hello, Royal!');",
  html: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My Royal page</title>\n  <style>body { font-family: sans-serif; padding: 32px; }</style>\n</head>\n<body>\n  <h1>Hello, Royal!</h1>\n</body>\n</html>',
};
function savedSnippetsMarkup() {
  const snippets = items.filter((item) => item.kind === "snippet");
  return snippets.length
    ? snippets
        .map((item) => {
          let language = "html";
          try {
            language = JSON.parse(item.body).language || "html";
          } catch {}
          return `<div class="saved-snippet"><div><strong>${esc(item.title)}</strong><small>${language === "js" ? "JavaScript" : "HTML & CSS"} · ${new Date(item.updated).toLocaleDateString(settings.language || "en")}</small></div><div class="saved-snippet-actions"><button type="button" class="secondary" data-open-snippet="${item.id}">Open</button><button type="button" class="secondary" data-remove-snippet="${item.id}" aria-label="Delete ${esc(item.title)}">×</button></div></div>`;
        })
        .join("")
    : '<p class="sub" id="emptySnippets">No saved projects yet. Write HTML or JavaScript and choose Save to account.</p>';
}
function renderSavedSnippets() {
  const box = document.getElementById("savedCodeList");
  if (box) box.innerHTML = savedSnippetsMarkup();
}
const previousToolsView = toolsView;
toolsView = function (section) {
  if (section !== "code") return previousToolsView(section);
  activeSnippetId = null;
  return `<div class="page toolbox">${header("Code studio", "Write, run, and keep your projects in your Royal account.")}
    <div class="card code-workspace"><div class="code-head"><div><div class="eyebrow">YOUR WORKSPACE</div><h2>Build something brilliant.</h2><p class="sub">Your saved projects stay with your account on this site.</p></div><span class="code-head-symbol" aria-hidden="true">&lt;/&gt;</span></div>
    <div class="code-fields"><label>Project name<input id="snippetName" maxlength="200" placeholder="My first page"></label><label>Language<select id="codeLanguage"><option value="html">HTML & CSS</option><option value="js">JavaScript</option></select></label></div>
    <textarea class="codearea" id="codeText" spellcheck="false" aria-label="Code editor">${esc(startingCode.html)}</textarea>
    <div class="code-actions"><button type="button" class="primary" id="runCode">Run preview</button><button type="button" class="secondary" id="saveCode">Save to account</button><button type="button" class="secondary" id="downloadCode">Download file</button><button type="button" class="link" id="newCode">New project</button></div><p id="codeSaveStatus" class="notice" role="status"></p><div class="result" id="codeOutput">Your preview will appear here.</div><p class="notice">HTML runs in an isolated frame. JavaScript runs in a temporary sandbox. Choose Save to keep the source in your account.</p></div>
    <section class="card panel saved-code-panel"><div class="panel-head"><h2>Saved projects</h2><span class="sub">Only you can open these.</span></div><div id="savedCodeList">${savedSnippetsMarkup()}</div></section></div>`;
};
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button || !document.getElementById("codeText")) return;
  const status = document.getElementById("codeSaveStatus");
  try {
    if (button.id === "saveCode") {
      const title = document.getElementById("snippetName").value.trim();
      if (!title) throw Error("Name your project before saving.");
      const language = document.getElementById("codeLanguage").value;
      const code = document.getElementById("codeText").value;
      const source = JSON.stringify({ language, code });
      if (source.length > 90000)
        throw Error("Keep your project under 90,000 characters.");
      status.textContent = "Saving...";
      const payload = {
        kind: "snippet",
        title,
        body: source,
      };
      const saved = await api(
        activeSnippetId ? `/api/items/${activeSnippetId}` : "/api/items",
        activeSnippetId ? "PATCH" : "POST",
        payload,
      );
      activeSnippetId = saved.id;
      items = await api("/api/items");
      renderSavedSnippets();
      status.textContent = "Saved to your Royal account.";
    }
    if (button.dataset.openSnippet) {
      const item = items.find(
        (entry) =>
          entry.id === button.dataset.openSnippet && entry.kind === "snippet",
      );
      if (!item) throw Error("Project not found.");
      const source = JSON.parse(item.body);
      activeSnippetId = item.id;
      document.getElementById("snippetName").value = item.title;
      document.getElementById("codeLanguage").value =
        source.language === "js" ? "js" : "html";
      document.getElementById("codeText").value = source.code || "";
      document.getElementById("codeOutput").textContent =
        "Run preview to see your project.";
      status.textContent = `Opened ${item.title}.`;
      document
        .getElementById("snippetName")
        .scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (button.dataset.removeSnippet) {
      if (!confirm("Delete this saved project?")) return;
      await api(`/api/items/${button.dataset.removeSnippet}`, "DELETE");
      if (activeSnippetId === button.dataset.removeSnippet)
        activeSnippetId = null;
      items = await api("/api/items");
      renderSavedSnippets();
      status.textContent = "Project deleted.";
    }
    if (button.id === "newCode") {
      activeSnippetId = null;
      document.getElementById("snippetName").value = "";
      document.getElementById("codeLanguage").value = "html";
      document.getElementById("codeText").value = startingCode.html;
      document.getElementById("codeOutput").textContent =
        "Your preview will appear here.";
      status.textContent = "New project ready.";
    }
    if (button.id === "downloadCode") {
      const language = document.getElementById("codeLanguage").value;
      const name = (
        document.getElementById("snippetName").value.trim() || "royal-project"
      ).replace(/[^a-z0-9_-]+/gi, "-");
      const blob = new Blob([document.getElementById("codeText").value], {
        type: language === "html" ? "text/html" : "text/javascript",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${name}.${language === "html" ? "html" : "js"}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = "File downloaded.";
    }
  } catch (error) {
    status.textContent = error.message;
  }
});
