/* EDL 06 IMMO — clics, saisies, modales, compression des photos */
document.addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');if(tb){S.tab=tb.dataset.tab;render();scrollTo(0,0);save();return}
  const actEl=e.target.closest('[data-act]');
  if(actEl){
    const act=actEl.dataset.act;
    if(act==='goHome'){S.tab='home';render();scrollTo(0,0);save();return}
    if(act==='goTab'){S.tab=actEl.dataset.tab||'home';render();scrollTo(0,0);save();return}
    if(act==='goHomeNew'){
      const neu=document.getElementById('neu');
      if(neu){neu.click();return}
      return;
    }
  }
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
  if(d.act==='proofMail'){proofSend();return}
  if(d.act==='proofCopy'){proofCopy();return}
  if(d.act==='lock'){if(!S.v[d.k]){msg('Signe d’abord avant de valider','warn');return}S.v[d.k+'lock']=true;S.v[d.k+'ts']=new Date().toISOString();if(d.k==='sgX'){const now=new Date();S.v.heurefin=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')}save();render()}
  if(d.act==='unlock'){delete S.v[d.k+'lock'];delete S.v[d.k+'ts'];save();render()}
  if(d.act==='cmpToggle'){cmpShowAll=!cmpShowAll;render()}
  if(d.act==='cmpCheckAll'){
    const list=compareList().filter(x=>x.status==='deg');
    const allChecked=list.length&&list.every(x=>S.v[x.sk+'imp']);
    list.forEach(x=>{S.v[x.sk+'imp']=!allChecked});
    render();save();return;
  }
  if(d.act==='cmpClear'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer l’effacement';return}S.baseline=null;S.tab='home';render();save()}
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
    const openIt=()=>(async()=>{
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
      try{localStorage.setItem('edl1libsig',edlSig())}catch(err){}
      msg('EDL ouvert : '+(e.name||''));
      render();
    })();
    // L'EDL en cours serait remplacé : on prévient s'il n'est ni dans « Mes EDL » ni exporté en JSON
    let unsaved=false;
    try{unsaved=hasUnexportedWork()&&localStorage.getItem('edl1libsig')!==edlSig()}catch(err){}
    if(unsaved&&typeof remindJson==='function')remindJson(openIt,'Ouvrir quand même');else openIt();
    return;
  }
  if(d.act==='libUpdate'){
    const name=($('#libName')&&$('#libName').value||'').trim();
    if(name)S.v._libName=name;
    updateLibEntry(d.id).then(ok=>{if(ok)msg('Sauvegarde mise à jour','ok');else msg('Mise à jour impossible','err');render()});
    return;
  }
  if(d.act==='libDel'){
    if(a.dataset.ok!=='1'){
      a.dataset.ok='1';a.textContent='Supprimer ?';a.style.width='auto';a.style.padding='0 10px';
      setTimeout(()=>{if(a.isConnected){a.dataset.ok='';a.textContent='×';a.style.width='';a.style.padding=''}},4000);
      return;
    }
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
    refreshPhBlock(id);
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
