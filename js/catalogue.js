/* EDL 06 IMMO — catalogue enrichi : postes supplémentaires, packs, synonymes et moteur de recherche.
   Prix TTC calculés sur les taux de la grille existante : main-d'œuvre artisan 43,56 €/h,
   nettoyage 28,08 €/h (+ fournitures moyennes TTC). Estimations à ajuster dans « Catalogue ». */
const CAT_VER=2;
const CAT_PLUS=[
{"cat":"Nettoyage","lib":"Nettoyage split climatisation - unité intérieure (filtres, façade, grilles)","prix":40.1,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"clim climatiseur climatisation entretien split pac pompe a chaleur"},
{"cat":"Nettoyage","lib":"Nettoyage split climatisation - groupe extérieur (ailettes, carter)","prix":45.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"clim climatiseur climatisation split groupe exterieur condenseur"},
{"cat":"Nettoyage","lib":"Nettoyage des filtres de climatisation / split (les filtres)","prix":7.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"clim climatiseur split filtre"},
{"cat":"Nettoyage","lib":"Nettoyage plafonnier / luminaire (globe, vasque, dépoussiérage)","prix":8.92,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"luminaire eclairage lampe globe vasque plafonnier"},
{"cat":"Nettoyage","lib":"Nettoyage suspension / lustre","prix":14.54,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"luminaire eclairage lampe lustre suspension"},
{"cat":"Nettoyage","lib":"Nettoyage applique murale / spot","prix":5.62,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"luminaire eclairage lampe applique spot"},
{"cat":"Nettoyage","lib":"Nettoyage radiateur / convecteur (dépoussiérage, dégraissage)","prix":11.73,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"chauffage radiateur convecteur"},
{"cat":"Nettoyage","lib":"Nettoyage sèche-serviette","prix":8.92,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"chauffage seche serviette radiateur"},
{"cat":"Nettoyage","lib":"Nettoyage hotte aspirante (extérieur + dégraissage filtres)","prix":31.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"hotte extracteur cuisine graisse"},
{"cat":"Nettoyage","lib":"Dégraissage filtre de hotte (filtre seul)","prix":15.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"hotte extracteur filtre graisse"},
{"cat":"Nettoyage","lib":"Nettoyage four (intérieur, grille, dégraissage)","prix":33.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine electromenager cuisson graisse"},
{"cat":"Nettoyage","lib":"Nettoyage plaques de cuisson (vitrocéramique, induction ou gaz)","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine cuisson plaque feux graisse"},
{"cat":"Nettoyage","lib":"Nettoyage réfrigérateur / congélateur (dégivrage, intérieur)","prix":30.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"frigo refrigerateur congelateur cuisine electromenager","rare":1},
{"cat":"Nettoyage","lib":"Nettoyage lave-vaisselle (filtre, joints, bras)","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine electromenager"},
{"cat":"Nettoyage","lib":"Nettoyage lave-linge (joint, bac à produits, filtre)","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"machine a laver electromenager"},
{"cat":"Nettoyage","lib":"Nettoyage micro-ondes","prix":8.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine electromenager","rare":1},
{"cat":"Nettoyage","lib":"Nettoyage meubles de cuisine (intérieur et extérieur, dégraissage)","prix":45.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine placard meuble haut bas graisse"},
{"cat":"Nettoyage","lib":"Nettoyage crédence et plan de travail (dégraissage)","prix":15.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine credence plan travail graisse"},
{"cat":"Nettoyage","lib":"Nettoyage évier et robinetterie (détartrage)","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cuisine evier calcaire tartre robinet"},
{"cat":"Nettoyage","lib":"Détartrage douche / pare-douche (parois, joints, receveur)","prix":32.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"salle de bain calcaire tartre douche paroi"},
{"cat":"Nettoyage","lib":"Détartrage baignoire","prix":25.06,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"salle de bain calcaire tartre"},
{"cat":"Nettoyage","lib":"Détartrage lavabo / vasque et robinetterie","prix":17.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"salle de bain calcaire tartre robinet mitigeur"},
{"cat":"Nettoyage","lib":"Détartrage WC (cuvette, réservoir, abattant)","prix":17.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"toilette calcaire tartre wc"},
{"cat":"Nettoyage","lib":"Nettoyage / traitement joints silicone noircis ou moisis","prix":24.06,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"moisissure champignon noir silicone joint"},
{"cat":"Nettoyage","lib":"Nettoyage faïence murale (au m²)","prix":6.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"carrelage mural salle de bain cuisine calcaire"},
{"cat":"Nettoyage","lib":"Nettoyage miroir","prix":3.31,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"glace"},
{"cat":"Nettoyage","lib":"Nettoyage bouche d'aération / VMC (dépoussiérage)","prix":7.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"ventilation vmc extraction aeration"},
{"cat":"Nettoyage","lib":"Nettoyage grille d'extraction et conduit visible VMC","prix":14.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"ventilation vmc extraction aeration"},
{"cat":"Nettoyage","lib":"Nettoyage interrupteurs et prises (dégraissage, par pièce)","prix":7.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"appareillage plaque prise"},
{"cat":"Nettoyage","lib":"Nettoyage porte et huisserie (dégraissage, par porte)","prix":8.92,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"menuiserie bloc porte"},
{"cat":"Nettoyage","lib":"Nettoyage plinthes (par pièce)","prix":7.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"plinthe"},
{"cat":"Nettoyage","lib":"Nettoyage placard / penderie (intérieur et extérieur, par élément)","prix":14.54,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"rangement armoire dressing"},
{"cat":"Nettoyage","lib":"Nettoyage fenêtre complète (vitres, cadre, rebords, 2 faces)","prix":11.73,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"vitre vitres vitrage"},
{"cat":"Nettoyage","lib":"Nettoyage baie vitrée / porte-fenêtre (2 faces)","prix":17.35,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"vitre vitres vitrage coulissante"},
{"cat":"Nettoyage","lib":"Nettoyage volet roulant / persiennes (lames, par volet)","prix":14.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"volet persienne"},
{"cat":"Nettoyage","lib":"Nettoyage balcon / terrasse <= 10 m² (sol, garde-corps)","prix":30.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"loggia exterieur"},
{"cat":"Nettoyage","lib":"Nettoyage balcon / terrasse > 10 m² (sol, garde-corps)","prix":59.16,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"loggia exterieur"},
{"cat":"Nettoyage","lib":"Nettoyage sol carrelé / sol dur (lavage, au m²)","prix":2.5,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"carrelage lavage sol"},
{"cat":"Nettoyage","lib":"Décapage sol encrassé / remise en état carrelage (au m²)","prix":8.02,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"carrelage decapage sol encrasse"},
{"cat":"Nettoyage","lib":"Shampouinage moquette / tapis (au m²)","prix":4.71,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"moquette tapis detachage tache"},
{"cat":"Nettoyage","lib":"Nettoyage canapé / matelas (injection-extraction)","prix":33.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"meuble literie tache shampouinage meuble"},
{"cat":"Nettoyage","lib":"Nettoyage cave / garage <= 15 m² (balayage, dépoussiérage)","prix":42.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"box local annexe"},
{"cat":"Nettoyage","lib":"Nettoyage cave / garage > 15 m²","prix":84.24,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"box local annexe"},
{"cat":"Nettoyage","lib":"Nettoyage terrasse / allée au nettoyeur haute pression (au m²)","prix":3.31,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"exterieur cour"},
{"cat":"Nettoyage","lib":"Dépoussiérage murs et plafonds / toiles d'araignées (par pièce)","prix":14.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"toile araignee poussiere"},
{"cat":"Nettoyage","lib":"Lessivage plafond (par pièce)","prix":56.16,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"plafond lavage taches nicotine"},
{"cat":"Nettoyage","lib":"Traitement des odeurs (tabac, animaux, cuisine) - désodorisation par pièce","prix":68.16,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"odeur odeurs tabac cigarette nicotine animaux fumee"},
{"cat":"Nettoyage","lib":"Nettoyage intensif logement très encrassé - supplément (par heure)","prix":28.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"sale encrasse supplement heure"},
{"cat":"Nettoyage","lib":"Évacuation de poubelles / sacs de déchets laissés dans le logement","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"dechets poubelle ordures"},
{"cat":"Taux Horaire","lib":"Nettoyage - taux horaire (1 heure)","prix":28.08,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"main d oeuvre nettoyage menage heure"},
{"cat":"Taux Horaire","lib":"Frais de déplacement artisan (forfait)","prix":33.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"deplacement intervention"},
{"cat":"Taux Horaire","lib":"Petites fournitures (visserie, chevilles, mastic) - forfait","prix":8.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"fourniture quincaillerie"},
{"cat":"Plomberie","lib":"Refaire joint silicone sanitaire - baignoire, douche, lavabo (au ml)","prix":14.57,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"ml","kw":"joint silicone mastic etancheite"},
{"cat":"Plomberie","lib":"Refaire joint silicone évier / plan de travail (forfait)","prix":23.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"joint silicone mastic etancheite cuisine"},
{"cat":"Plomberie","lib":"Remplacement flexible de raccordement (lavabo, évier, WC)","prix":24.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"flexible alimentation raccord fuite"},
{"cat":"Plomberie","lib":"Remplacement flexible de douche seul (1,50 m)","prix":18.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"douchette tuyau"},
{"cat":"Plomberie","lib":"Remplacement pommeau / douchette de douche","prix":22.89,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"douchette pomme"},
{"cat":"Plomberie","lib":"Remplacement mécanisme de chasse d'eau WC (flotteur + cloche)","prix":50.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"wc toilette chasse flotteur fuite reservoir"},
{"cat":"Plomberie","lib":"Remplacement joint de pipe / joint de cuvette WC","prix":42.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"wc toilette fuite"},
{"cat":"Plomberie","lib":"Remplacement réservoir de chasse WC complet (chasse dorsale)","prix":124.45,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"wc toilette chasse reservoir"},
{"cat":"Plomberie","lib":"Remplacement cartouche de mitigeur","prix":50.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"robinet mitigeur melangeur fuite goutte"},
{"cat":"Plomberie","lib":"Remplacement mitigeur évier avec douchette extractible","prix":103.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine robinet melangeur"},
{"cat":"Plomberie","lib":"Remplacement mousseur / aérateur de robinet","prix":7.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"robinet"},
{"cat":"Plomberie","lib":"Remplacement joint de robinet / de raccord (fuite)","prix":19.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"fuite goutte robinet"},
{"cat":"Plomberie","lib":"Remplacement bonde de lavabo (clic-clac)","prix":27.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"vidange lavabo vasque"},
{"cat":"Plomberie","lib":"Remplacement grille de siphon de sol / caniveau de douche","prix":36.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"douche evacuation siphon"},
{"cat":"Plomberie","lib":"Remplacement robinet d'arrêt machine à laver / lave-vaisselle","prix":29.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"vanne alimentation"},
{"cat":"Plomberie","lib":"Remplacement évacuation machine à laver (siphon + tuyau)","prix":36.14,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"siphon lave linge"},
{"cat":"Plomberie","lib":"Remplacement tuyauterie visible cuivre / PER (au ml)","prix":27.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"ml","kw":"canalisation tuyau fuite"},
{"cat":"Plomberie","lib":"Débouchage canalisation au furet manuel (évier, lavabo, douche, WC)","prix":65.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"bouchon evacuation bouche engorge"},
{"cat":"Plomberie","lib":"Débouchage canalisation au furet électrique / haute pression","prix":160.68,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"bouchon evacuation bouche engorge"},
{"cat":"Plomberie","lib":"Remplacement colonne de douche complète (barre, pommeau, mitigeur thermostatique)","prix":237.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"douche robinet"},
{"cat":"Plomberie","lib":"Remplacement paroi de douche fixe en verre","prix":257.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"pare douche paroi vitre"},
{"cat":"Plomberie","lib":"Remplacement porte de douche coulissante","prix":307.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"pare douche paroi vitre"},
{"cat":"Plomberie","lib":"Remplacement joint de pare-douche / de paroi (le jeu)","prix":33.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"joint pare douche paroi etancheite"},
{"cat":"Plomberie","lib":"Remplacement porte-serviette / barre de salle de bain","prix":32.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"accessoire sdb salle de bain"},
{"cat":"Plomberie","lib":"Remplacement dérouleur papier WC / porte-brosse WC","prix":18.89,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"wc toilette accessoire"},
{"cat":"Plomberie","lib":"Remplacement porte-savon / porte-verre / patère de salle de bain","prix":20.89,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"accessoire sdb salle de bain crochet"},
{"cat":"Plomberie","lib":"Remplacement meuble vasque salle de bain 60 cm (hors vasque)","prix":267.12,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"meuble lavabo placard sous lavabo"},
{"cat":"Plomberie","lib":"Remplacement trappe de visite / tablier de baignoire","prix":39.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"baignoire habillage"},
{"cat":"Plomberie","lib":"Remplacement groupe de sécurité de chauffe-eau","prix":78.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ballon cumulus chauffe eau"},
{"cat":"Plomberie","lib":"Remplacement résistance de chauffe-eau électrique","prix":132.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ballon cumulus chauffe eau","rare":1},
{"cat":"Plomberie","lib":"Remplacement thermostat de chauffe-eau électrique","prix":73.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ballon cumulus chauffe eau"},
{"cat":"Plomberie","lib":"Vidange et détartrage de chauffe-eau","prix":75.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"ballon cumulus entretien calcaire"},
{"cat":"Plomberie","lib":"Réparation / reprise d'émail de baignoire ou lavabo (retouche)","prix":85.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"email eclat baignoire lavabo ebrechure"},
{"cat":"Electricité","lib":"Remplacement plafonnier / luminaire de plafond (fourniture + pose)","prix":46.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"luminaire eclairage lampe globe"},
{"cat":"Electricité","lib":"Pose ou dépose d'un luminaire fourni (sans fourniture)","prix":17.42,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"luminaire eclairage lampe plafonnier applique suspension"},
{"cat":"Electricité","lib":"Remplacement applique murale (fourniture + pose)","prix":41.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"luminaire eclairage lampe"},
{"cat":"Electricité","lib":"Remplacement spot encastrable LED (par spot)","prix":29.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"eclairage luminaire plafond"},
{"cat":"Electricité","lib":"Remplacement suspension / lustre (fourniture + pose)","prix":72.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"luminaire eclairage lampe"},
{"cat":"Electricité","lib":"Remplacement globe / vasque / diffuseur de luminaire","prix":20.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"luminaire plafonnier casse"},
{"cat":"Electricité","lib":"Remplacement tube néon / tube LED (le tube)","prix":20.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"neon eclairage reglette"},
{"cat":"Electricité","lib":"Remplacement transformateur / driver de spots","prix":41.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"eclairage spot led"},
{"cat":"Electricité","lib":"Remplacement interrupteur simple, double ou va-et-vient (mécanisme + plaque)","prix":23.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage lumiere"},
{"cat":"Electricité","lib":"Remplacement prise de courant 2P+T (mécanisme + plaque)","prix":23.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage prise electrique"},
{"cat":"Electricité","lib":"Remplacement plaque de finition seule (interrupteur / prise)","prix":7.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage enjoliveur cache"},
{"cat":"Electricité","lib":"Remplacement prise spécialisée 20 A / 32 A (cuisson, four)","prix":58.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage cuisine plaque"},
{"cat":"Electricité","lib":"Remplacement variateur de lumière","prix":46.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage"},
{"cat":"Electricité","lib":"Remplacement détecteur de présence / minuterie","prix":62.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage eclairage"},
{"cat":"Electricité","lib":"Remplacement prise extérieure étanche IP44","prix":52.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"appareillage balcon terrasse"},
{"cat":"Electricité","lib":"Mise en sécurité de fils électriques dénudés (domino + capuchon)","prix":24.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"fils nus fil dénudé cable douille dcl plafond"},
{"cat":"Electricité","lib":"Remplacement disjoncteur divisionnaire (16 / 20 / 32 A)","prix":57.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tableau electrique fusible"},
{"cat":"Electricité","lib":"Remplacement interrupteur / disjoncteur différentiel 30 mA","prix":113.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tableau electrique"},
{"cat":"Electricité","lib":"Remplacement plastron / cache de tableau électrique","prix":27.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tableau electrique"},
{"cat":"Electricité","lib":"Remplacement tableau électrique 2 rangées équipé (hors mise en conformité)","prix":798.48,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tableau electrique disjoncteur","rare":1},
{"cat":"Electricité","lib":"Remplacement platine de rue interphone / visiophone","prix":237.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"interphone digicode parlophone","rare":1},
{"cat":"Electricité","lib":"Remplacement clavier digicode / lecteur de badge","prix":267.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"interphone digicode portail","rare":1},
{"cat":"Electricité","lib":"Remplacement détecteur de monoxyde de carbone / de gaz","prix":62.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"detecteur co securite"},
{"cat":"Electricité","lib":"Remplacement horloge / contacteur jour-nuit","prix":88.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tableau chauffe eau"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement télécommande de climatisation (split)","prix":48.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim split climatiseur"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement filtre de split / climatiseur (par filtre)","prix":25.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim climatisation"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement unité intérieure de split mural (hors groupe extérieur)","prix":580.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim climatiseur climatisation","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement climatisation split mural monosplit 2,5 kW complet (fourniture + pose)","prix":1761.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim climatiseur climatisation pompe a chaleur pac","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Recherche de fuite et recharge de fluide frigorigène (forfait)","prix":177.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim climatisation","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement évacuation de condensats de climatisation (tuyau / pompe)","prix":68.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"clim climatisation eau"},
{"cat":"Chauffage - Clim - VMC","lib":"Purge de radiateur (le radiateur)","prix":10.89,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"chauffage radiateur air"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement robinet thermostatique de radiateur","prix":62.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chauffage radiateur tete"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement radiateur à eau acier (hors désembouage)","prix":290.68,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"chauffage radiateur","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement radiateur électrique à inertie 1500 W","prix":293.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chauffage radiateur convecteur","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement sèche-serviette électrique 500 W","prix":265.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chauffage salle de bain radiateur","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement sèche-serviette eau chaude","prix":310.68,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"chauffage salle de bain radiateur","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Entretien annuel chaudière gaz / attestation d'entretien (visite obligatoire)","prix":127.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"chaudiere gaz entretien obligatoire"},
{"cat":"Chauffage - Clim - VMC","lib":"Ramonage conduit de cheminée / poêle (avec certificat)","prix":95.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cheminee poele ramoneur"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement bouche d'extraction VMC (cuisine, SDB, WC)","prix":29.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ventilation aeration bouche vmc"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement grille d'entrée d'air (fenêtre, coffre de volet)","prix":21.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ventilation aeration"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement ventilateur extracteur mural (SDB / WC)","prix":110.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ventilation vmc aeration aerateur"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement caisson / moteur de VMC simple flux","prix":380.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ventilation vmc aeration","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement hotte aspirante standard (fourniture + pose)","prix":245.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine extracteur","rare":1},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement filtre à charbon de hotte","prix":22.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine hotte extracteur"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement filtre métallique de hotte","prix":29.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine hotte extracteur graisse"},
{"cat":"Chauffage - Clim - VMC","lib":"Remplacement éclairage de hotte (ampoule / LED)","prix":14.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine hotte extracteur lampe"},
{"cat":"Cuisine - Electroménager","lib":"Remplacement plaque de cuisson vitrocéramique 4 feux","prix":293.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine plaques feux","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement plaque de cuisson induction 4 zones","prix":393.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine plaques induction","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement plaque de cuisson gaz 4 feux","prix":285.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine plaques gaz","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement four encastrable électrique","prix":445.34,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine cuisson","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement vitre de porte de four","prix":91.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine four"},
{"cat":"Cuisine - Electroménager","lib":"Remplacement grille / plateau de four (la pièce)","prix":26.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine four lechefrite"},
{"cat":"Cuisine - Electroménager","lib":"Remplacement bouton de commande (plaque / four)","prix":16.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine"},
{"cat":"Cuisine - Electroménager","lib":"Remplacement lave-vaisselle encastrable 12 couverts","prix":507.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine electromenager","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement panier / tiroir de lave-vaisselle","prix":54.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine"},
{"cat":"Cuisine - Electroménager","lib":"Remplacement réfrigérateur table-top 140 L","prix":321.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"frigo refrigerateur","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement réfrigérateur-congélateur combiné","prix":571.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"frigo refrigerateur congelateur","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement joint de porte de réfrigérateur","prix":66.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"frigo refrigerateur","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement clayette / bac de réfrigérateur","prix":24.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"frigo refrigerateur tiroir","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement lave-linge 7 kg","prix":473.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"machine a laver electromenager","rare":1},
{"cat":"Cuisine - Electroménager","lib":"Remplacement micro-ondes","prix":118.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"cuisine electromenager meuble","rare":1},
{"cat":"Menuiserie","lib":"Remplacement porte de placard coulissante (le vantail)","prix":185.34,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"rangement placard dressing penderie"},
{"cat":"Menuiserie","lib":"Remplacement porte de placard battante (mélaminé)","prix":113.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"rangement placard dressing penderie"},
{"cat":"Menuiserie","lib":"Remplacement rail ou galets de porte coulissante","prix":57.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"placard coulissant"},
{"cat":"Menuiserie","lib":"Remplacement charnière / paumelle de placard ou de meuble","prix":18.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"placard meuble porte"},
{"cat":"Menuiserie","lib":"Remplacement étagère / tablette de placard (par tablette)","prix":46.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"rayon placard rangement"},
{"cat":"Menuiserie","lib":"Remplacement tringle de penderie","prix":27.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"placard dressing"},
{"cat":"Menuiserie","lib":"Réparation de trou dans une porte intérieure (rebouchage + ponçage)","prix":58.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"porte percee enfoncee"},
{"cat":"Menuiserie","lib":"Rabotage / ajustement d'une porte qui frotte","prix":32.67,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"porte ferme mal"},
{"cat":"Menuiserie","lib":"Réglage de fenêtre ou porte-fenêtre (ferrage, galets)","prix":32.67,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"ouverture ferme mal"},
{"cat":"Menuiserie","lib":"Remplacement charnière / paumelle de fenêtre","prix":31.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"ouverture fenetre"},
{"cat":"Menuiserie","lib":"Remplacement sangle ou lame de volet roulant (réparation)","prix":80.34,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"volet roulant tablier"},
{"cat":"Menuiserie","lib":"Remplacement treuil / manivelle de volet roulant","prix":78.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"volet roulant sangle"},
{"cat":"Menuiserie","lib":"Remplacement moustiquaire de fenêtre","prix":66.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"insectes"},
{"cat":"Menuiserie","lib":"Remplacement store banne 3 m (fourniture + pose)","prix":630.68,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"balcon terrasse toile","rare":1},
{"cat":"Menuiserie","lib":"Remplacement toile de store banne","prix":267.12,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"balcon terrasse","rare":1},
{"cat":"Menuiserie","lib":"Remplacement store enrouleur intérieur (fenêtre)","prix":43.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"rideau occultant"},
{"cat":"Menuiserie","lib":"Remplacement tablette de fenêtre / rebord intérieur (au ml)","prix":51.14,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml","kw":"appui fenetre"},
{"cat":"Menuiserie","lib":"Pose de lambris PVC / habillage mural (au m²)","prix":78.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²","kw":"mur habillage"},
{"cat":"Serrurerie","lib":"Clé de porte d'entrée manquante (reproduction simple)","prix":12.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cle clef perdue"},
{"cat":"Serrurerie","lib":"Clé de sécurité à reproduction contrôlée manquante","prix":45.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cle clef perdue vachette fichet"},
{"cat":"Serrurerie","lib":"Clé de boîte aux lettres manquante","prix":10.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cle clef perdue courrier"},
{"cat":"Serrurerie","lib":"Clé de cave / garage / local manquante","prix":12.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cle clef perdue annexe"},
{"cat":"Serrurerie","lib":"Remplacement cylindre européen sécurisé de porte d'entrée (3 clés)","prix":76.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"serrure barillet cle"},
{"cat":"Serrurerie","lib":"Changement de serrure suite à clés non restituées (forfait)","prix":130.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"cle perdue serrure barillet"},
{"cat":"Serrurerie","lib":"Ouverture de porte claquée ou clé perdue (serrurier)","prix":107.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"serrurier depannage"},
{"cat":"Serrurerie","lib":"Remplacement verrou de sûreté (haut / bas)","prix":57.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"serrure"},
{"cat":"Serrurerie","lib":"Remplacement verrou / targette / loquet de porte intérieure","prix":19.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"serrure"},
{"cat":"Serrurerie","lib":"Remplacement entrebâilleur / chaîne de porte","prix":23.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"securite"},
{"cat":"Serrurerie","lib":"Remplacement poignée de porte palière (béquille extérieure)","prix":51.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"bequille poignee"},
{"cat":"Serrurerie","lib":"Remplacement gâche / contre-plaque de serrure","prix":27.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"serrure"},
{"cat":"Serrurerie","lib":"Remplacement ferme-porte","prix":98.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"porte"},
{"cat":"Serrurerie","lib":"Remplacement poignée / serrure de portail","prix":72.67,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"portail exterieur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture murs 2 couches (au m² de mur)","prix":14.2,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"peindre repeindre rafraichissement"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture plafond 2 couches (au m²)","prix":10.9,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"peindre repeindre"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Sous-couche d'impression (au m²)","prix":4.2,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"preparation peinture"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Enduit de lissage / rebouchage général (au m²)","prix":8.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"preparation peinture mur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Ponçage et enduit sur murs dégradés (au m²)","prix":11.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"preparation peinture mur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Retouche de peinture locale (<= 1 m²)","prix":36.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"tache marque trace raccord"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Rebouchage de fissure / lézarde (au ml)","prix":18.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"ml","kw":"fissure lezarde mur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Réparation de trou dans cloison placo (> 5 cm)","prix":55.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"trou cloison plaque de platre mur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Traitement antifongique + peinture sur tache d'humidité / moisissure (au m²)","prix":19.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"moisissure champignon humidite salpetre"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Application d'isolant anti-nicotine / anti-taches avant peinture (au m²)","prix":6.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"tabac fumee cigarette odeur jaune tache"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de radiateur (le radiateur)","prix":38.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"chauffage convecteur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture d'huisserie / encadrement de porte","prix":52.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"bloc porte menuiserie"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de fenêtre bois (cadre, 2 faces)","prix":95.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"ouverture menuiserie"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de volet bois / persienne (le volet, 2 faces)","prix":118.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"volets menuiserie"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de garde-corps / ferronnerie (au ml)","prix":28.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"ml","kw":"balcon rampe grille"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de plinthes (au ml)","prix":6.8,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"ml","kw":"plinthe"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de placard (intérieur, par élément)","prix":65.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"u","kw":"rangement armoire"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Peinture de sol de balcon / terrasse (au m²)","prix":18.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"loggia exterieur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Dépose de papier peint (au m²)","prix":6.8,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"tapisserie decollage"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Pose de papier peint standard (au m², fourniture comprise)","prix":16.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"tapisserie"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Pose de toile de verre + peinture (au m²)","prix":24.5,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"preparation mur"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement de moquette (au m²)","prix":42.0,"V":7.0,"F":2.0,"A":16.0,"R":20.0,"DQPR":3.0,"VT":10.0,"unit":"m²","kw":"sol moquette tapis"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement de parquet stratifié / flottant (au m², fourniture + pose)","prix":78.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²","kw":"sol lame parquet"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement de lames de parquet massif (au m²)","prix":125.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²","kw":"sol lame"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Ponçage et vitrification de parquet (au m²)","prix":52.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"m²","kw":"sol renovation parquet rayure"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement d'un carreau de carrelage (le carreau, jusqu'à 60 x 60)","prix":58.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"sol carreau fele casse eclat"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Réparation d'un éclat / d'une fissure de carrelage (par point)","prix":28.0,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"sol carreau eclat"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement de barre de seuil / seuil de porte","prix":36.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"sol porte"},
{"cat":"Peinture - Tapisserie - Sols","lib":"Remplacement de plinthe PVC / MDF peinte (au ml)","prix":17.5,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"ml","kw":"sol mur"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement miroir <= 0,5 m² (fixation comprise)","prix":66.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"glace salle de bain"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement miroir de 0,5 à 1 m²","prix":138.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"glace salle de bain"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement miroir grand format > 1 m²","prix":255.34,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"glace entree"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement miroir de porte de placard coulissante","prix":185.34,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"glace placard dressing"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement vitre simple <= 0,5 m² (fêlée, cassée)","prix":88.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"vitrage fenetre casse fele"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement vitre de porte d'entrée vitrée <= 0,5 m²","prix":103.56,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"vitrage porte casse"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement tablette en verre (salle de bain, meuble)","prix":56.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"etagere"},
{"cat":"Vitrerie - Miroiterie","lib":"Remplacement porte vitrée de meuble","prix":61.78,"V":20.0,"F":5.0,"A":5.0,"R":25.0,"DQPR":10.0,"VT":30.0,"unit":"u","kw":"vitrine"},
{"cat":"Mobilier - Meublé","lib":"Remplacement matelas 140 x 190","prix":338.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"literie lit couchage","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement matelas 90 x 190","prix":228.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"literie lit couchage","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement sommier tapissier 140 x 190","prix":213.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"literie lit","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement canapé 2-3 places","prix":471.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"sofa salon","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement fauteuil","prix":228.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"salon assise","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement table à manger","prix":271.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"salle a manger sejour","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement chaise (l'unité)","prix":64.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"salle a manger assise"},
{"cat":"Mobilier - Meublé","lib":"Remplacement table basse","prix":128.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"salon"},
{"cat":"Mobilier - Meublé","lib":"Remplacement bureau","prix":171.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chambre travail","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement armoire 2 portes","prix":323.56,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chambre placard rangement","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement commode","prix":221.78,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chambre rangement","rare":1},
{"cat":"Mobilier - Meublé","lib":"Remplacement table de chevet","prix":68.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"chambre"},
{"cat":"Mobilier - Meublé","lib":"Remplacement lampe de chevet / lampadaire","prix":49.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"luminaire eclairage"},
{"cat":"Mobilier - Meublé","lib":"Remplacement rideaux / voilages (la paire)","prix":68.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"fenetre decoration"},
{"cat":"Mobilier - Meublé","lib":"Remplacement miroir mural décoratif","prix":73.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"glace"},
{"cat":"Mobilier - Meublé","lib":"Remplacement téléviseur 32 pouces","prix":258.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"tv television ecran","rare":1},
{"cat":"Divers - Encombrants - Sécurité","lib":"Évacuation d'encombrants / objets abandonnés (au m³, hors déchetterie)","prix":70.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m³","kw":"debarras encombrant meuble dechets cave","rare":1},
{"cat":"Divers - Encombrants - Sécurité","lib":"Enlèvement et mise en déchetterie - 1 rotation utilitaire (<= 3 m³)","prix":160.68,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"debarras encombrants dechets camionnette","rare":1},
{"cat":"Divers - Encombrants - Sécurité","lib":"Débarras de cave / garage complet <= 10 m²","prix":214.24,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"encombrants dechets box"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Désinsectisation cafards / blattes (traitement logement T1-T2)","prix":147.12,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"nuisibles insectes cafard blatte"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Désinsectisation cafards / blattes (traitement logement T3 et +)","prix":220.68,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"nuisibles insectes cafard blatte"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Traitement punaises de lit (par pièce, 2 passages)","prix":234.24,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"nuisibles insectes literie","rare":1},
{"cat":"Divers - Encombrants - Sécurité","lib":"Dératisation / désinsectisation ponctuelle (forfait)","prix":90.34,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"nuisibles rat souris fourmi"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Retrait d'affiches, adhésifs, autocollants, clous et vis (par pièce)","prix":32.67,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"mur trou adhesif decoration"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Remplacement plaque signalétique / numéro de porte / étiquette de boîte aux lettres","prix":14.71,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"etiquette nom courrier"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Remplacement extincteur","prix":39.36,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"securite incendie"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Remplacement porte-manteau / patère","prix":23.07,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"entree accessoire"},
{"cat":"Divers - Encombrants - Sécurité","lib":"Remplacement tringle à rideaux (la tringle)","prix":35.42,"V":10.0,"F":2.0,"A":10.0,"R":20.0,"DQPR":5.0,"VT":15.0,"unit":"u","kw":"fenetre decoration"},
{"cat":"Espaces verts","lib":"Désherbage d'allée gravillonnée / cour (au m²)","prix":1.6,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"m²","kw":"mauvaises herbes jardin exterieur"},
{"cat":"Espaces verts","lib":"Remplacement d'un arbuste / d'une plante manquante (petit sujet)","prix":28.0,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"jardin plante haie"},
{"cat":"Espaces verts","lib":"Ramassage de déchets, mégots et feuilles sur terrasse / jardin","prix":16.04,"V":null,"F":null,"A":null,"R":null,"DQPR":null,"VT":null,"unit":"u","kw":"exterieur proprete balcon"}
];
const CAT_PACKS=[{"id":"cuisine-propre","name":"Remise en propreté cuisine complète","desc":"Forfait cuisine + hotte, four, plaques, réfrigérateur","items":[{"lib":"Forfait nettoyage Cuisine","qty":1},{"lib":"Nettoyage hotte aspirante (extérieur + dégraissage filtres)","qty":1},{"lib":"Nettoyage four (intérieur, grille, dégraissage)","qty":1},{"lib":"Nettoyage plaques de cuisson (vitrocéramique, induction ou gaz)","qty":1},{"lib":"Nettoyage réfrigérateur / congélateur (dégivrage, intérieur)","qty":1}]},{"id":"sdb-propre","name":"Remise en propreté salle de bain complète","desc":"Forfait SDB + détartrage douche, lavabo et joints","items":[{"lib":"Forfait nettoyage SDB / Salle d'eau","qty":1},{"lib":"Détartrage douche / pare-douche (parois, joints, receveur)","qty":1},{"lib":"Détartrage lavabo / vasque et robinetterie","qty":1},{"lib":"Nettoyage / traitement joints silicone noircis ou moisis","qty":1}]},{"id":"clim","name":"Entretien complet climatisation (split)","desc":"Unité intérieure + groupe extérieur","items":[{"lib":"Nettoyage split climatisation - unité intérieure (filtres, façade, grilles)","qty":1},{"lib":"Nettoyage split climatisation - groupe extérieur (ailettes, carter)","qty":1}]},{"id":"wc","name":"Remise en état WC","desc":"Détartrage, abattant, mécanisme de chasse","items":[{"lib":"Détartrage WC (cuvette, réservoir, abattant)","qty":1},{"lib":"Remplacement Abattant WC","qty":1},{"lib":"Remplacement mécanisme de chasse d'eau WC (flotteur + cloche)","qty":1}]},{"id":"evier","name":"Remplacement robinetterie d'évier","desc":"Mitigeur, 2 flexibles, joint silicone","items":[{"lib":"Remplacement Mitigeur évier","qty":1},{"lib":"Remplacement flexible de raccordement (lavabo, évier, WC)","qty":2},{"lib":"Refaire joint silicone évier / plan de travail (forfait)","qty":1}]},{"id":"peinture-locale","name":"Reprise de peinture sur mur dégradé (5 m²)","desc":"Enduit, sous-couche et 2 couches sur 5 m²","items":[{"lib":"Enduit de lissage / rebouchage général (au m²)","qty":5},{"lib":"Sous-couche d'impression (au m²)","qty":5},{"lib":"Peinture murs 2 couches (au m² de mur)","qty":5}]},{"id":"tabac","name":"Traitement odeurs de tabac (par pièce de 20 m² max)","desc":"Lessivage murs et plafond, isolant anti-nicotine, désodorisation","items":[{"lib":"Lessivage des murs <= 20 m² par pièce","qty":1},{"lib":"Lessivage plafond (par pièce)","qty":1},{"lib":"Application d'isolant anti-nicotine / anti-taches avant peinture (au m²)","qty":20},{"lib":"Traitement des odeurs (tabac, animaux, cuisine) - désodorisation par pièce","qty":1}]},{"id":"cles","name":"Clés manquantes (jeu complet)","desc":"Porte d'entrée, boîte aux lettres, cave","items":[{"lib":"Clé de porte d'entrée manquante (reproduction simple)","qty":1},{"lib":"Clé de boîte aux lettres manquante","qty":1},{"lib":"Clé de cave / garage / local manquante","qty":1}]},{"id":"serrure","name":"Changement de serrure (clés non restituées)","desc":"Cylindre sécurisé + main-d'œuvre + déplacement","items":[{"lib":"Changement de serrure suite à clés non restituées (forfait)","qty":1},{"lib":"Frais de déplacement artisan (forfait)","qty":1}]},{"id":"cave","name":"Débarras et remise en propreté cave / garage","desc":"Débarras <= 10 m² + nettoyage","items":[{"lib":"Débarras de cave / garage complet <= 10 m²","qty":1},{"lib":"Nettoyage cave / garage <= 15 m² (balayage, dépoussiérage)","qty":1}]},{"id":"balcon","name":"Remise en état balcon / terrasse","desc":"Nettoyage, désherbage, déchets","items":[{"lib":"Nettoyage balcon / terrasse <= 10 m² (sol, garde-corps)","qty":1},{"lib":"Ramassage de déchets, mégots et feuilles sur terrasse / jardin","qty":1}]},{"id":"chaudiere","name":"Entretien obligatoire chaudière + ramonage","desc":"Si aucune attestation n'a été fournie par le locataire","items":[{"lib":"Entretien annuel chaudière gaz / attestation d'entretien (visite obligatoire)","qty":1},{"lib":"Ramonage conduit de cheminée / poêle (avec certificat)","qty":1}]},{"id":"luminaires","name":"Nettoyage luminaires d'une pièce","desc":"Plafonnier + applique","items":[{"lib":"Nettoyage plafonnier / luminaire (globe, vasque, dépoussiérage)","qty":1},{"lib":"Nettoyage applique murale / spot","qty":1}]},{"id":"electrique","name":"Remise en état électrique d'une pièce","desc":"2 prises, 1 interrupteur, fils nus","items":[{"lib":"Remplacement prise de courant 2P+T (mécanisme + plaque)","qty":2},{"lib":"Remplacement interrupteur simple, double ou va-et-vient (mécanisme + plaque)","qty":1},{"lib":"Mise en sécurité de fils électriques dénudés (domino + capuchon)","qty":1}]}];
const CAT_SYN=[["split","clim","climatisation","climatiseur","pac"],["plafonnier","luminaire","suspension","lustre","applique","spot","eclairage","lampe","ampoule"],["hotte","extracteur","aspirante"],["frigo","refrigerateur","congelateur"],["four","cuisson","plaque","plaques","vitroceramique","induction"],["wc","toilette","toilettes","cuvette","abattant","chasse"],["douche","paroi","receveur"],["lavabo","vasque"],["robinet","mitigeur","melangeur","robinetterie"],["radiateur","convecteur","chauffage"],["volet","persienne"],["fenetre","baie","vitrage","vitre","vitres"],["cle","clef","badge","telecommande"],["serrure","verrou","cylindre","barillet"],["peinture","peindre","repeindre","rafraichissement"],["nettoyage","nettoyer","lessivage","lavage","menage"],["detartrage","calcaire","tartre"],["moisissure","champignon","humidite","salpetre","noircis"],["tabac","nicotine","cigarette","odeur","odeurs","fumee"],["encombrant","encombrants","debarras","evacuation","dechets","poubelle","poubelles"],["cafard","blatte","punaise","punaises","nuisible","nuisibles","desinsectisation","deratisation"],["parquet","stratifie","lame","lames"],["carrelage","carreau","faience"],["moquette","tapis","lino","pvc"],["miroir","glace"],["placard","penderie","armoire","dressing"],["interrupteur","prise","appareillage"],["disjoncteur","tableau","differentiel","fusible"],["interphone","visiophone","digicode","platine","parlophone"],["detecteur","daaf","fumee","avertisseur"],["ballon","cumulus"],["vmc","ventilation","aeration","bouche"],["chaudiere","ramonage","cheminee","poele"],["matelas","sommier","literie"],["canape","fauteuil","sofa"],["store","banne"],["balcon","terrasse","loggia"],["gazon","pelouse","tonte"],["fuite","goutte","suintement"],["casse","fele","brise","fendu","ebrechure","eclat"],["trou","trous","percage","perforation"]];

/* ---------- normalisation / recherche ---------- */
function catNorm(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
/* clé d'identité d'un poste : garde « <= » et « > » (sinon « <= 10 m² » et « > 10 m² » seraient identiques) */
function catKey(s){return catNorm(String(s==null?'':s).replace(/<=|≤/g,' inf ').replace(/>=|≥/g,' supeg ').replace(/>/g,' sup ').replace(/</g,' infs '))}
const CAT_STOP=new Set('de du des la le les un une et en a au aux avec pour par sur sous dans ou pas tres trop est sont ce cet cette ces il elle ne que qui d l s y'.split(' '));
function catStem(w){return w.length>3&&/[sx]$/.test(w)?w.slice(0,-1):w}
/* mots qui décrivent seulement l'état (cassé, sale, absent…) : utiles pour la recherche, pas pour choisir le poste */
const CAT_DEFECT=new Set(('casse cassee brise brisee fele felee fendu fendue sale abime abimee absent absente manquant manquante manque hs use usee deteriore deterioree degrade degradee endommage endommagee mauvais etat non tache taches trace traces marque marques').split(' ').map(catStem));
function catTokens(q){return catNorm(q).split(' ').filter(w=>w&&!CAT_STOP.has(w)&&(w.length>1||/\d/.test(w))).map(catStem)}
const CAT_SYNMAP=(function(){
  const m=new Map();
  CAT_SYN.forEach(g=>{
    const ws=g.map(x=>catStem(catNorm(x))).filter(Boolean);
    ws.forEach(w=>{if(!m.has(w))m.set(w,new Set());ws.forEach(x=>{if(x!==w)m.get(w).add(x)})});
  });
  return m;
})();
const CAT_CACHE=new WeakMap();
function catHay(item){
  let h=CAT_CACHE.get(item);
  if(!h){
    const lw=catNorm((item.lib||'')+' '+(item.cat||'')).split(' ').filter(Boolean).map(catStem);
    const kw=catNorm(item.kw||'').split(' ').filter(Boolean).map(catStem);
    h={txt:' '+lw.join(' ')+' ',kwtxt:' '+kw.join(' ')+' ',set:new Set(lw),kw:new Set(kw),lib:catNorm(item.lib||'')};
    CAT_CACHE.set(item,h);
  }
  return h;
}
/* mot du titre : 4 exact · 3 début de mot · 2 synonyme · 1 fragment  /  mot-clé caché : 3 exact · 2 début · 1 synonyme */
function catTokScore(h,t){
  if(h.set.has(t))return 4;
  if(t.length>=4&&h.txt.indexOf(' '+t)>=0)return 3;
  if(h.kw.has(t))return 3;
  if(t.length>=4&&h.kwtxt.indexOf(' '+t)>=0)return 2;
  const sy=CAT_SYNMAP.get(t);
  if(sy){
    for(const s of sy)if(h.set.has(s))return 2;
    for(const s of sy)if(h.kw.has(s))return 1;
  }
  if(t.length>=4&&h.txt.indexOf(t)>=0)return 1;
  return 0;
}
/* score « souple » (sans exiger tous les mots) : sert aux suggestions automatiques */
function catScore(item,toks){
  const h=catHay(item);let s=0;
  toks.forEach(t=>{s+=catTokScore(h,t)});
  return s;
}
/* recherche « stricte » (tous les mots doivent correspondre), avec repli si rien n'est trouvé.
   À score égal, l'ordre du catalogue est conservé (le poste principal d'une famille est listé en premier). */
function catSearch(q,opts){
  opts=opts||{};
  const toks=catTokens(q);if(!toks.length)return [];
  const rank=(strict)=>{
    const out=[];
    GRILLE.forEach((g,i)=>{
      if(opts.cat&&g.cat!==opts.cat)return;
      const h=catHay(g);let s=0,miss=0;
      toks.forEach(t=>{const v=catTokScore(h,t);if(v)s+=v;else miss++});
      if(strict?miss:(miss>Math.floor(toks.length/2)||!s))return;
      if(toks.every(t=>h.set.has(t)))s+=5;
      if(h.lib.indexOf(toks[0])===0)s+=2;
      if(/supplementaire|au dela/.test(h.lib))s-=3;
      if(/ seule? /.test(' '+h.lib+' ')&&!toks.some(t=>/^seule?$/.test(t)))s-=2;
      s-=miss*3;
      out.push({g,s,i});
    });
    return out;
  };
  let res=rank(true);
  if(!res.length&&toks.length>1)res=rank(false);
  res.sort((a,b)=>b.s-a.s||a.i-b.i);
  return res.slice(0,opts.limit||30).map(x=>x.g);
}
function catFind(lib){const k=catKey(lib);return GRILLE.find(g=>catKey(g.lib)===k)||null}

/* ---------- récents ---------- */
function catRecentKeys(){try{const a=JSON.parse(localStorage.getItem('edl1catrecent')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function catPushRecent(item){
  if(!item||!item.lib)return;
  const k=catKey(item.lib);
  const a=catRecentKeys().filter(x=>x!==k);a.unshift(k);
  try{localStorage.setItem('edl1catrecent',JSON.stringify(a.slice(0,12)))}catch(e){}
}
function catRecentItems(){return catRecentKeys().map(k=>GRILLE.find(g=>catKey(g.lib)===k)).filter(Boolean)}

/* ---------- packs ---------- */
function catPackResolve(p){
  const lines=[];let total=0;
  p.items.forEach(x=>{const g=catFind(x.lib);if(g){lines.push({g,qty:x.qty||1});total+=(g.prix||0)*(x.qty||1)}});
  return {lines,total};
}

/* ---------- mise à jour du catalogue enregistré : ajoute les postes manquants, ne touche à rien d'autre ---------- */
function catUpgrade(arr){
  const have=new Set(arr.map(g=>catKey(g.lib)));
  let n=0;
  CAT_PLUS.forEach(p=>{
    const k=catKey(p.lib);
    if(have.has(k))return;
    arr.push(Object.assign({},p));have.add(k);n++;
  });
  return n;
}
/* la grille de base (utilisée par « Réinitialiser ») contient aussi les nouveaux postes */
catUpgrade(GRILLE_BASE);
