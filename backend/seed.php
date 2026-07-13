<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$host = "localhost";
$db_name = "ocp_incident";
$username = "root";
$password = "";

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->exec("set names utf8");

    // 1. Récupérer les utilisateurs existants
    $demandeurs = $conn->query("SELECT id FROM users WHERE role='demandeur'")->fetchAll(PDO::FETCH_COLUMN);
    $techniciens = $conn->query("SELECT id FROM users WHERE role='technicien'")->fetchAll(PDO::FETCH_COLUMN);

    // Si pas d'utilisateurs, créer des utilisateurs de test avec mots de passe hashés
    $hashedDefaultPass = password_hash('123456', PASSWORD_BCRYPT);
    if (empty($demandeurs)) {
        $stmtUser = $conn->prepare("INSERT INTO users (matricule, nom_complet, role, password) VALUES (?, ?, 'demandeur', ?)");
        $stmtUser->execute(['DEM001', 'Amine El Amrani', $hashedDefaultPass]);
        $stmtUser->execute(['DEM002', 'Youssef Bennani', $hashedDefaultPass]);
        $stmtUser->execute(['DEM003', 'Sara Tazi', $hashedDefaultPass]);
        $demandeurs = $conn->query("SELECT id FROM users WHERE role='demandeur'")->fetchAll(PDO::FETCH_COLUMN);
    }
    if (empty($techniciens)) {
        $stmtUser = $conn->prepare("INSERT INTO users (matricule, nom_complet, role, password) VALUES (?, ?, 'technicien', ?)");
        $stmtUser->execute(['TECH001', 'Anas El Fassi', $hashedDefaultPass]);
        $stmtUser->execute(['TECH002', 'Fatima Zahra', $hashedDefaultPass]);
        $techniciens = $conn->query("SELECT id FROM users WHERE role='technicien'")->fetchAll(PDO::FETCH_COLUMN);
    }

    // 2. Générer 15 équipements réalistes
    $marques = ['HP', 'Dell', 'Lenovo', 'Cisco', 'Kyocera', 'Huawei', 'Apple'];
    $types = ['Laptop', 'Desktop', 'Imprimante', 'Switch', 'Routeur', 'Serveur'];
    $localisations = ['Direction Generale', 'Bureau Exploitation', 'Service Reseau', 'Salle Serveur A', 'Departement RH', 'Production Mine'];
    
    $equipementsData = [];
    for ($i = 1; $i <= 50; $i++) {
        $type = $types[array_rand($types)];
        $marque = $marques[array_rand($marques)];
        $modele = $type . " " . rand(300, 9000) . " Pro";
        $serie = "SN-" . strtoupper(bin2hex(random_bytes(4)));
        $statut = ['Active', 'Critical', 'Inactive'][rand(0, 2)];
        $loc = $localisations[array_rand($localisations)];
        $achat = date('Y-m-d', strtotime('-' . rand(1, 4) . ' years -' . rand(1, 11) . ' months'));
        $garantie = date('Y-m-d', strtotime($achat . ' + 3 years'));

        $equipementsData[] = [$marque, $modele, $serie, $type, $statut, $loc, $achat, $garantie];
    }

    $stmtEquip = $conn->prepare("INSERT INTO equipements (marque, modele, numero_serie, type, statut, localisation, date_achat, date_garantie) VALUES (?,?,?,?,?,?,?,?)");
    foreach ($equipementsData as $eq) {
        $stmtEquip->execute($eq);
    }

    // Récupérer les IDs des équipements insérés
    $equipementIds = $conn->query("SELECT id FROM equipements")->fetchAll(PDO::FETCH_COLUMN);

    // 3. Générer 40 tickets/incidents réalistes
    $categories = ['Réseau', 'Matériel', 'Logiciel', 'Sécurité/Accès', 'Serveur', 'Périphérique'];
    $typesIncident = ['Incident', 'Request', 'Problem'];
    $priorites = ['FAIBLE', 'MOYEN', 'CRITIQUE'];
    $statuts = ['EN_ATTENTE', 'EN_COURS', 'RESOLU', 'FERME'];

    $incidentsTemplates = [
        'Réseau' => [
            ['titre' => 'Coupure totale de la connexion WiFi', 'desc' => 'Impossible de se connecter au WiFi OCP-INVITES depuis ce matin. Pas de signal.'],
            ['titre' => 'Lenteur extrême du réseau local', 'desc' => 'Les transferts de fichiers vers le serveur partagé prennent énormément de temps.'],
            ['titre' => 'Problème de connexion au VPN OCP', 'desc' => 'Erreur TLS lors de la tentative de connexion à distance via FortiClient.'],
            ['titre' => 'Perte d\'accès à internet', 'desc' => 'Le câble réseau est branché mais pas d\'accès internet. IP en 169.254.*.*.']
        ],
        'Matériel' => [
            ['titre' => 'PC ne démarre plus après coupure de courant', 'desc' => 'L\'unité centrale ne donne aucun signe de vie. Le voyant de l\'alimentation reste éteint.'],
            ['titre' => 'Écran Dell qui scintille continuellement', 'desc' => 'L\'affichage saute toutes les 5 secondes, rendant le travail impossible.'],
            ['titre' => 'Clavier de PC portable défectueux', 'desc' => 'Plusieurs touches ne répondent plus sur le clavier intégré.'],
            ['titre' => 'Problème de chargeur de batterie', 'desc' => 'Le PC ne charge plus lorsqu\'il est branché sur secteur. Batterie à 3%.']
        ],
        'Logiciel' => [
            ['titre' => 'Mise à jour Windows bloquée à 45%', 'desc' => 'Le système est bloqué depuis hier soir sur l\'installation d\'une mise à jour de sécurité.'],
            ['titre' => 'Erreur critique lors du lancement d\'Outlook', 'desc' => 'L\'application Outlook crash immédiatement avec le code d\'erreur 0x8004010F.'],
            ['titre' => 'Impossible d\'installer le logiciel métier OCP', 'desc' => 'Le programme d\'installation refuse de se lancer pour manque de droits administrateur.'],
            ['titre' => 'Licence Excel expirée', 'desc' => 'Un message indique que le produit n\'est pas activé, les fonctionnalités sont bloquées.']
        ],
        'Sécurité/Accès' => [
            ['titre' => 'Compte Active Directory verrouillé', 'desc' => 'Après 3 tentatives de mot de passe erronés, mon compte professionnel est bloqué.'],
            ['titre' => 'Demande d\'accès au dossier partagé RH', 'desc' => 'Besoin des droits en lecture/écriture sur le dossier partagé des recrutements.'],
            ['titre' => 'Problème d\'authentification SSO', 'desc' => 'Erreur d\'autorisation lors de l\'accès au portail OCP Intranet.'],
            ['titre' => 'Réinitialisation de mot de passe', 'desc' => 'J\'ai oublié mon mot de passe suite à mon retour de congé.']
        ],
        'Périphérique' => [
            ['titre' => 'Bourrage papier systématique sur l\'imprimante', 'desc' => 'Dès qu\'une impression est lancée, le papier se bloque au niveau du tambour.'],
            ['titre' => 'Scanner non détecté par le poste de travail', 'desc' => 'L\'application de numérisation indique "Aucun scanner détecté". Câbles vérifiés.'],
            ['titre' => 'Imprimante LaserJet hors ligne', 'desc' => 'L\'imprimante réseau apparaît hors ligne pour tous les utilisateurs du service.']
        ]
    ];

    $stmtInc = $conn->prepare("INSERT INTO incidents (titre, description, priorite, statut, type, categorie, demandeur_id, technicien_id, equipement_id, date_creation, date_resolution, solution, diagnostic) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");

    for ($i = 0; $i < 150; $i++) {
        $cat = $categories[array_rand($categories)];
        $templates = $incidentsTemplates[$cat] ?? $incidentsTemplates['Logiciel'];
        $tmpl = $templates[array_rand($templates)];
        
        $titre = $tmpl['titre'] . " #" . rand(10, 99);
        $desc = $tmpl['desc'] . "\nSignalé par le personnel d'exploitation.";
        $priorite = $priorites[rand(0, 2)];
        
        // Distribution logique des statuts
        $statut = $statuts[rand(0, 3)];
        
        $type = $typesIncident[rand(0, 2)];
        $demandeur = $demandeurs[array_rand($demandeurs)];
        
        $tech = null;
        $solution = null;
        $diagnostic = null;
        $resolutionDate = null;
        
        if ($statut !== 'EN_ATTENTE') {
            $tech = $techniciens[array_rand($techniciens)];
        }
        
        if ($statut === 'RESOLU' || $statut === 'FERME') {
            $diagnostic = "Problème identifié et analysé. Intervention effectuée.";
            $solution = "Opération de dépannage réussie. Service rétabli avec succès.";
            $resolutionDate = date('Y-m-d H:i:s', strtotime('-' . rand(1, 10) . ' days'));
        }

        $equipement = $equipementIds[array_rand($equipementIds)];
        $creationDate = date('Y-m-d H:i:s', strtotime('-' . rand(11, 30) . ' days -' . rand(1, 23) . ' hours'));

        $stmtInc->execute([
            $titre,
            $desc,
            $priorite,
            $statut,
            $type,
            $cat,
            $demandeur,
            $tech,
            $equipement,
            $creationDate,
            $resolutionDate,
            $solution,
            $diagnostic
        ]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Base de donnees peuplee avec succes !",
        "counts" => [
            "equipements_crees" => 50,
            "incidents_crees" => 150,
            "demandeurs_totaux" => count($demandeurs),
            "techniciens_totaux" => count($techniciens)
        ]
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erreur de generation : " . $e->getMessage()
    ]);
}
?>
