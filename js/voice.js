/* EDL 06 IMMO — mode visite à l’oral (reconnaissance vocale FR + application au formulaire) */
/* Dépend de : config.js (ST, TPL, $), state.js (S), storage.js (save, msg), render.js (render) */

const Voice = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let listening = false;
  let continuous = true;
  let roomId = null;
  let lastRaw = '';
  let lastParsed = null;
  let interim = '';
  let log = [];
  const MAX_LOG = 12;
  let panelOpen = false;
  let manualStop = false;

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’]/g, "'")
      .replace(/[^a-z0-9\s'/.-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const ETAT_MAP = [
    { re: /\b(non\s*verifie|non\s*verifiee|nv)\b/, code: 'NV' },
    { re: /\b(neuf|neuve|nf)\b/, code: 'NF' },
    { re: /\b(bon\s*etat|be|bon)\b/, code: 'BE' },
    { re: /\b(etat\s*d'?usage|usage|eu)\b/, code: 'EU' },
    { re: /\b(mauvais\s*etat|me|mauvais)\b/, code: 'ME' },
    { re: /\b(hors\s*service|hs|casse|cassee)\b/, code: 'HS' }
  ];

  const FLAG_RE = {
    repair: /\b(a\s*reparer|a\s*changer|flag\s*1|drapeau\s*1|reparer|changer)\b/,
    clean: /\b(a\s*nettoyer|flag\s*2|drapeau\s*2|nettoyer|sale)\b/
  };

  const TRCH_RE = /\b(?:trous?\s*(?:de\s*)?chevilles?|trch|trous?\s*chevilles?)\s*(?:de\s*|:\s*)?(\d{1,3})\b|\b(\d{1,3})\s*(?:trous?\s*(?:de\s*)?chevilles?|trch)\b/;

  const ELEM_ALIASES = [
    { keys: ['porte d acces', 'porte dacces', 'porte acces', "porte d'acces"], name: "Porte d’accès" },
    { keys: ['porte paliere'], name: 'Porte palière' },
    { keys: ['serrure', 'verrou', 'serrure verrou'], name: 'Serrure' },
    { keys: ['sol', 'sols', 'carrelage', 'parquet'], name: 'Sol' },
    { keys: ['plinthe', 'plinthes'], name: 'Plinthes' },
    { keys: ['mur', 'murs', 'peinture mur'], name: 'Murs' },
    { keys: ['plafond'], name: 'Plafond' },
    { keys: ['chauffage', 'radiateur', 'convecteur'], name: 'Chauffage' },
    { keys: ['ouverture', 'ouvertures', 'fenetre', 'baie'], name: 'Ouvertures' },
    { keys: ['volet', 'volets', 'volet roulant'], name: 'Volets' },
    { keys: ['placard', 'placards'], name: 'Placards' },
    { keys: ['prise', 'prises'], name: 'Prises' },
    { keys: ['eclairage', 'lumiere', 'plafonnier'], name: 'Éclairage' },
    { keys: ['evier'], name: 'Évier' },
    { keys: ['melangeur', 'mitigeur', 'robinet'], name: 'Mélangeur' },
    { keys: ['siphon'], name: 'Siphon' },
    { keys: ['joint silicone', 'joint'], name: 'Joint silicone' },
    { keys: ['ventilation', 'vmc'], name: 'Ventilation' },
    { keys: ['miroir'], name: 'Miroir' },
    { keys: ['baignoire'], name: 'Baignoire' },
    { keys: ['douche', 'bac a douche'], name: 'Douche' },
    { keys: ['lavabo'], name: 'Lavabo' },
    { keys: ['lave main', 'lave-main'], name: 'Lave-main' },
    { keys: ['wc', 'toilette', 'toilettes'], name: 'WC' },
    { keys: ['cuvette'], name: 'Cuvette' },
    { keys: ['abattant'], name: 'Abattant' },
    { keys: ['reservoir', 'chasse'], name: 'Réservoir' },
    { keys: ['faience'], name: 'Faïence' },
    { keys: ['credence'], name: 'Crédence' },
    { keys: ['plan de travail'], name: 'Plan de travail' },
    { keys: ['interphone', 'visiophone'], name: 'Interphone / visiophone' },
    { keys: ['sonnette'], name: 'Sonnette' },
    { keys: ['judas'], name: 'Judas' },
    { keys: ['boite a lettres'], name: 'Boîte à lettres' },
    { keys: ['porte de garage'], name: 'Porte de garage' },
    { keys: ['garde corps', 'garde-corps'], name: 'Garde-corps' }
  ];

  const NAV_MAP = [
    { re: /\b(accueil|home)\b/, tab: 'home' },
    { re: /\b(general|identite|presentation|parties)\b/, tab: 'gen' },
    { re: /\b(compteur|compteurs)\b/, tab: 'cpt' },
    { re: /\b(equipement|equipements)\b/, tab: 'equi' },
    { re: /\b(inventaire|mobilier)\b/, tab: 'inv' },
    { re: /\b(annexe|annexes)\b/, tab: 'ann' },
    { re: /\b(cles|clefs|cles remises)\b/, tab: 'cles' },
    { re: /\b(nettoyage)\b/, tab: 'net' },
    { re: /\b(comparatif|comparaison)\b/, tab: 'cmp' },
    { re: /\b(chiffrage|devis|retenue)\b/, tab: 'chif' },
    { re: /\b(signature|signatures)\b/, tab: 'sig' }
  ];

  function currentRoom() {
    if (roomId) {
      const r = S.rooms.find(x => x.id === roomId);
      if (r) return r;
    }
    if (S.tab && S.rooms.some(r => r.id === S.tab)) {
      return S.rooms.find(r => r.id === S.tab);
    }
    return null;
  }

  function findRoom(nText) {
    const t = norm(nText);
    if (!t) return null;
    let best = null, score = 0;
    S.rooms.forEach(r => {
      const rn = norm(r.n);
      if (!rn) return;
      let sc = 0;
      if (rn === t) sc = 100;
      else if (rn.startsWith(t) || t.startsWith(rn)) sc = 80;
      else if (rn.includes(t) || t.includes(rn)) sc = 60;
      else {
        const tw = t.split(' ').filter(w => w.length > 2);
        const rw = rn.split(' ');
        const hit = tw.filter(w => rw.some(x => x.includes(w) || w.includes(x))).length;
        if (hit) sc = 30 + hit * 15;
      }
      const tpl = TPL[r.t];
      if (tpl) {
        const tl = norm(tpl.l);
        if (tl.includes(t) || t.includes(tl.split(' ')[0])) sc = Math.max(sc, 40);
      }
      if (sc > score) { score = sc; best = r; }
    });
    if (!best || score < 40) {
      const typeAlias = [
        [/entree|hall/, 'entree'],
        [/cuisine|kitchen/, 'cuisine'],
        [/salon|sejour|living/, 'base'],
        [/chambre/, 'chambre'],
        [/salle\s*de\s*bain|sdb|bain/, 'sdb'],
        [/\bwc\b|toilette/, 'wc'],
        [/balcon|terrasse/, 'balcon'],
        [/garage/, 'garage'],
        [/cave|cellier/, 'cave'],
        [/jardin|exterieur/, 'ext']
      ];
      for (const [re, typ] of typeAlias) {
        if (re.test(t)) {
          const r = S.rooms.find(x => x.t === typ) || S.rooms.find(x => norm(x.n).match(re));
          if (r) return r;
        }
      }
    }
    return score >= 40 ? best : null;
  }

  function listElements(room) {
    if (!room) return [];
    const out = [];
    const defs = (TPL[room.t] && TPL[room.t].i) || [];
    defs.forEach((def, i) => {
      const key = 't' + i;
      const k = room.id + '.' + key;
      const label = (S.v[k + 'nm'] || '').trim() || def[0];
      out.push({ key, k, name: label, def, base: def[0] });
    });
    const ex = S.x[room.id] || [];
    ex.forEach(e => {
      const k = room.id + '.' + e.id;
      out.push({ key: e.id, k, name: e.n || e.base || 'Ligne', def: null, base: e.base || e.n });
    });
    if (room.t === 'sdb') {
      (typeof SN !== 'undefined' ? SN : ['Baignoire', 'Douche', 'Lavabo', 'Bidet']).forEach((n, i) => {
        const k = 'sn' + room.id + '.' + i + '.';
        const label = (S.v[k + 'nm'] || '').trim() || n;
        out.push({ key: 'sn' + i, k, name: label, def: null, base: n, san: true });
      });
    }
    if (room.t === 'wc' || room.t === 'sdb') {
      const kg = 'wcg' + room.id + '.';
      out.push({ key: 'wcg', k: kg, name: (S.v[kg + 'nm'] || '').trim() || 'WC', def: null, base: 'WC', wc: true });
    }
    return out;
  }

  function findElement(room, nText) {
    if (!room || !nText) return null;
    const t = norm(nText);
    let targetName = null;
    for (const a of ELEM_ALIASES) {
      if (a.keys.some(k => t.includes(k) || k.includes(t))) {
        targetName = a.name;
        break;
      }
    }
    const elems = listElements(room);
    let best = null, score = 0;
    elems.forEach(el => {
      const en = norm(el.name);
      const eb = norm(el.base || '');
      let sc = 0;
      if (targetName) {
        const tn = norm(targetName);
        if (en === tn || eb === tn) sc = 100;
        else if (en.includes(tn) || tn.includes(en) || eb.includes(tn)) sc = 85;
      }
      if (en === t) sc = Math.max(sc, 100);
      else if (en.startsWith(t) || t.startsWith(en)) sc = Math.max(sc, 80);
      else if (en.includes(t) || t.includes(en)) sc = Math.max(sc, 60);
      else if (eb && (eb.includes(t) || t.includes(eb))) sc = Math.max(sc, 55);
      if (sc > score) { score = sc; best = el; }
    });
    return score >= 50 ? best : null;
  }

  function buildFillLabel(elem, etat, trch, f1, f2, obs) {
    const bits = [elem.name];
    if (etat) bits.push(etat);
    if (trch != null) bits.push('TrCh ' + trch);
    if (f1) bits.push('à réparer');
    if (f2) bits.push('à nettoyer');
    if (obs) bits.push('obs.');
    return bits.join(' · ');
  }

  function parseUtterance(raw) {
    const text = norm(raw);
    if (!text || text.length < 2) return null;

    const actions = [];

    for (const n of NAV_MAP) {
      if (n.re.test(text) && !/\bpiece\b/.test(text)) {
        actions.push({ type: 'nav', tab: n.tab, label: 'Aller à « ' + n.tab + ' »' });
        break;
      }
    }

    let roomSwitch = null;
    const roomPatterns = [
      /(?:piece|on\s*est\s*(?:dans|a)|aller\s*(?:dans|a)|passer\s*(?:dans|a|a\s*la)|dans\s*(?:la|le|l')?)\s+(.+?)(?:\s*[,.]|$)/,
      /^(entree|cuisine|salon|sejour|chambre(?:\s*\d+)?|salle\s*de\s*bain|sdb|wc|balcon|garage|cave|jardin)(?:\s|$)/
    ];
    for (const re of roomPatterns) {
      const m = text.match(re);
      if (m) {
        const cand = (m[1] || m[0] || '').trim();
        const r = findRoom(cand);
        if (r) {
          roomSwitch = r;
          actions.push({ type: 'room', room: r, label: 'Pièce : ' + r.n });
          break;
        }
      }
    }
    if (!roomSwitch) {
      const first = text.split(/[.,;]/)[0].trim();
      const r0 = findRoom(first);
      if (r0 && first.length < 24 && !/etat|trous|observation|reparer|nettoyer/.test(first)) {
        roomSwitch = r0;
        actions.push({ type: 'room', room: r0, label: 'Pièce : ' + r0.n });
      }
    }

    const room = roomSwitch || currentRoom();

    if (/\b(piece\s*terminee|marquer\s*(?:la\s*)?piece|section\s*terminee|termine[e]?)\b/.test(text) && room) {
      actions.push({ type: 'done', room, label: 'Marquer « ' + room.n + ' » terminée' });
    }

    let obsText = null;
    const obsM = raw.match(/(?:observation|observations|note|notes|obs\.?|commentaire)\s*[:\-]?\s*(.+)$/i)
      || raw.match(/(?:observation|observations|note)\s+(.+)/i);
    if (obsM) obsText = obsM[1].trim();

    let etat = null;
    for (const e of ETAT_MAP) {
      if (e.re.test(text)) { etat = e.code; break; }
    }

    let trch = null;
    const tm = text.match(TRCH_RE);
    if (tm) trch = parseInt(tm[1] || tm[2], 10);
    if (trch != null && (isNaN(trch) || trch < 0 || trch > 999)) trch = null;

    const flag1 = FLAG_RE.repair.test(text);
    const flag2 = FLAG_RE.clean.test(text);

    let elem = null;
    if (room && (etat || trch != null || flag1 || flag2 || obsText)) {
      let search = text
        .replace(TRCH_RE, ' ')
        .replace(FLAG_RE.repair, ' ')
        .replace(FLAG_RE.clean, ' ')
        .replace(/\b(observation|observations|note|notes|obs|commentaire)s?\b.*$/i, ' ')
        .replace(/\b(bon|mauvais|neuf|neuve|usage|etat|d usage|non verifie|hors service|be|eu|me|hs|nf|nv)\b/g, ' ')
        .replace(/\b(piece|terminee|marquer|section)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (roomSwitch) {
        search = search.replace(norm(roomSwitch.n), ' ').replace(/\s+/g, ' ').trim();
      }
      if (search.length >= 2) {
        elem = findElement(room, search);
      }
      if (!elem && search) {
        const words = search.split(' ').filter(w => w.length > 2);
        for (const w of words) {
          elem = findElement(room, w);
          if (elem) break;
        }
      }
    }

    if (obsText && room && !elem) {
      elem = findElement(room, 'murs') || listElements(room)[0] || null;
    }

    if (elem && room && (etat || trch != null || flag1 || flag2 || obsText)) {
      actions.push({
        type: 'fill',
        room,
        elem,
        etat,
        trch,
        flag1,
        flag2,
        obs: obsText,
        label: buildFillLabel(elem, etat, trch, flag1, flag2, obsText)
      });
    }

    if (/\bnettoyage\b/.test(text) && /\b(bon|moyen|mediocre)\b/.test(text)) {
      const net = /\bmediocre\b/.test(text) ? 'Médiocre' : (/\bmoyen\b/.test(text) ? 'Moyen' : 'Bon');
      actions.push({ type: 'net', value: net, label: 'Nettoyage : ' + net });
    }

    if (!actions.length) {
      return { raw, text, actions: [], hint: 'Non reconnu — essaye « cuisine », « murs bon état », « trch 2 », « à réparer »…' };
    }
    return { raw, text, actions };
  }

  function applyActions(parsed) {
    if (!parsed || !parsed.actions || !parsed.actions.length) return false;
    let applied = 0;
    const details = [];
    parsed.actions.forEach(a => {
      try {
        if (a.type === 'room') {
          roomId = a.room.id;
          S.tab = a.room.id;
          details.push(a.label);
          applied++;
        } else if (a.type === 'nav') {
          S.tab = a.tab;
          details.push(a.label);
          applied++;
        } else if (a.type === 'done' && a.room) {
          S.v[a.room.id + '.done'] = true;
          details.push(a.label);
          applied++;
        } else if (a.type === 'net') {
          S.v.net = a.value;
          S.tab = 'net';
          details.push(a.label);
          applied++;
        } else if (a.type === 'fill') {
          const el = a.elem;
          const base = el.k;
          if (a.etat && !el.wc) {
            if (el.san) S.v[base + 's'] = a.etat;
            else if (!el.wc) S.v[base + 's'] = a.etat;
          }
          if (a.trch != null && !el.san && !el.wc) {
            const name = el.base || el.name;
            if (!(typeof NOTRCH !== 'undefined' && NOTRCH.has(name))) {
              S.v[base + 't'] = String(a.trch);
            }
          }
          if (a.flag1) S.v[base + '1'] = true;
          if (a.flag2) S.v[base + '2'] = true;
          if (a.obs) {
            const prev = S.v[base + 'b'] || '';
            S.v[base + 'b'] = prev ? (prev + (/\s$/.test(prev) ? '' : ' ') + a.obs) : a.obs;
          }
          roomId = a.room.id;
          if (S.tab !== a.room.id) S.tab = a.room.id;
          details.push(a.label);
          applied++;
        }
      } catch (e) {
        console.warn('voice apply', e);
      }
    });
    if (applied) {
      log.unshift({ at: Date.now(), text: parsed.raw, details });
      if (log.length > MAX_LOG) log.pop();
      try { save(); } catch (e) {}
      try { render(); } catch (e) {}
      msg(details.join(' · '), 'ok', 3200);
      updatePanel();
      return true;
    }
    return false;
  }

  function ensureRec() {
    if (!SR) return null;
    if (rec) return rec;
    rec = new SR();
    rec.lang = 'fr-FR';
    rec.continuous = continuous;
    rec.interimResults = true;
    rec.maxAlternatives = 3;

    rec.onstart = () => { listening = true; updatePanel(); };
    rec.onend = () => {
      listening = false;
      if (panelOpen && continuous && !manualStop) {
        try { rec.start(); } catch (e) {}
      }
      updatePanel();
    };
    rec.onerror = (ev) => {
      const err = ev.error || '';
      if (err === 'no-speech' || err === 'aborted') return;
      if (err === 'not-allowed') {
        msg('Micro refusé — autorise le micro dans le navigateur', 'err', 5000);
        stop();
      } else if (err === 'network') {
        msg('Reconnaissance vocale : réseau requis', 'warn');
      } else {
        console.warn('speech', err);
      }
      updatePanel();
    };
    rec.onresult = (ev) => {
      let finalTxt = '';
      let inter = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalTxt += r[0].transcript;
        else inter += r[0].transcript;
      }
      interim = inter;
      if (finalTxt.trim()) {
        lastRaw = finalTxt.trim();
        lastParsed = parseUtterance(lastRaw);
        interim = '';
        updatePanel();
        if (lastParsed && lastParsed.actions && lastParsed.actions.length) {
          applyActions(lastParsed);
        }
      } else {
        updatePanel();
      }
    };
    return rec;
  }

  function start() {
    if (!SR) {
      msg('Reconnaissance vocale non supportée sur ce navigateur (Chrome / Edge recommandés)', 'err', 5000);
      return;
    }
    manualStop = false;
    const r = ensureRec();
    if (!r) return;
    try { r.start(); listening = true; } catch (e) {}
    updatePanel();
  }

  function stop() {
    manualStop = true;
    listening = false;
    try { if (rec) rec.stop(); } catch (e) {}
    updatePanel();
  }

  function toggle() {
    if (listening) stop();
    else start();
  }

  function ensurePanel() {
    let p = document.getElementById('voicePanel');
    if (p) return p;
    p = document.createElement('div');
    p.id = 'voicePanel';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Mode visite à l’oral');
    p.innerHTML =
      '<div class="voice-head"><strong>Visite à l’oral</strong>' +
      '<button type="button" class="btn sm" id="voiceClose" aria-label="Fermer">✕</button></div>' +
      '<div class="voice-room" id="voiceRoom"></div>' +
      '<div class="voice-status" id="voiceStatus"></div>' +
      '<div class="voice-transcript" id="voiceTranscript" aria-live="polite"></div>' +
      '<div class="voice-hint" id="voiceHint"></div>' +
      '<div class="voice-log" id="voiceLog"></div>' +
      '<div class="voice-act">' +
      '<button type="button" class="btn p" id="voiceMic">🎤 Écouter</button>' +
      '<button type="button" class="btn sm" id="voiceApply" hidden>Appliquer</button>' +
      '<button type="button" class="btn sm" id="voiceHelp">Aide</button>' +
      '</div>';
    document.body.appendChild(p);
    p.querySelector('#voiceClose').onclick = () => closePanel();
    p.querySelector('#voiceMic').onclick = () => toggle();
    p.querySelector('#voiceApply').onclick = () => {
      if (lastParsed) applyActions(lastParsed);
    };
    p.querySelector('#voiceHelp').onclick = () => showHelp();
    return p;
  }

  function showHelp() {
    if (typeof showModal !== 'function') {
      msg('Exemples : « cuisine », « murs bon état », « trch 3 », « à réparer », « observation fissure »');
      return;
    }
    showModal(
      '<h3 style="margin:0 0 10px">Mode visite à l’oral</h3>' +
      '<p class="lg" style="margin:0 0 8px">Parle naturellement. Exemples :</p>' +
      '<ul style="margin:0 0 12px;padding-left:18px;font-size:14px;line-height:1.5">' +
      '<li><b>Pièce</b> — « cuisine », « on est dans la chambre 1 », « entrée »</li>' +
      '<li><b>État</b> — « murs bon état », « sol état d’usage », « plafond mauvais état »</li>' +
      '<li><b>Trous de chevilles</b> — « trch 2 », « trous de chevilles 3 »</li>' +
      '<li><b>Flags</b> — « à réparer », « à nettoyer »</li>' +
      '<li><b>Observations</b> — « observation fissure verticale à droite »</li>' +
      '<li><b>Fin</b> — « pièce terminée »</li>' +
      '<li><b>Navigation</b> — « compteurs », « signatures », « clés »</li>' +
      '</ul>' +
      '<p class="lg">Chrome ou Edge recommandés. Une connexion internet est en général nécessaire. Vérifie toujours l’écran après une commande.</p>' +
      '<div class="act" style="margin:0"><button class="btn sm" data-act="modalcancel">Fermer</button></div>'
    );
  }

  function updatePanel() {
    const p = document.getElementById('voicePanel');
    if (!p || !panelOpen) return;
    const room = currentRoom();
    p.querySelector('#voiceRoom').textContent = room
      ? ('Pièce courante : ' + room.n)
      : 'Aucune pièce sélectionnée — dis le nom d’une pièce';
    const st = p.querySelector('#voiceStatus');
    const mic = p.querySelector('#voiceMic');
    if (listening) {
      st.innerHTML = '<span class="voice-dot"></span> Écoute en cours…';
      st.className = 'voice-status on';
      mic.textContent = '⏹ Stop';
      mic.classList.add('d');
    } else {
      st.textContent = SR ? 'Micro en pause' : 'Non supporté sur ce navigateur';
      st.className = 'voice-status';
      mic.textContent = '🎤 Écouter';
      mic.classList.remove('d');
    }
    const tr = p.querySelector('#voiceTranscript');
    if (interim) tr.innerHTML = '<em style="opacity:.7">' + esc(interim) + '</em>';
    else if (lastRaw) tr.textContent = lastRaw;
    else tr.textContent = 'Appuie sur Écouter puis parle…';

    const hint = p.querySelector('#voiceHint');
    if (lastParsed && lastParsed.actions && lastParsed.actions.length) {
      hint.innerHTML = lastParsed.actions.map(a => '<span class="voice-chip">' + esc(a.label) + '</span>').join(' ');
      p.querySelector('#voiceApply').hidden = false;
    } else if (lastParsed && lastParsed.hint) {
      hint.textContent = lastParsed.hint;
      p.querySelector('#voiceApply').hidden = true;
    } else {
      hint.textContent = '';
      p.querySelector('#voiceApply').hidden = true;
    }
    const logEl = p.querySelector('#voiceLog');
    logEl.innerHTML = log.slice(0, 5).map(l =>
      '<div class="voice-log-item"><span class="lg">' + esc(l.text) + '</span><br><b>' +
      esc((l.details || []).join(' · ')) + '</b></div>'
    ).join('') || '<p class="lg">Aucune commande encore.</p>';
  }

  function openPanel() {
    if (!SR) {
      msg('Reconnaissance vocale non disponible — utilise Chrome ou Edge (Android / ordinateur)', 'err', 5000);
    }
    panelOpen = true;
    if (S.tab && S.rooms.some(r => r.id === S.tab)) roomId = S.tab;
    ensurePanel().classList.add('show');
    updatePanel();
    start();
  }

  function closePanel() {
    panelOpen = false;
    stop();
    const p = document.getElementById('voicePanel');
    if (p) p.classList.remove('show');
  }

  return {
    open: openPanel,
    close: closePanel,
    toggle,
    start,
    stop,
    isOpen: () => panelOpen,
    supported: !!SR,
    parse: parseUtterance,
    apply: applyActions
  };
})();

(function voiceUiInit() {
  function ensureFab() {
    if (document.getElementById('voiceFab')) return;
    const b = document.createElement('button');
    b.id = 'voiceFab';
    b.type = 'button';
    b.className = 'voice-fab';
    b.title = 'Visite à l’oral';
    b.setAttribute('aria-label', 'Ouvrir le mode visite à l’oral');
    b.textContent = '🎤';
    b.onclick = () => {
      if (Voice.isOpen()) Voice.close();
      else Voice.open();
    };
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureFab);
  } else {
    ensureFab();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'voiceOpen') {
      e.preventDefault();
      Voice.open();
    }
  });
})();
