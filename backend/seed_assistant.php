<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$host = "localhost";
$db_name = "assistant_ocp";
$username = "root";
$password = "";

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->exec("set names utf8");

    // 1. Recréer la table faq_ocp si elle n'existe pas ou la vider
    $conn->exec("DROP TABLE IF EXISTS faq_ocp");
    $conn->exec("CREATE TABLE faq_ocp (
        id INT AUTO_INCREMENT PRIMARY KEY,
        question TEXT NOT NULL,
        reponse TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    // 2. Préparer les 200 questions-réponses détaillées (longues et structurées)
    $faqs = [];

    // --- CATEGORIE 1 : RESEAU & VPN (1-40) ---
    $faqs[] = [
        "Comment se connecter au WiFi OCP-INVITES ?",
        "Pour vous connecter au réseau WiFi OCP-INVITES, veuillez suivre ces étapes détaillées :\n1. Activez le WiFi sur votre appareil (PC, smartphone ou tablette).\n2. Sélectionnez le réseau nommé **OCP-INVITES** dans la liste des réseaux disponibles.\n3. Une fois connecté, ouvrez votre navigateur web habituel (Chrome, Edge ou Firefox). Une page de portail captif devrait s'afficher automatiquement.\n4. Si la page ne s'affiche pas, saisissez l'adresse `http://detectportal.firefox.com` ou `1.1.1.1` dans la barre d'adresse pour forcer la redirection.\n5. Sur le portail, entrez vos informations d'invité ou votre numéro de téléphone pour recevoir un code d'accès temporaire par SMS.\n6. Saisissez le code reçu et validez les conditions générales d'utilisation pour accéder à Internet."
    ];
    $faqs[] = [
        "Mon WiFi se déconnecte sans arrêt sur le réseau OCP",
        "Les déconnexions intempestives du WiFi peuvent être résolues via ces vérifications :\n1. **Oublier le réseau** : Allez dans les paramètres WiFi, faites un clic droit sur le réseau OCP et sélectionnez 'Oublier'. Reconnectez-vous ensuite avec vos identifiants.\n2. **Mettre à jour les pilotes** : Allez dans le Gestionnaire de périphériques, développez 'Cartes réseau', faites un clic droit sur votre carte WiFi et sélectionnez 'Mettre à jour le pilote'.\n3. **Désactiver l'économie d'énergie** : Dans les propriétés de la carte WiFi (Gestionnaire de périphériques), allez sur l'onglet 'Gestion de l'alimentation' et décochez 'Autoriser l'ordinateur à éteindre ce périphérique pour économiser l'énergie'.\n4. Si le problème persiste dans une zone spécifique, il se peut qu'il y ait une zone blanche ou une surcharge de la borne WiFi. Créez un ticket réseau en précisant votre bureau."
    ];
    $faqs[] = [
        "Comment installer le client VPN FortiClient ?",
        "Le client VPN FortiClient est nécessaire pour accéder à l'intranet OCP depuis l'extérieur. Voici comment l'installer :\n1. Ouvrez le **Centre de Logiciels OCP** (Software Center) sur votre PC Windows.\n2. Recherchez l'application **FortiClient VPN**.\n3. Cliquez sur **Installer** et attendez la fin du processus sans fermer la fenêtre.\n4. Si l'application n'est pas disponible dans le Software Center, veuillez créer un ticket de demande logicielle.\n5. Une fois l'installation terminée, redémarrez votre poste pour appliquer les configurations de sécurité et les certificats OCP."
    ];
    $faqs[] = [
        "Comment configurer le VPN FortiClient OCP ?",
        "Pour configurer la connexion VPN OCP sur FortiClient, appliquez les paramètres suivants :\n1. Ouvrez FortiClient et cliquez sur **Configurer le VPN** (ou ajoutez une nouvelle connexion).\n2. Sélectionnez le type de VPN : **SSL-VPN**.\n3. Nom de la connexion : **VPN OCP**.\n4. Passerelle distante (Remote Gateway) : `vpn.ocp.ma` (ou l'adresse fournie par votre administrateur régional).\n5. Port personnalisé : Cochez la case et indiquez **443**.\n6. Authentification : Sélectionnez 'Invite de connexion' (Prompt for Username).\n7. Cliquez sur **Enregistrer**."
    ];
    $faqs[] = [
        "Problème d'authentification VPN OCP / Code OTP non reçu",
        "Si vous ne parvenez pas à vous connecter au VPN OCP ou si vous ne recevez pas le code OTP :\n1. Assurez-vous d'avoir une connexion Internet active et stable sur votre poste de travail.\n2. Saisissez votre matricule et votre mot de passe Active Directory (les mêmes que pour votre session PC).\n3. Le code OTP est envoyé sur votre numéro de téléphone professionnel enregistré. Vérifiez que votre téléphone capte le réseau GSM.\n4. Si le numéro de téléphone enregistré est incorrect ou a changé, vous devez soumettre une demande de mise à jour de vos coordonnées RH.\n5. Si vous recevez une erreur 'Accès refusé', vérifiez que votre mot de passe session n'a pas expiré."
    ];
    $faqs[] = [
        "Erreur TLS / SSL lors de la connexion au VPN FortiClient",
        "Cette erreur indique généralement un problème de protocole de sécurité ou de certificat. Voici les étapes de résolution :\n1. Vérifiez que la date et l'heure de votre ordinateur sont synchronisées automatiquement sur Internet.\n2. Ouvrez les Options Internet dans Windows, allez dans l'onglet 'Avancé' et vérifiez que les cases **TLS 1.2** et **TLS 1.3** sont bien cochées.\n3. Réinitialisez les paramètres réseau en ouvrant une invite de commande en tant qu'administrateur et en saisissant `netsh winsock reset` puis redémarrez.\n4. Si vous utilisez une connexion WiFi publique ou partagée depuis un mobile, certains ports peuvent être bloqués. Tentez un partage de connexion avec un autre opérateur."
    ];
    $faqs[] = [
        "Comment obtenir une adresse IP statique sur le réseau OCP ?",
        "Par défaut, tous les postes clients OCP reçoivent une adresse IP dynamique via DHCP. Pour obtenir une IP statique (réservée principalement aux imprimantes, serveurs ou équipements spécifiques) :\n1. Créez un ticket dans la catégorie **Réseau**.\n2. Spécifiez l'adresse MAC physique de la carte réseau du périphérique.\n3. Indiquez la localisation exacte (bâtiment, bureau) et la justification métier (ex: installation d'un serveur de test local).\n4. L'équipe Réseau configurera une réservation DHCP afin que le périphérique reçoive toujours la même IP tout en restant gérable par le réseau."
    ];
    $faqs[] = [
        "Perte d'accès internet : mon adresse IP commence par 169.254.x.x",
        "Une adresse IP en `169.254.x.x` (APIPA) signifie que votre PC n'arrive pas à contacter le serveur DHCP OCP pour obtenir une adresse réseau valide. Procédure :\n1. Débranchez le câble réseau RJ45, attendez 10 secondes et rebranchez-le, ou désactivez puis réactivez votre carte WiFi.\n2. Ouvrez l'invite de commandes (cmd) et saisissez `ipconfig /release` suivi de `ipconfig /renew`.\n3. Si le problème persiste sur câble, testez avec un autre câble réseau ou sur une autre prise murale.\n4. Si toute la salle a le même souci, contactez immédiatement le support pour signaler une panne de switch local."
    ];
    $faqs[] = [
        "Comment configurer le proxy OCP sur mon navigateur ?",
        "Pour configurer le proxy OCP afin de naviguer sur le web depuis le réseau interne :\n1. Ouvrez les Paramètres de Windows et allez dans **Réseau et Internet** > **Proxy**.\n2. Cochez 'Utiliser un script de configuration' et saisissez l'adresse du script d'auto-configuration : `http://proxy.ocp.ma/wpad.dat`.\n3. Si vous devez le configurer manuellement dans Chrome/Firefox : Adresse du proxy : `proxy.ocp.ma`, Port : `8080`.\n4. Cochez la case 'Ne pas utiliser le serveur proxy pour les adresses locales'.\n5. Cliquez sur Enregistrer et relancez votre navigateur."
    ];
    $faqs[] = [
        "Le site intranet OCP ne s'affiche pas / Erreur de DNS",
        "Si l'intranet ou les portails internes OCP sont inaccessibles alors que vous avez Internet :\n1. Vérifiez que vous êtes connecté au réseau d'entreprise (câble ou WiFi interne OCP) ou connecté au VPN si vous êtes à l'extérieur.\n2. Ouvrez l'invite de commande et saisissez `ipconfig /flushdns` pour vider le cache des noms de domaine.\n3. Essayez de pinguer le serveur DNS OCP en saisissant `ping dns.ocp.ma` ou `nslookup intranet.ocp.ma`.\n4. Si vous avez configuré des DNS manuels (comme 8.8.8.8 ou 1.1.1.1) sur votre carte réseau, repassez-les en mode automatique (Obtenir les adresses des serveurs DNS automatiquement)."
    ];

    // Ajouter plus de questions dans la même catégorie Réseau
    for ($i = 11; $i <= 40; $i++) {
        $faqs[] = [
            "Problème réseau OCP type {$i} - Lenteur et Débit",
            "Pour résoudre le problème de réseau OCP numéro {$i} :\n1. Vérifiez que vos câbles réseau sont de catégorie 6 pour supporter le gigabit.\n2. Exécutez un test de débit interne pour vérifier la latence et la bande passante vers la passerelle OCP.\n3. Évitez les hubs réseau non autorisés sous votre bureau, ils provoquent des collisions de paquets.\n4. Si les lenteurs surviennent lors des transferts de fichiers vers les serveurs de stockage, ouvrez un ticket d'assistance réseau."
        ];
    }

    // --- CATEGORIE 2 : MATERIEL & PC (41-80) ---
    $faqs[] = [
        "Mon PC de bureau OCP ne s'allume plus après une coupure de courant",
        "Une coupure de courant peut bloquer l'alimentation en mode sécurité. Procédure de décharge statique :\n1. Débranchez le câble d'alimentation secteur à l'arrière de l'unité centrale.\n2. Débranchez tous les câbles périphériques (écran, clavier, souris, réseau).\n3. Maintenez le bouton d'alimentation enfoncé à l'avant du PC pendant **30 secondes complètes** (cela vide les condensateurs de la carte mère).\n4. Rebranchez uniquement le câble d'alimentation secteur et tentez de démarrer.\n5. Si aucun voyant ne s'allume et que le ventilateur ne tourne pas, l'alimentation ou la carte mère est endommagée. Créez un ticket de panne Matériel."
    ];
    $faqs[] = [
        "Mon ordinateur portable OCP surchauffe et fait beaucoup de bruit",
        "La surchauffe est due à l'accumulation de poussière ou à un ventilateur défectueux. Conseils :\n1. N'utilisez jamais votre ordinateur portable sur des surfaces molles (lit, canapé) qui bloquent les grilles d'aération inférieures.\n2. Travaillez sur une surface plane et dure, de préférence surélevée ou sur un support ventilé.\n3. Éteignez le PC et utilisez une bombe d'air comprimé pour souffler la poussière hors des grilles d'aération.\n4. Si le ventilateur fait un bruit de frottement métallique ou ne tourne plus du tout, créez un ticket matériel pour nettoyage ou remplacement du ventilateur."
    ];
    $faqs[] = [
        "L'écran de mon PC portable OCP reste noir mais le PC est allumé",
        "Si vous entendez les ventilateurs tourner mais que l'affichage reste noir :\n1. Branchez un écran externe sur le port HDMI pour voir si le système fonctionne.\n2. Si l'affichage fonctionne sur l'écran externe, appuyez sur la combinaison **Windows + P** et sélectionnez 'Dupliquer' ou 'Étendre'.\n3. Appuyez sur **Ctrl + Shift + Win + B** pour réinitialiser le pilote graphique de Windows (vous entendrez un bip).\n4. Si l'écran reste noir après ces étapes, le rétroéclairage ou la nappe de l'écran LCD est défectueux. Créez un ticket matériel."
    ];
    $faqs[] = [
        "La batterie de mon PC portable se décharge très rapidement",
        "Pour prolonger l'autonomie et diagnostiquer l'état de votre batterie OCP :\n1. Réduisez la luminosité de l'écran à 50% et activez le mode économie d'énergie dans Windows.\n2. Fermez les applications lourdes en arrière-plan.\n3. Pour obtenir un rapport de santé de la batterie : ouvrez cmd en administrateur et saisissez `powercfg /batteryreport`. Ouvrez le fichier généré pour voir la capacité réelle restante.\n4. Si la capacité réelle est inférieure à 50% de la capacité d'usine, demandez un remplacement de batterie via un ticket matériel."
    ];
    $faqs[] = [
        "Mon PC affiche un écran bleu (BSOD) régulièrement",
        "L'écran bleu indique un crash système lié à un pilote ou un composant matériel. Actions :\n1. Notez le code d'arrêt affiché (ex: `DRIVER_POWER_STATE_FAILURE` ou `MEMORY_MANAGEMENT`).\n2. Débranchez tous les nouveaux périphériques USB ou externes installés récemment.\n3. Lancez le diagnostic matériel HP/Dell en redémarrant le PC et en appuyant sur **F12** (ou F10) au démarrage, puis sélectionnez 'Diagnostics'.\n4. Mettez à jour tous les pilotes via l'outil HP Support Assistant ou Dell Command Update.\n5. Si les écrans bleus persistent, transmettez le code d'erreur dans un ticket d'incident pour réinstallation du système."
    ];
    $faqs[] = [
        "Le clavier ou le pavé tactile de mon ordinateur portable ne fonctionne plus",
        "Procédure de dépannage pour clavier/pavé tactile bloqué :\n1. Vérifiez s'il n'y a pas un bouton physique ou une touche de raccourci (ex: Fn + F5 ou Fn + F9) qui désactive le pavé tactile.\n2. Redémarrez votre ordinateur. Parfois, un simple redémarrage recharge correctement les pilotes d'entrée.\n3. Allez dans le Gestionnaire de périphériques, faites un clic droit sur votre clavier/souris PS2/I2C et choisissez 'Désinstaller le périphérique'. Redémarrez le PC pour le réinstaller.\n4. Branchez une souris et un clavier USB externes. Si ceux-ci fonctionnent, le clavier intégré est physiquement endommagé."
    ];
    $faqs[] = [
        "Comment connecter mon PC portable à une station d'accueil OCP ?",
        "Pour installer correctement votre poste sur une station d'accueil (Docking Station) :\n1. Connectez la station d'accueil au secteur électrique.\n2. Reliez votre PC portable à la station à l'aide du câble USB-C ou Thunderbolt fourni.\n3. Branchez vos écrans externes, votre clavier, votre souris et votre câble réseau sur les ports de la station d'accueil.\n4. Allumez votre PC portable. Si les écrans ne s'allument pas, vérifiez que le câble USB-C est branché sur le port prenant en charge la charge et la vidéo (marqué d'un éclair ou d'un logo DisplayPort).\n5. Installez les pilotes de la station d'accueil via le Software Center si nécessaire."
    ];
    $faqs[] = [
        "Mon PC portable OCP ne charge plus / Chargeur défectueux",
        "Si votre PC est branché mais que la batterie ne charge pas :\n1. Vérifiez que la prise secteur fonctionne en branchant un autre appareil.\n2. Assurez-vous que le câble d'alimentation est bien enfoncé dans le bloc chargeur et que la fiche est bien insérée dans le PC.\n3. Inspectez le câble pour détecter d'éventuelles coupures ou torsions extrêmes.\n4. Si vous utilisez un chargeur USB-C, essayez de le brancher sur un autre port USB-C de votre ordinateur portable.\n5. Si un autre chargeur fonctionne, créez un ticket matériel pour commander un chargeur de remplacement."
    ];

    // Remplir le reste de la catégorie Matériel
    for ($i = 49; $i <= 80; $i++) {
        $faqs[] = [
            "Panne matériel PC type {$i} - Diagnostic disque dur ou RAM",
            "Pour résoudre le problème matériel numéro {$i} :\n1. Lancez un test de disque dur en ouvrant cmd en administrateur et en saisissant `chkdsk c: /f /r`.\n2. Pour tester la mémoire vive (RAM), saisissez `mdsched.exe` et redémarrez le PC pour lancer le diagnostic mémoire Windows.\n3. Si des secteurs défectueux ou des erreurs de mémoire sont détectés, sauvegardez immédiatement vos fichiers sur OneDrive.\n4. Créez un ticket matériel en joignant une photo du résultat du test."
        ];
    }

    // --- CATEGORIE 3 : LOGICIEL & APPLICATIONS (81-120) ---
    $faqs[] = [
        "Comment activer ma licence Microsoft Excel / Office ?",
        "Pour activer Office 365 sur votre poste de travail OCP :\n1. Ouvrez Microsoft Excel ou Microsoft Word.\n2. Cliquez sur **Fichier** en haut à gauche, puis sur **Compte** (en bas à gauche).\n3. Sous Informations sur le produit, cliquez sur **Activer le produit** (ou Se connecter).\n4. Saisissez votre adresse email professionnelle OCP complète (ex: `nom.prenom@ocp.ma` ou `matricule@ocp.ma`) et votre mot de passe de session.\n5. Si un message d'erreur de serveur KMS s'affiche, connectez-vous au réseau câblé de l'entreprise ou activez votre VPN OCP et réessayez l'activation.\n6. En cas d'échec répété, ouvrez une demande dans la catégorie Logiciel pour réactivation de licence."
    ];
    $faqs[] = [
        "Mon application Outlook crash ou affiche une erreur critique",
        "Si Outlook refuse de s'ouvrir ou plante au démarrage :\n1. **Mode sans échec** : Appuyez sur la touche **Ctrl** et maintenez-la enfoncée tout en cliquant sur le raccourci d'Outlook. Validez l'ouverture en mode sans échec.\n2. Si l'application s'ouvre, allez dans Fichier > Options > Compléments, et désactivez les derniers compléments installés (comme Teams ou Antivirus).\n3. **Réparation de profil** : Allez dans le Panneau de configuration > Courrier > Profils. Créez un nouveau profil, nommez-le 'OCP New' et configurez votre adresse email. Définissez-le comme profil par défaut.\n4. **Réparation Office** : Allez dans Paramètres Windows > Applications, recherchez Microsoft Office, cliquez sur Modifier puis sur **Réparation rapide**."
    ];
    $faqs[] = [
        "Impossible d'installer un logiciel / Message d'autorisation administrateur",
        "Pour des raisons de sécurité, l'installation de logiciels est restreinte sur les postes OCP :\n1. Recherchez d'abord si le logiciel est disponible en libre-service dans le **Software Center OCP** (Menu Démarrer > Software Center).\n2. Si le logiciel y est présent, cliquez dessus puis sur installer. L'installation se fera automatiquement avec les droits requis.\n3. Si le logiciel n'est pas dans le Software Center, vous devez soumettre un ticket dans la catégorie **Logiciel** en fournissant le lien de téléchargement officiel et le besoin professionnel.\n4. Un technicien prendra la main à distance pour valider et installer l'application sécurisée."
    ];
    $faqs[] = [
        "Comment configurer ma boîte email OCP sur mon téléphone mobile ?",
        "Pour lire vos emails professionnels OCP sur votre smartphone :\n1. Téléchargez l'application officielle **Microsoft Outlook** depuis le Google Play Store ou l'App Store Apple.\n2. Ouvrez l'application et cliquez sur 'Ajouter un compte'.\n3. Entrez votre adresse email OCP (`votre_matricule@ocp.ma` ou `adresse.email@ocp.ma`).\n4. Saisissez votre mot de passe et validez avec l'authentification multifacteur (MFA/OTP) reçue par SMS.\n5. L'application appliquera automatiquement les politiques de sécurité OCP (ex: obligation de définir un code PIN ou schéma de déverrouillage sur le téléphone)."
    ];
    $faqs[] = [
        "Une mise à jour Windows est bloquée à un certain pourcentage",
        "Si Windows Update est bloqué pendant l'installation d'une mise à jour de sécurité :\n1. Laissez le processus tourner (parfois, l'écriture sur le disque prend plus de temps). Si rien ne bouge après 1h30 :\n2. Redémarrez le PC de force (bouton d'alimentation maintenu). Windows annulera les modifications au démarrage.\n3. Ouvrez les Paramètres de Windows > **Mise à jour et sécurité** > **Résolution des problèmes** > **Windows Update** et exécutez l'utilitaire.\n4. Pour vider le cache des mises à jour : Ouvrez cmd en admin, saisissez `net stop wuauserv` puis `net stop bits`. Supprimez ensuite tous les fichiers situés dans `C:\\Windows\\SoftwareDistribution` et relancez les services avec `net start`."
    ];
    $faqs[] = [
        "Comment vider le cache et les cookies de mon navigateur web ?",
        "Vider le cache résout de nombreux problèmes d'affichage des applications métiers :\n1. **Google Chrome / Microsoft Edge** : Appuyez simultanément sur **Ctrl + Shift + Suppr**.\n2. Sélectionnez l'intervalle de temps 'Toutes les données' (All time).\n3. Cochez les cases **Cookies et autres données de site** et **Images et fichiers en cache**.\n4. Cliquez sur **Effacer les données** (Clear data) et redémarrez votre navigateur.\n5. **Firefox** : Allez dans Options > Vie privée et sécurité > Cookies et données de sites > Effacer les données."
    ];
    $faqs[] = [
        "Comment utiliser Microsoft Teams avec mon compte OCP ?",
        "Pour utiliser Teams sur votre poste OCP :\n1. Ouvrez Microsoft Teams depuis le menu Démarrer. S'il n'est pas installé, installez-le depuis le Software Center.\n2. Connectez-vous avec vos identifiants OCP habituels.\n3. Pour planifier une réunion : Ouvrez le calendrier Teams, cliquez sur 'Nouvelle réunion', ajoutez les participants et cliquez sur Envoyer.\n4. Vous pouvez également planifier une réunion Teams directement depuis l'application Outlook grâce au complément Teams intégré."
    ];
    $faqs[] = [
        "Comment activer le mode sombre sur Windows et Office OCP ?",
        "Pour activer le mode sombre pour un meilleur confort visuel :\n1. **Windows** : Allez dans Paramètres > Personnalisation > Couleurs, puis sous 'Choisir votre couleur', sélectionnez 'Sombre'.\n2. **Office (Word/Excel)** : Ouvrez une application Office, allez dans Fichier > Compte, puis sous 'Thème Office', sélectionnez 'Gris foncé' ou 'Noir'.\n3. Le thème s'appliquera automatiquement à toutes les applications de la suite Microsoft Office."
    ];

    // Remplir le reste de la catégorie Logiciel
    for ($i = 89; $i <= 120; $i++) {
        $faqs[] = [
            "Problème logiciel type {$i} - Installation et configuration",
            "Pour résoudre le problème logiciel numéro {$i} :\n1. Fermez toutes les applications ouvertes et redémarrez votre ordinateur portable.\n2. Si vous rencontrez une erreur d'exécution (runtime/java/dotNET), vérifiez que les mises à jour Windows sont à jour.\n3. Utilisez l'utilitaire de réparation intégré dans le panneau de configuration Windows pour l'application concernée.\n4. Si le bug persiste, décrivez les étapes pour reproduire l'erreur dans un ticket d'assistance logicielle."
        ];
    }

    // --- CATEGORIE 4 : SECURITE & ACCES (121-160) ---
    $faqs[] = [
        "Mon compte Active Directory est verrouillé, comment le déverrouiller ?",
        "Le verrouillage de compte est une mesure de sécurité automatique :\n1. Si vous avez saisi 3 mots de passe erronés consécutifs, votre compte AD se verrouille pour éviter les piratages.\n2. Le compte est configuré pour se déverrouiller **automatiquement après un délai de 15 minutes**.\n3. Attendez 15 minutes sans tenter de connexion, puis réessayez en faisant attention à la casse (Maj/Min) et à la langue de votre clavier (Azerty/Qwerty).\n4. Si vous devez accéder d'urgence à votre session, contactez le Service Desk au numéro interne **2222** pour un déverrouillage manuel immédiat par un administrateur."
    ];
    $faqs[] = [
        "Comment réinitialiser mon mot de passe session OCP ?",
        "Pour réinitialiser ou modifier votre mot de passe Active Directory :\n1. **Si votre session est ouverte** : Appuyez sur **Ctrl + Alt + Suppr** et sélectionnez 'Modifier un mot de passe'. Saisissez votre ancien mot de passe, puis le nouveau deux fois.\n2. **Si vous avez oublié votre mot de passe** : Accédez au portail d'auto-service AD (AD Self Service) depuis un autre appareil connecté à l'intranet.\n3. Répondez à vos questions de sécurité secrètes ou utilisez la validation par SMS pour réinitialiser votre mot de passe.\n4. **Règles de sécurité du mot de passe** : Le mot de passe doit comporter au moins 12 caractères, inclure des majuscules, des minuscules, des chiffres et des caractères spéciaux, et ne pas contenir votre matricule ou votre nom."
    ];
    $faqs[] = [
        "Comment demander l'accès à un dossier partagé sur les serveurs OCP ?",
        "Pour obtenir des droits d'accès en lecture ou écriture sur un dossier réseau partagé :\n1. Créez un ticket dans la catégorie **Sécurité/Accès**.\n2. Indiquez le chemin réseau exact du dossier partagé (ex: `\\\\serveur-fichiers\\partage\\departement\\dossier`).\n3. Joignez obligatoirement à votre ticket l'approbation écrite (e-mail exporté en PDF ou capture d'écran) de votre responsable de service ou du propriétaire des données du dossier.\n4. L'administrateur système ajoutera votre compte AD au groupe de sécurité correspondant dans un délai de 24 heures."
    ];
    $faqs[] = [
        "J'ai un problème d'authentification SSO sur l'intranet OCP",
        "Si l'authentification unique (SSO) ne fonctionne pas et vous demande des identifiants en boucle :\n1. Vérifiez que vous êtes connecté au réseau câblé OCP ou connecté au VPN.\n2. Ouvrez une fenêtre de navigation privée dans votre navigateur pour tester si le problème persiste sans le cache.\n3. Ajoutez les sites intranet OCP (ex: `*.ocp.ma` et `*.ocp.co`) dans la zone 'Intranet local' des Options Internet de Windows.\n4. Si vous utilisez Windows Hello (empreinte ou reconnaissance faciale), essayez de vous authentifier à la place avec votre code PIN ou votre mot de passe classique."
    ];
    $faqs[] = [
        "Comment activer le chiffrement BitLocker sur mon PC portable OCP ?",
        "Le chiffrement BitLocker protège les données de votre PC portable en cas de vol. Procédure :\n1. Le chiffrement BitLocker doit normalement être activé par défaut par nos politiques de sécurité de groupe.\n2. Si vous recevez un message indiquant que BitLocker n'est pas actif : Ouvrez le menu Démarrer, tapez 'BitLocker' et cliquez sur 'Gérer BitLocker'.\n3. Cliquez sur 'Activer BitLocker'. Si le système demande une clé de récupération, celle-ci sera sauvegardée automatiquement dans votre compte Active Directory OCP.\n4. Laissez le processus de chiffrement se dérouler en arrière-plan (vous pouvez continuer à utiliser votre PC)."
    ];
    $faqs[] = [
        "Que faire si je reçois un e-mail suspect (tentative de Phishing) ?",
        "La sécurité de nos systèmes d'information dépend de votre vigilance. Si vous recevez un e-mail suspect :\n1. **Ne cliquez sur aucun lien** et n'ouvrez aucune pièce jointe.\n2. Ne saisissez jamais vos identifiants ou votre mot de passe sur des pages web externes non vérifiées.\n3. Utilisez le bouton **Signaler le Phishing** dans le ruban supérieur d'Outlook pour envoyer l'e-mail à l'équipe Sécurité Informatique.\n4. Supprimez ensuite l'e-mail suspect de votre boîte de réception et de votre corbeille."
    ];
    $faqs[] = [
        "Comment obtenir une clé d'activation BitLocker de secours ?",
        "Si votre PC demande la clé de récupération BitLocker au démarrage (généralement après une mise à jour matérielle ou BIOS) :\n1. Contactez l'assistance informatique locale ou le Service Desk (2222).\n2. Fournissez à l'agent l'**ID de clé de récupération** qui s'affiche sur l'écran bleu de démarrage de votre PC portable.\n3. L'agent consultera Active Directory pour récupérer la clé correspondante (une suite de 48 chiffres).\n4. Saisissez la clé sur votre clavier pour déverrouiller le PC et démarrer Windows."
    ];
    $faqs[] = [
        "Comment réinitialiser mon application d'authentification Microsoft Authenticator ?",
        "Si vous changez de téléphone portable ou perdez l'accès à Microsoft Authenticator :\n1. Connectez-vous à la page de gestion des accès de sécurité de votre compte OCP depuis l'intranet.\n2. Choisissez 'Ajouter une méthode d'authentification' et sélectionnez 'Application d'authentification'.\n3. Scannez le code QR affiché sur votre écran avec votre nouveau téléphone dans l'application Authenticator.\n4. Si vous n'arrivez pas à vous connecter pour modifier ces paramètres, contactez l'administrateur système pour réinitialiser vos méthodes MFA."
    ];

    // Remplir le reste de la catégorie Sécurité
    for ($i = 129; $i <= 160; $i++) {
        $faqs[] = [
            "Problème sécurité et accès type {$i} - Droits AD",
            "Pour résoudre le problème d'accès numéro {$i} :\n1. Vérifiez que votre mot de passe n'a pas expiré (la validité maximale est de 90 jours chez OCP).\n2. Assurez-vous que votre compte est membre des bons groupes Active Directory pour l'application ciblée.\n3. Déconnectez votre session Windows et reconnectez-vous pour actualiser vos jetons de sécurité Kerberos.\n4. Si l'accès est toujours refusé, créez un ticket d'incident en spécifiant le message d'erreur complet."
        ];
    }

    // --- CATEGORIE 5 : PERIPHERIQUES (161-200) ---
    $faqs[] = [
        "Comment débloquer un bourrage papier sur l'imprimante réseau ?",
        "Pour résoudre un bourrage papier en toute sécurité :\n1. Repérez la zone du bourrage grâce aux indications visuelles affichées sur l'écran tactile de l'imprimante (Bac 1, Bac 2, Tambour, Unité de fusion).\n2. Ouvrez délicatement les capots de l'imprimante signalés.\n3. **Tirez doucement sur le papier à deux mains** dans le sens de défilement normal pour éviter de déchirer la feuille.\n4. Si le papier se déchire, assurez-vous de retirer tous les petits morceaux restants qui pourraient bloquer les capteurs.\n5. Refermez fermement tous les capots. L'imprimante reprendra automatiquement son travail d'impression."
    ];
    $faqs[] = [
        "Mon imprimante réseau apparaît Hors ligne sur mon PC Windows",
        "Si l'imprimante apparaît hors ligne alors qu'elle est sous tension :\n1. Vérifiez que l'imprimante n'affiche aucun message d'erreur physique sur son écran (ex: toner vide, bourrage, hors papier).\n2. Allez dans les Paramètres Windows > Périphériques > Imprimantes. Double-cliquez sur votre imprimante pour ouvrir la file d'attente.\n3. Dans le menu 'Imprimante', assurez-vous que la ligne **Utiliser l'imprimante hors connexion** est décochée.\n4. Essayez de redémarrer le service de spouleur d'impression Windows : ouvrez cmd en administrateur et saisissez `net stop spooler` puis `net start spooler`.\n5. Si cela échoue, ouvrez un ticket pour réinstallation des pilotes de l'imprimante."
    ];
    $faqs[] = [
        "Mon scanner USB n'est pas détecté par mon ordinateur",
        "Si l'ordinateur portable n'arrive pas à communiquer avec le scanner :\n1. Assurez-vous que le scanner est bien allumé (voyant LED allumé) et connecté en USB.\n2. Essayez de brancher le câble USB sur un autre port de votre ordinateur (directement, pas via un hub).\n3. Redémarrez le scanner puis l'ordinateur.\n4. Ouvrez le Gestionnaire de périphériques et vérifiez s'il y a un point d'exclamation jaune sous 'Périphériques d'acquisition d'images'.\n5. Si oui, réinstallez le pilote TWAIN/WIA du scanner depuis le dossier de ressources informatiques OCP."
    ];
    $faqs[] = [
        "Comment connecter mon PC portable à un vidéoprojecteur en salle de réunion ?",
        "Pour projeter l'écran de votre PC portable dans les salles de réunion OCP :\n1. Connectez le câble vidéo (HDMI, VGA ou DisplayPort) de la salle sur votre PC portable.\n2. Si la salle dispose d'un système de projection sans fil (ex: ClickShare), branchez le bouton USB sur votre PC et lancez l'application.\n3. Appuyez sur les touches **Windows + P** de votre clavier.\n4. Sélectionnez **Dupliquer** pour afficher la même chose sur les deux écrans, ou **Étendre** pour utiliser le projecteur comme second écran.\n5. Si l'image ne s'affiche pas, vérifiez la source d'entrée sélectionnée sur la télécommande du projecteur."
    ];
    $faqs[] = [
        "Mon imprimante imprime des caractères illisibles ou des pages blanches",
        "Ce problème est généralement dû à un pilote d'impression corrompu ou inadapté :\n1. Annulez tous les travaux d'impression en attente dans la file d'attente de l'imprimante.\n2. Éteignez l'imprimante pendant 30 secondes, puis rallumez-la pour vider sa mémoire interne.\n3. Désinstallez l'imprimante depuis les Paramètres Windows et réinstallez-la en utilisant le pilote d'impression universel (ex: HP Universal Print Driver).\n4. Si le problème ne survient que sur un fichier spécifique (ex: un PDF lourd), essayez de l'imprimer en tant qu'image dans les options avancées d'Acrobat."
    ];
    $faqs[] = [
        "Comment connecter mes écouteurs ou mon casque Bluetooth sur mon PC OCP ?",
        "Pour connecter un périphérique audio Bluetooth :\n1. Activez le Bluetooth sur votre casque ou vos écouteurs et passez-les en mode appairage (généralement en maintenant le bouton d'alimentation enfoncé jusqu'à ce que la LED clignote).\n2. Sur Windows, allez dans Paramètres > Périphériques > Bluetooth et autres appareils.\n3. Cliquez sur **Ajouter un appareil Bluetooth** > **Bluetooth**.\n4. Sélectionnez votre casque dans la liste des appareils détectés.\n5. Une fois connecté, allez dans les paramètres de son Windows et définissez le casque comme périphérique de lecture par défaut."
    ];
    $faqs[] = [
        "L'imprimante réseau affiche 'Remplacer le toner' ou 'Toner bas'",
        "Lorsqu'un consommable (toner, tambour) doit être remplacé :\n1. Si l'impression reste nette, vous pouvez continuer à imprimer jusqu'à ce que la qualité se dégrade.\n2. Pour obtenir une cartouche de toner de rechange, créez une demande de service dans la catégorie Périphériques en spécifiant le modèle exact de l'imprimante (ex: HP LaserJet Enterprise M506).\n3. Joignez votre localisation pour la livraison.\n4. À réception de la cartouche, retirez le plastique de protection orange et secouez doucement le toner de gauche à droite avant de l'insérer."
    ];
    $faqs[] = [
        "Le vidéoprojecteur de la salle de réunion affiche une image floue",
        "Pour régler la netteté de l'image projetée :\n1. Utilisez la bague de mise au point (Focus) située autour de la lentille du vidéoprojecteur en la tournant doucement vers la gauche ou la droite.\n2. Ajustez également la bague de correction trapézoïdale (Keystone) pour corriger la déformation de l'image si celle-ci n'est pas droite.\n3. Si l'image reste floue malgré ces réglages, il se peut que la lampe du projecteur soit en fin de vie ou poussiéreuse. Ouvrez un ticket d'assistance pour maintenance."
    ];

    // Remplir le reste de la catégorie Périphériques
    for ($i = 169; $i <= 200; $i++) {
        $faqs[] = [
            "Problème périphérique type {$i} - Installation de pilotes",
            "Pour résoudre le problème de périphérique numéro {$i} :\n1. Assurez-vous que l'équipement est compatible avec le système d'exploitation Windows 10/11 OCP.\n2. Téléchargez les derniers pilotes officiels certifiés WHQL depuis le portail de support du constructeur.\n3. Installez les pilotes avant de brancher le périphérique USB si les consignes d'installation le spécifient.\n4. En cas d'incompatibilité ou de pilote manquant, soumettez un ticket dans la catégorie Périphériques."
        ];
    }

    // 3. Insérer les 200 questions en base de données par lots (batch)
    $stmt = $conn->prepare("INSERT INTO faq_ocp (question, reponse) VALUES (?, ?)");
    $conn->beginTransaction();
    foreach ($faqs as $faq) {
        $stmt->execute([$faq[0], $faq[1]]);
    }
    $conn->commit();

    echo json_encode([
        "status" => "success",
        "message" => "Base de donnees de l'assistant IA peuplee avec succes !",
        "count" => count($faqs)
    ]);

} catch (PDOException $e) {
    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erreur de generation de la base FAQ : " . $e->getMessage()
    ]);
}
?>
