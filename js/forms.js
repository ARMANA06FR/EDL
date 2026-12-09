/* EDL 06 IMMO — composants de formulaire, pièces, compteurs, contrôles de cohérence */
/** Boutons 1/2 en sortie uniquement */
function sortieFlags(k){
  if(typeof isSortant!=='function'||!isSortant())return '';
  return '<div class="rsub"><button class="c'+(S.v[k+'1']?' on':'')+'" data-k="'+k+'1" data-t="1">1 · À réparer</button><button class="c'+(S.v[k+'2']?' on':'')+'" data-k="'+k+'2" data-t="1">2 · À nettoyer</button></div>';
}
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
  const equiBlock=(title,body,flagKey)=>{
  const etat=flagKey&&isSortant()?`<div class="row" style="margin-top:6px"><label class="f" style="width:auto;min-width:120px">État${sel(flagKey+'s',SS,true)}</label>${sortieFlags(flagKey)}</div>`:'';
  return `<div class="it"><div class="hd"><b>${esc(title)}</b></div><div class="g">${body}</div>${etat}</div>`;
};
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
  h+=equiBlock('Chauffage',ch,'equi.chf.');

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
  h+=equiBlock('Eau chaude sanitaire (ECS)',ecs,'equi.ecs.');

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
  h+=equiBlock('Détecteurs de fumée (DAAF)',daaf,'equi.daaf.');

  // --- Sécurité ---
  let sec='';
  sec+=fld(['secItems','Éléments',['Alarme','Centrale','Clavier','Sirène','Détecteur de mouvement','Coupure d’urgence électrique']]);
  if(multiVal('secItems').includes('Détecteur de mouvement'))sec+=fld(['secDetNb','Nombre de détecteurs de mouvement']);
  sec+=fld(['secObs','Observations sécurité','textarea']);
  h+=equiBlock('Sécurité',sec,'equi.sec.');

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
  h+=equiBlock('Incendie',incb,'equi.inc.');

  // --- Internet ---
  let net='';
  net+=fld(['netItems','Éléments',['Box internet','Borne wifi','Baie de brassage']]);
  if(multiVal('netItems').includes('Borne wifi'))net+=fld(['netWifiNb','Nombre de bornes wifi']);
  net+=fld(['netObs','Observations internet','textarea']);
  h+=equiBlock('Internet',net,'equi.net.');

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
  return `<div class="it${warn?' warn':filled?' filled':''}"><div class="hd"><input class="it-title" data-iname="${esc(p)}" data-ikey="${esc(key)}" value="${esc(displayName)}">${nbFields}<span class="hd-actions"><button class="mini" data-act="dup" data-r="${p}" data-b="${esc(dupBase??name)}" data-i="${esc(key)}" title="Ajouter une ligne ${esc(displayName)} juste en dessous">+</button>${removable?`<button class="mini d" data-act="delx" data-confirm="1" data-r="${p}" data-id="${esc(key)}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button>`:`<button class="mini d" data-act="hidek" data-confirm="1" data-k="${esc(k)}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button>`}</span></div>
  ${cnRow}
  ${(opts||opts2)?`<div class="row sel-row">${opts?sel(k+'o',opts):''}${opts2?sel(k+'o2',opts2):''}</div>`:''}
  ${chk?`<div class="row">${chk.map((c,j)=>`<button class="c${S.v[k+'x'+j]?' on':''}" data-k="${k}x${j}" data-t="1">${esc(c)}</button>`).join('')}</div>`:''}
  ${cond&&S.v[k+'o']===cond.when?`<div class="g cn"><label class="f">${cond.label}<input type="number" min="0" inputmode="numeric" data-k="${k}cc" value="${esc(S.v[k+'cc']||'')}"></label></div>`:''}
  ${noetat?'':`<div class="row">${ST.map(([c,t,col])=>chip(k+'s',c,c,t,col)).join('')}</div>`}
  ${flags&&sortant?`<div class="rsub">${fl('1','1 · À réparer')}${fl('2','2 · À nettoyer')}</div>`:''}
  <div class="obs-row">${trchBtn}${ob(k)}</div></div>`;
}
function roomItems(r){
  const ex=Array.isArray(S.x&&S.x[r.id])?S.x[r.id]:[];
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
    return (S.v[r.id+'.t'+i+'hide']?'':item(r.id,'t'+i,x))+ex.filter(e=>e.base===base).map(e=>item(r.id,e.id,extraDef(e,x),true,e.base)).join('');
  }).join('');
  h+=ex.filter(e=>!e.base).map(e=>item(r.id,e.id,extraDef(e))).join('');
  return h;
}
const SC_LAV=SC.filter(c=>!['Flexible','Douchette','Inverseur'].includes(c));
const sanItem=(k,n,cols,extra,roomId)=>{if(S.v[k+'hide'])return '';cols=cols||SC;const display=S.v[k+'nm']||n;return `<div class="it${S.v[k+'s']?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupsan" data-r="${roomId||''}" title="Dupliquer juste en dessous">+</button>${extra||`<button class="mini d" data-act="hidek" data-confirm="1" data-k="${esc(k)}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button>`}</div><div class="g"><label class="f">Revêtement${sel(k+'r',REV)}</label><label class="f">État${sel(k+'s',SS,true)}</label>${cols.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${sortieFlags(k)}${ob(k)}</div>`};
const san=id=>{
  let h='<h3>Sanitaires</h3>';
  SN.forEach((n,i)=>{h+=sanItem('sn'+id+'.'+i+'.',n,null,'',id);});
  const extras=Array.isArray(S.san&&S.san[id])?S.san[id]:[];
  extras.forEach(eid=>{h+=sanItem('sn'+id+'.x'+eid+'.','Lavabo',null,`<button class="mini d" data-act="delsan" data-confirm="1" data-r="${id}" data-id="${eid}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button>`,id);});
  return h;
};
const wcCard=id=>{const k='wcg'+id+'.';if(S.v[k+'hide'])return '';const filled=WCF.some((c,j)=>S.v[k+j]);const display=S.v[k+'nm']||'WC';return `<div class="it${filled?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupwc" data-r="${id}" title="Dupliquer le bloc WC">+</button><button class="mini d" data-act="hidek" data-confirm="1" data-k="${esc(k)}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></div><div class="g">${WCF.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${sortieFlags(k)}${ob(k)}</div>`};
const meters=()=>`<h3>Compteurs</h3>`+S.cp.map(c=>{const k='cp'+c.id,l=MT[c.t],f=(s,t)=>`<label class="f">${t}<input data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  const svc=`<div class="seg"><span>État</span><button class="c${S.v[k+'svc']==='En service'?' on':''}" data-k="${k}svc" data-v="En service">En service</button><button class="c${S.v[k+'svc']==='Coupé(e)'?' on':''}" data-k="${k}svc" data-v="Coupé(e)">Coupé(e)</button></div>`;
  return `<div class="it"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-cpname="${c.id}" value="${esc(c.t)}"><button class="mini" data-act="dupcp" data-r="${c.id}" title="Dupliquer juste en dessous">+</button><button class="mini d" data-act="delcp" data-confirm="1" data-r="${c.id}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></div><div class="g">${f('n','N° compteur')}${f('e','Emplacement')}${f('a',l[0])}${l[1]?f('b',l[1]):''}</div>${svc}<label class="f">Observations<textarea class="ob" rows="1" data-k="${k}obs" placeholder="Observations">${esc(S.v[k+'obs']||'')}</textarea></label></div>`}).join('')+`<div class="act"><select id="nc" style="width:auto">${Object.keys(MT).map(t=>`<option>${t}</option>`).join('')}</select><button class="btn sm" data-act="addcp">Ajouter un compteur</button></div>`;
const ivPh=id=>`<div class="ph" id="phs-${id}">${phView(id)}</div><p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc((S.ph[id]&&S.ph[id].length)?(S.ph[id].length+' photo'+(S.ph[id].length>1?'s':'')):'')}</p><div class="act"><label class="btn sm">Photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label></div>`;
const ivRow=r=>{const k='iv'+r.id,f=(s,l)=>`<button class="c${S.v[k+s]?' on':''}" data-k="${k+s}" data-t="1">${l}</button>`,
  n=(s,l,x='')=>`<label class="f">${l}<input ${x} data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  const ttl=((S.v[k+'d']||'').trim()||'Mobilier')+((S.v[k+'p']||'').trim()?' — '+S.v[k+'p'].trim():'');
  return `<div class="it"><div class="hd"><b style="flex:1;min-width:0">${esc(ttl)}</b><span class="hd-actions"><button class="mini" data-act="dupiv" data-r="${r.id}" title="Dupliquer juste en dessous" aria-label="Dupliquer ce bloc">+</button><button class="mini d" data-act="deliv" data-confirm="1" data-r="${r.id}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></span></div><div class="g">${n('p','Pièce','list="dp"')}${n('d','Description','list="dd"')}${n('n','Nbre','type="number" min="0" inputmode="numeric"')}<label class="f">État${sel(k+'s',SS)}</label><label class="f">Aspect${sel(k+'a',SS)}</label></div>${ob(k)}${ivPh('iv'+r.id)}<div class="row">${isSortant()?f('1','1 · À réparer'):''}${isSortant()?f('2','2 · À nettoyer'):''}</div></div>`};
const photoBlock=(id,title)=>{
  const st=phStats();
  const localN=(S.ph[id]||[]).length;
  const localLab=localN?(localN+' photo'+(localN>1?'s':'')+(st.n>localN?' · total EDL : '+st.label:'')):(st.n?'Total EDL : '+st.label:'');
  const warn=storageHealth();
  const warnHtml=warn.level==='hard'?`<p class="lg" style="color:var(--hst);font-weight:600">${esc(warn.msg)}</p>`:(warn.level==='warn'?`<p class="lg" style="color:var(--eu)">${esc(warn.msg)}</p>`:'');
  const exportBtn=st.n?`<button type="button" class="btn sm" data-act="exportAllPh">Toutes les photos (ZIP)</button>`:'';
  const empty=localN?'':`<p class="empty-hint">Aucune photo pour le moment. Utilise l’appareil photo ou la galerie — tu pourras ajouter une légende sous chaque cliché.</p>`;
  return `<h3>${title||'Photos'}</h3><div class="ph" id="phs">${phView(id)}</div>${empty}<p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc(localLab)}</p>${warnHtml}<div class="act ph-actions"><label class="btn sm">Prendre une photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label>${exportBtn}</div>`;
};
function dynList(arr,tag,extra,ph){
  return arr.map(o=>{const k=tag+o.id+'.';return `<div class="it"><div class="hd"><input style="font-weight:600;border:0;background:none;padding:2px" placeholder="${tag==='kl'?'Type de clé (ex. clé plate, badge…)':''}" data-nmid="${o.id}" data-nmtag="${tag}" value="${esc(o.n)}"><button class="mini" data-act="dup${tag}" data-r="${o.id}" title="Dupliquer juste en dessous">+</button><button class="mini d" data-act="del${tag}" data-confirm="1" data-r="${o.id}" title="Supprimer ce bloc" aria-label="Supprimer ce bloc">×</button></div>${extra(k,o)}</div>`}).join('')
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
  return k.startsWith('_show_')||k==='_cliEdit'||/\.done$/.test(k)||k.endsWith('nm')||k.endsWith('hide');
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
    if(S.x&&S.x[id]&&S.x[id].length)return true;
    // Sanitaires / WC : valeurs réellement saisies
    if(Object.keys(S.v).some(k=>(k.indexOf('sn'+id+'.')===0||k.indexOf('wcs'+id+'.')===0||k.indexOf('wcg'+id+'.')===0)&&!isMetaKey(k)&&hasVal(S.v[k])))return true;
    if(S.san&&S.san[id]&&S.san[id].length)return true;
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

/* ---------- blocs masqués d'une pièce (récupérables) ---------- */
function hiddenBlocks(r){
  const out=[];
  if(!r||!TPL[r.t])return out;
  TPL[r.t].i.forEach((x,i)=>{const k=r.id+'.t'+i;if(S.v[k+'hide'])out.push({k,name:(S.v[k+'nm']||'').trim()||x[0]})});
  if(r.t==='sdb')SN.forEach((n,i)=>{const k='sn'+r.id+'.'+i+'.';if(S.v[k+'hide'])out.push({k,name:(S.v[k+'nm']||'').trim()||n})});
  if(r.t==='wc'||r.t==='sdb'){const k='wcg'+r.id+'.';if(S.v[k+'hide'])out.push({k,name:(S.v[k+'nm']||'').trim()||'WC'})}
  if(r.t==='wc'){const k='wcs'+r.id+'.';if(S.v[k+'hide'])out.push({k,name:(S.v[k+'nm']||'').trim()||'Lave-main'})}
  return out;
}
function hiddenPanel(r){
  const hb=hiddenBlocks(r);if(!hb.length)return '';
  return '<details class="it"><summary class="lg" style="cursor:pointer;margin:0"><b>Blocs supprimés ('+hb.length+')</b> — récupérables</summary>'+
    hb.map(x=>'<div class="hd" style="margin-top:6px"><span style="flex:1;min-width:0">'+esc(x.name)+'</span><button class="btn sm" data-act="unhidek" data-k="'+esc(x.k)+'">Réafficher</button></div>').join('')+'</details>';
}
