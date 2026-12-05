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
/* Après ajout/suppression : le bouton « Exporter les photos » et le message « Aucune photo » suivent l'état réel sans changer d'onglet */
function syncPhActions(el,r){
  try{
    const box=el&&el.parentElement;if(!box)return;
    const n=(S.ph[r]||[]).length;
    const hint=box.querySelector('.empty-hint'),acts=box.querySelector('.ph-actions');
    if(n>0&&hint)hint.remove();
    if(acts){
      const btn=acts.querySelector('[data-act=exportPh]');
      if(n>0&&!btn){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.act='exportPh';b.dataset.r=r;b.textContent='Exporter les photos';acts.appendChild(b)}
      if(n===0&&btn)btn.remove();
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
