<?php
/**
 * Script d'importation optimisé pour kaggle_dataset.json dans kaggle_incidents
 */

// 1. Augmenter temporairement les limites de ressources
set_time_limit(0);
ini_set('memory_limit', '512M');

// 2. Désactiver le buffering de sortie pour l'affichage en temps réel dans le navigateur
if (ob_get_level() > 0) {
    ob_end_clean();
}
// Désactiver le buffering d'Apache / Nginx si possible
header('X-Content-Type-Options: nosniff');
header('Content-type: text/html; charset=utf-8');
header('Cache-Control: no-cache');

echo "<html><head><title>Importation de Dataset</title>";
echo "<style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f8f9fa; color: #333; padding: 20px; }
    h2 { color: #0d7a38; border-bottom: 2px solid #10a54a; padding-bottom: 10px; }
    .progress-box { background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 15px; margin-top: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); max-height: 400px; overflow-y: auto; }
    .log-line { margin: 5px 0; font-family: monospace; font-size: 0.9rem; }
    .success-text { color: #28a745; font-weight: bold; }
    .error-text { color: #dc3545; font-weight: bold; }
</style></head><body>";
echo "<h2>Importation du fichier JSON dans MySQL (Table: kaggle_incidents)</h2>";
echo "<div class='progress-box'>";
echo "<div class='log-line'>Démarrage du processus...</div>";
flush();

// 3. Configuration de la base de données
$host = 'localhost';
$db   = 'ocp_incidents';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
    echo "<div class='log-line success-text'>Connexion réussie à la base de données '$db'.</div>";
    flush();
} catch (\PDOException $e) {
    echo "<div class='log-line error-text'>Erreur de connexion : " . htmlspecialchars($e->getMessage()) . "</div>";
    echo "</div></body></html>";
    flush();
    exit;
}

// 4. Lecture et parsing du fichier JSON
$json_file = 'C:/xampp2/htdocs/api/tools/kaggle_dataset.json';
echo "<div class='log-line'>Lecture du fichier JSON : $json_file ...</div>";
flush();

if (!file_exists($json_file)) {
    // Essai avec un chemin relatif alternatif au cas où
    $json_file_alt = __DIR__ . '/kaggle_dataset.json';
    if (file_exists($json_file_alt)) {
        $json_file = $json_file_alt;
        echo "<div class='log-line'>Fichier trouvé à l'emplacement alternatif : $json_file</div>";
    } else {
        echo "<div class='log-line error-text'>Erreur : Le fichier kaggle_dataset.json n'existe pas.</div>";
        echo "</div></body></html>";
        flush();
        exit;
    }
}

// Lire le contenu du fichier JSON
$json_content = file_get_contents($json_file);
if ($json_content === false) {
    echo "<div class='log-line error-text'>Erreur lors de la lecture du fichier.</div>";
    echo "</div></body></html>";
    flush();
    exit;
}

echo "<div class='log-line'>Parsing des données JSON...</div>";
flush();

$data = json_decode($json_content, true);

if ($data === null) {
    echo "<div class='log-line error-text'>Erreur de syntaxe JSON : " . htmlspecialchars(json_last_error_msg()) . "</div>";
    echo "</div></body></html>";
    flush();
    exit;
}

$total_records = count($data);
echo "<div class='log-line success-text'>JSON lu avec succès ! Nombre d'enregistrements trouvés : " . number_format($total_records) . "</div>";
flush();

if ($total_records === 0) {
    echo "<div class='log-line error-text'>Aucune donnée à insérer.</div>";
    echo "</div></body></html>";
    flush();
    exit;
}

// 5. Préparation dynamique de la requête d'insertion
$first_row = $data[0];
$fields = array_keys($first_row);
$backticked_fields = array_map(function($field) {
    return "`$field`";
}, $fields);

$placeholders = array_map(function($field) {
    return ":$field";
}, $fields);

$sql = "INSERT INTO `kaggle_incidents` (" . implode(', ', $backticked_fields) . ") VALUES (" . implode(', ', $placeholders) . ")";
$stmt = $pdo->prepare($sql);

echo "<div class='log-line'>Requête d'insertion préparée pour les colonnes : " . implode(', ', $fields) . "</div>";
flush();

// 6. Insertion par transactions en lots (chunks) de 500 lignes
$chunk_size = 500;
$inserted = 0;

echo "<div class='log-line'>Début de l'insertion en base de données...</div>";
flush();

$pdo->beginTransaction();

foreach ($data as $index => $row) {
    $bind_params = [];
    foreach ($fields as $field) {
        if (isset($row[$field])) {
            // Si la valeur est un tableau ou un objet, on la sérialise en JSON
            if (is_array($row[$field]) || is_object($row[$field])) {
                $bind_params[":$field"] = json_encode($row[$field]);
            } else {
                $bind_params[":$field"] = $row[$field];
            }
        } else {
            $bind_params[":$field"] = null;
        }
    }

    try {
        $stmt->execute($bind_params);
        $inserted++;
    } catch (\Exception $e) {
        // En cas d'erreur sur un enregistrement, on annule la transaction courante
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        echo "<div class='log-line error-text'>Erreur à l'enregistrement index $index : " . htmlspecialchars($e->getMessage()) . "</div>";
        echo "</div></body></html>";
        flush();
        exit;
    }

    if ($inserted % $chunk_size === 0) {
        $pdo->commit();
        echo "<div class='log-line'>🔄 " . number_format($inserted) . " / " . number_format($total_records) . " enregistrements insérés (lot validé).</div>";
        flush();
        // Démarrer la transaction suivante
        $pdo->beginTransaction();
    }
}

// Valider le reliquat d'enregistrements
if ($pdo->inTransaction()) {
    $pdo->commit();
}

echo "<div class='log-line success-text'>🎉 Importation terminée avec succès !</div>";
echo "<div class='log-line success-text'>Total final : " . number_format($inserted) . " / " . number_format($total_records) . " incidents insérés dans la table `kaggle_incidents`.</div>";
echo "</div>";
echo "</body></html>";
flush();
