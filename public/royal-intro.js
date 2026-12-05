(() => {
  if (sessionStorage.getItem("royalIntroSeen")) return;
  sessionStorage.setItem("royalIntroSeen", "1");
  const intro = document.createElement("div");
  intro.className = "royal-intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML = '<div class="royal-intro-word">R<span>OYAL</span></div><div class="royal-intro-mark"><span class="royal-intro-crown">♛</span><img src="/royal-logo.png?v=royal-navy-gold-3" alt=""></div>';
  document.body.append(intro);
  window.setTimeout(() => intro.classList.add("royal-intro-finish"), 1150);
  window.setTimeout(() => intro.remove(), 1850);
})();
