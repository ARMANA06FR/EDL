/* EDL 06 IMMO — accessibilité */
/* ===== Accessibilité : libellés des boutons à icône, menu, clavier des modales ===== */
const A11Y_SYMBOLS={'×':'Supprimer','✕':'Fermer','+':'Ajouter','−':'Retirer','☰':'Menu','🌙':'Mode sombre','☀️':'Mode clair','☀':'Mode clair'};
/* Libellés des champs : on part du libellé visible s'il existe, sinon on en construit un (« Observations — Porte d'accès ») */
function a11yCtx(el){
  const it=el.closest('.it');if(!it)return '';
  const t=it.querySelector('.hd .it-title,.hd input,.hd b');
  return t?String(t.tagName==='INPUT'?t.value:t.textContent).trim():'';
}
function a11yFieldName(el){
  const d=el.dataset,ph=(el.getAttribute('placeholder')||'').trim();
  if(el.matches('.it-title')){
    if(d.cpname!==undefined)return ['Nom du compteur',false];
    if(d.iname!==undefined)return ['Nom de l’élément',false];
    return ['Nom du bloc',false];
  }
  if(d.nmid!==undefined)return [ph||'Nom de l’annexe',false];
  if(el.tagName==='SELECT')return [d.sel!==undefined?'Matière ou type':(el.title||'Choix'),true];
  if(el.matches('.selother'))return ['Autre option',true];
  if(el.type==='number'){
    if(ph==='TrCh')return ['Trous de chevilles (TrCh)',true];
    if(ph==='Nb')return ['Nombre',true];
    return [ph||el.title||'Nombre',true];
  }
  if(el.tagName==='TEXTAREA')return [ph||'Observations',true];
  return [ph||el.title||'',true];
}
function a11yFields(root){
  (root||document).querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),select,textarea').forEach(el=>{
    if(el.hasAttribute('aria-label')&&!el.hasAttribute('data-a11y-auto'))return;
    if(el.labels&&[...el.labels].some(l=>l.textContent.trim()))return;
    const [n,withCtx]=a11yFieldName(el);if(!n)return;
    const c=withCtx?a11yCtx(el):'',full=c&&c!==n?n+' — '+c:n;
    if(el.getAttribute('aria-label')!==full){el.setAttribute('aria-label',full);el.setAttribute('data-a11y-auto','1')}
  });
  (root||document).querySelectorAll('button[data-k][data-v],button[data-k][data-t]').forEach(b=>{
    b.setAttribute('aria-pressed',b.classList.contains('on')?'true':'false');
    if(b.dataset.v&&b.title&&b.closest('.it')&&(!b.hasAttribute('aria-label')||b.hasAttribute('data-a11y-auto'))){
      const c=a11yCtx(b),vis=(b.textContent||'').trim(),base=vis&&vis!==b.title?vis+' ('+b.title+')':b.title,full=c?base+' — '+c:base;
      if(b.getAttribute('aria-label')!==full){b.setAttribute('aria-label',full);b.setAttribute('data-a11y-auto','1')}
    }
  });
}

function a11yPhotoCaps(root){
  (root||document).querySelectorAll('input.ph-cap').forEach(el=>{
    if(el.hasAttribute('aria-label')&&!el.hasAttribute('data-a11y-auto'))return;
    const n=el.getAttribute('placeholder')||'Légende de la photo';
    const num=el.dataset.i!=null?(' '+(Number(el.dataset.i)+1)):'';
    const full='Légende photo'+num;
    if(el.getAttribute('aria-label')!==full){el.setAttribute('aria-label',full);el.setAttribute('data-a11y-auto','1')}
  });
}

function a11yEnhance(root){
  a11yFields(root);
  a11yPhotoCaps(root);
  (root||document).querySelectorAll('button:not([aria-label]),[role=button]:not([aria-label]),button[data-a11y-auto]').forEach(b=>{
    if(b.hasAttribute('data-k')&&(b.dataset.v||b.dataset.t)&&b.closest('.it'))return;
    const vis=(b.textContent||'').trim();
    if(/[\p{L}\p{N}]{2,}/u.test(vis)){if(b.hasAttribute('data-a11y-auto')){b.removeAttribute('aria-label');b.removeAttribute('data-a11y-auto')}return}
    const n=(b.getAttribute('title')||'').trim()||A11Y_SYMBOLS[vis]||'';
    if(n&&b.getAttribute('aria-label')!==n){b.setAttribute('aria-label',n);b.setAttribute('data-a11y-auto','1')}
  });
}
(function a11yInit(){
  let raf=0;
  new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;a11yEnhance()})})
    .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['title','class']});
  document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches('.it-title')){const it=t.closest('.it');if(it)a11yFields(it)}});
  const tl=$('#tabs');
  if(tl)tl.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const list=[...tl.querySelectorAll('[role=tab]')];if(!list.length)return;
    let i=list.indexOf(document.activeElement);if(i<0)i=list.findIndex(b=>b.getAttribute('aria-selected')==='true');
    i=e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowRight'?1:-1)+list.length)%list.length;
    e.preventDefault();list[i].focus();
  });
  a11yEnhance();
  // Annonce le changement d'onglet aux lecteurs d'écran
  const appEl=$('#app');
  if(appEl){
    let lastTab='';
    new MutationObserver(()=>{
      try{
        const on=[...document.querySelectorAll('#tabs [role=tab]')].find(b=>b.getAttribute('aria-selected')==='true');
        const name=on?(on.textContent||'').trim():'';
        if(name&&name!==lastTab){lastTab=name;/* le live region toast n'est pas nécessaire à chaque tab */}
      }catch(e){}
    }).observe(appEl,{childList:true,subtree:false});
  }
  const mb=$('#menuBtn'),md=$('#menuDrop');
  if(mb&&md){
    mb.setAttribute('aria-haspopup','true');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-controls','menuDrop');
    new MutationObserver(()=>mb.setAttribute('aria-expanded',md.classList.contains('show')?'true':'false')).observe(md,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('keydown',e=>{
    const m=$('#modal');if(!m||!m.classList.contains('show'))return;
    if(e.key==='Escape'){
      e.preventDefault();
      const c=m.querySelector('[data-act=modalcancel],[data-act=impCancel]');
      if(c)c.click();else{window._modalOk=null;hideModal()}
      return;
    }
    if(e.key!=='Tab')return;
    const f=[...m.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null);
    const body=$('#modalBody'),a=document.activeElement;
    if(!f.length){e.preventDefault();return}
    if(e.shiftKey&&(a===f[0]||a===body)){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}
  });
})();

