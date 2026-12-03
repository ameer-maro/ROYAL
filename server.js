import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { searchCommons, commonsImageUrl, commonsSourceUrl, imageMime } from './explore-service.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(process.env.ROYAL_DB_PATH||path.join(root, 'workspace.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', due TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open', created TEXT NOT NULL, updated TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
if(!db.prepare('PRAGMA table_info(items)').all().some(c=>c.name==='owner_id')) db.exec('ALTER TABLE items ADD COLUMN owner_id TEXT');
db.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS user_settings (user_id TEXT NOT NULL,key TEXT NOT NULL,value TEXT NOT NULL,PRIMARY KEY(user_id,key));
CREATE TABLE IF NOT EXISTS gallery (id TEXT PRIMARY KEY,owner_id TEXT NOT NULL,name TEXT NOT NULL,mime TEXT NOT NULL,data TEXT NOT NULL,created TEXT NOT NULL);`);
if(!db.prepare('PRAGMA table_info(gallery)').all().some(c=>c.name==='source')) db.exec("ALTER TABLE gallery ADD COLUMN source TEXT NOT NULL DEFAULT ''");
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='username'))db.exec('ALTER TABLE users ADD COLUMN username TEXT');
db.exec("UPDATE users SET username='user_'||substr(replace(id,'-',''),1,12) WHERE username IS NULL OR username=''");
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(lower(username))');
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='avatar'))db.exec('ALTER TABLE users ADD COLUMN avatar TEXT');
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='email_verified'))db.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1');
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='verification_code_hash'))db.exec('ALTER TABLE users ADD COLUMN verification_code_hash TEXT');
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='verification_expires'))db.exec('ALTER TABLE users ADD COLUMN verification_expires INTEGER');
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='verification_sent_at'))db.exec('ALTER TABLE users ADD COLUMN verification_sent_at INTEGER');
const validAvatar=value=>typeof value==='string' && value.length<=410000 && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) && Buffer.byteLength(value.split(',')[1],'base64')<=300000;
const kinds = new Set(['task','note','event','project','goal','snippet','alarm']);
const hashPassword=(password,salt=randomBytes(16).toString('hex'))=>salt+':'+scryptSync(password,salt,64).toString('hex');
const verifyPassword=(password,stored)=>{const [salt,hex]=stored.split(':');return timingSafeEqual(Buffer.from(hex,'hex'),scryptSync(password,salt,64))};
const cookieToken=req=>req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('royal_session='))?.slice(14);
const currentUser=req=>{const token=cookieToken(req);if(!token)return null;return db.prepare('SELECT users.id,users.email,users.username,users.created,(users.avatar IS NOT NULL) AS hasAvatar FROM sessions JOIN users ON users.id=sessions.user_id WHERE token_hash=? AND expires>?').get(createHash('sha256').update(token).digest('hex'),Date.now())||null};
const setSession=(res,userId,req)=>{const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions(token_hash,user_id,expires) VALUES (?,?,?)').run(createHash('sha256').update(token).digest('hex'),userId,Date.now()+30*864e5);res.setHeader('set-cookie',`royal_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000${req.headers['x-forwarded-proto']==='https'?'; Secure':''}`)};
const languages=new Set(['en','es','fr','ar','de','pt','hi','it','ja','ko','zh','ru','tr','nl','sv','da','no','fi','pl','uk','el','he','id','ms','th','vi','bn','ur','fa','sw']);
const json = (res, code, value) => { res.writeHead(code, {'content-type':'application/json; charset=utf-8'}); res.end(JSON.stringify(value)); };
const readBody = async req => { let raw=''; for await (const chunk of req) { raw += chunk; if(raw.length>1_000_000) throw Error('Request too large'); } return JSON.parse(raw || '{}'); };
const clean = value => String(value ?? '').trim().slice(0,10000);
const runFile=promisify(execFile);
const makeVerificationCode=()=>String(randomBytes(4).readUInt32BE(0)%1000000).padStart(6,'0');
const hashVerificationCode=(email,code)=>createHash('sha256').update(`${email}:${code}:${process.env.ROYAL_VERIFICATION_SECRET||'royal-verification'}`).digest('hex');
const sendVerificationEmail=async(email,code)=>{const key=process.env.RESEND_API_KEY,from=process.env.ROYAL_EMAIL_FROM;if(!key||!from)throw Error('Email delivery is not configured. Add RESEND_API_KEY and ROYAL_EMAIL_FROM in Vercel.');const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[email],subject:'Your Royal verification code',html:`<div style="font-family:Arial,sans-serif;max-width:560px"><h1>Verify your Royal account</h1><p>Enter this code in Royal to verify your email:</p><p style="font-size:34px;letter-spacing:10px;font-weight:700;color:#0b2545">${code}</p><p>This code expires in 10 minutes.</p></div>`}),signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('The verification email could not be sent. Check the email settings and try again.')};
const sendSignInNotice=async email=>{const key=process.env.RESEND_API_KEY,from=process.env.ROYAL_EMAIL_FROM;if(!key||!from)return;const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[email],subject:'New sign-in to your Royal account',html:`<div style="font-family:Arial,sans-serif"><h1>New sign-in to Royal</h1><p>Your Royal account was signed in at ${new Date().toISOString()}.</p><p>If this was not you, change your password in Royal.</p></div>`}),signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error(`Sign-in email delivery failed (${response.status})`)};
const publicJson=async url=>JSON.parse((await runFile('curl',['-fsSL','--max-time','12',url],{maxBuffer:2_000_000})).stdout);
const decodeXml=s=>s.replace(/^<!\[CDATA\[|\]\]>$/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");

const parseNews = xml => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6).map(match => {
  const entry = match[1];
  const tag = name => decodeXml(entry.match(new RegExp(`<${name}>([\\s\\S]*?)<\\/${name}>`))?.[1] || '');
  const image = decodeXml(entry.match(/<media:thumbnail\b[^>]*\burl="([^"]+)"/)?.[1] || '');
  let safeImage = '';
  try { const source = new URL(image); if (source.protocol === 'https:' && ['ichef.bbci.co.uk', 'ichef.bbci.com'].includes(source.hostname)) safeImage = image; } catch {}
  return { title: tag('title'), url: tag('link'), date: tag('pubDate'), description: tag('description').replace(/<[^>]*>/g, '').slice(0, 180), image: safeImage };
}).filter(item => item.title && /^https:\/\/www\.bbc\.(?:com|co\.uk)\//.test(item.url));
let newsCache={at:0,items:[]};
const publicPaths=new Set(['/api/news','/api/weather','/api/geocode','/api/search','/api/translate','/api/explore']);
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon'};
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if(url.pathname==='/api/auth/me')return json(res,200,{user:currentUser(req)});
    if(url.pathname==='/api/auth/register'&&req.method==='POST'){
      const b=await readBody(req),email=clean(b.email).toLowerCase().slice(0,200),username=clean(b.username).toLowerCase(),password=String(b.password||'');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10||!/^[a-z0-9_]{3,24}$/.test(username))return json(res,400,{error:'Use a valid email, a unique username (3–24 letters, numbers, or underscores), and a password of at least 10 characters'});
      if(b.avatar && !validAvatar(b.avatar))return json(res,400,{error:'Choose a PNG, JPEG, or WebP profile photo under 300 KB'});
      if(db.prepare('SELECT id FROM users WHERE email=?').get(email))return json(res,409,{error:'Email already registered'});
      if(db.prepare('SELECT id FROM users WHERE lower(username)=?').get(username))return json(res,409,{error:'Username already taken'});
      const first=!db.prepare('SELECT id FROM users LIMIT 1').get(),id=crypto.randomUUID(),code=makeVerificationCode(),now=Date.now();db.prepare('INSERT INTO users(id,email,username,password_hash,created,avatar,email_verified,verification_code_hash,verification_expires,verification_sent_at) VALUES (?,?,?,?,?,?,0,?,?,?)').run(id,email,username,hashPassword(password),new Date().toISOString(),b.avatar||null,hashVerificationCode(email,code),now+600000,now);
      if(first){db.prepare('UPDATE items SET owner_id=? WHERE owner_id IS NULL').run(id);db.prepare('INSERT INTO user_settings(user_id,key,value) SELECT ?,key,value FROM settings').run(id)}
      try{await sendVerificationEmail(email,code)}catch(error){db.prepare('DELETE FROM users WHERE id=?').run(id);return json(res,503,{error:error.message})}return json(res,201,{requiresVerification:true,email});
    }
    if(url.pathname==='/api/auth/verify'&&req.method==='POST'){const b=await readBody(req),email=clean(b.email).toLowerCase(),code=clean(b.code),found=db.prepare('SELECT * FROM users WHERE email=?').get(email);if(!found||found.email_verified)return json(res,400,{error:'This verification request is no longer active.'});if(!/^\d{6}$/.test(code)||!found.verification_expires||found.verification_expires<Date.now()||hashVerificationCode(email,code)!==found.verification_code_hash)return json(res,400,{error:'That code is invalid or expired.'});db.prepare('UPDATE users SET email_verified=1,verification_code_hash=NULL,verification_expires=NULL,verification_sent_at=NULL WHERE id=?').run(found.id);setSession(res,found.id,req);return json(res,200,{user:{id:found.id,email:found.email,username:found.username,hasAvatar:!!found.avatar}})}
    if(url.pathname==='/api/auth/resend-verification'&&req.method==='POST'){const b=await readBody(req),email=clean(b.email).toLowerCase(),found=db.prepare('SELECT * FROM users WHERE email=?').get(email);if(!found||found.email_verified)return json(res,200,{ok:true});if(found.verification_sent_at&&Date.now()-found.verification_sent_at<60000)return json(res,429,{error:'Wait one minute before requesting another code.'});const code=makeVerificationCode(),now=Date.now();await sendVerificationEmail(email,code);db.prepare('UPDATE users SET verification_code_hash=?,verification_expires=?,verification_sent_at=? WHERE id=?').run(hashVerificationCode(email,code),now+600000,now,found.id);return json(res,200,{ok:true})}
    if(url.pathname==='/api/auth/login'&&req.method==='POST'){
      const b=await readBody(req),identity=clean(b.email).toLowerCase(),user=db.prepare('SELECT * FROM users WHERE email=? OR lower(username)=?').get(identity,identity);
      if(!user||!verifyPassword(String(b.password||''),user.password_hash))return json(res,401,{error:'Invalid email or password'});
      if(!user.email_verified)return json(res,403,{requiresVerification:true,email:user.email,error:'Verify your email before signing in.'});
      setSession(res,user.id,req);try{await sendSignInNotice(user.email)}catch(error){console.error('Sign-in notice failed',error)}return json(res,200,{user:{id:user.id,email:user.email,username:user.username,hasAvatar:!!user.avatar}});
    }
    if(url.pathname==='/api/auth/logout'&&req.method==='POST'){
      const token=cookieToken(req);if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(createHash('sha256').update(token).digest('hex'));
      res.setHeader('set-cookie','royal_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');return json(res,200,{ok:true});
    }
    const user=currentUser(req);
    if(url.pathname.startsWith('/api/')&&!user&&!publicPaths.has(url.pathname))return json(res,401,{error:'Sign in to Royal'});
    if(url.pathname==='/api/auth/avatar'){
      if(req.method==='GET'){
        const row=db.prepare('SELECT avatar FROM users WHERE id=?').get(user.id);
        if(!row.avatar)return json(res,404,{error:'No profile photo'});
        const [,mime,data]=row.avatar.match(/^data:(image\/[^;]+);base64,(.+)$/);
        res.writeHead(200,{'content-type':mime,'cache-control':'private, no-store'});return res.end(Buffer.from(data,'base64'));
      }
      if(req.method==='PUT'){
        const avatar=(await readBody(req)).avatar;
        if(!validAvatar(avatar))return json(res,400,{error:'Choose a PNG, JPEG, or WebP profile photo under 300 KB'});
        db.prepare('UPDATE users SET avatar=? WHERE id=?').run(avatar,user.id);return json(res,200,{ok:true});
      }
    }
    if(url.pathname==='/api/auth/username'&&req.method==='PUT'){
      const username=clean((await readBody(req)).username).toLowerCase();if(!/^[a-z0-9_]{3,24}$/.test(username))return json(res,400,{error:'Use 3–24 letters, numbers, or underscores'});
      if(db.prepare('SELECT id FROM users WHERE lower(username)=? AND id<>?').get(username,user.id))return json(res,409,{error:'Username already taken'});
      db.prepare('UPDATE users SET username=? WHERE id=?').run(username,user.id);return json(res,200,{username});
    }
    if(url.pathname==='/api/auth/change-password'&&req.method==='POST'){
      const b=await readBody(req),current=String(b.currentPassword||''),next=String(b.newPassword||'');
      if(next.length<10)return json(res,400,{error:'New password must be at least 10 characters'});
      const record=db.prepare('SELECT password_hash FROM users WHERE id=?').get(user.id);
      if(!verifyPassword(current,record.password_hash))return json(res,401,{error:'Current password is incorrect'});
      db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hashPassword(next),user.id);
      const token=cookieToken(req);db.prepare('DELETE FROM sessions WHERE user_id=? AND token_hash<>?').run(user.id,createHash('sha256').update(token).digest('hex'));
      return json(res,200,{ok:true});
    }
    if(url.pathname === '/api/items') {
      if(req.method === 'GET') return json(res,200,db.prepare('SELECT id,kind,title,body,due,status,created,updated FROM items WHERE owner_id=? ORDER BY created DESC').all(user.id));
      if(req.method === 'POST') {
        const b=await readBody(req); if(!kinds.has(b.kind)||!clean(b.title)) return json(res,400,{error:'Kind and title are required'});
        const item={id:crypto.randomUUID(),kind:b.kind,title:clean(b.title).slice(0,200),body:b.kind==='snippet'?String(b.body??'').slice(0,100000):clean(b.body),due:clean(b.due).slice(0,40),status:'open',created:new Date().toISOString(),updated:new Date().toISOString()};
        db.prepare('INSERT INTO items (id,kind,title,body,due,status,created,updated,owner_id) VALUES (@id,@kind,@title,@body,@due,@status,@created,@updated,@owner_id)').run({...item,owner_id:user.id}); return json(res,201,item);
      }
    }
    const match=url.pathname.match(/^\/api\/items\/([a-f0-9-]+)$/);
    if(match) {
      const old=db.prepare('SELECT * FROM items WHERE id=? AND owner_id=?').get(match[1],user.id); if(!old) return json(res,404,{error:'Not found'});
      if(req.method==='DELETE'){db.prepare('DELETE FROM items WHERE id=? AND owner_id=?').run(match[1],user.id); return json(res,200,{ok:true});}
      if(req.method==='PATCH') {const b=await readBody(req); const item={...old,title:b.title===undefined?old.title:clean(b.title).slice(0,200),body:b.body===undefined?old.body:old.kind==='snippet'?String(b.body??'').slice(0,100000):clean(b.body),due:b.due===undefined?old.due:clean(b.due).slice(0,40),status:['open','done'].includes(b.status)?b.status:old.status,updated:new Date().toISOString()}; if(!item.title)return json(res,400,{error:'Title required'}); db.prepare('UPDATE items SET title=@title,body=@body,due=@due,status=@status,updated=@updated WHERE id=@id').run({id:item.id,title:item.title,body:item.body,due:item.due,status:item.status,updated:item.updated}); return json(res,200,item);}
    }
    if(url.pathname==='/api/settings'){
      if(req.method==='GET') return json(res,200,Object.fromEntries(db.prepare('SELECT key,value FROM user_settings WHERE user_id=?').all(user.id).map(r=>[r.key,r.value])));
      if(req.method==='PUT'){const b=await readBody(req); for(const [key,value] of Object.entries(b)){if(['name','language','theme','city','motion','typeScale','appFavorites'].includes(key)) db.prepare('INSERT INTO user_settings(user_id,key,value) VALUES (?,?,?) ON CONFLICT(user_id,key) DO UPDATE SET value=excluded.value').run(user.id,key,clean(value).slice(0,key==='appFavorites'?2000:100));} return json(res,200,{ok:true});}
    }
    if(url.pathname==='/api/gallery'){
      if(req.method==='GET')return json(res,200,db.prepare('SELECT id,name,mime,created,source FROM gallery WHERE owner_id=? ORDER BY created DESC').all(user.id));
      if(req.method==='POST'){const b=await readBody(req),name=clean(b.name).slice(0,120),data=String(b.data||''),match=data.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);if(!match||data.length>850000)return json(res,400,{error:'Choose a PNG, JPEG, WebP, or GIF under 600 KB'});const item={id:crypto.randomUUID(),name:name||'Untitled image',mime:match[1],created:new Date().toISOString()};db.prepare('INSERT INTO gallery(id,owner_id,name,mime,data,created) VALUES (?,?,?,?,?,?)').run(item.id,user.id,item.name,item.mime,data,item.created);return json(res,201,item)}
    }
    if(url.pathname==='/api/explore'&&req.method==='GET')return json(res,200,await searchCommons(url.searchParams.get('topic'),url.searchParams.get('offset'),publicJson));
    if(url.pathname==='/api/gallery/import'&&req.method==='POST'){
      const b=await readBody(req),imageUrl=commonsImageUrl(b.image),source=commonsSourceUrl(b.source);
      if(!imageUrl||!source)return json(res,400,{error:'Choose an image from Wikimedia Commons'});
      const output=await runFile('curl',['-fsS','--max-time','15','--max-filesize','600000',imageUrl],{encoding:'buffer',maxBuffer:650000});
      const bytes=output.stdout,mime=imageMime(bytes);
      if(!mime||bytes.length>600000)return json(res,400,{error:'This image is too large to save'});
      const item={id:crypto.randomUUID(),name:clean(b.name).slice(0,120)||'Explore image',mime,created:new Date().toISOString(),source};
      db.prepare('INSERT INTO gallery(id,owner_id,name,mime,data,created,source) VALUES (?,?,?,?,?,?,?)').run(item.id,user.id,item.name,mime,`data:${mime};base64,${bytes.toString('base64')}`,item.created,source);
      return json(res,201,item);
    }
    if(url.pathname==='/api/news'&&req.method==='GET'){
      if(Date.now()-newsCache.at<3600000&&newsCache.items.length)return json(res,200,{items:newsCache.items,source:'BBC News',updatedAt:new Date(newsCache.at).toISOString()});
      const xml=(await runFile('curl',['-fsSL','--max-time','12','https://feeds.bbci.co.uk/news/world/rss.xml'],{maxBuffer:2_000_000})).stdout;
      const items=parseNews(xml);
      newsCache={at:Date.now(),items};return json(res,200,{items,source:'BBC News',updatedAt:new Date(newsCache.at).toISOString()});
    }
    const photo=url.pathname.match(/^\/api\/gallery\/([a-f0-9-]+)(\/image)?$/);
    if(photo){const row=db.prepare('SELECT * FROM gallery WHERE id=? AND owner_id=?').get(photo[1],user.id);if(!row)return json(res,404,{error:'Not found'});if(photo[2]&&req.method==='GET'){res.writeHead(200,{'content-type':row.mime,'cache-control':'private, max-age=3600'});return res.end(Buffer.from(row.data.split(',')[1],'base64'))}if(req.method==='DELETE'){db.prepare('DELETE FROM gallery WHERE id=? AND owner_id=?').run(row.id,user.id);return json(res,200,{ok:true})}}
    if(url.pathname==='/api/translate' && req.method==='POST'){
      const b=await readBody(req); const text=clean(b.text).slice(0,450); const source=clean(b.source||'en').slice(0,8); const lang=clean(b.lang).slice(0,8);
      if(!text||!languages.has(source)||!languages.has(lang))return json(res,400,{error:'Enter text and choose valid languages'});
      if(source===lang)return json(res,200,{text,notice:'Source and target are the same language.'});
      const data=await publicJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}%7C${lang}`); if(data.responseStatus!==200||!data.responseData?.translatedText)return json(res,502,{error:data.responseDetails||'Translation unavailable for this pair'}); return json(res,200,{text:data.responseData.translatedText,notice:'Public translation service; limits and accuracy vary.'});
    }
    if(url.pathname==='/api/geocode' && req.method==='GET'){
      const place=clean(url.searchParams.get('q')).slice(0,120); if(!place)return json(res,400,{error:'Enter a place'});
      const data=await publicJson('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(place));if(!data.length)return json(res,404,{error:'Place not found'});
      return json(res,200,{lat:Number(data[0].lat),lon:Number(data[0].lon),name:data[0].display_name});
    }
    if(url.pathname==='/api/search' && req.method==='GET'){
      const query=clean(url.searchParams.get('q')).slice(0,180);if(!query)return json(res,400,{error:'Enter a question'});
      const endpoint='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrlimit=3&prop=extracts%7Cpageimages&exintro=1&explaintext=1&pithumbsize=1200&format=json';
      const data=await publicJson(endpoint);
      const pages=Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index).filter(p=>p.extract);
      if(!pages.length)return json(res,200,{answer:'No reliable answer found in the encyclopedia for this search.',sources:[]});
      const top=pages[0];return json(res,200,{answer:top.extract.slice(0,1600),image:top.thumbnail?.source||null,sources:pages.map(p=>({title:p.title,url:'https://en.wikipedia.org/?curid='+p.pageid}))});
    }
    if(url.pathname==='/api/weather' && req.method==='GET'){
      const place=clean(url.searchParams.get('q')).slice(0,120),lat=Number(url.searchParams.get('lat')),lon=Number(url.searchParams.get('lon'));
      let location;if(url.searchParams.has('lat')&&url.searchParams.has('lon')&&Math.abs(lat)<=90&&Math.abs(lon)<=180)location={name:'Your location',latitude:lat,longitude:lon};
      else {if(!place)return json(res,400,{error:'Enter a city'});const geo=await publicJson('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(place));location=geo.results?.[0]}
      if(!location)return json(res,404,{error:'City not found'});
      const data=await publicJson(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=3&timezone=auto`);
      return json(res,200,{place:[location.name,location.country].filter(Boolean).join(', '),latitude:location.latitude,longitude:location.longitude,current:data.current,daily:data.daily,units:data.current_units,source:'Open-Meteo'});
    }
    if(url.pathname.startsWith('/api/'))return json(res,404,{error:'Unknown endpoint'});
    const file=path.join(root,'public',url.pathname==='/'?'index.html':url.pathname);
    if(!file.startsWith(path.join(root,'public')+path.sep))return json(res,403,{error:'Forbidden'});
    fs.readFile(file,(err,data)=>{if(err)return json(res,404,{error:'Not found'}); res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);});
  } catch(e){json(res,500,{error:e.message||'Server error'});}
});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Royal running on port '+(process.env.PORT||3000)));
