/* EDL 06 IMMO — Cloud (Worker Cloudflare : R2 pour les fichiers, D1 pour l'index)
   Principe : on travaille toujours en local (hors ligne). Le cloud sert à ranger les EDL
   (« Mes EDL » → cloud), les retrouver avec une recherche multi-critères et les réimporter
   depuis n'importe quel appareil. Dépend de js/library.js (EDL_LIB, libPhGet/Put, saveLib…)
   et de js/export.js (canonPayload, sha256Hex). */

const CLOUD_CFG_KEY='edl1cloudcfg';
const CLOUD_Q_KEY='edl1cloudq';
const CL={
  cfg:cloudLoadCfg(),
  idx:[],            // index des EDL du cloud (copie locale, utilisable hors ligne)
  idxAt:null,        // date du dernier chargement de l'index
  loaded:false,loading:false,offline:false,
  serverPurge:0,     // purge automatique côté serveur (mois, 0 = désactivée)
  f:{q:'',from:'',to:'',ville:'',sens:'',ph:''},
  busy:new Set()
};

/* ---------- configuration ---------- */
function cloudLoadCfg(){
  let c={};
  try{c=JSON.parse(localStorage.getItem(CLOUD_CFG_KEY)||'{}')||{}}catch(e){}
  return {url:c.url||'',token:c.token||'',auto:!!c.auto};
}
function cloudSaveCfg(){try{localStorage.setItem(CLOUD_CFG_KEY,JSON.stringify(CL.cfg))}catch(e){msg('Configuration cloud non enregistrée','err')}}
function cloudReady(){return !!(CL.cfg.url&&CL.cfg.token)}

/* ---------- petit stockage local de l'index (IndexedDB) ---------- */
function cloudKv(mode,fn){
  return new Promise((res,rej)=>{
    let r;try{r=indexedDB.open('edl06cloud',1)}catch(e){rej(e);return}
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};
    r.onerror=()=>rej(r.error);
    r.onsuccess=()=>{
      const db=r.result;
      try{
        const tx=db.transaction('kv',mode),st=tx.objectStore('kv');
        const q=fn(st);
        tx.oncomplete=()=>{db.close();res(q&&q.result)};
        tx.onerror=()=>{db.close();rej(tx.error)};
      }catch(e){db.close();rej(e)}
    };
  });
}
const cloudCacheGet=()=>cloudKv('readonly',st=>st.get('idx')).catch(()=>null);
const cloudCachePut=v=>cloudKv('readwrite',st=>{st.put(v,'idx')}).catch(()=>{});

/* ---------- appels réseau ---------- */
function cloudErr(message,extra){const e=new Error(message);Object.assign(e,extra||{});return e}
async function cloudFetch(path,opts){
  if(!cloudReady())throw cloudErr('Cloud non configuré');
  opts=opts||{};
  const base=CL.cfg.url.trim().replace(/\/+$/,'');
  const headers=Object.assign({Authorization:'Bearer '+CL.cfg.token.trim()},opts.headers||{});
  let r;
  try{r=await fetch(base+path,Object.assign({},opts,{headers}))}
  catch(e){throw cloudErr('Réseau indisponible',{network:true})}
  if(r.status===401)throw cloudErr('Jeton refusé : vérifie le jeton saisi',{status:401});
  return r;
}
async function cloudJson(path,opts){
  const r=await cloudFetch(path,opts);
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw cloudErr((j&&j.error)||('Erreur '+r.status),{status:r.status,body:j,conflict:r.status===409});
  return j;
}

/* ---------- index : chargement / cache ---------- */
async function cloudLoadIndex(force){
  if(CL.loading)return;
  CL.loading=true;cloudPaintStatus();
  if(!CL.loaded){
    const c=await cloudCacheGet();
    if(c&&Array.isArray(c.rows)){CL.idx=c.rows;CL.idxAt=c.at||null;CL.serverPurge=c.purge||0;cloudPaintVilles();cloudPaintResults()}
  }
  try{
    if(!cloudReady())throw cloudErr('Cloud non configuré');
    const j=await cloudJson('/api/index');
    CL.idx=j.rows||[];CL.serverPurge=j.purgeMonths||0;CL.idxAt=new Date().toISOString();CL.offline=false;
    cloudCachePut({rows:CL.idx,at:CL.idxAt,purge:CL.serverPurge});
    cloudSyncLocalFlags();
  }catch(e){
    CL.offline=!!e.network;
    if(!e.network&&force)msg(e.message,'err');
  }
  CL.loaded=true;CL.loading=false;
  cloudPaintStatus();cloudPaintVilles();cloudPaintResults();
}
/* Met à jour les repères « ☁ » des EDL locaux qui ont disparu du cloud (supprimés depuis un autre poste) */
function cloudSyncLocalFlags(){
  let ch=false;
  EDL_LIB.forEach(e=>{if(e.cloud&&!CL.idx.some(r=>r.id===e.id)){delete e.cloud;ch=true}});
  if(ch){try{saveLib()}catch(e){}}
}

/* ---------- construction des métadonnées ---------- */
function cloudMeta(entry,sha,nPh,sizePh){
  const v=(entry.data&&entry.data.v)||{};
  return {name:entry.name||'',savedAt:entry.savedAt||'',date:v.date||'',rdv:v.rdv||'',
    sens:(v.sensE?'E':'')+(v.sensS?'S':''),adr:v.adr||'',cp:v.cp||'',ville:v.ville||'',
    client:v.client||'',ent:v.ent||'',sor:v.sor||'',prop:v.prop||'',typ:v.typ||'',
    sha:sha||'',phN:nPh||0,sizePh:sizePh||0};
}

/* ---------- envoi d'un EDL de « Mes EDL » vers le cloud ---------- */
const CL_SENDING=new Map();
function cloudSendEntry(id,opts){
  const prev=CL_SENDING.get(id)||Promise.resolve();
  const p=prev.catch(()=>{}).then(()=>cloudSendEntryNow(id,opts));
  CL_SENDING.set(id,p);
  p.catch(()=>{}).then(()=>{if(CL_SENDING.get(id)===p)CL_SENDING.delete(id)});
  return p;
}
async function cloudSendEntryNow(id,opts){
  opts=opts||{};
  const e=EDL_LIB.find(x=>x.id===id);
  if(!e||!e.data)throw cloudErr('EDL introuvable dans Mes EDL',{missing:true});
  let ph={},phCap={};
  if(e.phIdb){const r=await libPhGet(id).catch(()=>null);if(r){ph=r.ph||{};phCap=r.phCap||{}}}
  else if(isObj(e.data.ph)){ph=e.data.ph;phCap=e.data.phCap||{}}
  const main=Object.assign({},e.data);delete main.ph;delete main.phCap;
  const nPh=phCount(ph),phBody=nPh?JSON.stringify({ph,phCap}):'';
  let sha='';
  try{if(window.crypto&&crypto.subtle)sha=await sha256Hex(canonPayload(Object.assign({},main,{ph,phCap})))}catch(err){}
  const row=CL.idx.find(r=>r.id===id);
  const phSig=nPh+':'+Math.round(phBytes(ph));
  const serverHasPh=row?row.photos===1:!!(e.cloud&&e.cloud.phHas);
  let phMode='keep';
  if(!nPh)phMode='none';
  else if(!(e.cloud&&e.cloud.phSig===phSig&&serverHasPh))phMode='sent';
  if(phMode==='sent'){
    const r=await cloudFetch('/api/edl/'+encodeURIComponent(id)+'/photos',{method:'PUT',headers:{'Content-Type':'application/json'},body:phBody});
    if(!r.ok)throw cloudErr('Envoi des photos refusé ('+r.status+')',{status:r.status});
  }
  const meta=cloudMeta(e,sha,nPh,phBody.length);
  const body=JSON.stringify(main);
  const headers={'Content-Type':'application/json','X-Meta':encodeURIComponent(JSON.stringify(meta)),'X-Photos':phMode,'X-Base-Rev':e.cloud&&e.cloud.rev?String(e.cloud.rev):''};
  if(opts.force)headers['X-Force']='1';
  const j=await cloudJson('/api/edl/'+encodeURIComponent(id),{method:'PUT',headers,body});
  e.cloud={rev:j.rev,at:new Date().toISOString(),phSig:phMode==='none'?'0:0':phSig,phHas:phMode==='none'?false:(phMode==='sent'||serverHasPh)};
  if(row){row.rev=j.rev;row.updatedAt=j.updatedAt||row.updatedAt;if(phMode==='sent')row.photos=1;else if(phMode==='none')row.photos=0}
  try{saveLib()}catch(err){}
  return j;
}
/* Envoi manuel avec gestion du conflit de version */
async function cloudSendInteractive(id){
  if(CL.busy.has(id))return;
  CL.busy.add(id);cloudPaintResults();
  try{
    try{await cloudSendEntry(id)}
    catch(e){
      if(e.conflict){
        const when=e.body&&e.body.updatedAt?new Date(e.body.updatedAt).toLocaleString('fr-FR'):'?';
        if(confirm('Une version plus récente de cet EDL existe déjà dans le cloud (envoyée le '+when+', peut-être depuis un autre poste).\n\nÉcraser la version du cloud par celle de cet appareil ?')){
          await cloudSendEntry(id,{force:true});
        }else{msg('Envoi annulé');return}
      }else throw e;
    }
    msg('EDL envoyé au cloud','ok');
    await cloudLoadIndex();
  }catch(e){msg(e.network?'Hors ligne : envoi impossible pour le moment':e.message,'err')}
  finally{CL.busy.delete(id);cloudPaintResults();if(S.tab==='lib')try{render()}catch(e){}}
}

/* ---------- file d'attente (envoi automatique, même sans réseau sur le moment) ---------- */
function cloudQGet(){try{const q=JSON.parse(localStorage.getItem(CLOUD_Q_KEY)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}}
function cloudQSet(q){try{localStorage.setItem(CLOUD_Q_KEY,JSON.stringify(q))}catch(e){}}
function cloudAfterSave(id){
  if(!CL.cfg.auto||!cloudReady())return;
  const q=cloudQGet();if(!q.includes(id)){q.push(id);cloudQSet(q)}
  cloudFlush();
}
let cloudFlushing=false;
async function cloudFlush(){
  if(cloudFlushing||!cloudReady()||!navigator.onLine)return;
  cloudFlushing=true;
  try{
    for(const id of cloudQGet()){
      try{
        await cloudSendEntry(id);
        cloudQSet(cloudQGet().filter(x=>x!==id));
        msg('EDL envoyé au cloud','ok');
      }catch(e){
        if(e.missing){cloudQSet(cloudQGet().filter(x=>x!==id));continue}
        if(e.conflict){cloudQSet(cloudQGet().filter(x=>x!==id));msg('Conflit cloud : ouvre l’écran Cloud pour envoyer cet EDL manuellement','warn');continue}
        break; // réseau ou erreur serveur : on réessaiera plus tard
      }
    }
  }finally{cloudFlushing=false}
  if(S.tab==='cloud'){cloudLoadIndex();cloudPaintStatus()}
}
window.addEventListener('online',()=>{cloudFlush()});
setTimeout(()=>{cloudFlush()},4000);

/* ---------- import depuis le cloud ---------- */
async function cloudImport(id){
  if(CL.busy.has(id))return;
  const row=CL.idx.find(r=>r.id===id);
  const local=EDL_LIB.find(x=>x.id===id);
  if(local){
    const dirty=local.cloud?(local.savedAt>local.cloud.at):true;
    if(dirty&&!confirm('Cet EDL existe déjà sur cet appareil avec des modifications non envoyées au cloud.\n\nLes remplacer par la version du cloud ?'))return;
  }
  CL.busy.add(id);cloudPaintResults();msg('Téléchargement…','info',60000);
  try{
    const rm=await cloudFetch('/api/edl/'+encodeURIComponent(id));
    if(!rm.ok)throw cloudErr(rm.status===404?'Fichier introuvable dans le cloud':'Erreur '+rm.status);
    const main=await rm.json();
    let ph={},phCap={},phLost=false;
    if(row&&row.photos===1){
      const rp=await cloudFetch('/api/edl/'+encodeURIComponent(id)+'/photos');
      if(rp.ok){const p=await rp.json();ph=p.ph||{};phCap=p.phCap||{}}else phLost=true;
    }
    const n=phCount(ph);
    if(n)await libPhPut(id,ph,phCap);else await libPhDel(id).catch(()=>{});
    const data=deepClone(main);delete data.ph;delete data.phCap;
    const entry={id,name:(row&&row.name)||'EDL du cloud',savedAt:(row&&row.savedAt)||new Date().toISOString(),data,phN:n,phIdb:true,
      cloud:{rev:row?row.rev:0,at:new Date().toISOString(),phSig:n+':'+Math.round(phBytes(ph)),phHas:!!(row&&row.photos===1&&n)}};
    const i=EDL_LIB.findIndex(x=>x.id===id);
    if(i>=0)EDL_LIB[i]=entry;else EDL_LIB.unshift(entry);
    saveLib();
    const openIt=()=>{
      if(!applySnapshot(Object.assign({},data,{ph,phCap}))){msg('EDL illisible','err');return}
      S.v._libName=entry.name;S.v._libId=id;
      try{localStorage.setItem('edl1libsig',edlSig())}catch(e){}
      S.tab='home';save();render();
      msg('EDL importé : '+entry.name+(row&&row.phN&&!n?' (photos purgées du cloud)':phLost?' (photos introuvables)':''),phLost?'warn':'ok',4500);
    };
    let unsaved=false;
    try{unsaved=hasUnexportedWork()&&localStorage.getItem('edl1libsig')!==edlSig()}catch(e){}
    if(unsaved&&typeof remindJson==='function'){msg('');remindJson(openIt,'Ouvrir quand même')}else openIt();
  }catch(e){msg(e.network?'Hors ligne : import impossible':e.message,'err')}
  finally{CL.busy.delete(id);cloudPaintResults()}
}

/* ---------- suppression / purge ---------- */
async function cloudDelete(id){
  CL.busy.add(id);cloudPaintResults();
  try{
    await cloudJson('/api/edl/'+encodeURIComponent(id),{method:'DELETE'});
    const l=EDL_LIB.find(x=>x.id===id);if(l){delete l.cloud;try{saveLib()}catch(e){}}
    CL.idx=CL.idx.filter(r=>r.id!==id);cloudCachePut({rows:CL.idx,at:CL.idxAt,purge:CL.serverPurge});
    msg('Supprimé du cloud','ok');
  }catch(e){msg(e.message,'err')}
  finally{CL.busy.delete(id);cloudPaintResults()}
}
async function cloudPurgeOne(id){
  CL.busy.add(id);cloudPaintResults();
  try{await cloudJson('/api/purge/'+encodeURIComponent(id),{method:'POST'});msg('Photos supprimées du cloud (l’EDL reste)','ok');await cloudLoadIndex()}
  catch(e){msg(e.message,'err')}
  finally{CL.busy.delete(id);cloudPaintResults()}
}
async function cloudPurgeNow(months){
  if(!months){msg('Choisis d’abord une durée de conservation des photos');return}
  if(!confirm('Supprimer du cloud les photos des EDL de plus de '+months+' mois ?\n\nLes EDL (texte, états, signatures) sont conservés ; seules les photos sont supprimées. Cette action est définitive.'))return;
  msg('Purge en cours…','info',60000);
  try{
    let total=0,guard=0,rem=1;
    while(rem>0&&guard++<40){
      const j=await cloudJson('/api/purge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({months})});
      total+=j.purged;rem=j.remaining;if(!j.purged)break;
    }
    msg(total?total+' EDL : photos purgées':'Rien à purger','ok');
    await cloudLoadIndex();
  }catch(e){msg(e.message,'err')}
}

/* ---------- recherche multi-critères (côté appli, instantanée, hors ligne) ---------- */
const cloudNz=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function cloudFiltered(){
  const f=CL.f,words=cloudNz(f.q).split(/\s+/).filter(Boolean),vf=cloudNz(f.ville);
  return CL.idx.filter(r=>{
    if(!r._q)r._q=cloudNz([r.name,r.rdv,r.adr,r.cp,r.ville,r.client,r.ent,r.sor,r.prop,r.typ,r.date].join(' '));
    for(const w of words)if(!r._q.includes(w))return false;
    const d=r.date||String(r.savedAt||'').slice(0,10);
    if(f.from&&d<f.from)return false;
    if(f.to&&d>f.to)return false;
    if(vf&&cloudNz(r.ville)!==vf)return false;
    if(f.sens&&!(r.sens||'').includes(f.sens))return false;
    if(f.ph==='avec'&&r.photos!==1)return false;
    if(f.ph==='sans'&&r.photos===1)return false;
    return true;
  });
}

/* ---------- affichage ---------- */
const cloudFmtDate=iso=>{if(!iso)return '';const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:iso};
const cloudFmtTs=iso=>{try{return new Date(iso).toLocaleString('fr-FR')}catch(e){return iso||''}};
function renderCloud(){
  const c=CL.cfg,f=CL.f;
  const villes=[...new Set(CL.idx.map(r=>(r.ville||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  let h='<h2>Cloud</h2>';
  h+='<p class="lg">Travaille normalement, hors ligne. Ici tu envoies tes EDL dans le cloud, tu les retrouves par recherche et tu les importes sur n’importe quel appareil.</p>';
  h+='<div id="cloudStatus"></div>';
  // Connexion
  h+='<details class="it"'+(cloudReady()?'':' open')+'><summary><b>Connexion et réglages</b></summary>';
  h+='<div class="g" style="margin-top:8px"><label class="f">Adresse du Worker<input id="cfUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://edl06-cloud.xxxx.workers.dev" value="'+esc(c.url)+'"></label>';
  h+='<label class="f">Jeton d’accès<input id="cfTok" type="password" autocomplete="off" placeholder="Jeton choisi lors de l’installation" value="'+esc(c.token)+'"></label></div>';
  h+='<label class="f" style="flex-direction:row;align-items:center;gap:8px;width:auto;margin-top:8px"><input type="checkbox" id="cfAuto" style="width:auto"'+(c.auto?' checked':'')+'> Envoyer automatiquement au cloud à chaque enregistrement dans « Mes EDL »</label>';
  h+='<div class="act"><button class="btn p sm" data-act="cloudSaveCfg">Enregistrer</button><button class="btn sm" data-act="cloudTest">Tester la connexion</button></div>';
  h+='<div class="hd" style="margin-top:6px"><b>Purge automatique des photos</b></div>';
  h+='<p class="lg">Pour rester dans l’espace gratuit, les photos des EDL anciens peuvent être supprimées du cloud (l’EDL lui-même reste, avec sa recherche). Appliquée chaque nuit par le serveur, d’après la date de l’EDL.</p>';
  h+='<div class="act"><select id="cfPurge" style="width:auto"><option value="0">Désactivée</option>'+[12,18,24,36].map(m=>'<option value="'+m+'"'+(CL.serverPurge===m?' selected':'')+'>Photos de plus de '+m+' mois</option>').join('')+'</select>';
  h+='<button class="btn sm" data-act="cloudPurgeSet">Appliquer</button><button class="btn d sm" data-act="cloudPurgeNow">Purger maintenant</button></div>';
  h+='</details>';
  // Envoi
  h+='<div class="it"><div class="hd"><b>Envoyer</b></div><p class="lg">Enregistre l’EDL en cours dans « Mes EDL » puis l’envoie au cloud.</p>';
  h+='<div class="act"><button class="btn p sm" data-act="cloudSendCurrent"'+(cloudReady()?'':' disabled')+'>☁ Envoyer l’EDL en cours</button><button class="btn sm" data-act="goTab" data-tab="lib">Mes EDL</button></div></div>';
  // Recherche
  h+='<div class="it"><div class="hd"><b>Rechercher dans le cloud</b><span class="hd-actions"><button class="btn sm" data-act="cloudRefresh">↻ Actualiser</button></span></div>';
  h+='<label class="f">Mots-clés (adresse, client, locataire, n° RDV, ville…)<input id="cfQ" type="search" autocomplete="off" placeholder="ex. éluard dupont" value="'+esc(f.q)+'"></label>';
  h+='<div class="g" style="margin-top:8px"><label class="f">Du<input id="cfFrom" type="date" value="'+esc(f.from)+'"></label><label class="f">Au<input id="cfTo" type="date" value="'+esc(f.to)+'"></label></div>';
  h+='<div class="g" style="margin-top:8px"><label class="f">Ville<select id="cfVille"><option value="">Toutes</option>'+villes.map(v=>'<option'+(cloudNz(v)===cloudNz(f.ville)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
  h+='<label class="f">Type<select id="cfSens"><option value="">Tous</option><option value="E"'+(f.sens==='E'?' selected':'')+'>Entrée</option><option value="S"'+(f.sens==='S'?' selected':'')+'>Sortie</option></select></label>';
  h+='<label class="f">Photos<select id="cfPh"><option value="">Peu importe</option><option value="avec"'+(f.ph==='avec'?' selected':'')+'>Avec photos</option><option value="sans"'+(f.ph==='sans'?' selected':'')+'>Sans photos (purgées)</option></select></label></div>';
  h+='<div class="act" style="margin-bottom:0"><button class="btn sm" data-act="cloudReset">Effacer les critères</button></div>';
  h+='<div id="cloudRes"></div></div>';
  return h;
}
function cloudOnShow(){
  cloudPaintStatus();cloudPaintResults();
  if(!CL.loaded)cloudLoadIndex();
  else if(cloudReady()&&navigator.onLine&&(!CL.idxAt||Date.now()-new Date(CL.idxAt).getTime()>60000))cloudLoadIndex();
}
function cloudPaintStatus(){
  const el=$('#cloudStatus');if(!el)return;
  const q=cloudQGet().length;
  let t='';
  if(!cloudReady())t='<p class="lg"><b>Non configuré</b> — renseigne l’adresse du Worker et le jeton ci-dessous.</p>';
  else if(CL.loading)t='<p class="lg">Chargement de la liste…</p>';
  else if(CL.offline)t='<p class="lg"><b>Hors ligne</b> — liste du '+esc(cloudFmtTs(CL.idxAt))+'. L’envoi et l’import reprendront avec le réseau.</p>';
  else if(CL.idxAt)t='<p class="lg">Connecté · '+CL.idx.length+' EDL dans le cloud · actualisé à '+esc(new Date(CL.idxAt).toLocaleTimeString('fr-FR'))+(CL.serverPurge?' · purge photos : '+CL.serverPurge+' mois':'')+'</p>';
  if(q)t+='<p class="lg">⏳ '+q+' EDL en attente d’envoi (partiront dès que le réseau revient).</p>';
  el.innerHTML=t;
}
function cloudPaintVilles(){
  const sel=$('#cfVille');if(!sel)return;
  const villes=[...new Set(CL.idx.map(r=>(r.ville||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  sel.innerHTML='<option value="">Toutes</option>'+villes.map(v=>'<option'+(cloudNz(v)===cloudNz(CL.f.ville)?' selected':'')+'>'+esc(v)+'</option>').join('');
}
function cloudPaintResults(){
  const el=$('#cloudRes');if(!el)return;
  if(!cloudReady()){el.innerHTML='';return}
  const rows=cloudFiltered();
  const sz=n=>typeof fmtBytes==='function'?fmtBytes(n):n+' o';
  let h='<p class="lg" style="margin-top:10px"><b>'+rows.length+'</b> résultat'+(rows.length>1?'s':'')+(rows.length<CL.idx.length?' sur '+CL.idx.length:'')+'</p>';
  rows.slice(0,60).forEach(r=>{
    const busy=CL.busy.has(r.id),local=EDL_LIB.find(x=>x.id===r.id);
    const sens=r.sens==='E'?'Entrée':r.sens==='S'?'Sortie':r.sens==='ES'?'Entrée + sortie':'';
    const line1=[cloudFmtDate(r.date),sens,r.typ].filter(Boolean).join(' · ');
    const line2=[r.client,[r.adr,[r.cp,r.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean).join(' — ');
    const line3=[r.ent&&'Entrant : '+r.ent,r.sor&&'Sortant : '+r.sor].filter(Boolean).join(' · ');
    const phTxt=r.photos===1?(r.phN+' photo'+(r.phN>1?'s':'')+' ('+sz(r.sizePh)+')'):(r.phN?r.phN+' photo'+(r.phN>1?'s':'')+' purgée'+(r.phN>1?'s':''):'sans photo');
    const tag=local?(local.cloud&&local.cloud.rev===r.rev&&local.savedAt<=local.cloud.at?'sur cet appareil · à jour':'sur cet appareil'):'';
    h+='<div class="it" style="margin:8px 0"><div class="hd"><b>'+esc(r.name||'EDL sans nom')+'</b><span class="hd-actions">';
    h+='<button class="btn p sm" data-act="cloudImport" data-id="'+esc(r.id)+'"'+(busy?' disabled':'')+'>'+(busy?'…':'Importer')+'</button>';
    h+='<button class="mini d" data-act="cloudDel" data-id="'+esc(r.id)+'" title="Supprimer du cloud"'+(busy?' disabled':'')+'>×</button></span></div>';
    if(line1)h+='<div class="lg">'+esc(line1)+'</div>';
    if(line2)h+='<div class="lg">'+esc(line2)+'</div>';
    if(line3)h+='<div class="lg">'+esc(line3)+'</div>';
    h+='<div class="lg">'+esc(phTxt)+' · v'+r.rev+' · envoyé le '+esc(cloudFmtTs(r.updatedAt))+(tag?' · '+esc(tag):'')+'</div>';
    if(r.photos===1)h+='<div class="act" style="margin:4px 0 0"><button class="btn sm" data-act="cloudPurgeOne" data-id="'+esc(r.id)+'"'+(busy?' disabled':'')+'>Supprimer les photos du cloud</button></div>';
    h+='</div>';
  });
  if(rows.length>60)h+='<p class="lg">60 premiers résultats affichés — affine la recherche pour voir les autres.</p>';
  if(!rows.length&&CL.loaded)h+='<p class="lg">'+(CL.idx.length?'Aucun EDL ne correspond à ces critères.':'Aucun EDL dans le cloud pour le moment.')+'</p>';
  el.innerHTML=h;
}

/* ---------- événements ---------- */
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act;if(!act||act.indexOf('cloud')!==0)return;
  const id=a.dataset.id;
  if(act==='cloudSaveCfg'){
    CL.cfg.url=($('#cfUrl').value||'').trim().replace(/\/+$/,'');
    CL.cfg.token=($('#cfTok').value||'').trim();
    CL.cfg.auto=!!$('#cfAuto').checked;
    if(CL.cfg.url&&!/^https:\/\//i.test(CL.cfg.url)){msg('L’adresse doit commencer par https://','err');return}
    cloudSaveCfg();msg('Réglages enregistrés','ok');
    CL.loaded=false;render();return;
  }
  if(act==='cloudTest'){
    CL.cfg.url=($('#cfUrl').value||'').trim().replace(/\/+$/,'');CL.cfg.token=($('#cfTok').value||'').trim();
    msg('Test en cours…','info',15000);
    try{const j=await cloudJson('/api/ping');msg('Connexion OK'+(j.purgeMonths?' · purge '+j.purgeMonths+' mois':''),'ok')}
    catch(err){msg(err.network?'Worker injoignable : vérifie l’adresse et le réseau':err.message,'err')}
    return;
  }
  if(act==='cloudRefresh'){cloudLoadIndex(true);return}
  if(act==='cloudReset'){CL.f={q:'',from:'',to:'',ville:'',sens:'',ph:''};render();return}
  if(act==='cloudPurgeSet'){
    const m=parseInt($('#cfPurge').value,10)||0;
    try{await cloudJson('/api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({purgeMonths:m})});CL.serverPurge=m;msg(m?'Purge automatique : photos de plus de '+m+' mois':'Purge automatique désactivée','ok');cloudPaintStatus()}
    catch(err){msg(err.message,'err')}
    return;
  }
  if(act==='cloudPurgeNow'){cloudPurgeNow(parseInt($('#cfPurge').value,10)||CL.serverPurge);return}
  if(act==='cloudSendCurrent'){
    if(!cloudReady()){msg('Configure d’abord le cloud');return}
    const name=(S.v._libName||(typeof defaultLibName==='function'?defaultLibName():'')||'').trim();
    let lid=S.v._libId&&EDL_LIB.some(x=>x.id===S.v._libId)?S.v._libId:null;
    msg('Enregistrement…','info',30000);
    if(lid){if(name)S.v._libName=name;const ok=await updateLibEntry(lid);if(!ok)return}
    else{const ent=await saveToLib(name);if(!ent)return;lid=ent.id;S.v._libId=lid;S.v._libName=ent.name;save()}
    await cloudSendInteractive(lid);return;
  }
  if(act==='cloudSendLib'){cloudSendInteractive(id);return}
  if(act==='cloudImport'){cloudImport(id);return}
  if(act==='cloudPurgeOne'){
    if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer la suppression des photos ?';setTimeout(()=>{if(a.isConnected){a.dataset.ok='';a.textContent='Supprimer les photos du cloud'}},4000);return}
    cloudPurgeOne(id);return;
  }
  if(act==='cloudDel'){
    if(a.dataset.ok!=='1'){
      a.dataset.ok='1';a.textContent='Supprimer ?';a.style.width='auto';a.style.padding='0 10px';
      setTimeout(()=>{if(a.isConnected){a.dataset.ok='';a.textContent='×';a.style.width='';a.style.padding=''}},4000);
      return;
    }
    cloudDelete(id);return;
  }
});
document.addEventListener('input',e=>{
  const t=e.target,m={cfQ:'q',cfFrom:'from',cfTo:'to',cfVille:'ville',cfSens:'sens',cfPh:'ph'}[t&&t.id];
  if(!m)return;
  CL.f[m]=t.value;cloudPaintResults();
});
