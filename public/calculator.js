function royalCalculatorPage() {
  return `<div class="page"><div class="page-head"><div><div class="eyebrow">ROYAL TOOLS</div><h1>Calculator</h1><p>Fast arithmetic, with keyboard support.</p></div></div><section class="card royal-calculator"><output id="calcDisplay" aria-live="polite">0</output><div class="calc-keys">${["AC","±","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","⌫","0",".","="].map(k=>`<button type="button" data-calc="${k}" class="${["÷","×","−","+","="].includes(k)?"operator":""} ${k==="="?"equals":""}">${k}</button>`).join("")}</div><p class="notice">Use your keyboard or tap the buttons. Escape clears the display.</p></section></div>`;
}
const oldRoyalCalculatorRender = render;
render = function(){oldRoyalCalculatorRender();if(view!=="calculator")return;document.querySelector("#content").innerHTML=royalCalculatorPage();royalCalculatorInit();};
function royalCalculatorInit(){
  let current="0",stored=null,operation=null,replace=true;
  const display=document.getElementById("calcDisplay");
  const paint=()=>display.textContent=current;
  const number=n=>{if(replace||current==="0"){current=n==="."?"0.":n;replace=false;}else if(n!=="."||!current.includes("."))current+=n;paint();};
  const calc=op=>{const a=Number(stored),b=Number(current);if(stored===null||!operation)return;let result=operation==="+"?a+b:operation==="−"?a-b:operation==="×"?a*b: b===0?NaN:a/b;current=Number.isFinite(result)?String(Number(result.toPrecision(12))):"Error";stored=null;operation=null;replace=true;paint();};
  const press=k=>{if(/^\d$/.test(k)||k===".")return number(k);if(k==="AC"){current="0";stored=null;operation=null;replace=true;}else if(k==="⌫"){current=current.length>1?current.slice(0,-1):"0";}else if(k==="±"){current=String(-Number(current));}else if(k==="%"){current=String(Number(current)/100);}else if(k==="=")calc(operation);else {if(operation&&stored!==null)calc(operation);stored=current;operation=k;replace=true;}paint();};
  document.querySelectorAll("[data-calc]").forEach(b=>b.onclick=()=>press(b.dataset.calc));
  document.onkeydown=e=>{if(view!=="calculator")return;const map={Enter:"=","=":"=","/":"÷","*":"×","-":"−","+":"+","Backspace":"⌫",Escape:"AC"};const key=map[e.key]||e.key;if(/^\d$/.test(key)||[".","AC","=","÷","×","−","+","⌫"].includes(key)){e.preventDefault();press(key);}};
}
