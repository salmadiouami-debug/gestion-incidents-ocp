<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new PDO("mysql:host=localhost;dbname=ocp_incident", "root", "");
$conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$stats = [];

$stats['total'] = $conn->query("SELECT COUNT(*) FROM incidents")->fetchColumn();
$stats['resolus'] = $conn->query("SELECT COUNT(*) FROM incidents WHERE statut='RESOLU'")->fetchColumn();
$stats['en_cours'] = $conn->query("SELECT COUNT(*) FROM incidents WHERE statut='EN_COURS'")->fetchColumn();
$stats['en_attente'] = $conn->query("SELECT COUNT(*) FROM incidents WHERE statut='EN_ATTENTE'")->fetchColumn();
$stats['critiques'] = $conn->query("SELECT COUNT(*) FROM incidents WHERE priorite='CRITIQUE'")->fetchColumn();
$stats['equipements'] = $conn->query("SELECT COUNT(*) FROM equipements")->fetchColumn();
$stats['techniciens'] = $conn->query("SELECT COUNT(*) FROM users WHERE role='technicien'")->fetchColumn();
$stats['taux_resolution'] = $stats['total'] > 0 ? round(($stats['resolus'] / $stats['total']) * 100, 1) : 0;

$stats['par_type'] = $conn->query("SELECT type, COUNT(*) as count FROM incidents GROUP BY type")->fetchAll(PDO::FETCH_ASSOC);
$stats['par_priorite'] = $conn->query("SELECT priorite, COUNT(*) as count FROM incidents GROUP BY priorite")->fetchAll(PDO::FETCH_ASSOC);
$stats['par_categorie'] = $conn->query("SELECT categorie, COUNT(*) as count FROM incidents GROUP BY categorie ORDER BY count DESC LIMIT 5")->fetchAll(PDO::FETCH_ASSOC);
$stats['par_role'] = $conn->query("SELECT role, COUNT(*) as count FROM users GROUP BY role")->fetchAll(PDO::FETCH_ASSOC);
$stats['equipements_par_type'] = $conn->query("SELECT type, COUNT(*) as count FROM equipements GROUP BY type")->fetchAll(PDO::FETCH_ASSOC);
$stats['equipements_par_statut'] = $conn->query("SELECT statut, COUNT(*) as count FROM equipements GROUP BY statut")->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($stats);
?>