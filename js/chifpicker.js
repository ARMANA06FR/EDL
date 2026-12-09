/* EDL 06 IMMO — chiffrage : sélecteur d'interventions (recherche, catégories, récents, packs)
   + actions rapides sur les lignes (quantité −/+, vétusté, changer le poste).
   Dépend de js/catalogue.js (catSearch, CAT_PACKS…), js/chiffrage.js (S.chif, GRILLE…) et js/export.js (showModal). */

const CP={room:'',replace:null,q:'',cat:'',tab:'search',count:0,open:false};
const CP_CAT_ORDER=['Nettoyage','Plomberie','Electricité','Peinture - Tapisserie - Sols','Menuiserie','Serrurerie','Chauffage - Clim - VMC','Cuisine - Electroménager','Vitrerie - Miroiterie','Mobilier - Meublé','Divers - Encombrants - Sécurité','Espaces verts','Taux Horaire'];

function cpCats(){
  const have=new Set(GRILLE.map(g=>g.cat).filter(Boolean));
  const out=CP_CAT_ORDER.filter(c=>have.has(c));
  [...have].sort().forEach(c=>{if(!out.includes(c))out.push(c)});
  return out;
}
function cpFindLine(rid,lid){
  ensureChif();
  const room=S.chif.rooms.find(r=>String(r.id)===String(rid));
  return {room,line:room&&room.lines.find(l=>String(l.id)===String(lid))};
}

/* ---------- ouverture ---------- */
function chifOpenPicker(roomId,replaceLineId){
  ensureChif();
  CP.room=roomId||'';CP.replace=replaceLineId?{r:roomId,l:replaceLineId}:null;
  cpWrapHide();
  CP.q='';CP.cat='';CP.count=0;CP.open=true;
  CP.tab=CP.replace?'search':(catRecentKeys().length?'recent':'search');
  showModal(cpHtml());
  cpPaintChips();cpPaint();
  setTimeout(()=>{const q=$('#pkQ');if(q&&!CP.replace)try{q.focus()}catch(e){}},60);
}
function cpRoomOptions(){
  const sel=CP.room||(S.chif.rooms.length?String(S.chif.rooms[S.chif.rooms.length-1].id):'__div__');
  let o='';
  S.chif.rooms.forEach(r=>{o+='<option value="'+r.id+'"'+(String(r.id)===String(sel)?' selected':'')+'>'+esc(r.name)+'</option>'});
  if(!S.chif.rooms.some(r=>r.name==='Divers'))o+='<option value="__div__"'+(sel==='__div__'?' selected':'')+'>Divers</option>';
  o+='<option value="__new__">＋ Nouvelle pièce…</option>';
  return o;
}
function cpHtml(){
  let h='<h3 class="strong">'+(CP.replace?'Choisir le poste du catalogue':'Ajouter une intervention')+'</h3>';
  if(!CP.replace)h+='<label class="f">Dans la pièce<select id="pkRoom">'+cpRoomOptions()+'</select></label>';
  h+='<label class="f" style="margin-top:6px">Rechercher<input id="pkQ" type="search" autocomplete="off" placeholder="ex. split, plafonnier, mitigeur, peinture…"></label>';
  h+='<div class="pk-chips" id="pkChips"></div>';
  h+='<div class="pk-res" id="pkRes"></div>';
  h+=cpFreeBlock();
  h+='<div class="act" style="margin-bottom:0"><button class="btn p sm" data-act="pkClose" id="pkDone">Terminé</button></div>';
  return h;
}
function cpPaintChips(){
  const el=$('#pkChips');if(!el)return;
  const chip=(label,attr,on)=>'<button type="button" class="pk-chip'+(on?' on':'')+'" '+attr+'>'+esc(label)+'</button>';
  let h='';
  if(!CP.replace){
    if(catRecentKeys().length)h+=chip('★ Récents','data-act="pkTab" data-pt="recent"',CP.tab==='recent');
    h+=chip('📦 Packs','data-act="pkTab" data-pt="packs"',CP.tab==='packs');
  }
  h+=chip('Tout','data-act="pkTab" data-pt="search" data-c=""',CP.tab==='search'&&!CP.cat);
  cpCats().forEach(c=>{h+=chip(c.replace(' - Tapisserie - Sols','').replace(' - Encombrants - Sécurité',''),'data-act="pkTab" data-pt="search" data-c="'+esc(c)+'"',CP.tab==='search'&&CP.cat===c)});
  el.innerHTML=h;
}
function cpRow(g){
  const gi=GRILLE.indexOf(g);
  return '<button type="button" class="pk-row" data-act="pkAdd" data-gi="'+gi+'"><span class="pk-t">'+esc(g.lib)+'<small>'+esc(g.cat||'')+' · '+esc(g.unit||'u')+'</small></span><span class="pk-p">'+fmtEuro(g.prix)+'</span><span class="pk-plus">'+(CP.replace?'✓':'+')+'</span></button>';
}
function cpFreeBlock(){
  return '<details class="pk-pack" id="pkFreeBox" style="margin:8px 0"><summary style="cursor:pointer;font-weight:700;font-size:14px">＋ Ligne libre (hors catalogue)</summary>'+
    '<p class="lg" style="margin:6px 0 4px">'+(CP.replace?'Remplace ce poste par une désignation et un prix de ton choix.':'Ajoute une intervention qui n’existe pas dans le catalogue.')+'</p>'+
    '<div class="g"><label class="f">Désignation<input id="pkFreeLib" autocomplete="off" placeholder="ex. Remise en état du volet"></label>'+
    '<label class="f">Prix TTC (€)<input id="pkFreePrix" type="number" min="0" step="0.01" inputmode="decimal"></label></div>'+
    '<div class="act" style="margin:6px 0 0"><button class="btn p sm" data-act="pkFree">'+(CP.replace?'Utiliser cette ligne libre':'Ajouter la ligne libre')+'</button></div></details>';
}
function cpGroupedRows(list){
  let h='',last=null;
  list.forEach(g=>{
    if(g.cat!==last){last=g.cat;h+='<p class="pk-h">'+esc(g.cat||'Autres')+'</p>'}
    h+=cpRow(g);
  });
  return h;
}
function cpPaint(){
  const el=$('#pkRes');if(!el)return;
  let h='';
  const q=(CP.q||'').trim();
  if(CP.tab==='packs'){
    CAT_PACKS.forEach((p,i)=>{
      const r=catPackResolve(p);if(!r.lines.length)return;
      h+='<div class="pk-pack"><div class="hd"><b style="font-size:14px">'+esc(p.name)+'</b><span class="pk-p">'+fmtEuro(r.total)+'</span></div>';
      h+='<p class="lg" style="margin:2px 0">'+esc(p.desc)+'</p><ul style="margin:4px 0 6px 18px;padding:0;font-size:12px;color:var(--mut)">';
      r.lines.forEach(x=>{h+='<li>'+(x.qty>1?x.qty+' × ':'')+esc(x.g.lib)+'</li>'});
      h+='</ul><button class="btn p sm" data-act="pkPack" data-pi="'+i+'">Ajouter ce pack</button></div>';
    });
  }else if(CP.tab==='recent'&&!q){
    const rec=catRecentItems();
    h+=rec.length?rec.map(cpRow).join(''):'<p class="lg">Aucune intervention récente.</p>';
  }else if(q){
    const list=catSearch(q,{cat:CP.cat,limit:120});
    h+=list.length?'<p class="lg" style="margin:2px 0"><b>'+list.length+'</b> résultat'+(list.length>1?'s':'')+'</p>'+list.map(cpRow).join('')
      :'<p class="lg">Aucun poste ne correspond. Utilise « Ligne libre » juste en dessous.</p>';
  }else{
    // rien de saisi : tout le catalogue (ou toute la catégorie choisie)
    if(CP.replace&&!CP.cat){
      const {line}=cpFindLine(CP.replace.r,CP.replace.l);
      const sug=(line&&line.suggestions||[]).slice(0,6);
      if(sug.length)h+='<p class="pk-h">Suggestions pour ce poste</p>'+sug.map(cpRow).join('');
    }
    const order=cpCats();
    let list=GRILLE.filter(g=>!CP.cat||g.cat===CP.cat);
    list=list.map((g,i)=>({g,i})).sort((a,b)=>(order.indexOf(a.g.cat)-order.indexOf(b.g.cat))||a.g.lib.localeCompare(b.g.lib,'fr')).map(x=>x.g);
    h+=CP.cat?list.map(cpRow).join(''):cpGroupedRows(list);
  }
  el.innerHTML=h;
}
function cpUpdateCount(){
  const b=$('#pkDone');if(b)b.textContent=CP.count?'Terminé ('+CP.count+' ajoutée'+(CP.count>1?'s':'')+')':'Terminé';
}

/* ---------- ajout / remplacement ---------- */
function cpTargetRoom(){
  ensureChif();
  const sel=$('#pkRoom');
  const rid=sel?sel.value:CP.room;
  if(rid&&rid!=='__div__'&&rid!=='__new__'){const r=S.chif.rooms.find(x=>String(x.id)===String(rid));if(r)return r}
  let r=S.chif.rooms.find(x=>x.name==='Divers');
  if(!r){r={id:S.chif.nextRoomId++,name:'Divers',lines:[]};S.chif.rooms.push(r)}
  return r;
}
function cpApplyToLine(line,item){
  line.grille=item;line.lib=item.lib;line.prix=item.prix||0;line.unit=item.unit||'u';
  line.typeT=item.V!=null?(line.typeT||2):1;
  line.coef=computeCoef(item,line.etat||'BE',line.typeT);
  line.free=false;
}
function cpAdd(item,btn){
  if(!item)return;
  catPushRecent(item);
  if(CP.replace){
    const {line}=cpFindLine(CP.replace.r,CP.replace.l);
    if(line){cpApplyToLine(line,item);save()}
    hideModal();
    msg('Poste remplacé','ok',1500);
    return;
  }
  const room=cpTargetRoom();
  room.lines.push(chifLineFromItem(item));
  save();
  CP.count++;cpUpdateCount();
  msg('Ajouté : '+(item.lib.length>46?item.lib.slice(0,46)+'…':item.lib)+' → '+room.name,'ok',1600);
  const pl=btn&&btn.querySelector('.pk-plus');
  if(pl){pl.classList.add('done');pl.textContent='✓';setTimeout(()=>{if(pl.isConnected){pl.classList.remove('done');pl.textContent='+'}},900)}
}

/* ---------- mise à jour des montants sans tout redessiner ---------- */
function chifLive(){
  ensureChif();
  let ttc=0;
  S.chif.rooms.forEach(r=>{
    let rt=0;
    r.lines.forEach(l=>{
      const m=chifMontant(l);rt+=m;
      const e=document.getElementById('cm-'+r.id+'.'+l.id);if(e)e.textContent=fmtEuro(m);
      const v=document.getElementById('cv-'+r.id+'.'+l.id);
      if(v){const vi=chifVetInfo(l);v.textContent=vi.txt;v.classList.toggle('full',vi.full)}
    });
    ttc+=rt;
    const re=document.getElementById('cr-'+r.id);if(re)re.textContent=fmtEuro(rt);
  });
  const ht=ttc/1.2;
  const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=fmtEuro(t)};
  set('ct-ttc',ttc);set('ct-ht',ht);set('ct-tva',ttc-ht);
}

/* ---------- gestion des clics ---------- */
const CHIF_ACTS=new Set(['pkTab','pkAdd','pkPack','pkFree','pkClose','chifQty','chifToggleT','chifChange']);
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act;if(!CHIF_ACTS.has(act))return;
  if(act==='pkTab'){
    CP.tab=a.dataset.pt||'search';CP.cat=a.dataset.c||'';
    cpPaintChips();cpPaint();return;
  }
  if(act==='pkAdd'){cpAdd(GRILLE[+a.dataset.gi],a);return}
  if(act==='pkPack'){
    const p=CAT_PACKS[+a.dataset.pi];if(!p)return;
    const room=cpTargetRoom(),r=catPackResolve(p);
    r.lines.forEach(x=>{catPushRecent(x.g);room.lines.push(chifLineFromItem(x.g,{qty:x.qty,srcName:p.name}))});
    save();CP.count+=r.lines.length;cpUpdateCount();
    msg('Pack ajouté : '+r.lines.length+' ligne(s) → '+room.name,'ok',2000);
    return;
  }
  if(act==='pkFree'){
    const lib=(($('#pkFreeLib')&&$('#pkFreeLib').value)||'').trim()||'Intervention libre';
    const prix=parseFloat($('#pkFreePrix')&&$('#pkFreePrix').value)||0;
    if(CP.replace){
      const {line}=cpFindLine(CP.replace.r,CP.replace.l);
      if(line){Object.assign(line,{lib,prix,unit:line.unit||'u',etat:line.etat||'BE',coef:1,typeT:1,grille:null,free:true});save()}
      hideModal();
      msg('Ligne libre enregistrée','ok',1500);
      return;
    }
    const room=cpTargetRoom();
    room.lines.push({id:S.chif.nextLineId++,lib,qty:1,unit:'u',prix,etat:'BE',coef:1,typeT:1,grille:null,free:true,srcName:'',srcObs:'',suggestions:[]});
    save();CP.count++;cpUpdateCount();
    msg('Ligne libre ajoutée → '+room.name,'ok',1600);
    return;
  }
  if(act==='pkClose'){hideModal();return}
  if(act==='chifQty'){
    const {line}=cpFindLine(a.dataset.r,a.dataset.id);if(!line)return;
    line.qty=Math.max(0,Math.round(((+line.qty||0)+(+a.dataset.d))*100)/100);
    const inp=document.querySelector('input[data-chifline="'+a.dataset.r+'.'+a.dataset.id+'.qty"]');
    if(inp)inp.value=line.qty;
    save();chifLive();return;
  }
  if(act==='chifToggleT'){
    const {line}=cpFindLine(a.dataset.r,a.dataset.id);if(!line||!line.grille||line.grille.V==null)return;
    line.typeT=line.typeT===1?2:1;
    line.coef=computeCoef(line.grille,line.etat||'BE',line.typeT);
    save();render();return;
  }
  if(act==='chifChange'){chifOpenPicker(a.dataset.r,a.dataset.id);return}
});
document.addEventListener('input',e=>{
  const t=e.target;if(!t)return;
  if(t.id==='pkQ'){
    CP.q=t.value;
    // on tape un mot : on repasse sur la recherche (même depuis Packs / Récents)
    if(CP.q.trim()&&CP.tab!=='search'){CP.tab='search';CP.cat='';cpPaintChips()}
    cpPaint();
    // aucun résultat : on ouvre la ligne libre avec le texte tapé
    const box=$('#pkFreeBox'),lib=$('#pkFreeLib');
    if(box&&lib&&CP.q.trim()&&!catSearch(CP.q,{cat:CP.cat,limit:1}).length){box.open=true;if(!lib.value||lib.dataset.auto==='1'){lib.value=CP.q;lib.dataset.auto='1'}}
    return;
  }
  if(t.dataset&&t.dataset.pro){
    let p={};try{p=JSON.parse(localStorage.getItem('edl1pro')||'{}')||{}}catch(err){}
    p[t.dataset.pro]=t.value.trim();
    try{localStorage.setItem('edl1pro',JSON.stringify(p))}catch(err){}
    return;
  }
  if(t.dataset&&t.dataset.chifdate){ensureChif();S.chif.date=t.value||'';save();return}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t&&t.id==='pkRoom'&&t.value==='__new__'){
    const n=prompt('Nom de la pièce :','');
    ensureChif();
    if(n&&n.trim()){
      const r={id:S.chif.nextRoomId++,name:n.trim(),lines:[]};
      S.chif.rooms.push(r);save();
      CP.room=String(r.id);
    }
    t.innerHTML=cpRoomOptions();
  }
});
/* si le sélecteur est fermé autrement (Échap, fond), on redessine quand même l'écran de chiffrage.
   hideModal() est défini plus tard (js/export.js) : on l'enveloppe à la première ouverture. */
let cpHideWrapped=false;
function cpWrapHide(){
  if(cpHideWrapped||typeof hideModal!=='function')return;
  cpHideWrapped=true;
  const _hm=hideModal;
  hideModal=function(){
    _hm.apply(this,arguments);
    if(CP.open){CP.open=false;if(S.tab==='chif'){try{render()}catch(err){}}}
  };
}
