(() => {
  names.explore = 'Explore';
  document.querySelector('#nav button[data-view="gallery"]').insertAdjacentHTML('beforebegin', '<button data-view="explore">✧ <span>Explore</span></button>');
  sectionArt.explore = { symbol:'✧  ▧  ✦', quote:'Find something that sparks your next idea.', caption:'DISCOVER & SAVE' };
  const topics = ['For you','Football','Nature','Travel','Food','Art','Cars','Architecture','Space','Fashion','Animals','Cities','Music','Flowers','Ocean','Mountains','Basketball','Science','Technology','Gaming','History','Books','Design','Fitness','Photography','Gardens','Aviation','Winter','Summer','Wildlife','Interiors'];
  let current = 'nature', nextOffset = 0, loading = false, serial = 0;
  const previousRender = render;
  render = function () {
    previousRender();
    if (view !== 'explore') return;
    const page = document.querySelector('#content .page');
    page.innerHTML = `${header('Explore', 'Browse a huge, live collection of images. Choose a topic, search, and keep favorites in your gallery.')}<section class="explore-intro"><div><small>EXPLORE THE WORLD</small><h2>Ideas are everywhere.</h2><p>Discover photographs and art across more than 30 topics. Save what inspires you to your private gallery.</p></div><span aria-hidden="true">✦</span></section><section class="explore-controls card"><form id="exploreSearch"><input id="exploreQuery" type="search" placeholder="Search any topic, place, or idea" aria-label="Search images"><button class="primary">Search</button></form><div class="explore-topics" id="exploreTopics">${topics.map(t=>`<button type="button" data-topic="${esc(t.toLowerCase())}" class="${t.toLowerCase() === current ? 'selected' : ''}">${esc(t)}</button>`).join('')}</div></section><p id="exploreStatus" class="sub" role="status">Finding images…</p><div id="exploreGrid" class="explore-grid"></div><button id="exploreMore" class="secondary" hidden>Load more images</button><p class="explore-credit">Images from Wikimedia Commons. Open each source for its creator and license.</p>`;
    search(current === 'for you' ? 'nature' : current, true);
  };
  async function search(topic, reset) {
    if (loading && !reset) return;
    current = topic; const token = ++serial; loading = true;
    const grid = document.querySelector('#exploreGrid'), status = document.querySelector('#exploreStatus'), more = document.querySelector('#exploreMore');
    if (!grid) return;
    if (reset) { nextOffset = 0; grid.replaceChildren(); }
    status.textContent = window.royalLabel?.('Finding images…') || 'Finding images…'; more.hidden = true;
    try {
      const result = await api(`/api/explore?topic=${encodeURIComponent(topic)}&offset=${nextOffset}`);
      if (token !== serial || !grid.isConnected) return;
      nextOffset = result.nextOffset;
      grid.insertAdjacentHTML('beforeend', result.images.map(img => `<article class="explore-card"><img src="${esc(img.image)}" alt="${esc(img.title)}" loading="lazy"><div class="explore-card-body"><strong>${esc(img.title)}</strong><div><button type="button" class="primary" data-explore-save="${esc(img.image)}" data-explore-source="${esc(img.source)}" data-explore-name="${esc(img.title)}">Save to Gallery</button><a href="${esc(img.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a></div></div></article>`).join(''));
      status.textContent = `${grid.children.length} ${window.royalLabel?.('images') || 'images'} · ${result.source}`;
      more.hidden = nextOffset === null;
      if (!result.images.length && !grid.children.length) status.textContent = window.royalLabel?.('No images found. Try another topic.') || 'No images found. Try another topic.';
    } catch(error) { if (token === serial && status.isConnected) status.textContent = error.message || 'Images are temporarily unavailable.'; }
    finally { if (token === serial) loading = false; }
  }
  document.addEventListener('click', async event => {
    const topic = event.target.closest('[data-topic]');
    if (topic && view === 'explore') {
      document.querySelectorAll('#exploreTopics button').forEach(b=>b.classList.toggle('selected', b === topic));
      search(topic.dataset.topic === 'for you' ? 'nature' : topic.dataset.topic, true);
    }
    if (event.target.id === 'exploreMore') search(current, false);
    const save = event.target.closest('[data-explore-save]');
    if (!save || view !== 'explore') return;
    save.disabled = true; save.textContent = 'Saving…';
    try {
      const image = await api('/api/gallery/import','POST',{ image:save.dataset.exploreSave, source:save.dataset.exploreSource, name:save.dataset.exploreName });
      gallery.unshift(image); save.textContent = `${window.royalLabel?.('Saved') || 'Saved'} ✓`; toast(window.royalLabel?.('Saved to your Gallery') || 'Saved to your Gallery');
    } catch(error) { save.disabled = false; save.textContent = 'Save to Gallery'; toast(error.message); }
  });
  document.addEventListener('submit', event => {
    if (event.target.id !== 'exploreSearch') return;
    event.preventDefault(); const query = document.querySelector('#exploreQuery').value.trim();
    if (query) search(query, true);
  });
})();
