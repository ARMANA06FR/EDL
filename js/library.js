/* EDL 06 IMMO — bibliothèque « Mes EDL » (IndexedDB), dossier cloud, écran Mes EDL */
/* ===== Bibliothèque EDL + dossier cloud ===== */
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
  try{saveLib();try{localStorage.setItem('edl1libsig',edlSig())}catch(e2){}msg('EDL enregistré dans Mes EDL'+(n?' ('+n+' photo'+(n>1?'s':'')+')':''),'ok');return entry}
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
  try{saveLib();try{localStorage.setItem('edl1libsig',edlSig())}catch(e2){}return true}catch(e){Object.assign(EDL_LIB[i],prev);return false}
}
// File System Access — dossier cloud (Drive/Dropbox/iCloud via app bureau)
let cloudDirHandle=null;
function idbOpen(){
  return new Promise((res,rej)=>{
    const r=indexedDB.open('edl1fs',1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('handles'))r.result.createObjectStore('handles')};
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
  });
}
async function idbPutHandle(handle){
  try{
    const db=await idbOpen();
    await new Promise((res,rej)=>{const tx=db.transaction('handles','readwrite');tx.objectStore('handles').put(handle,'cloudDir');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)});
  }catch(e){console.warn(e)}
}
async function idbGetHandle(){
  try{
    const db=await idbOpen();
    return await new Promise((res,rej)=>{const tx=db.transaction('handles','readonly');const q=tx.objectStore('handles').get('cloudDir');q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)});
  }catch(e){return null}
}
async function ensureCloudDir(pickIfMissing){
  if(cloudDirHandle){
    try{
      const p=await cloudDirHandle.queryPermission({mode:'readwrite'});
      if(p==='granted')return cloudDirHandle;
      const r=await cloudDirHandle.requestPermission({mode:'readwrite'});
      if(r==='granted')return cloudDirHandle;
    }catch(e){cloudDirHandle=null}
  }
  const stored=await idbGetHandle();
  if(stored){
    try{
      const p=await stored.queryPermission({mode:'readwrite'});
      if(p==='granted'||(await stored.requestPermission({mode:'readwrite'}))==='granted'){
        cloudDirHandle=stored;return cloudDirHandle;
      }
    }catch(e){}
  }
  if(!pickIfMissing)return null;
  if(!window.showDirectoryPicker){msg('Dossier cloud non supporté ici — utilise JSON ou un navigateur Chrome / Edge');return null}
  try{
    cloudDirHandle=await window.showDirectoryPicker({mode:'readwrite',id:'edl-cloud'});
    await idbPutHandle(cloudDirHandle);
    msg('Dossier cloud lié');
    return cloudDirHandle;
  }catch(e){if(e&&e.name!=='AbortError')msg('Impossible de lier le dossier');return null}
}
async function syncToCloudFolder(){
  const dir=await ensureCloudDir(true);
  if(!dir)return;
  const fname=docName('json').replace(/\.json$/i,'')+'_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
  try{
    const fh=await dir.getFileHandle(fname,{create:true});
    const w=await fh.createWritable();
    await w.write(JSON.stringify(snapshotEDL()));
    await w.close();
    msg('Synchronisé : '+fname);
  }catch(e){console.error(e);msg('Échec écriture dossier cloud — vérifie les droits')}
}
async function listCloudFiles(){
  const dir=await ensureCloudDir(true);
  if(!dir)return [];
  const out=[];
  try{
    for await (const [name,handle] of dir.entries()){
      if(handle.kind==='file'&&/\.json$/i.test(name))out.push({name,handle});
    }
  }catch(e){console.error(e)}
  out.sort((a,b)=>b.name.localeCompare(a.name));
  return out;
}
async function importFromCloudFile(handle){
  try{
    const file=await handle.getFile();
    const j=JSON.parse(await file.text());
    if(!applySnapshot(j)){msg('Fichier invalide','err');return}
    msg('EDL chargé depuis le dossier cloud');
    render();
  }catch(e){msg('Lecture impossible')}
}
function renderLib(){
  const fmt=iso=>{try{return new Date(iso).toLocaleString('fr-FR')}catch(e){return iso||''}};
  const hasDirPicker=typeof window.showDirectoryPicker==='function';
  let h='<h2>Mes EDL</h2>';
  h+='<p class="lg">Enregistre plusieurs constats sur cet appareil, puis envoie-les vers le cloud (OneDrive, Google Drive, etc.) pour les rouvrir ailleurs.</p>';
  h+='<div class="it"><div class="hd"><b>Sauvegarde rapide</b></div>';
  h+='<div class="g"><label class="f">Nom de la sauvegarde<input id="libName" value="'+esc(S.v._libName||(typeof defaultLibName==='function'?defaultLibName():'')||'')+'" placeholder="Ex. 12341911261-EDL _ 12 rue X"></label></div>';
  h+='<div class="act"><button class="btn p sm" data-act="libSave">Enregistrer l’EDL en cours</button>';
  h+='<button class="btn sm" data-act="libShareCloud">Partager / enregistrer vers le cloud</button></div>';
  h+='<p class="lg" style="margin-top:8px"><b>Sur smartphone :</b> utilise « Partager / enregistrer vers le cloud » puis choisis <b>OneDrive</b>, Drive, Files… C’est la méthode la plus fiable. Le « dossier cloud » dépend de ce qu’Android affiche (souvent Drive + stockage local uniquement).</p></div>';
  h+='<div class="it"><div class="hd"><b>Bibliothèque sur cet appareil ('+EDL_LIB.length+')</b></div>';
  if(!EDL_LIB.length)h+='<p class="lg">Aucun EDL enregistré pour le moment.</p>';
  else{
    EDL_LIB.forEach(e=>{
      const v=e.data&&e.data.v||{};
      const sub=[v.client,v.adr,v.ville].filter(Boolean).join(' · ');
      h+='<div class="it" style="margin:8px 0"><div class="hd"><b>'+esc(e.name||'Sans nom')+'</b><span class="hd-actions">';
      h+='<button class="btn p sm" data-act="libLoad" data-id="'+esc(e.id)+'">Ouvrir</button>';
      h+='<button class="btn sm" data-act="libUpdate" data-id="'+esc(e.id)+'">Mettre à jour</button>';
      h+='<button class="mini d" data-act="libDel" data-id="'+esc(e.id)+'" title="Supprimer">×</button>';
      h+='</span></div>';
      h+='<div class="lg">'+esc(fmt(e.savedAt))+(sub?' · '+esc(sub):'')+(e.phN?' · '+e.phN+' photo'+(e.phN>1?'s':''):'')+'</div></div>';
    });
  }
  h+='</div>';
  h+='<div class="it"><div class="hd"><b>Ouvrir un JSON (OneDrive, Drive…)</b></div>';
  h+='<p class="lg">Sur mobile, ce bouton ouvre le sélecteur de fichiers du téléphone — tu peux y choisir <b>OneDrive</b> si l’appli est installée.</p>';
  h+='<div class="act"><label class="btn p sm">Choisir un fichier JSON<input type="file" accept="application/json,.json" hidden id="libFileImp"></label></div></div>';
  h+='<div class="it"><div class="hd"><b>Dossier cloud (ordinateur / Chrome avancé)</b></div>';
  if(hasDirPicker){
    h+='<p class="lg">Sur PC, tu peux lier un dossier synchronisé. Sur Android, la liste des emplacements est imposée par le système (OneDrive n’y apparaît pas toujours).</p>';
    h+='<div class="act"><button class="btn sm" data-act="libCloudLink">Lier / changer le dossier</button>';
    h+='<button class="btn sm" data-act="libCloudSync">Écrire l’EDL dans le dossier</button>';
    h+='<button class="btn sm" data-act="libCloudList">Lister les JSON du dossier</button></div>';
    h+='<div id="cloudList"></div>';
  }else{
    h+='<p class="lg">La liaison de dossier n’est pas disponible sur ce navigateur. Utilise « Partager vers le cloud » ou « Choisir un fichier JSON ».</p>';
  }
  h+='</div>';
  return h;
}
async function shareJsonToCloud(){
  const name=docName('json');
  const data=JSON.stringify(snapshotEDL());
  const file=new File([data],name,{type:'application/json'});
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'EDL JSON',text:'Sauvegarde état des lieux'});
      markJsonExported();msg('Choisis OneDrive (ou un autre cloud) dans le menu de partage');
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return}
  // Secours : téléchargement du JSON
  try{
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    markJsonExported();msg('JSON téléchargé — déplace-le ensuite dans OneDrive');
  }catch(e2){msg('Partage impossible sur cet appareil')}
}
