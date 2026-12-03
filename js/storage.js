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
      const req=indexedDB.open('edl06',1);
      req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('ph'))db.createObjectStore('ph')};
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error('IDB open'));
    }catch(e){reject(e)}
  });
}
async function idbGetPh(){
  try{
    const db=await openIdb();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('ph','readonly');
      const g=tx.objectStore('ph').get('current');
      g.onsuccess=()=>{
        const r=g.result;
        // v1: photos object ; v2: {ph, phCap}
        if(r&&r.ph&&typeof r.ph==='object')resolve(r);
        else resolve(r); // plain photo map
      };
      g.onerror=()=>reject(g.error);
    });
  }catch(e){console.warn('IDB get',e);return null}
}
async function idbPutPh(ph){
  try{
    const db=await openIdb();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('ph','readwrite');
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
      // Stocke photos + légendes ensemble
      tx.objectStore('ph').put({ph:ph||{},phCap:S.phCap||{},_v:2},'current');
    });
    return true;
  }catch(e){console.warn('IDB put',e);return false}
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
  idbPutPh(S.ph||{}).then(ok=>{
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

