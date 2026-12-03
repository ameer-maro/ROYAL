const topics = new Set(['football','nature','travel','food','art','cars','architecture','space','fashion','animals','cities','music','flowers','ocean','mountains','basketball','science','technology','gaming','history','books','design','fitness','photography','gardens','aviation','winter','summer','wildlife','interiors']);

export function commonsImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && ['thumb.wikimedia.org','upload.wikimedia.org'].includes(url.hostname) && url.pathname.startsWith('/wikipedia/commons/') ? url.href : null;
  } catch { return null; }
}

export function commonsSourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'commons.wikimedia.org' && url.pathname.startsWith('/wiki/File:') ? url.href : null;
  } catch { return null; }
}

export async function searchCommons(query, offset, requestJson) {
  const term = String(query || '').trim().slice(0, 80);
  if (!term) throw new Error('Enter a topic');
  const position = Math.max(0, Math.min(10000, Number(offset) || 0));
  const search = topics.has(term.toLowerCase()) ? `${term} photograph` : term;
  const params = new URLSearchParams({ action:'query', generator:'search', gsrsearch:search, gsrnamespace:'6', gsrlimit:'40', gsroffset:String(position), prop:'imageinfo', iiprop:'url|mime|size', iiurlwidth:'640', format:'json' });
  const data = await requestJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const images = Object.values(data.query?.pages || {}).sort((a,b) => a.index-b.index).flatMap(page => {
    const info = page.imageinfo?.[0];
    const image = commonsImageUrl(info?.thumburl);
    const source = commonsSourceUrl(info?.descriptionurl);
    if (!image || !source || !['image/jpeg','image/png','image/webp'].includes(info.mime) || info.width < 300 || info.height < 250) return [];
    return [{ id:page.pageid, title:page.title.replace(/^File:/,''), image, source, width:info.thumbwidth || info.width, height:info.thumbheight || info.height }];
  });
  return { images, nextOffset:data.continue?.gsroffset ?? null, topic:term, source:'Wikimedia Commons' };
}

export function imageMime(buffer) {
  if (buffer.subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff]))) return 'image/jpeg';
  if (buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP') return 'image/webp';
  return null;
}
