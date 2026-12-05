/* EDL 06 IMMO — état de l’EDL en cours + chargement initial */
function fresh(){return {v:{sgXn:'ARMANA Frédéric',sgXadr:'485, chemin Thomas Garbies 06610 La Gaude',sgXsiret:'518 242 540 000 46'},rooms:[{id:'r1',n:'Entrée',t:'entree'},{id:'r2',n:'Cuisine',t:'cuisine'},{id:'r3',n:'Séjour',t:'base'},{id:'r4',n:'Chambre 1',t:'base'},{id:'r5',n:'Chambre 2',t:'base'},{id:'r6',n:'Salle de bain',t:'sdb'},{id:'r7',n:'WC',t:'wc'}],
 ph:{},tab:'home',cp:[{id:'c1',t:'Eau',orig:1},{id:'c2',t:'Électricité',orig:1},{id:'c3',t:'Gaz',orig:1}],x:{},iv:[],san:{},locE:[],locS:[],
 an:ANN0.map((n,i)=>({id:'a'+i,n,orig:1})),kl:KEYS0.map((n,i)=>({id:'k'+i,n,orig:1})),baseline:null,chif:null}}
let S=fresh();
if(!S.phCap)S.phCap={};

/* ===== P0 — stockage photos robuste ===== */

/* Init persistance (définie dans js/storage.js) */
loadLS();
loadClients();

