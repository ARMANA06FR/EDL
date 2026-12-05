/* EDL 06 IMMO — rendez-vous (Jotform), répertoire clients */
function formatRdvDate(iso){
  // YYYY-MM-DD → JJMMAA
  const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return '';
  return m[3]+m[2]+m[1].slice(2);
}
function autoFillRdv(){
  const num=String(S.v.clientNum||'').trim();
  const dpart=formatRdvDate(S.v.date);
  if(!num||!dpart)return false;
  S.v.rdv=num+dpart+'1';
  return true;
}
function applyClientToEDL(c){
  if(!c)return;
  if(c.num!=null)S.v.clientNum=c.num;
  if(c.statut!=null)S.v.statut=c.statut;
  if(c.name!=null)S.v.client=c.name;
  if(c.email!=null)S.v.cliente=c.email;
  if(c.phone!=null)S.v.clientte=c.phone;
  if(c.adr!=null)S.v.cadr=c.adr;
  if(c.cp!=null)S.v.ccp=c.cp;
  if(c.ville!=null)S.v.cville=c.ville;
  if(c.rep!=null){S.v.clientrep=c.rep;if(c.rep)S.v['_show_clientrep']=true;}
  autoFillRdv();
  save();msg('Client « '+(c.name||'')+' » appliqué à l’EDL'+(S.v.rdv?' — N° RDV : '+S.v.rdv:''));
}
function clientFromEDL(){
  return {
    id:uid(),
    num:S.v.clientNum||'',
    statut:S.v.statut||'',
    name:S.v.client||'',
    email:S.v.cliente||'',
    phone:S.v.clientte||'',
    adr:S.v.cadr||'',
    cp:S.v.ccp||'',
    ville:S.v.cville||'',
    rep:S.v.clientrep||''
  };
}
const CLIENT_STATUTS=['Professionnel de l’immobilier','Bailleur social','Propriétaire bailleur','Locataire'];
function renderClients(){
  let h='<h2>Répertoire clients</h2><p class="lg">Enregistre tes clients ici pour préremplir rapidement l’onglet Général.</p>';
  h+='<div class="act"><button class="btn p sm" data-act="cliAdd">Ajouter un client</button><button class="btn sm" data-act="cliFromEdl">Enregistrer le client de cet EDL</button></div>';
  if(CLIENTS.length){
    h+=`<div class="it"><div class="hd"><b>Remplir rapidement l’EDL en cours</b></div>
      <div class="act"><select id="cliPick" style="flex:1;min-width:160px"><option value="">— Choisir un client —</option>${CLIENTS.map(c=>`<option value="${c.id}">${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</option>`).join('')}</select>
      <button class="btn p sm" data-act="cliPickUse">Appliquer à l’EDL</button></div></div>`;
  }
  if(!CLIENTS.length)h+='<p class="lg">Aucun client enregistré pour le moment.</p>';
  CLIENTS.forEach((c,i)=>{
    const open=S.v['_cliEdit']===c.id;
    h+=`<div class="it"><div class="hd"><b>${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</b><span class="hd-actions">
      <button class="btn sm" data-act="cliUse" data-id="${c.id}" title="Remplir l’onglet Général">Utiliser</button>
      <button class="btn sm" data-act="cliEdit" data-id="${c.id}">${open?'Fermer':'Modifier'}</button>
      <button class="mini d" data-act="cliDel" data-id="${c.id}" title="Supprimer">×</button>
    </span></div>`;
    if(!open){
      h+=`<div class="lg">${[c.num&&('N° '+c.num),c.statut,c.email,c.phone,c.adr,c.cp,c.ville].filter(Boolean).map(esc).join(' · ')||'—'}${c.rep?'<br>Rep. : '+esc(c.rep):''}</div>`;
    }else{
      h+=`<div class="g">
        <label class="f">N° Client<input type="number" inputmode="numeric" data-cli="${c.id}" data-cf="num" value="${esc(c.num||'')}" placeholder="Ex. 1234"></label>
        <label class="f">Nom / raison sociale<input data-cli="${c.id}" data-cf="name" value="${esc(c.name||'')}"></label>
        <label class="f">Statut<select data-cli="${c.id}" data-cf="statut"><option value="">—</option>${CLIENT_STATUTS.map(o=>`<option${c.statut===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="f">E-mail<input data-cli="${c.id}" data-cf="email" value="${esc(c.email||'')}"></label>
        <label class="f">Téléphone<input data-cli="${c.id}" data-cf="phone" value="${esc(c.phone||'')}"></label>
        <label class="f">Adresse<input data-cli="${c.id}" data-cf="adr" value="${esc(c.adr||'')}"></label>
        <label class="f">Code postal<input data-cli="${c.id}" data-cf="cp" value="${esc(c.cp||'')}"></label>
        <label class="f">Ville<input data-cli="${c.id}" data-cf="ville" value="${esc(c.ville||'')}"></label>
        <label class="f">Représentant(s)<input data-cli="${c.id}" data-cf="rep" value="${esc(c.rep||'')}"></label>
      </div>`;
    }
    h+=`</div>`;
  });
  return h;
}
