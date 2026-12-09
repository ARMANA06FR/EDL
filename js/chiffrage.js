/* EDL 06 IMMO — grille forfaitaire & chiffrage des retenues */
let GRILLE=[];
let CAT_UPGRADE_NOTE=0;
function loadGrille(){
  let saved=false;
  try{
    const raw=localStorage.getItem('edl1grille');
    if(raw){const j=JSON.parse(raw);if(Array.isArray(j)&&j.length){GRILLE=j.map(function(x){return Object.assign({},x)});saved=true}}
  }catch(e){}
  if(!saved)GRILLE=GRILLE_BASE.map(function(x){return Object.assign({},x)});
  // Catalogue enrichi : on ajoute les postes manquants sans toucher aux prix / postes déjà personnalisés
  try{
    const ver=+localStorage.getItem('edl1grilleVer')||0;
    if(typeof catUpgrade==='function'&&typeof CAT_VER!=='undefined'&&ver<CAT_VER){
      if(saved){
        const n=catUpgrade(GRILLE);
        localStorage.setItem('edl1grille',JSON.stringify(GRILLE));
        CAT_UPGRADE_NOTE=n;
        if(n)setTimeout(function(){try{msg('Catalogue enrichi : +'+n+' nouveaux postes ajoutés','ok',5000)}catch(e){}},1500);
      }
      localStorage.setItem('edl1grilleVer',String(CAT_VER));
    }
  }catch(e){}
}
function saveGrille(){
  try{localStorage.setItem('edl1grille',JSON.stringify(GRILLE));msg('Catalogue enregistré')}catch(e){msg('Catalogue : sauvegarde impossible')}
}
loadGrille();

/* ===== CHIFFRAGE (grille 2026 + vétusté) ===== */
const ETAT_FRACTION={NF:0,BE:1/3,EU:2/3};
function ageFromEtat(item,etat){if(!item||item.V==null)return 0;return item.V*(ETAT_FRACTION[etat]??0)}
function occYearsFromS(){
  const dEnt=S.v.dent||(S.baseline&&S.baseline.v&&S.baseline.v.date)||'';
  const dSor=S.v.date||'';
  if(!dEnt||!dSor)return 0;
  const d1=new Date(dEnt),d2=new Date(dSor);
  if(isNaN(d1)||isNaN(d2)||d2<d1)return 0;
  let months=(d2.getFullYear()-d1.getFullYear())*12+(d2.getMonth()-d1.getMonth());
  if(d2.getDate()<d1.getDate())months-=1;
  return Math.max(0,months)/12;
}
function occPartsFromS(){
  const y=occYearsFromS();
  const totalM=Math.round(y*12);
  return {years:Math.floor(totalM/12),months:totalM%12};
}
function fmtEuro(n){return (n??0).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
function computeShare(item,age){
  if(!item||item.V==null||item.F==null||item.A==null||item.R==null)return 100;
  if(age<=item.F)return 100;
  if(age<=item.V){let share=100-(age-item.F)*item.A;return Math.max(share,item.R)}
  return item.R;
}
function computeCoef(item,etat,typeT){
  if(typeT===1)return 1;
  if(!item||item.V==null)return 1;
  const age0=ageFromEtat(item,etat);
  const age=age0+occYearsFromS();
  const share=computeShare(item,age);
  return Math.round((share/100)*1000)/1000;
}
const EXACT_MAP={
  'Murs':['Murs - Travaux peinture','Pièce complète - Travaux peinture','Travaux toile de verre et peinture'],
  'Plafond':['Salon / Séjour - Plafond - Travaux peinture','Chambre - Plafond','Cuisine - Plafond','Entrée - Plafond','Plafond - Travaux peinture'],
  'Sol':['Réfection carrelage <= 5','Réfection parquet <= 5','Réfection dalles (sol) <= 5','Réfection lés (sol) <= 5'],
  'Plinthes':['Remplacement plinthe','Plinthes - Travaux peinture'],
  'Plinthe':['Remplacement plinthe','Plinthes - Travaux peinture'],
  'Porte d’accès':['Remplacement porte intérieure complète','Mise en peinture porte','Remplacement serrure'],
  'Porte palière':['Remplacement porte intérieure complète','Remplacement serrure à cylindre','Mise en peinture porte'],
  'Serrure':['Remplacement serrure simple','Remplacement serrure à cylindre','Remplacement cylindre','Remplacement serrure 3 points'],
  'Serrure / verrou':['Remplacement serrure simple','Remplacement serrure à cylindre','Remplacement cylindre'],
  'Verrou':['Remplacement serrure','Remplacement cylindre'],
  'Ouvertures':['Remplacement fenêtre','Remplacement double vitrage','Remplacement porte fenêtre'],
  'Volets':['Remplacement volet','Remplacement volet roulant','Remplacement moteur volet','Remplacement manivelle'],
  'Éclairage':['Remplacement Ampoule led basse consommation','Remplacement Douille E27','Remplacement Réglette'],
  'Prises':['Forfait par remplacement appareillage encastré','Forfait par remplacement appareillage applique'],
  'Chauffage':['Remplacement Convecteurs','Remplacement Panneau rayonnant','Remplacement Thermostat'],
  'Évier':['Remplacement complet évier','Remplacement évier inox 1 bac','Remplacement évier inox 2 bacs','Remplacement évier en résine'],
  'Mélangeur':['Remplacement Mitigeur'],
  'Robinets':['Remplacement Mitigeur'],
  'Siphon':['Remplacement Vidange','siphon'],
  'Joint silicone':['Remplacement joint'],
  'Ventilation':['VMC'],
  'Miroir':['miroir'],
  'Pare-douche':['pare-douche','douche'],
  'Porte-douchette':['douchette','douche'],
  'Porte-serviette':['porte-serviette'],
  'Faïence':['Réfection faïences','faïence'],
  'Crédence':['Réfection faïences évier','faïence'],
  'Plan de travail':['plan de travail'],
  'Placards':['placard'],
  'Placard sous évier':['Meuble évier'],
  'Meuble sous évier':['Meuble évier'],
  'Meubles hauts':['placard'],
  'Meubles bas':['placard'],
  'Placard sous lavabo':['Meuble'],
  'Baignoire':['Remplacement complet Baignoire','Remplacement Baignoire','Remplacement Mitigeur/bain'],
  'Douche':['Remplacement complet bac à douche','Remplacement Mitigeur douche'],
  'Lavabo':['Remplacement complet Lavabo','Remplacement Lavabo'],
  'Lave-main':['Remplacement complet Lave main','Remplacement Lave mains'],
  'WC':['wc','cuvette','abattant','chasse'],
  'Réservoir':['chasse','réservoir','wc'],
  'Cuvette':['cuvette','wc'],
  'Abattant':['abattant'],
  'Robinet de chasse':['chasse'],
  'Interphone / visiophone':['interphone','visiophone'],
  'Sonnette':['Sonnerie','Sonnette','carillon'],
  'Judas':['judas'],
  'Boîte à lettres':['boîte à lettres'],
  'Porte de garage':['porte de garage'],
  'Garde-corps':['garde-corps'],
  'Nettoyage général':['Forfait nettoyage']
};
const MAP_KW=[
  [/trous? de chevilles?|trch|rebouch/i,['Rebouchage murs']],
  [/\bmurs?\b|\bpeint|crépi|papier peint|toile de verre/i,['Travaux peinture','toile de verre','peinture']],
  [/\bplafond/i,['Plafond','Travaux peinture']],
  [/\bsols?\b|carrelage|parquet|lino|pvc|dalles?|lés\b/i,['carrelage','parquet','lés','dalles','revêtement sol']],
  [/\bplinthes?\b/i,['plinthe']],
  [/porte d.accès|porte palière|porte intérieure/i,['porte intérieure','Mise en peinture porte','serrure']],
  [/\bserrure|\bverrou|\bcylindre|\bloquet/i,['serrure','cylindre']],
  [/\bvolets?\b|roulant/i,['volet','volet roulant','moteur volet','manivelle']],
  [/fenêtre|baie|ouverture|vitrage|p\.fen/i,['fenêtre','vitrage','double vitrage','porte fenêtre']],
  [/\bprises?\b|interrupteur|appareillage/i,['appareillage','prise']],
  [/éclairage|ampoule|plafonnier|applique|douille|néon/i,['Ampoule','Douille','Réglette']],
  [/robinet|mitigeur|mélangeur/i,['Mitigeur']],
  [/\bévier\b/i,['évier','Mitigeur évier']],
  [/siphon|bonde|vidange/i,['Vidange','siphon']],
  [/joint silicone|\bjoints?\b/i,['joint']],
  [/\blavabo\b/i,['Lavabo','Mitigeur lavabo']],
  [/lave-?main/i,['Lave main','Lave mains']],
  [/\bbaignoire\b/i,['Baignoire','Mitigeur/bain']],
  [/\bdouche\b|pare-douche|douchette/i,['douche','Mitigeur douche','bac à douche']],
  [/\bwc\b|cuvette|abattant|réservoir|chasse/i,['wc','cuvette','abattant','chasse']],
  [/chauffage|radiateur|convecteur|sèche-serviette/i,['Convecteurs','Panneau rayonnant','Thermostat']],
  [/ventilation|vmc|autogyre/i,['ventilation','VMC']],
  [/faïence|crédence/i,['faïence']],
  [/\bmiroir\b/i,['miroir']],
  [/interphone|visiophone/i,['interphone','visiophone']],
  [/sonnette|sonnerie|carillon/i,['Sonnerie','Sonnette','carillon']],
  [/boîte à lettres/i,['boîte à lettres']],
  [/porte de garage/i,['porte de garage']],
  [/nettoyage|lessivage|désinfection/i,['nettoyage','lessivage']],
  [/clé|badge|émetteur|télécommande/i,['badge','télécommande']],
  [/placard/i,['Meuble','placard']],
  [/plan de travail/i,['plan de travail']]
];
function suggestCatalog(name,obs,flag1,flag2,roomLabel){
  const q=(name+' '+(obs||'')+' '+(roomLabel||'')).toLowerCase();
  const ntoks=typeof catTokens==='function'?catTokens(name):[];
  const otoks=typeof catTokens==='function'?catTokens(obs||'').filter(t=>!CAT_DEFECT.has(t)):[];
  const wantsClean=!!flag2||/\b(sale|sales|crass|encrass|gras|graiss|calcaire|tartre|poussi|nettoy|moisi|odeur)/i.test(obs||'');
  const rn=(roomLabel||'').toLowerCase();
  // Si l'observation désigne clairement un poste (mot exact dans un titre), les anciens bonus « par élément » comptent moins
  let maxEo=0;
  if(otoks.length)GRILLE.forEach(it=>{const v=catScore(it,otoks);if(v>maxEo)maxEo=v});
  const strong=maxEo>=4;
  const scored=GRILLE.map(item=>{
    const lib=item.lib.toLowerCase();
    const cat=(item.cat||'').toLowerCase();
    let sc=0;
    const exact=EXACT_MAP[name];
    if(exact){
      exact.forEach(kw=>{
        const k=kw.toLowerCase();
        if(lib.includes(k))sc+=10;
      });
    }
    for(const pair of MAP_KW){
      if(pair[0].test(q)){
        pair[1].forEach(k=>{if(lib.includes(k.toLowerCase()))sc+=3});
      }
    }
    name.toLowerCase().split(/[\s\/\-',']+/).forEach(w=>{
      if(w.length>3&&lib.includes(w))sc+=2;
    });
    // Room-aware peinture / sols
    if(cat.includes('peinture')||cat.includes('sols')){
      if(/(salon|séjour)/.test(rn)&&/salon|séjour/.test(lib))sc+=6;
      if(/chambre/.test(rn)&&/chambre/.test(lib))sc+=6;
      if(/cuisine/.test(rn)&&/cuisine/.test(lib))sc+=6;
      if(/entrée|dégagement/.test(rn)&&/entrée|dégagement|cellier/.test(lib))sc+=6;
      if(/bain|sdb|eau/.test(rn)&&/(bain|eau|sdb)/.test(lib))sc+=6;
      if(/\bwc\b/.test(rn)&&/\bwc\b/.test(lib))sc+=6;
      // generic "pièce complète" as moderate fallback
      if(/pièce complète/.test(lib))sc+=2;
    }
    // Boost "complet" replacements for equipment
    if(/complet/.test(lib)&&exact)sc+=4;
    if(/remplacement complet/.test(lib))sc+=3;
    // Penalize "supplémentaire" and pure dépose as primary match
    if(/supplémentaire/.test(lib))sc-=5;
    if(/^dépose /.test(lib))sc-=3;
    if(/au-delà de 5/.test(lib))sc-=4;
    // Moteur de recherche du catalogue enrichi : l'observation saisie pèse plus que le nom générique de l'élément
    let es=0,eo=0;
    if(ntoks.length||otoks.length){
      eo=otoks.length?catScore(item,otoks):0;
      if(strong&&eo<4)sc*=0.35;
      es=Math.min(catScore(item,ntoks)+5*eo,60);
      sc+=es;
    }
    // Intention : « à nettoyer » → nettoyage ; « à réparer » ou état dégradé → on écarte les postes de nettoyage
    if(cat.includes('nettoyage')){
      if(wantsClean&&!flag1)sc+=es>0?12:3;
      else if(!wantsClean)sc-=15;
      if(flag1&&!flag2)sc-=15;
    }
    if(wantsClean&&!flag1&&es>0&&/detartr|degrais|lessiv|nettoyage/.test(lib.normalize('NFD').replace(/[\u0300-\u036f]/g,'')))sc+=4;
    // Postes lourds / rares : jamais proposés automatiquement sans mention explicite dans l'observation
    if(item.rare&&(eo===0||catScore(item,ntoks)===0))sc-=40;
    if(obs&&/manqu|perdu|absent/i.test(obs)&&/manquante/i.test(item.lib)&&eo>0)sc+=12;
    if(/ seule?\b/.test(lib+' ')&&!/seule?\b/i.test(obs||''))sc-=3;
    // Observation parlant de casse / manque → remplacement
    if(obs&&/cass|fel|fêl|manqu|arrach|brul|brûl|perc|déchir|dechir|hs\b|absent/i.test(obs)&&/remplacement/.test(lib))sc+=3;
    if(flag1&&cat.includes('taux horaire'))sc+=1;
    // Don't let rebouchage win for generic "Murs" état degradation
    if(/rebouchage/.test(lib)&&!/trch|trous|chevilles/.test(q))sc-=8;
    return {item,sc};
  }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc||a.item.prix-b.item.prix);
  return scored.slice(0,8).map(x=>x.item);
}
const REBOUCHAGE=()=>GRILLE.find(g=>g.lib&&g.lib.indexOf('Rebouchage murs')===0)||GRILLE.find(g=>/Rebouchage murs/.test(g.lib));
function trchDiffFor(sk){
  // sk is state key ending with 's' (e.g. r1.t0s) or full key
  if(!sk||typeof sk!=='string')return 0;
  const base=sk.endsWith('s')&&!sk.endsWith('ss')?sk.slice(0,-1):sk;
  // avoid inventaire/clés fake keys
  if(base.indexOf('qtydeg')>=0||base.indexOf('iv')===0&&base.indexOf('.')>0)return 0;
  const bv=(S.baseline&&S.baseline.v)||{};
  const t1=parseInt(bv[base+'t'])||0;
  const t2=parseInt(S.v[base+'t'])||0;
  return Math.max(0,t2-t1);
}
function collectTrchLines(){
  // Scan all room elements for TrCh increase even without état change
  if(!S.baseline)return [];
  const bv=S.baseline.v||{};
  const out=[];
  S.rooms.forEach(r=>{
    const ex=S.x[r.id]||[];
    const defs=TPL[r.t]?TPL[r.t].i:[];
    defs.forEach((x,i)=>{
      const k=r.id+'.t'+i;
      if(S.v[k+'hide'])return;
      const t1=parseInt(bv[k+'t'])||0,t2=parseInt(S.v[k+'t'])||0;
      const d=t2-t1;
      if(d>0)out.push({roomLabel:r.n,name:x[0],qty:d,sk:k+'s'});
    });
    ex.forEach(e=>{
      const k=r.id+'.'+e.id;
      const t1=parseInt(bv[k+'t'])||0,t2=parseInt(S.v[k+'t'])||0;
      const d=t2-t1;
      if(d>0)out.push({roomLabel:r.n,name:e.n,qty:d,sk:k+'s'});
    });
  });
  return out;
}
function ensureChif(){
  if(!S.chif)S.chif={rooms:[],nextRoomId:1,nextLineId:1};
  if(!Array.isArray(S.chif.rooms))S.chif.rooms=[];
  if(!S.chif.nextRoomId)S.chif.nextRoomId=1;
  if(!S.chif.nextLineId)S.chif.nextLineId=1;
}
function pickNettoyageTier(){
  const raw=(S.v.typ||'').toString().trim().toUpperCase();
  // Explicit T1…T6 or F1…F6 in the type field
  let m=raw.match(/\b[TF]([1-6])\b/);
  if(m)return 'T'+m[1];
  // "T6 et plus", "T6+", "6 pièces", etc.
  if(/\bT\s*6\b|\b6\s*\+|ET\s*PLUS/.test(raw))return 'T6';
  if(/\bSTUDIO\b|\bT0\b|\bF0\b/.test(raw))return 'T1';
  // Number of pieces written as "3 pièces" / "type 4"
  m=raw.match(/\b([1-6])\s*(PI[EÈ]CES?|P\b)/);
  if(m)return 'T'+m[1];
  m=raw.match(/\bTYPE\s*([1-6])\b/);
  if(m)return 'T'+m[1];
  // Fallback: count main rooms (exclude WC; count SDB as room)
  const n=S.rooms.filter(r=>{
    const t=r.t||'', name=(r.n||'').toLowerCase();
    if(t==='wc'||/\bwc\b/.test(name))return false;
    return true;
  }).length;
  if(n<=1)return 'T1';
  if(n===2)return 'T2';
  if(n===3)return 'T3';
  if(n===4)return 'T4';
  if(n===5)return 'T5';
  return 'T6';
}
function chifAutoFill(){
  ensureChif();
  // Uniquement les postes cochés « Imputable au locataire » dans le comparatif
  const list=compareList().filter(x=>x.status==='deg'&&!!S.v[x.sk+'imp']);
  if(!list.length){msg('Aucun poste imputable coché dans le comparatif','warn');return}
  const byRoom={};
  const pushRoom=(rn,fn)=>{
    if(!byRoom[rn])byRoom[rn]=[];
    byRoom[rn].push(fn);
  };
  list.forEach(x=>{
    // Nettoyage géré à part (forfait T1–T6) — éviter le doublon
    if(x.sk==='netg_flag'||x.name==='État du nettoyage à la sortie'||x.roomLabel==='Nettoyage général')return;
    const rn=x.roomLabel||'Divers';
    pushRoom(rn,()=>{
      let room=S.chif.rooms.find(r=>r.name===rn);
      if(!room){room={id:S.chif.nextRoomId++,name:rn,lines:[]};S.chif.rooms.push(room)}
      // TrCh → ligne rebouchage (qty = écart)
      const td=(x.trchDiff!=null&&x.trchDiff>0)?x.trchDiff:trchDiffFor(x.sk);
      if(td>0){
        const reb=REBOUCHAGE();
        const srcTrch=(x.name||'')+' — TrCh +'+td;
        if(!room.lines.some(l=>l.srcName===srcTrch)){
          room.lines.push({
            id:S.chif.nextLineId++,
            lib:reb?reb.lib:"Rebouchage murs (trous, chevilles,…) - Forfait à l'unité",
            qty:td,
            unit:'u',
            prix:reb?reb.prix:15,
            etat:'BE',
            coef:1,
            typeT:1,
            grille:reb||null,
            srcName:srcTrch,
            srcObs:'Trous de chevilles : '+(td)+' supplémentaire(s)',
            suggestions:[]
          });
        }
      }
      // Dégradation d'état réelle (sévérité sortie > entrée) ?
      const SEV={NF:0,BE:1,EU:2,ME:3,HS:4};
      const etatDeg=!!(
        (x.s1&&x.s2&&x.s1!==x.s2&&SEV[x.s1]!==undefined&&SEV[x.s2]!==undefined&&SEV[x.s2]>SEV[x.s1])||
        (x.s2&&!x.s1&&SEV[x.s2]!==undefined&&SEV[x.s2]>=SEV.EU)
      );
      // Si seul le TrCh (+ éventuellement flags 1/2 sans baisse d'état) → pas de 2e ligne
      // Les flags « à réparer / à nettoyer » sur un simple TrCh sont déjà couverts par le rebouchage
      if(td>0&&!etatDeg)return;
      // Sans TrCh : ligne générique seulement si baisse d'état ou flags
      if(td<=0&&!etatDeg&&!x.flag1&&!x.flag2)return;
      if(room.lines.some(l=>l.srcName===x.name&&!String(l.srcName).includes('TrCh')))return;
      const etatEntree=(x.s1&&['NF','BE','EU'].includes(x.s1))?x.s1:'BE';
      const typeT=(x.flag1||x.flag2)?1:2;
      const suggestions=suggestCatalog(x.name,S.v[x.obsKey],x.flag1,x.flag2,x.roomLabel);
      const best=suggestions[0]||null;
      const coef=best?computeCoef(best,etatEntree,typeT):1;
      room.lines.push({
        id:S.chif.nextLineId++,
        lib:best?best.lib:(x.name+(x.flag1?' — à réparer':'')+(x.flag2?' — à nettoyer':'')),
        qty:1,
        unit:best?(best.unit||'u'):'u',
        prix:best?(best.prix||0):0,
        etat:etatEntree,
        coef:coef,
        typeT:typeT,
        grille:best,
        srcName:x.name,
        srcObs:S.v[x.obsKey]||'',
        suggestions:suggestions.slice(0,6)
      });
    });
  });
  Object.keys(byRoom).forEach(rn=>byRoom[rn].forEach(fn=>fn()));
  if((S.v.net==='Moyen'||S.v.net==='Médiocre')&&!!S.v['netg_flagimp']){
    const netTitle='État du nettoyage à la sortie';
    // Récupérer une éventuelle pièce créée sous l'ancien nom
    let room=S.chif.rooms.find(r=>r.name===netTitle||r.name==='Nettoyage général');
    if(room)room.name=netTitle;
    else{room={id:S.chif.nextRoomId++,name:netTitle,lines:[]};S.chif.rooms.push(room)}
    // Retirer d'éventuelles lignes génériques issues du comparatif (sans forfait T)
    room.lines=room.lines.filter(l=>l.srcName===netTitle||l.srcName==='Nettoyage'||(l.lib&&/^Forfait nettoyage T[1-6]/.test(l.lib)));
    if(!room.lines.some(l=>l.srcName===netTitle||l.srcName==='Nettoyage'||(l.lib&&/^Forfait nettoyage T[1-6]/.test(l.lib)))){
      const netAll=GRILLE.filter(g=>/^Forfait nettoyage T[1-6]/.test(g.lib));
      const pick=pickNettoyageTier();
      const netItem=netAll.find(g=>g.lib.indexOf('Forfait nettoyage '+pick)===0)||netAll.find(g=>g.lib.includes('T3'))||netAll[0];
      if(netItem){
        room.lines.push({
          id:S.chif.nextLineId++,
          lib:netItem.lib,
          qty:1,
          unit:'u',
          prix:netItem.prix,
          etat:'BE',
          coef:1,
          typeT:1,
          grille:netItem,
          srcName:netTitle,
          srcObs:(S.v.netgb||S.v.net||'')+(S.v.typ?' · Type log. : '+S.v.typ:''),
          suggestions:netAll
        });
      }
    }
  }
  const nLines=S.chif.rooms.reduce((n,r)=>n+r.lines.length,0);
  const nRooms=S.chif.rooms.filter(r=>r.lines.length).length;
  msg('Chiffrage généré : '+nLines+' ligne(s) dans '+nRooms+' pièce(s) — vérifie les suggestions','ok');
  render();
  return {nLines,nRooms,ttc:chifTotal()};
}
function chifRecalc(){
  ensureChif();
  S.chif.rooms.forEach(room=>{
    room.lines.forEach(line=>{
      line.coef=computeCoef(line.grille,line.etat,line.typeT);
    });
  });
}
function chifTotal(){
  ensureChif();
  let ttc=0;
  S.chif.rooms.forEach(r=>r.lines.forEach(l=>{ttc+=l.qty*l.prix*l.coef}));
  return ttc;
}

function chifGuideStats(){
  ensureChif();
  const deg=typeof compareList==='function'?compareList().filter(x=>x.status==='deg'):[];
  const imputables=deg.filter(x=>!!S.v[x.sk+'imp']);
  const nonCoches=deg.filter(x=>!S.v[x.sk+'imp']);
  const nLines=S.chif.rooms.reduce((n,r)=>n+r.lines.length,0);
  const nNeedSug=S.chif.rooms.reduce((n,r)=>n+r.lines.filter(l=>!l.grille&&l.suggestions&&l.suggestions.length).length,0);
  const nNoPrice=S.chif.rooms.reduce((n,r)=>n+r.lines.filter(l=>!(+l.prix>0)).length,0);
  return {deg:deg.length,imputables:imputables.length,nonCoches:nonCoches.length,nLines,nNeedSug,nNoPrice,ttc:chifTotal()};
}
function todayISO(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function chifPro(){
  try{const p=JSON.parse(localStorage.getItem('edl1pro')||'{}')||{};return {nom:p.nom||'',prenom:p.prenom||'',siret:p.siret||''}}
  catch(e){return {nom:'',prenom:'',siret:''}}
}
function chifFmtSiret(v){const d=String(v||'').replace(/\D/g,'');return d.length===14?d.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/,'$1 $2 $3 $4'):String(v||'')}
function chifDocDate(){ensureChif();return S.chif.date||todayISO()}
function chifFmtDate(iso){const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:String(iso||'')}
function chifMontant(l){return (+l.qty||0)*(+l.prix||0)*(+l.coef||0)}
function chifNeedsAttention(l){return !(+l.prix>0)||(!l.grille&&!l.free)}
/* Création d'une ligne depuis un poste du catalogue (une seule règle pour tous les ajouts manuels) */
function chifLineFromItem(item,o){
  ensureChif();o=o||{};
  const typeT=o.typeT||(item.V!=null?2:1),etat=o.etat||'BE';
  return {id:S.chif.nextLineId++,lib:item.lib,qty:o.qty||1,unit:item.unit||'u',prix:item.prix||0,etat:etat,
    coef:computeCoef(item,etat,typeT),typeT:typeT,grille:item,srcName:o.srcName||'',srcObs:o.srcObs||'',suggestions:[]};
}
/* Texte explicatif de la part à charge du locataire */
function chifVetInfo(l){
  if(!l.grille||l.grille.V==null)return {txt:'100 % à charge',full:true,canToggle:false};
  if(l.typeT===1)return {txt:'Dégradation : 100 % à charge',full:true,canToggle:true};
  return {txt:'Vétusté appliquée : '+Math.round((+l.coef||0)*100)+' % à charge',full:false,canToggle:true};
}
function renderChif(){
  ensureChif();
  const parts=occPartsFromS();
  const occLabel=(S.v.dent||S.v.date)?(parts.years+' an(s) '+parts.months+' mois'):'— (renseigne date d’entrée + date de sortie)';
  const st=chifGuideStats();
  const hasBaseline=!!S.baseline;
  let h='<h2>Chiffrage – sortie</h2>';

  // ----- Carte d'action : une seule chose à faire à la fois -----
  h+='<div class="it" style="border-left:4px solid var(--acc)">';
  if(!hasBaseline){
    h+='<p class="lg" style="margin:0 0 8px">Pour un chiffrage <b>automatique</b>, charge d’abord l’EDL d’entrée (onglet Comparatif). Tu peux aussi chiffrer à la main avec le catalogue.</p>';
    h+='<div class="act" style="margin:0"><button class="btn p sm" data-act="chifAddLine">＋ Ajouter une intervention</button><button class="btn sm" data-act="goCmp">Comparatif →</button></div>';
  }else if(st.imputables===0&&!st.nLines){
    h+='<p class="lg" style="margin:0 0 8px">'+(st.deg?'<b>'+st.deg+' dégradation(s)</b> détectée(s) mais aucune n’est cochée « Imputable au locataire ».':'Aucune dégradation détectée dans le comparatif.')+'</p>';
    h+='<div class="act" style="margin:0">';
    if(st.deg)h+='<button class="btn p sm" data-act="chifCheckAllDeg">Tout cocher et générer</button>';
    h+='<button class="btn sm" data-act="chifAddLine">＋ Ajouter une intervention</button><button class="btn sm" data-act="goCmp">Comparatif →</button></div>';
  }else if(!st.nLines){
    h+='<p class="lg" style="margin:0 0 8px"><b>'+st.imputables+' poste(s) imputable(s)</b> à chiffrer'+(st.nonCoches?' · '+st.nonCoches+' non coché(s)':'')+'.</p>';
    h+='<div class="act" style="margin:0"><button class="btn p" data-act="chifAuto">⚡ Générer le chiffrage</button><button class="btn sm" data-act="chifAddLine">＋ Ajouter une intervention</button></div>';
  }else{
    h+='<p class="lg" style="margin:0 0 8px"><b>'+st.nLines+' ligne(s)</b> · <b>'+fmtEuro(st.ttc)+'</b> TTC';
    if(st.nNoPrice)h+=' · <b style="color:var(--hst)">'+st.nNoPrice+' sans prix</b>';
    if(st.nNeedSug)h+=' · <b style="color:var(--eu)">'+st.nNeedSug+' à confirmer</b>';
    if(st.nonCoches)h+=' · '+st.nonCoches+' dégradation(s) non cochée(s)';
    h+='</p><div class="act" style="margin:0"><button class="btn p sm" data-act="chifAddLine">＋ Ajouter une intervention</button>';
    if(hasBaseline)h+='<button class="btn sm" data-act="chifAuto">↻ Regénérer</button>';
    h+='<button class="btn sm" data-act="goCmp">Comparatif</button></div>';
  }
  h+='</div>';

  // ----- Dossier -----
  h+='<div class="it"><div class="g">';
  h+='<div class="f"><span>Client</span><div style="color:var(--ink)">'+esc(S.v.client||'—')+'</div></div>';
  h+='<div class="f"><span>Locataire sortant</span><div style="color:var(--ink)">'+esc(S.v.sor||'—')+'</div></div>';
  h+='<div class="f"><span>N° RDV</span><div style="color:var(--ink)">'+esc(S.v.rdv||'—')+'</div></div>';
  h+='<div class="f"><span>Adresse</span><div style="color:var(--ink)">'+esc(S.v.adr||'—')+'</div></div>';
  h+='<div class="f"><span>Durée d’occupation</span><div style="color:var(--ink);font-weight:600">'+esc(occLabel)+'</div></div>';
  h+='</div></div>';

  // ----- Informations du document exporté (identité professionnelle + date) -----
  const pro=chifPro();
  h+='<details class="it"'+(pro.nom||pro.prenom||pro.siret?'':' open')+'><summary><b>Document exporté : mes informations et la date</b></summary>';
  h+='<div class="g" style="margin-top:8px"><label class="f">Nom<input data-pro="nom" autocomplete="family-name" value="'+esc(pro.nom)+'"></label>';
  h+='<label class="f">Prénom<input data-pro="prenom" autocomplete="given-name" value="'+esc(pro.prenom)+'"></label>';
  h+='<label class="f">N° SIRET<input data-pro="siret" inputmode="numeric" autocomplete="off" placeholder="14 chiffres" value="'+esc(pro.siret)+'"></label>';
  h+='<label class="f">Date du chiffrage<input type="date" data-chifdate="1" value="'+esc(chifDocDate())+'"></label></div>';
  h+='<p class="lg" style="margin:6px 0 0">Nom, prénom et SIRET sont mémorisés sur cet appareil et repris sur chaque document. La date est celle du jour par défaut ; modifie-la si besoin.</p></details>';

  if(!S.chif.rooms.length){
    h+='<p class="lg">Aucune ligne pour l’instant.</p>';
  }

  // ----- Pièces et lignes -----
  S.chif.rooms.forEach(room=>{
    const roomTotal=room.lines.reduce((s,l)=>s+chifMontant(l),0);
    h+='<div class="it"><div class="hd"><b style="flex:1;min-width:0"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;width:100%" data-chifroom="'+room.id+'" value="'+esc(room.name)+'" aria-label="Nom de la pièce"></b>';
    h+='<span class="badge" id="cr-'+room.id+'" style="background:#eef3f5;color:#334">'+fmtEuro(roomTotal)+'</span>';
    h+='<button class="mini d" data-act="chifDelRoom" data-r="'+room.id+'" title="Supprimer la pièce" aria-label="Supprimer la pièce">×</button></div>';
    if(!room.lines.length)h+='<p class="lg">Aucune ligne dans cette pièce.</p>';
    room.lines.forEach(line=>{
      const key=room.id+'.'+line.id,att=chifNeedsAttention(line),vi=chifVetInfo(line);
      h+='<div class="it" style="margin:8px 0;padding:10px;border-left:3px solid '+(att?'var(--eu)':'var(--acc)')+'">';
      h+='<div class="hd" style="align-items:flex-start"><b style="font-size:14px;flex:1;min-width:0">'+esc(line.lib||'Ligne')+'</b>';
      h+='<button class="btn sm" data-act="chifChange" data-r="'+room.id+'" data-id="'+line.id+'" style="font-size:12px;padding:4px 10px">Changer</button>';
      h+='<button class="mini d" data-act="chifDelLine" data-r="'+room.id+'" data-id="'+line.id+'" title="Retirer cette ligne" aria-label="Retirer cette ligne">×</button></div>';
      if(line.srcName||line.srcObs)h+='<p class="lg" style="margin:2px 0">'+(line.srcName?'Poste EDL : '+esc(line.srcName):'')+(line.srcObs?' · Obs. : '+esc(line.srcObs):'')+'</p>';
      if(att)h+='<p class="lg" style="color:var(--eu);font-weight:600;margin:4px 0">'+(!(+line.prix>0)?'Prix à renseigner. ':'')+(!line.grille&&!line.free?'Choisis le poste dans le catalogue (« Changer »).':'')+'</p>';
      h+='<div class="cl-row"><span class="cl-step"><button type="button" data-act="chifQty" data-r="'+room.id+'" data-id="'+line.id+'" data-d="-1" aria-label="Moins">−</button>';
      h+='<input type="number" min="0" step="1" inputmode="decimal" data-chifline="'+key+'.qty" value="'+esc(line.qty)+'" aria-label="Quantité">';
      h+='<button type="button" data-act="chifQty" data-r="'+room.id+'" data-id="'+line.id+'" data-d="1" aria-label="Plus">+</button></span>';
      h+='<span class="lg" style="margin:0">'+esc(line.unit||'u')+' × '+fmtEuro(+line.prix||0)+'</span>';
      h+='<span class="cl-amt" id="cm-'+key+'" style="margin-left:auto">'+fmtEuro(chifMontant(line))+'</span></div>';
      h+='<div class="cl-row" style="margin:2px 0 0"><span class="cl-vet'+(vi.full?' full':'')+'" id="cv-'+key+'">'+esc(vi.txt)+'</span>';
      if(vi.canToggle)h+='<button class="btn sm" data-act="chifToggleT" data-r="'+room.id+'" data-id="'+line.id+'" style="font-size:12px;padding:4px 10px">'+(line.typeT===1?'Appliquer la vétusté':'Passer à 100 %')+'</button>';
      h+='</div>';
      // Détails (rarement utiles)
      h+='<details style="margin-top:6px"><summary class="lg" style="cursor:pointer;margin:0">Détails</summary>';
      h+='<label class="f">Désignation<input data-chifline="'+key+'.lib" value="'+esc(line.lib)+'" placeholder="Taper pour chercher dans le catalogue…" autocomplete="off"></label>';
      h+='<div class="row" style="margin:4px 0;flex-wrap:wrap" id="chif-sug-'+room.id+'-'+line.id+'">';
      (line.suggestions||[]).slice(0,5).forEach((sg,i)=>{
        const lab=sg.lib.length>48?sg.lib.slice(0,48)+'…':sg.lib;
        h+='<button class="btn sm" data-act="chifPick" data-r="'+room.id+'" data-id="'+line.id+'" data-si="'+i+'" style="font-size:11px;padding:4px 8px;margin:2px">'+esc(lab)+' · '+sg.prix+'€</button>';
      });
      h+='</div><div class="g">';
      h+='<label class="f">Prix unitaire TTC<input type="number" min="0" step="0.01" inputmode="decimal" data-chifline="'+key+'.prix" value="'+esc(line.prix)+'"></label>';
      h+='<label class="f">Unité<input data-chifline="'+key+'.unit" value="'+esc(line.unit)+'"></label>';
      h+='<label class="f">État à l’entrée<select data-chifline="'+key+'.etat"><option value="NF"'+(line.etat==='NF'?' selected':'')+'>NF — neuf</option><option value="BE"'+(line.etat==='BE'?' selected':'')+'>BE — bon état</option><option value="EU"'+(line.etat==='EU'?' selected':'')+'>EU — usagé</option></select></label>';
      h+='<label class="f">Part à charge (0 à 1)<input type="number" min="0" max="1" step="0.001" data-chifline="'+key+'.coef" value="'+esc(line.coef)+'"></label>';
      h+='</div></details></div>';
    });
    h+='<div class="act"><button class="btn sm" data-act="chifAddLineIn" data-r="'+room.id+'">＋ Intervention</button></div></div>';
  });

  // ----- Outils -----
  h+='<div class="act"><button class="btn sm" data-act="chifAddRoom">+ Pièce</button><button class="btn sm" data-act="chifRecalc">Recalculer les parts</button><button class="btn d sm" data-act="chifClear">Tout effacer</button></div>';

  // ----- Totaux -----
  const ttc=chifTotal(),ht=ttc/1.2,tva=ttc-ht;
  h+='<div class="it filled"><div class="g">';
  h+='<div class="f"><span>Total H.T.</span><div style="font-weight:600" id="ct-ht">'+fmtEuro(ht)+'</div></div>';
  h+='<div class="f"><span>TVA 20 %</span><div id="ct-tva">'+fmtEuro(tva)+'</div></div>';
  h+='<div class="f"><span>Montant TTC</span><div style="font-weight:800;font-size:18px;color:var(--acc)" id="ct-ttc">'+fmtEuro(ttc)+'</div></div>';
  h+='</div>';
  h+='<div class="act" style="margin-top:10px">';
  h+='<button class="btn p" data-act="chifExport">Exporter le chiffrage (HTML)</button>';
  h+='<button class="btn sm" data-act="chifPrint">Aperçu / Imprimer</button>';
  h+='<button class="btn sm" data-act="expDecompte">Exporter le décompte</button>';
  h+='</div></div>';
  h+='<p class="lg">Prix catalogue TTC · HT = TTC ÷ 1,20. « Vétusté appliquée » : la part à charge dépend de l’état à l’entrée et de la durée d’occupation ; « Passer à 100 % » pour une dégradation. « × » retire la ligne du total.</p>';
  return h;
}
function chifLegendHtml(){
  const row=(a,b)=>'<tr><td style="width:26%;font-weight:600">'+a+'</td><td>'+b+'</td></tr>';
  return '<h2>Légende</h2>'+
  '<p style="font-size:12.5px">Ce document chiffre les remises en état imputables au locataire sortant, relevées en comparant l’état des lieux d’entrée et l’état des lieux de sortie. Les prix sont ceux de la grille forfaitaire de référence : fournitures et main-d’œuvre comprises.</p>'+
  '<h3 style="font-size:14px;margin:12px 0 2px">Colonnes du tableau</h3><table style="font-size:12px">'+
  row('Désignation','Intervention chiffrée (poste du catalogue ou ligne libre).')+
  row('Qté · Unité','Quantité et unité : <b>u</b> = unité ou forfait · <b>m²</b> = mètre carré · <b>ml</b> = mètre linéaire · <b>m³</b> = mètre cube.')+
  row('Prix TTC','Prix unitaire toutes taxes comprises.')+
  row('État entrée','État du poste constaté à l’entrée, utilisé pour calculer la vétusté : <b>NF</b> neuf · <b>BE</b> bon état · <b>EU</b> état d’usage. Un tiret (—) signifie que la vétusté n’est pas appliquée.')+
  row('Coef.','Part du prix laissée à la charge du locataire : 1 = 100 %, 0,45 = 45 %.')+
  row('Montant TTC','Quantité × Prix TTC × Coef.')+
  row('T','Type de ligne : <b>1</b> = dégradation, nettoyage ou élément manquant, imputé à 100 % ; <b>2</b> = usure normale, la vétusté est déduite.')+
  '</table>'+
  '<h3 style="font-size:14px;margin:12px 0 2px">Termes utilisés</h3><table style="font-size:12px">'+
  row('Vétusté','Dépréciation normale d’un équipement ou d’un revêtement due à son âge et à son usage. Elle n’est pas imputable au locataire : elle est déduite du prix.')+
  row('Dégradation','Détérioration allant au-delà de l’usure normale (casse, trou, brûlure, tache, manque…). Elle est imputée à 100 % (T = 1).')+
  row('Franchise','Durée initiale pendant laquelle aucune vétusté n’est déduite : le poste est imputé à 100 %.')+
  row('Abattement annuel','Pourcentage retiré chaque année après la franchise.')+
  row('Taux résiduel','Part minimale qui reste à la charge du locataire, même au-delà de la durée de vie du poste.')+
  row('Calcul de la vétusté','Âge du poste = âge à l’entrée (NF : 0 · BE : un tiers de la durée de vie · EU : deux tiers) + temps d’occupation. Part à charge = 100 % jusqu’à la franchise, puis 100 % − (âge − franchise) × abattement annuel, sans descendre sous le taux résiduel.')+
  row('Temps d’occupation','Durée entre la date d’entrée et la date de sortie du locataire.')+
  row('TrCh','Trous de chevilles et de fixations constatés en plus par rapport à l’état des lieux d’entrée.')+
  row('H.T. · TVA · TTC','Hors taxes · taxe sur la valeur ajoutée (20 %) · toutes taxes comprises (H.T. = TTC ÷ 1,20).')+
  row('EDL','État des lieux.')+
  '</table>';
}
function chifBuildDoc(){
  ensureChif();
  const parts=occPartsFromS();
  const temps=parts.years+' an(s) '+parts.months+' mois';
  let tables='';
  let totalTTC=0;
  S.chif.rooms.forEach(room=>{
    if(!room.lines.length)return;
    tables+='<h2>'+esc(room.name)+'</h2><table><tr><th>Désignation</th><th>Qté</th><th>Unité</th><th>Prix TTC</th><th>État entrée</th><th>Coef.</th><th>Montant TTC</th><th>T</th></tr>';
    room.lines.forEach(line=>{
      const m=line.qty*line.prix*line.coef;totalTTC+=m;
      tables+='<tr><td>'+esc(line.lib)+'</td><td>'+line.qty+'</td><td>'+esc(line.unit)+'</td><td>'+Number(line.prix).toFixed(2)+'</td><td>'+(line.typeT===2?esc(line.etat||'—'):'—')+'</td><td>'+line.coef+'</td><td>'+m.toFixed(2)+'</td><td>'+line.typeT+'</td></tr>';
    });
    tables+='</table>';
  });
  const ht=totalTTC/1.2,tva=totalTTC-ht;
  const pro=chifPro(),proName=[pro.prenom,pro.nom].filter(Boolean).join(' ');
  const proRows='<tr><td>Établi par</td><td>'+esc(proName||'—')+'</td><td>N° SIRET</td><td>'+esc(chifFmtSiret(pro.siret)||'—')+'</td></tr>'+
    '<tr><td>Date du chiffrage</td><td colspan="3">'+esc(chifFmtDate(chifDocDate()))+'</td></tr>';
  const legend=chifLegendHtml();
  const body='<div class="hdband" style="display:flex;align-items:center;gap:16px"><img src="'+LOGO_SRC+'" alt="EDL 06 IMMO" style="width:72px;height:72px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;flex:none"><div><span class="brand">EDL 06 IMMO</span><span class="sub">Chiffrage – État des lieux de sortie</span></div></div>'+
  '<table><tr><td>Client</td><td>'+esc(S.v.client||'')+'</td><td>Temps d’occupation</td><td>'+esc(temps)+'</td></tr>'+
  '<tr><td>Sortant</td><td>'+esc(S.v.sor||'')+'</td><td>N° RDV</td><td>'+esc(S.v.rdv||'')+'</td></tr>'+
  '<tr><td>Adresse</td><td colspan="3">'+esc(S.v.adr||'')+'</td></tr>'+
  '<tr><td>Date entrée</td><td>'+esc(S.v.dent||'')+'</td><td>Date sortie</td><td>'+esc(S.v.date||'')+'</td></tr>'+
  proRows+'</table>'+
  tables+
  '<table><tr><td><b>Total H.T.</b></td><td style="text-align:right">'+ht.toFixed(2)+' €</td></tr>'+
  '<tr><td>TVA 20 %</td><td style="text-align:right">'+tva.toFixed(2)+' €</td></tr>'+
  '<tr><td><b>Montant TTC</b></td><td style="text-align:right"><b>'+totalTTC.toFixed(2)+' €</b></td></tr></table>'+
  '<p style="font-size:12px;color:#5d6d76;margin-top:16px">Après comparaison entre état des lieux d’entrée et de sortie. Dégradations imputables au locataire sortant, après abattement de la vétusté. Imputation selon la grille forfaitaire de référence 2026.</p>'+
  legend;
  return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chiffrage — EDL 06 IMMO</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{font:14px/1.4 system-ui,sans-serif;margin:20px;color:#17252d;max-width:900px}table{border-collapse:separate;border-spacing:0 6px;width:100%;margin:6px 0 16px;font-size:13px}td,th{border:1px solid #e2e6e8;padding:7px 9px;text-align:left;vertical-align:top}th{background:#eef3f5;font-weight:600}h2{margin:20px 0 4px;font-size:17px}.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:18px 22px;margin-bottom:14px}.hdband .brand{font-weight:800;font-size:22px;letter-spacing:.06em;display:block}.hdband .sub{font-size:13px;opacity:.9}@media print{body{margin:8mm}tr{break-inside:avoid}h2,h3{break-after:avoid}}</style><body>'+body+'</body></html>';
}
function chifExportDoc(){
  const doc=chifBuildDoc();
  const name=(S.v.rdv?safeFilePart(S.v.rdv)+'-EDL-':'')+'Chiffrage.html';
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
function searchCatalogByQuery(q,limit){return catSearch(q,{limit:limit||12})}
function renderLineSuggestions(roomId,lineId){
  ensureChif();
  const room=S.chif.rooms.find(r=>String(r.id)===String(roomId));
  const line=room&&room.lines.find(l=>String(l.id)===String(lineId));
  const box=document.getElementById('chif-sug-'+roomId+'-'+lineId);
  if(!box||!line)return;
  const list=line.suggestions||[];
  if(!list.length){
    box.innerHTML='<span class="lg">Aucun poste catalogue correspondant — continue à taper ou utilise la recherche en haut</span>';
    return;
  }
  box.innerHTML=list.map((s,i)=>{
    const lab=s.lib.length>48?s.lib.slice(0,48)+'…':s.lib;
    return '<button class="btn sm" data-act="chifPick" data-r="'+roomId+'" data-id="'+lineId+'" data-si="'+i+'" style="font-size:11px;padding:4px 8px;margin:2px">'+esc(lab)+' · '+s.prix+'€</button>';
  }).join('');
}
function chifSearchCatalog(q){
  const box=document.getElementById('chifCatResults');
  if(!box)return;
  const hits=searchCatalogByQuery(q,20);
  if(!(q||'').trim()||(q||'').trim().length<2){box.innerHTML='';return}
  if(!hits.length){box.innerHTML='<span class="lg">Aucun résultat</span>';return}
  box.innerHTML=hits.map(g=>{
    const gi=GRILLE.indexOf(g);
    return '<div style="padding:4px 0;border-bottom:1px solid var(--line);cursor:pointer" data-act="chifAddFromCat" data-gi="'+gi+'"><b style="font-size:12px">'+esc(g.lib)+'</b> <span style="color:var(--acc);font-weight:600">'+fmtEuro(g.prix)+'</span> <span class="lg">'+esc(g.cat)+'</span></div>';
  }).join('');
}


let catQ='';
let catCat='';
let catEdit=-1;
function catCategories(){
  const s={};
  GRILLE.forEach(g=>{if(g.cat)s[g.cat]=1});
  return Object.keys(s).sort();
}
function renderCat(){
  const cats=catCategories();
  const q=(catQ||'').trim();
  const filtered=q.length>=2
    ?catSearch(q,{cat:catCat,limit:200}).map(g=>({g,i:GRILLE.indexOf(g)}))
    :GRILLE.map((g,i)=>({g,i})).filter(({g})=>!catCat||g.cat===catCat);
  let h='<h2>Catalogue des interventions</h2>';
  h+='<p class="lg">Grille forfaitaire 2026 + catalogue enrichi — modifie les prix, ajoute des postes, exporte / importe un JSON. Enregistré sur cet appareil. La recherche comprend les synonymes (« clim » trouve « split », « luminaire » trouve « plafonnier »…).</p>';
  if(CAT_UPGRADE_NOTE)h+='<p class="lg"><b>'+CAT_UPGRADE_NOTE+' nouveaux postes</b> ont été ajoutés à ton catalogue (tes prix et postes existants n’ont pas été modifiés).</p>';
  h+='<div class="act">';
  h+='<button class="btn p sm" data-act="catAdd">+ Ajouter un poste</button>';
  h+='<button class="btn sm" data-act="catExport">Exporter JSON</button>';
  h+='<label class="btn sm">Importer JSON<input type="file" accept="application/json" hidden id="catImp"></label>';
  h+='<button class="btn d sm" data-act="catReset">Réinitialiser (grille de base)</button>';
  h+='</div>';
  h+='<div class="g">';
  h+='<label class="f">Recherche<input id="catSearch" data-catsearch="1" value="'+esc(catQ)+'" placeholder="ex. mitigeur, peinture…"></label>';
  h+='<label class="f">Catégorie<select id="catCat" data-catcat="1"><option value="">Toutes ('+GRILLE.length+')</option>';
  cats.forEach(c=>{
    const n=GRILLE.filter(g=>g.cat===c).length;
    h+='<option value="'+esc(c)+'"'+(catCat===c?' selected':'')+'>'+esc(c)+' ('+n+')</option>';
  });
  h+='</select></label></div>';
  h+='<p class="lg">'+filtered.length+' poste(s) affiché(s)'+(GRILLE.length!==GRILLE_BASE.length?' · catalogue personnalisé': '')+'</p>';

  if(catEdit>=0&&GRILLE[catEdit]){
    const g=GRILLE[catEdit];
    h+='<div class="it warn"><div class="hd"><b>Édition</b><button class="btn sm" data-act="catEditClose">Fermer</button></div>';
    h+='<div class="g">';
    const catList=catCategories();
    const curCat=g.cat||'';
    if(curCat&&!catList.includes(curCat))catList.push(curCat);
    catList.sort();
    h+='<label class="f">Catégorie<select data-catedit="cat" data-cat-select="1">';
    catList.forEach(c=>{h+='<option value="'+esc(c)+'"'+(c===curCat?' selected':'')+'>'+esc(c)+'</option>'});
    h+='<option value="__new__">+ Nouvelle catégorie…</option>';
    h+='</select></label>';
    h+='<label class="f" id="catNewWrap" style="display:none">Nom de la nouvelle catégorie<input data-catedit="catNew" placeholder="ex. Menuiserie" autocomplete="off"></label>';
    h+='<label class="f">Libellé<input data-catedit="lib" value="'+esc(g.lib||'')+'"></label>';
    h+='<label class="f">Prix TTC<input type="number" step="0.01" min="0" data-catedit="prix" value="'+esc(g.prix)+'"></label>';
    h+='<label class="f">Unité<input data-catedit="unit" value="'+esc(g.unit||'u')+'"></label>';
    h+='<label class="f">Durée de vie V (ans)<input type="number" step="0.1" min="0" data-catedit="V" value="'+esc(g.V==null?'':g.V)+'" placeholder="vide = pas de vétusté"></label>';
    h+='<label class="f">Franchise F (ans)<input type="number" step="0.1" min="0" data-catedit="F" value="'+esc(g.F==null?'':g.F)+'"></label>';
    h+='<label class="f">Abattement A (%/an)<input type="number" step="0.1" min="0" data-catedit="A" value="'+esc(g.A==null?'':g.A)+'"></label>';
    h+='<label class="f">Résiduel R (%)<input type="number" step="0.1" min="0" data-catedit="R" value="'+esc(g.R==null?'':g.R)+'"></label>';
    h+='</div>';
    h+='<div class="act"><button class="btn p sm" data-act="catSave">Enregistrer</button>';
    h+='<button class="btn d sm" data-act="catDel" data-i="'+catEdit+'">Supprimer ce poste</button></div></div>';
  }

  const show=filtered.slice(0,80);
  show.forEach(({g,i})=>{
    h+='<div class="it'+(catEdit===i?' filled':'')+'"><div class="hd">';
    h+='<b style="font-size:13px">'+esc(g.lib)+'</b>';
    h+='<button class="btn sm" data-act="catEdit" data-i="'+i+'">Modifier</button></div>';
    h+='<p class="lg">'+esc(g.cat||'')+' · <b>'+fmtEuro(g.prix)+'</b> / '+esc(g.unit||'u');
    if(g.V!=null)h+=' · Vétusté V'+g.V+'/F'+g.F+'/A'+g.A+'%/R'+g.R+'%';
    else h+=' · Sans vétusté (T=1)';
    h+='</p></div>';
  });
  if(filtered.length>80)h+='<p class="lg">Affichage limité à 80 résultats — affine la recherche.</p>';
  return h;
}

let cmpShowAll=false;

