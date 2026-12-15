/* EDL 06 IMMO — photos : légendes, annulation, vignettes, ZIP, enregistrement */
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
  syncPhActions(el,r);
}
/* Après ajout/suppression : le bouton « Toutes les photos (ZIP) » et le message « Aucune photo » suivent l'état réel sans changer d'onglet */
function syncPhActions(el,r){
  try{
    const box=el&&el.parentElement;if(!box)return;
    const n=(S.ph[r]||[]).length,tot=phCount(S.ph);
    const hint=box.querySelector('.empty-hint'),acts=box.querySelector('.ph-actions');
    if(n>0&&hint)hint.remove();
    if(acts){
      const btn=acts.querySelector('[data-act=exportAllPh]');
      if(tot>0&&!btn){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.act='exportAllPh';b.textContent='Toutes les photos (ZIP)';acts.appendChild(b)}
      if(tot===0&&btn)btn.remove();
    }
  }catch(e){}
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

/* Miniatures : l'écran n'affiche que des vignettes de ~320 px (la photo pleine taille reste en mémoire pour l'export) */
const PH_BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const PH_THUMBS=new Map();let _thQ=[],_thRun=0;
async function makeThumb(d){
  let u=PH_THUMBS.get(d);if(u)return u;
  const im=new Image();im.decoding='async';im.src=d;await im.decode();
  const sc=Math.min(1,320/Math.max(im.naturalWidth,im.naturalHeight));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.72));
  if(!blob)throw new Error('thumb');
  u=URL.createObjectURL(blob);PH_THUMBS.set(d,u);return u;
}
function pumpThumbs(){
  while(_thRun<3&&_thQ.length){
    const [img,d]=_thQ.shift();
    if(!img.isConnected)continue;
    _thRun++;
    makeThumb(d).then(u=>{if(img.isConnected)img.src=u}).catch(()=>{if(img.isConnected)img.src=d}).finally(()=>{_thRun--;pumpThumbs()});
  }
}
function hydratePhThumbs(){
  document.querySelectorAll('img[data-phr]:not([data-th])').forEach(img=>{
    const d=(S.ph[img.dataset.phr]||[])[+img.dataset.phi];if(!d)return;
    img.dataset.th='1';
    const c=PH_THUMBS.get(d);if(c){img.src=c;return}
    _thQ.push([img,d]);
  });
  pumpThumbs();
}
(function(){let raf=0;new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;hydratePhThumbs()})}).observe(document.body,{childList:true,subtree:true})})();
function phView(id){
  return (S.ph[id]||[]).map((d,i)=>{
    const cap=phCapGet(id,i);
    return `<div class="ph-card">
      <span class="ph-num">${i+1}</span>
      <img ${PH_THUMBS.has(d)?`src="${PH_THUMBS.get(d)}" data-th="1"`:`src="${PH_BLANK}"`} data-phr="${esc(id)}" data-phi="${i}" decoding="async" alt="Photo ${i+1}${cap?' — '+esc(cap):''}">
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
const _crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=_crcT[(c^u8[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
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
    const data=f.u8,crc=crc32(data);
    // bit 11 (0x0800) = noms de fichiers en UTF-8 (accents)
    const local=concat([
      u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
      u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),
      name,data
    ]);
    parts.push(local);
    central.push(concat([
      u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),
      u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),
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
/* Libellé lisible d'un groupe de photos (clé de S.ph) */
function phGroupLabel(id){
  if(id==='equi')return 'Équipements';
  if(id==='cpt')return 'Compteurs';
  const r=(S.rooms||[]).find(x=>x.id===id);
  if(r)return (r.n||'').trim()||'Pièce';
  if(/^iv/.test(id))return 'Inventaire';
  return String(id);
}
/* Ordre : compteurs, équipements, pièces (dans l'ordre de l'EDL), inventaire, reste */
function phGroupsOrdered(){
  const keys=Object.keys(S.ph||{}).filter(k=>Array.isArray(S.ph[k])&&S.ph[k].length);
  const rank=k=>k==='cpt'?0:k==='equi'?1:(S.rooms||[]).some(x=>x.id===k)?2:/^iv/.test(k)?3:4;
  const roomIdx=k=>(S.rooms||[]).findIndex(x=>x.id===k);
  return keys.sort((a,b)=>rank(a)-rank(b)||(rank(a)===2?roomIdx(a)-roomIdx(b):a.localeCompare(b)));
}
const _phSafe=s=>String(s||'').replace(/[\\/:*?"<>|\x00-\x1f]+/g,'_').replace(/\s+/g,' ').trim();
let _phZipBusy=false;
/** Toutes les photos de l'EDL dans un seul ZIP : un dossier par pièce, légende dans le nom du fichier */
async function exportAllPhotos(){
  if(_phZipBusy)return;
  const groups=phGroupsOrdered();
  const total=groups.reduce((n,k)=>n+S.ph[k].length,0);
  if(!total){msg('Aucune photo à exporter','warn');return}
  _phZipBusy=true;
  msg('Préparation du ZIP… 0/'+total,'info',8000);
  try{
    const used=new Set(),entries=[];let done=0,gi=0;
    for(const id of groups){
      gi++;
      const lab=_phSafe(phGroupLabel(id))||'Photos';
      const folder=String(gi).padStart(2,'0')+'_'+lab;
      for(let i=0;i<S.ph[id].length;i++){
        const cap=_phSafe(phCapGet(id,i)).slice(0,40);
        let name=folder+'/'+lab+'_'+String(i+1).padStart(2,'0')+(cap?'_'+cap:'')+'.jpg';
        while(used.has(name.toLowerCase()))name=name.replace(/\.jpg$/,'_bis.jpg');
        used.add(name.toLowerCase());
        try{entries.push({name,u8:await dataUrlToU8(S.ph[id][i])})}catch(e){console.warn('photo ignorée',name,e)}
        done++;if(done%3===0||done===total)msg('Préparation du ZIP… '+done+'/'+total,'info',2000);
        await new Promise(r=>setTimeout(r,0)); // laisse l'écran respirer
      }
    }
    if(!entries.length){msg('Export impossible — aucune photo lisible','err');return}
    const blob=new Blob([zipStoreFiles(entries)],{type:'application/zip'});
    const base=_phSafe([S.v.adr,S.v.date].filter(Boolean).join(' '))||'etat-des-lieux';
    const zipName='Photos_EDL_'+base.replace(/\s+/g,'_').slice(0,60)+'.zip';
    const sizeLab=fmtBytes(blob.size);
    const zfile=new File([blob],zipName,{type:'application/zip'});
    // 1) Partage natif (iOS / Android / desktop qui le supportent) — le plus fiable sur mobile
    try{
      if(navigator.canShare&&navigator.canShare({files:[zfile]})){
        await navigator.share({files:[zfile],title:'Photos EDL',text:entries.length+' photos (ZIP)'});
        msg('ZIP prêt — '+entries.length+' photos ('+sizeLab+')','ok',4500);
        return;
      }
    }catch(e){
      if(e&&e.name==='AbortError')return; // utilisateur a annulé
      console.warn('share zip',e);
    }
    // 2) File System Access API (Chrome / Edge / Android Chrome)
    try{
      if(typeof window.showSaveFilePicker==='function'){
        const handle=await window.showSaveFilePicker({
          suggestedName:zipName,
          types:[{description:'Archive ZIP',accept:{'application/zip':['.zip']}}]
        });
        const writable=await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        msg('ZIP enregistré — '+entries.length+' photos ('+sizeLab+')','ok',4500);
        return;
      }
    }catch(e){
      if(e&&e.name==='AbortError')return;
      console.warn('saveFilePicker zip',e);
    }
    // 3) Téléchargement classique <a download>
    const url=URL.createObjectURL(blob);
    try{
      const a=document.createElement('a');
      a.href=url;a.download=zipName;a.rel='noopener';
      a.style.display='none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      msg('ZIP téléchargé — '+entries.length+' photos ('+sizeLab+')','ok',5000);
    }catch(e){
      console.warn('download zip',e);
      // 4) Dernier recours : lien manuel cliquable dans le message
      msg('ZIP prêt — <a href="'+url+'" download="'+zipName+'" style="color:inherit;text-decoration:underline;font-weight:600">appuie ici pour télécharger</a> ('+entries.length+' photos, '+sizeLab+')','ok',20000);
      return; // ne pas révoquer l'URL tout de suite
    }
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  }catch(e){
    console.warn('export photos',e);
    msg('Export des photos impossible','err');
  }finally{
    _phZipBusy=false;
  }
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

{const b=document.getElementById('expph');if(b)b.onclick=()=>exportAllPhotos()}
