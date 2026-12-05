/* EDL 06 IMMO — pré-remplissage depuis l’URL (lien Jotform) */
// ===== Pré-remplissage automatique depuis les paramètres d'URL (Jotform) =====
(function prefillFromURL() {
  let params;
  try { params = new URLSearchParams(window.location.search); } catch(e) { return; }
  if (params.size === 0) return;
  // Les paramètres sont lus une seule fois puis retirés de l'URL : sinon chaque rechargement
  // ré-écraserait les corrections faites dans l'appli.
  try { history.replaceState(null, '', location.pathname + location.hash); } catch(e) {}
  const apply = () => { try {
    const get = (key) => {
      const val = params.get(key);
      return val ? val.trim() : '';
    };
    let filled = 0;
    if (get('rdv')) { S.v.rdv = get('rdv'); filled++; }
    const rawDate = get('date');
    if (rawDate) {
      // Formats lus : « Mardi, Déc. 15, 2026 16:00-18:00 » (l'heure de fin est ignorée), « Dec 7, 2026 14:30 »,
      // « 15 décembre 2026 16:00 », « 15/12/2026 16:00 », « 2026-12-15 16:00 »
      const flat = rawDate.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const monthOf = (w) => {
        const t = String(w).replace(/[^a-z]/g, '');
        const tab = [['janv',1],['jan',1],['fevr',2],['fev',2],['feb',2],['mars',3],['mar',3],['avr',4],['apr',4],['mai',5],['may',5],
                     ['juin',6],['jun',6],['juil',7],['jul',7],['aout',8],['aug',8],['sept',9],['sep',9],['oct',10],['nov',11],['dec',12]];
        for (const [p, n] of tab) if (t.startsWith(p)) return n;
        return 0;
      };
      const T = '(?:\\D+(\\d{1,2}):(\\d{2})(?:\\s*(am|pm))?)?';
      let y = 0, mo = 0, d = 0, hh = null, mi = null, ap = '', mm;
      if ((mm = flat.match(new RegExp('(\\d{4})-(\\d{2})-(\\d{2})' + T.replace('\\D+', '[t\\s]+'))))) {
        y = +mm[1]; mo = +mm[2]; d = +mm[3]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('(\\d{1,2})/(\\d{1,2})/(\\d{4})' + T)))) {
        y = +mm[3]; mo = +mm[2]; d = +mm[1]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('([a-z]+)\\.?,?\\s+(\\d{1,2})(?:er)?,?\\s+(\\d{4})' + T))) && monthOf(mm[1])) {
        y = +mm[3]; mo = monthOf(mm[1]); d = +mm[2]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      } else if ((mm = flat.match(new RegExp('(\\d{1,2})(?:er)?\\s+([a-z]+)\\.?,?\\s+(\\d{4})' + T))) && monthOf(mm[2])) {
        y = +mm[3]; mo = monthOf(mm[2]); d = +mm[1]; hh = mm[4]; mi = mm[5]; ap = mm[6] || '';
      }
      if (y && mo && d) {
        S.v.date = y + '-' + String(mo).padStart(2,'0') + '-' + String(d).padStart(2,'0'); filled++;
        if (hh !== null && hh !== undefined) {
          let h = parseInt(hh, 10);
          if (ap === 'pm' && h < 12) h += 12;
          if (ap === 'am' && h === 12) h = 0;
          S.v.heure = String(h).padStart(2,'0') + ':' + mi; filled++;
        }
      } else { S.v.date = rawDate; filled++; }
    }
    if (get('heure') && get('heure') !== 'Array') { S.v.heure = get('heure'); filled++; }
    if (get('statut')) { S.v.statut = get('statut'); filled++; }
    if (get('client')) { S.v.client = get('client'); filled++; }
    if (get('cliente')) { S.v.cliente = get('cliente'); filled++; }
    if (get('clientte')) { S.v.clientte = get('clientte'); filled++; }
    if (get('prop')) { S.v.prop = get('prop'); filled++; }
    if (get('adr')) { S.v.adr = get('adr'); filled++; }
    const villeRaw = get('ville');
    if (villeRaw) {
      if (villeRaw.includes('\t')) {
        const parts = villeRaw.split('\t');
        S.v.cp = parts[0].trim();
        S.v.ville = parts[1] ? parts[1].trim() : '';
      } else if (/^\d{5}/.test(villeRaw)) {
        S.v.cp = villeRaw.substring(0, 5);
        S.v.ville = villeRaw.substring(5).trim();
      } else { S.v.ville = villeRaw; }
      filled++;
    }
    if (get('cp')) { S.v.cp = get('cp'); filled++; }
    if (get('cadr')) { S.v.cadr = get('cadr'); filled++; }
    if (get('ccp')) { S.v.ccp = get('ccp'); filled++; }
    if (get('cville')) { S.v.cville = get('cville'); filled++; }
    if (get('clientrep')) { S.v.clientrep = get('clientrep'); filled++; }
    if (get('inv')) {
      const flatInv = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const okInv = ['À établir', 'À contrôler', 'À ignorer', 'Vide'].find(o => flatInv(o) === flatInv(get('inv')));
      if (okInv) { S.v.inv = okInv; filled++; }
    }
    if (get('meub')) { S.v.meub = get('meub'); filled++; }
    if (get('sousType')) { S.v.sousType = get('sousType'); filled++; }
    if (get('typ')) { S.v.typ = get('typ'); filled++; }
    if (get('etage')) { S.v.etage = get('etage'); filled++; }
    if (get('ent')) { S.v.ent = get('ent'); filled++; }
    if (get('entem')) { S.v.entem = get('entem'); filled++; }
    if (get('entte')) { S.v.entte = get('entte'); filled++; }
    if (get('sor')) { S.v.sor = get('sor'); filled++; }
    if (get('sorem')) { S.v.sorem = get('sorem'); filled++; }
    if (get('sorte')) { S.v.sorte = get('sorte'); filled++; }
    if (get('sensE') === '1' || get('type') === 'entree') { S.v.sensE = true; delete S.v.sensS; filled++; }
    if (get('sensS') === '1' || get('type') === 'sortie') { S.v.sensS = true; delete S.v.sensE; filled++; }
    if (filled > 0) {
      S.tab = 'gen';
      try { save(); } catch(e) {}
      try { msg(filled + ' champ(s) pré-rempli(s) depuis Jotform'); } catch(e) {}
    }
  } catch(e) { console.error('Erreur prefillFromURL', e); } };
  let hasWork = false;
  try { hasWork = allTabEntries().some(([id]) => tabFilled(id)); } catch(e) {}
  if (!hasWork) { apply(); return; }
  // Un EDL est déjà en cours : on demande avant de toucher à quoi que ce soit.
  window.addEventListener('load', () => {
    showModal(`<h3 style="margin:0 0 10px">Nouveau rendez-vous reçu</h3>
      <p class="lg" style="margin:0 0 14px">Un état des lieux est déjà en cours sur cet appareil. Que faire des informations du formulaire (RDV ${esc(get_(params,'rdv'))}${get_(params,'client')?' · '+esc(get_(params,'client')):''}) ?</p>
      <div class="act" style="flex-direction:column;align-items:stretch;margin:0">
        <button class="btn p sm" id="pfNew">Nouvel EDL avec ces informations</button>
        <button class="btn sm" id="pfMerge">Remplir l’EDL en cours (écrase les champs concernés)</button>
        <button class="btn d sm" id="pfSkip">Ignorer le formulaire</button>
      </div>`);
    const done = () => { window._modalOk = null; hideModal(); };
    $('#pfNew').onclick = () => { done(); remindJson(() => { S = fresh(); S.ph = {}; S.phCap = {}; apply(); render(); save(); savePh(); }, 'Continuer sans exporter'); };
    $('#pfMerge').onclick = () => { done(); apply(); render(); };
    $('#pfSkip').onclick = done;
  });
})();
function get_(p, k) { const v = p.get(k); return v ? v.trim() : ''; }


