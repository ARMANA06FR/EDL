/* EDL 06 IMMO — exports HTML / PDF / empreinte */
function recap(){
  const cnt={r1:0,r2:0};const sortant=isSortant();const tick=s=>{if(s)cnt[s]=(cnt[s]||0)+1};
  const row=(a,b)=>b?`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`:'';
  const rowS=(a,b,s)=>b?`<tr style="background:${STCLR[s]||''}"><td>${esc(a)}</td><td>${esc(b)}</td></tr>`:'';
  const fmtVal=val=>{if(Array.isArray(val))return val.join(' · ');return val||''};
  const tbl=G=>G.map(([t,f])=>`<h2>${esc(t)}</h2><table>${f.map(([k,l,typ])=>row(l,typ==='date'?fmtDate(S.v[k]):fmtVal(S.v[k]))).join('')}</table>`).join('');
  const typ=[S.v.sensE&&'Entrant',S.v.sensS&&'Sortant'].filter(Boolean).join(' + ')||'—';
  const repRows=[S.v.clientrep&&row('Représentant(s) client',S.v.clientrep),S.v.entrep&&row('Représentant(s) locataire entrant',S.v.entrep),S.v.sorrep&&row('Représentant(s) locataire sortant',S.v.sorrep)].filter(Boolean).join('');
  let extraLoc='';
  (S.locE||[]).forEach((o,i)=>{const p='locE'+o.id+'.';const parts=[S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],S.v[p+'rep']&&('Rep. : '+S.v[p+'rep'])].filter(Boolean);if(parts.length)extraLoc+=row('Locataire entrant '+(i+2),parts.join(' · '));});
  (S.locS||[]).forEach((o,i)=>{const p='locS'+o.id+'.';const parts=[S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],S.v[p+'nadr'],S.v[p+'ncp'],S.v[p+'nville'],S.v[p+'rep']&&('Rep. : '+S.v[p+'rep'])].filter(Boolean);if(parts.length)extraLoc+=row('Locataire sortant '+(i+2),parts.join(' · '));});
  let h=`<div class="hdband"><div class="hdrow"><img class="hdlogo" src="${LOGO_SRC}" alt="EDL 06 IMMO"><div class="hdtext"><span class="brand">EDL 06 IMMO</span><span class="sub">Constat d’état des lieux</span><span class="subname">Frédéric ARMANA</span><span class="subsiren">N° SIREN 518 242 540</span></div></div></div><table>${row('Type d’état des lieux',typ)}</table>${tbl(GEN)}${(repRows||extraLoc)?`<table>${repRows}${extraLoc}</table>`:''}<h2>Compteurs</h2><table>${S.cp.map(c=>{const k='cp'+c.id,l=MT[c.t];const parts=[S.v[k+'svc'],S.v[k+'a']&&(l[0]+' : '+S.v[k+'a']),l[1]&&S.v[k+'b']&&(l[1]+' : '+S.v[k+'b']),S.v[k+'obs']&&('Obs. : '+S.v[k+'obs'])].filter(Boolean);return row(c.t+(S.v[k+'n']?' n° '+S.v[k+'n']:'')+(S.v[k+'e']?' ('+S.v[k+'e']+')':''),parts.join(' — '))}).join('')}</table>${phFigsHtml('cpt')}${tbl(CPT)}${phFigsHtml('equi')}`;
  const line=(p,key,def)=>{const [n,o,cn,chk,dp,cond]=def,k=p+'.'+key,s=S.v[k+'s'],b=S.v[k+'b'];if(S.v[k+'hide'])return '';
    const label=(S.v[k+'nm']||'').trim()||n;
    const ty=[S.v[k+'o'],S.v[k+'o2'],...(cn||[]).map((c,j)=>S.v[k+'c'+j]?c+' '+S.v[k+'c'+j]:''),...(chk||[]).map((c,j)=>S.v[k+'x'+j]?c:''),cond&&S.v[k+'cc']?cond.label+' '+S.v[k+'cc']:''].filter(Boolean).join(', ');
    if(!(s||b||ty||S.v[k+'t']||S.v[k+'1']||S.v[k+'2']))return '';
    tick(s);if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;
    return `<tr style="background:${STCLR[s]||''}"><td>${esc(label)}</td><td>${esc(ty)}</td><td>${esc(s||'')}</td><td>${esc(S.v[k+'t']||'')}</td><td>${sortant&&S.v[k+'1']?'×':''}</td><td>${sortant&&S.v[k+'2']?'×':''}</td><td>${esc(b||'')}</td></tr>`};
  const th='<tr><th>Élément</th><th>Détail</th><th>État</th><th>TrCh</th><th>1</th><th>2</th><th>Observations</th></tr>';
  const sanRowGen=(k,n)=>{if(S.v[k+'hide'])return '';const s=S.v[k+'s'];tick(s);const label=(S.v[k+'nm']||'').trim()||n;const flags=sortant?[S.v[k+'1']&&'1 · à réparer',S.v[k+'2']&&'2 · à nettoyer'].filter(Boolean).join(' · '):'';if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return rowS(label,[S.v[k+'r'],s,...SC.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),flags,S.v[k+'b']].filter(Boolean).join(' · '),s)};
  const snr=id=>SN.map((n,i)=>sanRowGen('sn'+id+'.'+i+'.',n)).join('')+(S.san[id]||[]).map(eid=>sanRowGen('sn'+id+'.x'+eid+'.','Lavabo')).join('');
  const wcr=id=>{const k='wcg'+id+'.';if(S.v[k+'hide'])return '';WCF.forEach((c,j)=>tick(S.v[k+j]));const label=(S.v[k+'nm']||'').trim()||'WC';const flags=sortant?[S.v[k+'1']&&'1 · à réparer',S.v[k+'2']&&'2 · à nettoyer'].filter(Boolean).join(' · '):'';if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return row(label,[...WCF.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),flags,S.v[k+'b']].filter(Boolean).join(' · '))};
  const lavR=id=>{const k='wcs'+id+'.',s=S.v[k+'s'];if(S.v[k+'hide'])return '';tick(s);const label=(S.v[k+'nm']||'').trim()||'Lave-main';const flags=sortant?[S.v[k+'1']&&'1 · à réparer',S.v[k+'2']&&'2 · à nettoyer'].filter(Boolean).join(' · '):'';if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return rowS(label,[S.v[k+'r'],s,...SC_LAV.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),flags,S.v[k+'b']].filter(Boolean).join(' · '),s)};
  S.rooms.filter(r=>S.v[r.id+'.done']).forEach(r=>{const ex=S.x[r.id]||[];
    h+=`<h2>${esc(r.n)}</h2><table>${th}${r.t==='wc'?wcr(r.id)+lavR(r.id):''}${TPL[r.t].i.map((x,i)=>line(r.id,'t'+i,x)+ex.filter(e=>e.base===x[0]).map(e=>line(r.id,e.id,[e.n,e.o,e.c,e.k])).join('')).join('')}${ex.filter(e=>!e.base).map(e=>line(r.id,e.id,[e.n,e.o,e.c,e.k])).join('')}</table>${r.t==='sdb'?`<table>${snr(r.id)}</table>`:''}${phFigsHtml(r.id)}`});
  if(S.iv.length&&S.v['inv.done'])h+=`<h2>Inventaire du mobilier</h2><p>Entrée : ${esc(S.v.ive||'')} — Sortie : ${esc(S.v.ivs||'')}</p><table><tr><th>Pièce</th><th>Description</th><th>Nbre</th><th>État</th><th>Aspect</th><th>Observations</th><th>1</th><th>2</th></tr>${S.iv.map(r=>{const k='iv'+r.id;tick(S.v[k+'s']);if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return `<tr style="background:${STCLR[S.v[k+'s']]||''}">${['p','d','n','s','a','b'].map(x=>`<td>${esc(S.v[k+x]||'')}</td>`).join('')}<td>${sortant&&S.v[k+'1']?'×':''}</td><td>${sortant&&S.v[k+'2']?'×':''}</td></tr>`}).join('')}</table>${S.iv.map(r=>phFigsHtml('iv'+r.id)).join('')}${phFigsHtml('inv')}`;
  if(S.v['ann.done'])h+=`<h2>Annexes</h2><table>${S.an.map(o=>{const k='an'+o.id+'.';const flags=sortant?[S.v[k+'1']&&'1 · à réparer',S.v[k+'2']&&'2 · à nettoyer'].filter(Boolean).join(' · '):'';if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return row(o.n+(S.v[k+'num']?' n° '+S.v[k+'num']:''),[S.v[k+'p']&&'porte '+S.v[k+'p'],S.v[k+'s']&&'serrure '+S.v[k+'s'],S.v[k+'m']&&'à vider '+S.v[k+'m'],flags,S.v[k+'b']].filter(Boolean).join(' · '))}).join('')}</table>${phFigsHtml('ann')}`;
  if(S.v['cles.done'])h+=`<h2>Clés</h2><table>${S.kl.map(o=>{const k='kl'+o.id+'.';const flags=sortant?[S.v[k+'1']&&'1 · à réparer',S.v[k+'2']&&'2 · à nettoyer'].filter(Boolean).join(' · '):'';if(sortant&&S.v[k+'1'])cnt.r1++;if(sortant&&S.v[k+'2'])cnt.r2++;return row(o.n||'Clé',[S.v[k+'q']&&('qté '+S.v[k+'q']),S.v[k+'s'],flags,S.v[k+'b']].filter(Boolean).join(' · '))}).join('')}${row('Total',String(total()))}${row('Observations générales',S.v.clesgb)}</table>${phFigsHtml('cles')}`;
  if(isSortant()&&S.v['net.done'])h+=`<h2>Nettoyage général</h2><table>${row('État',S.v.net)}${row('Observations',S.v.netgb)}</table>`;
  h+=`<h2>Signatures</h2><table>${row('Date d’entrée',fmtDate(S.v.dent))}${row('Commentaire du locataire',S.v.com)}</table>`;
  const sigList=[];
  sigList.push(['sgS','Locataire sortant / représentant',S.v.sgSn??S.v.sor??'',S.v.sorrep]);
  (S.locS||[]).forEach((o,i)=>{const p='locS'+o.id+'.';sigList.push(['sgSx'+o.id,'Locataire sortant '+(i+2)+' / représentant',S.v['sgSx'+o.id+'n']??S.v[p+'n']??'',S.v[p+'rep']]);});
  sigList.push(['sgE','Locataire entrant / représentant',S.v.sgEn??S.v.ent??'',S.v.entrep]);
  (S.locE||[]).forEach((o,i)=>{const p='locE'+o.id+'.';sigList.push(['sgEx'+o.id,'Locataire entrant '+(i+2)+' / représentant',S.v['sgEx'+o.id+'n']??S.v[p+'n']??'',S.v[p+'rep']]);});
  sigList.push(['sgP','Propriétaire',S.v.sgPn??S.v.client??'',S.v.clientrep]);
  sigList.push(['sgX','Expert EDL 06 IMMO',S.v.sgXn||'ARMANA Frédéric','']);
  sigList.forEach(([k,l,name,rep])=>{
    if(!(S.v[k]||name))return;
    h+=`<p>${esc(l)} ${esc(name)}${rep?'<br>Représentant(s) : '+esc(rep):''}${k==='sgX'?'<br>'+esc(S.v.sgXadr||'485, chemin Thomas Garbies 06610 La Gaude')+'<br>N° SIRET '+esc(S.v.sgXsiret||'518 242 540 000 46')+(S.v.heurefin?'<br>Heure de fin : '+esc(S.v.heurefin):''):''}${tsLine(k)}<br>${S.v[k]?`<img src="${S.v[k]}" style="max-width:260px;border:1px solid #999">`:''}</p>`;
  });
  h+=`<h2>Légende</h2><p style="font-size:13px;color:#5d6d76">États : NV non vérifié · NF neuf · BE bon état · EU état d’usage · ME mauvais état · HS hors service<br>
    TrCh : Trous de Chevilles<br>TDH : Traces D’Habitation<br>TDHP : Traces D’Habitation Prononcées<br>DDE : Dégât Des Eaux`+(sortant?`<br>
    1 = à réparer ou changer · 2 = à nettoyer`:'')+`</p>`;
  if(DOC_HASH)h+=`<div style="page-break-inside:avoid"><h2>Empreinte numérique du constat</h2><p style="font-size:12.5px">${DOC_HASH.err?'Empreinte indisponible sur cet appareil (connexion non sécurisée).':'<span style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;word-break:break-all"><b>SHA-256 :</b> '+fmtHash(DOC_HASH.hex)+'</span><br>Calculée le '+esc(fmtTs(DOC_HASH.at))+' (heure de l’appareil) sur l’ensemble des données du constat, photos et signatures horodatées comprises. Toute modification ultérieure du fichier JSON correspondant change cette empreinte ; ce fichier, conservé par EDL 06 IMMO, permet de la vérifier.'}</p></div>`;
  const nPhotos=Object.values(S.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
  const sum=Object.keys(STL).map(k=>cnt[k]?`<span class="sc" style="background:${STCLR[k]}">${cnt[k]} ${STL[k]}</span>`:'').join('')
    +(cnt.r1?`<span class="sc" style="background:${STCLR.ME}">${cnt.r1} à réparer</span>`:'')
    +(cnt.r2?`<span class="sc" style="background:${STCLR.NV}">${cnt.r2} à nettoyer</span>`:'')
    +(nPhotos?`<span class="sc" style="background:#e6f2fa">${nPhotos} photo${nPhotos>1?'s':''}</span>`:'');
  // Insertion après le bandeau d’en-tête (premier bloc .hdband)
  const bandEnd=h.indexOf('</div></div></div>')+18;
  return h.slice(0,bandEnd)+(sum?`<div class="sum">${sum}</div>`:'')+h.slice(bandEnd);
}
function buildDoc(opts){
  opts=opts||{};
  const mode=opts.mode==='light'?'light':'full';
  const light=mode==='light';
  let h=recap();
  // Mode léger : limiter le nombre de photos affichées par bloc pour un PDF plus léger
  if(light){
    h=h.replace(/<div class="ph-figs">([\s\S]*?)<\/div>/g,(m,inner)=>{
      const figs=[...inner.matchAll(/<figure class="ph-fig">[\s\S]*?<\/figure>/g)].map(x=>x[0]);
      if(figs.length<=4)return m;
      const keep=figs.slice(0,4).join('');
      const more='<p style="font-size:12px;color:#5d6d76;margin:4px 0 10px">+'+(figs.length-4)+' photo(s) non incluse(s) en version légère — voir l’export Complet ou le JSON.</p>';
      return '<div class="ph-figs">'+keep+'</div>'+more;
    });
  }
  const title=docTitle();
  const imgMax=light?140:240;
  const imgMaxH=light?140:240;
  const css=`
*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}
html,body{margin:0;padding:0;background:#fff;color:#17252d}
body{font:13.5px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:0 auto;padding:16px 18px 28px;max-width:900px}
h2{margin:18px 0 6px;font-size:16px;color:#0e6d8c;page-break-after:avoid;break-after:avoid-page}
h3{margin:12px 0 4px;font-size:14px;page-break-after:avoid}
table{border-collapse:separate;border-spacing:0 5px;width:100%;margin:4px 0 12px;font-size:12.5px;page-break-inside:auto}
thead{display:table-header-group}
tr{page-break-inside:avoid;break-inside:avoid-page}
td,th{border:1px solid #e2e6e8;padding:6px 8px;text-align:left;vertical-align:top}tr td:first-child,tr th:first-child{border-radius:8px 0 0 8px}tr td:last-child,tr th:last-child{border-radius:0 8px 8px 0}
th{background:#eef3f5;font-weight:600}
img{max-width:${imgMax}px;max-height:${imgMaxH}px;width:auto;height:auto;object-fit:contain;margin:3px;border-radius:6px;page-break-inside:avoid;image-orientation:none;-webkit-transform:none;transform:none}
.ph-figs{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 12px;align-items:flex-start}
.ph-fig{margin:0;page-break-inside:avoid;break-inside:avoid-page;max-width:${imgMax}px;display:inline-block;vertical-align:top}
.ph-fig img{display:block;margin:0;max-width:${imgMax}px;max-height:${imgMaxH}px;width:auto;height:auto;object-fit:contain;image-orientation:none;-webkit-transform:none;transform:none}
.ph-fig figcaption{font-size:11.5px;color:#5d6d76;margin-top:3px;line-height:1.3;text-align:left}
.photos{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 10px;page-break-inside:avoid}
.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:14px 16px;margin-bottom:12px;position:relative;min-height:88px;page-break-inside:avoid}
.hdband .hdrow{position:relative;display:block}
.hdband .hdlogo{position:absolute;left:0;top:50%;transform:translateY(-50%);width:80px;height:80px;object-fit:contain;background:#fff;border-radius:12px;padding:4px;z-index:1}
.hdband .hdtext{text-align:center;padding:4px 88px}
.hdband .brand{font-weight:800;font-size:24px;letter-spacing:.06em;display:block}
.hdband .sub{font-size:12.5px;opacity:.9;display:block}
.hdband .subname{font-size:14px;font-weight:600;display:block;margin-top:6px}
.hdband .subsiren{font-size:12.5px;opacity:.9;display:block;margin-top:2px}
.sum{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;page-break-inside:avoid}
.sc{font-size:11.5px;padding:4px 9px;border-radius:20px;color:#333;font-weight:500}
.docmeta{font-size:11.5px;color:#5d6d76;margin:0 0 10px}
.badge-mode{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:#eef3f5;color:#334;margin-left:6px;vertical-align:middle}
.footer-note{margin-top:22px;padding-top:10px;border-top:1px solid #e2e6e8;font-size:11px;color:#5d6d76;page-break-inside:avoid}
/* En-tête écran (HTML) */
.runhdr{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:11.5px;color:#334;border-bottom:1px solid #e2e6e8;padding:6px 0 8px;margin:0 0 12px;page-break-inside:avoid}
.runhdr .rh-left{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.runhdr .rh-right{flex:0 0 auto;font-variant-numeric:tabular-nums;color:#5d6d76}
.runhdr-fixed{display:none}
/* Impression : marge haute pour l'en-tête de page + numéros via @page */
/* @page (marges + en-tête + n° de page) injecté dynamiquement via pageMarginCss */
@media print{
  body{margin:0;padding:0;max-width:none}
  .hdband{border-radius:8px}
  a{color:inherit;text-decoration:none}
  /* En-tête écran masqué ; le fixe sert de secours si @page margin boxes absentes */
  .runhdr:not(.runhdr-fixed),.docmeta{display:none!important}
  /* Flex + photos : éviter rotations fantômes à l'impression */
  .ph-figs,.photos{display:block;line-height:0}
  .ph-fig{display:inline-block;vertical-align:top;line-height:1.3;margin:0 8px 10px 0}
  .ph-fig img,img{image-orientation:none!important;-webkit-transform:none!important;transform:none!important;max-width:${imgMax}px!important;max-height:${imgMaxH}px!important;width:auto!important;height:auto!important}
}
`.replace(/\n/g,'');

  // En-tête de page : RDV · type · locataire(s) · date
  const typHdr=S.v.sensE&&S.v.sensS?'Entrant-Sortant':(S.v.sensE?'Entrant':(S.v.sensS?'Sortant':'EDL'));
  const locNames=[];
  const pushLoc=n=>{n=(n||'').trim();if(n&&!locNames.includes(n))locNames.push(n)};
  if(S.v.sensS){pushLoc(S.v.sor);(S.locS||[]).forEach(o=>pushLoc(S.v['locS'+o.id+'.n']))}
  if(S.v.sensE){pushLoc(S.v.ent);(S.locE||[]).forEach(o=>pushLoc(S.v['locE'+o.id+'.n']))}
  // Si aucun sens coché, prendre tous les noms connus
  if(!S.v.sensE&&!S.v.sensS){pushLoc(S.v.sor);pushLoc(S.v.ent);(S.locS||[]).forEach(o=>pushLoc(S.v['locS'+o.id+'.n']));(S.locE||[]).forEach(o=>pushLoc(S.v['locE'+o.id+'.n']))}
  const hdrParts=[
    S.v.rdv&&('N° RDV '+String(S.v.rdv).trim()),
    typHdr,
    locNames.length?locNames.join(', '):'',
    S.v.date?fmtDate(S.v.date):''
  ].filter(Boolean);
  const hdrLeft=hdrParts.join(' · ')||title;
  // Échapper pour content:"..." en CSS
  const cssStr=s=>String(s||'').replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\r?\n/g,' ');
  /*
   * Pagination : les compteurs CSS page/pages ne fonctionnent QUE dans les
   * boîtes de marge @page (@top-right / @bottom-right). Sur un élément HTML
   * (même position:fixed) Chrome/Safari affichent 0/0 — d'où le bug précédent.
   */
  const pageMarginCss=
    '@page{'
    +'size:A4;'
    +'margin:15mm 10mm 16mm 10mm;'
    +'@top-left{'
    +'content:"'+cssStr(hdrLeft)+'";'
    +'font-size:8.5pt;color:#333;'
    +'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;'
    +'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'
    +'vertical-align:middle;'
    +'}'
    +'@top-right{'
    +'content:counter(page) " / " counter(pages);'
    +'font-size:8.5pt;color:#333;'
    +'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;'
    +'font-variant-numeric:tabular-nums;'
    +'vertical-align:middle;'
    +'}'
    +'}';
  // Bandeau fixe : TEXTE seul, sans compteur (secours si @top-left absent)
  const fixedHdrCss='@media print{'
    +'.runhdr-fixed{position:fixed;top:0;left:0;right:0;height:9mm;display:flex!important;align-items:center;'
    +'padding:0 10mm;font-size:8.5pt;color:#333;background:#fff;z-index:9999;'
    +'border-bottom:0.3pt solid #ccc;box-sizing:border-box}'
    +'.runhdr-fixed .rh-left{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding-right:22mm}'
    +'.runhdr-fixed .rh-right{display:none!important}'
    +'}';
  const runhdr='<div class="runhdr"><div class="rh-left">'+esc(hdrLeft)+(light?' <span class="badge-mode">photos limitées</span>':'')+'</div><div class="rh-right"></div></div>'
    +'<div class="runhdr runhdr-fixed" aria-hidden="true"><div class="rh-left">'+esc(hdrLeft)+'</div><div class="rh-right"></div></div>';
  const footer='<div class="footer-note">Document généré par EDL 06 IMMO — '+esc(title)+' — '+esc(new Date().toLocaleString('fr-FR'))+'. Les couleurs d’état sont intentionnelles à l’impression.</div>';

  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+css+pageMarginCss+fixedHdrCss+'</style></head><body>'+runhdr+h+footer+'</body></html>';
}
function safeFilePart(s){return String(s||'').trim().replace(/[\\/:*?"<>|]+/g,'_').replace(/\s+/g,' ').trim()}
function docTitle(){
  const parts=[];
  if(S.v.rdv)parts.push(safeFilePart(S.v.rdv));
  parts.push('EDL');
  const place=safeFilePart(S.v.ville||(S.v.adr||'').split(',')[0]||'');
  if(place)parts.push(place);
  if(S.v.date)parts.push(safeFilePart(String(S.v.date).slice(0,10)));
  return parts.filter(Boolean).join(' - ')||('EDL '+new Date().toISOString().slice(0,10));
}
function docName(ext='html',mode){
  let base=docTitle().replace(/\s*-\s*/g,'-').replace(/\s+/g,'-');
  if(mode==='light')base+='-leger';
  return base+'.'+ext;
}
function defaultLibName(){
  const rdv=safeFilePart(S.v.rdv);
  const rest=[S.v.adr,S.v.date].filter(Boolean).join(' — ');
  if(rdv)return rdv+'-EDL'+(rest?' _ '+rest:'');
  return rest||'';
}
const doExportHtml=async(mode)=>{
  await prepHash();const doc=buildDoc({mode:mode||'full'}),name=docName('html',mode||'full');DOC_HASH=null;
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
};
/** Export PDF via impression navigateur (fiable hors-ligne) — mise en page P2. */
async function openPrintPdf(mode){
  mode=mode==='light'?'light':'full';
  const w=window.open('','_blank');
  await prepHash();
  const html=buildDoc({mode});DOC_HASH=null;
  const afterPrintHint=()=>msg(mode==='light'
    ?'PDF léger : dans la boîte d’impression, choisis « Enregistrer au format PDF ». Nom suggéré : '+docName('pdf','light')
    :'PDF complet : destination « Enregistrer au format PDF ». Nom suggéré : '+docName('pdf','full'));
  if(w){
    w.document.open();
    w.document.write(html);
    w.document.close();
    try{w.document.title=docTitle()+(mode==='light'?' - leger':'')}catch(e){}
    const tryPrint=()=>{try{w.focus();w.print()}catch(e){}};
    const imgs=[...w.document.images];
    if(!imgs.length){setTimeout(tryPrint,200)}
    else{
      let left=imgs.length;
      const done=()=>{left--;if(left<=0)setTimeout(tryPrint,150)};
      imgs.forEach(img=>{if(img.complete)done();else{img.onload=done;img.onerror=done}});
      setTimeout(tryPrint,5000);
    }
    afterPrintHint();
    return;
  }
  // Secours iframe si pop-up bloquée
  let frame=document.getElementById('pdf-print-frame');
  if(frame)frame.remove();
  frame=document.createElement('iframe');
  frame.id='pdf-print-frame';
  frame.setAttribute('style','position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#fff');
  document.body.appendChild(frame);
  const doc=frame.contentDocument||frame.contentWindow.document;
  doc.open();doc.write(html);doc.close();
  const run=()=>{try{frame.contentWindow.focus();frame.contentWindow.print()}catch(e){msg('Impression bloquée')}};
  setTimeout(run,500);
  afterPrintHint();
  let cleaned=false;
  const cleanup=()=>{if(cleaned)return;cleaned=true;try{frame.remove()}catch(e){}setTimeout(()=>remindJson(),400)};
  try{frame.contentWindow.onafterprint=cleanup}catch(e){}
  setTimeout(cleanup,120000);
}
function choosePdfModeThen(exportFn){
  showModal(`<h3 class="strong" style="margin:0 0 8px">Export PDF</h3>
    <p class="lg" style="margin:0 0 12px">Choisis la version du document. Le navigateur ouvrira ensuite la boîte d’impression : sélectionne <b>Enregistrer au format PDF</b>.</p>
    <div class="act" style="flex-direction:column;align-items:stretch;gap:8px">
      <button class="btn p sm" data-act="pdfFull">Complet<br><span style="font-weight:400;font-size:12px">Toutes les photos, qualité document / archive</span></button>
      <button class="btn sm" data-act="pdfLight">Léger<br><span style="font-weight:400;font-size:12px">Photos limitées (max. 4 par pièce), idéal e-mail</span></button>
      <button class="btn d sm" data-act="modalcancel">Annuler</button>
    </div>`);
  window._pdfExportFn=exportFn;
}
const doExportPdf=async(mode)=>{await openPrintPdf(mode)};

$('#exp').onclick=()=>confirmIfIncomplete('exporter en PDF',()=>doExportPdf('full'));
$('#exphtml').onclick=()=>confirmIfIncomplete('exporter en HTML',doExportHtml);
/* ---- Horodatage et empreinte numérique (SHA-256) ---- */
let DOC_HASH=null;
/* Les légendes photos entrent dans l'empreinte uniquement s'il y en a : les anciens PDF/JSON (sans légendes) restent vérifiables à l'identique. */
function canonPayload(o){
  const j=o||S;
  const p={v:j.v,rooms:j.rooms,cp:j.cp,x:j.x,iv:j.iv,an:j.an,kl:j.kl,ph:j.ph||{},san:j.san,locE:j.locE,locS:j.locS,baseline:j.baseline,chif:j.chif};
  const caps=j.phCap;
  if(caps&&typeof caps==='object'&&Object.values(caps).some(b=>b&&typeof b==='object'&&Object.keys(b).length))p.phCap=caps;
  return JSON.stringify(p);
}
async function sha256Hex(str){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const fmtHash=hex=>hex.toUpperCase().match(/.{8}/g).join(' ');
function fmtTs(iso){try{const d=new Date(iso);if(isNaN(d))return String(iso);return d.toLocaleDateString('fr-FR')+' à '+d.toLocaleTimeString('fr-FR')}catch(e){return String(iso)}}
const tsLine=k=>(S.v[k+'ts']&&S.v[k])?'<br><span style="font-size:12px;color:#5d6d76">Signature validée le '+esc(fmtTs(S.v[k+'ts']))+' (heure de l’appareil)</span>':'';
async function prepHash(){
  DOC_HASH={err:true,at:new Date().toISOString()};
  try{if(window.crypto&&crypto.subtle)DOC_HASH={hex:await sha256Hex(canonPayload()),at:new Date().toISOString()}}catch(e){}
}
function edlSig(){
  const s=canonPayload();
  let a=5381;for(let i=0;i<s.length;i++)a=((a<<5)+a+s.charCodeAt(i))|0;
  return s.length+':'+a;
}
function markJsonExported(){try{localStorage.setItem('edl1expsig',edlSig())}catch(e){}}
function hasUnexportedWork(){
  try{
    const started=allTabEntries().some(([id])=>tabFilled(id));
    if(!started)return false;
    return localStorage.getItem('edl1expsig')!==edlSig();
  }catch(e){return false}
}
function remindJson(onSkip,skipLabel){
  if(!hasUnexportedWork()){if(onSkip)onSkip();return}
  showModal(`<h3 style="margin:0 0 10px">Sauvegarde JSON conseillée</h3>
    <p class="lg" style="margin:0 0 14px">Cet EDL n’a pas été exporté en JSON depuis ses dernières modifications. Les données ne sont que dans la mémoire de ce téléphone : un export JSON (vers le cloud ou un fichier) est ta seule copie de secours.</p>
    <div class="act" style="margin:0">
      <button class="btn p sm" data-act="modalExpJson">Exporter le JSON</button>
      <button class="btn sm" data-act="modalok">${esc(skipLabel||'Plus tard')}</button>
    </div>`);
  window._modalOk=onSkip||null;
}
$('#neu').onclick=()=>{
  if($('#neu').dataset.ok!=='1'){$('#neu').dataset.ok='1';$('#neu').textContent='Confirmer (efface tout)';
    setTimeout(()=>{$('#neu').dataset.ok='';$('#neu').textContent='Nouveau'},4000);return}
  $('#neu').dataset.ok='';$('#neu').textContent='Nouveau';
  remindJson(()=>{S=fresh();S.ph={};$('#recap').classList.remove('show');$('#rcls').style.display='none';render();save();savePh()},'Effacer quand même');
};
$('#ape').onclick=()=>{$('#recap').innerHTML=recap();$('#recap').classList.add('show');$('#rcls').style.display='block';scrollTo(0,0)};
const doShare=async()=>{
  const name=docName('html');
  await prepHash();
  const file=new File([buildDoc()],name,{type:'text/html'});DOC_HASH=null;
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:'État des lieux — EDL 06 IMMO',text:'Constat d’état des lieux'});setTimeout(()=>remindJson(),600);return}
    catch(e){if(e&&e.name==='AbortError')return;msg('Partage annulé')}
  }else{
    msg('Partage natif non disponible — utilise Exporter HTML ou PDF');
  }
};
$('#shr').onclick=()=>confirmIfIncomplete('partager',doShare);
$('#rcls').onclick=()=>{$('#recap').classList.remove('show');$('#recap').innerHTML='';$('#rcls').style.display='none'};
const doExportJson=async()=>{
  const name=docName('json');
  const payload={v:S.v,rooms:S.rooms,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,ph:S.ph||{},phCap:S.phCap||{},san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif};
  const data=JSON.stringify(payload);
  const nPh=Object.values(payload.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
  try{
    const blob=new Blob([data],{type:'application/json'});
    const a=document.createElement('a');
    const url=URL.createObjectURL(blob);
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    markJsonExported();msg('JSON exporté'+(nPh?' ('+nPh+' photo(s))':'') );
  }catch(e){console.error(e);msg('Export JSON impossible (fichier trop volumineux ?)')}
};
$('#expj').onclick=()=>confirmIfIncomplete('exporter en JSON',doExportJson);
$('#vrf').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let j;try{j=JSON.parse(await f.text())}catch(err){msg('Fichier JSON illisible');return}
  if(!isObj(j)||!isObj(j.v)){msg('Fichier invalide : ce n’est pas un EDL exporté par cette app');return}
  if(!(window.crypto&&crypto.subtle)){msg('Calcul impossible : connexion non sécurisée (https requis)');return}
  const hex=await sha256Hex(canonPayload(j));
  showModal(`<h3 style="margin:0 0 10px">Vérification d’empreinte</h3>
    <p class="lg" style="margin:0 0 6px">Empreinte SHA-256 de ce fichier :</p>
    <p style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;word-break:break-all;margin:0 0 12px">${fmtHash(hex)}</p>
    <label class="f">Empreinte imprimée sur le PDF (à saisir ou coller)<input id="vrfIn" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <p id="vrfRes" style="font-weight:600;margin:10px 0"></p>
    <div class="act" style="margin:0"><button class="btn sm" data-act="modalcancel">Fermer</button></div>`);
  const inp=$('#vrfIn'),res=$('#vrfRes');
  inp.oninput=()=>{
    const t=inp.value.replace(/[^0-9a-fA-F]/g,'').toLowerCase();
    if(!t){res.textContent='';return}
    if(t===hex){res.textContent='✔ Identique : le fichier n’a pas été modifié depuis l’export du PDF.';res.style.color='#1b7a3a'}
    else if(t.length<64){res.textContent='Saisie incomplète ('+t.length+'/64 caractères)';res.style.color=''}
    else{res.textContent='✘ Différente : le fichier a été modifié, ou ce n’est pas le bon EDL.';res.style.color='#b3261e'}
  };
};
let pendingImport=null;
/* Modales accessibles : rôle « dialog », titre associé, focus déplacé dans la fenêtre puis rendu, arrière-plan inerte */
let modalOpener=null;
const MODAL_BG=['#tabs','.top-actions','#app','#recap','#rcls','#qb'];
function showModal(html){
  const m=$('#modal'),mb=$('#modalBody');
  if(!m.classList.contains('show'))modalOpener=document.activeElement;
  mb.innerHTML=html;
  mb.setAttribute('role','dialog');mb.setAttribute('aria-modal','true');mb.tabIndex=-1;
  const hd=mb.querySelector('h1,h2,h3,h4');
  if(hd){hd.id='modalTitle';mb.setAttribute('aria-labelledby','modalTitle');mb.removeAttribute('aria-label')}
  else{mb.removeAttribute('aria-labelledby');mb.setAttribute('aria-label','Fenêtre de dialogue')}
  m.classList.add('show');
  MODAL_BG.forEach(q=>{const e=$(q);if(e)e.inert=true});
  try{mb.focus({preventScroll:true})}catch(e){}
}
function hideModal(){
  $('#modal').classList.remove('show');$('#modalBody').innerHTML='';
  MODAL_BG.forEach(q=>{const e=$(q);if(e)e.inert=false});
  let o=modalOpener;modalOpener=null;
  if(o&&o.closest&&o.closest('#menuDrop'))o=$('#menuBtn');
  if(o&&o!==document.body&&document.contains(o)&&typeof o.focus==='function'){try{o.focus({preventScroll:true})}catch(e){}}
}
