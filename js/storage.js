/* EDL 06 IMMO — persistance (localStorage + IndexedDB) */
const PH_MAX_EDGE=1600;
const PH_JPEG_Q=0.72;
const PH_LS_SOFT_LIMIT=3.5e6;
const PH_WARN_BYTES=12e6;
const PH_HARD_BYTES=22e6;

function phCount(ph){return Object.values(ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0)}
function phBytes(ph){
  let n=0;
  Object.values(ph||{}).forEach(arr=>{
    if(!Array.isArray(arr))return;
    arr.forEach(d=>{if(typeof d==='string')n+=d.length*0.75});
  });
  return n;
}
function fmtBytes(n){
  if(n<1024)return Math.round(n)+' o';
  if(n<1048576)return (n/1024).toFixed(n<10240?1:0)+' Ko';
  return (n/1048576).toFixed(n<10485760?1:0)+' Mo';
}
function phStats(){
  const n=phCount(S.ph),b=phBytes(S.ph);
  return {n,b,label:n?(n+' photo'+(n>1?'s':'')+' · ~'+fmtBytes(b)):'Aucune photo'};
}
function storageHealth(){
  const b=phBytes(S.ph);
  if(b>=PH_HARD_BYTES)return {level:'hard',msg:'Stockage photos très chargé (~'+fmtBytes(b)+'). Exportez le JSON maintenant pour ne rien perdre.'};
  if(b>=PH_WARN_BYTES)return {level:'warn',msg:'Photos : ~'+fmtBytes(b)+'. Pensez à exporter le JSON régulièrement.'};
  return {level:'ok',msg:''};
}
function openIdb(){
  return new Promise((resolve,reject)=>{
    try{
      const req=indexedDB.open('edl06',2);
      req.onupgradeneeded=()=>{
        const db=req.result;
        if(!db.objectStoreNames.contains('ph'))db.createObjectStore('ph');
        if(!db.objectStoreNames.contains('pb'))db.createObjectStore('pb'); // 1 Blob JPEG par photo, clé = empreinte du contenu
      };
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error('IDB open'));
    }catch(e){reject(e)}
  });
}
/* Clé d'une photo = SHA-256 de son contenu (repli : identifiant aléatoire) ; mise en cache pour ne pas recalculer */
const PH_KEYS=new Map();
async function phKeyOf(d){
  let k=PH_KEYS.get(d);if(k)return k;
  try{
    if(window.crypto&&crypto.subtle){
      const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(d));
      k='h'+[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
    }
  }catch(e){}
  if(!k)k='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  PH_KEYS.set(d,k);return k;
}
const phDataUrlToBlob=async d=>(await fetch(d)).blob();
const phBlobToDataUrl=b=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(fr.error);fr.readAsDataURL(b)});

/* Lecture : format v3 (index + Blobs) ou ancien format v2 ({ph,phCap}) — renvoie toujours {ph:{pièce:[dataURL]},phCap} */
async function idbGetPh(){
  try{
    const db=await openIdb();
    try{
      const rec=await new Promise((resolve,reject)=>{
        const tx=db.transaction(['ph','pb'],'readonly');
        const st=tx.objectStore('ph');
        const g3=st.get('current3');
        g3.onerror=()=>reject(g3.error);
        g3.onsuccess=()=>{
          const r3=g3.result;
          if(r3&&r3._v===3&&isObj(r3.idx)){
            const keys=new Set();Object.values(r3.idx).forEach(a=>(a||[]).forEach(k=>keys.add(k)));
            const blobs={};let pending=keys.size;
            if(!pending){resolve({v3:r3,blobs});return}
            const pb=tx.objectStore('pb');
            keys.forEach(k=>{const q=pb.get(k);q.onerror=()=>reject(q.error);q.onsuccess=()=>{blobs[k]=q.result;if(--pending===0)resolve({v3:r3,blobs})}});
          }else{
            const g=st.get('current');g.onerror=()=>reject(g.error);g.onsuccess=()=>resolve({v2:g.result});
          }
        };
      });
      if(rec.v3){
        const urls={};let missing=0;
        await Promise.all(Object.keys(rec.blobs).map(async k=>{
          const b=rec.blobs[k];if(!b){missing++;return}
          const d=await phBlobToDataUrl(b);urls[k]=d;PH_KEYS.set(d,k);
        }));
        const ph={};
        Object.keys(rec.v3.idx).forEach(rid=>{ph[rid]=(rec.v3.idx[rid]||[]).map(k=>urls[k]).filter(Boolean)});
        if(missing)console.warn('IDB : '+missing+' photo(s) introuvable(s)');
        return {ph,phCap:rec.v3.phCap||{},_v:2,_src:'v3'};
      }
      const r=rec.v2;
      if(r&&r.ph&&typeof r.ph==='object')return Object.assign({},r,{_src:'v2'});
      return r?{ph:r,phCap:{},_v:2,_src:'v2'}:r; // tout premier format : simple carte de photos
    }finally{db.close()}
  }catch(e){console.warn('IDB get',e);return null}
}
/* Écriture incrémentale : seules les photos nouvelles sont écrites, les photos supprimées sont purgées.
   Les écritures sont mises en file : une écriture en attente prend toujours l'état le plus récent. */
let _phChain=Promise.resolve(),_phQueued=false;
function idbPutPh(){
  if(_phQueued)return _phChain;
  _phQueued=true;
  _phChain=_phChain.catch(()=>{}).then(()=>{_phQueued=false;return idbPutPhNow()}).catch(e=>{console.warn('IDB put',e);return false});
  return _phChain;
}
async function idbPutPhNow(){
  const ph=S.ph||{},caps=S.phCap||{};
  const idx={},need=new Map();
  for(const rid of Object.keys(ph)){
    const arr=ph[rid];if(!Array.isArray(arr))continue;
    idx[rid]=[];
    for(const d of arr){if(typeof d!=='string')continue;const k=await phKeyOf(d);idx[rid].push(k);need.set(k,d)}
  }
  const db=await openIdb();
  try{
    const have=await new Promise((resolve,reject)=>{
      const tx=db.transaction('pb','readonly');const r=tx.objectStore('pb').getAllKeys();
      r.onsuccess=()=>resolve(new Set(r.result));r.onerror=()=>reject(r.error);
    });
    const blobs=[];
    for(const [k,d] of need)if(!have.has(k))blobs.push([k,await phDataUrlToBlob(d)]);
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(['ph','pb'],'readwrite');
      const pb=tx.objectStore('pb');
      blobs.forEach(([k,b])=>pb.put(b,k));
      have.forEach(k=>{if(!need.has(k))pb.delete(k)});
      tx.objectStore('ph').put({idx,phCap:caps,_v:3,t:Date.now()},'current3');
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error||new Error('IDB abort'));
    });
    return true;
  }finally{db.close()}
}

function loadLS(){
  try{
    const a=localStorage.getItem('edl1');
    if(a){const j=JSON.parse(a);if(isObj(j))Object.assign(S,j);}
    const p=localStorage.getItem('edl1p');
    if(p){
      try{
        const ph=JSON.parse(p);
        if(isObj(ph))S.ph=ph;
      }catch(e){console.warn('edl1p illisible',e)}
    }
  }catch(e){}
  if(!Array.isArray(S.rooms)||!S.rooms.length)S.rooms=fresh().rooms;
  if(!Array.isArray(S.cp)||!S.cp.length)S.cp=fresh().cp;
  if(!Array.isArray(S.an)||!S.an.length)S.an=fresh().an;
  if(!Array.isArray(S.kl)||!S.kl.length)S.kl=fresh().kl;
  if(!Array.isArray(S.iv))S.iv=[];
  if(!Array.isArray(S.locE))S.locE=[];
  if(!Array.isArray(S.locS))S.locS=[];
  if(!isObj(S.v))S.v={};
  if(!isObj(S.x))S.x={};
  if(!isObj(S.san))S.san={};
  if(!isObj(S.ph))S.ph={};
  if(!isObj(S.phCap))S.phCap={};
  // Photos depuis IndexedDB (prioritaire si plus complètes)
  idbGetPh().then(val=>{
    if(!isObj(val)||!Object.keys(val).length)return;
    // Compat : ancien format = map photos ; nouveau = {ph, phCap}
    let ph=val, caps=null;
    if(val.ph&&typeof val.ph==='object'&&!Array.isArray(val.ph)&&val._v===2){
      ph=val.ph;caps=val.phCap;
    }else if(val.ph&&val.phCap&&typeof val.ph==='object'){
      ph=val.ph;caps=val.phCap;
    }
    const nNew=phCount(ph),nOld=phCount(S.ph);
    if(nNew>=nOld){
      S.ph=ph;
      if(val._src==='v2'&&nNew>0)setTimeout(()=>idbPutPh(),1500); // migration vers le format 1 Blob / photo
      if(isObj(caps)&&Object.keys(caps).length){
        // Fusionne légendes IDB (ne pas effacer celles déjà en localStorage)
        S.phCap=S.phCap||{};
        Object.keys(caps).forEach(id=>{
          S.phCap[id]=Object.assign({},caps[id],S.phCap[id]||{});
        });
      }
      try{render()}catch(e){}
      const h=storageHealth();
      if(h.level!=='ok')setTimeout(()=>msg(h.msg),800);
    }else if(isObj(caps)&&Object.keys(caps).length){
      S.phCap=S.phCap||{};
      Object.keys(caps).forEach(id=>{
        if(!S.phCap[id])S.phCap[id]=caps[id];
      });
    }
  });
}
/* loadLS() appelé depuis app.js après init S */
let tm;
/** Messages utilisateur : type = info | ok | warn | err */
function msg(text,type,ms){
  const el=$('#st');
  if(!el)return;
  type=type||'info';
  if(type==='error')type='err';
  el.textContent=text||'';
  el.hidden=!text;
  el.className='toast toast-'+type+(text?' show':'');
  el.setAttribute('role',type==='err'?'alert':'status');
  clearTimeout(tm);
  if(!text)return;
  const dur=ms!=null?ms:(type==='err'?5200:type==='warn'?4200:3200);
  tm=setTimeout(()=>{el.classList.remove('show');el.hidden=true;el.textContent='';},dur);
}
function save(){try{localStorage.setItem('edl1',JSON.stringify({v:S.v,rooms:S.rooms,tab:S.tab,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif,phCap:S.phCap||{}}))}catch(e){msg('Sauvegarde impossible — exportez le JSON tout de suite','err')}}
function savePh(){
  // 1) IndexedDB (prioritaire, grande capacité)
  idbPutPh().then(ok=>{
    if(!ok)msg('Attention : enregistrement photos fragile — exportez le JSON');
  });
  // 2) localStorage uniquement si volume raisonnable
  const bytes=phBytes(S.ph);
  if(bytes<=PH_LS_SOFT_LIMIT){
    try{localStorage.setItem('edl1p',JSON.stringify(S.ph))}
    catch(e){
      try{localStorage.removeItem('edl1p')}catch(e2){}
      console.warn('localStorage photos plein',e);
    }
  }else{
    try{localStorage.removeItem('edl1p')}catch(e){}
  }
  // 3) Méta légère toujours en LS
  try{
    localStorage.setItem('edl1pmeta',JSON.stringify({n:phCount(S.ph),b:Math.round(bytes),t:Date.now()}));
  }catch(e){}
}
/* ===== Répertoire clients (persistant) ===== */
let CLIENTS=[];
function loadClients(){
  try{const raw=localStorage.getItem('edl1clients');if(raw){const j=JSON.parse(raw);if(Array.isArray(j))CLIENTS=j;}}catch(e){}
  if(!Array.isArray(CLIENTS))CLIENTS=[];
}
function saveClients(){try{localStorage.setItem('edl1clients',JSON.stringify(CLIENTS));}catch(e){msg('Répertoire clients : sauvegarde impossible')}}
/* loadClients() appelé depuis app.js */

