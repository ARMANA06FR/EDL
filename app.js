/* EDL 06 IMMO — logique de l'appli (nécessite logo.js chargé avant) */
const $=s=>document.querySelector(s);
try{const hl=document.getElementById('hdrLogo');if(hl)hl.src=LOGO_SRC}catch(e){}
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const ST=[['NV','Non vérifié','--nv'],['NF','Neuf','--nf'],['BE','Bon état','--be'],['EU','État d’usage','--eu'],['ME','Mauvais état','--me'],['HS','Hors service','--hs']];
const SOL=['Carrelage','Marbre','Parquet','Parquet flottant','Pierre naturelle','Lino/PVC','Béton'],PLI=['Carrelage','Marbre','Bois peint','Bois verni','PVC','Goulottes'],MUR=['Crépi','Peint','Papier peint','Toile de verre','Parpaings'],PLAF=['Crépi','Peint','Papier peint','Toile de verre','Dalles polystyrène'],VMC=['VMC','Autogyre','VH','VB','VH + VB'];
const DMAT=['Bois peint','Bois verni','Verre','Alu','Alu + verre','Métal','Autre'],CRED=['Faïence','Stratifié','Verre','Inox','Autre'],REV=['Émail','Céramique','Pierre naturelle','Composite','Verre','Béton','Autre'];
const PRI=['Prises (NV)',null,['PC','Tel','TV','Fibre']],ECL=['Éclairage',null,['Plafonnier','Applique','Amp. EU','Amp. HS/abs','Néon','Néon HS/abs.','Fils nus']];
const NOTRCH=new Set(['Interphone / visiophone','Serrure','Judas','Chauffage','Sonnette','Prises','Prises (NV)','Éclairage','Ventilation','Robinets','Robinets (NV)','Siphon','Mélangeur','Joint silicone','Évier','Miroir','Pare-douche','Porte-douchette','Porte-serviette','Lave-main']);
const CHAUF=['Radiateur','Convecteur','Climatisation','Télécommande','Thermostat'];
const SERR=['Serrure / verrou',['Serrure','Verrou','Loquet'],null,null,null,{when:'Serrure',label:'Nombre de clés'}];
const VOLM=['Bois peint','Bois verni','Alu','PVC'];
const BASE=[['Porte d’accès',DMAT],SERR,['Sol',SOL],['Plinthes',PLI],['Murs',MUR],['Plafond',PLAF],
  ['Chauffage',CHAUF,['Nb'],null,1],['Ouvertures',['Simple vitrage','Double vitrage'],['Fen.','P.fen.','Baie coulissante'],null,1,null,VOLM],
  ['Volets',['Roulant','Roulant électrique','Battant','Pliant','Coulissant'],['Nb'],null,1,null,VOLM],['Placards',null,['Portes','Rayons','Tiroirs'],null,1],PRI,ECL];
const SDB_BASE=BASE.map(x=>x[0]==='Chauffage'?['Chauffage',[...CHAUF,'Sèche-serviette'],['Nb'],null,1]:x);
const WCF=['Réservoir','Cuvette','Abattant','Robinet de chasse'];
const TPL={
 base:{l:'Pièce (séjour, chambre…)',i:BASE},
 chambre:{l:'Chambre',i:BASE},
 entree:{l:'Entrée',i:[['Porte palière',DMAT],['Serrure'],['Verrou',['Verrou haut','Verrou bas'],null,null,1],['Sonnette'],['Judas'],['Interphone / visiophone',['Interphone','Visiophone']],...BASE.filter(x=>x[0]!=='Porte d’accès'&&x!==SERR)]},
 cuisine:{l:'Cuisine',i:[...BASE,['Meubles hauts',null,['Portes','Rayons'],null,1],['Évier',['Grès','Inox','Résine','Pierre naturelle','Verre']],['Joint silicone'],['Mélangeur'],['Siphon'],['Meuble sous évier',null,['Portes','Rayons','Tiroirs'],null,1],['Plan de travail',['Stratifié / mélaminé','Bois massif','Pierre naturelle']],['Robinets (NV)',null,null,['Gaz','MàL']],['Crédence',CRED],['Meubles bas',null,['Portes','Rayons','Tiroirs'],null,1],['Ventilation',VMC,null,null,1]]},
 sdb:{l:'Salle de bain',i:[...SDB_BASE,['Placard sous lavabo',null,['Portes','Rayons','Tiroirs'],null,1],['Miroir',null,['Nb'],null,1],['Pare-douche'],['Porte-douchette'],['Porte-serviette'],['Faïence'],['Ventilation',VMC,null,null,1]]},
 wc:{l:'WC',i:[['Porte d’accès',DMAT],SERR,['Sol',SOL],['Murs',MUR],['Plafond',PLAF],PRI,ECL,['Ventilation',VMC,null,null,1],['Faïence'],['Miroir',null,['Nb'],null,1],['Placard',null,['Portes','Rayons','Tiroirs'],null,1],['Placard sous lavabo',null,['Portes','Rayons','Tiroirs'],null,1],['Porte papier']]},
 balcon:{l:'Balcon',i:[['Sol',SOL],['Plinthe',PLI],['Façade',MUR],['Plafond',PLAF],['Placard',null,['Portes','Rayons','Tiroirs'],null,1],PRI,ECL,['Garde-corps'],['Prélat'],['Store banne']]},
 garage:{l:'Garage',i:[['Porte d’accès',DMAT],SERR,['Porte de garage'],['Sol',SOL],['Murs',MUR],['Plafond',PLAF],['Ouvertures',null,null,null,1],['Placards',null,['Portes','Rayons','Tiroirs'],null,1],PRI,ECL]},
 cave:{l:'Cave',i:[['Porte d’accès',DMAT],SERR,['Sol',SOL],['Murs',MUR],['Plafond',PLAF],['Ouvertures',null,null,null,1],PRI,ECL]},
 ext:{l:'Jardin / extérieur',i:[['Pelouse'],['Allées'],['Haies',['≤ 2 m','> 2 m']],['Terrasses'],['Arbres / plantes'],['Façade'],['Auvent'],['Pergolas'],PRI,ECL,['Grillage'],['Murs de clôture'],['Portail d’entrée'],['Autre portail'],['Divers']]}
};
const GEN=[
['Client',[['statut','Statut',['Professionnel de l’immobilier','Bailleur social','Propriétaire bailleur','Locataire']],['client','Client'],['cliente','E-mail client'],['clientte','Téléphone client'],['cadr','Adresse du client'],['ccp','Code postal'],['cville','Ville']]],
['Rendez-vous',[['rdv','N° RDV'],['date','Date','date'],['heure','Heure','time'],['adr','Adresse du logement'],['cp','Code postal'],['ville','Ville']]],
['Type de bien',[['meub','Type de bien',['Résidentiel','Professionnel','Annexe','Agricole','Terrain']],['sousType','Catégorie'],['prop','Nom du propriétaire'],['typ','Type (T2, T3…)'],['etage','Étage'],['digi','Digicode'],['hp','H/plafond'],['inv','Inventaire',['À établir','À contrôler','À ignorer','Vide']]]],
['Locataires',[['ent','Locataire entrant'],['entem','E-mail entrant'],['entte','Téléphone entrant'],['sor','Locataire sortant'],['sorem','E-mail sortant'],['sorte','Téléphone sortant'],['nadr','Nouvelle adresse du sortant'],['ncp','Code postal'],['nville','Ville']]]];
const SOUSTYPES={
  'Résidentiel':['Appartement','Maison','Villa','Chambre meublée','Logement étudiant'],
  'Professionnel':['Boutique','Local commercial','Bureaux','Local d\'activité','Entrepôt','Usine'],
  'Annexe':['Garage','Box de stationnement','Place de parking','Cave / Cellier','Box de stockage'],
  'Agricole':['Corps de ferme','Terres agricoles','Bâtiments agricoles','Domaines viticoles'],
  'Terrain':['Terrain à bâtir','Terrain de loisir']
};
const CPT=[
['Chauffage',[
  ['chfType','Type d’installation',['Individuel','Collectif','Aucun']],
  ['chfEnergie','Énergie',['Électrique','Gaz','Fioul','Bois/Granulés','Climatisation réversible','Autre']],
  ['chfMarque','Marque / modèle'],
  ['chfPuissance','Puissance (kW)'],
  ['chfNb','Nombre d’appareils principaux'],
  ['chfEntretien','Certificat d’entretien',['Oui','Non','Non présenté']],
  ['chfEntretienDate','Daté du','date'],
  ['chfRamonage','Certificat de ramonage',['Oui','Non','Non concerné','Non présenté']],
  ['chfRamonageDate','Daté du','date'],
  ['chfCuve','Niveau cuve fioul (litres)'],
  ['chfCuveEtat','État de la cuve',['Bon','Corrosion visible','Fuite / doute','Non vérifié']],
  ['chfObs','Observations chauffage']
]],
['Eau chaude sanitaire (ECS)',[
  ['ecsMode','Mode de production',['Chauffe-eau','Chaudière','Autre']],
  ['ecsMarque','Marque / modèle'],
  ['ecsCapacite','Capacité (litres)'],
  ['ecsAnnee','Année approx.'],
  ['ecsEntretien','Certificat d’entretien ECS',['Oui','Non','Non concerné','Non présenté']],
  ['ecsEntretienDate','Daté du','date'],
  ['ecsObs','Observations ECS']
]],
['Détecteurs de fumée (DAAF)',[
  ['daaf','Présence DAAF',['Oui','Non','Non vérifié']],
  ['daafNb','Nombre de détecteurs'],
  ['daafEmpl','Emplacements'],
  ['daafPile','État des piles / alimentation',['OK','À changer','Absent','Non vérifié']],
  ['daafDate','Date de mise en service / remplacement','date'],
  ['daafObs','Observations DAAF']
]],
['Sécurité',[
  ['secItems','Éléments',['Alarme','Centrale','Clavier','Sirène','Détecteur de mouvement','Coupure d’urgence électrique']],
  ['secDetNb','Nombre de détecteurs de mouvement'],
  ['secObs','Observations sécurité']
]],
['Incendie',[
  ['incItems','Éléments',['Extincteur','Plan d’évacuation','BAES','Boîtier d’urgence incendie','Registre de sécurité','Clé universelle d’intervention PK','RIA']],
  ['incExtNb','Nombre d’extincteurs'],
  ['incBaesNb','Nombre de BAES'],
  ['incRiaNb','Nombre de RIA'],
  ['incObs','Observations incendie']
]],
['Internet',[
  ['netItems','Éléments',['Box internet','Borne wifi','Baie de brassage']],
  ['netWifiNb','Nombre de bornes wifi'],
  ['netObs','Observations internet']
]]
];
const MT={'Eau':['Froide (m³)','Chaude (m³)'],'Électricité':['HP (kWh)','HC (kWh)'],'Gaz':['Index (m³)',''],'Compteur calorifique':['Index (kWh)',''],'Autre':['Index 1','Index 2']};
const SS=ST.map(x=>x[0]),SN=['Baignoire','Douche','Lavabo','Bidet'],SC=['Mél./Mitig.','Bonde','Siphon','Jt silicone','Flexible','Douchette','Inverseur'];
const ANN0=['Boîte à lettres','Cave','Garage','Grenier'];
const KEYS0=['Porte immeuble','Serrure principale','Verrou haut','Verrou bas','Boîte à lettres','Accès cave','Cave','Accès garage','Garage','Grenier','Porte SAS','Clé magnétique','Émetteur','Non identifiées'];
const SIG=[['sgS','Locataire sortant / représentant','sor'],['sgE','Locataire entrant / représentant','ent'],['sgP','Propriétaire','client'],['sgX','Expert EDL 06 IMMO','']];
const GENKEYS=GEN.flatMap(([,f])=>f.map(x=>x[0])),CPTKEYS=CPT.flatMap(([,f])=>f.map(x=>x[0]));
const QB=['TDH','Fiss.','Éclats','Rayures','DDE','Traces','Colmatages','Reprises peinture','Sale','Ancien','Usure normale','Mal fixé','Cassé','Impact','(BE)','(EU)','(ME)'];
const DD=['Table','Chaise','Table basse','Meuble TV','Télévision','Canapé','Canapé-lit','Fauteuil','Lit','Matelas','Sommier','Alèse','Armoire','Commode','Bureau','Miroir','Rideaux','Store vénitien','Tringle','Lampadaire','Suspension','Lustre','Frigo-congélateur','Four','Micro-ondes','Plaque vitro','Plaque induction','Hotte','Lave-linge','Bouilloire','Grille-pain','Machine à café','Aspirateur','Fer à repasser','Planche à repasser','Sèche-cheveux','Vaisselle','Poubelle','Étendoir','Table de jardin','Chaise de jardin'];
const uid=()=>'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const GRILLE_BASE = [{"cat":"Taux Horaire","lib":"Menues réparations (1 heure)","prix":43.56,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Taux Horaire","lib":"Moyennes réparations (2 heures)","prix":87.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Taux Horaire","lib":"Grosses réparations (4 heures)","prix":174.24,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Taux Horaire","lib":"Forfait horaire espaces verts (1 heure)","prix":34.09,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement porte intérieure complète","prix":357.72,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement paumelle porte intérieure","prix":24.42,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Mise en peinture porte","prix":136.4,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement ensemble coulissant Hauteur > 2 mètres et Largeur < 1,50 mètre","prix":350.02,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement ensemble coulissant Hauteur > 2 mètres et Largeur > 1,50 mètre","prix":414.92,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement ensemble coulissant Hauteur < 2 mètres et Largeur > 1,50 mètre","prix":323.4,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement ensemble coulissant Hauteur < 2 mètres et Largeur < 1,50 mètre","prix":262.9,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement portail ou portillon acier","prix":1197.9,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement joint","prix":69.74,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement joint porte fenêtre","prix":138.16,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement fenêtre aluminium prix 605 € par m²","prix":605.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement fenêtre bois prix 566,5 € par m²","prix":566.5,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement fenêtre PVC prix 453,2 € par m²","prix":453.2,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement porte fenêtre aluminium prix 630,3 € par m²","prix":630.3,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement porte fenêtre bois prix 591,8 € par m²","prix":591.8,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement porte fenêtre PVC prix","prix":472.63,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement fenêtre de toit et accessoires","prix":756.36,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement rideau occultant fenêtre de toit","prix":118.36,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement canne velux","prix":43.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement volet aluminium","prix":1120.21,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement volet bois","prix":1050.23,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement volet PVC","prix":840.18,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement manivelle","prix":53.57,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement enrouleur","prix":98.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement divers quincaillerie (arrêt de volet, bloc manivelle…)","prix":54.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement volet roulant complet électrique","prix":840.18,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement moteur volet roulant","prix":328.46,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement commande électrique (inter, bouton)","prix":54.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement treuil","prix":113.52,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Remplacement lame de volet (prix unitaire)","prix":95.92,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Menuiserie","lib":"Vitrerie (uniquement pour l'état des lieux de sortie) Remplacement simple vitrage (le m² de surface murale)","prix":114.62,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement verre cathédrale (le m² de surface murale)","prix":157.08,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement verre armé (le m² de surface murale)","prix":130.02,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement double vitrage m² y compris avec gaz (le m² de surface murale)","prix":158.62,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement plexiglass (le m² de surface murale)","prix":158.62,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Menuiserie","lib":"Remplacement pare-close (le mètre linéaire)","prix":89.17,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Serrurerie","lib":"Remplacement boîte à lettres pavillon","prix":69.04,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure boîte à lettres simple","prix":27.94,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure boîte à lettres PTT individuelle","prix":44.23,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement poignée de fenêtre","prix":25.65,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement ensemble de porte","prix":32.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement cylindre","prix":25.37,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement judas optique","prix":25.74,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement crémone complète","prix":81.84,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement crémone porte fenêtre","prix":120.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement quincaillerie porte fenêtre (poignée, entrée air, etc ...)","prix":31.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure simple (appartement)","prix":23.65,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure à condamnation (WC et salle de bain)","prix":23.87,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure à cylindre (porte d'entrée)","prix":33.0,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure 3 points en applique","prix":150.92,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement serrure 4 points en applique","prix":176.22,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement pieds de boîte à lettres","prix":91.74,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement poignée verrou garage","prix":34.43,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement quincaillerie porte garage (poignée+serrure)","prix":142.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement self-park (barrière de parking)","prix":234.08,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement porte de garage (fixations, silicone)","prix":788.48,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Serrurerie","lib":"Remplacement grillage souple <= 25 mètres linéaires","prix":347.16,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"ml"},{"cat":"Serrurerie","lib":"Remplacement grillage souple > 25 mètres linéaires","prix":694.32,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"ml"},{"cat":"Serrurerie","lib":"Remplacement grillage rigide par panneau","prix":163.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Forfait par remplacement appareillage applique supplémentaire","prix":20.2,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Forfait par remplacement appareillage encastré supplémentaire","prix":17.66,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Sonnerie/Sonnette (modulaire)","prix":46.2,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement carillon à piles","prix":65.3,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Douille E27","prix":24.3,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Forfait par remplacement de douille E27 supplémentaire","prix":6.15,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Douille DCL avec fiche 2p + terre (pour les nouvelles réhabilitations)","prix":24.48,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Forfait par remplacement de Douille DCL avec fiche 2p + terre supplémentaire","prix":6.33,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Réglette","prix":46.88,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement réglette avec transfo inter et prise classe E","prix":73.08,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Prise spéciale réseau câblé","prix":31.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Thermostat d'ambiance","prix":86.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Convecteurs de 0 à 2000 Watts","prix":95.26,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Panneau rayonnant radiant de 0 à 2000 Watts","prix":179.08,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Ampoule led basse consommation","prix":24.3,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Ampoule led basse consommation supplémentaire","prix":3.39,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Tube linolite","prix":30.73,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Poste intérieur interphone simple","prix":47.41,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Poste intérieur visiophone","prix":162.58,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Badge","prix":38.23,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Badge portail","prix":38.23,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Télécommande","prix":76.48,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Détecteur de fumée","prix":44.41,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Détecteur de fumée pour personne malentendante","prix":240.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement Pile 9V 6LR61","prix":23.32,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Electricité","lib":"Remplacement d'un boitier Elax","prix":517.0,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet évier inox 1 bac/2bacs (robinetterie+vidage+raccords PVC)","prix":202.83,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement évier inox 1 bac","prix":147.7,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement évier inox 2 bacs","prix":115.47,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement évier en résine 1 bac","prix":177.96,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement évier en résine 2 bacs","prix":167.4,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Mitigeur évier","prix":48.04,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Vidange évier (siphon+raccords PVC)","prix":38.17,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Meuble évier petit modèle (80, 90, 100)","prix":180.62,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Meuble évier grand modèle (120)","prix":189.81,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet Lavabo (colonne+mitigeur +siphon+raccords pvc)","prix":196.68,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Lavabo","prix":89.65,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Mitigeur lavabo","prix":61.44,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Vidange lavabo (siphon + raccords PVC)","prix":37.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Colonne lavabo","prix":38.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet Lave main (robinetterie,siphon+fixations, raccords Pvc)","prix":202.51,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Lave mains","prix":97.46,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet Baignoire (robinetterie+vidage+raccords PVC)","prix":384.74,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Baignoire (hors matériaux de synthèse)","prix":250.36,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement baignoire en matériau de synthèse petit modèle","prix":317.46,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement baignoire en matériau de synthèse grand modèle","prix":317.46,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Mitigeur/bain douche","prix":81.94,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Vidange baignoire","prix":58.19,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Panneau d'habillage baignoire mélaminés","prix":135.65,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet bac à douche","prix":408.58,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Mitigeur douche","prix":48.88,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Mitigeur douche thermostatique","prix":120.1,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Vidange (bonde)","prix":70.43,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Parois de douche dimension 70","prix":409.05,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Parois de douche dimension 80","prix":432.72,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement cabine de douche (80 / 80 centimètres)","prix":941.49,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement siège de douche relevable","prix":149.91,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement kit Barre de maintien douche (mur plein & placoplâtre)","prix":58.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement évacuation machine à laver + alimentation","prix":89.79,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement ballon d'eau chaude mural","prix":444.03,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement ballon d'eau chaude sol","prix":610.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement ballon d'eau chaude sur trépied","prix":492.6,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement complet WC (Cuvette+réservoir et fixations et accessoires)","prix":261.43,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Cuvette","prix":121.11,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Réservoir","prix":139.1,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Robinet d'arrêt WC","prix":23.31,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement mécanisme WC + robinet flotteur","prix":60.62,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Abattant WC","prix":28.19,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Economiseur d'eau aérateur mâle ou femelle","prix":23.09,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Forfait remplacement économiseur d'eau aérateur mâle ou femelle supplémentaire","prix":4.94,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Forfait remplacement bouchon à chainette","prix":13.64,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Robinet machine à laver","prix":23.29,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Robinet de puisage","prix":29.47,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Robinet de gaz","prix":36.83,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Bouchon gaz","prix":23.29,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Flexible inox gaz + robinet ROAI","prix":77.08,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement Flexible 15/21 pour douche 1,50 mètre linéaire + pomme de douche","prix":31.79,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Plomberie","lib":"Remplacement Ensemble douche chromé barre + flexible + douchette","prix":47.06,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement bouche de VMC (bouche + platine)","prix":43.92,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement d'un compteur d'eau froide","prix":151.09,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement d'un compteur d'eau chaude","prix":151.09,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement d'un compteur de calories","prix":176.92,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement d'un répartiteur de frais de chauffage (1 radiateur)","prix":65.22,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement de 2 répartiteurs de frais de chauffage (2 radiateurs)","prix":130.43,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement de 3 répartiteurs de frais de chauffage (3 radiateurs)","prix":195.65,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement de 4 répartiteurs de frais de chauffage (4 radiateurs)","prix":260.86,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Plomberie","lib":"Remplacement de 5 répartiteurs de frais de chauffage (5 radiateurs)","prix":326.08,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Pièce complète - Travaux peinture","prix":329.05,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Pièce complète - Travaux peinture et tapisserie","prix":364.65,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Pièce complète - Travaux toile de verre et peinture","prix":473.96,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Pièce complète - Travaux de peinture satinée sur toile de verre existante","prix":283.87,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Plafond - Travaux peinture","prix":43.65,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Plafond - Travaux toile de verre et peinture","prix":70.53,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cellier - Plinthes - Travaux peinture","prix":27.94,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Pièce complète - Travaux peinture","prix":566.39,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Pièce complète - Travaux peinture et tapisserie","prix":643.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Pièce complète - Travaux toile de verre et peinture","prix":873.62,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Pièce complète - Travaux de peinture satinée sur toile de verre existante","prix":500.94,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Plafond - Travaux peinture","prix":139.3,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Plafond - Travaux toile de verre et peinture","prix":235.11,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Chambre - Plinthes - Travaux peinture","prix":55.88,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Pièce complète - Travaux peinture","prix":575.1,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Pièce complète - Travaux toile de verre et peinture","prix":772.51,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Pièce complète - Travaux de peinture satinée sur toile de verre existante","prix":484.22,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Plafond - Travaux peinture","prix":119.89,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Plafond - Travaux toile de verre et peinture","prix":188.09,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Cuisine - Plinthes - Travaux peinture","prix":46.57,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement / Escalier - Pièce complète - Travaux peinture","prix":471.99,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement / Escalier - Pièce complète - Travaux peinture et tapisserie","prix":536.25,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement / Escalier - Pièce complète - Travaux toile de verre et peinture","prix":728.01,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement - Plafond - Travaux peinture","prix":55.72,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement - Plafond - Travaux toile de verre et peinture","prix":94.04,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Entrée / dégagement - Plinthes - Travaux peinture","prix":27.94,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Placard / rangement - Pièce complète - Travaux peinture","prix":283.2,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Placard / rangement - Pièce complète - Travaux peinture et tapisserie","prix":321.75,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Placard / rangement - Pièce complète - Travaux toile de verre et peinture","prix":436.81,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salle de bain - Pièce complète - Travaux peinture","prix":376.79,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salle de bain- Pièce complète - Travaux toile de verre et peinture pièce sèche","prix":506.13,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salle de bain - Plafond - Travaux peinture","prix":59.94,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salle de bain - Plafond - Travaux toile de verre et peinture","prix":94.04,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salle de bain - Plinthes - Travaux peinture","prix":32.6,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Pièce complète - Travaux peinture","prix":755.18,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Pièce complète - Travaux peinture et tapisserie","prix":858.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Pièce complète - Travaux toile de verre et peinture","prix":1164.82,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Plafond - Travaux peinture","prix":264.66,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Plafond - Travaux toile de verre et peinture","prix":446.7,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Salon / Séjour - Plinthes - Travaux peinture","prix":74.51,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Pièce complète - Travaux peinture","prix":237.97,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Pièce complète - Travaux toile de verre et peinture pièce sèche","prix":319.66,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Pièce complète - Travaux de peinture satinée sur toile de verre existante","prix":200.38,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Plafond - Travaux peinture","prix":14.99,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Plafond - Travaux toile de verre et peinture","prix":23.51,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"WC - Plinthes - Travaux peinture","prix":13.97,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Rebouchage murs (trous, chevilles,…) - Forfait à l'unité","prix":15.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Enlèvement de stickers - Forfait à l'unité","prix":20.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection faïences dosseret lavabo salle de bain (dépose et pose)","prix":245.63,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection faïences baignoire (dépose et pose)","prix":1522.41,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection faïences évier cuisine (dépose et pose)","prix":637.11,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection peinture boiserie / ferronnerie <= 10 m² (surface murale)","prix":230.27,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection peinture boiserie / ferronnerie > 10 m² (surface murale)","prix":460.56,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Butée de porte","prix":11.99,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection dalles (sol) <= 5 m² - Pièce sèche","prix":239.25,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection dalles (sol) : prix 93,4 € par m² - Pièce sèche","prix":93.4,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection lés (sol) <= 5 m² - Pièce sèche","prix":254.6,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection lés (sol) : prix","prix":103.63,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection dalles (sol) <= 5 m² - Pièce humide","prix":239.25,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection dalles (sol) : prix 93,4 € par m- Pièce humide²","prix":93.4,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection lés (sol) <= 5 m² - Pièce humide","prix":254.6,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection lés (sol) : prix","prix":103.63,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection carrelage <= 5m²","prix":281.69,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection carrelage : prix","prix":116.95,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection parquet <= 5m²","prix":491.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection parquet : prix 163,7 € par m²","prix":163.7,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Réfection joints (carrelage / parquet / faïence) <= 5 m²","prix":109.41,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Au-delà de 5 m² réfection joint (carrelage...) : prix","prix":22.01,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement plinthe bois <= 5 mètres linéaires","prix":94.44,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement plinthe bois > 5 mètres linéaires","prix":188.87,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement plinthe carrelage <= 5 mètres linéaires (prix pièce à l'unité)","prix":180.95,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement plinthe carrelage > 5 mètres linéaires (prix pièce à l'unité)","prix":355.19,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml"},{"cat":"Peinture - Tapisserie - Sols","lib":"Dépose revêtement sol <= 5 m²","prix":87.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Dépose revêtement sol pièce complète <= 20 m²","prix":217.8,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Peinture - Tapisserie - Sols","lib":"Dépose revêtement sol pièce complète > 20 m²","prix":435.6,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²"},{"cat":"Nettoyage","lib":"Forfait nettoyage T1","prix":132.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage T2","prix":165.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage T3","prix":198.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage T4","prix":231.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage T5","prix":264.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage T6 et plus","prix":297.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage vitres de fenêtres 2 faces","prix":3.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage Cuisine","prix":67.3,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage SDB / Salle d'eau","prix":56.16,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait nettoyage WC","prix":28.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Lessivage des murs <= 20 m² par pièce","prix":83.78,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Nettoyage","lib":"Lessivage des murs > 20 m² par pièce","prix":111.7,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Nettoyage","lib":"Forfait désinfection T1","prix":67.87,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait désinfection T2","prix":74.58,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait désinfection T3","prix":81.4,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait désinfection T4","prix":88.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait désinfection T5","prix":94.88,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Nettoyage","lib":"Forfait désinfection T6","prix":101.64,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Taille petit jardin (jusqu'à 12 arbustes)","prix":68.18,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Taille grand jardin (plus de 24 arbustes)","prix":136.37,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Taille grand jardin (plus de 36 arbustes)","prix":204.55,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Taille de haies 3 faces jusqu’à 20 ml, jusqu'à 2 m de haut","prix":170.46,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Taille de haies 3 faces jusqu’à 40 ml, jusqu'à 2 m de haut","prix":306.83,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Taille de reprise de haies grande hauteur (sup 2 m) jusqu’à 20 ml","prix":238.64,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Taille de reprise de haies grande hauteur (sup 2 m) jusqu’à 40 ml","prix":409.1,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Tonte petit jardin <= 125 m²","prix":34.09,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Tonte grand jardin <= 250 m²","prix":68.18,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Tonte grand jardin <= 500 m²","prix":102.28,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Majoration pour taille de haie en pente > 20 % ou encombré","prix":79.9,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage accessible Ø 20cm","prix":156.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage accessible Ø 21 à 40 cm","prix":276.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage accessible Ø 41 à 60 cm","prix":416.4,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage encombré Ø 20cm","prix":186.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage encombré Ø 21 à 40 cm","prix":312.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Abattage encombré Ø 41 à 60 cm","prix":483.6,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Evacuation des résidus de taille et d'élagage M3","prix":60.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Elagage forfait par arbre (hauteur jusqu'à 5 m)","prix":192.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Elagage forfait par arbre (hauteur jusqu’à 10 m)","prix":252.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Ré engazonnement petit jardin 50 m²","prix":150.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Ré engazonnement petit jardin 100 m²","prix":300.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Ré engazonnement jardin 250 m²","prix":720.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Apport de terre végétale : prix à la tonne","prix":60.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Gravillon pour cour : prix à la tonne","prix":60.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u"},{"cat":"Espaces verts","lib":"Désherbage binage, manuel, propreté 25 m²","prix":39.95,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Désherbage binage, manuel, propreté 50 m²","prix":79.9,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Désherbage binage, manuel, propreté 75 m²","prix":119.84,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Désherbage binage, manuel, propreté 100m²","prix":159.79,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Arrachage haie + 2 m de haut / 20ML","prix":480.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Arrachage haie - 2 m de haut /20 ML","prix":432.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"ml"},{"cat":"Espaces verts","lib":"Débroussaillage, propreté jardin 50 m²","prix":18.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Débroussaillage, propreté jardin 100 m²","prix":36.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"},{"cat":"Espaces verts","lib":"Débroussaillage, propreté jardin 150m²","prix":54.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²"}];
let GRILLE = GRILLE_BASE.map(function(x){return Object.assign({},x)});
function loadGrille(){
  try{
    const raw=localStorage.getItem('edl1grille');
    if(raw){const j=JSON.parse(raw);if(Array.isArray(j)&&j.length){GRILLE=j.map(function(x){return Object.assign({},x)});return}}
  }catch(e){}
  GRILLE=GRILLE_BASE.map(function(x){return Object.assign({},x)});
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
  const rn=(roomLabel||'').toLowerCase();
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
    // Nettoyage preference
    if(flag2&&!flag1&&cat.includes('nettoyage'))sc+=6;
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
  if(!list.length){msg('Aucun poste imputable coché dans le comparatif');return}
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
  msg('Chiffrage prérempli — vérifie chaque ligne (TrCh → rebouchage auto)');
  render();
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
function renderChif(){
  ensureChif();
  const parts=occPartsFromS();
  const occLabel=(S.v.dent||S.v.date)?(parts.years+' an(s) '+parts.months+' mois'):'— (renseigne date d’entrée + date de sortie)';
  let h='<h2>Chiffrage – sortie</h2>';
  h+='<p class="lg">Prérempli depuis le comparatif entrée/sortie. Grille forfaitaire 2026 · T=1 dégradation (100 %) · T=2 vétusté (coef. auto).</p>';
  h+='<div class="it"><div class="g">';
  h+='<div class="f"><span>Client</span><div style="color:var(--ink)">'+esc(S.v.client||'—')+'</div></div>';
  h+='<div class="f"><span>Locataire sortant</span><div style="color:var(--ink)">'+esc(S.v.sor||'—')+'</div></div>';
  h+='<div class="f"><span>N° RDV</span><div style="color:var(--ink)">'+esc(S.v.rdv||'—')+'</div></div>';
  h+='<div class="f"><span>Adresse</span><div style="color:var(--ink)">'+esc(S.v.adr||'—')+'</div></div>';
  h+='<div class="f"><span>Durée d’occupation</span><div style="color:var(--ink);font-weight:600">'+esc(occLabel)+'</div></div>';
  h+='</div></div>';
  h+='<div class="act">';
  h+='<button class="btn p sm" data-act="chifAuto">Préremplir depuis le comparatif</button>';
  h+='<button class="btn sm" data-act="chifRecalc">Recalculer les coef.</button>';
  h+='<button class="btn sm" data-act="chifAddRoom">+ Pièce</button>';
  h+='<button class="btn sm" data-act="chifAddLine">+ Ligne libre</button>';
  h+='<button class="btn d sm" data-act="chifClear">Tout effacer</button>';
  h+='</div>';
  h+='<div class="it" style="margin-bottom:10px">';
  h+='<label class="f">Recherche catalogue<input id="chifSearch" placeholder="ex. mitigeur, peinture, nettoyage…" data-chifsearch="1"></label>';
  h+='<div id="chifCatResults" class="lg" style="max-height:160px;overflow:auto;margin-top:6px"></div>';
  h+='</div>';
  if(!S.chif.rooms.length){
    h+='<p class="lg">Aucune ligne. Clique « Préremplir depuis le comparatif » ou ajoute une pièce.</p>';
  }
  S.chif.rooms.forEach(room=>{
    h+='<div class="it"><div class="hd"><b><input style="font-weight:600;border:0;background:none;padding:2px;width:70%" data-chifroom="'+room.id+'" value="'+esc(room.name)+'"></b>';
    h+='<button class="mini d" data-act="chifDelRoom" data-r="'+room.id+'" title="Supprimer pièce">×</button></div>';
    if(!room.lines.length)h+='<p class="lg">Aucune ligne dans cette pièce.</p>';
    room.lines.forEach(line=>{
      const montant=line.qty*line.prix*line.coef;
      const hasV=line.grille&&line.grille.V!=null&&line.typeT===2;
      h+='<div class="it" style="margin:6px 0;padding:8px;border-left:3px solid var(--acc)">';
      h+='<div class="hd"><b style="font-size:13px">'+esc(line.srcName||'')+'</b>';
      h+='<button class="mini d" data-act="chifDelLine" data-r="'+room.id+'" data-id="'+line.id+'">×</button></div>';
      if(line.srcObs)h+='<p class="lg">Obs. : '+esc(line.srcObs)+'</p>';
      h+='<label class="f">Désignation catalogue<input data-chifline="'+room.id+'.'+line.id+'.lib" value="'+esc(line.lib)+'" placeholder="Taper pour chercher dans le catalogue…" autocomplete="off"></label>';
      h+='<div class="row" style="margin:4px 0;flex-wrap:wrap" id="chif-sug-'+room.id+'-'+line.id+'">';
      if(line.suggestions&&line.suggestions.length){
        line.suggestions.forEach((s,i)=>{
          const lab=s.lib.length>48?s.lib.slice(0,48)+'…':s.lib;
          h+='<button class="btn sm" data-act="chifPick" data-r="'+room.id+'" data-id="'+line.id+'" data-si="'+i+'" style="font-size:11px;padding:4px 8px;margin:2px">'+esc(lab)+' · '+s.prix+'€</button>';
        });
      } else {
        h+='<span class="lg">Tape dans la désignation pour afficher des suggestions catalogue</span>';
      }
      h+='</div>';
      h+='<div class="g">';
      h+='<label class="f">Qté<input type="number" min="0" step="1" inputmode="numeric" data-chifline="'+room.id+'.'+line.id+'.qty" value="'+esc(line.qty)+'"></label>';
      h+='<label class="f">Unité<input data-chifline="'+room.id+'.'+line.id+'.unit" value="'+esc(line.unit)+'"></label>';
      h+='<label class="f">Prix TTC<input type="number" min="0" step="0.01" inputmode="decimal" data-chifline="'+room.id+'.'+line.id+'.prix" value="'+esc(line.prix)+'"></label>';
      if(hasV||line.typeT===2){
        h+='<label class="f">État entrée<select data-chifline="'+room.id+'.'+line.id+'.etat">';
        h+='<option value="NF"'+(line.etat==='NF'?' selected':'')+'>NF</option>';
        h+='<option value="BE"'+(line.etat==='BE'?' selected':'')+'>BE</option>';
        h+='<option value="EU"'+(line.etat==='EU'?' selected':'')+'>EU</option>';
        h+='</select></label>';
      } else {
        h+='<label class="f">État entrée<input disabled value="—"></label>';
      }
      h+='<label class="f">Coef.<input type="number" min="0" max="1" step="0.001" data-chifline="'+room.id+'.'+line.id+'.coef" value="'+esc(line.coef)+'"></label>';
      h+='<label class="f">T (1=dég. 2=vétusté)<select data-chifline="'+room.id+'.'+line.id+'.typeT">';
      h+='<option value="1"'+(line.typeT===1?' selected':'')+'>1</option>';
      h+='<option value="2"'+(line.typeT===2?' selected':'')+'>2</option>';
      h+='</select></label>';
      h+='</div>';
      h+='<div style="text-align:right;font-weight:700;margin-top:4px">'+fmtEuro(montant)+'</div>';
      h+='</div>';
    });
    h+='<div class="act"><button class="btn sm" data-act="chifAddLineIn" data-r="'+room.id+'">+ Ligne</button></div></div>';
  });
  const ttc=chifTotal(),ht=ttc/1.2,tva=ttc-ht;
  h+='<div class="it filled"><div class="g">';
  h+='<div class="f"><span>Total H.T.</span><div style="font-weight:600">'+fmtEuro(ht)+'</div></div>';
  h+='<div class="f"><span>TVA 20 %</span><div>'+fmtEuro(tva)+'</div></div>';
  h+='<div class="f"><span>Montant TTC</span><div style="font-weight:800;font-size:18px;color:var(--acc)">'+fmtEuro(ttc)+'</div></div>';
  h+='</div></div>';
  h+='<div class="act">';
  h+='<button class="btn p" data-act="chifExport">Exporter le chiffrage (HTML)</button>';
  h+='<button class="btn sm" data-act="chifPrint">Aperçu / Imprimer</button>';
  h+='</div>';
  h+='<p class="lg"><strong>T = 1</strong> : dégradation (coef. forcé à 1) · <strong>T = 2</strong> : usure/vétusté (coef. selon état entrée + durée d’occupation)<br>Les prix catalogue sont TTC. HT = TTC ÷ 1,20.</p>';
  return h;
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
  const body='<div class="hdband" style="display:flex;align-items:center;gap:16px"><img src="'+LOGO_SRC+'" alt="EDL 06 IMMO" style="width:72px;height:72px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;flex:none"><div><span class="brand">EDL 06 IMMO</span><span class="sub">Chiffrage – État des lieux de sortie</span></div></div>'+
  '<table><tr><td>Client</td><td>'+esc(S.v.client||'')+'</td><td>Temps d’occupation</td><td>'+esc(temps)+'</td></tr>'+
  '<tr><td>Sortant</td><td>'+esc(S.v.sor||'')+'</td><td>N° RDV</td><td>'+esc(S.v.rdv||'')+'</td></tr>'+
  '<tr><td>Adresse</td><td colspan="3">'+esc(S.v.adr||'')+'</td></tr>'+
  '<tr><td>Date entrée</td><td>'+esc(S.v.dent||'')+'</td><td>Date sortie</td><td>'+esc(S.v.date||'')+'</td></tr></table>'+
  tables+
  '<table><tr><td><b>Total H.T.</b></td><td style="text-align:right">'+ht.toFixed(2)+' €</td></tr>'+
  '<tr><td>TVA 20 %</td><td style="text-align:right">'+tva.toFixed(2)+' €</td></tr>'+
  '<tr><td><b>Montant TTC</b></td><td style="text-align:right"><b>'+totalTTC.toFixed(2)+' €</b></td></tr></table>'+
  '<p style="font-size:12px;color:#5d6d76;margin-top:16px">Après comparaison entre état des lieux d’entrée et de sortie. Dégradations imputables au locataire sortant, après abattement de la vétusté. Imputation selon la grille forfaitaire de référence 2026.</p>';
  return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chiffrage — EDL 06 IMMO</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{font:14px/1.4 system-ui,sans-serif;margin:20px;color:#17252d;max-width:900px}table{border-collapse:separate;border-spacing:0 6px;width:100%;margin:6px 0 16px;font-size:13px}td,th{border:1px solid #e2e6e8;padding:7px 9px;text-align:left;vertical-align:top}th{background:#eef3f5;font-weight:600}h2{margin:20px 0 4px;font-size:17px}.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:18px 22px;margin-bottom:14px}.hdband .brand{font-weight:800;font-size:22px;letter-spacing:.06em;display:block}.hdband .sub{font-size:13px;opacity:.9}@media print{body{margin:8mm}}</style><body>'+body;
}
function chifExportDoc(){
  const doc=chifBuildDoc();
  const name=(S.v.rdv?safeFilePart(S.v.rdv)+'-EDL-':'')+'Chiffrage.html';
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
function searchCatalogByQuery(q,limit){
  q=(q||'').toLowerCase().trim();
  if(!q||q.length<2)return [];
  const tokens=q.split(/\s+/).filter(Boolean);
  const scored=GRILLE.map(g=>{
    const hay=(g.lib+' '+g.cat).toLowerCase();
    let sc=0;
    if(hay.includes(q))sc+=10;
    tokens.forEach(t=>{if(hay.includes(t))sc+=3});
    // boost if all tokens present
    if(tokens.length&&tokens.every(t=>hay.includes(t)))sc+=5;
    return {g,sc};
  }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc||a.g.prix-b.g.prix);
  return scored.slice(0,limit||12).map(x=>x.g);
}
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
  const q=(catQ||'').toLowerCase().trim();
  const filtered=GRILLE.map((g,i)=>({g,i})).filter(({g})=>{
    if(catCat&&g.cat!==catCat)return false;
    if(!q)return true;
    return (g.lib+' '+g.cat).toLowerCase().includes(q);
  });
  let h='<h2>Catalogue des interventions</h2>';
  h+='<p class="lg">Grille forfaitaire 2026 — modifie les prix, ajoute des postes, exporte / importe un JSON. Enregistré sur cet appareil.</p>';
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

function fresh(){return {v:{sgXn:'ARMANA Frédéric',sgXadr:'485, chemin Thomas Garbies 06610 La Gaude',sgXsiret:'518 242 540 000 46'},rooms:[{id:'r1',n:'Entrée',t:'entree'},{id:'r2',n:'Cuisine',t:'cuisine'},{id:'r3',n:'Séjour',t:'base'},{id:'r4',n:'Chambre 1',t:'base'},{id:'r5',n:'Chambre 2',t:'base'},{id:'r6',n:'Salle de bain',t:'sdb'},{id:'r7',n:'WC',t:'wc'}],
 ph:{},tab:'gen',cp:[{id:'c1',t:'Eau',orig:1},{id:'c2',t:'Électricité',orig:1},{id:'c3',t:'Gaz',orig:1}],x:{},iv:[],san:{},locE:[],locS:[],
 an:ANN0.map((n,i)=>({id:'a'+i,n,orig:1})),kl:KEYS0.map((n,i)=>({id:'k'+i,n,orig:1})),baseline:null,chif:null}}
let S=fresh();
/* ===== P0 — stockage photos robuste ===== */
const PH_MAX_EDGE=1600;
const PH_JPEG_Q=0.72;
const PH_LS_SOFT_LIMIT=3.5e6;
const PH_WARN_BYTES=12e6;
const PH_HARD_BYTES=22e6;

function phCount(ph){return Object.values(ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0)}
function phBytes(ph){
  let n=0;
  Object.values(ph||{}).forEach(arr=>{
    if(!Array.isArray(arr))return;
    arr.forEach(d=>{if(typeof d==='string')n+=d.length*0.75});
  });
  return n;
}
function fmtBytes(n){
  if(n<1024)return Math.round(n)+' o';
  if(n<1048576)return (n/1024).toFixed(n<10240?1:0)+' Ko';
  return (n/1048576).toFixed(n<10485760?1:0)+' Mo';
}
function phStats(){
  const n=phCount(S.ph),b=phBytes(S.ph);
  return {n,b,label:n?(n+' photo'+(n>1?'s':'')+' · ~'+fmtBytes(b)):'Aucune photo'};
}
function storageHealth(){
  const b=phBytes(S.ph);
  if(b>=PH_HARD_BYTES)return {level:'hard',msg:'Stockage photos très chargé (~'+fmtBytes(b)+'). Exportez le JSON maintenant pour ne rien perdre.'};
  if(b>=PH_WARN_BYTES)return {level:'warn',msg:'Photos : ~'+fmtBytes(b)+'. Pensez à exporter le JSON régulièrement.'};
  return {level:'ok',msg:''};
}
function openIdb(){
  return new Promise((resolve,reject)=>{
    try{
      const req=indexedDB.open('edl06',1);
      req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('ph'))db.createObjectStore('ph')};
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||new Error('IDB open'));
    }catch(e){reject(e)}
  });
}
async function idbGetPh(){
  try{
    const db=await openIdb();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('ph','readonly');
      const g=tx.objectStore('ph').get('current');
      g.onsuccess=()=>resolve(g.result);
      g.onerror=()=>reject(g.error);
    });
  }catch(e){console.warn('IDB get',e);return null}
}
async function idbPutPh(ph){
  try{
    const db=await openIdb();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('ph','readwrite');
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
      tx.objectStore('ph').put(ph||{},'current');
    });
    return true;
  }catch(e){console.warn('IDB put',e);return false}
}

function loadLS(){
  try{
    const a=localStorage.getItem('edl1');
    if(a){const j=JSON.parse(a);if(isObj(j))Object.assign(S,j);}
    const p=localStorage.getItem('edl1p');
    if(p){
      try{
        const ph=JSON.parse(p);
        if(isObj(ph))S.ph=ph;
      }catch(e){console.warn('edl1p illisible',e)}
    }
  }catch(e){}
  if(!Array.isArray(S.rooms)||!S.rooms.length)S.rooms=fresh().rooms;
  if(!Array.isArray(S.cp)||!S.cp.length)S.cp=fresh().cp;
  if(!Array.isArray(S.an)||!S.an.length)S.an=fresh().an;
  if(!Array.isArray(S.kl)||!S.kl.length)S.kl=fresh().kl;
  if(!Array.isArray(S.iv))S.iv=[];
  if(!Array.isArray(S.locE))S.locE=[];
  if(!Array.isArray(S.locS))S.locS=[];
  if(!isObj(S.v))S.v={};
  if(!isObj(S.x))S.x={};
  if(!isObj(S.san))S.san={};
  if(!isObj(S.ph))S.ph={};
  // Photos depuis IndexedDB (prioritaire si plus complètes)
  idbGetPh().then(val=>{
    if(!isObj(val)||!Object.keys(val).length)return;
    const nNew=phCount(val),nOld=phCount(S.ph);
    if(nNew>=nOld){
      S.ph=val;
      try{render()}catch(e){}
      const h=storageHealth();
      if(h.level!=='ok')setTimeout(()=>msg(h.msg),800);
    }
  });
}
loadLS();
let tm;
function msg(t){$('#st').textContent=t;clearTimeout(tm);tm=setTimeout(()=>$('#st').textContent='',3200)}
function save(){try{localStorage.setItem('edl1',JSON.stringify({v:S.v,rooms:S.rooms,tab:S.tab,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif}))}catch(e){msg('Sauvegarde impossible — exportez le JSON tout de suite')}}
function savePh(){
  // 1) IndexedDB (prioritaire, grande capacité)
  idbPutPh(S.ph||{}).then(ok=>{
    if(!ok)msg('Attention : enregistrement photos fragile — exportez le JSON');
  });
  // 2) localStorage uniquement si volume raisonnable
  const bytes=phBytes(S.ph);
  if(bytes<=PH_LS_SOFT_LIMIT){
    try{localStorage.setItem('edl1p',JSON.stringify(S.ph))}
    catch(e){
      try{localStorage.removeItem('edl1p')}catch(e2){}
      console.warn('localStorage photos plein',e);
    }
  }else{
    try{localStorage.removeItem('edl1p')}catch(e){}
  }
  // 3) Méta légère toujours en LS
  try{
    localStorage.setItem('edl1pmeta',JSON.stringify({n:phCount(S.ph),b:Math.round(bytes),t:Date.now()}));
  }catch(e){}
}
/* ===== Répertoire clients (persistant) ===== */
let CLIENTS=[];
function loadClients(){
  try{const raw=localStorage.getItem('edl1clients');if(raw){const j=JSON.parse(raw);if(Array.isArray(j))CLIENTS=j;}}catch(e){}
  if(!Array.isArray(CLIENTS))CLIENTS=[];
}
function saveClients(){try{localStorage.setItem('edl1clients',JSON.stringify(CLIENTS));}catch(e){msg('Répertoire clients : sauvegarde impossible')}}
loadClients();

/* ===== Bibliothèque EDL + dossier cloud ===== */
let EDL_LIB=[];
function loadLib(){
  try{const raw=localStorage.getItem('edl1lib');if(raw){const j=JSON.parse(raw);if(Array.isArray(j))EDL_LIB=j;}}catch(e){}
  if(!Array.isArray(EDL_LIB))EDL_LIB=[];
}
function saveLib(){
  try{localStorage.setItem('edl1lib',JSON.stringify(EDL_LIB))}
  catch(e){msg('Bibliothèque pleine — supprime d’anciens EDL ou exporte-les');throw e}
}
loadLib();
function snapshotEDL(){
  return {v:S.v,rooms:S.rooms,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,ph:S.ph,san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif};
}
function applySnapshot(j){
  if(!j||typeof j!=='object')return false;
  S.v=isObj(j.v)?j.v:{};
  S.rooms=Array.isArray(j.rooms)&&j.rooms.length?j.rooms:fresh().rooms;
  S.cp=Array.isArray(j.cp)&&j.cp.length?j.cp:fresh().cp;
  S.x=isObj(j.x)?j.x:{};
  S.iv=Array.isArray(j.iv)?j.iv:[];
  S.an=Array.isArray(j.an)&&j.an.length?j.an:fresh().an;
  S.kl=Array.isArray(j.kl)&&j.kl.length?j.kl:fresh().kl;
  try{
    if(isObj(j.ph))S.ph=(typeof structuredClone==='function')?structuredClone(j.ph):JSON.parse(JSON.stringify(j.ph));
    else S.ph={};
  }catch(e){S.ph=isObj(j.ph)?j.ph:{}}
  S.san=isObj(j.san)?j.san:{};
  S.locE=Array.isArray(j.locE)?j.locE:[];
  S.locS=Array.isArray(j.locS)?j.locS:[];
  S.baseline=j.baseline||null;
  S.chif=j.chif||null;
  S.tab='gen';
  save();savePh();
  return true;
}
function edlLibLabel(entry){
  const v=entry.data&&entry.data.v||{};
  const bits=[entry.name,v.adr,v.client,v.date].filter(Boolean);
  return bits[0]||'EDL sans nom';
}
function saveToLib(name){
  name=(name||'').trim()||('EDL '+(S.v.date||new Date().toLocaleDateString('fr-FR')));
  const id=uid();
  const entry={id,name,savedAt:new Date().toISOString(),data:snapshotEDL()};
  EDL_LIB.unshift(entry);
  try{saveLib();msg('EDL enregistré dans Mes EDL');return entry}
  catch(e){EDL_LIB.shift();return null}
}
function updateLibEntry(id){
  const i=EDL_LIB.findIndex(x=>x.id===id);
  if(i<0)return false;
  EDL_LIB[i].data=snapshotEDL();
  EDL_LIB[i].savedAt=new Date().toISOString();
  if(S.v._libName)EDL_LIB[i].name=S.v._libName;
  try{saveLib();return true}catch(e){return false}
}
// File System Access — dossier cloud (Drive/Dropbox/iCloud via app bureau)
let cloudDirHandle=null;
function idbOpen(){
  return new Promise((res,rej)=>{
    const r=indexedDB.open('edl1fs',1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('handles'))r.result.createObjectStore('handles')};
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
  });
}
async function idbPutHandle(handle){
  try{
    const db=await idbOpen();
    await new Promise((res,rej)=>{const tx=db.transaction('handles','readwrite');tx.objectStore('handles').put(handle,'cloudDir');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)});
  }catch(e){console.warn(e)}
}
async function idbGetHandle(){
  try{
    const db=await idbOpen();
    return await new Promise((res,rej)=>{const tx=db.transaction('handles','readonly');const q=tx.objectStore('handles').get('cloudDir');q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)});
  }catch(e){return null}
}
async function ensureCloudDir(pickIfMissing){
  if(cloudDirHandle){
    try{
      const p=await cloudDirHandle.queryPermission({mode:'readwrite'});
      if(p==='granted')return cloudDirHandle;
      const r=await cloudDirHandle.requestPermission({mode:'readwrite'});
      if(r==='granted')return cloudDirHandle;
    }catch(e){cloudDirHandle=null}
  }
  const stored=await idbGetHandle();
  if(stored){
    try{
      const p=await stored.queryPermission({mode:'readwrite'});
      if(p==='granted'||(await stored.requestPermission({mode:'readwrite'}))==='granted'){
        cloudDirHandle=stored;return cloudDirHandle;
      }
    }catch(e){}
  }
  if(!pickIfMissing)return null;
  if(!window.showDirectoryPicker){msg('Dossier cloud non supporté ici — utilise JSON ou un navigateur Chrome / Edge');return null}
  try{
    cloudDirHandle=await window.showDirectoryPicker({mode:'readwrite',id:'edl-cloud'});
    await idbPutHandle(cloudDirHandle);
    msg('Dossier cloud lié');
    return cloudDirHandle;
  }catch(e){if(e&&e.name!=='AbortError')msg('Impossible de lier le dossier');return null}
}
async function syncToCloudFolder(){
  const dir=await ensureCloudDir(true);
  if(!dir)return;
  const fname=docName('json').replace(/\.json$/i,'')+'_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
  try{
    const fh=await dir.getFileHandle(fname,{create:true});
    const w=await fh.createWritable();
    await w.write(JSON.stringify(snapshotEDL()));
    await w.close();
    msg('Synchronisé : '+fname);
  }catch(e){console.error(e);msg('Échec écriture dossier cloud — vérifie les droits')}
}
async function listCloudFiles(){
  const dir=await ensureCloudDir(true);
  if(!dir)return [];
  const out=[];
  try{
    for await (const [name,handle] of dir.entries()){
      if(handle.kind==='file'&&/\.json$/i.test(name))out.push({name,handle});
    }
  }catch(e){console.error(e)}
  out.sort((a,b)=>b.name.localeCompare(a.name));
  return out;
}
async function importFromCloudFile(handle){
  try{
    const file=await handle.getFile();
    const j=JSON.parse(await file.text());
    if(!applySnapshot(j)){msg('Fichier invalide');return}
    msg('EDL chargé depuis le dossier cloud');
    render();
  }catch(e){msg('Lecture impossible')}
}
function renderLib(){
  const fmt=iso=>{try{return new Date(iso).toLocaleString('fr-FR')}catch(e){return iso||''}};
  const hasDirPicker=typeof window.showDirectoryPicker==='function';
  let h='<h2>Mes EDL</h2>';
  h+='<p class="lg">Enregistre plusieurs constats sur cet appareil, puis envoie-les vers le cloud (OneDrive, Google Drive, etc.) pour les rouvrir ailleurs.</p>';
  h+='<div class="it"><div class="hd"><b>Sauvegarde rapide</b></div>';
  h+='<div class="g"><label class="f">Nom de la sauvegarde<input id="libName" value="'+esc(S.v._libName||defaultLibName()||'')+'" placeholder="Ex. 12341911261-EDL _ 12 rue X"></label></div>';
  h+='<div class="act"><button class="btn p sm" data-act="libSave">Enregistrer l’EDL en cours</button>';
  h+='<button class="btn sm" data-act="libShareCloud">Partager / enregistrer vers le cloud</button></div>';
  h+='<p class="lg" style="margin-top:8px"><b>Sur smartphone :</b> utilise « Partager / enregistrer vers le cloud » puis choisis <b>OneDrive</b>, Drive, Files… C’est la méthode la plus fiable. Le « dossier cloud » dépend de ce qu’Android affiche (souvent Drive + stockage local uniquement).</p></div>';
  h+='<div class="it"><div class="hd"><b>Bibliothèque sur cet appareil ('+EDL_LIB.length+')</b></div>';
  if(!EDL_LIB.length)h+='<p class="lg">Aucun EDL enregistré pour le moment.</p>';
  else{
    EDL_LIB.forEach(e=>{
      const v=e.data&&e.data.v||{};
      const sub=[v.client,v.adr,v.ville].filter(Boolean).join(' · ');
      h+='<div class="it" style="margin:8px 0"><div class="hd"><b>'+esc(e.name||'Sans nom')+'</b><span class="hd-actions">';
      h+='<button class="btn p sm" data-act="libLoad" data-id="'+esc(e.id)+'">Ouvrir</button>';
      h+='<button class="btn sm" data-act="libUpdate" data-id="'+esc(e.id)+'">Mettre à jour</button>';
      h+='<button class="mini d" data-act="libDel" data-id="'+esc(e.id)+'" title="Supprimer">×</button>';
      h+='</span></div>';
      h+='<div class="lg">'+esc(fmt(e.savedAt))+(sub?' · '+esc(sub):'')+'</div></div>';
    });
  }
  h+='</div>';
  h+='<div class="it"><div class="hd"><b>Ouvrir un JSON (OneDrive, Drive…)</b></div>';
  h+='<p class="lg">Sur mobile, ce bouton ouvre le sélecteur de fichiers du téléphone — tu peux y choisir <b>OneDrive</b> si l’appli est installée.</p>';
  h+='<div class="act"><label class="btn p sm">Choisir un fichier JSON<input type="file" accept="application/json,.json" hidden id="libFileImp"></label></div></div>';
  h+='<div class="it"><div class="hd"><b>Dossier cloud (ordinateur / Chrome avancé)</b></div>';
  if(hasDirPicker){
    h+='<p class="lg">Sur PC, tu peux lier un dossier synchronisé. Sur Android, la liste des emplacements est imposée par le système (OneDrive n’y apparaît pas toujours).</p>';
    h+='<div class="act"><button class="btn sm" data-act="libCloudLink">Lier / changer le dossier</button>';
    h+='<button class="btn sm" data-act="libCloudSync">Écrire l’EDL dans le dossier</button>';
    h+='<button class="btn sm" data-act="libCloudList">Lister les JSON du dossier</button></div>';
    h+='<div id="cloudList"></div>';
  }else{
    h+='<p class="lg">La liaison de dossier n’est pas disponible sur ce navigateur. Utilise « Partager vers le cloud » ou « Choisir un fichier JSON ».</p>';
  }
  h+='</div>';
  return h;
}
async function shareJsonToCloud(){
  const name=docName('json');
  const data=JSON.stringify(snapshotEDL());
  const file=new File([data],name,{type:'application/json'});
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'EDL JSON',text:'Sauvegarde état des lieux'});
      markJsonExported();msg('Choisis OneDrive (ou un autre cloud) dans le menu de partage');
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return}
  // Secours : téléchargement du JSON
  try{
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    markJsonExported();msg('JSON téléchargé — déplace-le ensuite dans OneDrive');
  }catch(e2){msg('Partage impossible sur cet appareil')}
}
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
if('serviceWorker' in navigator){navigator.serviceWorker.register('service-worker.js').catch(()=>{})}
// Stockage persistant : évite que le navigateur purge l'EDL en cours si le téléphone manque de place
try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>{if(!p)return navigator.storage.persist()}).catch(()=>{})}}catch(e){}

const sel=(k,o,noOther)=>{
  const opts=(o||[]).filter(x=>x!=='Autre');
  const v=S.v[k]||'';
  const inList=!v||opts.includes(v);
  if(noOther){
    return `<div class="selwrap"><select data-k="${esc(k)}"><option value="">—</option>${opts.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}</select></div>`;
  }
  return `<div class="selwrap"><select data-k="${esc(k)}" data-sel="${esc(k)}"><option value="">—</option>${opts.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}<option value="__other__"${!inList?' selected':''}>Autre…</option></select><input class="selother" data-k="${esc(k)}" value="${!inList?esc(v):''}" placeholder="Saisir une autre option…" style="display:${!inList?'block':'none'}"></div>`;
};
function fld([k,l,t]){
  if(k==='sousType'){
    const opts=SOUSTYPES[S.v.meub]||[];
    return `<label class="f">${esc(l||'Catégorie')}<select data-k="sousType"><option value="">—</option>${opts.map(o=>`<option${S.v.sousType===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
  }
  if(Array.isArray(t)){
    if(MULTI_KEYS.has(k))return `<div class="seg">${l?`<span>${esc(l)}</span>`:''}${t.map(o=>chip(k,o,o)).join('')}</div>`;
    return `<label class="f">${esc(l||k)}<select data-k="${esc(k)}"><option value="">—</option>${t.map(o=>`<option${S.v[k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
  }
  if(t==='textarea'||/Obs/i.test(l||''))return `<label class="f" style="grid-column:1/-1">${esc(l)}<textarea class="ob" rows="2" data-k="${k}" placeholder="${esc(l)}">${esc(S.v[k]||'')}</textarea></label>`;
  return `<label class="f">${esc(l)}<input data-k="${k}" type="${t||'text'}" value="${esc(S.v[k]||'')}"></label>`;
}
const groups=G=>G.map(([t,f])=>`<div class="it"><div class="hd"><b>${esc(t)}</b></div><div class="g">${f.map(fld).join('')}</div></div>`).join('');

/* Rendu conditionnel de l’onglet Équipements */
function renderEqui(){
  const v=S.v;
  const energies=multiVal('chfEnergie');
  const showChfIndiv=v.chfType==='Individuel';
  const combustible=energies.some(e=>['Gaz','Fioul','Bois/Granulés'].includes(e));
  const isFioul=energies.includes('Fioul');
  const showDaafDetails=v.daaf==='Oui';
  const showEcsIndiv=v.ecsType==='Individuel';
  const ecsEnergies=multiVal('ecsEnergie');
  const ecsModes=multiVal('ecsMode');
  const showEcsEntretien=showEcsIndiv&&ecsModes.length>0;

  let h='<h2>Équipements</h2>';
  const equiBlock=(title,body)=>`<div class="it"><div class="hd"><b>${esc(title)}</b></div><div class="g">${body}</div></div>`;
  const typeSeg=(k,label)=>`<div class="seg"><span>${esc(label)}</span>${['Individuel','Collectif','Aucun'].map(o=>chip(k,o,o)).join('')}</div>`;
  const energieSeg=(k,label,opts)=>`<div class="seg"><span>${esc(label)}</span>${opts.map(o=>chip(k,o,o)).join('')}</div>`;
  const CHF_NRG=['Électrique','Gaz','Fioul','Bois/Granulés','Climatisation réversible','Autre'];
  const ECS_NRG=['Électrique','Gaz','Fioul','Bois/Granulés','Solaire','Autre'];

  // --- Chauffage ---
  let ch='';
  ch+=typeSeg('chfType','Type d’installation');
  if(showChfIndiv){
    ch+=energieSeg('chfEnergie','Énergie',CHF_NRG);
    if(combustible){
      ch+=fld(['chfEntretien','Certificat d’entretien',['Oui','Non','Non présenté']]);
      if(v.chfEntretien==='Oui')ch+=fld(['chfEntretienDate','Daté du','date']);
      ch+=fld(['chfRamonage','Certificat de ramonage',['Oui','Non','Non concerné','Non présenté']]);
      if(v.chfRamonage==='Oui')ch+=fld(['chfRamonageDate','Daté du','date']);
    }
    if(isFioul){
      ch+=fld(['chfCuve','Niveau cuve fioul (litres)']);
      ch+=fld(['chfCuveEtat','État de la cuve',['Bon','Corrosion visible','Fuite / doute','Non vérifié']]);
    }
  }
  ch+=fld(['chfObs','Observations chauffage','textarea']);
  h+=equiBlock('Chauffage',ch);

  // --- ECS ---
  let ecs='';
  ecs+=typeSeg('ecsType','Type d’installation');
  if(showEcsIndiv){
    ecs+=energieSeg('ecsEnergie','Énergie',ECS_NRG);
    ecs+=fld(['ecsMode','Mode de production',['Chauffe-eau','Chaudière','Autre']]);
    ecs+=fld(['ecsMarque','Marque / modèle']);
    ecs+=fld(['ecsCapacite','Capacité (litres)']);
    if(showEcsEntretien){
      ecs+=fld(['ecsEntretien','Certificat d’entretien ECS',['Oui','Non','Non concerné','Non présenté']]);
      if(v.ecsEntretien==='Oui')ecs+=fld(['ecsEntretienDate','Daté du','date']);
    }
  }
  ecs+=fld(['ecsObs','Observations ECS','textarea']);
  h+=equiBlock('Eau chaude sanitaire (ECS)',ecs);

  // --- DAAF ---
  let daaf='';
  daaf+=fld(['daaf','Présence DAAF',['Oui','Non','Non vérifié']]);
  if(showDaafDetails){
    daaf+=fld(['daafNb','Nombre de détecteurs']);
    daaf+=fld(['daafEmpl','Emplacements']);
    daaf+=fld(['daafPile','État des piles / alimentation',['OK','À changer','Absent','Non vérifié']]);
    daaf+=fld(['daafDate','Date de mise en service / remplacement','date']);
  }
  daaf+=fld(['daafObs','Observations DAAF','textarea']);
  h+=equiBlock('Détecteurs de fumée (DAAF)',daaf);

  // --- Sécurité ---
  let sec='';
  sec+=fld(['secItems','Éléments',['Alarme','Centrale','Clavier','Sirène','Détecteur de mouvement','Coupure d’urgence électrique']]);
  if(multiVal('secItems').includes('Détecteur de mouvement'))sec+=fld(['secDetNb','Nombre de détecteurs de mouvement']);
  sec+=fld(['secObs','Observations sécurité','textarea']);
  h+=equiBlock('Sécurité',sec);

  // --- Incendie ---
  let incb='';
  incb+=fld(['incItems','Éléments',['Extincteur','Plan d’évacuation','BAES (Bloc Autonome d’Éclairage de Sécurité)','Boîtier d’urgence incendie','Registre de sécurité','Clé universelle d’intervention PK','RIA (Robinet d’Incendie Armé)']]);
  {
    const inc=multiVal('incItems');
    if(inc.some(x=>x.startsWith('Extincteur')))incb+=fld(['incExtNb','Nombre d’extincteurs']);
    if(inc.some(x=>x.startsWith('BAES')))incb+=fld(['incBaesNb','Nombre de BAES']);
    if(inc.some(x=>x.startsWith('RIA')))incb+=fld(['incRiaNb','Nombre de RIA']);
  }
  incb+=fld(['incObs','Observations incendie','textarea']);
  h+=equiBlock('Incendie',incb);

  // --- Internet ---
  let net='';
  net+=fld(['netItems','Éléments',['Box internet','Borne wifi','Baie de brassage']]);
  if(multiVal('netItems').includes('Borne wifi'))net+=fld(['netWifiNb','Nombre de bornes wifi']);
  net+=fld(['netObs','Observations internet','textarea']);
  h+=equiBlock('Internet',net);

  h+=photoBlock('equi','Photos équipements');
  h+=`<div class="act"><button class="btn ${S.v['equi.done']?'p':''} sm" data-act="donebtn" data-r="equi">${S.v['equi.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  return h;
}
function contactsBlock(){
  const P=[['Client',S.v.client,S.v.cliente,S.v.clientte,'cliente','clientte'],['Locataire entrant',S.v.ent,S.v.entem,S.v.entte,'entem','entte'],['Locataire sortant',S.v.sor,S.v.sorem,S.v.sorte,'sorem','sorte']];
  (S.locE||[]).forEach((o,i)=>{const p='locE'+o.id+'.';P.push(['Locataire entrant '+(i+2),S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],p+'em',p+'te']);});
  (S.locS||[]).forEach((o,i)=>{const p='locS'+o.id+'.';P.push(['Locataire sortant '+(i+2),S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],p+'em',p+'te']);});
  const rows=P.filter(([l,n,e,t])=>n||e||t).map(([l,n,e,t,nk,tk])=>{
    return `<div class="it"><b>${esc(l)}${n?' — '+esc(n):''}</b><div class="row">${e?`<button class="btn sm" data-act="copy" data-src="${nk}">Copier l’e-mail</button>`:''}${t?`<button class="btn sm" data-act="copy" data-src="${tk}">Copier le tél.</button>`:''}</div></div>`;
  }).join('');
  return rows?`<h3 class="strong">Contacts</h3>${rows}`:'';
}
const nm=(k,d)=>k==='sgX'?(S.v.sgXn||'ARMANA Frédéric'):(S.v[k+'n']??S.v[d]??'');
const ob=k=>`<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea>`;
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
const NOETAT=new Set(['Éclairage','Prises','Prises (NV)','Robinets','Robinets (NV)']);
function item(p,key,def,flags=true,dupBase){
  const [name,opts,cn,chk,dup,cond,opts2]=def,k=p+'.'+key,sortant=isSortant(),notrch=NOTRCH.has(dupBase||name),removable=key.charAt(0)==='e',noetat=NOETAT.has(dupBase||name);
  const fl=(s,l,ti)=>`<button class="c${S.v[k+s]?' on':''}" data-k="${k+s}" data-t="1"${ti?` title="${ti}"`:''}>${l}</button>`;
  const partial=S.v[k+'o']||S.v[k+'b']||(cn&&cn.some((c,j)=>S.v[k+'c'+j]))||(chk&&chk.some((c,j)=>S.v[k+'x'+j]));
  const warn=!noetat&&partial&&!S.v[k+'s'];
  const filled=noetat?!!partial:!!S.v[k+'s'];
  const displayName=S.v[k+'nm']||name;
  const cnOnTitle=cn&&cn.length===1&&/^(Nb|Nombre)$/i.test(cn[0]);
  const nbFields=cnOnTitle?cn.map((c,j)=>`<span class="hd-nb"><input type="number" min="0" inputmode="numeric" placeholder="Nb" data-k="${k}c${j}" value="${esc(S.v[k+'c'+j]||'')}"></span>`).join(''):'';
  const cnRow=cn&&!cnOnTitle?`<div class="g cn">${cn.map((c,j)=>`<label class="f">${esc(c)}<input type="number" min="0" inputmode="numeric" data-k="${k}c${j}" value="${esc(S.v[k+'c'+j]||'')}"></label>`).join('')}</div>`:'';
  const trchBtn=(!noetat&&!notrch)?`<span class="c tc-btn"><input type="number" min="0" inputmode="numeric" placeholder="TrCh" data-k="${k}t" value="${esc(S.v[k+'t']||'')}"></span>`:'';
  return `<div class="it${warn?' warn':filled?' filled':''}"><div class="hd"><input class="it-title" data-iname="${esc(p)}" data-ikey="${esc(key)}" value="${esc(displayName)}">${nbFields}<span class="hd-actions"><button class="mini" data-act="dup" data-r="${p}" data-b="${esc(dupBase??name)}" data-i="${esc(key)}" title="Ajouter une ligne ${esc(displayName)} juste en dessous">+</button>${removable?`<button class="mini d" data-act="delx" data-r="${p}" data-id="${esc(key)}" title="Retirer cette ligne">×</button>`:''}</span></div>
  ${cnRow}
  ${(opts||opts2)?`<div class="row sel-row">${opts?sel(k+'o',opts):''}${opts2?sel(k+'o2',opts2):''}</div>`:''}
  ${chk?`<div class="row">${chk.map((c,j)=>`<button class="c${S.v[k+'x'+j]?' on':''}" data-k="${k}x${j}" data-t="1">${esc(c)}</button>`).join('')}</div>`:''}
  ${cond&&S.v[k+'o']===cond.when?`<div class="g cn"><label class="f">${cond.label}<input type="number" min="0" inputmode="numeric" data-k="${k}cc" value="${esc(S.v[k+'cc']||'')}"></label></div>`:''}
  ${noetat?'':`<div class="row">${ST.map(([c,t,col])=>chip(k+'s',c,c,t,col)).join('')}</div>`}
  ${flags&&sortant?`<div class="rsub">${fl('1','1 · À réparer')}${fl('2','2 · À nettoyer')}</div>`:''}
  <div class="obs-row">${trchBtn}${ob(k)}</div></div>`;
}
function roomItems(r){
  const ex=S.x[r.id]||[];
  const extraDef=(e,baseDef)=>{
    // def = [name, opts, cn, chk, dup, cond, opts2]
    const src=baseDef||[];
    return [
      e.n,
      e.o!=null?e.o:src[1],
      e.c!=null?e.c:src[2],
      e.k!=null?e.k:src[3],
      e.dup!=null?e.dup:src[4],
      e.cond!=null?e.cond:src[5],
      e.o2!=null?e.o2:src[6]
    ];
  };
  let h=TPL[r.t].i.map((x,i)=>{
    const base=x[0];
    return item(r.id,'t'+i,x)+ex.filter(e=>e.base===base).map(e=>item(r.id,e.id,extraDef(e,x),true,e.base)).join('');
  }).join('');
  h+=ex.filter(e=>!e.base).map(e=>item(r.id,e.id,extraDef(e))).join('');
  return h;
}
const SC_LAV=SC.filter(c=>!['Flexible','Douchette','Inverseur'].includes(c));
const sanItem=(k,n,cols,extra,roomId)=>{cols=cols||SC;const display=S.v[k+'nm']||n;return `<div class="it${S.v[k+'s']?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupsan" data-r="${roomId||''}" title="Dupliquer juste en dessous">+</button>${extra||''}</div><div class="g"><label class="f">Revêtement${sel(k+'r',REV)}</label><label class="f">État${sel(k+'s',SS,true)}</label>${cols.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${ob(k)}</div>`};
const san=id=>{
  let h='<h3>Sanitaires</h3>';
  SN.forEach((n,i)=>{
    h+=sanItem('sn'+id+'.'+i+'.',n,null,'',id);
  });
  (S.san[id]||[]).forEach(eid=>{h+=sanItem('sn'+id+'.x'+eid+'.','Lavabo',null,`<button class="mini d" data-act="delsan" data-r="${id}" data-id="${eid}" title="Retirer">×</button>`,id)});
  return h;
};
const wcCard=id=>{const k='wcg'+id+'.',filled=WCF.some((c,j)=>S.v[k+j]);const display=S.v[k+'nm']||'WC';return `<div class="it${filled?' filled':''}"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-k="${k}nm" value="${esc(display)}"><button class="mini" data-act="dupwc" data-r="${id}" title="Dupliquer le bloc WC">+</button></div><div class="g">${WCF.map((c,j)=>`<label class="f">${c}${sel(k+j,SS,true)}</label>`).join('')}</div>${ob(k)}</div>`};
const meters=()=>`<h3>Compteurs</h3>`+S.cp.map(c=>{const k='cp'+c.id,l=MT[c.t],f=(s,t)=>`<label class="f">${t}<input data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  const svc=`<div class="seg"><span>État</span><button class="c${S.v[k+'svc']==='En service'?' on':''}" data-k="${k}svc" data-v="En service">En service</button><button class="c${S.v[k+'svc']==='Coupé(e)'?' on':''}" data-k="${k}svc" data-v="Coupé(e)">Coupé(e)</button></div>`;
  return `<div class="it"><div class="hd"><input class="it-title" style="font-weight:600;border:0;background:none;padding:2px;flex:1;min-width:0" data-cpname="${c.id}" value="${esc(c.t)}"><button class="mini" data-act="dupcp" data-r="${c.id}" title="Dupliquer juste en dessous">+</button>${c.orig?'':`<button class="btn d sm" data-act="delcp" data-r="${c.id}">Retirer</button>`}</div><div class="g">${f('n','N° compteur')}${f('e','Emplacement')}${f('a',l[0])}${l[1]?f('b',l[1]):''}</div>${svc}<label class="f">Observations<textarea class="ob" rows="1" data-k="${k}obs" placeholder="Observations">${esc(S.v[k+'obs']||'')}</textarea></label></div>`}).join('')+`<div class="act"><select id="nc" style="width:auto">${Object.keys(MT).map(t=>`<option>${t}</option>`).join('')}</select><button class="btn sm" data-act="addcp">Ajouter un compteur</button></div>`;
const ivPh=id=>`<div class="ph" id="phs-${id}">${phView(id)}</div><p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc((S.ph[id]&&S.ph[id].length)?(S.ph[id].length+' photo'+(S.ph[id].length>1?'s':'')):'')}</p><div class="act"><label class="btn sm">Photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label></div>`;
const ivRow=r=>{const k='iv'+r.id,f=(s,l)=>`<button class="c${S.v[k+s]?' on':''}" data-k="${k+s}" data-t="1">${l}</button>`,
  n=(s,l,x='')=>`<label class="f">${l}<input ${x} data-k="${k+s}" value="${esc(S.v[k+s]||'')}"></label>`;
  return `<div class="it"><div class="g">${n('p','Pièce','list="dp"')}${n('d','Description','list="dd"')}${n('n','Nbre','type="number" min="0" inputmode="numeric"')}<label class="f">État${sel(k+'s',SS)}</label><label class="f">Aspect${sel(k+'a',SS)}</label></div>${ob(k)}${ivPh('iv'+r.id)}<div class="row">${isSortant()?f('1','1 · À réparer'):''}${isSortant()?f('2','2 · À nettoyer'):''}<button class="btn d sm" data-act="deliv" data-r="${r.id}">Supprimer</button></div></div>`};
const photoBlock=(id,title)=>{
  const st=phStats();
  const localN=(S.ph[id]||[]).length;
  const localLab=localN?(localN+' photo'+(localN>1?'s':'')+(st.n>localN?' · total EDL : '+st.label:'')):(st.n?'Total EDL : '+st.label:'');
  const warn=storageHealth();
  const warnHtml=warn.level==='hard'?`<p class="lg" style="color:var(--hst);font-weight:600">${esc(warn.msg)}</p>`:(warn.level==='warn'?`<p class="lg" style="color:var(--eu)">${esc(warn.msg)}</p>`:'');
  return `<h3>${title||'Photos'}</h3><div class="ph" id="phs">${phView(id)}</div><p class="lg" id="ph-stats-${id}" style="margin:4px 0 0">${esc(localLab)}</p>${warnHtml}<div class="act"><label class="btn sm">Prendre une photo<input type="file" accept="image/*" capture="environment" hidden data-ph="${id}"></label><label class="btn sm">Galerie<input type="file" accept="image/*" multiple hidden data-ph="${id}"></label></div>`;
};
function dynList(arr,tag,extra,ph){
  return arr.map(o=>{const k=tag+o.id+'.';return `<div class="it"><div class="hd"><input style="font-weight:600;border:0;background:none;padding:2px" placeholder="${tag==='kl'?'Type de clé (ex. clé plate, badge…)':''}" data-nmid="${o.id}" data-nmtag="${tag}" value="${esc(o.n)}"><button class="mini" data-act="dup${tag}" data-r="${o.id}" title="Dupliquer juste en dessous">+</button>${o.orig?'':`<button class="btn d sm" data-act="del${tag}" data-r="${o.id}">Retirer</button>`}</div>${extra(k,o)}</div>`}).join('')
   +`<div class="act"><button class="btn sm" data-act="add${tag}">Ajouter</button></div>`;
}
function tabDone(id){
  if(S.rooms.some(x=>x.id===id))return !!S.v[id+'.done'];
  if(['gen','cpt','equi','inv','ann','cles','net','sig'].includes(id))return !!S.v[id+'.done'];
  return false;
}
function hasVal(v){
  if(v==null||v===''||v===false)return false;
  if(Array.isArray(v))return v.length>0;
  return true;
}
function isMetaKey(k){
  return k.startsWith('_show_')||k==='_cliEdit'||/\.done$/.test(k)||k.endsWith('nm');
}
function tabStarted(id){
  if(tabDone(id)||id==='cli'||id==='cat'||id==='cmp')return false;
  if(id==='gen'){
    if(S.v.sensE||S.v.sensS)return true;
    if(GENKEYS.some(k=>hasVal(S.v[k])))return true;
    if(hasVal(S.v.clientrep)||hasVal(S.v.entrep)||hasVal(S.v.sorrep))return true;
    if((S.locE||[]).some(o=>{const p='locE'+o.id+'.';return hasVal(S.v[p+'n'])||hasVal(S.v[p+'em'])||hasVal(S.v[p+'te']);}))return true;
    if((S.locS||[]).some(o=>{const p='locS'+o.id+'.';return hasVal(S.v[p+'n'])||hasVal(S.v[p+'em'])||hasVal(S.v[p+'te']);}))return true;
    return false;
  }
  if(id==='cpt')return S.cp.some(c=>{const k='cp'+c.id;return ['n','e','a','b','svc','obs'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.cpt&&S.ph.cpt.length);
  if(id==='equi')return CPTKEYS.some(k=>hasVal(S.v[k]))||hasVal(S.v.chfEnergieAutre)||hasVal(S.v.ecsModeAutre)||hasVal(S.v.ecsEnergie)||!!(S.ph.equi&&S.ph.equi.length);
  if(id==='inv')return S.iv.some(r=>{const k='iv'+r.id;return ['p','d','s','a','b','n'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.inv&&S.ph.inv.length);
  if(id==='ann')return S.an.some(o=>{const k='an'+o.id+'.';return ['p','s','m','b','num'].some(s=>hasVal(S.v[k+s]));})||!!(S.ph.ann&&S.ph.ann.length);
  if(id==='cles')return total()>0||S.kl.some(o=>hasVal(S.v['kl'+o.id+'.b'])||hasVal(S.v['kl'+o.id+'.s']))||!!(S.ph.cles&&S.ph.cles.length);
  if(id==='net')return hasVal(S.v.net)||hasVal(S.v.netgb);
  if(id==='sig'){
    if(hasVal(S.v.dent)||hasVal(S.v.com))return true;
    if(SIG.some(([k])=>hasVal(S.v[k])||hasVal(S.v[k+'lock'])))return true;
    if(Object.keys(S.v).some(k=>/^(sgSx|sgEx)/.test(k)&&hasVal(S.v[k])))return true;
    return false;
  }
  if(id==='chif')return !!(S.chif&&S.chif.rooms&&S.chif.rooms.some(r=>r.lines&&r.lines.length));
  if(S.rooms.some(x=>x.id===id)){
    const pre=id+'.';
    if(Object.keys(S.v).some(k=>k.indexOf(pre)===0&&!isMetaKey(k)&&k!==id+'.done'&&hasVal(S.v[k])))return true;
    if(S.ph[id]&&S.ph[id].length)return true;
    if(S.x[id]&&S.x[id].length)return true;
    // Sanitaires / WC : valeurs réellement saisies
    if(Object.keys(S.v).some(k=>(k.indexOf('sn'+id+'.')===0||k.indexOf('wcs'+id+'.')===0||k.indexOf('wcg'+id+'.')===0)&&!isMetaKey(k)&&hasVal(S.v[k])))return true;
    if(S.san[id]&&S.san[id].length)return true;
    return false;
  }
  return Object.keys(S.v).some(k=>k.indexOf(id+'.')===0&&!isMetaKey(k)&&hasVal(S.v[k]))||!!(S.ph[id]&&S.ph[id].length);
}
function tabFilled(id){return tabDone(id)||tabStarted(id)}
function allTabEntries(){
  const t=[['gen','Général'],['cpt','Compteurs'],['equi','Équipements'],...S.rooms.map(r=>[r.id,r.n||'Pièce']),['inv','Inventaire'],['ann','Annexes'],['cles','Clés']];
  if(isSortant())t.push(['net','Nettoyage']);
  if(S.baseline){t.push(['chif','Chiffrage']);}
  t.push(['sig','Signatures']);
  return t;
}
function incompleteTabs(){
  return allTabEntries().filter(([id])=>tabStarted(id)&&!tabDone(id)).map(([,l])=>l);
}
/** Contrôles de cohérence avant export / partage / clôture */
function coherenceIssues(){
  const issues=[];
  const add=(sev,msg)=>issues.push({sev,msg});
  // --- Général ---
  if(!S.v.sensE&&!S.v.sensS)add('warn','Type d’état des lieux (entrant / sortant) non indiqué');
  if(!hasVal(S.v.adr))add('warn','Adresse du logement manquante');
  if(!hasVal(S.v.date))add('warn','Date manquante');
  if(!hasVal(S.v.client))add('warn','Client non renseigné');
  if(!hasVal(S.v.rdv))add('warn','N° RDV manquant');
  if(S.v.sensS&&!hasVal(S.v.sor)&&!(S.locS||[]).some(o=>hasVal(S.v['locS'+o.id+'.n'])))
    add('warn','Locataire sortant non renseigné');
  if(S.v.sensE&&!hasVal(S.v.ent)&&!(S.locE||[]).some(o=>hasVal(S.v['locE'+o.id+'.n'])))
    add('warn','Locataire entrant non renseigné');
  // --- Compteurs ---
  (S.cp||[]).forEach(c=>{
    const k='cp'+c.id;
    const labeled=hasVal(S.v[k+'n'])||hasVal(S.v[k+'e'])||hasVal(S.v[k+'a'])||hasVal(S.v[k+'b'])||hasVal(S.v[k+'svc']);
    if(!labeled)return;
    if(!hasVal(S.v[k+'a'])&&!hasVal(S.v[k+'b']))add('err','Compteur « '+(c.t||'?')+' » : index non renseigné');
    if(!hasVal(S.v[k+'svc']))add('warn','Compteur « '+(c.t||'?')+' » : En service / Coupé(e) non indiqué');
  });
  // --- Pièces ---
  (S.rooms||[]).forEach(r=>{
    if(!tabDone(r.id)&&!tabStarted(r.id))return;
    const pre=r.id+'.';
    const hasEtat=Object.keys(S.v).some(k=>k.indexOf(pre)===0&&/s$/.test(k)&&k!==r.id+'.done'&&hasVal(S.v[k]));
    const hasSan=Object.keys(S.v).some(k=>(k.indexOf('sn'+r.id+'.')===0||k.indexOf('wcs'+r.id+'.')===0||k.indexOf('wcg'+r.id+'.')===0)&&hasVal(S.v[k]));
    const hasPh=!!(S.ph[r.id]&&S.ph[r.id].length);
    if(tabDone(r.id)&&!hasEtat&&!hasSan&&!hasPh)
      add('err','Pièce « '+(r.n||r.id)+' » marquée terminée sans aucun état ni photo');
  });
  // --- Onglets commencés non terminés ---
  incompleteTabs().forEach(n=>add('warn','Onglet « '+n+' » commencé mais non marqué terminé'));
  // --- Signatures ---
  if(!hasVal(S.v.sgX))add('err','Signature de l’expert manquante');
  const hasSorSig=hasVal(S.v.sgS)||Object.keys(S.v).some(k=>/^sgSx/.test(k)&&hasVal(S.v[k]));
  const hasEntSig=hasVal(S.v.sgE)||Object.keys(S.v).some(k=>/^sgEx/.test(k)&&hasVal(S.v[k]));
  if(S.v.sensS&&!hasSorSig)add('err','Signature du locataire sortant manquante');
  if(S.v.sensE&&!hasEntSig)add('err','Signature du locataire entrant manquante');
  return issues;
}
function confirmIfIncomplete(actionLabel,proceed){
  const issues=coherenceIssues();
  if(!issues.length){proceed();return}
  const errs=issues.filter(x=>x.sev==='err');
  const warns=issues.filter(x=>x.sev==='warn');
  const li=x=>`<li style="margin:4px 0">${esc(x.msg)}</li>`;
  let body='';
  if(errs.length)body+=`<p class="lg" style="margin:0 0 6px;color:var(--hs);font-weight:600">À corriger de préférence :</p><ul style="margin:0 0 12px;padding-left:20px">${errs.map(li).join('')}</ul>`;
  if(warns.length)body+=`<p class="lg" style="margin:0 0 6px">Points d’attention :</p><ul style="margin:0 0 12px;padding-left:20px">${warns.map(li).join('')}</ul>`;
  showModal(`<h3 style="margin:0 0 10px">Contrôle avant ${esc(actionLabel)}</h3>
    ${body}
    <p class="lg" style="margin:0 0 14px">Vous pouvez corriger ces points ou continuer quand même.</p>
    <div class="act" style="margin:0">
      <button class="btn sm" data-act="modalcancel">Corriger</button>
      <button class="btn p sm" data-act="modalok">Continuer quand même</button>
    </div>`);
  window._modalOk=proceed;
}
function idBlock(){
  if(!S.baseline)return '';
  const bv=S.baseline.v||{};
  const fmtDate=d=>{if(!d)return '—';const dt=new Date(d);return isNaN(dt)?'—':dt.toLocaleDateString('fr-FR')};
  const dEntree=S.v.dent,dSortie=S.v.date;
  let duree='—';
  const a=new Date(dEntree),b=new Date(dSortie);
  if(dEntree&&dSortie&&!isNaN(a)&&!isNaN(b)&&b>=a){
    let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
    if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate();}
    if(m<0){y--;m+=12;}
    const parts=[];if(y)parts.push(y+' an'+(y>1?'s':''));if(m)parts.push(m+' mois');if(d||!parts.length)parts.push(d+' jour'+(d>1?'s':''));
    duree=parts.join(', ');
  }
  const row=(l,v)=>`<div class="f"><span>${esc(l)}</span><div style="color:var(--ink);font-size:15px">${esc(v||'—')}</div></div>`;
  const stat=(l,v)=>`<div style="background:#eaf6ee;color:#17252d;border-radius:10px;padding:8px 12px;text-align:center;flex:1;min-width:110px"><div style="font-size:11px;color:#5d6d76">${esc(l)}</div><div style="font-weight:700;font-size:15px">${esc(v)}</div></div>`;
  return `<div class="it"><div class="g">
      ${row('Client',S.v.client)}${row('E-mail client',S.v.cliente)}${row('Téléphone client',S.v.clientte)}
      ${row('N° RDV entrée',bv.rdv)}${row('N° RDV sortie',S.v.rdv)}
      ${row('Adresse du logement',S.v.adr)}${row('Type de logement',S.v.typ)}${row('Vide ou meublé',S.v.meub)}
      ${row('Locataire',S.v.sor)}${row('Nouvelle adresse',S.v.nadr)}
    </div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px">
      ${stat('Date d’entrée',fmtDate(dEntree))}${stat('Date de sortie',fmtDate(dSortie))}${stat('Durée d’occupation',duree)}
    </div>`;
}
function compareList(){
  if(!S.baseline)return [];
  const bv=S.baseline.v||{};
  const SEV={NF:0,BE:1,EU:2,ME:3,HS:4};
  const out=[];
  const add=(roomLabel,name,sk,obsKey,flagBase)=>{
    const s1=bv[sk],s2=S.v[sk];
    const flag1=flagBase?!!S.v[flagBase+'1']:false,flag2=flagBase?!!S.v[flagBase+'2']:false;
    const t1=flagBase?(parseInt(bv[flagBase+'t'])||0):0;
    const t2=flagBase?(parseInt(S.v[flagBase+'t'])||0):0;
    const trchDiff=Math.max(0,t2-t1);
    if(!s1&&!s2&&!flag1&&!flag2&&trchDiff<=0)return;
    let status='same';
    if(s1!==s2){
      if(SEV[s1]!==undefined&&SEV[s2]!==undefined)status=SEV[s2]>SEV[s1]?'deg':(SEV[s2]<SEV[s1]?'better':'same');
      else status='diff';
    }
    if(flag1||flag2)status='deg';
    if(trchDiff>0)status='deg';
    out.push({roomLabel,name,sk,obsKey,s1,s2,status,flag1,flag2,trch1:t1,trch2:t2,trchDiff,flagBase:flagBase||null});
  };
  S.rooms.forEach(r=>{
    const ex=S.x[r.id]||[];
    TPL[r.t].i.forEach((x,i)=>{const k=r.id+'.t'+i;add(r.n,x[0],k+'s',k+'b',k)});
    ex.forEach(e=>{const k=r.id+'.'+e.id;add(r.n,e.n,k+'s',k+'b',k)});
    if(r.t==='sdb'){SN.forEach((n,i)=>{const k='sn'+r.id+'.'+i+'.';add(r.n,n,k+'s',k+'b')});(S.san[r.id]||[]).forEach(eid=>{const k='sn'+r.id+'.x'+eid+'.';add(r.n,'Lavabo',k+'s',k+'b')})}
    if(r.t==='wc'){const kg='wcg'+r.id+'.';WCF.forEach((c,j)=>add(r.n,c,kg+j,null));const ks='wcs'+r.id+'.';add(r.n,'Lave-main',ks+'s',ks+'b')}
  });
  const bIv=S.baseline.iv||[];
  S.iv.forEach(cur=>{
    const base=bIv.find(b=>b.id===cur.id);
    const k='iv'+cur.id,ks=k+'s',kn=k+'n',ka=k+'a';
    let status='same',s1='—',s2='—';const detail=[];
    if(base){
      const n1=parseInt(bv[kn])||0,n2=parseInt(S.v[kn])||0,st1=bv[ks],st2=S.v[ks];
      if(n2<n1)status='deg';
      else if(st1!==st2){
        if(SEV[st1]!==undefined&&SEV[st2]!==undefined)status=SEV[st2]>SEV[st1]?'deg':(SEV[st2]<SEV[st1]?'better':'same');
        else status='diff';
      }
      if(n2!==n1)detail.push('Nb '+n1+' → '+n2);
      if(st1!==st2)detail.push('État '+(st1||'—')+' → '+(st2||'—'));
      s1=String(n1);s2=String(n2);
    }
    const aspect=S.v[ka],aspectBad=aspect==='ME'||aspect==='HS';
    const flag1=!!S.v[k+'1'],flag2=!!S.v[k+'2'];
    if((aspectBad||flag1||flag2)&&status==='same')status='deg';
    if(status==='same'&&!aspectBad&&!flag1&&!flag2)return;
    if(aspectBad)detail.push('Aspect '+aspect);
    const label=S.v[k+'d']||(base&&bv[k+'d'])||'Objet';
    out.push({roomLabel:'Inventaire',name:label+(detail.length?' — '+detail.join(', '):''),sk:k+'.qtydeg',obsKey:k+'b',s1,s2,status,flag1,flag2});
  });
  const bKl=S.baseline.kl||[];
  S.kl.forEach(cur=>{
    const base=bKl.find(b=>b.id===cur.id);if(!base)return;
    const k='kl'+cur.id+'.',q1=parseInt(bv[k+'q'])||0,q2=parseInt(S.v[k+'q'])||0;
    if(q2<q1)out.push({roomLabel:'Clés',name:(cur.n||'Clé')+' — quantité '+q1+' → '+q2,sk:k+'qtydeg',obsKey:null,s1:String(q1),s2:String(q2),status:'deg',flag1:false,flag2:false});
    const s1=bv[k+'s'],s2=S.v[k+'s'];
    if(s1!==s2&&(SEV[s1]!==undefined||SEV[s2]!==undefined)){
      const st=SEV[s1]!==undefined&&SEV[s2]!==undefined?(SEV[s2]>SEV[s1]?'deg':(SEV[s2]<SEV[s1]?'better':'same')):'diff';
      if(st!=='same')out.push({roomLabel:'Clés',name:(cur.n||'Clé')+' — état',sk:k+'s',obsKey:null,s1,s2,status:st,flag1:false,flag2:false});
    }
  });
  if(S.v.net==='Moyen'||S.v.net==='Médiocre'){
    out.push({roomLabel:'Nettoyage général',name:'État du nettoyage à la sortie',sk:'netg_flag',obsKey:'netgb',s1:'—',s2:S.v.net,status:'deg',flag1:false,flag2:false});
  }
  return out;
}
function tabs(){
  const t=[['gen','Général'],['cli','Clients'],['lib','Mes EDL'],['cpt','Compteurs'],['equi','Équipements'],...S.rooms.map(r=>[r.id,r.n||'Pièce']),['inv','Inventaire'],['ann','Annexes'],['cles','Clés']];
  if(isSortant())t.push(['net','Nettoyage']);
  if(S.baseline){t.push(['cmp','Comparatif']);t.push(['chif','Chiffrage']);}
  t.push(['sig','Signatures']);
  t.push(['cat','Catalogue']);
  const nav=$('#tabs'),hadFocus=nav.contains(document.activeElement);
  nav.innerHTML=t.map(([k,l])=>{
    let cls='tb'+(S.tab===k?' on':''),st='';
    if(tabDone(k)){cls+=' done';st=' — terminé'}
    else if(tabStarted(k)){cls+=' started';st=' — commencé'}
    const on=S.tab===k;
    return `<button role="tab" id="tab-${esc(k)}" class="${cls}" data-tab="${k}" aria-selected="${on}" aria-controls="app" tabindex="${on?0:-1}" aria-label="${esc(l+st)}">${esc(l)}</button>`;
  }).join('');
  if(hadFocus){const b=document.getElementById('tab-'+S.tab);if(b)b.focus()}
  const app=$('#app');if(app)app.setAttribute('aria-labelledby','tab-'+S.tab);
}
const total=()=>S.kl.reduce((a,o)=>a+(parseInt(S.v['kl'+o.id+'.q'])||0),0);
function phView(id){return (S.ph[id]||[]).map((d,i)=>`<div><img src="${d}" alt="Photo ${i+1}"><button data-act="rmph" data-r="${id}" data-i="${i}" aria-label="Supprimer la photo">×</button><button data-act="saveph" data-r="${id}" data-i="${i}" class="ph-save" aria-label="Enregistrer dans la galerie" title="Enregistrer dans la galerie">↓</button></div>`).join('')}
async function dataUrlToFile(dataUrl,name){
  const res=await fetch(dataUrl);const blob=await res.blob();
  return new File([blob],name,{type:blob.type||'image/jpeg'});
}
async function savePhotoToDevice(dataUrl,filename){
  filename=filename||('EDL_photo_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.jpg');
  try{
    const file=await dataUrlToFile(dataUrl,filename);
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'Photo EDL',text:'Photo état des lieux'});
      msg('Photo proposée — choisis « Enregistrer l’image » ou Photos');
      return;
    }
  }catch(e){if(e&&e.name==='AbortError')return;}
  try{
    const a=document.createElement('a');
    a.href=dataUrl;a.download=filename;
    document.body.appendChild(a);a.click();a.remove();
    msg('Photo téléchargée — regarde dans Téléchargements / Galerie');
  }catch(e2){msg('Enregistrement impossible sur cet appareil')}
}
function render(){
  try{renderCore()}
  catch(e){console.error(e);msg('Erreur d’affichage — touche « Nouveau » si le formulaire reste bloqué');}
}
function renderCore(){
  tabs();const a=$('#app'),T=S.tab;let h='';
  if(T==='gen'){
    const sO=S.v.sensS&&!S.v.sensE,eO=S.v.sensE&&!S.v.sensS;
    const repField=(k,lab)=>{
      const open=!!(S.v[k]||S.v['_show_'+k]);
      if(!open)return `<div style="margin:4px 0 0"><button type="button" class="btn sm" data-act="showrep" data-k="${k}">+ Représentant(s) (société / association)</button></div>`;
      return `<label class="f" style="grid-column:1/-1">${esc(lab)}<input data-k="${k}" value="${esc(S.v[k]||'')}" placeholder="Nom(s) et prénom(s) du (des) représentant(s) présent(s)"></label>`;
    };
    h=`<h2>Constat d’état des lieux</h2>`;
    // Type d'état des lieux + inventaire
    h+=`<div class="it"><div class="hd"><b>Type d’état des lieux</b></div>
      <div class="seg"><button class="c${S.v.sensE?' on':''}" data-k="sensE" data-t="1">Entrant</button><button class="c${S.v.sensS?' on':''}" data-k="sensS" data-t="1">Sortant</button></div>
      <div class="g" style="margin-top:8px">${fld(['inv','Inventaire',['À établir','À contrôler','À ignorer','Vide']])}</div>
    </div>`;
    // Client
    h+=`<div class="it"><div class="hd"><b>Client</b></div><div class="g">
      ${fld(['statut','Statut',['Professionnel de l’immobilier','Bailleur social','Propriétaire bailleur','Locataire']])}
      ${fld(['client','Client'])}${fld(['cliente','E-mail client'])}${fld(['clientte','Téléphone client'])}
      ${fld(['cadr','Adresse du client'])}${fld(['ccp','Code postal'])}${fld(['cville','Ville'])}
    </div>`;
    if(CLIENTS.length){
      h+=`<div class="act" style="margin-top:8px"><select id="cliPickGen" style="flex:1;min-width:160px"><option value="">— Depuis le répertoire —</option>${CLIENTS.map(c=>`<option value="${c.id}">${esc((c.num?c.num+' — ':'')+(c.name||'Sans nom'))}</option>`).join('')}</select>
        <button class="btn p sm" data-act="cliPickUseGen">Remplir</button>
        <button class="btn sm" data-act="gotoCli">Gérer</button></div>`;
    }else{
      h+=`<div class="act" style="margin-top:8px"><button class="btn sm" data-act="gotoCli">Ouvrir le répertoire clients</button></div>`;
    }
    h+=repField('clientrep','Représentant(s)')+`</div>`;
    // Rendez-vous (+ adresse logement en dessous)
    h+=`<div class="it"><div class="hd"><b>Rendez-vous</b></div>
      <div class="g">${fld(['rdv','N° RDV'])}${fld(['date','Date','date'])}${fld(['heure','Heure','time'])}</div>
      <div class="g" style="margin-top:8px">${fld(['adr','Adresse du logement'])}${fld(['cp','Code postal'])}${fld(['ville','Ville'])}</div>
    </div>`;
    // Type de bien
    h+=`<div class="it"><div class="hd"><b>Type de bien</b></div><div class="g">
      ${fld(['meub','Type de bien',['Résidentiel','Professionnel','Annexe','Agricole','Terrain']])}
      ${fld(['sousType','Catégorie'])}${fld(['prop','Nom du propriétaire'])}${fld(['typ','Type (T2, T3…)'])}
      ${fld(['etage','Étage'])}${fld(['digi','Digicode'])}${fld(['hp','H/plafond'])}
    </div></div>`;
    // Locataires
    if(!sO){
      h+=`<div class="it"><div class="hd"><b>Locataire entrant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button></span></div><div class="g">${[['ent','Nom'],['entem','E-mail'],['entte','Téléphone']].map(fld).join('')}</div>${repField('entrep','Représentant(s)')}</div>`;
      (S.locE||[]).forEach((o,i)=>{
        const p='locE'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire entrant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="E" title="Ajouter un locataire entrant">+</button><button class="mini d" data-act="delloc" data-side="E" data-id="${o.id}" title="Retirer">×</button></span></div><div class="g"><label class="f">Nom<input data-k="${p}n" value="${esc(S.v[p+'n']||'')}"></label><label class="f">E-mail<input data-k="${p}em" value="${esc(S.v[p+'em']||'')}"></label><label class="f">Téléphone<input data-k="${p}te" value="${esc(S.v[p+'te']||'')}"></label></div>${repField(p+'rep','Représentant(s)')}</div>`;
      });
    }
    if(!eO){
      h+=`<div class="it"><div class="hd"><b>Locataire sortant</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button></span></div>
        <div class="g">${[['sor','Nom'],['sorem','E-mail'],['sorte','Téléphone']].map(fld).join('')}</div>
        <div class="g" style="margin-top:8px">${[['nadr','Nouvelle adresse'],['ncp','Code postal'],['nville','Ville']].map(fld).join('')}</div>
        ${repField('sorrep','Représentant(s)')}</div>`;
      (S.locS||[]).forEach((o,i)=>{
        const p='locS'+o.id+'.';
        h+=`<div class="it"><div class="hd"><b>Locataire sortant ${i+2}</b><span class="hd-actions"><button class="mini" data-act="duploc" data-side="S" title="Ajouter un locataire sortant">+</button><button class="mini d" data-act="delloc" data-side="S" data-id="${o.id}" title="Retirer">×</button></span></div>
          <div class="g"><label class="f">Nom<input data-k="${p}n" value="${esc(S.v[p+'n']||'')}"></label><label class="f">E-mail<input data-k="${p}em" value="${esc(S.v[p+'em']||'')}"></label><label class="f">Téléphone<input data-k="${p}te" value="${esc(S.v[p+'te']||'')}"></label></div>
          <div class="g" style="margin-top:8px"><label class="f">Nouvelle adresse<input data-k="${p}nadr" value="${esc(S.v[p+'nadr']||'')}"></label><label class="f">Code postal<input data-k="${p}ncp" value="${esc(S.v[p+'ncp']||'')}"></label><label class="f">Ville<input data-k="${p}nville" value="${esc(S.v[p+'nville']||'')}"></label></div>
          ${repField(p+'rep','Représentant(s)')}</div>`;
      });
    }
    h+=contactsBlock();
    h+=`<div class="act"><button class="btn ${S.v['gen.done']?'p':''} sm" data-act="donebtn" data-r="gen">${S.v['gen.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  }
  else if(T==='cli')h=renderClients();
  else if(T==='lib')h=renderLib();
  else if(T==='cpt')h=`<h2>Compteurs</h2>${meters()}${photoBlock('cpt')}<div class="act"><button class="btn ${S.v['cpt.done']?'p':''} sm" data-act="donebtn" data-r="cpt">${S.v['cpt.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='equi')h=renderEqui();
  else if(T==='ann')h=`<h2>Annexes</h2>${dynList(S.an,'an',(k,o)=>`<div class="g">${['Cave','Garage','Grenier'].includes(o.n)?`<label class="f">N°<input data-k="${k}num" value="${esc(S.v[k+'num']||'')}"></label>`:''}<label class="f">Porte${sel(k+'p',SS)}</label><label class="f">Serrure${sel(k+'s',SS)}</label><label class="f">m³ à vider<input data-k="${k}m" value="${esc(S.v[k+'m']||'')}"></label></div>${ob(k)}`)}${photoBlock('ann')}<div class="act"><button class="btn ${S.v['ann.done']?'p':''} sm" data-act="donebtn" data-r="ann">${S.v['ann.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='cles')h=`<h2>Clés remises</h2>${dynList(S.kl,'kl',(k,o)=>{
  const special=['Émetteur','Clé magnétique'].includes(o.n);
  if(special){
    return `<div class="g"><label class="f" style="max-width:90px">Quantité<input type="number" min="0" max="999" inputmode="numeric" data-k="${k}q" value="${esc(S.v[k+'q']||'')}"></label><label class="f">État${sel(k+'s',SS)}</label></div><label class="f">Observations<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea></label>`;
  }
  return `<div class="g" style="grid-template-columns:90px 1fr;align-items:start"><label class="f">Quantité<input type="number" min="0" max="999" inputmode="numeric" data-k="${k}q" value="${esc(S.v[k+'q']||'')}"></label><label class="f">Observations<textarea class="ob" rows="1" data-k="${k}b" placeholder="Observations">${esc(S.v[k+'b']||'')}</textarea></label></div>`;
})}<p><b>Total clés : <span id="tot">${total()}</span></b></p><h3>Observations générales</h3>${ob('clesg')}${photoBlock('cles')}<div class="act"><button class="btn ${S.v['cles.done']?'p':''} sm" data-act="donebtn" data-r="cles">${S.v['cles.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='net')h=`<h2>Nettoyage général</h2><div class="row">${['Bon','Moyen','Médiocre'].map(o=>chip('net',o,o)).join('')}</div>${ob('netg')}<div class="act"><button class="btn ${S.v['net.done']?'p':''} sm" data-act="donebtn" data-r="net">${S.v['net.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='chif'){h=renderChif()}
  else if(T==='cat'){h=renderCat()}
  else if(T==='cmp'){
    const list=compareList();
    const counts={deg:0,better:0,same:0,diff:0};
    list.forEach(x=>counts[x.status]++);
    const shown=list.filter(x=>cmpShowAll||x.status!=='same');
    let total=0;
    const rows=shown.map(x=>{
      const lab=x.status==='deg'?'Dégradation':x.status==='better'?'Amélioration':x.status==='diff'?'Écart':'Identique';
      let extra='';
      if(x.status==='deg'){
        const ik=x.sk+'imp',ck=x.sk+'cout',imp=!!S.v[ik];
        if(imp)total+=parseFloat(S.v[ck])||0;
        extra=`<div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:6px;width:auto"><input type="checkbox" data-act="impchk" data-k="${ik}" ${imp?'checked':''}> Imputable au locataire</label><label class="f" style="width:140px">Coût estimé (€)<input type="number" min="0" step="0.01" inputmode="decimal" data-k="${ck}" value="${esc(S.v[ck]||'')}"></label></div>`;
      }
      const flagBadges=`${x.flag1?'<span class="badge deg">1 · À réparer</span>':''}${x.flag2?'<span class="badge deg">2 · À nettoyer</span>':''}${x.trchDiff>0?'<span class="badge deg">TrCh +'+x.trchDiff+'</span>':''}`;
      const bv=(S.baseline&&S.baseline.v)||{};
      const obsIn=x.obsKey?(bv[x.obsKey]||''):'';
      const obsOut=x.obsKey?(S.v[x.obsKey]||''):'';
      let obs='';
      if(obsIn||obsOut){
        obs='<div class="g" style="margin-top:6px">';
        obs+=`<label class="f">Obs. entrée<textarea disabled rows="2" style="resize:none;min-height:38px">${esc(obsIn||'—')}</textarea></label>`;
        obs+=`<label class="f">Obs. sortie<textarea disabled rows="2" style="resize:none;min-height:38px">${esc(obsOut||'—')}</textarea></label>`;
        obs+='</div>';
      }
      const trchRow=x.trchDiff>0?`<div class="g"><label class="f">TrCh entrée<input disabled value="${esc(String(x.trch1??0))}"></label><label class="f">TrCh sortie<input disabled value="${esc(String(x.trch2??0))}"></label><label class="f">Écart TrCh<input disabled value="+${esc(String(x.trchDiff))}"></label></div>`:'';
      return `<div class="it"><div class="hd"><b>${esc(x.roomLabel)} — ${esc(x.name)}</b><span class="badge ${x.status}">${lab}</span>${flagBadges}</div><div class="g"><label class="f">Entrée<input disabled value="${esc(x.s1||'—')}"></label><label class="f">Sortie<input disabled value="${esc(x.s2||'—')}"></label></div>${trchRow}${extra}${obs}</div>`;
    }).join('');
    h=`<h2>Comparatif entrée / sortie</h2>
    ${idBlock()}
    <div class="sum"><span class="sc" style="background:#fbe4e6">${counts.deg} dégradé(s)</span><span class="sc" style="background:#e8f5ec">${counts.better} amélioré(s)/nettoyé(s)</span><span class="sc" style="background:#eef1f2">${counts.same+counts.diff} identique(s)</span></div>
    <div class="act"><button class="btn sm" data-act="cmpToggle">${cmpShowAll?'Afficher seulement les écarts':'Afficher tout'}</button><button class="btn sm" data-act="cmpCheckAll">Cocher tout</button><label class="btn sm">Comparer avec un autre fichier<input type="file" accept="application/json" hidden id="cmpFile"></label><button class="btn d sm" data-act="cmpClear">Effacer la référence</button></div>
    ${rows||'<p class="lg">Aucun écart à afficher.</p>'}
    <h3 class="strong">Total imputable au locataire : ${total.toFixed(2).replace('.',',')} €</h3>
    <div class="act"><button class="btn p sm" data-act="expDecompte">Exporter le décompte</button><button class="btn p sm" data-act="goChif">Ouvrir le chiffrage →</button></div>
    <p class="lg">Coche « Imputable au locataire » sur chaque poste à reprendre dans le chiffrage. Les écarts TrCh (trous de chevilles) apparaissent automatiquement.</p>`;
  }
  else if(T==='inv')h=`<h2>Inventaire du mobilier</h2><div class="g">${fld(['ive','Entrée',['Établissement','Contrôle']])}${fld(['ivs','Sortie',['Établissement','Contrôle']])}</div><datalist id="dp">${S.rooms.map(r=>`<option value="${esc(r.n)}">`).join('')}</datalist><datalist id="dd">${DD.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>${S.iv.map(ivRow).join('')}<div class="act"><button class="btn p sm" data-act="addiv">Ajouter un objet</button></div>${photoBlock('inv','Photos mobilier')}<div class="act"><button class="btn ${S.v['inv.done']?'p':''} sm" data-act="donebtn" data-r="inv">${S.v['inv.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  else if(T==='sig'){
    const sO=S.v.sensS&&!S.v.sensE,eO=S.v.sensE&&!S.v.sensS;
    const blk=(k,l,defaultName,repKey)=>{
      const locked=!!S.v[k+'lock'];
      const nameVal=S.v[k+'n']??defaultName??'';
      const adrFld=k==='sgX'?`<label class="f">Adresse postale<input data-k="${k}adr" value="${esc(S.v[k+'adr']||'485, chemin Thomas Garbies 06610 La Gaude')}"></label><label class="f">N° SIRET<input data-k="${k}siret" value="${esc(S.v[k+'siret']||'518 242 540 000 46')}"></label>`:'';
      const finFld=k==='sgX'?`<label class="f">Heure de fin<input data-k="heurefin" type="time" value="${esc(S.v.heurefin||'')}"></label>`:'';
      let repFld='';
      if(repKey){
        const rep=S.v[repKey]||'';
        repFld=rep?`<div class="lg" style="margin:2px 0 8px">Représentant(s) : <strong>${esc(rep)}</strong></div>`:`<label class="f">Représentant(s)<input data-k="${repKey}" value="${esc(S.v[repKey]||'')}" placeholder="Si société / association"></label>`;
      }
      return `<div class="it"><div class="hd"><b>${esc(l)}</b></div><label class="f">Nom<input data-k="${k}n" value="${esc(nameVal)}"></label>${repFld}${adrFld}<div class="lg" style="margin:8px 0 4px;font-weight:600">Signature</div><canvas class="sg${locked?' locked':''}" data-k="${k}"${locked?' style="pointer-events:none"':''}></canvas><div class="act">${locked?`<span class="lg">✓ Signature validée</span><button class="btn sm" data-act="unlock" data-k="${k}">Modifier</button>`:`<button class="btn sm" data-act="clr" data-k="${k}">Effacer</button><button class="btn p sm" data-act="lock" data-k="${k}">Valider la signature</button>`}</div>${finFld}</div>`;
    };
    h=`<h2>Signatures</h2>`;
    // Locataires sortants (principal + extras)
    if(!eO){
      h+=blk('sgS','Locataire sortant / représentant',S.v.sor||'','sorrep');
      (S.locS||[]).forEach((o,i)=>{
        const p='locS'+o.id+'.';
        h+=blk('sgSx'+o.id,'Locataire sortant '+(i+2)+' / représentant',S.v[p+'n']||'',p+'rep');
      });
    }
    if(S.v.sensS)h+=`<div class="it"><div class="hd"><b>Commentaire / date d’entrée</b></div><div class="g">${fld(['dent','Date d’entrée dans le logement','date'])}</div><label class="f">Commentaire du locataire<textarea rows="4" data-k="com">${esc(S.v.com||'')}</textarea></label></div>`;
    // Locataires entrants (principal + extras)
    if(!sO){
      h+=blk('sgE','Locataire entrant / représentant',S.v.ent||'','entrep');
      (S.locE||[]).forEach((o,i)=>{
        const p='locE'+o.id+'.';
        h+=blk('sgEx'+o.id,'Locataire entrant '+(i+2)+' / représentant',S.v[p+'n']||'',p+'rep');
      });
    }
    h+=blk('sgP','Propriétaire',S.v.client||'','clientrep');
    h+=blk('sgX','Expert EDL 06 IMMO',S.v.sgXn||'ARMANA Frédéric','');
    h+=`<div class="act done-act"><button class="btn ${S.v['sig.done']?'p':''} sm done-btn" data-act="donebtn" data-r="sig">${S.v['sig.done']?'✓ Section terminée':'Marquer comme terminée'}</button></div>`;
  }
  else{
    const r=S.rooms.find(x=>x.id===T);if(!r){S.tab='gen';return render()}
    h=`<label class="f">Nom de la pièce<input data-rn="${r.id}" value="${esc(r.n)}"></label>`;
    if(r.t==='balcon')h+=`<label class="f">Pièce associée${sel(r.id+'.assoc',S.rooms.filter(x=>x.id!==r.id).map(x=>x.n))}</label>`;
    h+=`<p class="lg">NV non vérifié · NF neuf · BE bon état · EU état d’usage · ME mauvais état · HS hors service ${isSortant()?'· 1 à changer/réparer · 2 à nettoyer':''}</p>`;
    h+=roomItems(r);
    if(r.t!=='sdb'&&r.t!=='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    if(r.t==='sdb')h+=san(r.id)+wcCard(r.id);
    if(r.t==='wc'){
      h+=wcCard(r.id);
      h+=sanItem('wcs'+r.id+'.','Lave-main',SC_LAV,'',r.id);
      (S.san[r.id]||[]).forEach(eid=>{h+=sanItem('sn'+r.id+'.x'+eid+'.','Lave-main',SC_LAV,`<button class="mini d" data-act="delsan" data-r="${r.id}" data-id="${eid}" title="Retirer">×</button>`,r.id)});
    }
    if(r.t==='sdb'||r.t==='wc')h+=`<div class="act"><input id="xn" placeholder="Nouvelle ligne (ex. Rosier, Store…)" style="flex:1"><button class="btn sm" data-act="addx" data-r="${r.id}">Ajouter une ligne</button></div>`;
    h+=photoBlock(r.id);
    h+=`<div class="act"><button class="btn ${S.v[r.id+'.done']?'p':''} sm" data-act="donebtn" data-r="${r.id}">${S.v[r.id+'.done']?'✓ Pièce terminée':'Marquer la pièce comme terminée'}</button></div>`;
    h+=`<h3>Ajouter une pièce</h3><div class="act"><select id="nt" style="width:auto">${Object.entries(TPL).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('')}</select><button class="btn sm" data-act="add">Ajouter</button><button class="btn d sm" data-act="del" data-r="${r.id}">Supprimer cette pièce</button></div>`;
  }
  a.innerHTML=h;
  a.querySelectorAll('textarea.ob').forEach(grow);
  if(T==='sig')sigInit();
}
document.addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');if(tb){S.tab=tb.dataset.tab;render();scrollTo(0,0);save();return}
  const b=e.target.closest('.c');
  if(b && !b.dataset.act){const k=b.dataset.k;
    if(b.dataset.t){S.v[k]=!S.v[k];b.classList.toggle('on',!!S.v[k]);if(k==='sensE'||k==='sensS')render()}
    else if(b.dataset.multi==='1'||MULTI_KEYS.has(k)){
      // Sélection multiple : bascule la valeur dans un tableau
      let arr=multiVal(k);
      const v=b.dataset.v;
      if(arr.includes(v))arr=arr.filter(x=>x!==v);
      else arr=[...arr,v];
      S.v[k]=arr.length?arr:undefined;
      b.parentElement.querySelectorAll('.c[data-v]').forEach(x=>x.classList.toggle('on',arr.includes(x.dataset.v)));
      if(S.tab==='equi'){render();save();return}
      save();return}
    else{const v=b.dataset.v;S.v[k]=S.v[k]===v?'':v;b.parentElement.querySelectorAll('.c[data-v]').forEach(x=>x.classList.toggle('on',S.v[k]===x.dataset.v));if(k==='meub'){const opts=SOUSTYPES[S.v.meub]||[];if(!opts.includes(S.v.sousType))delete S.v.sousType;render();save();return}
      // Re-render equipments tab when conditional chips change
      const equiCond=['chfType','chfEnergie','chfEntretien','chfRamonage','ecsType','ecsMode','ecsEntretien','daaf','secItems','incItems','netItems'];
      if(equiCond.includes(k)&&S.tab==='equi'){render();save();return}}
    save();return}
  const a=e.target.closest('[data-act]');if(!a)return;const d=a.dataset;
  if(d.act==='add'){const t=$('#nt').value,n=S.rooms.filter(r=>r.t===t).length+1;const r={id:'r'+Date.now(),n:TPL[t].l.split(' (')[0]+(n>1?' '+n:''),t};S.rooms.push(r);S.tab=r.id;render();save()}
  if(d.act==='del'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer la suppression';return}
    S.rooms=S.rooms.filter(r=>r.id!==d.r);delete S.ph[d.r];delete S.x[d.r];S.tab='gen';render();save();savePh()}
  if(d.act==='addcp'){S.cp.push({id:'c'+Date.now(),t:$('#nc').value});render();save()}
  if(d.act==='delcp'){S.cp=S.cp.filter(c=>c.id!==d.r);render();save()}
  if(d.act==='dupcp'){const i=S.cp.findIndex(c=>c.id===d.r);S.cp.splice(i+1,0,{id:'c'+Date.now(),t:S.cp[i].t});render();save()}
  if(d.act==='addx'){const n=$('#xn').value.trim();if(!n)return msg('Saisis un nom de ligne');(S.x[d.r]=S.x[d.r]||[]).push({id:uid(),n});render();save()}
  if(d.act==='dup'){const room=S.rooms.find(x=>x.id===d.r),def=TPL[room.t]&&TPL[room.t].i.find(x=>x[0]===d.b);
    const nw={id:uid(),n:d.b,o:def?def[1]:null,c:def?def[2]:null,k:def?def[3]:null,base:def?d.b:null,dup:def?def[4]:null,cond:def?def[5]:null,o2:def?def[6]:null};
    (S.x[d.r]=S.x[d.r]||[]).push(nw);render();save()}
  if(d.act==='delx'){S.x[d.r]=(S.x[d.r]||[]).filter(x=>x.id!==d.id);render();save()}
  if(d.act==='donebtn'){S.v[d.r+'.done']=!S.v[d.r+'.done'];render();save()}
  if(d.act==='addiv'){const l=S.iv[S.iv.length-1],id='i'+Date.now();S.iv.push({id});if(l)S.v['iv'+id+'p']=S.v['iv'+l.id+'p'];S.v['iv'+id+'n']='1';render();save()}
  if(d.act==='dupsan'){(S.san[d.r]=S.san[d.r]||[]).push(uid());render();save()}
  if(d.act==='delsan'){S.san[d.r]=(S.san[d.r]||[]).filter(x=>x!==d.id);render();save()}
  if(d.act==='dupwc'){(S.x[d.r]=S.x[d.r]||[]).push({id:uid(),n:'WC'});render();save()}
  if(d.act==='deliv'){S.iv=S.iv.filter(r=>r.id!==d.r);delete S.ph['iv'+d.r];render();save();savePh()}
  if(d.act==='addan'){S.an.push({id:'a'+Date.now(),n:'Élément'});render();save()}
  if(d.act==='delan'){S.an=S.an.filter(o=>o.id!==d.r);render();save()}
  if(d.act==='dupan'){const i=S.an.findIndex(o=>o.id===d.r);S.an.splice(i+1,0,{id:'a'+Date.now(),n:S.an[i].n});render();save()}
  if(d.act==='addkl'){S.kl.push({id:'k'+Date.now(),n:''});render();save()}
  if(d.act==='delkl'){S.kl=S.kl.filter(o=>o.id!==d.r);render();save()}
  if(d.act==='dupkl'){const i=S.kl.findIndex(o=>o.id===d.r);S.kl.splice(i+1,0,{id:'k'+Date.now(),n:S.kl[i].n});render();save()}
  if(d.act==='rmph'){
    S.ph[d.r].splice(+d.i,1);
    const el=document.getElementById('phs-'+d.r)||$('#phs');if(el)el.innerHTML=phView(d.r);
    const stEl=document.getElementById('ph-stats-'+d.r);if(stEl)stEl.textContent=phStats().label;
    savePh();
    msg('Photo supprimée ('+phStats().label+')');
  }
  if(d.act==='saveph'){const list=S.ph[d.r]||[];const data=list[+d.i];if(data)savePhotoToDevice(data,'EDL_'+(S.v.rdv||'')+'_'+(d.r)+'_'+(+d.i+1)+'.jpg');return}
  if(d.act==='clr'){delete S.v[d.k];delete S.v[d.k+'ts'];save();sigInit()}
  if(d.act==='lock'){if(!S.v[d.k]){msg('Signe d’abord avant de valider');return}S.v[d.k+'lock']=true;S.v[d.k+'ts']=new Date().toISOString();if(d.k==='sgX'){const now=new Date();S.v.heurefin=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')}save();render()}
  if(d.act==='unlock'){delete S.v[d.k+'lock'];delete S.v[d.k+'ts'];save();render()}
  if(d.act==='cmpToggle'){cmpShowAll=!cmpShowAll;render()}
  if(d.act==='cmpCheckAll'){
    const list=compareList().filter(x=>x.status==='deg');
    const allChecked=list.length&&list.every(x=>S.v[x.sk+'imp']);
    list.forEach(x=>{S.v[x.sk+'imp']=!allChecked});
    render();save();return;
  }
  if(d.act==='cmpClear'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer l’effacement';return}S.baseline=null;S.tab='gen';render();save()}
  if(d.act==='expDecompte'){exportDecompte()}
  if(d.act==='goChif'){S.tab='chif';chifAutoFill();return}
  if(d.act==='chifAuto'){chifAutoFill();return}
  if(d.act==='chifRecalc'){chifRecalc();render();save();return}
  if(d.act==='chifClear'){if(a.dataset.ok!=='1'){a.dataset.ok='1';a.textContent='Confirmer l’effacement';return}S.chif={rooms:[],nextRoomId:1,nextLineId:1};render();save();return}
  if(d.act==='chifAddRoom'){ensureChif();const n=prompt('Nom de la pièce :','');if(!n||!n.trim())return;S.chif.rooms.push({id:S.chif.nextRoomId++,name:n.trim(),lines:[]});render();save();return}
  if(d.act==='chifDelRoom'){ensureChif();S.chif.rooms=S.chif.rooms.filter(r=>String(r.id)!==String(d.r));render();save();return}
  if(d.act==='chifAddLine'||d.act==='chifAddLineIn'){ensureChif();let room=d.r?S.chif.rooms.find(r=>String(r.id)===String(d.r)):S.chif.rooms[S.chif.rooms.length-1];if(!room){room={id:S.chif.nextRoomId++,name:'Divers',lines:[]};S.chif.rooms.push(room)}room.lines.push({id:S.chif.nextLineId++,lib:'Intervention libre',qty:1,unit:'u',prix:0,etat:'BE',coef:1,typeT:1,grille:null,srcName:'',srcObs:'',suggestions:[]});render();save();return}
  if(d.act==='chifDelLine'){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(d.r));if(room)room.lines=room.lines.filter(l=>String(l.id)!==String(d.id));render();save();return}
  if(d.act==='chifPick'){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(d.r));const line=room&&room.lines.find(l=>String(l.id)===String(d.id));if(!line||!line.suggestions)return;const item=line.suggestions[+d.si];if(!item)return;line.grille=item;line.lib=item.lib;line.prix=item.prix;line.unit=item.unit||'u';line.coef=computeCoef(item,line.etat,line.typeT);render();save();return}
  if(d.act==='chifAddFromCat'){ensureChif();const item=GRILLE[+d.gi];if(!item)return;let room=S.chif.rooms[S.chif.rooms.length-1];if(!room){room={id:S.chif.nextRoomId++,name:'Divers',lines:[]};S.chif.rooms.push(room)}const typeT=item.V!=null?2:1;room.lines.push({id:S.chif.nextLineId++,lib:item.lib,qty:1,unit:item.unit||'u',prix:item.prix||0,etat:'BE',coef:computeCoef(item,'BE',typeT),typeT,grille:item,srcName:'',srcObs:'',suggestions:[]});render();save();return}
  if(d.act==='chifExport'){chifExportDoc();return}
  if(d.act==='chifPrint'){const raw=chifBuildDoc();const body=raw.replace(/^[\s\S]*?<body>/i,'').replace(/<\/body>[\s\S]*$/i,'');$('#recap').innerHTML=body;$('#recap').classList.add('show');$('#rcls').style.display='block';scrollTo(0,0);return}
  if(d.act==='catAdd'){
    const cats0=catCategories();
    const defaultCat=cats0[0]||'Divers';
    GRILLE.push({cat:defaultCat,lib:'Nouveau poste',prix:0,unit:'u',V:null,F:null,A:null,R:null,DQPR:null,VT:null});
    catEdit=GRILLE.length-1;catQ='Nouveau poste';catCat='';saveGrille();render();return}
  if(d.act==='catEdit'){catEdit=+d.i;render();scrollTo(0,0);return}
  if(d.act==='catEditClose'){catEdit=-1;render();return}
  if(d.act==='catSave'){
    if(catEdit<0||!GRILLE[catEdit])return;
    const box=document.querySelectorAll('[data-catedit]');
    const g=GRILLE[catEdit];
    let catVal='',catNew='';
    box.forEach(el=>{
      const k=el.dataset.catedit;let v=el.value;
      if(k==='cat')catVal=v;
      else if(k==='catNew')catNew=v;
      else if(k==='prix')g.prix=parseFloat(v)||0;
      else if(k==='V'||k==='F'||k==='A'||k==='R'||k==='DQPR'||k==='VT')g[k]=(v===''||v==null)?null:(parseFloat(v));
      else if(k==='lib'||k==='unit')g[k]=v;
    });
    if(catVal==='__new__'){
      const name=(catNew||'').trim().replace(/\s+/g,' ');
      if(!name){msg('Indique le nom de la nouvelle catégorie');return}
      const existing=catCategories().find(c=>c.toLowerCase()===name.toLowerCase());
      g.cat=existing||name;
    } else {
      g.cat=catVal;
    }
    saveGrille();catEdit=-1;render();return}
  if(d.act==='catDel'){
    const i=+d.i;
    if(!GRILLE[i])return;
    if(!confirm('Supprimer « '+(GRILLE[i].lib||'')+' » ?'))return;
    GRILLE.splice(i,1);catEdit=-1;saveGrille();render();return}
  if(d.act==='catExport'){
    const name='catalogue-grille-'+new Date().toISOString().slice(0,10)+'.json';
    const data=JSON.stringify(GRILLE,null,2);
    const a=document.createElement('a');a.href='data:application/json,'+encodeURIComponent(data);a.download=name;a.click();
    msg('Catalogue exporté');return}
  if(d.act==='catReset'){
    if(!confirm('Revenir à la grille de base 2026 ? Tes modifications locales seront effacées.'))return;
    localStorage.removeItem('edl1grille');loadGrille();catEdit=-1;catQ='';catCat='';render();msg('Grille de base restaurée');return}


  if(d.act==='copy'){const val=S.v[d.src]||'';if(!val)return;
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(val).then(()=>msg('Copié')).catch(()=>msg('Copie impossible'));
    else msg('Copie non disponible sur ce navigateur')}
  if(d.act==='impCancel'){pendingImport=null;hideModal()}
  if(d.act==='impAsis'){applyImport(pendingImport,null);pendingImport=null;hideModal()}
  if(d.act==='impSortie'){applyImport(pendingImport,'sortie');pendingImport=null;hideModal()}
  if(d.act==='impEntreeKeep'){applyImport(pendingImport,'entree',true);pendingImport=null;hideModal()}
  if(d.act==='impEntreeClear'){applyImport(pendingImport,'entree',false);pendingImport=null;hideModal()}
  if(d.act==='modalcancel'){window._modalOk=null;hideModal();return}
  if(d.act==='modalExpJson'){window._modalOk=null;hideModal();if(typeof doExportJson==='function')doExportJson();return}
  if(d.act==='modalok'){const fn=window._modalOk;window._modalOk=null;hideModal();if(fn)fn();return}
  if(d.act==='showrep'){S.v['_show_'+d.k]=true;render();save();return}
  if(d.act==='duploc'){
    const id=uid();
    if(d.side==='E'){(S.locE=S.locE||[]).push({id});}
    else{(S.locS=S.locS||[]).push({id});}
    render();save();return;
  }
  if(d.act==='delloc'){
    if(d.side==='E')S.locE=(S.locE||[]).filter(x=>x.id!==d.id);
    else S.locS=(S.locS||[]).filter(x=>x.id!==d.id);
    render();save();return;
  }
  if(d.act==='cliAdd'){CLIENTS.push({id:uid(),num:'',statut:'',name:'',email:'',phone:'',adr:'',cp:'',ville:'',rep:''});S.v['_cliEdit']=CLIENTS[CLIENTS.length-1].id;saveClients();render();return}
  if(d.act==='cliFromEdl'){
    const c=clientFromEDL();
    if(!c.name&&!c.email&&!c.phone&&!c.num){msg('Aucun client renseigné dans l’EDL');return}
    const existing=CLIENTS.find(x=>x.name&&c.name&&x.name.toLowerCase()===c.name.toLowerCase());
    if(existing){Object.assign(existing,{num:c.num||existing.num,statut:c.statut||existing.statut,email:c.email||existing.email,phone:c.phone||existing.phone,adr:c.adr||existing.adr,cp:c.cp||existing.cp,ville:c.ville||existing.ville,rep:c.rep||existing.rep});msg('Client mis à jour dans le répertoire')}
    else{CLIENTS.push(c);msg('Client ajouté au répertoire')}
    saveClients();render();return;
  }
  if(d.act==='cliUse'){const c=CLIENTS.find(x=>x.id===d.id);if(c){applyClientToEDL(c);S.tab='gen';render();}return}
  if(d.act==='cliEdit'){S.v['_cliEdit']=S.v['_cliEdit']===d.id?'':d.id;render();return}
  if(d.act==='cliDel'){CLIENTS=CLIENTS.filter(x=>x.id!==d.id);saveClients();render();return}
  if(d.act==='cliPickUse'){const id=$('#cliPick')&&$('#cliPick').value;const c=CLIENTS.find(x=>x.id===id);if(!c){msg('Choisis un client');return}applyClientToEDL(c);S.tab='gen';render();return}
  if(d.act==='cliPickUseGen'){const id=$('#cliPickGen')&&$('#cliPickGen').value;const c=CLIENTS.find(x=>x.id===id);if(!c){msg('Choisis un client');return}applyClientToEDL(c);render();return}
  if(d.act==='libSave'){
    const name=($('#libName')&&$('#libName').value||'').trim();
    if(name)S.v._libName=name;
    saveToLib(name);render();return;
  }
  if(d.act==='libLoad'){
    const e=EDL_LIB.find(x=>x.id===d.id);
    if(!e||!e.data){msg('Sauvegarde introuvable');return}
    if(!applySnapshot(e.data)){msg('Sauvegarde illisible');return}
    S.v._libName=e.name||'';
    S.v._libId=e.id;
    msg('EDL ouvert : '+(e.name||''));
    render();return;
  }
  if(d.act==='libUpdate'){
    const name=($('#libName')&&$('#libName').value||'').trim();
    if(name)S.v._libName=name;
    if(updateLibEntry(d.id))msg('Sauvegarde mise à jour');
    else msg('Mise à jour impossible');
    render();return;
  }
  if(d.act==='libDel'){
    EDL_LIB=EDL_LIB.filter(x=>x.id!==d.id);
    try{saveLib()}catch(e){}
    render();return;
  }
  if(d.act==='libShareCloud'){shareJsonToCloud();return}
  if(d.act==='libCloudLink'){ensureCloudDir(true).then(()=>render());return}
  if(d.act==='libCloudSync'){syncToCloudFolder();return}
  if(d.act==='libCloudList'){
    listCloudFiles().then(files=>{
      const box=$('#cloudList');
      if(!box)return;
      if(!files.length){box.innerHTML='<p class="lg">Aucun fichier .json dans ce dossier.</p>';return}
      box.innerHTML='<div class="act" style="flex-direction:column;align-items:stretch">'+files.slice(0,40).map((f,i)=>
        `<button class="btn sm" data-act="libCloudOpen" data-i="${i}">${esc(f.name)}</button>`
      ).join('')+'</div>';
      box._cloudFiles=files;
    });
    return;
  }
  if(d.act==='libCloudOpen'){
    const box=$('#cloudList');
    const files=box&&box._cloudFiles;
    const f=files&&files[+d.i];
    if(!f){msg('Fichier introuvable');return}
    importFromCloudFile(f.handle);return;
  }
  if(d.act==='gotoCli'){S.tab='cli';render();return}
});
function onIn(e){
  const t=e.target;
  if(t.classList.contains('ob'))grow(t);
  if(t.dataset.rn){const r=S.rooms.find(x=>x.id===t.dataset.rn);r.n=t.value;save();return}
  if(t.dataset.nmid){const arr=t.dataset.nmtag==='an'?S.an:S.kl,o=arr.find(x=>x.id===t.dataset.nmid);if(o)o.n=t.value;save();return}
  if(t.dataset.iname&&t.dataset.ikey){
    const p=t.dataset.iname,key=t.dataset.ikey,k=p+'.'+key;
    if(key.charAt(0)==='e'){
      const ex=(S.x[p]||[]).find(x=>x.id===key);
      if(ex)ex.n=t.value;
    }else{
      S.v[k+'nm']=t.value;
    }
    save();return;
  }
  if(t.dataset.cpname){const c=S.cp.find(x=>x.id===t.dataset.cpname);if(c)c.t=t.value;save();return}
  if(t.dataset.cli&&t.dataset.cf){
    const c=CLIENTS.find(x=>x.id===t.dataset.cli);
    if(c){c[t.dataset.cf]=t.value;saveClients();}
    return;
  }
  if(t.dataset.chifroom){ensureChif();const room=S.chif.rooms.find(r=>String(r.id)===String(t.dataset.chifroom));if(room)room.name=t.value;save();return}
  if(t.dataset.chifline){ensureChif();const parts=t.dataset.chifline.split('.');const rid=parts[0],lid=parts[1],field=parts[2];const room=S.chif.rooms.find(r=>String(r.id)===String(rid));const line=room&&room.lines.find(l=>String(l.id)===String(lid));if(!line)return;
    if(field==='qty'||field==='prix'||field==='coef')line[field]=parseFloat(t.value)||0;
    else if(field==='typeT'){line.typeT=parseInt(t.value)||1;line.coef=computeCoef(line.grille,line.etat,line.typeT)}
    else if(field==='etat'){line.etat=t.value;line.coef=computeCoef(line.grille,line.etat,line.typeT)}
    else if(field==='lib'){
      line.lib=t.value;
      // Recherche live dans le catalogue → nouvelles suggestions cliquables
      const hits=searchCatalogByQuery(t.value,10);
      line.suggestions=hits;
      // Si correspondance exacte, associer le poste (prix/coef) sans écraser la frappe
      const exact=hits.find(g=>g.lib.toLowerCase()===t.value.toLowerCase().trim());
      if(exact){
        line.grille=exact;line.prix=exact.prix;line.unit=exact.unit||'u';
        line.coef=computeCoef(exact,line.etat,line.typeT);
      }
      save();
      renderLineSuggestions(rid,lid);
      return;
    }
    else line[field]=t.value;
    save();
    if(field==='typeT'||field==='etat')render();
    return}
  if(t.dataset.chifsearch){chifSearchCatalog(t.value);return}
  if(t.dataset.catsearch){
    catQ=t.value;
    clearTimeout(window._catT);
    window._catT=setTimeout(()=>{
      const pos=t.selectionStart;
      render();
      const el=document.getElementById('catSearch');
      if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(e){}}
    },200);
    return}
  if(t.dataset.catcat){catCat=t.value;render();return}
  if(t.dataset.catedit){return}
  if(t.dataset.k&&!t.classList.contains('c')){
    S.v[t.dataset.k]=t.value;
    if(t.dataset.k==='date'||t.dataset.k==='clientNum'){
      if(autoFillRdv()&&t.dataset.k==='date'){
        const rdvEl=document.querySelector('input[data-k="rdv"]');
        if(rdvEl)rdvEl.value=S.v.rdv||'';
      }
    }
    save();const o=$('#tot');if(o)o.textContent=total()
  }
}
document.addEventListener('input',onIn);
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='libFileImp'){
    const f=t.files&&t.files[0];if(!f)return;
    try{
      const j=JSON.parse(await f.text());
      if(!applySnapshot(j)){msg('Fichier invalide');t.value='';return}
      const nPh=Object.values(S.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
      msg('EDL ouvert depuis '+f.name+(nPh?' — '+nPh+' photo(s)':''));
      render();
    }catch(err){console.error(err);msg('Fichier illisible')}
    t.value='';
    return;
  }
  if(t.dataset.sel){
    const wrap=t.closest('.selwrap');
    const other=wrap&&wrap.querySelector('.selother');
    if(t.value==='__other__'){
      if(other){other.style.display='block';other.focus();S.v[t.dataset.k]=other.value||'';}
    }else{
      if(other){other.style.display='none';other.value='';}
      S.v[t.dataset.k]=t.value;
    }
    save();return;
  }
  if(t.classList.contains('selother')){
    S.v[t.dataset.k]=t.value;save();return;
  }
  if(t.tagName==='SELECT'&&t.dataset.cli&&t.dataset.cf){
    const c=CLIENTS.find(x=>x.id===t.dataset.cli);
    if(c){c[t.dataset.cf]=t.value;saveClients();}
    return;
  }
  if(t.tagName==='SELECT'&&t.dataset.k){
    S.v[t.dataset.k]=t.value;save();
    const equiCondSel=['chfType','chfEnergie','chfEntretien','chfRamonage','ecsType','ecsMode','ecsEntretien','daaf','secItems','incItems','netItems','sousType','meub'];
    if(t.dataset.k==='sousType'||t.dataset.k==='meub'||(S.tab==='equi'&&equiCondSel.includes(t.dataset.k)))render();
    return;
  }
  if(t.dataset.catSelect!=null||t.getAttribute('data-cat-select')!=null){
    const wrap=document.getElementById('catNewWrap');
    if(wrap)wrap.style.display=t.value==='__new__'?'':'none';
    if(t.value==='__new__'){const inp=wrap&&wrap.querySelector('input');if(inp)inp.focus()}
    return}
  if(t.dataset.rn)tabs();
  if(t.id==='catImp'){const f=t.files[0];if(!f)return;
    (async()=>{
      try{
        const j=JSON.parse(await f.text());
        if(!Array.isArray(j)||!j.length)throw new Error('bad');
        if(!j.every(x=>x&&typeof x.lib==='string'))throw new Error('shape');
        GRILLE=j.map(x=>({
          cat:x.cat||'Divers',lib:x.lib,prix:+x.prix||0,unit:x.unit||'u',
          V:x.V!=null?+x.V:null,F:x.F!=null?+x.F:null,A:x.A!=null?+x.A:null,R:x.R!=null?+x.R:null,
          DQPR:x.DQPR!=null?+x.DQPR:null,VT:x.VT!=null?+x.VT:null
        }));
        saveGrille();catEdit=-1;render();msg('Catalogue importé ('+GRILLE.length+' postes)');
      }catch(e){msg('Fichier catalogue invalide')}
      t.value='';
    })();return}
  if(t.id==='cmpFile'){const f=t.files[0];if(!f)return;
    try{const j=JSON.parse(await f.text());
      if(!isObj(j))throw new Error('bad shape');
      S.baseline=clone({v:isObj(j.v)?j.v:{},rooms:Array.isArray(j.rooms)&&j.rooms.length?j.rooms:S.rooms,x:isObj(j.x)?j.x:{},san:isObj(j.san)?j.san:{},iv:Array.isArray(j.iv)?j.iv:[],kl:Array.isArray(j.kl)&&j.kl.length?j.kl:S.kl});
      render();save();msg('Référence chargée');
    }catch(x){msg('Fichier invalide ou illisible')}
    t.value='';return}
  if(t.dataset.act==='impchk'){S.v[t.dataset.k]=t.checked;save();render();return}
  if(t.dataset.ph){const id=t.dataset.ph;S.ph[id]=S.ph[id]||[];
    const fromCamera=!!t.hasAttribute('capture');
    let lastData=null,added=0,failed=0;
    msg('Compression des photos…');
    for(const f of t.files){
      try{const data=await shrink(f);S.ph[id].push(data);lastData=data;added++}
      catch(x){failed++;console.warn('shrink',x)}
    }
    const el=document.getElementById('phs-'+id)||$('#phs');if(el)el.innerHTML=phView(id);
    // Rafraîchir le bandeau stats s’il est affiché dans le bloc
    const stEl=document.getElementById('ph-stats-'+id);if(stEl)stEl.textContent=phStats().label;
    savePh();t.value='';
    const h=storageHealth();
    if(failed&&!added)msg('Photo illisible');
    else if(h.level==='hard')msg(h.msg);
    else if(h.level==='warn')msg((added>1?added+' photos ajoutées. ':'Photo ajoutée. ')+h.msg);
    else msg(added>1?(added+' photos ajoutées ('+phStats().label+')'):('Photo ajoutée ('+phStats().label+')')+(failed?' · '+failed+' échec(s)':''));
    // Après capture caméra : proposer d’enregistrer dans la galerie
    if(fromCamera&&lastData){
      setTimeout(()=>savePhotoToDevice(lastData,'EDL_'+(S.v.rdv||'photo')+'_'+id+'_'+S.ph[id].length+'.jpg'),300);
    }
  }
  else{onIn(e);if(t.tagName==='SELECT'&&/o$/.test(t.dataset.k||''))render()}
});
async function shrink(f){
  // Compression P0 : max PH_MAX_EDGE px, JPEG PH_JPEG_Q, fallback FileReader si createImageBitmap indisponible
  const drawToDataUrl=(bmp)=>{
    const edge=Math.max(bmp.width,bmp.height);
    const s=edge>PH_MAX_EDGE?(PH_MAX_EDGE/edge):1;
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(bmp.width*s));
    c.height=Math.max(1,Math.round(bmp.height*s));
    const ctx=c.getContext('2d');
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(bmp,0,0,c.width,c.height);
    if(typeof bmp.close==='function')try{bmp.close()}catch(e){}
    return c.toDataURL('image/jpeg',PH_JPEG_Q);
  };
  try{
    if(typeof createImageBitmap==='function'){
      const bmp=await createImageBitmap(f);
      return drawToDataUrl(bmp);
    }
  }catch(e){console.warn('createImageBitmap',e)}
  // Fallback FileReader + Image
  const dataUrl=await new Promise((resolve,reject)=>{
    const fr=new FileReader();
    fr.onload=()=>resolve(fr.result);
    fr.onerror=()=>reject(fr.error||new Error('FileReader'));
    fr.readAsDataURL(f);
  });
  const img=await new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error('Image decode'));
    im.src=dataUrl;
  });
  return drawToDataUrl(img);
}
function sigInit(){
  document.querySelectorAll('canvas.sg').forEach(c=>{
    const k=c.dataset.k,x=c.getContext('2d');c.width=c.clientWidth*2;c.height=c.clientHeight*2;
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.lineWidth=4;x.lineCap='round';x.strokeStyle='#000';
    if(S.v[k]){const im=new Image();im.onload=()=>x.drawImage(im,0,0,c.width,c.height);im.src=S.v[k]}
    if(S.v[k+'lock'])return;
    let on=false;const p=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
    c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);const[a,b]=p(e);x.beginPath();x.moveTo(a,b)};
    c.onpointermove=e=>{if(!on)return;const[a,b]=p(e);x.lineTo(a,b);x.stroke()};
    c.onpointerup=()=>{if(!on)return;on=false;S.v[k]=c.toDataURL('image/png');save()};
  });
}
const STCLR={NV:'#eef1f2',NF:'#e6f2fa',BE:'#e8f5ec',EU:'#fdf3e2',ME:'#fbe9e0',HS:'#fbe4e6'};
const STL={NV:'Non vérifié',NF:'Neuf',BE:'Bon état',EU:'État d’usage',ME:'Mauvais état',HS:'Hors service'};
function fmtDate(d){
  if(!d)return '';
  if(/^\d{2}\/\d{2}\/\d{4}$/.test(d))return d;
  const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return m[3]+'/'+m[2]+'/'+m[1];
  return d;
}
function recap(){
  const cnt={r1:0,r2:0};const tick=s=>{if(s)cnt[s]=(cnt[s]||0)+1};
  const row=(a,b)=>b?`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`:'';
  const rowS=(a,b,s)=>b?`<tr style="background:${STCLR[s]||''}"><td>${esc(a)}</td><td>${esc(b)}</td></tr>`:'';
  const fmtVal=val=>{if(Array.isArray(val))return val.join(' · ');return val||''};
  const tbl=G=>G.map(([t,f])=>`<h2>${esc(t)}</h2><table>${f.map(([k,l,typ])=>row(l,typ==='date'?fmtDate(S.v[k]):fmtVal(S.v[k]))).join('')}</table>`).join('');
  const typ=[S.v.sensE&&'Entrant',S.v.sensS&&'Sortant'].filter(Boolean).join(' + ')||'—';
  const repRows=[S.v.clientrep&&row('Représentant(s) client',S.v.clientrep),S.v.entrep&&row('Représentant(s) locataire entrant',S.v.entrep),S.v.sorrep&&row('Représentant(s) locataire sortant',S.v.sorrep)].filter(Boolean).join('');
  let extraLoc='';
  (S.locE||[]).forEach((o,i)=>{const p='locE'+o.id+'.';const parts=[S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],S.v[p+'rep']&&('Rep. : '+S.v[p+'rep'])].filter(Boolean);if(parts.length)extraLoc+=row('Locataire entrant '+(i+2),parts.join(' · '));});
  (S.locS||[]).forEach((o,i)=>{const p='locS'+o.id+'.';const parts=[S.v[p+'n'],S.v[p+'em'],S.v[p+'te'],S.v[p+'nadr'],S.v[p+'ncp'],S.v[p+'nville'],S.v[p+'rep']&&('Rep. : '+S.v[p+'rep'])].filter(Boolean);if(parts.length)extraLoc+=row('Locataire sortant '+(i+2),parts.join(' · '));});
  let h=`<div class="hdband"><div class="hdrow"><img class="hdlogo" src="${LOGO_SRC}" alt="EDL 06 IMMO"><div class="hdtext"><span class="brand">EDL 06 IMMO</span><span class="sub">Constat d’état des lieux</span><span class="subname">Frédéric ARMANA</span><span class="subsiren">N° SIREN 518 242 540</span></div></div></div><table>${row('Type d’état des lieux',typ)}</table>${tbl(GEN)}${(repRows||extraLoc)?`<table>${repRows}${extraLoc}</table>`:''}<h2>Compteurs</h2><table>${S.cp.map(c=>{const k='cp'+c.id,l=MT[c.t];const parts=[S.v[k+'svc'],S.v[k+'a']&&(l[0]+' : '+S.v[k+'a']),l[1]&&S.v[k+'b']&&(l[1]+' : '+S.v[k+'b']),S.v[k+'obs']&&('Obs. : '+S.v[k+'obs'])].filter(Boolean);return row(c.t+(S.v[k+'n']?' n° '+S.v[k+'n']:'')+(S.v[k+'e']?' ('+S.v[k+'e']+')':''),parts.join(' — '))}).join('')}</table>${(S.ph.cpt||[]).map(d=>`<img src="${d}">`).join('')}${tbl(CPT)}${(S.ph.equi||[]).map(d=>`<img src="${d}">`).join('')}`;
  const line=(p,key,def)=>{const [n,o,cn,chk,dp,cond]=def,k=p+'.'+key,s=S.v[k+'s'],b=S.v[k+'b'];
    const ty=[S.v[k+'o'],S.v[k+'o2'],...(cn||[]).map((c,j)=>S.v[k+'c'+j]?c+' '+S.v[k+'c'+j]:''),...(chk||[]).map((c,j)=>S.v[k+'x'+j]?c:''),cond&&S.v[k+'cc']?cond.label+' '+S.v[k+'cc']:''].filter(Boolean).join(', ');
    if(!(s||b||ty||S.v[k+'t']||S.v[k+'1']||S.v[k+'2']))return '';
    tick(s);if(S.v[k+'1'])cnt.r1++;if(S.v[k+'2'])cnt.r2++;
    return `<tr style="background:${STCLR[s]||''}"><td>${esc(n)}</td><td>${esc(ty)}</td><td>${esc(s||'')}</td><td>${esc(S.v[k+'t']||'')}</td><td>${S.v[k+'1']?'×':''}</td><td>${S.v[k+'2']?'×':''}</td><td>${esc(b||'')}</td></tr>`};
  const th='<tr><th>Élément</th><th>Détail</th><th>État</th><th>TrCh</th><th>1</th><th>2</th><th>Observations</th></tr>';
  const sanRowGen=(k,n)=>{const s=S.v[k+'s'];tick(s);return rowS(n,[S.v[k+'r'],s,...SC.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),S.v[k+'b']].filter(Boolean).join(' · '),s)};
  const snr=id=>SN.map((n,i)=>sanRowGen('sn'+id+'.'+i+'.',n)).join('')+(S.san[id]||[]).map(eid=>sanRowGen('sn'+id+'.x'+eid+'.','Lavabo')).join('');
  const wcr=id=>{const k='wcg'+id+'.';WCF.forEach((c,j)=>tick(S.v[k+j]));return row('WC',[...WCF.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),S.v[k+'b']].filter(Boolean).join(' · '))};
  const lavR=id=>{const k='wcs'+id+'.',s=S.v[k+'s'];tick(s);return rowS('Lave-main',[S.v[k+'r'],s,...SC_LAV.map((c,j)=>S.v[k+j]&&c+' '+S.v[k+j]),S.v[k+'b']].filter(Boolean).join(' · '),s)};
  S.rooms.filter(r=>S.v[r.id+'.done']).forEach(r=>{const ex=S.x[r.id]||[];
    h+=`<h2>${esc(r.n)}</h2><table>${th}${r.t==='wc'?wcr(r.id)+lavR(r.id):''}${TPL[r.t].i.map((x,i)=>line(r.id,'t'+i,x)+ex.filter(e=>e.base===x[0]).map(e=>line(r.id,e.id,[e.n,e.o,e.c,e.k])).join('')).join('')}${ex.filter(e=>!e.base).map(e=>line(r.id,e.id,[e.n,e.o,e.c,e.k])).join('')}</table>${r.t==='sdb'?`<table>${snr(r.id)}</table>`:''}${(S.ph[r.id]||[]).map(d=>`<img src="${d}">`).join('')}`});
  if(S.iv.length&&S.v['inv.done'])h+=`<h2>Inventaire du mobilier</h2><p>Entrée : ${esc(S.v.ive||'')} — Sortie : ${esc(S.v.ivs||'')}</p><table><tr><th>Pièce</th><th>Description</th><th>Nbre</th><th>État</th><th>Aspect</th><th>Observations</th><th>1</th><th>2</th></tr>${S.iv.map(r=>{const k='iv'+r.id;tick(S.v[k+'s']);if(S.v[k+'1'])cnt.r1++;if(S.v[k+'2'])cnt.r2++;return `<tr style="background:${STCLR[S.v[k+'s']]||''}">${['p','d','n','s','a','b'].map(x=>`<td>${esc(S.v[k+x]||'')}</td>`).join('')}<td>${S.v[k+'1']?'×':''}</td><td>${S.v[k+'2']?'×':''}</td></tr>`}).join('')}</table>${S.iv.map(r=>(S.ph['iv'+r.id]||[]).map(d=>`<img src="${d}">`).join('')).join('')}${(S.ph.inv||[]).map(d=>`<img src="${d}">`).join('')}`;
  if(S.v['ann.done'])h+=`<h2>Annexes</h2><table>${S.an.map(o=>{const k='an'+o.id+'.';return row(o.n+(S.v[k+'num']?' n° '+S.v[k+'num']:''),[S.v[k+'p']&&'porte '+S.v[k+'p'],S.v[k+'s']&&'serrure '+S.v[k+'s'],S.v[k+'m']&&'à vider '+S.v[k+'m'],S.v[k+'b']].filter(Boolean).join(' · '))}).join('')}</table>${(S.ph.ann||[]).map(d=>`<img src="${d}">`).join('')}`;
  if(S.v['cles.done'])h+=`<h2>Clés</h2><table>${S.kl.map(o=>{const k='kl'+o.id+'.';return row(o.n||'Clé',[S.v[k+'q']&&('qté '+S.v[k+'q']),S.v[k+'s'],S.v[k+'b']].filter(Boolean).join(' · '))}).join('')}${row('Total',String(total()))}${row('Observations générales',S.v.clesgb)}</table>${(S.ph.cles||[]).map(d=>`<img src="${d}">`).join('')}`;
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
    TrCh : Trous de Chevilles<br>TDH : Traces D’Habitation<br>TDHP : Traces D’Habitation Prononcées<br>DDE : Dégât Des Eaux<br>
    1 = à réparer ou changer · 2 = à nettoyer</p>`;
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
function buildDoc(){
  const h=recap();
  return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>État des lieux — EDL 06 IMMO</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}body{font:14px/1.4 system-ui,sans-serif;margin:20px;color:#17252d;max-width:900px}table{border-collapse:separate;border-spacing:0 6px;width:100%;margin:6px 0 16px;font-size:13px}td,th{border:1px solid #e2e6e8;padding:7px 9px;text-align:left;vertical-align:top}tr td:first-child,tr th:first-child{border-radius:8px 0 0 8px}tr td:last-child,tr th:last-child{border-radius:0 8px 8px 0}th{background:#eef3f5;font-weight:600}h2{margin:20px 0 4px;font-size:17px}img{max-width:280px;max-height:280px;width:auto;height:auto;object-fit:contain;margin:3px;border-radius:6px}.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:16px 18px;margin-bottom:14px;position:relative;min-height:96px}.hdband .hdrow{position:relative;display:block}.hdband .hdlogo{position:absolute;left:0;top:50%;transform:translateY(-50%);width:88px;height:88px;object-fit:contain;background:#fff;border-radius:12px;padding:5px;z-index:1}.hdband .hdtext{text-align:center;padding:4px 96px}.hdband .brand{font-weight:800;font-size:26px;letter-spacing:.06em;display:block}.hdband .sub{font-size:13px;opacity:.9;display:block}.hdband .subname{font-size:15px;font-weight:600;display:block;margin-top:8px}.hdband .subsiren{font-size:13px;opacity:.9;display:block;margin-top:2px}.sum{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}.sc{font-size:12px;padding:5px 10px;border-radius:20px;color:#333;font-weight:500}@media print{body{margin:8mm}}</style><body>'+h;
}
function safeFilePart(s){return String(s||'').trim().replace(/[\\/:*?"<>|]+/g,'_').replace(/\s+/g,' ').trim()}
function docName(ext='html'){
  const rdv=safeFilePart(S.v.rdv);
  const base=rdv?(rdv+'-EDL'):('EDL_'+(S.v.date||new Date().toISOString().slice(0,10)));
  return base+'.'+ext;
}
function defaultLibName(){
  const rdv=safeFilePart(S.v.rdv);
  const rest=[S.v.adr,S.v.date].filter(Boolean).join(' — ');
  if(rdv)return rdv+'-EDL'+(rest?' _ '+rest:'');
  return rest||'';
}
const doExportHtml=async()=>{
  await prepHash();const doc=buildDoc(),name=docName('html');DOC_HASH=null;
  try{const d=window.claude&&await claude.use('downloads');
    if(d){await d.save({filename:name,data:doc});return}}catch(e){if(e&&e.code==='declined')return}
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
};
/** Export PDF via impression navigateur (fiable) — html2pdf/html2canvas donnait des pages blanches. */
async function openPrintPdf(){
  // Nouvel onglet ouvert tout de suite (geste utilisateur) ; le contenu est écrit après le calcul de l’empreinte
  const w=window.open('','_blank');
  await prepHash();
  const html=buildDoc();DOC_HASH=null;
  if(w){
    w.document.open();
    w.document.write(html);
    w.document.close();
    const tryPrint=()=>{try{w.focus();w.print()}catch(e){}};
    // Attendre images
    const imgs=[...w.document.images];
    if(!imgs.length){setTimeout(tryPrint,200)}
    else{
      let left=imgs.length;
      const done=()=>{left--;if(left<=0)setTimeout(tryPrint,150)};
      imgs.forEach(img=>{if(img.complete)done();else{img.onload=done;img.onerror=done}});
      setTimeout(tryPrint,4000);
    }
    msg('Dans la boîte d’impression : destination « Enregistrer au format PDF »');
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
  setTimeout(run,400);
  msg('Choisis « Enregistrer au format PDF », puis ferme l’aperçu');
  // Retirer l’iframe après impression
  let cleaned=false;
  const cleanup=()=>{if(cleaned)return;cleaned=true;try{frame.remove()}catch(e){}setTimeout(()=>remindJson(),400)};
  frame.contentWindow.onafterprint=cleanup;
  setTimeout(cleanup,120000);
}
const doExportPdf=async()=>{await openPrintPdf()};
$('#exp').onclick=()=>confirmIfIncomplete('exporter en PDF',doExportPdf);
$('#exphtml').onclick=()=>confirmIfIncomplete('exporter en HTML',doExportHtml);
/* ---- Horodatage et empreinte numérique (SHA-256) ---- */
let DOC_HASH=null;
function canonPayload(o){const j=o||S;return JSON.stringify({v:j.v,rooms:j.rooms,cp:j.cp,x:j.x,iv:j.iv,an:j.an,kl:j.kl,ph:j.ph||{},san:j.san,locE:j.locE,locS:j.locS,baseline:j.baseline,chif:j.chif})}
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
  const payload={v:S.v,rooms:S.rooms,cp:S.cp,x:S.x,iv:S.iv,an:S.an,kl:S.kl,ph:S.ph||{},san:S.san,locE:S.locE,locS:S.locS,baseline:S.baseline,chif:S.chif};
  const data=JSON.stringify(payload);
  const nPh=Object.values(payload.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
  try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:name,data});markJsonExported();msg('JSON exporté'+(nPh?' ('+nPh+' photo(s))':''));return}}catch(e){}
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
function isObj(x){return x&&typeof x==='object'&&!Array.isArray(x)}
function applyImport(j,mode,keepStates){
  if(!isObj(j)){msg('Fichier invalide : ce n’est pas un EDL exporté par cette app');return}
  const rooms=Array.isArray(j.rooms)&&j.rooms.length?j.rooms:S.rooms;
  const cp=Array.isArray(j.cp)&&j.cp.length?j.cp:S.cp;
  const iv=Array.isArray(j.iv)?j.iv:[];
  const an=Array.isArray(j.an)&&j.an.length?j.an:S.an;
  const kl=Array.isArray(j.kl)&&j.kl.length?j.kl:S.kl;
  const v=isObj(j.v)?j.v:{};
  const x=isObj(j.x)?j.x:{};
  const san=isObj(j.san)?j.san:{};
  const ph=isObj(j.ph)?j.ph:{};
  const locE=Array.isArray(j.locE)?j.locE:[];
  const locS=Array.isArray(j.locS)?j.locS:[];
  try{
    const newBaseline=mode==='sortie'?clone({v,rooms,x,san,iv,kl,locE,locS}):(isObj(j.baseline)?clone(j.baseline):null);
    S.v=v;S.rooms=rooms;S.cp=cp;S.x=x;S.iv=iv;S.san=san;S.an=an;S.kl=kl;
    // Photos : copie défensive (ne jamais perdre les photos du JSON)
    try{
      if(isObj(ph)){
        S.ph=(typeof structuredClone==='function')?structuredClone(ph):JSON.parse(JSON.stringify(ph));
      }else if(j.ph&&typeof j.ph==='object'){
        S.ph=(typeof structuredClone==='function')?structuredClone(j.ph):JSON.parse(JSON.stringify(j.ph));
      }else{S.ph={}}
    }catch(ePh){
      console.warn('clone photos',ePh);
      // Dernier recours : référence directe (mieux que perdre les photos)
      S.ph=isObj(ph)?ph:(isObj(j.ph)?j.ph:{});
    }
    S.locE=locE;S.locS=locS;
    S.baseline=newBaseline;S.chif=isObj(j.chif)?j.chif:null;
    if(mode==='sortie'){
      S.v.sensS=true;delete S.v.sensE;
      if(S.v.ent)S.v.sor=S.v.ent;if(S.v.entem)S.v.sorem=S.v.entem;if(S.v.entte)S.v.sorte=S.v.entte;
      if(S.v.entrep)S.v.sorrep=S.v.entrep;
      delete S.v.ent;delete S.v.entem;delete S.v.entte;delete S.v.entrep;
      S.locS=(S.locE||[]).map(o=>{
        const p='locE'+o.id+'.',np='locS'+o.id+'.';
        if(S.v[p+'n'])S.v[np+'n']=S.v[p+'n'];
        if(S.v[p+'em'])S.v[np+'em']=S.v[p+'em'];
        if(S.v[p+'te'])S.v[np+'te']=S.v[p+'te'];
        if(S.v[p+'rep'])S.v[np+'rep']=S.v[p+'rep'];
        delete S.v[p+'n'];delete S.v[p+'em'];delete S.v[p+'te'];delete S.v[p+'rep'];
        return {id:o.id};
      });
      S.locE=[];
      S.ph={};
      const clearSig=k=>{delete S.v[k];delete S.v[k+'lock'];delete S.v[k+'ts'];delete S.v[k+'n']};
      SIG.forEach(([k])=>clearSig(k));
      Object.keys(S.v).forEach(k=>{if(/^sgS|^sgE/.test(k)&&k.includes('x'))delete S.v[k]});
      S.rooms.forEach(r=>{delete S.v[r.id+'.done']});
      if(!S.v.dent&&S.v.date)S.v.dent=S.v.date;
      delete S.v.rdv;delete S.v.date;delete S.v.heure;delete S.v.heurefin;delete S.v.com;
      delete S.v['gen.done'];delete S.v['cpt.done'];delete S.v['equi.done'];delete S.v['inv.done'];delete S.v['ann.done'];delete S.v['cles.done'];delete S.v['net.done'];delete S.v['sig.done'];
    }
    if(mode==='entree'){
      // Préparer une entrée : conserve le bien / client / structure
      S.v.sensE=true;delete S.v.sensS;
      ['ent','entem','entte','entrep','sor','sorem','sorte','sorrep','nadr','ncp','nville'].forEach(k=>delete S.v[k]);
      S.locE=[];S.locS=[];
      S.ph={};
      SIG.forEach(([k])=>{delete S.v[k];delete S.v[k+'lock'];delete S.v[k+'ts'];if(k!=='sgX')delete S.v[k+'n']});
      Object.keys(S.v).forEach(k=>{if(/^(sgSx|sgEx)/.test(k))delete S.v[k]});
      if(!keepStates){
        // Effacer les états et observations des pièces
        const roomIds=new Set(S.rooms.map(r=>r.id));
        Object.keys(S.v).forEach(k=>{
          const rid=k.split('.')[0];
          if(roomIds.has(rid)||k.startsWith('sn')||k.startsWith('wcs')||k.startsWith('wcg'))delete S.v[k];
          if(/\.done$/.test(k))delete S.v[k];
        });
        S.x={};S.san={};S.iv=[];
      }else{
        // Conserver états/observations, seulement décocher « terminé »
        Object.keys(S.v).forEach(k=>{if(/\.done$/.test(k))delete S.v[k]});
      }
      S.baseline=null;S.chif=null;
      delete S.v.rdv;delete S.v.date;delete S.v.heure;delete S.v.heurefin;delete S.v.dent;delete S.v.com;
      delete S.v.net;delete S.v.netgb;
      // Compteurs : garder n°/emplacement, vider index et état
      (S.cp||[]).forEach(c=>{const k='cp'+c.id;delete S.v[k+'a'];delete S.v[k+'b'];delete S.v[k+'svc'];delete S.v[k+'obs']});
    }
    S.tab='gen';
    try{save()}catch(e){console.warn(e)}
    try{savePh()}catch(e){console.warn(e)}
    render();
    const nPh=Object.values(S.ph||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
    const baseMsg=mode==='sortie'?'Repris pour la sortie — photos effacées (volontaire), relis chaque pièce'
      :mode==='entree'?(keepStates?'Préparé pour l’entrée — états conservés, photos effacées':'Préparé pour l’entrée — états et photos effacés')
      :('EDL rouvert'+(nPh?' — '+nPh+' photo(s) restaurée(s)':' — aucune photo dans ce fichier'));
    msg(baseMsg);
  }catch(e){
    console.error(e);
    msg('Import impossible — fichier illisible ou incompatible');
  }
}
async function exportDecompte(){
  const list=compareList().filter(x=>x.status==='deg'&&S.v[x.sk+'imp']);
  if(!list.length){msg('Aucune dégradation imputable à exporter');return}
  let total=0;
  const rows=list.map(x=>{const c=parseFloat(S.v[x.sk+'cout'])||0;total+=c;
    const bv=(S.baseline&&S.baseline.v)||{};
    const oi=x.obsKey?(bv[x.obsKey]||''):'';
    const oo=x.obsKey?(S.v[x.obsKey]||''):'';
    const obsCell=[oi&&('Entrée : '+oi),oo&&('Sortie : '+oo)].filter(Boolean).join(' | ');
    return `<tr><td>${esc(x.roomLabel)}</td><td>${esc(x.name)}</td><td>${esc(x.s1||'—')}</td><td>${esc(x.s2||'—')}</td><td>${esc(obsCell)}</td><td style="text-align:right">${c.toFixed(2)} €</td></tr>`;
  }).join('');
  const h=`<div class="hdband" style="display:flex;align-items:center;gap:16px"><img src="${LOGO_SRC}" alt="EDL 06 IMMO" style="width:72px;height:72px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;flex:none"><div><span class="brand">EDL 06 IMMO</span><span class="sub">Décompte de retenue sur dépôt de garantie</span></div></div>
    <table><tr><th>Bien</th><td>${esc(S.v.adr||'')}</td></tr><tr><th>Locataire sortant</th><td>${esc(S.v.sor||'')}</td></tr><tr><th>N° RDV</th><td>${esc(S.v.rdv||'')}</td></tr><tr><th>Date</th><td>${esc(S.v.date||'')}</td></tr></table>
    <table><tr><th>Pièce</th><th>Élément</th><th>État entrée</th><th>État sortie</th><th>Observations</th><th>Coût</th></tr>${rows}</table>
    <h2>Total retenu : ${total.toFixed(2).replace('.',',')} €</h2>`;
  const name=(S.v.rdv?safeFilePart(S.v.rdv)+'-EDL-':'')+'Décompte.html';
  const doc='<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Décompte — EDL 06 IMMO</title><style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{font:14px/1.4 system-ui,sans-serif;margin:20px;color:#17252d;max-width:900px}table{border-collapse:separate;border-spacing:0 6px;width:100%;margin:6px 0 16px;font-size:13px}td,th{border:1px solid #e2e6e8;padding:7px 9px;text-align:left;vertical-align:top}th{background:#eef3f5;font-weight:600}.hdband{background:#0e6d8c;color:#fff;border-radius:12px;padding:18px 22px;margin-bottom:14px}.hdband .brand{font-weight:800;font-size:22px;letter-spacing:.06em;display:block}.hdband .sub{font-size:13px;opacity:.9}</style><body>'+h;
  try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:name,data:doc});return}}catch(e){if(e&&e.code==='declined')return}
  const blob=new Blob([doc],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
}
$('#imp').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{pendingImport=JSON.parse(await f.text())}catch(x){msg('Fichier illisible');e.target.value='';return}
  showModal(`<h3 class="strong">Que veux-tu faire de ce fichier ?</h3>
    <p class="lg">Choisis selon l’usage de cet EDL.</p>
    <div class="act" style="flex-direction:column;align-items:stretch">
      <button class="btn p sm" data-act="impSortie">Préparer la sortie<br><span style="font-weight:400;font-size:12px">Locataire entrant → sortant, photos et signatures effacées, N° RDV/date/heure vidés</span></button>
      <button class="btn p sm" data-act="impEntreeKeep">Préparer l’entrée — conserver les états<br><span style="font-weight:400;font-size:12px">Conserve le bien, le client, les états et observations des pièces ; efface locataires, photos et signatures</span></button>
      <button class="btn p sm" data-act="impEntreeClear">Préparer l’entrée — effacer les états<br><span style="font-weight:400;font-size:12px">Conserve le bien et le client ; efface états, observations, locataires, photos et signatures</span></button>
      <button class="btn sm" data-act="impAsis">Modifier cet EDL tel quel<br><span style="font-weight:400;font-size:12px">Rien n’est modifié, y compris photos et signatures</span></button>
      <button class="btn d sm" data-act="impCancel">Annuler</button>
    </div>`);
  e.target.value='';
};
$('#qb').innerHTML=QB.map(x=>`<button>${esc(x)}</button>`).join('');
$('#qb').addEventListener('pointerdown',e=>e.preventDefault());
$('#qb').addEventListener('click',e=>{const b=e.target.closest('button'),t=document.activeElement;if(!b||!t||!t.classList.contains('ob'))return;
  const v=t.value,p=t.selectionStart??v.length,s=(v&&!/[\s\/(]$/.test(v.slice(0,p))?' ':'')+b.textContent;
  t.setRangeText(s,p,t.selectionEnd??p,'end');S.v[t.dataset.k]=t.value;grow(t);save()});
document.addEventListener('focusin',e=>{$('#qb').style.display=e.target.classList&&e.target.classList.contains('ob')?'flex':'none'});

// ===== Pré-remplissage automatique depuis les paramètres d'URL (Jotform) =====
(function prefillFromURL() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;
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
  } catch(e) { console.error('Erreur prefillFromURL', e); }
})();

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
function a11yEnhance(root){
  a11yFields(root);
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

render();
