/* EDL 06 IMMO — signatures, import JSON, décompte */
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
    S.v=v;S.rooms=rooms;S.cp=cp;S.x=x||{};S.iv=iv||[];S.san=san&&typeof san==='object'?san:{};S.an=an||[];S.kl=kl||[];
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
      // Flags « à réparer / à nettoyer » : réservés à la sortie — toujours effacés pour une entrée
      Object.keys(S.v).forEach(k=>{if(/(^|\.)[12]$/.test(k))delete S.v[k]});
      S.baseline=null;S.chif=null;
      delete S.v.rdv;delete S.v.date;delete S.v.heure;delete S.v.heurefin;delete S.v.dent;delete S.v.com;
      delete S.v.net;delete S.v.netgb;
      // Compteurs : garder n°/emplacement, vider index et état
      (S.cp||[]).forEach(c=>{const k='cp'+c.id;delete S.v[k+'a'];delete S.v[k+'b'];delete S.v[k+'svc'];delete S.v[k+'obs']});
    }
    if(mode){delete S.v._libId;delete S.v._libName}else{delete S.v._libId}
    S.tab='home';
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
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
/* Choix de l'usage d'un EDL importé : menu ☰ Importer, « Ouvrir » dans Mes EDL, import depuis le Cloud.
   Mêmes options et mêmes règles (applyImport) partout. src = {id,name} quand l'EDL vient de Mes EDL / du Cloud. */
let pendingImportSrc=null;
function showImportChoices(){
  const src=pendingImportSrc;
  showModal(`<h3 class="strong">Que veux-tu faire de ${src?'cet EDL':'ce fichier'} ?</h3>
    <p class="lg">${src&&src.name?'<b>'+esc(src.name)+'</b><br>':''}Choisis selon l’usage de cet EDL.</p>
    <div class="act" style="flex-direction:column;align-items:stretch">
      <button class="btn p sm" data-act="impSortie">Préparer la sortie<br><span style="font-weight:400;font-size:12px">Locataire entrant → sortant, photos et signatures effacées, N° RDV/date/heure vidés</span></button>
      <button class="btn p sm" data-act="impEntreeKeep">Préparer l’entrée — conserver les états<br><span style="font-weight:400;font-size:12px">Conserve le bien, le client, les états et observations des pièces ; efface locataires, photos et signatures</span></button>
      <button class="btn p sm" data-act="impEntreeClear">Préparer l’entrée — effacer les états<br><span style="font-weight:400;font-size:12px">Conserve le bien et le client ; efface états, observations, locataires, photos et signatures</span></button>
      <button class="btn sm" data-act="impAsis">Modifier cet EDL tel quel<br><span style="font-weight:400;font-size:12px">Rien n’est modifié, y compris photos et signatures</span></button>
      <button class="btn d sm" data-act="impCancel">Annuler</button>
    </div>`);
}
function openImportChoices(snap,src,guard){
  const go=()=>{pendingImport=snap;pendingImportSrc=src||null;showImportChoices()};
  if(guard){
    // L'EDL en cours serait remplacé : on prévient s'il n'est ni dans « Mes EDL » ni exporté en JSON
    let unsaved=false;
    try{unsaved=hasUnexportedWork()&&localStorage.getItem('edl1libsig')!==edlSig()}catch(err){}
    if(unsaved&&typeof remindJson==='function'){remindJson(go,'Continuer l’import');return}
  }
  go();
}
function runImport(mode,keepStates){
  const j=pendingImport,src=pendingImportSrc;
  pendingImport=null;pendingImportSrc=null;hideModal();
  applyImport(j,mode,keepStates);
  // « Tel quel » depuis Mes EDL / le Cloud : on reste rattaché à l'entrée d'origine (Mettre à jour, Envoyer au cloud)
  if(!mode&&src&&src.id&&isObj(S.v)){
    S.v._libId=src.id;S.v._libName=src.name||'';
    try{localStorage.setItem('edl1libsig',edlSig())}catch(err){}
    try{save()}catch(err){}
  }
}
$('#imp').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{pendingImport=JSON.parse(await f.text())}catch(x){msg('Fichier illisible');e.target.value='';return}
  pendingImportSrc=null;
  showImportChoices();
  e.target.value='';
};
$('#qb').innerHTML=QB.map(x=>`<button>${esc(x)}</button>`).join('');
$('#qb').addEventListener('pointerdown',e=>e.preventDefault());
$('#qb').addEventListener('click',e=>{const b=e.target.closest('button'),t=document.activeElement;if(!b||!t||!t.classList.contains('ob'))return;
  const v=t.value,p=t.selectionStart??v.length,s=(v&&!/[\s\/(]$/.test(v.slice(0,p))?' ':'')+b.textContent;
  t.setRangeText(s,p,t.selectionEnd??p,'end');S.v[t.dataset.k]=t.value;grow(t);save()});
document.addEventListener('focusin',e=>{$('#qb').style.display=e.target.classList&&e.target.classList.contains('ob')?'flex':'none'});

