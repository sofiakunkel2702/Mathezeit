/* Mathezeit – privater Planungs- und Tafelspeicher. Nur der angemeldete Eigentümer hat DB-Zugriff. */
(function(){
'use strict';
const BASE="https://lamsoacsdaxpmysfkdhd.supabase.co", KEY="sb_publishable_PNvh2XglkClO_573gkDogw_Jow9drkQ";
const AUTH='mathezeitOwnerSessionV1', PREFIX='mathezeitPrivatePlanningV1:', K={lessons:['mathezeitLessonPlansV1'],board:['mathezeitWidgetBoardV1','mathezeitWidgetTemplatesV1']};
const states=new Map(), listeners=new Set();
let authPromise=null, owner=null;
const clone=x=>JSON.parse(JSON.stringify(x));
function session(){try{return JSON.parse(sessionStorage.getItem(AUTH)||'null')}catch{return null}}
function cached(kind){try{return JSON.parse(sessionStorage.getItem(PREFIX+kind)||'null')}catch{return null}}
function cleanPayload(kind,p){const result={};for(const key of K[kind]||[]){if(typeof p?.[key]==='string'){try{JSON.parse(p[key]);result[key]=p[key]}catch{}}}return result}
function notify(s){for(const fn of listeners)try{fn(s.kind,s)}catch{}}
function saveCache(s){if(!owner||!session()?.access_token)return false;try{sessionStorage.setItem(PREFIX+s.kind,JSON.stringify({user:owner?.id,data:s.data,rev:s.rev,dirty:s.dirty,stamp:s.stamp}));return true}catch{return false}}
function localPayload(kind){const data={};for(const key of K[kind])try{const v=localStorage.getItem(key);if(v!==null)data[key]=v}catch{}return cleanPayload(kind,data)}
async function request(path,{method='GET',body,token,prefer}={}){
 const headers={apikey:KEY};if(token)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';if(prefer)headers.Prefer=prefer;
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
 try{const response=await fetch(BASE+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:c.signal});let data;try{data=await response.json()}catch{data=null}if(!response.ok){const e=new Error('Serverfehler ('+response.status+')');e.status=response.status;throw e}return data}finally{clearTimeout(timer)}
}
async function verify(token){const rows=await request('/rest/v1/mathezeit_owner?select=user_id&singleton=eq.true',{token});return Array.isArray(rows)&&rows.length===1&&typeof rows[0].user_id==='string'?rows[0].user_id:null}
async function refresh(){const old=session();if(!old?.refresh_token)throw Error('Bitte neu anmelden.');const next=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:old.refresh_token}});if(!next?.access_token)throw Error('Bitte neu anmelden.');sessionStorage.setItem(AUTH,JSON.stringify(next));return next.access_token}
async function auth(){if(authPromise)return authPromise;authPromise=(async()=>{const s=session();if(!s?.access_token)return null;try{let token=s.access_token,id;try{id=await verify(token)}catch(e){if(![401,403].includes(e.status))throw e;}if(!id){token=await refresh();id=await verify(token)}if(!id)return null;owner={id};return owner}catch{return null}})();return authPromise}
async function api(path,opts={}){if(!owner)throw Error('Nicht angemeldet.');let token=session()?.access_token;if(!token)throw Error('Bitte erneut anmelden.');try{return await request(path,{...opts,token})}catch(e){if(e.status!==401&&e.status!==403)throw e;token=await refresh();if(await verify(token)!==owner.id)throw Error('Keine Bearbeitungsberechtigung.');return request(path,{...opts,token})}}
const addr=kind=>'/rest/v1/mathezeit_private_planning?kind=eq.'+kind;
async function remote(kind){const rows=await api(addr(kind)+'&select=payload,revision,updated_at');if(!Array.isArray(rows))throw Error('Ungültige Cloud-Antwort.');return rows[0]||null}
function setStatus(s,v){s.status=v;notify(s)}
function fmt(stamp){try{return new Date(stamp).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})}catch{return ''}}
async function prepare(kind){
 if(!K[kind])throw Error('Unbekannter Planungsbereich.');
 if(states.has(kind))return states.get(kind).ready;
 const s={kind,private:false,data:{},rev:null,stamp:null,dirty:false,status:'Nur in diesem Browser · Anmeldung für die private Cloud',conflict:false,busy:false,timer:null,inflight:null};
 states.set(kind,s);
 s.ready=(async()=>{
  if(!await auth())return s;
  s.private=true;
  const draft=cached(kind),valid=draft?.user===owner.id;
  if(valid){s.data=cleanPayload(kind,draft.data);s.rev=draft.rev||null;s.stamp=draft.stamp||null;s.dirty=!!draft.dirty}
  else{s.data=localPayload(kind)}
  try{
   const row=await remote(kind);
   if(s.dirty){
    if((row?.revision||null)!==s.rev){s.conflict=true;setStatus(s,'Cloud wurde auf einem anderen Gerät geändert. Entwurf exportieren oder Cloud laden.')}
    else{setStatus(s,'Lokaler privater Entwurf · wird synchronisiert');queue(s)}
   }else if(row){s.data=cleanPayload(kind,row.payload);s.rev=row.revision;s.stamp=row.updated_at;setStatus(s,'Private Cloud · Stand '+fmt(s.stamp))}
   else{s.rev=null;s.stamp=null;setStatus(s,'Noch kein Cloud-Stand · zuerst speichern')}
  }catch{setStatus(s,'Cloud nicht erreichbar · Entwurf bleibt in dieser Sitzung')}
  saveCache(s);return s;
 })();return s.ready;
}
function read(kind,key){const s=states.get(kind);if(s?.private)return s.data[key]??null;try{return localStorage.getItem(key)}catch{return null}}
function write(kind,key,value){
 const s=states.get(kind);if(!K[kind]?.includes(key))return false;
 if(!s?.private){try{localStorage.setItem(key,value);return true}catch{return false}}
 if(s.data[key]===value)return true;
 s.data[key]=value;s.dirty=true;const ok=saveCache(s);
 if(!s.conflict){setStatus(s,ok?'Privater Entwurf · Cloud speichert …':'Cloud speichert · Sitzungsspeicher voll');queue(s)}else notify(s);
 return ok;
}
function queue(s){clearTimeout(s.timer);if(!s.conflict)s.timer=setTimeout(()=>{flush(s.kind).catch(()=>{})},1200)}
async function flush(kind,{force=false}={}){
 const s=await prepare(kind);if(!s.private)return false;
 clearTimeout(s.timer);
 if(s.inflight){await s.inflight;if(!s.dirty&&!force)return true}
 if(s.conflict){setStatus(s,'Speicherkonflikt · erst Entwurf exportieren und Cloud laden.');return false}
 if(!s.dirty&&!force)return true;
 s.inflight=(async()=>{
  s.busy=true;setStatus(s,'Private Cloud speichert …');
  const data=clone(s.data),serialized=JSON.stringify(data),rev=crypto.randomUUID(),stamp=new Date().toISOString();
  try{
   if(new TextEncoder().encode(serialized).length>11000000)throw Error('Tafelbilder sind zu groß. Bitte exportieren und große Bilder verkleinern.');
   const payload={payload:data,revision:rev,updated_at:stamp};
   let rows;
   if(s.rev)rows=await api(addr(kind)+'&revision=eq.'+encodeURIComponent(s.rev),{method:'PATCH',body:payload,prefer:'return=representation'});
   else rows=await api('/rest/v1/mathezeit_private_planning',{method:'POST',body:{...payload,kind,user_id:owner.id},prefer:'return=representation'});
   if(!Array.isArray(rows)||rows.length!==1){const err=Error('Speicherkonflikt');err.status=409;throw err}
   s.rev=rows[0].revision;s.stamp=rows[0].updated_at;s.dirty=JSON.stringify(s.data)!==serialized;s.conflict=false;saveCache(s);
   setStatus(s,s.dirty?'Weitere Änderungen werden gespeichert …':'✓ Privat in der Cloud gespeichert · '+fmt(s.stamp));
   if(s.dirty)queue(s);return true;
  }catch(e){s.dirty=true;if(e.status===409){s.conflict=true;setStatus(s,'Cloud wurde auf einem anderen Gerät geändert. Entwurf exportieren oder Cloud laden.')}
   else setStatus(s,e.message?.includes('zu groß')?e.message:'Cloud-Speicherung fehlgeschlagen · Entwurf exportieren oder erneut speichern.');
   saveCache(s);return false;
  }finally{s.busy=false;notify(s)}
 })();try{return await s.inflight}finally{s.inflight=null}
}
async function loadCloud(kind){
 const s=await prepare(kind);if(!s.private)return false;
 if(s.inflight)await s.inflight;
 if(s.dirty&&!confirm('Der private Entwurf enthält noch nicht synchronisierte Änderungen. Vor dem Laden kannst du ihn exportieren. Cloud-Stand trotzdem laden?'))return false;
 clearTimeout(s.timer);s.busy=true;setStatus(s,'Privater Cloud-Stand wird geladen …');
 try{const row=await remote(kind);if(!row){setStatus(s,'Es gibt noch keinen gespeicherten Cloud-Stand.');return false}
  const prev={data:s.data,rev:s.rev,stamp:s.stamp,dirty:s.dirty,conflict:s.conflict};s.data=cleanPayload(kind,row.payload);s.rev=row.revision;s.stamp=row.updated_at;s.dirty=false;s.conflict=false;
  if(!saveCache(s)){Object.assign(s,prev);setStatus(s,'Sitzungsspeicher voll. Bitte vorher einen Export erstellen.');return false}
  setStatus(s,'✓ Cloud-Stand geladen · '+fmt(s.stamp));return true
 }catch{setStatus(s,'Cloud konnte nicht geladen werden. Dein Entwurf bleibt erhalten.');return false}finally{s.busy=false;notify(s)}
}
function hasDirty(){return Object.keys(K).some(k=>states.get(k)?.dirty||cached(k)?.dirty)}
function clearPrivate(){for(const s of states.values())clearTimeout(s.timer);for(const k of Object.keys(K))try{sessionStorage.removeItem(PREFIX+k)}catch{}states.clear();owner=null;authPromise=null}
function mount(kind,parent,options={}){
 const D=document,box=D.createElement('div');box.className='mz-private-cloud';box.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 0;font:inherit;';
 const status=D.createElement('span');status.setAttribute('role','status');status.style.cssText='color:#426746;flex:1;min-width:170px;font-size:14px;';box.append(status);
 const button=(label,action)=>{const b=D.createElement('button');b.type='button';b.textContent=label;b.onclick=action;box.append(b);return b};
 const sign=button('🔒 Anmelden',()=>location.assign('./index.html?mzPlanReturn='+kind));
 const save=button('☁ Privat speichern',async()=>{options.beforeSave?.();await flush(kind,{force:true})});
 const load=button('↓ Cloud öffnen',async()=>{options.beforeSave?.();if(await loadCloud(kind)){if(options.onLoad)options.onLoad();else location.reload()}});
 function draw(s){status.textContent=s.status;sign.hidden=s.private;save.hidden=load.hidden=!s.private;save.disabled=load.disabled=s.busy}
 listeners.add((k,s)=>{if(k===kind)draw(s)});parent.append(box);status.textContent='Cloud wird geprüft …';prepare(kind).then(draw);return box;
}
function getData(kind){const s=states.get(kind);return s?.private?clone(s.data):localPayload(kind)}
if(typeof window.addEventListener==='function'){
 window.addEventListener('pageshow',()=>{if(owner&&!session()?.access_token){clearPrivate();location.reload()}});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')for(const s of states.values())if(s.private&&s.dirty&&!s.conflict&&!s.busy)flush(s.kind).catch(()=>{})});
}
window.mzPlanCloud={prepare,read,write,flush,loadCloud,mount,getData,hasDirty,clearPrivate,isPrivate:kind=>!!states.get(kind)?.private};
})();
