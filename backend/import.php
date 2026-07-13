<?php
// ══════════════════════════════════════════════════════════════════════
// import_dataset.php — Script d'import du dataset Kaggle dans MySQL
// Placer dans : htdocs/api/tools/import_dataset.php
// Exécuter UNE SEULE FOIS via : http://localhost/api/tools/import_dataset.php
// ══════════════════════════════════════════════════════════════════════

// Sécurité : désactiver après import
define('IMPORT_KEY', 'ocp_import_2026');
if (($_GET['key'] ?? '') !== IMPORT_KEY) {
    die('Accès refusé. Paramètre key requis.');
}

require_once '../config/database.php';

$csvFile = __DIR__ . '/kaggle_dataset.json'; // fichier JSON exporté depuis Python
if (!file_exists($csvFile)) {
    die('Fichier kaggle_dataset.json introuvable.');
}

$data = json_decode(file_get_contents($csvFile), true);
$total = count($data);
$inserted = 0;
$errors = 0;

$stmt = $pdo->prepare("
    INSERT IGNORE INTO kaggle_incidents 
    (subject, body, answer, type, queue, priority, tags)
    VALUES (:subject, :body, :answer, :type, :queue, :priority, :tags)
");

foreach ($data as $row) {
    try {
        $stmt->execute([
            ':subject'  => mb_substr($row['subject'] ?? '', 0, 500),
            ':body'     => mb_substr($row['body']    ?? '', 0, 2000),
            ':answer'   => mb_substr($row['answer']  ?? '', 0, 3000),
            ':type'     => $row['type']     ?? 'Incident',
            ':queue'    => $row['queue']    ?? 'Technical Support',
            ':priority' => $row['priority'] ?? 'medium',
            ':tags'     => mb_substr($row['tags'] ?? '', 0, 300),
        ]);
        $inserted++;
    } catch (Exception $e) {
        $errors++;
    }

    // Afficher progression
    if ($inserted % 500 === 0) {
        echo "✅ {$inserted}/{$total} importés...<br>";
        flush();
        ob_flush();
    }
}

echo "<br><strong>✅ Import terminé : {$inserted} records insérés, {$errors} erreurs.</strong>";
echo "<br>⚠️ Supprimez ce fichier après utilisation !";