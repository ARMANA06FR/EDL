/* EDL 06 IMMO — identification, comparatif entrée/sortie, onglets */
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
    if(flagBase&&S.v[flagBase+'hide'])return;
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
  // Pièces (éléments + sanitaires / WC)
  S.rooms.forEach(r=>{
    const ex=S.x[r.id]||[];
    TPL[r.t].i.forEach((x,i)=>{const k=r.id+'.t'+i;const nm=(S.v[k+'nm']||'').trim()||x[0];add(r.n,nm,k+'s',k+'b',k)});
    ex.forEach(e=>{const k=r.id+'.'+e.id;const nm=(S.v[k+'nm']||'').trim()||e.n;add(r.n,nm,k+'s',k+'b',k)});
    if(r.t==='sdb'){
      SN.forEach((n,i)=>{const k='sn'+r.id+'.'+i+'.';const nm=(S.v[k+'nm']||'').trim()||n;add(r.n,nm,k+'s',k+'b',k)});
      (Array.isArray(S.san&&S.san[r.id])?S.san[r.id]:[]).forEach(eid=>{const k='sn'+r.id+'.x'+eid+'.';const nm=(S.v[k+'nm']||'').trim()||'Lavabo';add(r.n,nm,k+'s',k+'b',k)});
      // Bloc WC éventuellement présent dans une SDB
      const kg='wcg'+r.id+'.';
      if(!S.v[kg+'hide']&&(WCF.some((c,j)=>bv[kg+j]||S.v[kg+j])||S.v[kg+'1']||S.v[kg+'2'])){
        // état synthétique : pire composant
        let worst1='',worst2='',w1=-1,w2=-1;
        WCF.forEach((c,j)=>{
          const a=bv[kg+j],b=S.v[kg+j];
          if(SEV[a]!==undefined&&SEV[a]>w1){w1=SEV[a];worst1=a}
          if(SEV[b]!==undefined&&SEV[b]>w2){w2=SEV[b];worst2=b}
        });
        // Lignes par composant WC
        WCF.forEach((c,j)=>add(r.n,c,kg+j,kg+'b',null));
        // Flags globaux du bloc WC
        if(S.v[kg+'1']||S.v[kg+'2']){
          const nm=(S.v[kg+'nm']||'').trim()||'WC';
          out.push({roomLabel:r.n,name:nm,sk:kg+'flag',obsKey:kg+'b',s1:worst1||'—',s2:worst2||'—',status:'deg',flag1:!!S.v[kg+'1'],flag2:!!S.v[kg+'2'],trch1:0,trch2:0,trchDiff:0,flagBase:kg});
        }
      }
    }
    if(r.t==='wc'){
      const kg='wcg'+r.id+'.';
      if(!S.v[kg+'hide'])WCF.forEach((c,j)=>add(r.n,c,kg+j,kg+'b',null));
      if(!S.v[kg+'hide']&&(S.v[kg+'1']||S.v[kg+'2'])){
        const nm=(S.v[kg+'nm']||'').trim()||'WC';
        let worst1='',worst2='',w1=-1,w2=-1;
        WCF.forEach((c,j)=>{
          const a=bv[kg+j],b=S.v[kg+j];
          if(SEV[a]!==undefined&&SEV[a]>w1){w1=SEV[a];worst1=a}
          if(SEV[b]!==undefined&&SEV[b]>w2){w2=SEV[b];worst2=b}
        });
        out.push({roomLabel:r.n,name:nm,sk:kg+'flag',obsKey:kg+'b',s1:worst1||'—',s2:worst2||'—',status:'deg',flag1:!!S.v[kg+'1'],flag2:!!S.v[kg+'2'],trch1:0,trch2:0,trchDiff:0,flagBase:kg});
      }
      const ks='wcs'+r.id+'.';
      const nmLav=(S.v[ks+'nm']||'').trim()||'Lave-main';
      add(r.n,nmLav,ks+'s',ks+'b',ks);
      (Array.isArray(S.san&&S.san[r.id])?S.san[r.id]:[]).forEach(eid=>{const k='sn'+r.id+'.x'+eid+'.';const nm=(S.v[k+'nm']||'').trim()||'Lave-main';add(r.n,nm,k+'s',k+'b',k)});
    }
  });
  // Inventaire mobilier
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
    out.push({roomLabel:'Inventaire',name:label+(detail.length?' — '+detail.join(', '):''),sk:k+'.qtydeg',obsKey:k+'b',s1,s2,status,flag1,flag2,trch1:0,trch2:0,trchDiff:0,flagBase:k});
  });
  // Clés
  const bKl=S.baseline.kl||[];
  const klSeen=new Set();
  S.kl.forEach(cur=>{
    klSeen.add(cur.id);
    const base=bKl.find(b=>b.id===cur.id);
    const k='kl'+cur.id+'.';
    const q1=base?(parseInt(bv[k+'q'])||0):0,q2=parseInt(S.v[k+'q'])||0;
    const s1=base?bv[k+'s']:undefined,s2=S.v[k+'s'];
    const flag1=!!S.v[k+'1'],flag2=!!S.v[k+'2'];
    let status='same',detail=[];
    if(base&&q2<q1){status='deg';detail.push('qté '+q1+' → '+q2)}
    if(s1!==s2&&(SEV[s1]!==undefined||SEV[s2]!==undefined)){
      if(SEV[s1]!==undefined&&SEV[s2]!==undefined){
        if(SEV[s2]>SEV[s1])status='deg';
        else if(SEV[s2]<SEV[s1]&&status==='same')status='better';
      }else if(status==='same')status='diff';
      detail.push('état '+(s1||'—')+' → '+(s2||'—'));
    }
    if(flag1||flag2)status='deg';
    if(status==='same'&&!flag1&&!flag2)return;
    out.push({roomLabel:'Clés',name:(cur.n||'Clé')+(detail.length?' — '+detail.join(', '):''),sk:k+'s',obsKey:k+'b',s1:s1||(base?String(q1):'—'),s2:s2||String(q2),status,flag1,flag2,trch1:0,trch2:0,trchDiff:0,flagBase:k});
  });
  // Clés présentes à l'entrée mais absentes à la sortie
  bKl.forEach(base=>{
    if(klSeen.has(base.id))return;
    const k='kl'+base.id+'.';
    const q1=parseInt(bv[k+'q'])||0;
    out.push({roomLabel:'Clés',name:(base.n||'Clé')+' — absente à la sortie'+(q1?' (qté entrée '+q1+')':''),sk:k+'missing',obsKey:null,s1:String(q1||'—'),s2:'0',status:'deg',flag1:false,flag2:false,trch1:0,trch2:0,trchDiff:0,flagBase:null});
  });
  // Annexes
  const bAn=S.baseline.an||[];
  S.an.forEach(cur=>{
    const base=bAn.find(b=>b.id===cur.id);
    const k='an'+cur.id+'.';
    const label=cur.n||'Annexe';
    // Porte / serrure : comparaison d'état (sans flags pour éviter le doublon)
    add('Annexes',label+' — porte',k+'p',k+'b',null);
    add('Annexes',label+' — serrure',k+'s',k+'b',null);
    // Flags globaux de l'annexe
    const flag1=!!S.v[k+'1'],flag2=!!S.v[k+'2'];
    if(flag1||flag2){
      out.push({roomLabel:'Annexes',name:label,sk:k+'flag',obsKey:k+'b',s1:'—',s2:'—',status:'deg',flag1,flag2,trch1:0,trch2:0,trchDiff:0,flagBase:k});
    }
    // m³ à vider en hausse
    const m1=base?parseFloat(bv[k+'m'])||0:0,m2=parseFloat(S.v[k+'m'])||0;
    if(m2>m1){
      out.push({roomLabel:'Annexes',name:label+' — volume à vider',sk:k+'m',obsKey:k+'b',s1:String(m1),s2:String(m2),status:'deg',flag1:false,flag2:false,trch1:0,trch2:0,trchDiff:0,flagBase:null});
    }
  });
  // Équipements (blocs avec état / flags de sortie)
  [
    ['equi.chf.','Chauffage','chfObs'],
    ['equi.ecs.','Eau chaude sanitaire (ECS)','ecsObs'],
    ['equi.daaf.','Détecteurs de fumée (DAAF)','daafObs'],
    ['equi.sec.','Sécurité','secObs'],
    ['equi.inc.','Incendie','incObs'],
    ['equi.net.','Internet','netObs']
  ].forEach(([prefix,label,obs])=>add('Équipements',label,prefix+'s',obs,prefix));
  // Certificats d'entretien / ramonage : « Non présenté » en sortie → dégradation
  [
    ['chfEntretien','Chauffage — certificat d’entretien'],
    ['chfRamonage','Chauffage — certificat de ramonage'],
    ['ecsEntretien','ECS — certificat d’entretien']
  ].forEach(([key,label])=>{
    const s2=S.v[key];
    if(s2!=='Non présenté')return;
    const s1=bv[key]||'—';
    out.push({roomLabel:'Équipements',name:label,sk:key,obsKey:null,s1,s2,status:'deg',flag1:false,flag2:false,trch1:0,trch2:0,trchDiff:0,flagBase:null});
  });
  // Nettoyage général
  if(S.v.net==='Moyen'||S.v.net==='Médiocre'){
    out.push({roomLabel:'Nettoyage général',name:'État du nettoyage à la sortie',sk:'netg_flag',obsKey:'netgb',s1:'—',s2:S.v.net,status:'deg',flag1:false,flag2:false,trch1:0,trch2:0,trchDiff:0,flagBase:null});
  }
  return out;
}
function edlProgress(){
  const entries=typeof allTabEntries==='function'?allTabEntries():[];
  const work=entries.filter(([id])=>id!=='cli'&&id!=='cat');
  const total=work.length||1;
  const done=work.filter(([id])=>tabDone(id)).length;
  return {done,total,pct:Math.round(done*100/total)};
}
function homeBackBar(title){
  return `<div class="home-back"><button type="button" class="btn sm" data-act="goHome" aria-label="Retour à l'accueil">← Accueil</button><strong>${esc(title||'')}</strong></div>`;
}
function checklistItem(go,title,sub,status){
  // status: 'done' | 'busy' | 'todo'
  const mark=status==='done'?'✓':(status==='busy'?'!':'');
  const cls=status==='done'?'is-done':(status==='busy'?'is-busy':'');
  const stLab=status==='done'?'Terminé':(status==='busy'?'En cours':'À faire');
  return `<button type="button" class="check-item ${cls}" data-act="goTab" data-tab="${go}">
    <span class="check-mark" aria-hidden="true">${mark}</span>
    <span class="check-body"><strong>${esc(title)}</strong>${sub?`<span class="check-sub">${esc(sub)}</span>`:''}</span>
    <span class="check-status">${esc(stLab)}</span>
  </button>`;
}
function sectionStatus(id){
  if(tabDone(id))return 'done';
  if(tabStarted(id))return 'busy';
  return 'todo';
}
function renderHome(){
  const prog=edlProgress();
  const sens=S.v.sensS&&!S.v.sensE?'Sortie':(S.v.sensE&&!S.v.sensS?'Entrée':(S.v.sensE&&S.v.sensS?'Entrée / Sortie':'EDL'));
  const client=(S.v.client||'').trim()||'Sans client';
  const adr=(S.v.adr||'').trim();
  const ville=(S.v.ville||'').trim();
  const lieu=[adr,ville].filter(Boolean).join(', ')||'Adresse non renseignée';
  const rdv=[S.v.date,S.v.heure].filter(Boolean).join(' · ')||'';

  // Prochaine section à faire (pour CTA)
  const sequence=[];
  sequence.push(['gen','Identité & RDV']);
  sequence.push(['cpt','Compteurs']);
  sequence.push(['equi','Équipements']);
  S.rooms.forEach(r=>sequence.push([r.id,r.n||'Pièce']));
  sequence.push(['inv','Inventaire mobilier']);
  sequence.push(['ann','Annexes']);
  sequence.push(['cles','Clés']);
  if(isSortant())sequence.push(['net','Nettoyage']);
  if(S.baseline){sequence.push(['cmp','Comparatif']);sequence.push(['chif','Chiffrage']);}
  sequence.push(['sig','Signatures & documents']);
  const next=sequence.find(([id])=>!tabDone(id));

  let h='';
  h+=`<div class="home-hero check-hero">
    <div class="home-hero-top"><span class="home-badge">${esc(sens)}</span><span class="home-pct">${prog.pct} %</span></div>
    <h2 class="home-title">${esc(client)}</h2>
    <div class="home-meta">${esc(lieu)}</div>
    ${rdv?`<div class="home-meta">${esc(rdv)}</div>`:''}
    <div class="home-progress"><span style="width:${prog.pct}%"></span></div>
    <div class="home-meta">${prog.done} / ${prog.total} sections terminées</div>
    ${next?`<button type="button" class="btn p home-cta" data-act="goTab" data-tab="${next[0]}">Continuer — ${esc(next[1])}</button>`:
      `<button type="button" class="btn p home-cta" data-act="goTab" data-tab="sig">Visite terminée — signatures</button>`}
  </div>`;

  h+=`<div class="home-actions">
    <button type="button" class="btn" data-act="goHomeNew">＋ Nouveau</button>
    <button type="button" class="btn" data-act="goTab" data-tab="lib">📂 Mes EDL</button>
    <button type="button" class="btn" data-act="goTab" data-tab="cloud">☁ Cloud</button>
    <button type="button" class="btn" data-act="goTab" data-tab="cli">👥 Clients</button>
    <button type="button" class="btn" data-act="goTab" data-tab="cat">📖 Catalogue</button>
  </div>`;

  h+=`<div class="check-list">`;
  h+=`<div class="check-group-label">Déroulé de la visite</div>`;

  // 1. Présentation
  {
    const st=sectionStatus('gen');
    const bits=[];
    if(S.v.sensE||S.v.sensS)bits.push(sens);
    if((S.v.client||'').trim())bits.push('client');
    h+=checklistItem('gen','Identité & RDV',bits.join(' · ')||'Type, client, RDV, locataires',st);
  }
  // 2. Compteurs
  h+=checklistItem('cpt','Compteurs',(S.cp||[]).length?((S.cp.length)+' compteur'+(S.cp.length>1?'s':'')):'Eau, électricité, gaz…',sectionStatus('cpt'));
  // 3. Équipements
  h+=checklistItem('equi','Équipements',tabDone('equi')?'Terminé':(tabStarted('equi')?'Chauffage, DAAF, sécurité…':'Chauffage, ECS, DAAF…'),sectionStatus('equi'));

  // 4. Pièces (une ligne chacune, ordre métier)
  h+=`<div class="check-group-label">Pièces</div>`;
  S.rooms.forEach(r=>{
    const st=sectionStatus(r.id);
    let sub='';
    if(st==='busy')sub='En cours de saisie';
    else if(st==='done')sub='Section terminée';
    else sub=(TPL[r.t]&&TPL[r.t].l)||'';
    h+=checklistItem(r.id,r.n||'Pièce',sub,st);
  });

  h+=`<div class="check-group-label">Fin de visite</div>`;
  h+=checklistItem('inv','Inventaire mobilier',(S.iv||[]).length?(S.iv.length+' objet'+(S.iv.length>1?'s':'')):'Meubles et objets',sectionStatus('inv'));
  h+=checklistItem('ann','Annexes',(S.an||[]).length?(S.an.length+' annexe'+(S.an.length>1?'s':'')):'Cave, garage, boîte aux lettres…',sectionStatus('ann'));
  h+=checklistItem('cles','Clés',(typeof total==='function'?total()+' remise'+(total()>1?'s':''):'Remise des clés'),sectionStatus('cles'));
  if(isSortant()){
    h+=checklistItem('net','Nettoyage',S.v.net||'État du logement à la sortie',sectionStatus('net'));
  }
  if(S.baseline){
    h+=checklistItem('cmp','Comparatif entrée / sortie','Écarts et dégradations',sectionStatus('cmp'));
    h+=checklistItem('chif','Chiffrage','Devis et retenues',sectionStatus('chif'));
  }
  h+=checklistItem('sig','Signatures & documents','Clôture de l’EDL',sectionStatus('sig'));
  h+=`</div>`;
  return h;
}
function renderRoomsHub(){
  // Conservé : liste pièces (accès aussi via onglet Pièces)
  let h=homeBackBar('Pièces');
  h+=`<div class="check-list">`;
  S.rooms.forEach(r=>{
    h+=checklistItem(r.id,r.n||'Pièce',tabDone(r.id)?'Terminée':(tabStarted(r.id)?'En cours':'À faire'),sectionStatus(r.id));
  });
  h+=`</div>`;
  h+=`<div class="act" style="margin-top:12px"><select id="nt" style="width:auto">${Object.entries(TPL).map(([k,v])=>`<option value="${k}">${esc(v.l)}</option>`).join('')}</select><button class="btn sm" data-act="add">Ajouter une pièce</button></div>`;
  return h;
}
function tabs(){
  const nav=$('#tabs');
  if(!nav)return;
  const hadFocus=nav.contains(document.activeElement);
  // Accueil : pas de bandeau d'onglets (hub cartes)
  if(S.tab==='home'){
    nav.innerHTML='';
    nav.hidden=true;
    const app=$('#app');if(app)app.removeAttribute('aria-labelledby');
    return;
  }
  nav.hidden=false;
  // Bandeau compact : Accueil + contexte module
  const t=[['home','Accueil'],['gen','Identité'],['cpt','Compteurs'],['equi','Équipements'],['rooms','Pièces'],['inv','Inventaire'],['ann','Annexes'],['cles','Clés']];
  if(isSortant())t.push(['net','Nettoyage']);
  if(S.baseline){t.push(['cmp','Comparatif']);t.push(['chif','Chiffrage']);}
  t.push(['sig','Signatures']);
  // Si on est dans une pièce, garder rooms + nom pièce actif via classe
  const room=S.rooms.find(r=>r.id===S.tab);
  nav.innerHTML=t.map(([k,l])=>{
    let on=S.tab===k||(k==='rooms'&&!!room);
    let cls='tb'+(on?' on':'');
    if(k!=='home'&&k!=='rooms'){
      if(tabDone(k))cls+=' done';
      else if(tabStarted(k))cls+=' started';
    }
    if(k==='rooms'){
      const rd=S.rooms.filter(r=>tabDone(r.id)).length;
      if(rd===S.rooms.length&&S.rooms.length)cls+=' done';
      else if(S.rooms.some(r=>tabStarted(r.id)||tabDone(r.id)))cls+=' started';
    }
    return `<button role="tab" id="tab-${esc(k)}" class="${cls}" data-tab="${k}" aria-selected="${on}" aria-controls="app" tabindex="${on?0:-1}">${esc(l)}</button>`;
  }).join('');
  if(room){
    nav.insertAdjacentHTML('beforeend', `<button role="tab" class="tb on room-tab" data-tab="${room.id}" aria-selected="true">${esc(room.n||'Pièce')}</button>`);
  }
  if(hadFocus){const b=document.getElementById('tab-'+S.tab);if(b)b.focus()}
  const app=$('#app');if(app)app.setAttribute('aria-labelledby','tab-'+S.tab);
}
const total=()=>S.kl.reduce((a,o)=>a+(parseInt(S.v['kl'+o.id+'.q'])||0),0);
