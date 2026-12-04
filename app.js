/* EDL 06 IMMO — application (état, rendu, événements) */
/* Dépend de : logo.js, js/config.js, js/chiffrage.js, js/storage.js */
function fresh(){return {v:{sgXn:'ARMANA Frédéric',sgXadr:'485, chemin Thomas Garbies 06610 La Gaude',sgXsiret:'518 242 540 000 46'},rooms:[{id:'r1',n:'Entrée',t:'entree'},{id:'r2',n:'Cuisine',t:'cuisine'},{id:'r3',n:'Séjour',t:'base'},{id:'r4',n:'Chambre 1',t:'base'},{id:'r5',n:'Chambre 2',t:'base'},{id:'r6',n:'Salle de bain',t:'sdb'},{id:'r7',n:'WC',t:'wc'}],
 ph:{},tab:'gen',cp:[{id:'c1',t:'Eau',orig:1},{id:'c2',t:'Électricité',orig:1},{id:'c3',t:'Gaz',orig:1}],x:{},iv:[],san:{},locE:[],locS:[],
 an:ANN0.map((n,i)=>({id:'a'+i,n,orig:1})),kl:KEYS0.map((n,i)=>({id:'k'+i,n,orig:1})),baseline:null,chif:null}}
let S=fresh();
if(!S.phCap)S.phCap={};

/* ===== P0 — stockage photos robuste ===== */

/* Init persistance (définie dans js/storage.js) */
loadLS();
loadClients();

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
  S.tab='gen';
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
  try{saveLib();msg('EDL enregistré dans Mes EDL'+(n?' ('+n+' photo'+(n>1?'s':'')+')':''),'ok');return entry}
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
  try{saveLib();return true}catch(e){Object.assign(EDL_LIB[i],prev);return false}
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
function formatRdvDate(iso){
  // YYYY-MM-DD → JJMMAA
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return '';
  return m[3]+m[2]+m[1].slice(2);
}
function autoFillRdv(){
  const num=String(S.v.clientNum||'').trim();
  const dpart=formatRdvDate(S.v.date);
  if(!num||!dpart)return false;
  S.v.rdv=num+dpart+'1';
  return true;
}
function applyClientToEDL(c){
  if(!c)return;
  if(c.num!=null)S.v.clientNum=c.num;
  if(c.statut!=null)S.v.statut=c.statut;
  if(c.name!=null)S.v.client=c.name;
  if(c.email!=null)S.v.cliente=c.email;
  if(c.phone!=null)S.v.clientte=c.phone;
  if(c.adr!=null)S.v.cadr=c.adr;
  if(c.cp!=null)S.v.ccp=c.cp;
  if(c.ville!=null)S.v.cville=c.ville;
  if(c.rep!=null){S.v.clientrep=c.rep;if(c.rep)S.v['_show_clientrep']=true;}
  autoFillRdv();
  save();msg('Client « '+(c.name||'')+' » appliqué à l’EDL'+(S.v.rdv?' — N° RDV : '+S.v.rdv:''));
}
function clientFromEDL(){
  return {
    id:uid(),
    num:S.v.clientNum||'',
    statut:S.v.statut||'',
    name:S.v.client||'',
    email:S.v.cliente||'',
    phone:S.v.clientte||'',
    adr:S.v.cadr||'',
    cp:S.v.ccp||'',
    ville:S.v.cville||'',
    rep:S.v.clientrep||''
  };
}
const CLIENT_STATUTS=['Professionnel de l’immobilier','Bailleur social','Propriétaire bailleur','Locataire'];
function renderClients(){
  let h='<h2>Répertoire clients</h2><p class="lg">Enregistre tes clients ici pour préremplir rapidement l’onglet Général.</p>';
  h+='<div class="act"><button class="btn p sm" data-act="cliAdd">Ajouter un client</button><button class="btn sm" data-act="cliFromEdl">Enregistrer le client de cet EDL</button></div>';
  if(CLIENTS.length){
    h+=`<div class="it"><div class="hd"><b>Remplir rapidement l’EDL en cours</b></div>
      <div class="act"><select id="cliPick" style="flex:1;min-width:160px"><option value="">— Choisir un client —</option>${CLIENTS.map(c=>`<option value="${c.id}">${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</option>`).join('')}</select>
      <button class="btn p sm" data-act="cliPickUse">Appliquer à l’EDL</button></div></div>`;
  }
  if(!CLIENTS.length)h+='<p class="lg">Aucun client enregistré pour le moment.</p>';
  CLIENTS.forEach((c,i)=>{
    const open=S.v['_cliEdit']===c.id;
    h+=`<div class="it"><div class="hd"><b>${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</b><span class="hd-actions">
      <button class="btn sm" data-act="cliUse" data-id="${c.id}" title="Remplir l’onglet Général">Utiliser</button>
      <button class="btn sm" data-act="cliEdit" data-id="${c.id}">${open?'Fermer':'Modifier'}</button>
      <button class="mini d" data-act="cliDel" data-id="${c.id}" title="Supprimer">×</button>
    </span></div>`;
    if(!open){
      h+=`<div class="lg">${[c.num&&('N° '+c.num),c.statut,c.email,c.phone,c.adr,c.cp,c.ville].filter(Boolean).map(esc).join(' · ')||'—'}${c.rep?'<br>Rep. : '+esc(c.rep):''}</div>`;
    }else{
      h+=`<div class="g">
        <label class="f">N° Client<input type="number" inputmode="numeric" data-cli="${c.id}" data-cf="num" value="${esc(c.num||'')}" placeholder="Ex. 1234"></label>
        <label class="f">Nom / raison sociale<input data-cli="${c.id}" data-cf="name" value="${esc(c.name||'')}"></label>
        <label class="f">Statut<select data-cli="${c.id}" data-cf="statut"><option value="">—</option>${CLIENT_STATUTS.map(o=>`<option${c.statut===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="f">E-mail<input data-cli="${c.id}" data-cf="email" value="${esc(c.email||'')}"></label>
        <label class="f">Téléphone<input data-cli="${c.id}" data-cf="phone" value="${esc(c.phone||'')}"></label>
        <label class="f">Adresse<input data-cli="${c.id}" data-cf="adr" value="${esc(c.adr||'')}"></label>
        <label class="f">Code postal<input data-cli="${c.id}" data-cf="cp" value="${esc(c.cp||'')}"></label>
        <label class="f">Ville<input data-cli="${c.id}" data-cf="ville" value="${esc(c.ville||'')}"></label>
        <label class="f">Représentant(s)<input data-cli="${c.id}" data-cf="rep" value="${esc(c.rep||'')}"></label>
      </div>`;
    }
    h+=`</div>`;
  });
  return h;
}
function getTheme(){try{return localStorage.getItem('edl1theme')||''}catch(e){return ''}}
function isDarkNow(){const t=getTheme();if(t==='dark')return true;if(t==='light')return false;return matchMedia('(prefers-color-scheme:dark)').matches}
function applyTheme(){
  const t=getTheme();
  if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);
  else document.documentElement.removeAttribute('data-theme');
  const btn=$('#themeBtn');
  if(btn){const dark=isDarkNow();btn.textContent=dark?'☀️':'🌙';btn.title=dark?'Mode clair':'Mode sombre'}
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=isDarkNow()?'#11191d':'#0e6d8c';
}
function toggleTheme(){try{localStorage.setItem('edl1theme',isDarkNow()?'light':'dark')}catch(e){}applyTheme()}
applyTheme();
$('#themeBtn').onclick=toggleTheme;
const menuBtn=$('#menuBtn'),menuDrop=$('#menuDrop');
if(menuBtn&&menuDrop){
  menuBtn.onclick=e=>{e.stopPropagation();menuDrop.classList.toggle('show')};
  document.addEventListener('click',()=>menuDrop.classList.remove('show'));
  menuDrop.addEventListener('click',e=>{
    if(e.target.closest('button')||e.target.closest('label'))menuDrop.classList.remove('show');
  });
}
const isSortant=()=>!!S.v.sensS;

/* Clés autorisant la sélection multiple (plusieurs chips actifs) */
const MULTI_KEYS=new Set(['chfEnergie','chfAppareil','ecsEnergie','ecsMode','secItems','incItems','netItems']);
function isMultiOn(k,v){
  const cur=S.v[k];
  if(Array.isArray(cur))return cur.includes(v);
  return cur===v;
}
function multiVal(k){
  const cur=S.v[k];
  if(Array.isArray(cur))return cur;
  if(cur)return [cur];
  return [];
}
const chip=(k,v,l,t,col)=>{
  const on=MULTI_KEYS.has(k)?isMultiOn(k,v):(S.v[k]===v);
  return `<button class="c${on?' on':''}" data-k="${esc(k)}" data-v="${esc(v)}"${MULTI_KEYS.has(k)?' data-multi="1"':''}${col?` style="--c:var(${col});--t:#fff"`:''}${t?` title="${esc(t)}"`:''}>${esc(l)}</button>`;
};
/* ===== P4 — PWA update + hors-ligne ===== */
function updateNetBanner(){
  const b=document.getElementById('netBanner');
  if(!b)return;
  const offline=typeof navigator.onLine==='boolean'?!navigator.onLine:false;
  b.hidden=!offline;
}
window.addEventListener('online',updateNetBanner);
window.addEventListener('offline',updateNetBanner);
updateNetBanner();

function showSwBanner(){
  const b=document.getElementById('swBanner');
  if(b)b.hidden=false;
}
function hideSwBanner(){
  const b=document.getElementById('swBanner');
  if(b)b.hidden=true;
}
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('service-worker.js').then(reg=>{
    if(reg.waiting)showSwBanner();
    reg.addEventListener('updatefound',()=>{
      const w=reg.installing;
      if(!w)return;
      w.addEventListener('statechange',()=>{
        if(w.state==='installed'&&navigator.serviceWorker.controller)showSwBanner();
      });
    });
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{/* rechargement géré par le bouton */});
  navigator.serviceWorker.addEventListener('message',ev=>{
    if(ev.data&&ev.data.type==='SW_ACTIVATED'){/* optionnel */ }
  });
  document.addEventListener('click',e=>{
    if(e.target&&e.target.id==='swReload'){
      const go=()=>location.reload();
      if(navigator.serviceWorker.controller){
        navigator.serviceWorker.getRegistration().then(reg=>{
          if(reg&&reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});
          setTimeout(go,200);
        }).catch(go);
      }else go();
    }
  });
  // Vérifie périodiquement une nouvelle version (terrain / PWA longue session)
  setInterval(()=>{navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})},60*60*1000);
}
// Stockage persistant : évite que le navigateur purge l'EDL en cours si le téléphone manque de place
try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>{if(!p)return navigator.storage.persist()}).catch(()=>{})}}catch(e){}

const sel=(k,o,noOther)=>{
  const opts=(o||[]).filter(x=>x!=='Autre');
  const v=S.v[k]||'';
  const inList=!v||opts.includes(v);
  if(noOther){
    return `<div class="selwrap"><select data-k="${esc(k)}"><option value="">—</option>${opts.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}</select></div>`;
  }
  return `<div class="selwrap"><select data-k="${esc(k)}" data-sel="${esc(k)}"><option value="">—</option>${opts.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}<option value="__other__"${!inList?' selected':''}>Autre…</option></select><input class="selother" data-k="${esc(k)}" value="${!inList?esc(v):''}" placeholder="Saisir une autre option…" style="display:${!inList?'block':'none'}"></div>`;
};
function fld([k,l,t]){
  if(k==='sousType'){
    const opts=SOUSTYPES[S.v.meub]||[];
    return `<label class="f">${esc(l||'Catégorie')}<select data-k="sousType"><option value="">—</option>${opts.map(o=>`<option${S.v.sousType===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
  }
  if(Array.isArray(t)){
    if(MULTI_KEYS.has(k))return `<div class="seg">${l?`<span>${esc(l)}</span>`:''}${t.map(o=>chip(k,o,o)).join('')}</div>`;
    return `<label class="f">${esc(l||k)}<select data-k="${esc(k)}"><option value="">—</option>${t.map(o=>`<option${S.v[k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
  }
  if(t==='textarea'||/Obs/i.test(l||''))return `<label class="f" style="grid-column:1/-1">${esc(l)}<textarea class="ob" rows="2" data-k="${k}" placeholder="${esc(l)}">${esc(S.v[k]||'')}</textarea></label>`;
  return `<label class="f">${esc(l)}<input data-k="${k}" type="${t||'text'}" value="${esc(S.v[k]||'')}"></label>`;
}
const groups=G=>G.map(([t,f])=>`<div class="it"><div class="hd"><b>${esc(t)}</b></div><div class="g">${f.map(fld).join('')}</div></div>`).join('');

/* Rendu conditionnel de l’onglet Équipements */
function renderEqui(){
  const v=S.v;
  const energies=multiVal('chfEnergie');
  const showChfIndiv=v.chfType==='Individuel';
  const combustible=energies.some(e=>['Gaz','Fioul','Bois/Granulés'].includes(e));
  const isFioul=energies.includes('Fioul');
  const showDaafDetails=v.daaf==='Oui';
  const showEcsIndiv=v.ecsType==='Individuel';
  const ecsEnergies=multiVal('ecsEnergie');
  const ecsModes=multiVal('ecsMode');
  const showEcsEntretien=showEcsIndiv&&ecsModes.length>0;

  let h='<h2>Équipements</h2>';
  const equiBlock=(title,body)=>`<div class="it"><div class="hd"><b>${esc(title)}</b></div><div class="g">${body}</div></div>`;
  const typeSeg=(k,label)=>`<div class="seg"><span>${esc(label)}</span>${['Individuel','Collectif','Aucun'].map(o=>chip(k,o,o)).join('')}</div>`;
  const energieSeg=(k,label,opts)=>`<div class="seg"><span>${esc(label)}</span>${opts.map(o=>chip(k,o,o)).join('')}</div>`;
  const CHF_NRG=['Électrique','Gaz','Fioul','Bois/Granulés','Climatisation réversible','Autre'];
  const ECS_NRG=['Électrique','Gaz','Fioul','Bois/Granulés','Solaire','Autre'];

  // --- Chauffage ---
  let ch='';
  ch+=typeSeg('chfType','Type d’installation');
  if(showChfIndiv){
    ch+=energieSeg('chfEnergie','Énergie',CHF_NRG);
    if(combustible){
      ch+=fld(['chfEntretien','Certificat d’entretien',['Oui','Non','Non présenté']]);
      if(v.chfEntretien==='Oui')ch+=fld(['chfEntretienDate','Daté du','date']);
      ch+=fld(['chfRamonage','Certificat de ramonage',['Oui','Non','Non concerné','Non présenté']]);
      if(v.chfRamonage==='Oui')ch+=fld(['chfRamonageDate','Daté du','date']);
    }
    if(isFioul){
      ch+=fld(['chfCuve','Niveau cuve fioul (litres)']);
      ch+=fld(['chfCuveEtat','État de la cuve',['Bon','Corrosion visible','Fuite / doute','Non vérifié']]);
    }
  }
  ch+=fld(['chfObs','Observations chauffage','textarea']);
  h+=equiBlock('Chauffage',ch);

  // --- ECS ---
  let ecs='';
  ecs+=typeSeg('ecsType','Type d’installation');
  if(showEcsIndiv){
    ecs+=energieSeg('ecsEnergie','Énergie',ECS_NRG);
    ecs+=fld(['ecsMode','Mode de production',['Chauffe-eau','Chaudière','Autre']]);
    ecs+=fld(['ecsMarque','Marque / modèle']);
    ecs+=fld(['ecsCapacite','Capacité (litres)']);
    if(showEcsEntretien){
      ecs+=fld(['ecsEntretien','Certificat d’entretien ECS',['Oui','Non','Non concerné','Non présenté']]);
      if(v.ecsEntretien==='Oui')ecs+=fld(['ecsEntretienDate','Daté du','date']);
    }
  }
  ecs+=fld(['ecsObs','Observations ECS','textarea']);
  h+=equiBlock('Eau chaude sanitaire (ECS)',ecs);

  // --- DAAF ---
  let daaf='';
  daaf+=fld(['daaf','Présence DAAF',['Oui','Non','Non vérifié']]);
  if(showDaafDetails){
    daaf+=fld(['daafNb','Nombre de détecteurs']);
    daaf+=fld(['daafEmpl','Emplacements']);
    daaf+=fld(['daafPile','État des piles / alimentation',['OK','À changer','Absent','Non vérifié']]);
    daaf+=fld(['daafDate','Date de mise en service / remplacement','date']);
  }
  daaf+=fld(['daafObs','Observations DAAF','textarea']);
  h+=equiBlock('Détecteurs de fumée (DAAF)',daaf);

  // --- Sécurité ---
  let sec='';
  sec+=fld(['secItems','Éléments',['Alarme','Centrale','Clavier','Sirène','Détecteur de mouvement','Coupure d’urgence électrique']]);
  if(multiVal('secItems').includes('Détecteur de mouvement'))sec+=fld(['secDetNb','Nombre de détecteurs de mouvement']);
  sec+=fld(['secObs','Observations sécurité','textarea']);
  h+=equiBlock('Sécurité',sec);

  // --- Incendie ---
  let incb='';
  incb+=fld(['incItems','Éléments',['Extincteur','Plan d’évacuation','BAES (Bloc Autonome d’Éclairage de Sécurité)','Boîtier d’urgence incendie','Registre de sécurité','Clé universelle d’intervention PK','RIA (Robinet d’Incendie Armé)']]);
  {
    const inc=multiVal('incItems');
    if(inc.some(x=>x.startsWith('Extincteur')))incb+=fld(['incExtNb','Nombre d’extincteurs']);
    if(inc.some(x=>x.startsWith('BAES')))incb+=fld(['incBaesNb','Nombre de BAES']);
    if(inc.some(x=>x.startsWith('RIA')))incb+=fld(['incRiaNb','Nombre de RIA']);
  }
  incb+=fld(['incObs','Observations incendie','textarea']);
  h+=equiBlock('Incendie',incb);

  // --- Internet ---
  let net='';
  net+=fld(['netItems','Éléments',['Box internet','Borne wifi','Baie de brassage']]);
  if(multiVal('netItems').includes('Borne wifi'))net+=fld(['netWifiNb','Nombre de bornes wifi']);
  net+=fld(['netObs','Observations internet','textarea']);
  h+=equiBlock('Internet',net);

  h+=photoBlock('equi','Photos équipements');
  h+=`<div class="act"><button class="btn ${S.v['equi.done']?'p':''} sm" data-act="donebtn" data-r="equi">${S.v['equi.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  return h;
}
function contactsBlock(){
  const P=[['Client',S.v.client,S.v.cliente,S.v.clientte,'cliente','clientte'],['Locataire entrant',S.v.ent,S.v.entem,S.v.entte,'entem','entte'],['Locataire sortant',S.v.sor,S.v.sorem,S.v.sorte,'sorem','sorte']];
  (S.locE||[]).forEach((o,i)=>{const p='locE'+o.id+'.';P.push(['Locataire entrant '+(i+2),S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],p+'em',p+'te']);});
  (S.locS||[]).forEach((o,i)=>{const p='locS'+o.id+'.';P.push(['Locataire sortant '+(i+2),S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],p+'em',p+'te']);});
  const rows=P.filter(([l,n,e,t])=>n||e||t).map(([l,n,e,t,nk,tk])=>{
    return `<div class="it"><b>${esc(l)}${n?' — '+esc(n):''}</b><div class="row">${e?`<button class="btn sm" data-act="copy" data-src="${nk}">Copier l’e-mail</button>`:''}${t?`<button class="btn sm" data-act="copy" data-src="${tk}">Copier le tél.</button>`:''}</div></div>`;
  }).join('');
  return rows?`<h3 class="strong">Contacts</h3>${rows}`:'';
}
const nm=(k,d)=>k==='sgX'?(S.v.sgXn||'ARMANA Frédéric'):(S.v[k+'n']??S.v[d]??'');
const ob=k=>`<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea>`;
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
const NOETAT=new Set(['Éclairage','Prises','Prises (NV)','Robinets','Robinets (NV)']);
function item(p,key,def,flags=true,dupBase){
  const [name,opts,cn,chk,dup,cond,opts2]=def,k=p+'.'+key,sortant=isSortant(),notrch=NOTRCH.has(dupBase||name),removable=key.charAt(0)==='e',noetat=NOETAT.has(dupBase||name);
  const fl=(s,l,ti)=>`<button class="c${S.v[k+s]?' on':''}" data-k="${k+s}" data-t="1"${ti?` title="${ti}"`:''}>${l}</button>`;
  const partial=S.v[k+'o']||S.v[k+'b']||(cn&&cn.some((c,j)=>S.v[k+'c'+j]))||(chk&&chk.some((c,j)=>S.v[k+'x'+j]));
  const warn=!noetat&&partial&&!S.v[k+'s'];
  const filled=noetat?!!partial:!!S.v[k+'s'];
  const displayName=S.v[k+'nm']||name;
  const cnOnTitle=cn&&cn.length===1&&/^(Nb|Nombre)$/i.test(cn[0]);
  const nbFields=cnOnTitle?cn.map((c,j)=>`<span class="hd-nb"><input type="number" min="0" inputmode="numeric" placeholder="Nb" data-k="${k}c${j}" value="${esc(S.v[k+'c'+j]||'')}"></span>`).join(''):'';
  const cnRow=cn&&!cnOnTitle?`<div class="g cn">${cn.map((c,j)=>`<label class="f">${esc(c)}<input type="number" min="0" inputmode="numeric" data-k="${k}c${j}" value="${esc(S.v[k+'c'+j]||'')}"></label>`).join('')}</div>`:'';
  const trchBtn=(!noetat&&!notrch)?`<span class="c tc-btn"><input type="number" min="0" inputmode="numeric" placeholder="TrCh" data-k="${k}t" value="${esc(S.v[k+'t']||'')}"></span>`:'';
  return `<div class="it${warn?' warn':filled?' filled':''}"><div class="hd"><input class="it-title" data-iname="${esc(p)}" data-ikey="${esc(key)}" value="${esc(displayName)}">${nbFields}<span class="hd-actions"><button class="mini" data-act="dup" data-r="${p}" data-b="${esc(dupBase??name)}" data-i="${esc(key)}" title="Ajouter une ligne ${esc(displayName)} juste en dessous">+</button>${removable?`<button class="mini d" data-act="delx" data-r="${p}" data-id="${esc(key)}" title="Retirer cette ligne">×</button>`:''}</span></div>
  ${cnRow}
  ${(opts||opts2)?`<div class="row sel-row">${opts?sel(k+'o',opts):''}${opts2?sel(k+'o2',opts2):''}</div>`:''}
  ${chk?`<div class="row">${chk.map((c,j)=>`<button class="c${S.v[k+'x'+j]?' on':''}" data-k="${k}x${j}" data-t="1">${esc(c)}</button>`).join('')}</div>`:''}
  ${cond&&S.v[k+'o']===cond.when?`<div class="g cn"><label class="f">${cond.label}<input type="number" min="0" inputmode="numeric" data-k="${k}cc" value="${esc(S.v[k+'cc']||'')}"></label></div>`:''}
  ${noetat?'':`<div class="row">${ST.map(([c,t,col])=>chip(k+'s',c,c,t,col)).join('')}</div>`}
  ${flags&&sortant?`<div class="rsub">${fl('1','1 · À réparer')}${fl('2','2 · À nettoyer')}</div>`:''}
  <div class="obs-row">${trchBtn}${ob(k)}</div></div>`;
}
function roomItems(r){
  const ex=S.x[r.id]||[];
  const extraDef=(e,baseDef)=>{
    // def = [name, opts, cn, chk, dup, cond, opts2]
    const src=baseDef||[];
    return [
      e.n,
      e.o!=null?e.o:src[1],
      e.c!=null?e.c:src[2],
      e.k!=null?e.k:src[3],
      e.dup!=null?e.dup:src[4],
      e.cond!=null?e.cond:src[5],
      e.o2!=null?e.o2:src[6]
    ];
  };
  let h=TPL[r.t].i.map((x,i)=>{
    const base=x[0];
    return item(r.id,'t'+i,x)+ex.filter(e=>e.base===base).map(e=>item(r.id,e.id,extraDef(e,x),true,e.base)).join('');
  }).join('');
  h+=ex.filter(e=>!e.base).map(e=>item(r.id,e.id,extraDef(e))).join('');
  return h;
}
const SC_LAV=SC.filter(c=>!['Flexible','Douchette','Inverseur'].includes(c));
const sanItem=(k,n,cols,extra,roomId)=>{cols=cols||SC;const display=S.v[k+'nm']||n;return `<div class="it${S.v[k+'s']?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupsan" data-r="${roomId||''}" title="Dupliquer juste en dessous">+</button>${extra||''}</div><div class="g"><label class="f">Revêtement${sel(k+'r',REV)}</label><label class="f">État${sel(k+'s',SS,true)}</label>${cols.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${ob(k)}</div>`};
const san=id=>{
  let h='<h3>Sanitaires</h3>';
  SN.forEach((n,i)=>{
    h+=sanItem('sn'+id+'.'+i+'.',n,null,'',id);
  });
  (S.san[id]||[]).forEach(eid=>{h+=sanItem('sn'+id+'.x'+eid+'.','Lavabo',null,`<button class="mini d" data-act="delsan" data-r="${id}" data-id="${eid}" title="Retirer">×</button>`,id)});
  return h;
};
const wcCard=id=>{const k='wcg'+id+'.',filled=WCF.some((c,j)=>S.v[k+j]);const display=S.v[k+'nm']||'WC';return `<div class="it${filled?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupwc" data-r="${id}" title="Dupliquer le bloc WC">+</button></div><div class="g">${WCF.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${ob(k)}</div>`};
const meters=()=>`<h3>Compteurs</h3>`+S.cp.map(c=>{const k='cp'+c.id,l=MT[c.t],f=(s,t)=>`<label class="f">${t}<input data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  const svc=`<div class="seg"><span>État</span><button class="c${S.v[k+'svc']==='En service'?' on':''}" data-k="${k}svc" data-v="En service">En service</button><button class="c${S.v[k+'svc']==='Coupé(e)'?' on':''}" data-k="${k}svc" data-v="Coupé(e)">Coupé(e)</button></div>`;
  return `<div class="it"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-cpname="${c.id}" value="${esc(c.t)}"><button class="mini" data-act="dupcp" data-r="${c.id}" title="Dupliquer juste en dessous">+</button>${c.orig?'':`<button class="btn d sm" data-act="delcp" data-r="${c.id}">Retirer</button>`}</div><div class="g">${f('n','N° compteur')}${f('e','Emplacement')}${f('a',l[0])}${l[1]?f('b',l[1]):''}</div>${svc}<label class="f">Observations<textarea class="ob" rows="1" data-k="${k}obs" placeholder="Observations">${esc(S.v[k+'obs']||'')}</textarea></label></div>`}).join('')+`<div class="act"><select id="nc" style="width:auto">${Object.keys(MT).map(t=>`<option>${t}</option>`).join('')}</select><button class="btn sm" data-act="addcp">Ajouter un compteur</button></div>`;
const ivPh=id=>`<div class="ph" id="phs-${id}">${phView(id)}</div><p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc((S.ph[id]&&S.ph[id].length)?(S.ph[id].length+' photo'+(S.ph[id].length>1?'s':'')):'')}</p><div class="act"><label class="btn sm">Photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label></div>`;
const ivRow=r=>{const k='iv'+r.id,f=(s,l)=>`<button class="c${S.v[k+s]?' on':''}" data-k="${k+s}" data-t="1">${l}</button>`,
  n=(s,l,x='')=>`<label class="f">${l}<input ${x} data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  return `<div class="it"><div class="g">${n('p','Pièce','list="dp"')}${n('d','Description','list="dd"')}${n('n','Nbre','type="number" min="0" inputmode="numeric"')}<label class="f">État${sel(k+'s',SS)}</label><label class="f">Aspect${sel(k+'a',SS)}</label></div>${ob(k)}${ivPh('iv'+r.id)}<div class="row">${isSortant()?f('1','1 · À réparer'):''}${isSortant()?f('2','2 · À nettoyer'):''}<button class="btn d sm" data-act="deliv" data-r="${r.id}">Supprimer</button></div></div>`};
const photoBlock=(id,title)=>{
  const st=phStats();
  const localN=(S.ph[id]||[]).length;
  const localLab=localN?(localN+' photo'+(localN>1?'s':'')+(st.n>localN?' · total EDL : '+st.label:'')):(st.n?'Total EDL : '+st.label:'');
  const warn=storageHealth();
  const warnHtml=warn.level==='hard'?`<p class="lg" style="color:var(--hst);font-weight:600">${esc(warn.msg)}</p>`:(warn.level==='warn'?`<p class="lg" style="color:var(--eu)">${esc(warn.msg)}</p>`:'');
  const exportBtn=localN?`<button type="button" class="btn sm" data-act="exportPh" data-r="${id}">Exporter les photos</button>`:'';
  const empty=localN?'':`<p class="empty-hint">Aucune photo pour le moment. Utilise l’appareil photo ou la galerie — tu pourras ajouter une légende sous chaque cliché.</p>`;
  return `<h3>${title||'Photos'}</h3><div class="ph" id="phs">${phView(id)}</div>${empty}<p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc(localLab)}</p>${warnHtml}<div class="act ph-actions"><label class="btn sm">Prendre une photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label>${exportBtn}</div>`;
};
function dynList(arr,tag,extra,ph){
  return arr.map(o=>{const k=tag+o.id+'.';return `<div class="it"><div class="hd"><input style="font-weight:600;border:0;background:none;padding:2px" placeholder="${tag==='kl'?'Type de clé (ex. clé plate, badge…)':''}" data-nmid="${o.id}" data-nmtag="${tag}" value="${esc(o.n)}"><button class="mini" data-act="dup${tag}" data-r="${o.id}" title="Dupliquer juste en dessous">+</button>${o.orig?'':`<button class="btn d sm" data-act="del${tag}" data-r="${o.id}">Retirer</button>`}</div>${extra(k,o)}</div>`}).join('')
   +`<div class="act"><button class="btn sm" data-act="add${tag}">Ajouter</button></div>`;
}
function tabDone(id){
  if(S.rooms.some(x=>x.id===id))return !!S.v[id+'.done'];
  if(['gen','cpt','equi','inv','ann','cles','net','sig'].includes(id))return !!S.v[id+'.done'];
  return false;
}
function hasVal(v){
  if(v==null||v===''||v===false)return false;
  if(Array.isArray(v))return v.length>0;
  return true;
}
function isMetaKey(k){
  return k.startsWith('_show_')||k==='_cliEdit'||/\.done$/.test(k)||k.endsWith('nm');
}
function tabStarted(id){
  if(tabDone(id)||id==='cli'||id==='cat'||id==='cmp')return false;
  if(id==='gen'){
    if(S.v.sensE||S.v.sensS)return true;
    if(GENKEYS.some(k=>hasVal(S.v[k])))return true;
    if(hasVal(S.v.clientrep)||hasVal(S.v.entrep)||hasVal(S.v.sorrep))return true;
    if((S.locE||[]).some(o=>{const p='locE'+o.id+'.';return hasVal(S.v[p+'n'])||hasVal(S.v[p+'em'])||hasVal(S.v[p+'te']);}))return true;
    if((S.locS||[]).some(o=>{const p='locS'+o.id+'.';return hasVal(S.v[p+'n'])||hasVal(S.v[p+'em'])||hasVal(S.v[p+'te']);}))return true;
    return false;
  }
  if(id==='cpt')return S.cp.some(c=>{const k='cp'+c.id;return ['n','e','a','b','svc','obs'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.cpt&&S.ph.cpt.length);
  if(id==='equi')return CPTKEYS.some(k=>hasVal(S.v[k]))||hasVal(S.v.chfEnergieAutre)||hasVal(S.v.ecsModeAutre)||hasVal(S.v.ecsEnergie)||!!(S.ph.equi&&S.ph.equi.length);
  if(id==='inv')return S.iv.some(r=>{const k='iv'+r.id;return ['p','d','s','a','b','n'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.inv&&S.ph.inv.length);
  if(id==='ann')return S.an.some(o=>{const k='an'+o.id+'.';return ['p','s','m','b','num'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.ann&&S.ph.ann.length);
  if(id==='cles')return total()>0||S.kl.some(o=>hasVal(S.v['kl'+o.id+'.b'])||hasVal(S.v['kl'+o.id+'.s']))||!!(S.ph.cles&&S.ph.cles.length);
  if(id==='net')return hasVal(S.v.net)||hasVal(S.v.netgb);
  if(id==='sig'){
    if(hasVal(S.v.dent)||hasVal(S.v.com))return true;
    if(SIG.some(([k])=>hasVal(S.v[k])||hasVal(S.v[k+'lock'])))return true;
    if(Object.keys(S.v).some(k=>/^(sgSx|sgEx)/.test(k)&&hasVal(S.v[k])))return true;
    return false;
  }
  if(id==='chif')return !!(S.chif&&S.chif.rooms&&S.chif.rooms.some(r=>r.lines&&r.lines.length));
  if(S.rooms.some(x=>x.id===id)){
    const pre=id+'.';
    if(Object.keys(S.v).some(k=>k.indexOf(pre)===0&&!isMetaKey(k)&&k!==id+'.done'&&hasVal(S.v[k])))return true;
    if(S.ph[id]&&S.ph[id].length)return true;
    if(S.x[id]&&S.x[id].length)return true;
    // Sanitaires / WC : valeurs réellement saisies
    if(Object.keys(S.v).some(k=>(k.indexOf('sn'+id+'.')===0||k.indexOf('wcs'+id+'.')===0||k.indexOf('wcg'+id+'.')===0)&&!isMetaKey(k)&&hasVal(S.v[k])))return true;
    if(S.san[id]&&S.san[id].length)return true;
    return false;
  }
  return Object.keys(S.v).some(k=>k.indexOf(id+'.')===0&&!isMetaKey(k)&&hasVal(S.v[k]))||!!(S.ph[id]&&S.ph[id].length);
}
function tabFilled(id){return tabDone(id)||tabStarted(id)}
function allTabEntries(){
  const t=[['gen','Général'],['cpt','Compteurs'],['equi','Équipements'],...S.rooms.map(r=>[r.id,r.n||'Pièce']),['inv','Inventaire'],['ann','Annexes'],['cles','Clés']];
  if(isSortant())t.push(['net','Nettoyage']);
  if(S.baseline){t.push(['chif','Chiffrage']);}
  t.push(['sig','Signatures']);
  return t;
}
function incompleteTabs(){
  return allTabEntries().filter(([id])=>tabStarted(id)&&!tabDone(id)).map(([,l])=>l);
}
/** Contrôles de cohérence avant export / partage / clôture */
function coherenceIssues(){
  const issues=[];
  const add=(sev,msg)=>issues.push({sev,msg});
  // --- Général ---
  if(!S.v.sensE&&!S.v.sensS)add('warn','Type d’état des lieux (entrant / sortant) non indiqué');
  if(!hasVal(S.v.adr))add('warn','Adresse du logement manquante');
  if(!hasVal(S.v.date))add('warn','Date manquante');
  if(!hasVal(S.v.client))add('warn','Client non renseigné');
  if(!hasVal(S.v.rdv))add('warn','N° RDV manquant');
  if(S.v.sensS&&!hasVal(S.v.sor)&&!(S.locS||[]).some(o=>hasVal(S.v['locS'+o.id+'.n'])))
    add('warn','Locataire sortant non renseigné');
  if(S.v.sensE&&!hasVal(S.v.ent)&&!(S.locE||[]).some(o=>hasVal(S.v['locE'+o.id+'.n'])))
    add('warn','Locataire entrant non renseigné');
  // --- Compteurs ---
  (S.cp||[]).forEach(c=>{
    const k='cp'+c.id;
    const labeled=hasVal(S.v[k+'n'])||hasVal(S.v[k+'e'])||hasVal(S.v[k+'a'])||hasVal(S.v[k+'b'])||hasVal(S.v[k+'svc']);
    if(!labeled)return;
    if(!hasVal(S.v[k+'a'])&&!hasVal(S.v[k+'b']))add('err','Compteur « '+(c.t||'?')+' » : index non renseigné');
    if(!hasVal(S.v[k+'svc']))add('warn','Compteur « '+(c.t||'?')+' » : En service / Coupé(e) non indiqué');
  });
  // --- Pièces ---
  (S.rooms||[]).forEach(r=>{
    if(!tabDone(r.id)&&!tabStarted(r.id))return;
    const pre=r.id+'.';
    const hasEtat=Object.keys(S.v).some(k=>k.indexOf(pre)===0&&/s$/.test(k)&&k!==r.id+'.done'&&hasVal(S.v[k]));
    const hasSan=Object.keys(S.v).some(k=>(k.indexOf('sn'+r.id+'.')===0||k.indexOf('wcs'+r.id+'.')===0||k.indexOf('wcg'+r.id+'.')===0)&&hasVal(S.v[k]));
    const hasPh=!!(S.ph[r.id]&&S.ph[r.id].length);
    if(tabDone(r.id)&&!hasEtat&&!hasSan&&!hasPh)
      add('err','Pièce « '+(r.n||r.id)+' » marquée terminée sans aucun état ni photo');
  });
  // --- Onglets commencés non terminés ---
  incompleteTabs().forEach(n=>add('warn','Onglet « '+n+' » commencé mais non marqué terminé'));
  // --- Signatures ---
  if(!hasVal(S.v.sgX))add('err','Signature de l’expert manquante');
  const hasSorSig=hasVal(S.v.sgS)||Object.keys(S.v).some(k=>/^sgSx/.test(k)&&hasVal(S.v[k]));
  const hasEntSig=hasVal(S.v.sgE)||Object.keys(S.v).some(k=>/^sgEx/.test(k)&&hasVal(S.v[k]));
  if(S.v.sensS&&!hasSorSig)add('err','Signature du locataire sortant manquante');
  if(S.v.sensE&&!hasEntSig)add('err','Signature du locataire entrant manquante');
  return issues;
}
function confirmIfIncomplete(actionLabel,proceed){
  const issues=coherenceIssues();
  if(!issues.length){proceed();return}
  const errs=issues.filter(x=>x.sev==='err');
  const warns=issues.filter(x=>x.sev==='warn');
  const li=x=>`<li style="margin:4px 0">${esc(x.msg)}</li>`;
  let body='';
  if(errs.length)body+=`<p class="lg" style="margin:0 0 6px;color:var(--hs);font-weight:600">À corriger de préférence :</p><ul style="margin:0 0 12px;padding-left:20px">${errs.map(li).join('')}</ul>`;
  if(warns.length)body+=`<p class="lg" style="margin:0 0 6px">Points d’attention :</p><ul style="margin:0 0 12px;padding-left:20px">${warns.map(li).join('')}</ul>`;
  showModal(`<h3 style="margin:0 0 10px">Contrôle avant ${esc(actionLabel)}</h3>
    ${body}
    <p class="lg" style="margin:0 0 14px">Vous pouvez corriger ces points ou continuer quand même.</p>
    <div class="act" style="margin:0">
      <button class="btn sm" data-act="modalcancel">Corriger</button>
      <button class="btn p sm" data-act="modalok">Continuer quand même</button>
    </div>`);
  window._modalOk=proceed;
}
function idBlock(){
  if(!S.baseline)return '';
  const bv=S.baseline.v||{};
  const fmtDate=d=>{if(!d)return '—';const dt=new Date(d);return isNaN(dt)?'—':dt.toLocaleDateString('fr-FR')};
  const dEntree=S.v.dent,dSortie=S.v.date;
  let duree='—';
  const a=new Date(dEntree),b=new Date(dSortie);
  if(dEntree&&dSortie&&!isNaN(a)&&!isNaN(b)&&b>=a){
    let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
    if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate();}
    if(m<0){y--;m+=12;}
    const parts=[];if(y)parts.push(y+' an'+(y>1?'s':''));if(m)parts.push(m+' mois');if(d||!parts.length)parts.push(d+' jour'+(d>1?'s':''));
    duree=parts.join(', ');
  }
  const row=(l,v)=>`<div class="f"><span>${esc(l)}</span><div style="color:var(--ink);font-size:15px">${esc(v||'—')}</div></div>`;
  const stat=(l,v)=>`<div style="background:#eaf6ee;color:#17252d;border-radius:10px;padding:8px 12px;text-align:center;flex:1;min-width:110px"><div style="font-size:11px;color:#5d6d76">${esc(l)}</div><div style="font-weight:700;font-size:15px">${esc(v)}</div></div>`;
  return `<div class="it"><div class="g">
      ${row('Client',S.v.client)}${row('E-mail client',S.v.cliente)}${row('Téléphone client',S.v.clientte)}
      ${row('N° RDV entrée',bv.rdv)}${row('N° RDV sortie',S.v.rdv)}
      ${row('Adresse du logement',S.v.adr)}${row('Type de logement',S.v.typ)}${row('Inventaire',S.v.inv||'—')}${bv.inv&&bv.inv!==S.v.inv?row('Inventaire (entrée)',bv.inv):''}
      ${row('Locataire',S.v.sor)}${row('Nouvelle adresse',S.v.nadr)}
    </div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px">
      ${stat('Date d’entrée',fmtDate(dEntree))}${stat('Date de sortie',fmtDate(dSortie))}${stat('Durée d’occupation',duree)}
    </div>`;
}
function compareList(){
  if(!S.baseline)return [];
  const bv=S.baseline.v||{};
  const SEV={NF:0,BE:1,EU:2,ME:3,HS:4};
  const out=[];
  const add=(roomLabel,name,sk,obsKey,flagBase)=>{
    const s1=bv[sk],s2=S.v[sk];
    const flag1=flagBase?!!S.v[flagBase+'1']:false,flag2=flagBase?!!S.v[flagBase+'2']:false;
    const t1=flagBase?(parseInt(bv[flagBase+'t'])||0):0;
    const t2=flagBase?(parseInt(S.v[flagBase+'t'])||0):0;
    const trchDiff=Math.max(0,t2-t1);
    if(!s1&&!s2&&!flag1&&!flag2&&trchDiff<=0)return;
    let status='same';
    if(s1!==s2){
      if(SEV[s1]!==undefined&&SEV[s2]!==undefined)status=SEV[s2]>SEV[s1]?'deg':(SEV[s2]<SEV[s1]?'better':'same');
      else status='diff';
    }
    if(flag1||flag2)status='deg';
    if(trchDiff>0)status='deg';
    out.push({roomLabel,name,sk,obsKey,s1,s2,status,flag1,flag2,trch1:t1,trch2:t2,trchDiff,flagBase:flagBase||null});
  };
  S.rooms.forEach(r=>{
    const ex=S.x[r.id]||[];
    TPL[r.t].i.forEach((x,i)=>{const k=r.id+'.t'+i;add(r.n,x[0],k+'s',k+'b',k)});
    ex.forEach(e=>{const k=r.id+'.'+e.id;add(r.n,e.n,k+'s',k+'b',k)});
    if(r.t==='sdb'){SN.forEach((n,i)=>{const k='sn'+r.id+'.'+i+'.';add(r.n,n,k+'s',k+'b')});(S.san[r.id]||[]).forEach(eid=>{const k='sn'+r.id+'.x'+eid+'.';add(r.n,'Lavabo',k+'s',k+'b')})}
    if(r.t==='wc'){const kg='wcg'+r.id+'.';WCF.forEach((c,j)=>add(r.n,c,kg+j,null));const ks='wcs'+r.id+'.';add(r.n,'Lave-main',ks+'s',ks+'b')}
  });
  const bIv=S.baseline.iv||[];
  S.iv.forEach(cur=>{
    const base=bIv.find(b=>b.id===cur.id);
    const k='iv'+cur.id,ks=k+'s',kn=k+'n',ka=k+'a';
    let status='same',s1='—',s2='—';const detail=[];
    if(base){
      const n1=parseInt(bv[kn])||0,n2=parseInt(S.v[kn])||0,st1=bv[ks],st2=S.v[ks];
      if(n2<n1)status='deg';
      else if(st1!==st2){
        if(SEV[st1]!==undefined&&SEV[st2]!==undefined)status=SEV[st2]>SEV[st1]?'deg':(SEV[st2]<SEV[st1]?'better':'same');
        else status='diff';
      }
      if(n2!==n1)detail.push('Nb '+n1+' → '+n2);
      if(st1!==st2)detail.push('État '+(st1||'—')+' → '+(st2||'—'));
      s1=String(n1);s2=String(n2);
    }
    const aspect=S.v[ka],aspectBad=aspect==='ME'||aspect==='HS';
    const flag1=!!S.v[k+'1'],flag2=!!S.v[k+'2'];
    if((aspectBad||flag1||flag2)&&status==='same')status='deg';
    if(status==='same'&&!aspectBad&&!flag1&&!flag2)return;
    if(aspectBad)detail.push('Aspect '+aspect);
    const label=S.v[k+'d']||(base&&bv[k+'d'])||'Objet';
    out.push({roomLabel:'Inventaire',name:label+(detail.length?' — '+detail.join(', '):''),sk:k+'.qtydeg',obsKey:k+'b',s1,s2,status,flag1,flag2});
  });
  const bKl=S.baseline.kl||[];
  S.kl.forEach(cur=>{
    const base=bKl.find(b=>b.id===cur.id);if(!base)return;
    const k='kl'+cur.id+'.',q1=parseInt(bv[k+'q'])||0,q2=parseInt(S.v[k+'q'])||0;
    if(q2<q1)out.push({roomLabel:'Clés',name:(cur.n||'Clé')+' — quantité '+q1+' → '+q2,sk:k+'qtydeg',obsKey:null,s1:String(q1),s2:String(q2),status:'deg',flag1:false,flag2:false});
    const s1=bv[k+'s'],s2=S.v[k+'s'];
    if(s1!==s2&&(SEV[s1]!==undefined||SEV[s2]!==undefined)){
      const st=SEV[s1]!==undefined&&SEV[s2]!==undefined?(SEV[s2]>SEV[s1]?'deg':(SEV[s2]<SEV[s1]?'better':'same')):'diff';
      if(st!=='same')out.push({roomLabel:'Clés',name:(cur.n||'Clé')+' — état',sk:k+'s',obsKey:null,s1,s2,status:st,flag1:false,flag2:false});
    }
  });
  if(S.v.net==='Moyen'||S.v.net==='Médiocre'){
    out.push({roomLabel:'Nettoyage général',name:'État du nettoyage à la sortie',sk:'netg_flag',obsKey:'netgb',s1:'—',s2:S.v.net,status:'deg',flag1:false,flag2:false});
  }
  return out;
}
function tabs(){
  const t=[['gen','Général'],['cli','Clients'],['lib','Mes EDL'],['cpt','Compteurs'],['equi','Équipements'],...S.rooms.map(r=>[r.id,r.n||'Pièce']),['inv','Inventaire'],['ann','Annexes'],['cles','Clés']];
  if(isSortant())t.push(['net','Nettoyage']);
  if(S.baseline){t.push(['cmp','Comparatif']);t.push(['chif','Chiffrage']);}
  t.push(['sig','Signatures']);
  t.push(['cat','Catalogue']);
  const nav=$('#tabs'),hadFocus=nav.contains(document.activeElement);
  nav.innerHTML=t.map(([k,l])=>{
    let cls='tb'+(S.tab===k?' on':''),st='';
    if(tabDone(k)){cls+=' done';st=' — terminé'}
    else if(tabStarted(k)){cls+=' started';st=' — commencé'}
    const on=S.tab===k;
    return `<button role="tab" id="tab-${esc(k)}" class="${cls}" data-tab="${k}" aria-selected="${on}" aria-controls="app" tabindex="${on?0:-1}" aria-label="${esc(l+st)}">${esc(l)}</button>`;
  }).join('');
  if(hadFocus){const b=document.getElementById('tab-'+S.tab);if(b)b.focus()}
  const app=$('#app');if(app)app.setAttribute('aria-labelledby','tab-'+S.tab);
}
const total=()=>S.kl.reduce((a,o)=>a+(parseInt(S.v['kl'+o.id+'.q'])||0),0);
function phCapGet(id,i){
  if(!S.phCap)return '';
  const bag=S.phCap[id];
  if(!bag||typeof bag!=='object')return '';
  const v=bag[i];
  if(v!=null&&v!=='')return String(v);
  const v2=bag[String(i)];
  return (v2!=null&&v2!=='')?String(v2):'';
}
function phCapSet(id,i,val){
  if(!S.phCap)S.phCap={};
  if(!S.phCap[id]||typeof S.phCap[id]!=='object')S.phCap[id]={};
  const k=String(i);
  if(val==null||String(val).trim()==='')delete S.phCap[id][k];
  else S.phCap[id][k]=String(val);
}

/* Suppression de photo : barre « Annuler » pendant 8 s */
let _undoPh=null,_undoTm=0;
function refreshPhBlock(r){
  const el=document.getElementById('phs-'+r)||$('#phs');if(el)el.innerHTML=phView(r);
  const stEl=document.getElementById('ph-stats-'+r);if(stEl)stEl.textContent=phStats().label;
}
function hideUndoPh(){clearTimeout(_undoTm);const b=document.getElementById('undoBar');if(b)b.hidden=true;_undoPh=null}
function showUndoPh(label){
  let b=document.getElementById('undoBar');
  if(!b){
    b=document.createElement('div');b.id='undoBar';b.setAttribute('role','status');
    b.innerHTML='<span id="undoTxt"></span><button type="button" class="btn p sm" id="undoBtn">Annuler</button>';
    document.body.appendChild(b);
    b.querySelector('#undoBtn').addEventListener('click',undoPhDelete);
  }
  b.querySelector('#undoTxt').textContent=label;b.hidden=false;
  clearTimeout(_undoTm);_undoTm=setTimeout(hideUndoPh,8000);
}
function undoPhDelete(){
  const u=_undoPh;if(!u)return;
  if(!Array.isArray(S.ph[u.r]))S.ph[u.r]=[];
  S.ph[u.r].splice(Math.min(u.i,S.ph[u.r].length),0,u.d);
  if(!S.phCap)S.phCap={};
  if(u.caps)S.phCap[u.r]=u.caps;else delete S.phCap[u.r];
  refreshPhBlock(u.r);savePh();save();hideUndoPh();
  msg('Photo restaurée','ok');
}
function phView(id){
  return (S.ph[id]||[]).map((d,i)=>{
    const cap=phCapGet(id,i);
    return `<div class="ph-card">
      <span class="ph-num">${i+1}</span>
      <img src="${d}" alt="Photo ${i+1}${cap?' — '+esc(cap):''}">
      <button type="button" class="ph-rm" data-act="rmph" data-r="${id}" data-i="${i}" aria-label="Supprimer la photo">×</button>
      <button type="button" data-act="saveph" data-r="${id}" data-i="${i}" class="ph-save" aria-label="Enregistrer dans la galerie" title="Enregistrer dans la galerie">↓</button>
      <input class="ph-cap" data-phcap="${id}" data-i="${i}" value="${esc(cap)}" placeholder="Légende (ex. fissure, trace…)" aria-label="Légende photo ${i+1}">
    </div>`;
  }).join('');
}
async function dataUrlToFile(dataUrl,name){
  const res=await fetch(dataUrl);const blob=await res.blob();
  return new File([blob],name,{type:blob.type||'image/jpeg'});
}
function phFigsHtml(id){
  const list=S.ph[id]||[];
  if(!list.length)return '';
  return '<div class="ph-figs">'+list.map((d,i)=>{
    const cap=phCapGet(id,i);
    return '<figure class="ph-fig"><img src="'+d+'" alt="Photo '+(i+1)+(cap?' — '+esc(cap):'')+'">'+(cap?'<figcaption>'+esc(cap)+'</figcaption>':'')+'</figure>';
  }).join('')+'</div>';
}
/** ZIP non compressé (suffisant pour JPEG déjà compressés) — export multi-photos mobile */
function zipStoreFiles(files){
  // files: [{name, u8:Uint8Array}]
  const enc=new TextEncoder();
  const parts=[];
  const central=[];
  let offset=0;
  const u16=n=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,n,true);return b};
  const u32=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n,true);return b};
  const concat=arrs=>{const n=arrs.reduce((s,a)=>s+a.length,0);const out=new Uint8Array(n);let o=0;arrs.forEach(a=>{out.set(a,o);o+=a.length});return out};
  files.forEach(f=>{
    const name=enc.encode(f.name);
    const data=f.u8;
    const local=concat([
      u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),
      u32(0),u32(data.length),u32(data.length),u16(name.length),u16(0),
      name,data
    ]);
    parts.push(local);
    central.push(concat([
      u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),
      u32(0),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),
      u32(0),u32(offset),name
    ]));
    offset+=local.length;
  });
  const centralBin=concat(central);
  const end=concat([
    u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),
    u32(centralBin.length),u32(offset),u16(0)
  ]);
  return concat([...parts,centralBin,end]);
}
async function dataUrlToU8(dataUrl){
  const res=await fetch(dataUrl);
  const buf=await res.arrayBuffer();
  return new Uint8Array(buf);
}
async function exportPhotosFor(id){
  const list=S.ph[id]||[];
  if(!list.length){msg('Aucune photo à exporter','warn');return}
  const safe=(s)=>String(s||'').trim().replace(/[\\/:*?"<>|]+/g,'_').replace(/\s+/g,' ').trim();
  const names=[];
  const files=[];
  for(let i=0;i<list.length;i++){
    const cap=phCapGet(id,i);
    const name='EDL_'+(S.v.rdv||'photo')+'_'+id+'_'+(i+1)+(cap?('_'+safe(cap).slice(0,30)):'')+'.jpg';
    names.push(name);
    try{
      const file=await dataUrlToFile(list[i],name);
      files.push(file);
    }catch(e){console.warn(e)}
  }
  if(!files.length){msg('Export impossible','err');return}
  // 1) Partage natif multi-fichiers (iOS / Android)
  try{
    if(navigator.canShare&&navigator.canShare({files})){
      await navigator.share({files,title:'Photos EDL',text:files.length+' photo(s) état des lieux'});
      msg(files.length+' photo(s) proposées — enregistre-les dans Photos / Fichiers');
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return;console.warn('share multi',e)}
  // 2) ZIP unique (évite le blocage « une seule photo » sur mobile)
  try{
    const entries=[];
    for(let i=0;i<list.length;i++){
      entries.push({name:names[i],u8:await dataUrlToU8(list[i])});
    }
    const zip=zipStoreFiles(entries);
    const blob=new Blob([zip],{type:'application/zip'});
    const zipName='EDL_'+(S.v.rdv||'photos')+'_'+id+'.zip';
    // Essayer share du zip
    try{
      const zfile=new File([blob],zipName,{type:'application/zip'});
      if(navigator.canShare&&navigator.canShare({files:[zfile]})){
        await navigator.share({files:[zfile],title:'Photos EDL',text:list.length+' photos (ZIP)'});
        msg('ZIP téléchargé — '+list.length+' photos');
        return;
      }
    }catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=zipName;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    msg('ZIP téléchargé ('+list.length+' photos)');
    return;
  }catch(e){console.warn('zip',e)}
  // 3) Secours : téléchargements séquentiels
  for(let i=0;i<list.length;i++){
    try{
      const a=document.createElement('a');
      a.href=list[i];a.download=names[i];
      document.body.appendChild(a);a.click();a.remove();
      await new Promise(r=>setTimeout(r,600));
    }catch(e){}
  }
  msg(list.length+' photo(s) téléchargée(s)');
}
async function savePhotoToDevice(dataUrl,filename){
  filename=filename||('EDL_photo_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.jpg');
  try{
    const file=await dataUrlToFile(dataUrl,filename);
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'Photo EDL',text:'Photo état des lieux'});
      msg('Photo proposée — choisis « Enregistrer l’image » ou Photos');
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return;}
  try{
    const a=document.createElement('a');
    a.href=dataUrl;a.download=filename;
    document.body.appendChild(a);a.click();a.remove();
    msg('Photo téléchargée — regarde dans Téléchargements / Galerie');
  }catch(e2){msg('Enregistrement impossible sur cet appareil','err')}
}
function render(){
  try{renderCore()}
  catch(e){console.error(e);msg('Erreur d’affichage — touche « Nouveau » si le formulaire reste bloqué');}
}
function renderCore(){
  tabs();const a=$('#app'),T=S.tab;let h='';
  if(T==='gen'){
    const sO=S.v.sensS&&!S.v.sensE,eO=S.v.sensE&&!S.v.sensS;
    const repField=(k,lab)=>{
      const open=!!(S.v[k]||S.v['_show_'+k]);
      if(!open)return `<div style="margin:4px 0 0"><button type="button" class="btn sm" data-act="showrep" data-k="${k}">+ Représentant(s) (société / association)</button></div>`;
      return `<label class="f" style="grid-column:1/-1">${esc(lab)}<input data-k="${k}" value="${esc(S.v[k]||'')}" placeholder="Nom(s) et prénom(s) du (des) représentant(s) présent(s)"></label>`;
    };
    h=`<h2>Constat d’état des lieux</h2>`;
    // Type d'état des lieux + inventaire
    h+=`<div class="it"><div class="hd"><b>Type d’état des lieux</b></div>
      <div class="seg"><button class="c${S.v.sensE?' on':''}" data-k="sensE" data-t="1">Entrant</button><button class="c${S.v.sensS?' on':''}" data-k="sensS" data-t="1">Sortant</button></div>
      <div class="g" style="margin-top:8px">${fld(['inv','Inventaire',['À établir','À contrôler','À ignorer','Vide']])}</div>
    </div>`;
    // Client
    h+=`<div class="it"><div class="hd"><b>Client</b></div><div class="g">
      ${fld(['statut','Statut',['Professionnel de l’immobilier','Bailleur social','Propriétaire bailleur','Locataire']])}
      ${fld(['client','Client'])}${fld(['cliente','E-mail client'])}${fld(['clientte','Téléphone client'])}
      ${fld(['cadr','Adresse du client'])}${fld(['ccp','Code postal'])}${fld(['cville','Ville'])}
    </div>`;
    if(CLIENTS.length){
      h+=`<div class="act" style="margin-top:8px"><select id="cliPickGen" style="flex:1;min-width:160px"><option value="">— Depuis le répertoire —</option>${CLIENTS.map(c=>`<option value="${c.id}">${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</option>`).join('')}</select>
        <button class="btn p sm" data-act="cliPickUseGen">Remplir</button>
        <button class="btn sm" data-act="gotoCli">Gérer</button></div>`;
    }else{
      h+=`<div class="act" style="margin-top:8px"><button class="btn sm" data-act="gotoCli">Ouvrir le répertoire clients</button></div>`;
    }
    h+=repField('clientrep','Représentant(s)')+`</div>`;
    // Rendez-vous (+ adresse logement en dessous)
    h+=`<div class="it"><div class="hd"><b>Rendez-vous</b></div>
      <div class="g">${fld(['rdv','N° RDV'])}${fld(['date','Date','date'])}${fld(['heure','Heure','time'])}</div>
      <div class="g" style="margin-top:8px">${fld(['adr','Adresse du logement'])}${fld(['cp','Code postal'])}${fld(['ville','Ville'])}</div>
    </div>`;
    // Type de bien
    h+=`<div class="it"><div class="hd"><b>Type de bien</b></div><div class="g">
      ${fld(['meub','Type de bien',['Résidentiel','Professionnel','Annexe','Agricole','Terrain']])}
      ${fld(['sousType','Catégorie'])}${fld(['prop','Nom du propriétaire'])}${fld(['typ','Type (T2, T3…)'])}
      ${fld(['etage','Étage'])}${fld(['digi','Digicode'])}${fld(['hp','H/plafond'])}
    </div></div>`;
    // Locataires
    if(!sO){
      h+=`<div class="it"><div class="hd"><b>Locataire entrant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button></span></div><div class="g">${[['ent','Nom'],['entem','E-mail'],['entte','Téléphone']].map(fld).join('')}</div>${repField('entrep','Représentant(s)')}</div>`;
      (S.locE||[]).forEach((o,i)=>{
        const p='locE'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire entrant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button><button class="mini d" data-act="delloc" data-side="E" data-id="${o.id}" title="Retirer">×</button></span></div><div class="g"><label class="f">Nom<input data-k="${p}n" value="${esc(S.v[p+'n']||'')}"></label><label class="f">E-mail<input data-k="${p}em" value="${esc(S.v[p+'em']||'')}"></label><label class="f">Téléphone<input data-k="${p}te" value="${esc(S.v[p+'te']||'')}"></label></div>${repField(p+'rep','Représentant(s)')}</div>`;
      });
    }
    if(!eO){
      h+=`<div class="it"><div class="hd"><b>Locataire sortant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button></span></div>
        <div class="g">${[['sor','Nom'],['sorem','E-mail'],['sorte','Téléphone']].map(fld).join('')}</div>
        <div class="g" style="margin-top:8px">${[['nadr','Nouvelle adresse'],['ncp','Code postal'],['nville','Ville']].map(fld).join('')}</div>
        ${repField('sorrep','Représentant(s)')}</div>`;
      (S.locS||[]).forEach((o,i)=>{
        const p='locS'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire sortant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button><button class="mini d" data-act="delloc" data-side="S" data-id="${o.id}" title="Retirer">×</button></span></div>
          <div class="g"><label class="f">Nom<input data-k="${p}n" value="${esc(S.v[p+'n']||'')}"></label><label class="f">E-mail<input data-k="${p}em" value="${esc(S.v[p+'em']||'')}"></label><label class="f">Téléphone<input data-k="${p}te" value="${esc(S.v[p+'te']||'')}"></label></div>
          <div class="g" style="margin-top:8px"><label class="f">Nouvelle adresse<input data-k="${p}nadr" value="${esc(S.v[p+'nadr']||'')}"></label><label class="f">Code postal<input data-k="${p}ncp" value="${esc(S.v[p+'ncp']||'')}"></label><label class="f">Ville<input data-k="${p}nville" value="${esc(S.v[p+'nville']||'')}"></label></div>
          ${repField(p+'rep','Représentant(s)')}</div>`;
      });
    }
    h+=contactsBlock();
    h+=`<div class="act"><button class="btn ${S.v['gen.done']?'p':''} sm" data-act="donebtn" data-r="gen">${S.v['gen.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  }
  else if(T==='cli')h=renderClients();
  else if(T==='lib')h=renderLib();
  else if(T==='cpt')h=`<h2>Compteurs</h2>${meters()}${photoBlock('cpt')}<div class="act"><button class="btn ${S.v['cpt.done']?'p':''} sm" data-act="donebtn" data-r="cpt">${S.v['cpt.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='equi')h=renderEqui();
  else if(T==='ann')h=`<h2>Annexes</h2>${dynList(S.an,'an',(k,o)=>`<div class="g">${['Cave','Garage','Grenier'].includes(o.n)?`<label class="f">N°<input data-k="${k}num" value="${esc(S.v[k+'num']||'')}"></label>`:''}<label class="f">Porte${sel(k+'p',SS)}</label><label class="f">Serrure${sel(k+'s',SS)}</label><label class="f">m³ à vider<input data-k="${k}m" value="${esc(S.v[k+'m']||'')}"></label></div>${ob(k)}`)}${photoBlock('ann')}<div class="act"><button class="btn ${S.v['ann.done']?'p':''} sm" data-act="donebtn" data-r="ann">${S.v['ann.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='cles')h=`<h2>Clés remises</h2>${dynList(S.kl,'kl',(k,o)=>{
  const special=['Émetteur','Clé magnétique'].includes(o.n);
  if(special){
    return `<div class="g"><label class="f" style="max-width:90px">Quantité<input type="number" min="0" max="999" inputmode="numeric" data-k="${k}q" value="${esc(S.v[k+'q']||'')}"></label><label class="f">État${sel(k+'s',SS)}</label></div><label class="f">Observations<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea></label>`;
  }
  return `<div class="g" style="grid-template-columns:90px 1fr;align-items:start"><label class="f">Quantité<input type="number" min="0" max="999" inputmode="numeric" data-k="${k}q" value="${esc(S.v[k+'q']||'')}"></label><label class="f">Observations<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea></label></div>`;
})}<p><b>Total clés : <span id="tot">${total()}</span></b></p><h3>Observations générales</h3>${ob('clesg')}${photoBlock('cles')}<div class="act"><button class="btn ${S.v['cles.done']?'p':''} sm" data-act="donebtn" data-r="cles">${S.v['cles.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='net')h=`<h2>Nettoyage général</h2><div class="row">${['Bon','Moyen','Médiocre'].map(o=>chip('net',o,o)).join('')}</div>${ob('netg')}<div class="act"><button class="btn ${S.v['net.done']?'p':''} sm" data-act="donebtn" data-r="net">${S.v['net.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='chif'){h=renderChif()}
  else if(T==='cat'){h=renderCat()}
  else if(T==='cmp'){
    const list=compareList();
    const counts={deg:0,better:0,same:0,diff:0};
    list.forEach(x=>counts[x.status]++);
    const shown=list.filter(x=>cmpShowAll||x.status!=='same');
    let total=0;
    const rows=shown.map(x=>{
      const lab=x.status==='deg'?'Dégradation':x.status==='better'?'Amélioration':x.status==='diff'?'Écart':'Identique';
      let extra='';
      if(x.status==='deg'){
        const ik=x.sk+'imp',ck=x.sk+'cout',imp=!!S.v[ik];
        if(imp)total+=parseFloat(S.v[ck])||0;
        extra=`<div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:6px;width:auto"><input type="checkbox" data-act="impchk" data-k="${ik}" ${imp?'checked':''}> Imputable au locataire</label><label class="f" style="width:140px">Coût estimé (€)<input type="number" min="0" step="0.01" inputmode="decimal" data-k="${ck}" value="${esc(S.v[ck]||'')}"></label></div>`;
      }
      const flagBadges=`${x.flag1?'<span class="badge deg">1 · À réparer</span>':''}${x.flag2?'<span class="badge deg">2 · À nettoyer</span>':''}${x.trchDiff>0?'<span class="badge deg">TrCh +'+x.trchDiff+'</span>':''}`;
      const bv=(S.baseline&&S.baseline.v)||{};
      const obsIn=x.obsKey?(bv[x.obsKey]||''):'';
      const obsOut=x.obsKey?(S.v[x.obsKey]||''):'';
      let obs='';
      if(obsIn||obsOut){
        obs='<div class="g" style="margin-top:6px">';
        obs+=`<label class="f">Obs. entrée<textarea disabled rows="2" style="resize:none;min-height:38px">${esc(obsIn||'—')}</textarea></label>`;
        obs+=`<label class="f">Obs. sortie<textarea disabled rows="2" style="resize:none;min-height:38px">${esc(obsOut||'—')}</textarea></label>`;
        obs+='</div>';
      }
      const trchRow=x.trchDiff>0?`<div class="g"><label class="f">TrCh entrée<input disabled value="${esc(String(x.trch1??0))}"></label><label class="f">TrCh sortie<input disabled value="${esc(String(x.trch2??0))}"></label><label class="f">Écart TrCh<input disabled value="+${esc(String(x.trchDiff))}"></label></div>`:'';
      return `<div class="it"><div class="hd"><b>${esc(x.roomLabel)} — ${esc(x.name)}</b><span class="badge ${x.status}">${lab}</span>${flagBadges}</div><div class="g"><label class="f">Entrée<input disabled value="${esc(x.s1||'—')}"></label><label class="f">Sortie<input disabled value="${esc(x.s2||'—')}"></label></div>${trchRow}${extra}${obs}</div>`;
    }).join('');
    h=`<h2>Comparatif entrée / sortie</h2>
    ${idBlock()}
    <div class="sum"><span class="sc" style="background:#fbe4e6">${counts.deg} dégradé(s)</span><span class="sc" style="background:#e8f5ec">${counts.better} amélioré(s)/nettoyé(s)</span><span class="sc" style="background:#eef1f2">${counts.same+counts.diff} identique(s)</span></div>
    <div class="act"><button class="btn sm" data-act="cmpToggle">${cmpShowAll?'Afficher seulement les écarts':'Afficher tout'}</button><button class="btn sm" data-act="cmpCheckAll">Cocher tout</button><label class="btn sm">Comparer avec un autre fichier<input type="file" accept="application/json" hidden id="cmpFile"></label><button class="btn d sm" data-act="cmpClear">Effacer la référence</button></div>
    ${rows||'<p class="lg">Aucun écart à afficher.</p>'}
    <h3 class="strong">Total imputable au locataire : ${total.toFixed(2).replace('.',',')} €</h3>
    <div class="act"><button class="btn p sm" data-act="goChif">Générer le chiffrage →</button><button class="btn sm" data-act="expDecompte">Exporter le décompte</button><button class="btn sm" data-act="chifCheckAllDeg">Cocher toutes les dégradations</button></div>
    <p class="lg"><b>Parcours :</b> 1) coche « Imputable au locataire » sur les postes concernés · 2) génère le chiffrage · 3) valide les suggestions catalogue. Les écarts TrCh (trous de chevilles) sont repris automatiquement.</p>`;
  }
  else if(T==='inv')h=`<h2>Inventaire du mobilier</h2><div class="g">${fld(['ive','Entrée',['Établissement','Contrôle']])}${fld(['ivs','Sortie',['Établissement','Contrôle']])}</div><datalist id="dp">${S.rooms.map(r=>`<option value="${esc(r.n)}">`).join('')}</datalist><datalist id="dd">${DD.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>${S.iv.map(ivRow).join('')}<div class="act"><button class="btn p sm" data-act="addiv">Ajouter un objet</button></div>${photoBlock('inv','Photos mobilier')}<div class="act"><button class="btn ${S.v['inv.done']?'p':''} sm" data-act="donebtn" data-r="inv">${S.v['inv.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='sig'){
    const sO=S.v.sensS&&!S.v.sensE,eO=S.v.sensE&&!S.v.sensS;
    const blk=(k,l,defaultName,repKey)=>{
      const locked=!!S.v[k+'lock'];
      const nameVal=S.v[k+'n']??defaultName??'';
      const adrFld=k==='sgX'?`<label class="f">Adresse postale<input data-k="${k}adr" value="${esc(S.v[k+'adr']||'485, chemin Thomas Garbies 06610 La Gaude')}"></label><label class="f">N° SIRET<input data-k="${k}siret" value="${esc(S.v[k+'siret']||'518 242 540 000 46')}"></label>`:'';
      const finFld=k==='sgX'?`<label class="f">Heure de fin<input data-k="heurefin" type="time" value="${esc(S.v.heurefin||'')}"></label>`:'';
      let repFld='';
      if(repKey){
        const rep=S.v[repKey]||'';
        repFld=rep?`<div class="lg" style="margin:2px 0 8px">Représentant(s) : <strong>${esc(rep)}</strong></div>`:`<label class="f">Représentant(s)<input data-k="${repKey}" value="${esc(S.v[repKey]||'')}" placeholder="Si société / association"></label>`;
      }
      return `<div class="it"><div class="hd"><b>${esc(l)}</b></div><label class="f">Nom<input data-k="${k}n" value="${esc(nameVal)}"></label>${repFld}${adrFld}<div class="lg" style="margin:8px 0 4px;font-weight:600">Signature</div><canvas class="sg${locked?' locked':''}" data-k="${k}"${locked?' style="pointer-events:none"':''}></canvas><div class="act">${locked?`<span class="lg">✓ Signature validée</span><button class="btn sm" data-act="unlock" data-k="${k}">Modifier</button>`:`<button class="btn sm" data-act="clr" data-k="${k}">Effacer</button><button class="btn p sm" data-act="lock" data-k="${k}">Valider la signature</button>`}</div>${finFld}</div>`;
    };
    h=`<h2>Signatures</h2>`;
    // Locataires sortants (principal + extras)
    if(!eO){
      h+=blk('sgS','Locataire sortant / représentant',S.v.sor||'','sorrep');
      (S.locS||[]).forEach((o,i)=>{
        const p='locS'+o.id+'.';
        h+=blk('sgSx'+o.id,'Locataire sortant '+(i+2)+' / représentant',S.v[p+'n']||'',p+'rep');
      });
    }
    if(S.v.sensS)h+=`<div class="it"><div class="hd"><b>Commentaire / date d’entrée</b></div><div class="g">${fld(['dent','Date d’entrée dans le logement','date'])}</div><label class="f">Commentaire du locataire<textarea rows="4" data-k="com">${esc(S.v.com||'')}</textarea></label></div>`;
    // Locataires entrants (principal + extras)
    if(!sO){
      h+=blk('sgE','Locataire entrant / représentant',S.v.ent||'','entrep');
      (S.locE||[]).forEach((o,i)=>{
        const p='locE'+o.id+'.';
        h+=blk('sgEx'+o.id,'Locataire entrant '+(i+2)+' / représentant',S.v[p+'n']||'',p+'rep');
      });
    }
    h+=blk('sgP','Propriétaire',S.v.client||'','clientrep');
    h+=blk('sgX','Expert EDL 06 IMMO',S.v.sgXn||'ARMANA Frédéric','');
    h+=`<div class="act done-act"><button class="btn ${S.v['sig.done']?'p':''} sm done-btn" data-act="donebtn" data-r="sig">${S.v['sig.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  }
  else{
    const r=S.rooms.find(x=>x.id===T);if(!r){S.tab='gen';return render()}
    h=`<label class="f">Nom de la pièce<input data-rn="${r.id}" value="${esc(r.n)}"></label>`;
    if(r.t==='balcon')h+=`<label class="f">Pièce associée${sel(r.id+'.assoc',S.rooms.filter(x=>x.id!==r.id).map(x=>x.n))}</label>`;
    h+=`<p class="lg">NV non vérifié · NF neuf · BE bon état · EU état d’usage · ME mauvais état · HS hors service ${isSortant()?'· 1 à changer/réparer · 2 à nettoyer':''}</p>`;
    h+=roomItems(r);
    if(r.t!=='sdb'&&r.t!=='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    if(r.t==='sdb')h+=san(r.id)+wcCard(r.id);
    if(r.t==='wc'){
      h+=wcCard(r.id);
      h+=sanItem('wcs'+r.id+'.','Lave-main',SC_LAV,'',r.id);
      (S.san[r.id]||[]).forEach(eid=>{h+=sanItem('sn'+r.id+'.x'+eid+'.','Lave-main',SC_LAV,`<button class="mini d" data-act="delsan" data-r="${r.id}" data-id="${eid}" title="Retirer">×</button>`,r.id)});
    }
    if(r.t==='sdb'||r.t==='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    h+=photoBlock(r.id);
    h+=`<div class="act"><button class="btn ${S.v[r.id+'.done']?'p':''} sm" data-act="donebtn" data-r="${r.id}">${S.v[r.id+'.done']?'✓ Pièce terminée':'Marquer la pièce comme terminée'}</button></div>`;
    h+=`<h3>Ajouter une pièce</h3><div class="act"><select id="nt" style="width:auto">${Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('')}</select><button class="btn sm" data-act="add">Ajouter</button><button class="btn d sm" data-act="del" data-r="${r.id}">Supprimer cette pièce</button></div>`;
  }
  a.innerHTML=h;
  a.querySelectorAll('textarea.ob').forEach(grow);
  if(T==='sig')sigInit();
}
document.addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');if(tb){S.tab=tb.dataset.tab;render();scrollTo(0,0);save();return}
  const b=e.target.closest('.c');
  if(b && !b.dataset.act){const k=b.dataset.k;
    if(b.dataset.t){S.v[k]=!S.v[k];b.classList.toggle('on',!!S.v[k]);if(k==='sensE'||k==='sensS')render()}
    else if(b.dataset.multi==='1'||MULTI_KEYS.has(k)){
      // Sélection multiple : bascule la valeur dans un tableau
      let arr=multiVal(k);
      const v=b.dataset.v;
      if(arr.includes(v))arr=arr.filter(x=>x!==v);
      else arr=[...arr,v];
      S.v[k]=arr.length?arr:undefined;
      b.parentElement.querySelectorAll('.c[data-v]').forEach(x=>x.classList.toggle('on',arr.includes(x.dataset.v)));
      if(S.tab==='equi'){render();save();return}
      save();return}
    else{const v=b.dataset.v;S.v[k]=S.v[k]===v?'':v;b.parentElement.querySelectorAll('.c[data-v]').forEach(x=>x.classList.toggle('on',S.v[k]===x.dataset.v));if(k==='meub'){const opts=SOUSTYPES[S.v.meub]||[];if(!opts.includes(S.v.sousType))delete S.v.sousType;render();save();return}
      // Re-render equipments tab when conditional chips change
      const equiCond=['chfType','chfEnergie','chfEntretien','chfRamonage','ecsType','ecsMode','ecsEntretien','daaf','secItems','incItems','netItems'];
      if(equiCond.includes(k)&&S.tab==='equi'){render();save();return}}
    save();return}
  const a=e.target.closest('[data-act]');if(!a)return;const d=a.dataset;
  if(d.act==='add'){const t=$('#nt').value,n=S.rooms.filter(r=>r.t===t).length+1;const r={id:'r'+Date.now(),n:TPL[t].l.split(' (')[0]+(n>1?' '+n:''),t};S.rooms.push(r);S.tab=r.id;render();save()}
  if(d.act==='del'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer la suppression';return}
    S.rooms=S.rooms.filter(r=>r.id!==d.r);delete S.ph[d.r];delete S.x[d.r];S.tab='gen';render();save();savePh()}
  if(d.act==='addcp'){S.cp.push({id:'c'+Date.now(),t:$('#nc').value});render();save()}
  if(d.act==='delcp'){S.cp=S.cp.filter(c=>c.id!==d.r);render();save()}
  if(d.act==='dupcp'){const i=S.cp.findIndex(c=>c.id===d.r);S.cp.splice(i+1,0,{id:'c'+Date.now(),t:S.cp[i].t});render();save()}
  if(d.act==='addx'){const n=$('#xn').value.trim();if(!n)return msg('Saisis un nom de ligne');(S.x[d.r]=S.x[d.r]||[]).push({id:uid(),n});render();save()}
  if(d.act==='dup'){const room=S.rooms.find(x=>x.id===d.r),def=TPL[room.t]&&TPL[room.t].i.find(x=>x[0]===d.b);
    const nw={id:uid(),n:d.b,o:def?def[1]:null,c:def?def[2]:null,k:def?def[3]:null,base:def?d.b:null,dup:def?def[4]:null,cond:def?def[5]:null,o2:def?def[6]:null};
    (S.x[d.r]=S.x[d.r]||[]).push(nw);render();save()}
  if(d.act==='delx'){S.x[d.r]=(S.x[d.r]||[]).filter(x=>x.id!==d.id);render();save()}
  if(d.act==='donebtn'){S.v[d.r+'.done']=!S.v[d.r+'.done'];render();save()}
  if(d.act==='addiv'){const l=S.iv[S.iv.length-1],id='i'+Date.now();S.iv.push({id});if(l)S.v['iv'+id+'p']=S.v['iv'+l.id+'p'];S.v['iv'+id+'n']='1';render();save()}
  if(d.act==='dupsan'){(S.san[d.r]=S.san[d.r]||[]).push(uid());render();save()}
  if(d.act==='delsan'){S.san[d.r]=(S.san[d.r]||[]).filter(x=>x!==d.id);render();save()}
  if(d.act==='dupwc'){(S.x[d.r]=S.x[d.r]||[]).push({id:uid(),n:'WC'});render();save()}
  if(d.act==='deliv'){S.iv=S.iv.filter(r=>r.id!==d.r);delete S.ph['iv'+d.r];render();save();savePh()}
  if(d.act==='addan'){S.an.push({id:'a'+Date.now(),n:'Élément'});render();save()}
  if(d.act==='delan'){S.an=S.an.filter(o=>o.id!==d.r);render();save()}
  if(d.act==='dupan'){const i=S.an.findIndex(o=>o.id===d.r);S.an.splice(i+1,0,{id:'a'+Date.now(),n:S.an[i].n});render();save()}
  if(d.act==='addkl'){S.kl.push({id:'k'+Date.now(),n:''});render();save()}
  if(d.act==='delkl'){S.kl=S.kl.filter(o=>o.id!==d.r);render();save()}
  if(d.act==='dupkl'){const i=S.kl.findIndex(o=>o.id===d.r);S.kl.splice(i+1,0,{id:'k'+Date.now(),n:S.kl[i].n});render();save()}
  if(d.act==='rmph'){
    const r=d.r,i=+d.i,list=S.ph[r]||[];
    if(!list[i])return;
    _undoPh={r,i,d:list[i],caps:S.phCap&&S.phCap[r]?deepClone(S.phCap[r]):null};
    list.splice(i,1);
    if(S.phCap&&S.phCap[r]){
      const caps=S.phCap[r];
      const next={};
      Object.keys(caps).forEach(k=>{const n=+k;if(n<i)next[n]=caps[k];else if(n>i)next[n-1]=caps[k]});
      S.phCap[r]=next;
    }
    refreshPhBlock(r);
    savePh();save();
    showUndoPh('Photo supprimée ('+phStats().label+')');
  }
  if(d.act==='exportPh'){exportPhotosFor(d.r);return}
  if(d.act==='saveph'){const list=S.ph[d.r]||[];const data=list[+d.i];if(data)savePhotoToDevice(data,'EDL_'+(S.v.rdv||'')+'_'+(d.r)+'_'+(+d.i+1)+'.jpg');return}
  if(d.act==='clr'){delete S.v[d.k];delete S.v[d.k+'ts'];save();sigInit()}
  if(d.act==='lock'){if(!S.v[d.k]){msg('Signe d’abord avant de valider','warn');return}S.v[d.k+'lock']=true;S.v[d.k+'ts']=new Date().toISOString();if(d.k==='sgX'){const now=new Date();S.v.heurefin=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')}save();render()}
  if(d.act==='unlock'){delete S.v[d.k+'lock'];delete S.v[d.k+'ts'];save();render()}
  if(d.act==='cmpToggle'){cmpShowAll=!cmpShowAll;render()}
  if(d.act==='cmpCheckAll'){
    const list=compareList().filter(x=>x.status==='deg');
    const allChecked=list.length&&list.every(x=>S.v[x.sk+'imp']);
    list.forEach(x=>{S.v[x.sk+'imp']=!allChecked});
    render();save();return;
  }
  if(d.act==='cmpClear'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer l’effacement';return}S.baseline=null;S.tab='gen';render();save()}
  if(d.act==='expDecompte'){exportDecompte()}
  if(d.act==='goChif'){
    S.tab='chif';
    const deg=compareList().filter(x=>x.status==='deg');
    const imp=deg.filter(x=>!!S.v[x.sk+'imp']);
    if(imp.length){chifAutoFill()}
    else if(deg.length){msg(deg.length+' dégradation(s) — coche « Imputable » ou utilise « Cocher toutes les dégradations »');render()}
    else{msg('Aucune dégradation détectée dans le comparatif');render()}
    return
  }
  if(d.act==='goCmp'){S.tab='cmp';render();return}
  if(d.act==='chifCheckAllDeg'){
    compareList().filter(x=>x.status==='deg').forEach(x=>{S.v[x.sk+'imp']=true});
    save();
    msg('Dégradations cochées imputables — génère le chiffrage');
    render();
    return
  }
  if(d.act==='chifAuto'){chifAutoFill();return}
  if(d.act==='chifRecalc'){chifRecalc();render();save();return}
  if(d.act==='chifClear'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer l’effacement';return}S.chif={rooms:[],nextRoomId:1,nextLineId:1};render();save();return}
  if(d.act==='chifAddRoom'){ensureChif();const n=prompt('Nom de la pièce :','');if(!n||!n.trim())return;S.chif.rooms.push({id:S.chif.nextRoomId++,name:n.trim(),lines:[]});render();save();return}
  if(d.act==='chifDelRoom'){ensureChif();S.chif.rooms=S.chif.rooms.filter(r=>String(r.id)!==String(d.r));render();save();return}
  if(d.act==='chifAddLine'||d.act==='chifAddLineIn'){ensureChif();let room=d.r?S.chif.rooms.find(r=>String(r.id)===String(d.r)):S.chif.rooms[S.chif.rooms.length-1];if(!room){room={id:S.chif.nextRoomId++,name:'Divers',lines:[]};S.chif.rooms.push(room)}room.lines.push({id:S.chif.nextLineId++,lib:'Intervention libre',qty:1,unit:'u',prix:0,etat:'BE',coef:1,typeT:1,grille:null,srcName:'',srcObs:'',suggestions:[]});render();save();return}
  if(d.act==='chifDelLine'){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(d.r));if(room)room.lines=room.lines.filter(l=>String(l.id)!==String(d.id));render();save();return}
  if(d.act==='chifPick'){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(d.r));const line=room&&room.lines.find(l=>String(l.id)===String(d.id));if(!line||!line.suggestions)return;const item=line.suggestions[+d.si];if(!item)return;line.grille=item;line.lib=item.lib;line.prix=item.prix;line.unit=item.unit||'u';line.coef=computeCoef(item,line.etat,line.typeT);render();save();return}
  if(d.act==='chifAddFromCat'){ensureChif();const item=GRILLE[+d.gi];if(!item)return;let room=S.chif.rooms[S.chif.rooms.length-1];if(!room){room={id:S.chif.nextRoomId++,name:'Divers',lines:[]};S.chif.rooms.push(room)}const typeT=item.V!=null?2:1;room.lines.push({id:S.chif.nextLineId++,lib:item.lib,qty:1,unit:item.unit||'u',prix:item.prix||0,etat:'BE',coef:computeCoef(item,'BE',typeT),typeT,grille:item,srcName:'',srcObs:'',suggestions:[]});render();save();return}
  if(d.act==='chifExport'){chifExportDoc();return}
  if(d.act==='chifPrint'){const raw=chifBuildDoc();const body=raw.replace(/^[\s\S]*?<body>/i,'').replace(/<\/body>[\s\S]*$/i,'');$('#recap').innerHTML=body;$('#recap').classList.add('show');$('#rcls').style.display='block';scrollTo(0,0);return}
  if(d.act==='catAdd'){
    const cats0=catCategories();
    const defaultCat=cats0[0]||'Divers';
    GRILLE.push({cat:defaultCat,lib:'Nouveau poste',prix:0,unit:'u',V:null,F:null,A:null,R:null,DQPR:null,VT:null});
    catEdit=GRILLE.length-1;catQ='Nouveau poste';catCat='';saveGrille();render();return}
  if(d.act==='catEdit'){catEdit=+d.i;render();scrollTo(0,0);return}
  if(d.act==='catEditClose'){catEdit=-1;render();return}
  if(d.act==='catSave'){
    if(catEdit<0||!GRILLE[catEdit])return;
    const box=document.querySelectorAll('[data-catedit]');
    const g=GRILLE[catEdit];
    let catVal='',catNew='';
    box.forEach(el=>{
      const k=el.dataset.catedit;let v=el.value;
      if(k==='cat')catVal=v;
      else if(k==='catNew')catNew=v;
      else if(k==='prix')g.prix=parseFloat(v)||0;
      else if(k==='V'||k==='F'||k==='A'||k==='R'||k==='DQPR'||k==='VT')g[k]=(v===''||v==null)?null:(parseFloat(v));
      else if(k==='lib'||k==='unit')g[k]=v;
    });
    if(catVal==='__new__'){
      const name=(catNew||'').trim().replace(/\s+/g,' ');
      if(!name){msg('Indique le nom de la nouvelle catégorie');return}
      const existing=catCategories().find(c=>c.toLowerCase()===name.toLowerCase());
      g.cat=existing||name;
    } else {
      g.cat=catVal;
    }
    saveGrille();catEdit=-1;render();return}
  if(d.act==='catDel'){
    const i=+d.i;
    if(!GRILLE[i])return;
    if(!confirm('Supprimer « '+(GRILLE[i].lib||'')+' » ?'))return;
    GRILLE.splice(i,1);catEdit=-1;saveGrille();render();return}
  if(d.act==='catExport'){
    const name='catalogue-grille-'+new Date().toISOString().slice(0,10)+'.json';
    const data=JSON.stringify(GRILLE,null,2);
    const a=document.createElement('a');a.href='data:application/json,'+encodeURIComponent(data);a.download=name;a.click();
    msg('Catalogue exporté');return}
  if(d.act==='catReset'){
    if(!confirm('Revenir à la grille de base 2026 ? Tes modifications locales seront effacées.'))return;
    localStorage.removeItem('edl1grille');loadGrille();catEdit=-1;catQ='';catCat='';render();msg('Grille de base restaurée');return}


  if(d.act==='copy'){const val=S.v[d.src]||'';if(!val)return;
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(val).then(()=>msg('Copié')).catch(()=>msg('Copie impossible'));
    else msg('Copie non disponible sur ce navigateur')}
  if(d.act==='impCancel'){pendingImport=null;hideModal()}
  if(d.act==='impAsis'){applyImport(pendingImport,null);pendingImport=null;hideModal()}
  if(d.act==='impSortie'){applyImport(pendingImport,'sortie');pendingImport=null;hideModal()}
  if(d.act==='impEntreeKeep'){applyImport(pendingImport,'entree',true);pendingImport=null;hideModal()}
  if(d.act==='impEntreeClear'){applyImport(pendingImport,'entree',false);pendingImport=null;hideModal()}
  if(d.act==='modalcancel'){window._modalOk=null;hideModal();return}
  if(d.act==='pdfFull'){hideModal();const fn=window._pdfExportFn||doExportPdf;window._pdfExportFn=null;fn('full');return}
  if(d.act==='pdfLight'){hideModal();const fn=window._pdfExportFn||doExportPdf;window._pdfExportFn=null;fn('light');return}
  if(d.act==='modalExpJson'){window._modalOk=null;hideModal();if(typeof doExportJson==='function')doExportJson();return}
  if(d.act==='modalok'){const fn=window._modalOk;window._modalOk=null;hideModal();if(fn)fn();return}
  if(d.act==='showrep'){S.v['_show_'+d.k]=true;render();save();return}
  if(d.act==='duploc'){
    const id=uid();
    if(d.side==='E'){(S.locE=S.locE||[]).push({id});}
    else{(S.locS=S.locS||[]).push({id});}
    render();save();return;
  }
  if(d.act==='delloc'){
    if(d.side==='E')S.locE=(S.locE||[]).filter(x=>x.id!==d.id);
    else S.locS=(S.locS||[]).filter(x=>x.id!==d.id);
    render();save();return;
  }
  if(d.act==='cliAdd'){CLIENTS.push({id:uid(),num:'',statut:'',name:'',email:'',phone:'',adr:'',cp:'',ville:'',rep:''});S.v['_cliEdit']=CLIENTS[CLIENTS.length-1].id;saveClients();render();return}
  if(d.act==='cliFromEdl'){
    const c=clientFromEDL();
    if(!c.name&&!c.email&&!c.phone&&!c.num){msg('Aucun client renseigné dans l’EDL');return}
    const existing=CLIENTS.find(x=>x.name&&c.name&&x.name.toLowerCase()===c.name.toLowerCase());
    if(existing){Object.assign(existing,{num:c.num||existing.num,statut:c.statut||existing.statut,email:c.email||existing.email,phone:c.phone||existing.phone,adr:c.adr||existing.adr,cp:c.cp||existing.cp,ville:c.ville||existing.ville,rep:c.rep||existing.rep});msg('Client mis à jour dans le répertoire')}
    else{CLIENTS.push(c);msg('Client ajouté au répertoire')}
    saveClients();render();return;
  }
  if(d.act==='cliUse'){const c=CLIENTS.find(x=>x.id===d.id);if(c){applyClientToEDL(c);S.tab='gen';render();}return}
  if(d.act==='cliEdit'){S.v['_cliEdit']=S.v['_cliEdit']===d.id?'':d.id;render();return}
  if(d.act==='cliDel'){CLIENTS=CLIENTS.filter(x=>x.id!==d.id);saveClients();render();return}
  if(d.act==='cliPickUse'){const id=$('#cliPick')&&$('#cliPick').value;const c=CLIENTS.find(x=>x.id===id);if(!c){msg('Choisis un client');return}applyClientToEDL(c);S.tab='gen';render();return}
  if(d.act==='cliPickUseGen'){const id=$('#cliPickGen')&&$('#cliPickGen').value;const c=CLIENTS.find(x=>x.id===id);if(!c){msg('Choisis un client');return}applyClientToEDL(c);render();return}
  if(d.act==='libSave'){
    const name=($('#libName')&&$('#libName').value||'').trim();
    if(name)S.v._libName=name;
    saveToLib(name).then(()=>render());return;
  }
  if(d.act==='libLoad'){
    const e=EDL_LIB.find(x=>x.id===d.id);
    if(!e||!e.data){msg('Sauvegarde introuvable');return}
    (async()=>{
      let snap=e.data;
      if(e.phIdb){
        let r=null;
        try{r=await libPhGet(e.id)}catch(err){console.warn(err)}
        if(!r&&e.phN)msg('Photos de cette sauvegarde introuvables sur l’appareil','warn');
        snap=Object.assign({},e.data,{ph:r&&r.ph||{},phCap:r&&r.phCap||{}});
      }
      if(!applySnapshot(snap)){msg('Sauvegarde illisible');return}
      S.v._libName=e.name||'';
      S.v._libId=e.id;
      msg('EDL ouvert : '+(e.name||''));
      render();
    })();
    return;
  }
  if(d.act==='libUpdate'){
    const name=($('#libName')&&$('#libName').value||'').trim();
    if(name)S.v._libName=name;
    updateLibEntry(d.id).then(ok=>{if(ok)msg('Sauvegarde mise à jour','ok');else msg('Mise à jour impossible','err');render()});
    return;
  }
  if(d.act==='libDel'){
    EDL_LIB=EDL_LIB.filter(x=>x.id!==d.id);
    libPhDel(d.id).catch(()=>{});
    try{saveLib()}catch(e){}
    render();return;
  }
  if(d.act==='libShareCloud'){shareJsonToCloud();return}
  if(d.act==='libCloudLink'){ensureCloudDir(true).then(()=>render());return}
  if(d.act==='libCloudSync'){syncToCloudFolder();return}
  if(d.act==='libCloudList'){
    listCloudFiles().then(files=>{
      const box=$('#cloudList');
      if(!box)return;
      if(!files.length){box.innerHTML='<p class="lg">Aucun fichier .json dans ce dossier.</p>';return}
      box.innerHTML='<div class="act" style="flex-direction:column;align-items:stretch">'+files.slice(0,40).map((f,i)=>
        `<button class="btn sm" data-act="libCloudOpen" data-i="${i}">${esc(f.name)}</button>`
      ).join('')+'</div>';
      box._cloudFiles=files;
    });
    return;
  }
  if(d.act==='libCloudOpen'){
    const box=$('#cloudList');
    const files=box&&box._cloudFiles;
    const f=files&&files[+d.i];
    if(!f){msg('Fichier introuvable');return}
    importFromCloudFile(f.handle);return;
  }
  if(d.act==='gotoCli'){S.tab='cli';render();return}
});
function onIn(e){
  const t=e.target;
  // Légendes photos (persistées dans S.phCap → localStorage)
  if(t&&t.dataset&&t.dataset.phcap!=null){
    phCapSet(t.dataset.phcap,t.dataset.i,t.value);
    save();
    return;
  }
  if(t.classList.contains('ob'))grow(t);
  if(t.dataset.rn){const r=S.rooms.find(x=>x.id===t.dataset.rn);r.n=t.value;save();return}
  if(t.dataset.nmid){const arr=t.dataset.nmtag==='an'?S.an:S.kl,o=arr.find(x=>x.id===t.dataset.nmid);if(o)o.n=t.value;save();return}
  if(t.dataset.iname&&t.dataset.ikey){
    const p=t.dataset.iname,key=t.dataset.ikey,k=p+'.'+key;
    if(key.charAt(0)==='e'){
      const ex=(S.x[p]||[]).find(x=>x.id===key);
      if(ex)ex.n=t.value;
    }else{
      S.v[k+'nm']=t.value;
    }
    save();return;
  }
  if(t.dataset.cpname){const c=S.cp.find(x=>x.id===t.dataset.cpname);if(c)c.t=t.value;save();return}
  if(t.dataset.cli&&t.dataset.cf){
    const c=CLIENTS.find(x=>x.id===t.dataset.cli);
    if(c){c[t.dataset.cf]=t.value;saveClients();}
    return;
  }
  if(t.dataset.chifroom){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(t.dataset.chifroom));if(room)room.name=t.value;save();return}
  if(t.dataset.chifline){ensureChif();const parts=t.dataset.chifline.split('.');const rid=parts[0],lid=parts[1],field=parts[2];const room=S.chif.rooms.find(r=>String(r.id)===String(rid));const line=room&&room.lines.find(l=>String(l.id)===String(lid));if(!line)return;
    if(field==='qty'||field==='prix'||field==='coef')line[field]=parseFloat(t.value)||0;
    else if(field==='typeT'){line.typeT=parseInt(t.value)||1;line.coef=computeCoef(line.grille,line.etat,line.typeT)}
    else if(field==='etat'){line.etat=t.value;line.coef=computeCoef(line.grille,line.etat,line.typeT)}
    else if(field==='lib'){
      line.lib=t.value;
      // Recherche live dans le catalogue → nouvelles suggestions cliquables
      const hits=searchCatalogByQuery(t.value,10);
      line.suggestions=hits;
      // Si correspondance exacte, associer le poste (prix/coef) sans écraser la frappe
      const exact=hits.find(g=>g.lib.toLowerCase()===t.value.toLowerCase().trim());
      if(exact){
        line.grille=exact;line.prix=exact.prix;line.unit=exact.unit||'u';
        line.coef=computeCoef(exact,line.etat,line.typeT);
      }
      save();
      renderLineSuggestions(rid,lid);
      return;
    }
    else line[field]=t.value;
    save();
    if(field==='typeT'||field==='etat')render();
    return}
  if(t.dataset.chifsearch){chifSearchCatalog(t.value);return}
  if(t.dataset.catsearch){
    catQ=t.value;
    clearTimeout(window._catT);
    window._catT=setTimeout(()=>{
      const pos=t.selectionStart;
      render();
      const el=document.getElementById('catSearch');
      if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(e){}}
    },200);
    return}
  if(t.dataset.catcat){catCat=t.value;render();return}
  if(t.dataset.catedit){return}
  if(t.dataset.k&&!t.classList.contains('c')){
    S.v[t.dataset.k]=t.value;
    if(t.dataset.k==='date'||t.dataset.k==='clientNum'){
      if(autoFillRdv()&&t.dataset.k==='date'){
        const rdvEl=document.querySelector('input[data-k="rdv"]');
        if(rdvEl)rdvEl.value=S.v.rdv||'';
      }
    }
    save();const o=$('#tot');if(o)o.textContent=total()
  }
}
document.addEventListener('input',onIn);
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='libFileImp'){
    const f=t.files&&t.files[0];if(!f)return;
    try{
      const j=JSON.parse(await f.text());
      if(!applySnapshot(j)){msg('Fichier invalide','err');t.value='';return}
      const nPh=Object.values(S.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
      msg('EDL ouvert depuis '+f.name+(nPh?' — '+nPh+' photo(s)':''));
      render();
    }catch(err){console.error(err);msg('Fichier illisible')}
    t.value='';
    return;
  }
  if(t.dataset.sel){
    const wrap=t.closest('.selwrap');
    const other=wrap&&wrap.querySelector('.selother');
    if(t.value==='__other__'){
      if(other){other.style.display='block';other.focus();S.v[t.dataset.k]=other.value||'';}
    }else{
      if(other){other.style.display='none';other.value='';}
      S.v[t.dataset.k]=t.value;
    }
    save();return;
  }
  if(t.classList.contains('selother')){
    S.v[t.dataset.k]=t.value;save();return;
  }
  if(t.tagName==='SELECT'&&t.dataset.cli&&t.dataset.cf){
    const c=CLIENTS.find(x=>x.id===t.dataset.cli);
    if(c){c[t.dataset.cf]=t.value;saveClients();}
    return;
  }
  if(t.tagName==='SELECT'&&t.dataset.k){
    S.v[t.dataset.k]=t.value;save();
    const equiCondSel=['chfType','chfEnergie','chfEntretien','chfRamonage','ecsType','ecsMode','ecsEntretien','daaf','secItems','incItems','netItems','sousType','meub'];
    if(t.dataset.k==='sousType'||t.dataset.k==='meub'||(S.tab==='equi'&&equiCondSel.includes(t.dataset.k)))render();
    return;
  }
  if(t.dataset.catSelect!=null||t.getAttribute('data-cat-select')!=null){
    const wrap=document.getElementById('catNewWrap');
    if(wrap)wrap.style.display=t.value==='__new__'?'':'none';
    if(t.value==='__new__'){const inp=wrap&&wrap.querySelector('input');if(inp)inp.focus()}
    return}
  if(t.dataset.rn)tabs();
  if(t.id==='catImp'){const f=t.files[0];if(!f)return;
    (async()=>{
      try{
        const j=JSON.parse(await f.text());
        if(!Array.isArray(j)||!j.length)throw new Error('bad');
        if(!j.every(x=>x&&typeof x.lib==='string'))throw new Error('shape');
        GRILLE=j.map(x=>({
          cat:x.cat||'Divers',lib:x.lib,prix:+x.prix||0,unit:x.unit||'u',
          V:x.V!=null?+x.V:null,F:x.F!=null?+x.F:null,A:x.A!=null?+x.A:null,R:x.R!=null?+x.R:null,
          DQPR:x.DQPR!=null?+x.DQPR:null,VT:x.VT!=null?+x.VT:null
        }));
        saveGrille();catEdit=-1;render();msg('Catalogue importé ('+GRILLE.length+' postes)');
      }catch(e){msg('Fichier catalogue invalide')}
      t.value='';
    })();return}
  if(t.id==='cmpFile'){const f=t.files[0];if(!f)return;
    try{const j=JSON.parse(await f.text());
      if(!isObj(j))throw new Error('bad shape');
      S.baseline=clone({v:isObj(j.v)?j.v:{},rooms:Array.isArray(j.rooms)&&j.rooms.length?j.rooms:S.rooms,x:isObj(j.x)?j.x:{},san:isObj(j.san)?j.san:{},iv:Array.isArray(j.iv)?j.iv:[],kl:Array.isArray(j.kl)&&j.kl.length?j.kl:S.kl});
      render();save();msg('Référence chargée');
    }catch(x){msg('Fichier invalide ou illisible')}
    t.value='';return}
  if(t.dataset.act==='impchk'){S.v[t.dataset.k]=t.checked;save();render();return}
  if(t.dataset.ph){const id=t.dataset.ph;S.ph[id]=S.ph[id]||[];
    const fromCamera=!!t.hasAttribute('capture');
    let lastData=null,added=0,failed=0;
    msg('Compression des photos…');
    for(const f of t.files){
      try{const data=await shrink(f);S.ph[id].push(data);lastData=data;added++}
      catch(x){failed++;console.warn('shrink',x)}
    }
    const el=document.getElementById('phs-'+id)||$('#phs');if(el)el.innerHTML=phView(id);
    // Rafraîchir le bandeau stats s’il est affiché dans le bloc
    const stEl=document.getElementById('ph-stats-'+id);if(stEl)stEl.textContent=phStats().label;
    savePh();t.value='';
    const h=storageHealth();
    if(failed&&!added)msg('Photo illisible');
    else if(h.level==='hard')msg(h.msg);
    else if(h.level==='warn')msg((added>1?added+' photos ajoutées. ':'Photo ajoutée. ')+h.msg);
    else msg(added>1?(added+' photos ajoutées ('+phStats().label+')'):('Photo ajoutée ('+phStats().label+')')+(failed?' · '+failed+' échec(s)':''));
    // Après capture caméra : proposer d’enregistrer dans la galerie
    if(fromCamera&&lastData){
      setTimeout(()=>savePhotoToDevice(lastData,'EDL_'+(S.v.rdv||'photo')+'_'+id+'_'+S.ph[id].length+'.jpg'),300);
    }
  }
  else{onIn(e);if(t.tagName==='SELECT'&&/o$/.test(t.dataset.k||''))render()}
});
async function shrink(f){
  // Compression P0 : max PH_MAX_EDGE px, JPEG PH_JPEG_Q, fallback FileReader si createImageBitmap indisponible
  const drawToDataUrl=(bmp)=>{
    const edge=Math.max(bmp.width,bmp.height);
    const s=edge>PH_MAX_EDGE?(PH_MAX_EDGE/edge):1;
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(bmp.width*s));
    c.height=Math.max(1,Math.round(bmp.height*s));
    const ctx=c.getContext('2d');
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(bmp,0,0,c.width,c.height);
    if(typeof bmp.close==='function')try{bmp.close()}catch(e){}
    return c.toDataURL('image/jpeg',PH_JPEG_Q);
  };
  try{
    if(typeof createImageBitmap==='function'){
      const bmp=await createImageBitmap(f);
      return drawToDataUrl(bmp);
    }
  }catch(e){console.warn('createImageBitmap',e)}
  // Fallback FileReader + Image
  const dataUrl=await new Promise((resolve,reject)=>{
    const fr=new FileReader();
    fr.onload=()=>resolve(fr.result);
    fr.onerror=()=>reject(fr.error||new Error('FileReader'));
    fr.readAsDataURL(f);
  });
  const img=await new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error('Image decode'));
    im.src=dataUrl;
  });
  return drawToDataUrl(img);
}
function sigInit(){
  document.querySelectorAll('canvas.sg').forEach(c=>{
    const k=c.dataset.k,x=c.getContext('2d');c.width=c.clientWidth*2;c.height=c.clientHeight*2;
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.lineWidth=4;x.lineCap='round';x.strokeStyle='#000';
    if(S.v[k]){const im=new Image();im.onload=()=>x.drawImage(im,0,0,c.width,c.height);im.src=S.v[k]}
    if(S.v[k+'lock'])return;
    let on=false;const p=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
    c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);const[a,b]=p(e);x.beginPath();x.moveTo(a,b)};
    c.onpointermove=e=>{if(!on)return;const[a,b]=p(e);x.lineTo(a,b);x.stroke()};
    c.onpointerup=()=>{if(!on)return;on=false;S.v[k]=c.toDataURL('image/png');save()};
  });
}
const STCLR={NV:'#eef1f2',NF:'#e6f2fa',BE:'#e8f5ec',EU:'#fdf3e2',ME:'#fbe9e0',HS:'#fbe4e6'};
const STL={NV:'Non vérifié',NF:'Neuf',BE:'Bon état',EU:'État d’usage',ME:'Mauvais état',HS:'Hors service'};
function fmtDate(d){
  if(!d)return '';
  if(/^\d{2}\/\d{2}\/\d{4}$/.test(d))return d;
  const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return m[3]+'/'+m[2]+'/'+m[1];
  return d;
}

/* exports dans js/export.js */
function applyImport(j,mode,keepStates){
  if(!isObj(j)){msg('Fichier invalide : ce n’est pas un EDL exporté par cette app');return}
  const rooms=Array.isArray(j.rooms)&&j.rooms.length?j.rooms:S.rooms;
  const cp=Array.isArray(j.cp)&&j.cp.length?j.cp:S.cp;
  const iv=Array.isArray(j.iv)?j.iv:[];
  const an=Array.isArray(j.an)&&j.an.length?j.an:S.an;
  const kl=Array.isArray(j.kl)&&j.kl.length?j.kl:S.kl;
  const v=isObj(j.v)?j.v:{};
  const x=isObj(j.x)?j.x:{};
  const san=isObj(j.san)?j.san:{};
  const ph=isObj(j.ph)?j.ph:{};
  const locE=Array.isArray(j.locE)?j.locE:[];
  const locS=Array.isArray(j.locS)?j.locS:[];
  try{
    const newBaseline=mode==='sortie'?clone({v,rooms,x,san,iv,kl,locE,locS}):(isObj(j.baseline)?clone(j.baseline):null);
    S.v=v;S.rooms=rooms;S.cp=cp;S.x=x;S.iv=iv;S.san=san;S.an=an;S.kl=kl;
    S.phCap=isObj(j.phCap)?clone(j.phCap):{};
    // Photos : copie défensive (ne jamais perdre les photos du JSON)
    try{
      if(isObj(ph)){
        S.ph=(typeof structuredClone==='function')?structuredClone(ph):JSON.parse(JSON.stringify(ph));
      }else if(j.ph&&typeof j.ph==='object'){
        S.ph=(typeof structuredClone==='function')?structuredClone(j.ph):JSON.parse(JSON.stringify(j.ph));
      }else{S.ph={}}
    }catch(ePh){
      console.warn('clone photos',ePh);
      // Dernier recours : référence directe (mieux que perdre les photos)
      S.ph=isObj(ph)?ph:(isObj(j.ph)?j.ph:{});
    }
    S.locE=locE;S.locS=locS;
    S.baseline=newBaseline;S.chif=isObj(j.chif)?j.chif:null;
    if(mode==='sortie'){
      S.v.sensS=true;delete S.v.sensE;
      if(S.v.ent)S.v.sor=S.v.ent;if(S.v.entem)S.v.sorem=S.v.entem;if(S.v.entte)S.v.sorte=S.v.entte;
      if(S.v.entrep)S.v.sorrep=S.v.entrep;
      delete S.v.ent;delete S.v.entem;delete S.v.entte;delete S.v.entrep;
      S.locS=(S.locE||[]).map(o=>{
        const p='locE'+o.id+'.',np='locS'+o.id+'.';
        if(S.v[p+'n'])S.v[np+'n']=S.v[p+'n'];
        if(S.v[p+'em'])S.v[np+'em']=S.v[p+'em'];
        if(S.v[p+'te'])S.v[np+'te']=S.v[p+'te'];
        if(S.v[p+'rep'])S.v[np+'rep']=S.v[p+'rep'];
        delete S.v[p+'n'];delete S.v[p+'em'];delete S.v[p+'te'];delete S.v[p+'rep'];
        return {id:o.id};
      });
      S.locE=[];
      S.ph={};S.phCap={};
      const clearSig=k=>{delete S.v[k];delete S.v[k+'lock'];delete S.v[k+'ts'];delete S.v[k+'n']};
      SIG.forEach(([k])=>clearSig(k));
      Object.keys(S.v).forEach(k=>{if(/^sgS|^sgE/.test(k)&&k.includes('x'))delete S.v[k]});
      S.rooms.forEach(r=>{delete S.v[r.id+'.done']});
      if(!S.v.dent&&S.v.date)S.v.dent=S.v.date;
      delete S.v.rdv;delete S.v.date;delete S.v.heure;delete S.v.heurefin;delete S.v.com;
      delete S.v['gen.done'];delete S.v['cpt.done'];delete S.v['equi.done'];delete S.v['inv.done'];delete S.v['ann.done'];delete S.v['cles.done'];delete S.v['net.done'];delete S.v['sig.done'];
    }
    if(mode==='entree'){
      // Préparer une entrée : conserve le bien / client / structure
      S.v.sensE=true;delete S.v.sensS;
      ['ent','entem','entte','entrep','sor','sorem','sorte','sorrep','nadr','ncp','nville'].forEach(k=>delete S.v[k]);
      S.locE=[];S.locS=[];
      S.ph={};S.phCap={};
      SIG.forEach(([k])=>{delete S.v[k];delete S.v[k+'lock'];delete S.v[k+'ts'];if(k!=='sgX')delete S.v[k+'n']});
      Object.keys(S.v).forEach(k=>{if(/^(sgSx|sgEx)/.test(k))delete S.v[k]});
      if(!keepStates){
        // Effacer les états et observations des pièces
        const roomIds=new Set(S.rooms.map(r=>r.id));
        Object.keys(S.v).forEach(k=>{
          const rid=k.split('.')[0];
          if(roomIds.has(rid)||k.startsWith('sn')||k.startsWith('wcs')||k.startsWith('wcg'))delete S.v[k];
          if(/\.done$/.test(k))delete S.v[k];
        });
        S.x={};S.san={};S.iv=[];
      }else{
        // Conserver états/observations, seulement décocher « terminé »
        Object.keys(S.v).forEach(k=>{if(/\.done$/.test(k))delete S.v[k]});
      }
      S.baseline=null;S.chif=null;
      delete S.v.rdv;delete S.v.date;delete S.v.heure;delete S.v.heurefin;delete S.v.dent;delete S.v.com;
      delete S.v.net;delete S.v.netgb;
      // Compteurs : garder n°/emplacement, vider index et état
      (S.cp||[]).forEach(c=>{const k='cp'+c.id;delete S.v[k+'a'];delete S.v[k+'b'];delete S.v[k+'svc'];delete S.v[k+'obs']});
    }
    S.tab='gen';
    try{save()}catch(e){console.warn(e)}
    try{savePh()}catch(e){console.warn(e)}
    render();
    const nPh=Object.values(S.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
    const baseMsg=mode==='sortie'?'Repris pour la sortie — photos effacées (volontaire), relis chaque pièce'
      :mode==='entree'?(keepStates?'Préparé pour l’entrée — états conservés, photos effacées':'Préparé pour l’entrée — états et photos effacés')
      :('EDL rouvert'+(nPh?' — '+nPh+' photo(s) restaurée(s)':' — aucune photo dans ce fichier'));
    msg(baseMsg);
  }catch(e){
    console.error(e);
    msg('Import impossible — fichier illisible ou incompatible');
  }
}
async function exportDecompte(){
  const list=compareList().filter(x=>x.status==='deg'&&S.v[x.sk+'imp']);
  if(!list.length){msg('Aucune dégradation imputable à exporter');return}
  let total=0;
  const rows=list.map(x=>{const c=parseFloat(S.v[x.sk+'cout'])||0;total+=c;
    const bv=(S.baseline&&S.baseline.v)||{};
    const oi=x.obsKey?(bv[x.obsKey]||''):'';
    const oo=x.obsKey?(S.v[x.obsKey]||''):'';
    const obsCell=[oi&&('Entrée : '+oi),oo&&('Sortie : '+oo)].filter(Boolean).join(' | ');
    return `<tr><td>${esc(x.roomLabel)}</td><td>${esc(x.name)}</td><td>${esc(x.s1||'—')}</td><td>${esc(x.s2||'—')}</td><td>${esc(obsCell)}</td><td style="text-align:right">${c.toFixed(2)} €</td></tr>`;
  }).join('');
  const h=`<div class="hdband" style="display:flex;align-items:center;gap:16px"><img src="${LOGO_SRC}" alt="EDL 06 IMMO" style="width:72px;height:72px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;flex:none"><div><span class="brand">EDL 06 IMMO</span><span class="sub">Décompte de retenue sur dépôt de garantie</span></div></div>
    <table><tr><th>Bien</th><td>${esc(S.v.adr||'')}</td></tr><tr><th>Locataire sortant</th><td>${esc(S.v.sor||'')}</td></tr><tr><th>N° RDV</th><td>${esc(S.v.rdv||'')}</td></tr><tr><th>Date</th><td>${esc(S.v.date||'')}</td></tr></table>
    <table><tr><th>Pièce</th><th>Élément</th><th>État entrée</th><th>État sortie</th><th>Observations</th><th>Coût</th></tr>${rows}</table>
    <h2>Total retenu : ${total.toFixed(2).replace('.',',')} €</h2>`;
  const name=(S.v.rdv?safeFilePart(S.v.rdv)+'-EDL-':'')+'Décompte.html';
  const doc='<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Décompte — EDL 06 IMMO</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{font:14px/1.4 system-ui,sans-serif;margin:20px;color:#17252d;max-width:900px}table{border-collapse:separate;border-spacing:0 6px;width:100%;margin:6px 0 16px;font-size:13px}td,th{border:1px solid #e2e6e8;padding:7px 9px;text-align:left;vertical-align:top}th{background:#eef3f5;font-weight:600}.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:18px 22px;margin-bottom:14px}.hdband .brand{font-weight:800;font-size:22px;letter-spacing:.06em;display:block}.hdband .sub{font-size:13px;opacity:.9}</style><body>'+h;
  try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:name,data:doc});return}}catch(e){if(e&&e.code==='declined')return}
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
$('#imp').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{pendingImport=JSON.parse(await f.text())}catch(x){msg('Fichier illisible');e.target.value='';return}
  showModal(`<h3 class="strong">Que veux-tu faire de ce fichier ?</h3>
    <p class="lg">Choisis selon l’usage de cet EDL.</p>
    <div class="act" style="flex-direction:column;align-items:stretch">
      <button class="btn p sm" data-act="impSortie">Préparer la sortie<br><span style="font-weight:400;font-size:12px">Locataire entrant → sortant, photos et signatures effacées, N° RDV/date/heure vidés</span></button>
      <button class="btn p sm" data-act="impEntreeKeep">Préparer l’entrée — conserver les états<br><span style="font-weight:400;font-size:12px">Conserve le bien, le client, les états et observations des pièces ; efface locataires, photos et signatures</span></button>
      <button class="btn p sm" data-act="impEntreeClear">Préparer l’entrée — effacer les états<br><span style="font-weight:400;font-size:12px">Conserve le bien et le client ; efface états, observations, locataires, photos et signatures</span></button>
      <button class="btn sm" data-act="impAsis">Modifier cet EDL tel quel<br><span style="font-weight:400;font-size:12px">Rien n’est modifié, y compris photos et signatures</span></button>
      <button class="btn d sm" data-act="impCancel">Annuler</button>
    </div>`);
  e.target.value='';
};
$('#qb').innerHTML=QB.map(x=>`<button>${esc(x)}</button>`).join('');
$('#qb').addEventListener('pointerdown',e=>e.preventDefault());
$('#qb').addEventListener('click',e=>{const b=e.target.closest('button'),t=document.activeElement;if(!b||!t||!t.classList.contains('ob'))return;
  const v=t.value,p=t.selectionStart??v.length,s=(v&&!/[\s\/(]$/.test(v.slice(0,p))?' ':'')+b.textContent;
  t.setRangeText(s,p,t.selectionEnd??p,'end');S.v[t.dataset.k]=t.value;grow(t);save()});
document.addEventListener('focusin',e=>{$('#qb').style.display=e.target.classList&&e.target.classList.contains('ob')?'flex':'none'});

// ===== Pré-remplissage automatique depuis les paramètres d'URL (Jotform) =====
(function prefillFromURL() {
  let params;
  try { params = new URLSearchParams(window.location.search); } catch(e) { return; }
  if (params.size === 0) return;
  // Les paramètres sont lus une seule fois puis retirés de l'URL : sinon chaque rechargement
  // ré-écraserait les corrections faites dans l'appli.
  try { history.replaceState(null, '', location.pathname + location.hash); } catch(e) {}
  const apply = () => { try {
    const get = (key) => {
      const val = params.get(key);
      return val ? val.trim() : '';
    };
    let filled = 0;
    if (get('rdv')) { S.v.rdv = get('rdv'); filled++; }
    const rawDate = get('date');
    if (rawDate) {
      // Formats lus : « Mardi, Déc. 15, 2026 16:00-18:00 » (l'heure de fin est ignorée), « Dec 7, 2026 14:30 »,
      // « 15 décembre 2026 16:00 », « 15/12/2026 16:00 », « 2026-12-15 16:00 »
      const flat = rawDate.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const monthOf = (w) => {
        const t = String(w).replace(/[^a-z]/g, '');
        const tab = [['janv',1],['jan',1],['fevr',2],['fev',2],['feb',2],['mars',3],['mar',3],['avr',4],['apr',4],['mai',5],['may',5],
                     ['juin',6],['jun',6],['juil',7],['jul',7],['aout',8],['aug',8],['sept',9],['sep',9],['oct',10],['nov',11],['dec',12]];
        for (const [p, n] of tab) if (t.startsWith(p)) return n;
        return 0;
      };
      const T = '(?:\\D+(\\d{1,2}):(\\d{2})(?:\\s*(am|pm))?)?';
      let y = 0, mo = 0, d = 0, hh = null, mi = null, ap = '', mm;
      if ((mm = flat.match(new RegExp('(\\d{4})-(\\d{2})-(\\d{2})' + T.replace('\\D+', '[t\\s]+'))))) {
        y = +mm[1]; mo = +mm[2]; d = +mm[3]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('(\\d{1,2})/(\\d{1,2})/(\\d{4})' + T)))) {
        y = +mm[3]; mo = +mm[2]; d = +mm[1]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('([a-z]+)\\.?,?\\s+(\\d{1,2})(?:er)?,?\\s+(\\d{4})' + T))) && monthOf(mm[1])) {
        y = +mm[3]; mo = monthOf(mm[1]); d = +mm[2]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('(\\d{1,2})(?:er)?\\s+([a-z]+)\\.?,?\\s+(\\d{4})' + T))) && monthOf(mm[2])) {
        y = +mm[3]; mo = monthOf(mm[2]); d = +mm[1]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      }
      if (y && mo && d) {
        S.v.date = y + '-' + String(mo).padStart(2,'0') + '-' + String(d).padStart(2,'0'); filled++;
        if (hh !== null && hh !== undefined) {
          let h = parseInt(hh, 10);
          if (ap === 'pm' && h < 12) h += 12;
          if (ap === 'am' && h === 12) h = 0;
          S.v.heure = String(h).padStart(2,'0') + ':' + mi; filled++;
        }
      } else { S.v.date = rawDate; filled++; }
    }
    if (get('heure') && get('heure') !== 'Array') { S.v.heure = get('heure'); filled++; }
    if (get('statut')) { S.v.statut = get('statut'); filled++; }
    if (get('client')) { S.v.client = get('client'); filled++; }
    if (get('cliente')) { S.v.cliente = get('cliente'); filled++; }
    if (get('clientte')) { S.v.clientte = get('clientte'); filled++; }
    if (get('prop')) { S.v.prop = get('prop'); filled++; }
    if (get('adr')) { S.v.adr = get('adr'); filled++; }
    const villeRaw = get('ville');
    if (villeRaw) {
      if (villeRaw.includes('\t')) {
        const parts = villeRaw.split('\t');
        S.v.cp = parts[0].trim();
        S.v.ville = parts[1] ? parts[1].trim() : '';
      } else if (/^\d{5}/.test(villeRaw)) {
        S.v.cp = villeRaw.substring(0, 5);
        S.v.ville = villeRaw.substring(5).trim();
      } else { S.v.ville = villeRaw; }
      filled++;
    }
    if (get('cp')) { S.v.cp = get('cp'); filled++; }
    if (get('cadr')) { S.v.cadr = get('cadr'); filled++; }
    if (get('ccp')) { S.v.ccp = get('ccp'); filled++; }
    if (get('cville')) { S.v.cville = get('cville'); filled++; }
    if (get('clientrep')) { S.v.clientrep = get('clientrep'); filled++; }
    if (get('inv')) {
      const flatInv = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const okInv = ['À établir', 'À contrôler', 'À ignorer', 'Vide'].find(o => flatInv(o) === flatInv(get('inv')));
      if (okInv) { S.v.inv = okInv; filled++; }
    }
    if (get('meub')) { S.v.meub = get('meub'); filled++; }
    if (get('sousType')) { S.v.sousType = get('sousType'); filled++; }
    if (get('typ')) { S.v.typ = get('typ'); filled++; }
    if (get('etage')) { S.v.etage = get('etage'); filled++; }
    if (get('ent')) { S.v.ent = get('ent'); filled++; }
    if (get('entem')) { S.v.entem = get('entem'); filled++; }
    if (get('entte')) { S.v.entte = get('entte'); filled++; }
    if (get('sor')) { S.v.sor = get('sor'); filled++; }
    if (get('sorem')) { S.v.sorem = get('sorem'); filled++; }
    if (get('sorte')) { S.v.sorte = get('sorte'); filled++; }
    if (get('sensE') === '1' || get('type') === 'entree') { S.v.sensE = true; delete S.v.sensS; filled++; }
    if (get('sensS') === '1' || get('type') === 'sortie') { S.v.sensS = true; delete S.v.sensE; filled++; }
    if (filled > 0) {
      S.tab = 'gen';
      try { save(); } catch(e) {}
      try { msg(filled + ' champ(s) pré-rempli(s) depuis Jotform'); } catch(e) {}
    }
  } catch(e) { console.error('Erreur prefillFromURL', e); } };
  let hasWork = false;
  try { hasWork = allTabEntries().some(([id]) => tabFilled(id)); } catch(e) {}
  if (!hasWork) { apply(); return; }
  // Un EDL est déjà en cours : on demande avant de toucher à quoi que ce soit.
  window.addEventListener('load', () => {
    showModal(`<h3 style="margin:0 0 10px">Nouveau rendez-vous reçu</h3>
      <p class="lg" style="margin:0 0 14px">Un état des lieux est déjà en cours sur cet appareil. Que faire des informations du formulaire (RDV ${esc(get_(params,'rdv'))}${get_(params,'client')?' · '+esc(get_(params,'client')):''}) ?</p>
      <div class="act" style="flex-direction:column;align-items:stretch;margin:0">
        <button class="btn p sm" id="pfNew">Nouvel EDL avec ces informations</button>
        <button class="btn sm" id="pfMerge">Remplir l’EDL en cours (écrase les champs concernés)</button>
        <button class="btn d sm" id="pfSkip">Ignorer le formulaire</button>
      </div>`);
    const done = () => { window._modalOk = null; hideModal(); };
    $('#pfNew').onclick = () => { done(); remindJson(() => { S = fresh(); S.ph = {}; S.phCap = {}; apply(); render(); save(); savePh(); }, 'Continuer sans exporter'); };
    $('#pfMerge').onclick = () => { done(); apply(); render(); };
    $('#pfSkip').onclick = done;
  });
})();
function get_(p, k) { const v = p.get(k); return v ? v.trim() : ''; }


/* a11y dans js/a11y.js */
window.addEventListener('load',()=>{if(S.tab==='lib')try{render()}catch(e){}});

render();
