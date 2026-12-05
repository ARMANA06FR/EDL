/* EDL 06 IMMO — démarrage (le code est découpé dans js/*.js, chargés avant ce fichier dans index.html) */
/* Dépend de : logo.js, js/config.js, js/chiffrage.js, js/storage.js, js/state.js … js/prefill.js */
/* a11y dans js/a11y.js */
window.addEventListener('load',()=>{if(S.tab==='lib')try{render()}catch(e){}});

render();
