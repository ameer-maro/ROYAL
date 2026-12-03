// Guest records never leave this browser. Account API requests remain server-owned.
(() => {
  const key = 'royal:guest:v1';
  const activeKey = 'royal:guest:active';
  const read = () => {
    try { return { items: [], settings: {}, gallery: [], ...JSON.parse(localStorage.getItem(key) || '{}') }; }
    catch { return { items: [], settings: {}, gallery: [] }; }
  };
  const write = data => {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { throw new Error('This device is out of guest storage. Remove an image or download your data.'); }
  };
  async function request(url, method = 'GET', body = {}) {
    const data = read();
    if (url === '/api/items' && method === 'GET') return data.items;
    if (url === '/api/items' && method === 'POST') {
      const now = new Date().toISOString();
      const item = { id:crypto.randomUUID(), kind:body.kind, title:String(body.title || '').trim(), body:String(body.body || ''), due:String(body.due || ''), status:'open', created:now, updated:now };
      if (!item.title) throw new Error('Add a title');
      data.items.unshift(item); write(data); return item;
    }
    const itemId = url.match(/^\/api\/items\/([a-f0-9-]+)$/);
    if (itemId) {
      const item = data.items.find(i=>i.id === itemId[1]);
      if (!item) throw new Error('Item not found');
      if (method === 'DELETE') { data.items = data.items.filter(i=>i.id !== item.id); write(data); return {ok:true}; }
      if (method === 'PATCH') { Object.assign(item, body, {updated:new Date().toISOString()}); write(data); return item; }
    }
    if (url === '/api/settings' && method === 'GET') return data.settings;
    if (url === '/api/settings' && method === 'PUT') { data.settings = {...data.settings,...body}; write(data); return {ok:true}; }
    if (url === '/api/gallery' && method === 'GET') return data.gallery.map(({data: image,...entry})=>entry);
    if (url === '/api/gallery' && method === 'POST') {
      if (!/^data:image\/(?:png|jpeg|webp|gif);base64,/.test(body.data || '') || body.data.length > 850000) throw new Error('Choose an image under 600 KB');
      const item = {id:crypto.randomUUID(),name:String(body.name || 'Untitled image').slice(0,120),mime:body.data.slice(5,body.data.indexOf(';')),created:new Date().toISOString(),source:body.source || '',data:body.data};
      data.gallery.unshift(item); write(data);
      const {data: image,...entry}=item; return entry;
    }
    if (url === '/api/gallery/import' && method === 'POST') {
      const source = new URL(body.image);
      if (source.protocol !== 'https:' || !['thumb.wikimedia.org','upload.wikimedia.org'].includes(source.hostname) || !source.pathname.startsWith('/wikipedia/commons/')) throw new Error('Choose an image from Wikimedia Commons');
      const response = await fetch(source.href);
      if (!response.ok) throw new Error('Could not download this image');
      const blob = await response.blob();
      if (blob.size > 600000) throw new Error('This image is too large to save');
      const image = await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
      return request('/api/gallery','POST',{name:body.name,source:body.source,data:image});
    }
    const galleryId = url.match(/^\/api\/gallery\/([a-f0-9-]+)$/);
    if (galleryId && method === 'DELETE') { data.gallery = data.gallery.filter(g=>g.id !== galleryId[1]); write(data); return {ok:true}; }
    throw new Error('This feature needs a Royal account');
  }
  window.royalGuest = {
    get active() { return localStorage.getItem(activeKey) === '1'; },
    enter() { localStorage.setItem(activeKey,'1'); },
    leave() { localStorage.removeItem(activeKey); },
    user: {id:'guest',username:'Guest',email:'On this device',created:new Date().toISOString(),guest:true},
    request,
    exportData: read,
    avatarUrl() { return read().avatar || ''; },
    setAvatar(avatar) { const data = read(); data.avatar = avatar; write(data); },
    imageUrl(id) { return read().gallery.find(g=>g.id===id)?.data || ''; },
  };
})();
