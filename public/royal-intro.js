window.playRoyalIntro = function () {
  document.querySelector(".royal-intro")?.remove();
  const intro = document.createElement("div");
  intro.className = "royal-intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML = '<div class="royal-intro-word">R<span>OYAL</span></div><div class="royal-intro-mark"><span class="royal-intro-crown">♛</span><img src="/royal-logo.png?v=royal-navy-gold-3" alt=""></div>';
  document.body.append(intro);
  let closed=false;
  const close=()=>{if(closed)return;closed=true;intro.classList.add("royal-intro-finish");window.setTimeout(()=>intro.remove(),500);};
  intro.addEventListener("click",close,{once:true});
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches||document.body.dataset.motion==="off";
  if(!reduce){window.setTimeout(()=>intro.classList.add("royal-intro-finish"),2600);window.setTimeout(()=>intro.remove(),3100);}
  else close();
};
if(!sessionStorage.getItem("royalIntroSeen")){sessionStorage.setItem("royalIntroSeen","1");window.playRoyalIntro();}
