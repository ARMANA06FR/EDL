/* EDL 06 IMMO — thème, menu, bandeaux réseau/mise à jour, service worker */
function getTheme(){try{return localStorage.getItem('edl1theme')||''}catch(e){return ''}}
function isDarkNow(){const t=getTheme();if(t==='dark')return true;if(t==='light')return false;return matchMedia('(prefers-color-scheme:dark)').matches}
function applyTheme(){
  const t=getTheme();
  if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);
  else document.documentElement.removeAttribute('data-theme');
  const btn=$('#themeBtn');
  if(btn){const dark=isDarkNow();btn.textContent=dark?'☀️':'🌙';btn.title=dark?'Mode clair':'Mode sombre'}
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=isDarkNow()?'#11191d':'#0e6d8c';
}
function toggleTheme(){try{localStorage.setItem('edl1theme',isDarkNow()?'light':'dark')}catch(e){}applyTheme()}
applyTheme();
$('#themeBtn').onclick=toggleTheme;
const menuBtn=$('#menuBtn'),menuDrop=$('#menuDrop');
if(menuBtn&&menuDrop){
  menuBtn.onclick=e=>{e.stopPropagation();menuDrop.classList.toggle('show')};
  document.addEventListener('click',()=>menuDrop.classList.remove('show'));
  menuDrop.addEventListener('click',e=>{
    if(e.target.closest('button')||e.target.closest('label'))menuDrop.classList.remove('show');
  });
}
const isSortant=()=>!!S.v.sensS;

/* Clés autorisant la sélection multiple (plusieurs chips actifs) */
const MULTI_KEYS=new Set(['chfEnergie','chfAppareil','ecsEnergie','ecsMode','secItems','incItems','netItems']);
function isMultiOn(k,v){
  const cur=S.v[k];
  if(Array.isArray(cur))return cur.includes(v);
  return cur===v;
}
function multiVal(k){
  const cur=S.v[k];
  if(Array.isArray(cur))return cur;
  if(cur)return [cur];
  return [];
}
const chip=(k,v,l,t,col)=>{
  const on=MULTI_KEYS.has(k)?isMultiOn(k,v):(S.v[k]===v);
  return `<button class="c${on?' on':''}" data-k="${esc(k)}" data-v="${esc(v)}"${MULTI_KEYS.has(k)?' data-multi="1"':''}${col?` style="--c:var(${col});--t:#fff"`:''}${t?` title="${esc(t)}"`:''}>${esc(l)}</button>`;
};
/* ===== P4 — PWA update + hors-ligne ===== */
function updateNetBanner(){
  const b=document.getElementById('netBanner');
  if(!b)return;
  const offline=typeof navigator.onLine==='boolean'?!navigator.onLine:false;
  b.hidden=!offline;
}
window.addEventListener('online',updateNetBanner);
window.addEventListener('offline',updateNetBanner);
updateNetBanner();

function showSwBanner(){
  const b=document.getElementById('swBanner');
  if(b)b.hidden=false;
}
function hideSwBanner(){
  const b=document.getElementById('swBanner');
  if(b)b.hidden=true;
}
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('service-worker.js').then(reg=>{
    if(reg.waiting)showSwBanner();
    reg.addEventListener('updatefound',()=>{
      const w=reg.installing;
      if(!w)return;
      w.addEventListener('statechange',()=>{
        if(w.state==='installed'&&navigator.serviceWorker.controller)showSwBanner();
      });
    });
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{/* rechargement géré par le bouton */});
  navigator.serviceWorker.addEventListener('message',ev=>{
    if(ev.data&&ev.data.type==='SW_ACTIVATED'){/* optionnel */ }
  });
  document.addEventListener('click',e=>{
    if(e.target&&e.target.id==='swReload'){
      const go=()=>location.reload();
      if(navigator.serviceWorker.controller){
        navigator.serviceWorker.getRegistration().then(reg=>{
          if(reg&&reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});
          setTimeout(go,200);
        }).catch(go);
      }else go();
    }
  });
  // Vérifie périodiquement une nouvelle version (terrain / PWA longue session)
  setInterval(()=>{navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})},60*60*1000);
}
// Stockage persistant : évite que le navigateur purge l'EDL en cours si le téléphone manque de place
try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>{if(!p)return navigator.storage.persist()}).catch(()=>{})}}catch(e){}

