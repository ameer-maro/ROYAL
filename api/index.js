import { neon } from '@neondatabase/serverless';
import { randomBytes, scryptSync, timingSafeEqual, createHash, randomUUID } from 'node:crypto';
import { searchCommons, commonsImageUrl, commonsSourceUrl, imageMime } from '../explore-service.js';

let client;
let schemaReady;
const database = () => {
  const url = process.env.ROYAL_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error('Royal database is not connected to this deployment');
  if (!client) client = neon(url);
  return client;
};
const query = (statement, params = []) => database().query(statement, params);
async function ensureSchema() {
  if (!schemaReady) schemaReady = (async () => {
    await query('CREATE TABLE IF NOT EXISTS royal_users (id text PRIMARY KEY, email text UNIQUE NOT NULL, username text NOT NULL, password_hash text NOT NULL, created text NOT NULL)');
    await query('ALTER TABLE royal_users ADD COLUMN IF NOT EXISTS avatar text');
    await query("ALTER TABLE royal_users ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT true");
    await query('ALTER TABLE royal_users ADD COLUMN IF NOT EXISTS verification_code_hash text');
    await query('ALTER TABLE royal_users ADD COLUMN IF NOT EXISTS verification_expires bigint');
    await query('ALTER TABLE royal_users ADD COLUMN IF NOT EXISTS verification_sent_at bigint');
    await query('CREATE UNIQUE INDEX IF NOT EXISTS royal_users_username_unique ON royal_users (lower(username))');
    await query('CREATE TABLE IF NOT EXISTS royal_sessions (token_hash text PRIMARY KEY, user_id text NOT NULL REFERENCES royal_users(id), expires bigint NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS royal_items (id text PRIMARY KEY, owner_id text NOT NULL REFERENCES royal_users(id), kind text NOT NULL, title text NOT NULL, body text NOT NULL DEFAULT \'\', due text NOT NULL DEFAULT \'\', status text NOT NULL DEFAULT \'open\', created text NOT NULL, updated text NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS royal_settings (user_id text NOT NULL REFERENCES royal_users(id), key text NOT NULL, value text NOT NULL, PRIMARY KEY(user_id,key))');
    await query('CREATE TABLE IF NOT EXISTS royal_gallery (id text PRIMARY KEY, owner_id text NOT NULL REFERENCES royal_users(id), name text NOT NULL, mime text NOT NULL, data text NOT NULL, created text NOT NULL)');
    await query("ALTER TABLE royal_gallery ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT ''");
  })().catch(error => { schemaReady = null; throw error; });
  await schemaReady;
}
const hashPassword = (password, salt = randomBytes(16).toString('hex')) => salt + ':' + scryptSync(password, salt, 64).toString('hex');
const verifyPassword = (password, stored) => { const [salt, hex] = stored.split(':'); return timingSafeEqual(Buffer.from(hex, 'hex'), scryptSync(password, salt, 64)); };
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const cookieToken = req => req.headers.cookie?.split(';').map(x => x.trim()).find(x => x.startsWith('royal_session='))?.slice(14);
const send = (res, status, data) => res.status(status).json(data);
const clean = value => String(value ?? '').trim().slice(0, 10000);
const body = req => typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
async function userFor(req) {
  const token = cookieToken(req); if (!token) return null;
  const rows = await query('SELECT u.id,u.email,u.username,u.created,(u.avatar IS NOT NULL) AS "hasAvatar" FROM royal_sessions s JOIN royal_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires>$2', [tokenHash(token), Date.now()]);
  return rows[0] || null;
}
async function createSession(req, res, userId) {
  const token = randomBytes(32).toString('hex');
  await query('INSERT INTO royal_sessions(token_hash,user_id,expires) VALUES ($1,$2,$3)', [tokenHash(token), userId, Date.now() + 30 * 864e5]);
  res.setHeader('Set-Cookie', `royal_session=${token}; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=2592000`);
}
const languages = new Set(['en','es','fr','ar','de','pt','hi','it','ja','ko','zh','ru','tr','nl','sv','da','no','fi','pl','uk','el','he','id','ms','th','vi','bn','ur','fa','sw']);
const validAvatar=value=>typeof value==='string' && value.length<=410000 && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) && Buffer.byteLength(value.split(',')[1],'base64')<=300000;
const kinds = new Set(['task','note','event','project','goal','snippet','alarm']);
const makeVerificationCode = () => String(randomBytes(4).readUInt32BE(0) % 1000000).padStart(6, '0');
const hashVerificationCode = (email, code) => createHash('sha256').update(`${email}:${code}:${process.env.ROYAL_VERIFICATION_SECRET || 'royal-verification'}`).digest('hex');
async function sendVerificationEmail(email, code) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ROYAL_EMAIL_FROM;
  if (!key || !from) throw new Error('Email delivery is not configured. Add RESEND_API_KEY and ROYAL_EMAIL_FROM in Vercel.');
  const response = await fetch('https://api.resend.com/emails', { method:'POST', headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'}, body:JSON.stringify({from,to:[email],subject:'Your Royal verification code',html:`<div style="font-family:Arial,sans-serif;max-width:560px"><h1>Verify your Royal account</h1><p>Enter this code in Royal to verify your email:</p><p style="font-size:34px;letter-spacing:10px;font-weight:700;color:#0b2545">${code}</p><p>This code expires in 10 minutes. If you did not create a Royal account, you can ignore this email.</p></div>`}), signal:AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('The verification email could not be sent. Check the email settings and try again.');
}
async function sendSignInNotice(email) {
  const key=process.env.RESEND_API_KEY, from=process.env.ROYAL_EMAIL_FROM;
  if(!key||!from) return;
  const time=new Date().toISOString();
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[email],subject:'New sign-in to your Royal account',html:`<div style="font-family:Arial,sans-serif;max-width:560px"><h1>New sign-in to Royal</h1><p>Your Royal account was signed in at ${time}.</p><p>If this was you, no action is needed. If it was not you, change your password in Royal.</p></div>`}),signal:AbortSignal.timeout(10000)});
  if(!response.ok) throw new Error(`Sign-in email delivery failed (${response.status})`);
}
async function publicJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'RoyalWorkspace/1.0' } });
  if (!response.ok) throw new Error('External service unavailable');
  return response.json();
}
const decodeXml = value => value.replace(/^<!\[CDATA\[|\]\]>$/g, '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");

const parseNews = xml => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6).map(match => {
  const entry = match[1];
  const tag = name => decodeXml(entry.match(new RegExp(`<${name}>([\\s\\S]*?)<\\/${name}>`))?.[1] || '');
  const image = decodeXml(entry.match(/<media:thumbnail\b[^>]*\burl="([^"]+)"/)?.[1] || '');
  let safeImage = '';
  try { const source = new URL(image); if (source.protocol === 'https:' && ['ichef.bbci.co.uk', 'ichef.bbci.com'].includes(source.hostname)) safeImage = image; } catch {}
  return { title: tag('title'), url: tag('link'), date: tag('pubDate'), description: tag('description').replace(/<[^>]*>/g, '').slice(0, 180), image: safeImage };
}).filter(item => item.title && /^https:\/\/www\.bbc\.(?:com|co\.uk)\//.test(item.url));
let newsCache = { at: 0, items: [] };
const publicPaths = new Set(['/api/news','/api/weather','/api/geocode','/api/search','/api/translate','/api/explore']);

export default async function handler(req, res) {
  try {
    const suffix = Array.isArray(req.query?.path) ? req.query.path.join('/') : String(req.query?.path || '');
    const path = '/api/' + suffix;
    const method = req.method;
    if (path === '/api/health') {
      if (!process.env.ROYAL_DATABASE_URL && !process.env.DATABASE_URL) return send(res, 503, { ok: false, database: false });
      await ensureSchema();
      return send(res, 200, { ok: true, database: true });
    }
    if (!publicPaths.has(path) && path !== '/api/auth/me') await ensureSchema();
    if (path === '/api/auth/me') {
      if (!process.env.ROYAL_DATABASE_URL && !process.env.DATABASE_URL) return send(res, 200, { user: null, database: false });
      await ensureSchema();
      return send(res, 200, { user: await userFor(req) });
    }
    if (path === '/api/auth/register' && method === 'POST') {
      const data = body(req), email = clean(data.email).toLowerCase().slice(0,200), username = clean(data.username).toLowerCase(), password = String(data.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[a-z0-9_]{3,24}$/.test(username) || password.length < 10) return send(res, 400, { error: 'Enter a valid email, unique username, and password of at least 10 characters' });
      if(data.avatar && !validAvatar(data.avatar))return send(res,400,{error:'Choose a PNG, JPEG, or WebP profile photo under 300 KB'});
      const id = randomUUID(), code = makeVerificationCode(), now = Date.now();
      const rows = await query('INSERT INTO royal_users(id,email,username,password_hash,created,avatar,email_verified,verification_code_hash,verification_expires,verification_sent_at) VALUES ($1,$2,$3,$4,$5,$6,false,$7,$8,$9) ON CONFLICT DO NOTHING RETURNING id', [id,email,username,hashPassword(password),new Date().toISOString(),data.avatar||null,hashVerificationCode(email,code),now+10*60*1000,now]);
      if (!rows.length) return send(res, 409, { error: 'Email or username already registered' });
      try { await sendVerificationEmail(email,code); } catch (error) { await query('DELETE FROM royal_users WHERE id=$1',[id]); return send(res, 503, { error: error.message }); }
      return send(res, 201, { requiresVerification:true, email });
    }
    if (path === '/api/auth/verify' && method === 'POST') {
      const data=body(req), email=clean(data.email).toLowerCase(), code=clean(data.code);
      const rows=await query('SELECT * FROM royal_users WHERE email=$1 LIMIT 1',[email]), found=rows[0];
      if(!found || found.email_verified) return send(res,400,{error:'This verification request is no longer active.'});
      if(!/^\d{6}$/.test(code) || !found.verification_expires || Number(found.verification_expires)<Date.now() || hashVerificationCode(email,code)!==found.verification_code_hash) return send(res,400,{error:'That code is invalid or expired.'});
      await query('UPDATE royal_users SET email_verified=true,verification_code_hash=NULL,verification_expires=NULL,verification_sent_at=NULL WHERE id=$1',[found.id]);
      await createSession(req,res,found.id); return send(res,200,{user:{id:found.id,email:found.email,username:found.username,hasAvatar:!!found.avatar}});
    }
    if (path === '/api/auth/resend-verification' && method === 'POST') {
      const data=body(req),email=clean(data.email).toLowerCase(),rows=await query('SELECT * FROM royal_users WHERE email=$1 LIMIT 1',[email]),found=rows[0];
      if(!found || found.email_verified) return send(res,200,{ok:true});
      if(found.verification_sent_at && Date.now()-Number(found.verification_sent_at)<60000)return send(res,429,{error:'Wait one minute before requesting another code.'});
      const code=makeVerificationCode(),now=Date.now(); await sendVerificationEmail(email,code); await query('UPDATE royal_users SET verification_code_hash=$1,verification_expires=$2,verification_sent_at=$3 WHERE id=$4',[hashVerificationCode(email,code),now+10*60*1000,now,found.id]); return send(res,200,{ok:true});
    }
    if (path === '/api/auth/login' && method === 'POST') {
      const data = body(req), identity = clean(data.email).toLowerCase();
      const rows = await query('SELECT * FROM royal_users WHERE email=$1 OR lower(username)=$1 LIMIT 1', [identity]);
      const found = rows[0]; if (!found || !verifyPassword(String(data.password||''),found.password_hash)) return send(res,401,{error:'Invalid email, username, or password'});
      if (!found.email_verified) return send(res,403,{requiresVerification:true,email:found.email,error:'Verify your email before signing in.'});
      await createSession(req,res,found.id); try { await sendSignInNotice(found.email); } catch(error) { console.error('Sign-in notice failed',error); } return send(res,200,{user:{id:found.id,email:found.email,username:found.username,hasAvatar:!!found.avatar}});
    }
    if (path === '/api/auth/logout' && method === 'POST') {
      const token=cookieToken(req); if(token) await query('DELETE FROM royal_sessions WHERE token_hash=$1',[tokenHash(token)]);
      res.setHeader('Set-Cookie','royal_session=; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=0');return send(res,200,{ok:true});
    }
    const user = publicPaths.has(path) ? null : await userFor(req);
    if (!user && !publicPaths.has(path)) return send(res,401,{error:'Sign in to Royal'});
    if (path === '/api/auth/avatar') {
      if(method==='GET'){
        const rows=await query('SELECT avatar FROM royal_users WHERE id=$1',[user.id]);
        if(!rows[0]?.avatar)return send(res,404,{error:'No profile photo'});
        const [,mime,data]=rows[0].avatar.match(/^data:(image\/[^;]+);base64,(.+)$/);
        res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','private, no-store');
        return res.status(200).send(Buffer.from(data,'base64'));
      }
      if(method==='PUT'){
        const avatar=body(req).avatar;
        if(!validAvatar(avatar))return send(res,400,{error:'Choose a PNG, JPEG, or WebP profile photo under 300 KB'});
        await query('UPDATE royal_users SET avatar=$1 WHERE id=$2',[avatar,user.id]);return send(res,200,{ok:true});
      }
    }
    if (path === '/api/auth/username' && method === 'PUT') {
      const username=clean(body(req).username).toLowerCase();if(!/^[a-z0-9_]{3,24}$/.test(username))return send(res,400,{error:'Use 3–24 letters, numbers, or underscores'});
      const rows=await query('UPDATE royal_users SET username=$1 WHERE id=$2 AND NOT EXISTS (SELECT 1 FROM royal_users WHERE lower(username)=$1 AND id<>$2) RETURNING username',[username,user.id]);
      return rows.length?send(res,200,{username}):send(res,409,{error:'Username already taken'});
    }
    if (path === '/api/auth/change-password' && method === 'POST') {
      const data=body(req),rows=await query('SELECT password_hash FROM royal_users WHERE id=$1',[user.id]);
      if(String(data.newPassword||'').length<10)return send(res,400,{error:'New password must be at least 10 characters'});
      if(!verifyPassword(String(data.currentPassword||''),rows[0].password_hash))return send(res,401,{error:'Current password is incorrect'});
      await query('UPDATE royal_users SET password_hash=$1 WHERE id=$2',[hashPassword(String(data.newPassword)),user.id]);
      await query('DELETE FROM royal_sessions WHERE user_id=$1 AND token_hash<>$2',[user.id,tokenHash(cookieToken(req))]);return send(res,200,{ok:true});
    }
    if (path === '/api/items') {
      if(method==='GET')return send(res,200,await query('SELECT id,kind,title,body,due,status,created,updated FROM royal_items WHERE owner_id=$1 ORDER BY created DESC',[user.id]));
      if(method==='POST'){const data=body(req);if(!kinds.has(data.kind)||!clean(data.title))return send(res,400,{error:'Kind and title are required'});const item={id:randomUUID(),kind:data.kind,title:clean(data.title).slice(0,200),body:data.kind==='snippet'?String(data.body??'').slice(0,100000):clean(data.body),due:clean(data.due).slice(0,40),status:'open',created:new Date().toISOString(),updated:new Date().toISOString()};await query('INSERT INTO royal_items(id,owner_id,kind,title,body,due,status,created,updated) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',[item.id,user.id,item.kind,item.title,item.body,item.due,item.status,item.created,item.updated]);return send(res,201,item)}
    }
    const itemId=path.match(/^\/api\/items\/([a-f0-9-]+)$/);
    if(itemId){const rows=await query('SELECT * FROM royal_items WHERE id=$1 AND owner_id=$2',[itemId[1],user.id]);if(!rows.length)return send(res,404,{error:'Not found'});const old=rows[0];if(method==='DELETE'){await query('DELETE FROM royal_items WHERE id=$1 AND owner_id=$2',[old.id,user.id]);return send(res,200,{ok:true})}if(method==='PATCH'){const data=body(req),item={...old,title:data.title===undefined?old.title:clean(data.title).slice(0,200),body:data.body===undefined?old.body:old.kind==='snippet'?String(data.body??'').slice(0,100000):clean(data.body),due:data.due===undefined?old.due:clean(data.due).slice(0,40),status:['open','done'].includes(data.status)?data.status:old.status,updated:new Date().toISOString()};if(!item.title)return send(res,400,{error:'Title required'});await query('UPDATE royal_items SET title=$1,body=$2,due=$3,status=$4,updated=$5 WHERE id=$6 AND owner_id=$7',[item.title,item.body,item.due,item.status,item.updated,item.id,user.id]);delete item.owner_id;return send(res,200,item)}}
    if(path==='/api/settings'){if(method==='GET'){const rows=await query('SELECT key,value FROM royal_settings WHERE user_id=$1',[user.id]);return send(res,200,Object.fromEntries(rows.map(r=>[r.key,r.value])))}if(method==='PUT'){for(const [key,value] of Object.entries(body(req))){if(['name','language','theme','city','motion','typeScale','appFavorites'].includes(key))await query('INSERT INTO royal_settings(user_id,key,value) VALUES ($1,$2,$3) ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value',[user.id,key,clean(value).slice(0,key==='appFavorites'?2000:100)])}return send(res,200,{ok:true})}}
    if(path==='/api/gallery'){if(method==='GET')return send(res,200,await query('SELECT id,name,mime,created,source FROM royal_gallery WHERE owner_id=$1 ORDER BY created DESC',[user.id]));if(method==='POST'){const data=body(req),image=String(data.data||''),match=image.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);if(!match||image.length>850000)return send(res,400,{error:'Choose a PNG, JPEG, WebP, or GIF under 600 KB'});const item={id:randomUUID(),name:clean(data.name).slice(0,120)||'Untitled image',mime:match[1],created:new Date().toISOString()};await query('INSERT INTO royal_gallery(id,owner_id,name,mime,data,created) VALUES ($1,$2,$3,$4,$5,$6)',[item.id,user.id,item.name,item.mime,image,item.created]);return send(res,201,item)}}
    if(path==='/api/explore'&&method==='GET')return send(res,200,await searchCommons(req.query.topic,req.query.offset,publicJson));
    if(path==='/api/gallery/import'&&method==='POST'){
      const data=body(req),imageUrl=commonsImageUrl(data.image),source=commonsSourceUrl(data.source);
      if(!imageUrl||!source)return send(res,400,{error:'Choose an image from Wikimedia Commons'});
      const response=await fetch(imageUrl,{redirect:'error',signal:AbortSignal.timeout(15000)});
      if(!response.ok||Number(response.headers.get('content-length')||0)>600000)return send(res,400,{error:'This image is too large to save'});
      const bytes=Buffer.from(await response.arrayBuffer()),mime=imageMime(bytes);
      if(!mime||bytes.length>600000)return send(res,400,{error:'This image is too large to save'});
      const item={id:randomUUID(),name:clean(data.name).slice(0,120)||'Explore image',mime,created:new Date().toISOString(),source};
      await query('INSERT INTO royal_gallery(id,owner_id,name,mime,data,created,source) VALUES ($1,$2,$3,$4,$5,$6,$7)',[item.id,user.id,item.name,mime,`data:${mime};base64,${bytes.toString('base64')}`,item.created,source]);
      return send(res,201,item);
    }
    const photo=path.match(/^\/api\/gallery\/([a-f0-9-]+)(\/image)?$/);
    if(photo){const rows=await query('SELECT * FROM royal_gallery WHERE id=$1 AND owner_id=$2',[photo[1],user.id]);if(!rows.length)return send(res,404,{error:'Not found'});const row=rows[0];if(photo[2]&&method==='GET'){res.setHeader('Content-Type',row.mime);res.setHeader('Cache-Control','private, max-age=3600');return res.status(200).send(Buffer.from(row.data.split(',')[1],'base64'))}if(method==='DELETE'){await query('DELETE FROM royal_gallery WHERE id=$1 AND owner_id=$2',[row.id,user.id]);return send(res,200,{ok:true})}}
    if(path==='/api/translate'&&method==='POST'){const data=body(req),text=clean(data.text).slice(0,450),source=clean(data.source||'en'),lang=clean(data.lang);if(!text||!languages.has(source)||!languages.has(lang))return send(res,400,{error:'Enter text and choose valid languages'});if(source===lang)return send(res,200,{text});const result=await publicJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}%7C${lang}`);if(result.responseStatus!==200||!result.responseData?.translatedText)return send(res,502,{error:'Translation unavailable'});return send(res,200,{text:result.responseData.translatedText})}
    if(path==='/api/geocode'&&method==='GET'){const place=clean(req.query.q).slice(0,120);if(!place)return send(res,400,{error:'Enter a place'});const result=await publicJson('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(place));if(!result.length)return send(res,404,{error:'Place not found'});return send(res,200,{lat:Number(result[0].lat),lon:Number(result[0].lon),name:result[0].display_name})}
    if(path==='/api/weather'&&method==='GET'){const place=clean(req.query.q).slice(0,120),lat=Number(req.query.lat),lon=Number(req.query.lon);let location;if(req.query.lat!==undefined&&req.query.lon!==undefined&&Math.abs(lat)<=90&&Math.abs(lon)<=180)location={name:'Your location',latitude:lat,longitude:lon};else{if(!place)return send(res,400,{error:'Enter a city'});const geo=await publicJson('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(place));location=geo.results?.[0]}if(!location)return send(res,404,{error:'City not found'});const data=await publicJson(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=3&timezone=auto`);return send(res,200,{place:[location.name,location.country].filter(Boolean).join(', '),latitude:location.latitude,longitude:location.longitude,current:data.current,daily:data.daily,units:data.current_units,source:'Open-Meteo'})}
    if(path==='/api/search'&&method==='GET'){const value=clean(req.query.q).slice(0,180);if(!value)return send(res,400,{error:'Enter a question'});const data=await publicJson('https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(value)+'&gsrlimit=3&prop=extracts%7Cpageimages&exintro=1&explaintext=1&pithumbsize=1200&format=json');const pages=Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index).filter(p=>p.extract);if(!pages.length)return send(res,200,{answer:'No encyclopedia result found.',sources:[]});const top=pages[0];return send(res,200,{answer:top.extract.slice(0,1600),image:top.thumbnail?.source||null,sources:pages.map(p=>({title:p.title,url:'https://en.wikipedia.org/?curid='+p.pageid}))})}
    if(path==='/api/news'&&method==='GET'){if(Date.now()-newsCache.at<3600000&&newsCache.items.length)return send(res,200,{items:newsCache.items,source:'BBC News',updatedAt:new Date(newsCache.at).toISOString()});const response=await fetch('https://feeds.bbci.co.uk/news/world/rss.xml',{signal:AbortSignal.timeout(12000)});if(!response.ok)throw new Error('News service unavailable');const xml=await response.text();const entries=parseNews(xml);newsCache={at:Date.now(),items:entries};return send(res,200,{items:entries,source:'BBC News',updatedAt:new Date(newsCache.at).toISOString()})}
    return send(res,404,{error:'Unknown endpoint'});
  } catch(error) {
    console.error('Royal API error',error);
    return send(res,error.message?.includes('database is not connected')?503:500,{error:error.message?.includes('database is not connected')?'Royal database is not connected yet':'Server error'});
  }
}
