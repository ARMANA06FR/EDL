/* EDL 06 IMMO — rendu des onglets */
function render(){
  try{renderCore()}
  catch(e){
    console.error(e);
    const detail=(e&&e.message)?String(e.message).slice(0,140):'erreur inconnue';
    msg('Erreur d’affichage ('+detail+') — touche « Nouveau » si le formulaire reste bloqué');
  }
}
function renderCore(){
  if(!S.san||typeof S.san!=='object')S.san={};
  if(!S.x||typeof S.x!=='object')S.x={};
  if(typeof san!=='function'){
    // Secours si forms.js ancien encore en cache
    window.san=function(id){
      let h='<h3>Sanitaires</h3>';
      (typeof SN!=='undefined'?SN:['Baignoire','Douche','Lavabo','Bidet']).forEach((n,i)=>{
        h+=(typeof sanItem==='function'?sanItem('sn'+id+'.'+i+'.',n,null,'',id):'');
      });
      return h;
    };
  }
  tabs();const a=$('#app'),T=S.tab;let h='';
  if(T==='home'){h=renderHome()}
  else if(T==='rooms'){h=renderRoomsHub()}
  else if(T==='gen'){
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
      h+=`<div class="it"><div class="hd"><b>Locataire entrant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button><button class="mini d" data-act="delloc0" data-confirm="1" data-side="E" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></span></div><div class="g">${[['ent','Nom'],['entem','E-mail'],['entte','Téléphone']].map(fld).join('')}</div>${repField('entrep','Représentant(s)')}</div>`;
      (S.locE||[]).forEach((o,i)=>{
        const p='locE'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire entrant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button><button class="mini d" data-act="delloc" data-confirm="1" data-side="E" data-id="${o.id}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></span></div><div class="g"><label class="f">Nom<input data-k="${p}n" value="${esc(S.v[p+'n']||'')}"></label><label class="f">E-mail<input data-k="${p}em" value="${esc(S.v[p+'em']||'')}"></label><label class="f">Téléphone<input data-k="${p}te" value="${esc(S.v[p+'te']||'')}"></label></div>${repField(p+'rep','Représentant(s)')}</div>`;
      });
    }
    if(!eO){
      h+=`<div class="it"><div class="hd"><b>Locataire sortant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button><button class="mini d" data-act="delloc0" data-confirm="1" data-side="S" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></span></div>
        <div class="g">${[['sor','Nom'],['sorem','E-mail'],['sorte','Téléphone']].map(fld).join('')}</div>
        <div class="g" style="margin-top:8px">${[['nadr','Nouvelle adresse'],['ncp','Code postal'],['nville','Ville']].map(fld).join('')}</div>
        ${repField('sorrep','Représentant(s)')}</div>`;
      (S.locS||[]).forEach((o,i)=>{
        const p='locS'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire sortant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button><button class="mini d" data-act="delloc" data-confirm="1" data-side="S" data-id="${o.id}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></span></div>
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
  else if(T==='cloud')h=renderCloud();
  else if(T==='cpt')h=`<h2>Compteurs</h2>${meters()}${photoBlock('cpt')}<div class="act"><button class="btn ${S.v['cpt.done']?'p':''} sm" data-act="donebtn" data-r="cpt">${S.v['cpt.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='equi')h=renderEqui();
  else if(T==='ann')h=`<h2>Annexes</h2>${dynList(S.an,'an',(k,o)=>`<div class="g">${['Cave','Garage','Grenier'].includes(o.n)?`<label class="f">N°<input data-k="${k}num" value="${esc(S.v[k+'num']||'')}"></label>`:''}<label class="f">Porte${sel(k+'p',SS)}</label><label class="f">Serrure${sel(k+'s',SS)}</label><label class="f">m³ à vider<input data-k="${k}m" value="${esc(S.v[k+'m']||'')}"></label></div>${sortieFlags(k)}${ob(k)}`)}${photoBlock('ann')}<div class="act"><button class="btn ${S.v['ann.done']?'p':''} sm" data-act="donebtn" data-r="ann">${S.v['ann.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='cles')h=`<h2>Clés remises</h2>${dynList(S.kl,'kl',(k,o)=>`<div class="g"><label class="f" style="max-width:90px">Quantité<input type="number" min="0" max="999" inputmode="numeric" data-k="${k}q" value="${esc(S.v[k+'q']||'')}"></label><label class="f">État${sel(k+'s',SS)}</label></div>${sortieFlags(k)}<label class="f">Observations<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea></label>`)}<p><b>Total clés : <span id="tot">${total()}</span></b></p><h3>Observations générales</h3>${ob('clesg')}${photoBlock('cles')}<div class="act"><button class="btn ${S.v['cles.done']?'p':''} sm" data-act="donebtn" data-r="cles">${S.v['cles.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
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
        extra=`<div class="row"><label class="f imp-lab"><input type="checkbox" class="imp-chk" data-act="impchk" data-k="${ik}" ${imp?'checked':''}> Imputable au locataire</label><label class="f" style="width:140px">Coût estimé (€)<input type="number" min="0" step="0.01" inputmode="decimal" data-k="${ck}" value="${esc(S.v[ck]||'')}"></label></div>`;
      }
      const flagBadges=`${x.flag1?'<span class="badge deg">1 · À réparer</span>':''}${x.flag2?'<span class="badge deg">2 · À nettoyer</span>':''}${x.trchDiff>0?'<span class="badge deg">TrCh +'+x.trchDiff+'</span>':''}`;
      const bv=(S.baseline&&S.baseline.v)||{};
      const obsIn=x.obsKey?(bv[x.obsKey]||''):'';
      const obsOut=x.obsKey?(S.v[x.obsKey]||''):'';
      let obs='';
      if(x.obsKey&&(obsIn||obsOut||x.status!=='same')){
        obs='<div class="g" style="margin-top:6px">';
        obs+=`<label class="f">Obs. entrée<textarea disabled rows="2" style="resize:none;min-height:38px">${esc(obsIn||'—')}</textarea></label>`;
        obs+=`<label class="f">Obs. sortie<textarea class="ob" rows="2" data-k="${esc(x.obsKey)}" placeholder="Observation de sortie (modifiable)" style="min-height:38px">${esc(obsOut)}</textarea></label>`;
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
    if(!TPL[r.t]){console.error('Type de pièce inconnu',r.t);msg('Type de pièce inconnu : '+(r.t||'—'));S.tab='gen';return render()}
    h=`<label class="f">Nom de la pièce<input data-rn="${r.id}" value="${esc(r.n)}"></label>`;
    if(r.t==='balcon')h+=`<label class="f">Pièce associée${sel(r.id+'.assoc',S.rooms.filter(x=>x.id!==r.id).map(x=>x.n))}</label>`;
    h+=`<p class="lg">NV non vérifié · NF neuf · BE bon état · EU état d’usage · ME mauvais état · HS hors service ${isSortant()?'· 1 à changer/réparer · 2 à nettoyer':''}</p>`;
    h+=roomItems(r);
    if(r.t!=='sdb'&&r.t!=='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    if(r.t==='sdb')h+=san(r.id)+wcCard(r.id);
    if(r.t==='wc'){
      h+=wcCard(r.id);
      h+=sanItem('wcs'+r.id+'.','Lave-main',SC_LAV,'',r.id);
      const sanEx=Array.isArray(S.san&&S.san[r.id])?S.san[r.id]:[];sanEx.forEach(eid=>{h+=sanItem('sn'+r.id+'.x'+eid+'.','Lave-main',SC_LAV,`<button class="mini d" data-act="delsan" data-confirm="1" data-r="${r.id}" data-id="${eid}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button>`,r.id)});
    }
    if(r.t==='sdb'||r.t==='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    h+=hiddenPanel(r);
    h+=photoBlock(r.id);
    h+=`<div class="act"><button class="btn ${S.v[r.id+'.done']?'p':''} sm" data-act="donebtn" data-r="${r.id}">${S.v[r.id+'.done']?'✓ Pièce terminée':'Marquer la pièce comme terminée'}</button></div>`;
    h+=`<h3>Ajouter une pièce</h3><div class="act"><select id="nt" style="width:auto">${Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('')}</select><button class="btn sm" data-act="add">Ajouter</button><button class="btn d sm" data-act="del" data-r="${r.id}">Supprimer cette pièce</button></div>`;
  }
  if(T!=='home'&&T!=='rooms'&&typeof homeBackBar==='function'){
    const room=S.rooms.find(r=>r.id===T);
    const titles={gen:'Identité & RDV',cli:'Clients',lib:'Mes EDL',cloud:'Cloud',cpt:'Compteurs',equi:'Équipements',inv:'Inventaire',ann:'Annexes',cles:'Clés',net:'Nettoyage',cmp:'Comparatif',chif:'Chiffrage',sig:'Signatures',cat:'Catalogue'};
    const title=room?(room.n||'Pièce'):(titles[T]||'');
    h=homeBackBar(title)+h;
  }
  a.innerHTML=h;
  a.querySelectorAll('textarea.ob').forEach(grow);
  if(T==='sig')sigInit();
  if(T==='cloud'&&typeof cloudOnShow==='function')cloudOnShow();
}
