// Notes keep their text in the item and their drawing in the account gallery.
(() => {
  const form = document.querySelector('#itemForm');
  form.querySelector('#dueLabel').insertAdjacentHTML('beforebegin', `
    <div class="drawing-editor" hidden>
      <div class="drawing-head"><strong>Sketch in this note</strong><span>Draw with a finger, mouse, or Apple Pencil</span></div>
      <div class="drawing-tools">
        <label>Ink <input id="drawingColor" type="color" value="#1764cf"></label>
        <label>Size <input id="drawingSize" type="range" min="2" max="24" value="5"></label>
        <button type="button" id="drawingPen" class="secondary selected">Pen</button>
        <button type="button" id="drawingEraser" class="secondary">Eraser</button>
        <button type="button" id="drawingUndo" class="secondary">Undo</button>
        <button type="button" id="drawingClear" class="secondary">Clear</button>
      </div>
      <canvas id="drawingCanvas" width="960" height="440" aria-label="Note drawing area"></canvas>
    </div>`);
  const area = form.querySelector('.drawing-editor');
  const canvas = form.querySelector('#drawingCanvas');
  const ctx = canvas.getContext('2d');
  const snapshots = [];
  let drawingId = null, dirty = false, hasInk = false, tool = 'pen', active = false, ready = true;
  function parse(body) {
    try {
      const value = JSON.parse(body || '');
      if (value?.__royalNote === 1 && typeof value.text === 'string') return value;
    } catch {}
    return { __royalNote: 1, text: body || '', drawingId: null };
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  }
  function snapshot() {
    snapshots.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (snapshots.length > 12) snapshots.shift();
  }
  canvas.addEventListener('pointerdown', event => {
    if (!ready) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId); snapshot(); active = true;
    const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = Number(form.querySelector('#drawingSize').value) * (event.pressure > 0 ? Math.max(.6, event.pressure) : 1);
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = form.querySelector('#drawingColor').value; ctx.stroke(); dirty = true; hasInk = true;
  });
  canvas.addEventListener('pointermove', event => {
    if (!active) return;
    event.preventDefault(); const p = point(event); ctx.lineTo(p.x, p.y); ctx.stroke();
  });
  const stop = () => { if (active) { active = false; ctx.closePath(); ctx.globalCompositeOperation = 'source-over'; } };
  canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop);
  function mode(next) {
    tool = next;
    form.querySelector('#drawingPen').classList.toggle('selected', next === 'pen');
    form.querySelector('#drawingEraser').classList.toggle('selected', next === 'eraser');
  }
  form.querySelector('#drawingPen').onclick = () => mode('pen');
  form.querySelector('#drawingEraser').onclick = () => mode('eraser');
  form.querySelector('#drawingUndo').onclick = () => { if (snapshots.length) { ctx.putImageData(snapshots.pop(), 0, 0); dirty = true; } };
  form.querySelector('#drawingClear').onclick = () => { snapshot(); ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = true; hasInk = false; };
  async function open(isNote, id) {
    area.hidden = !isNote;
    document.querySelector('#editor').classList.toggle('note-editor', isNote);
    ctx.clearRect(0, 0, canvas.width, canvas.height); snapshots.length = 0;
    drawingId = id; dirty = false; hasInk = !!id; ready = !id; mode('pen');
    if (!isNote || !id) return;
    const img = new Image();
    img.onload = () => { if (drawingId !== id) return; ctx.drawImage(img, 0, 0, canvas.width, canvas.height); ready = true; };
    img.onerror = () => { ready = true; toast('Could not load this drawing'); };
    img.src = user?.guest ? window.royalGuest.imageUrl(id) : `/api/gallery/${id}/image`;
  }
  async function save(text, title) {
    if (!ready) throw new Error('Wait for the drawing to load');
    if (dirty) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      hasInk = false;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) { hasInk = true; break; }
    }
    if (dirty && hasInk) {
      const data = canvas.toDataURL('image/webp', .85);
      if (data.length > 800000) throw new Error('Drawing is too large. Try a simpler sketch.');
      const image = await api('/api/gallery', 'POST', { name: `${title} · sketch`, data });
      drawingId = image.id; gallery.unshift(image);
    } else if (dirty && !hasInk) drawingId = null;
    return drawingId ? JSON.stringify({ __royalNote: 1, text, drawingId }) : text;
  }
  window.royalNoteDrawing = { parse, open, save };
})();
