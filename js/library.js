/* EDL 06 IMMO — bibliothèque « Mes EDL » (IndexedDB), écran Mes EDL (le Cloud est dans js/cloud.js) */
/* ===== Bibliothèque EDL ===== */
let EDL_LIB=[];
function loadLib(){
  try{const raw=localStorage.getItem('edl1lib');if(raw){const j=JSON.parse(raw);if(Array.isArray(j))EDL_LIB=j;}}catch(e){}
  if(!Array.isArray(EDL_LIB))EDL_LIB=[];
}
/* La bibliothèque garde les métadonnées dans le localStorage (léger) et les photos dans IndexedDB
   (le localStorage plafonne vers 5 Mo : ~15 photos). */
function saveLib(){
  try{localStorage.setItem('edl1lib',JSON.stringify(EDL_LIB))}
  catch(e){msg('Bibliothèque pleine — supprime d’anciens EDL ou exporte-les','err');throw e}
}
const deepClone=x=>{try{return structuredClone(x)}catch(e){return JSON.parse(JSON.stringify(x))}};
function libIdb(){
  return new Promise((resolve,reject)=>{
    try{
      const r=indexedDB.open('edl06lib',1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('ph'))r.result.createObjectStore('ph')};
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>reject(r.error||new Error('IDB lib'));
    }catch(e){reject(e)}
  });
}
async function libPhOp(mode,fn){
  const db=await libIdb();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('ph',mode);
      const st=tx.objectStore('ph');
      let out;
      try{out=fn(st)}catch(e){reject(e);return}
      tx.oncomplete=()=>resolve(out&&'result' in out?out.result:true);
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error||new Error('IDB abort'));
    });
  }finally{db.close()}
}
const libPhPut=(id,ph,phCap)=>libPhOp('readwrite',st=>{st.put({ph:ph||{},phCap:phCap||{}},id)});
const libPhGet=id=>libPhOp('readonly',st=>st.get(id));
const libPhDel=id=>libPhOp('readwrite',st=>{st.delete(id)});
/* Anciennes entrées (photos dans le localStorage) → IndexedDB, une seule fois */
async function libMigrate(){
  let changed=false;
  for(const e of EDL_LIB){
    if(!e||!e.data||e.phIdb||!isObj(e.data.ph))continue;
    const n=phCount(e.data.ph);
    try{if(n)await libPhPut(e.id,e.data.ph,e.data.phCap)}catch(err){console.warn('migration lib',err);continue}
    e.phN=n;e.phIdb=true;delete e.data.ph;delete e.data.phCap;changed=true;
  }
  if(changed){try{saveLib()}catch(e){}try{render()}catch(e){}}
}
loadLib();
libMigrate();
function snapshotEDL(){
  return {v:S.v,rooms:S.rooms,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,ph:S.ph,phCap:S.phCap||{},san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif};
}
/* Copie profonde pour la bibliothèque : plus de lien vivant avec l'EDL en cours d'édition */
function libSnapshot(){
  const s=deepClone(snapshotEDL());
  const ph=s.ph||{},phCap=s.phCap||{};
  delete s.ph;delete s.phCap;
  return {data:s,ph,phCap};
}
function applySnapshot(j){
  if(!j||typeof j!=='object')return false;
  j=deepClone(j);
  S.v=isObj(j.v)?j.v:{};
  S.rooms=Array.isArray(j.rooms)&&j.rooms.length?j.rooms:fresh().rooms;
  S.cp=Array.isArray(j.cp)&&j.cp.length?j.cp:fresh().cp;
  S.x=isObj(j.x)?j.x:{};
  S.iv=Array.isArray(j.iv)?j.iv:[];
  S.an=Array.isArray(j.an)&&j.an.length?j.an:fresh().an;
  S.kl=Array.isArray(j.kl)&&j.kl.length?j.kl:fresh().kl;
  S.ph=isObj(j.ph)?j.ph:{};
  S.san=isObj(j.san)?j.san:{};
  S.locE=Array.isArray(j.locE)?j.locE:[];
  S.locS=Array.isArray(j.locS)?j.locS:[];
  S.baseline=j.baseline||null;
  S.chif=j.chif||null;
  S.phCap=isObj(j.phCap)?j.phCap:{};
  S.tab='home';
  save();savePh();
  return true;
}
function edlLibLabel(entry){
  const v=entry.data&&entry.data.v||{};
  const bits=[entry.name,v.adr,v.client,v.date].filter(Boolean);
  return bits[0]||'EDL sans nom';
}
async function saveToLib(name){
  name=(name||'').trim()||('EDL '+(S.v.date||new Date().toLocaleDateString('fr-FR')));
  const id=uid(),snap=libSnapshot(),n=phCount(snap.ph);
  try{if(n)await libPhPut(id,snap.ph,snap.phCap)}
  catch(e){console.warn(e);msg('Enregistrement impossible : stockage de l’appareil plein','err');return null}
  const entry={id,name,savedAt:new Date().toISOString(),data:snap.data,phN:n,phIdb:true};
  EDL_LIB.unshift(entry);
  try{saveLib();try{localStorage.setItem('edl1libsig',edlSig())}catch(e2){}msg('EDL enregistré dans Mes EDL'+(n?' ('+n+' photo'+(n>1?'s':'')+')':''),'ok');try{if(typeof cloudAfterSave==='function')cloudAfterSave(id)}catch(e3){}return entry}
  catch(e){EDL_LIB.shift();if(n)libPhDel(id).catch(()=>{});return null}
}
async function updateLibEntry(id){
  const i=EDL_LIB.findIndex(x=>x.id===id);
  if(i<0)return false;
  const snap=libSnapshot(),n=phCount(snap.ph);
  try{await libPhPut(id,snap.ph,snap.phCap)}
  catch(e){console.warn(e);msg('Mise à jour impossible : stockage de l’appareil plein','err');return false}
  const prev={data:EDL_LIB[i].data,phN:EDL_LIB[i].phN,phIdb:EDL_LIB[i].phIdb,savedAt:EDL_LIB[i].savedAt,name:EDL_LIB[i].name};
  EDL_LIB[i].data=snap.data;EDL_LIB[i].phN=n;EDL_LIB[i].phIdb=true;
  EDL_LIB[i].savedAt=new Date().toISOString();
  if(S.v._libName)EDL_LIB[i].name=S.v._libName;
  try{saveLib();try{localStorage.setItem('edl1libsig',edlSig())}catch(e2){}try{if(typeof cloudAfterSave==='function')cloudAfterSave(id)}catch(e3){}return true}catch(e){Object.assign(EDL_LIB[i],prev);return false}
}
function renderLib(){
  const fmt=iso=>{try{return new Date(iso).toLocaleString('fr-FR')}catch(e){return iso||''}};
  const cloudOn=typeof cloudReady==='function'&&cloudReady();
  let h='<h2>Mes EDL</h2>';
  h+='<p class="lg">Enregistre plusieurs constats sur cet appareil. Pour les retrouver (et les importer) depuis un autre poste, envoie-les au Cloud.</p>';
  h+='<div class="it"><div class="hd"><b>Sauvegarde rapide</b></div>';
  h+='<div class="g"><label class="f">Nom de la sauvegarde<input id="libName" value="'+esc(S.v._libName||(typeof defaultLibName==='function'?defaultLibName():'')||'')+'" placeholder="Ex. 12341911261-EDL _ 12 rue X"></label></div>';
  h+='<div class="act"><button class="btn p sm" data-act="libSave">Enregistrer l’EDL en cours</button>';
  h+='<button class="btn sm" data-act="goTab" data-tab="cloud">☁ Cloud : rechercher / importer</button></div></div>';
  h+='<div class="it"><div class="hd"><b>Bibliothèque sur cet appareil ('+EDL_LIB.length+')</b></div>';
  if(!EDL_LIB.length)h+='<p class="lg">Aucun EDL enregistré pour le moment.</p>';
  else{
    EDL_LIB.forEach(e=>{
      const v=e.data&&e.data.v||{};
      const sub=[v.client,v.adr,v.ville].filter(Boolean).join(' · ');
      const cl=e.cloud&&e.cloud.rev?' · ☁ v'+e.cloud.rev:'';
      h+='<div class="it" style="margin:8px 0"><div class="hd"><b>'+esc(e.name||'Sans nom')+'</b><span class="hd-actions">';
      h+='<button class="btn p sm" data-act="libLoad" data-id="'+esc(e.id)+'">Ouvrir</button>';
      h+='<button class="btn sm" data-act="libUpdate" data-id="'+esc(e.id)+'">Mettre à jour</button>';
      if(cloudOn)h+='<button class="btn sm" data-act="cloudSendLib" data-id="'+esc(e.id)+'" title="Envoyer au cloud">☁</button>';
      h+='<button class="mini d" data-act="libDel" data-id="'+esc(e.id)+'" title="Supprimer">×</button>';
      h+='</span></div>';
      h+='<div class="lg">'+esc(fmt(e.savedAt))+(sub?' · '+esc(sub):'')+(e.phN?' · '+e.phN+' photo'+(e.phN>1?'s':''):'')+cl+'</div></div>';
    });
  }
  h+='</div>';
  h+='<div class="it"><div class="hd"><b>Ouvrir un fichier JSON</b></div>';
  h+='<p class="lg">Pour reprendre un EDL exporté en JSON (sans passer par le Cloud).</p>';
  h+='<div class="act"><label class="btn p sm">Choisir un fichier JSON<input type="file" accept="application/json,.json" hidden id="libFileImp"></label></div></div>';
  return h;
}
