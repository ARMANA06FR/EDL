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
    TPL[r.t].i.forEach((x,i)=>{const k=r.id+'.t'+i;const nm=(S.v[k+'nm']||'').trim()||x[0];add(r.n,nm,k+'s',k+'b',k)});
    ex.forEach(e=>{const k=r.id+'.'+e.id;const nm=(S.v[k+'nm']||'').trim()||e.n;add(r.n,nm,k+'s',k+'b',k)});
    if(r.t==='sdb'){SN.forEach((n,i)=>{const k='sn'+r.id+'.'+i+'.';const nm=(S.v[k+'nm']||'').trim()||n;add(r.n,nm,k+'s',k+'b')});(S.san[r.id]||[]).forEach(eid=>{const k='sn'+r.id+'.x'+eid+'.';const nm=(S.v[k+'nm']||'').trim()||'Lavabo';add(r.n,nm,k+'s',k+'b')})}
    if(r.t==='wc'){const kg='wcg'+r.id+'.';WCF.forEach((c,j)=>add(r.n,c,kg+j,null));const ks='wcs'+r.id+'.';const nmLav=(S.v[ks+'nm']||'').trim()||'Lave-main';add(r.n,nmLav,ks+'s',ks+'b')}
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
