/* EDL 06 IMMO — preuve du constat : empreinte SHA-256 envoyée par e-mail aux parties
   (l'horodatage de leur messagerie donne une date certaine, indépendante de l'horloge du téléphone) */
const PROOF_LS='edl1proof';
function proofLog(){try{const a=JSON.parse(localStorage.getItem(PROOF_LS)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function proofLogAdd(e){const a=proofLog();a.push(e);try{localStorage.setItem(PROOF_LS,JSON.stringify(a.slice(-40)))}catch(err){}}
/* Référence de l'EDL = adresse + date (une correction du nom du client ne doit pas faire oublier un envoi déjà fait) */
const proofRef=()=>[S.v.adr,S.v.date].map(x=>String(x||'').trim().toLowerCase()).join('|');
const proofValid=e=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(e);
function proofRecipients(){
  const raw=[S.v.cliente,S.v.entem,S.v.sorem];
  (S.locE||[]).forEach(o=>raw.push(S.v['locE'+o.id+'.em']));
  (S.locS||[]).forEach(o=>raw.push(S.v['locS'+o.id+'.em']));
  const seen=new Set(),out=[];
  raw.forEach(x=>{const e=String(x||'').trim();if(e&&proofValid(e)&&!seen.has(e.toLowerCase())){seen.add(e.toLowerCase());out.push(e)}});
  return out;
}
const proofSignedCount=()=>Object.keys(S.v).filter(k=>/lock$/.test(k)&&S.v[k]&&S.v[k.slice(0,-4)]).length;
function proofCard(){
  queueMicrotask(proofRefresh); // le DOM est posé juste après ce rendu
  return `<div class="it" id="proofCard"><div class="hd"><b>Preuve du constat</b></div>
    <p class="lg" style="margin:4px 0 8px">Une fois les signatures validées, envoie l’empreinte aux parties : la date de réception de leur messagerie prouve que le constat existait sous cette forme à ce moment-là.</p>
    <div id="proofState" class="lg">Calcul de l’empreinte…</div>
    <div class="act"><button type="button" class="btn p sm" data-act="proofMail">Envoyer l’empreinte par e-mail</button><button type="button" class="btn sm" data-act="proofCopy">Copier l’empreinte</button></div></div>`;
}
async function proofRefresh(){
  const el=document.getElementById('proofState');if(!el)return;
  if(!(window.crypto&&crypto.subtle)){el.textContent='Empreinte indisponible sur cet appareil (connexion non sécurisée).';return}
  let hex;try{hex=await sha256Hex(canonPayload())}catch(e){el.textContent='Empreinte indisponible.';return}
  const el2=document.getElementById('proofState');if(!el2)return; // l'onglet a changé pendant le calcul
  const log=proofLog(),ref=proofRef(),same=log.filter(x=>x.ref===ref);
  const sent=same.find(x=>x.hex===hex),prev=same[same.length-1];
  const fmt=iso=>{try{return new Date(iso).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}catch(e){return iso}};
  let st;
  if(sent)st=`<span style="color:var(--be);font-weight:600">✓ Empreinte envoyée le ${esc(fmt(sent.at))}</span> à ${esc((sent.to||[]).join(', ')||'—')}`;
  else if(prev)st=`<span style="color:var(--hst);font-weight:600">⚠ Le constat a changé depuis l’envoi du ${esc(fmt(prev.at))}</span> — renvoie la nouvelle empreinte.`;
  else st='Pas encore envoyée.';
  el2.innerHTML=`${proofSignedCount()} signature(s) validée(s) · ${S.v.sgXlock?'expert validé':'<strong>signature de l’expert à valider</strong>'}<div class="proof-hash">${esc(hex)}</div><div style="margin-top:6px">${st}</div>`;
}
function proofMailUrl(hex,to){
  const sortant=!!S.v.sensS&&!S.v.sensE,entrant=!!S.v.sensE&&!S.v.sensS;
  const type=sortant?'sortant':entrant?'entrant':'entrant et sortant';
  const lieu=[S.v.adr,[S.v.cp,S.v.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')||'—';
  const quand=[S.v.date,S.v.heure].filter(Boolean).join(' ')||'—';
  const nom=S.v.sgXn||'EDL 06 IMMO';
  const subject=`État des lieux ${type} — ${lieu} — empreinte ${hex.slice(0,12)}`;
  const body=`Bonjour,

Voici l’empreinte numérique (SHA-256) de l’état des lieux ${type}.

Logement : ${lieu}
Date de l’état des lieux : ${quand}
Signatures validées : ${proofSignedCount()}

Empreinte SHA-256 :
${hex}

Cette empreinte identifie de façon unique le contenu complet du constat (textes, états, photos, légendes, signatures) : la moindre modification change l’empreinte.
Conservez ce message : la date de réception par votre messagerie atteste que le constat existait sous cette forme à cette date. Le fichier du constat peut être contrôlé avec l’empreinte ci-dessus (application EDL, menu « Vérifier »).

Cordialement,
${nom} — EDL 06 IMMO`;
  const cc=(typeof EXPERT_EMAIL==='string'&&EXPERT_EMAIL&&!to.some(e=>e.toLowerCase()===EXPERT_EMAIL.toLowerCase()))?EXPERT_EMAIL:'';
  const dest=to.length?to:(cc?[cc]:[]);
  return 'mailto:'+dest.map(encodeURIComponent).join(',')+'?'+[to.length&&cc?'cc='+encodeURIComponent(cc):'','subject='+encodeURIComponent(subject),'body='+encodeURIComponent(body)].filter(Boolean).join('&');
}
function openMailto(u){location.href=u}
async function proofSend(){
  if(!(window.crypto&&crypto.subtle)){msg('Empreinte indisponible : ouvre l’appli en HTTPS','err');return}
  if(!S.v.sgXlock){msg('Valide d’abord la signature de l’expert','warn');return}
  const hex=await sha256Hex(canonPayload()),to=proofRecipients();
  if(!to.length)msg('Aucun e-mail valide (client, locataires) : l’empreinte te sera envoyée à toi seul','warn',5000);
  proofLogAdd({hex,at:new Date().toISOString(),to:to.length?to:[(typeof EXPERT_EMAIL==='string'?EXPERT_EMAIL:'')].filter(Boolean),ref:proofRef()});
  openMailto(proofMailUrl(hex,to));
  setTimeout(proofRefresh,400);
}
async function proofCopy(){
  try{const hex=await sha256Hex(canonPayload());await navigator.clipboard.writeText(hex);msg('Empreinte copiée','ok')}
  catch(e){msg('Copie impossible : sélectionne l’empreinte affichée','warn')}
}
