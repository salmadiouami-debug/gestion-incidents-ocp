<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

$conn = new PDO("mysql:host=localhost;dbname=ocp_incident", "root", "");
$conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$conn->exec("set names utf8");

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $role = $_GET['role'] ?? 'admin';
    $user_id = $_GET['user_id'] ?? null;

    if ($role === 'technicien' && $user_id) {
        $stmt = $conn->prepare("SELECT i.*, u1.nom_complet as demandeur_nom, u2.nom_complet as technicien_nom, e.marque, e.modele FROM incidents i LEFT JOIN users u1 ON i.demandeur_id = u1.id LEFT JOIN users u2 ON i.technicien_id = u2.id LEFT JOIN equipements e ON i.equipement_id = e.id WHERE i.technicien_id = ? ORDER BY i.date_creation DESC");
        $stmt->execute([$user_id]);
    } elseif ($role === 'demandeur' && $user_id) {
        $stmt = $conn->prepare("SELECT i.*, u1.nom_complet as demandeur_nom, u2.nom_complet as technicien_nom, e.marque, e.modele FROM incidents i LEFT JOIN users u1 ON i.demandeur_id = u1.id LEFT JOIN users u2 ON i.technicien_id = u2.id LEFT JOIN equipements e ON i.equipement_id = e.id WHERE i.demandeur_id = ? ORDER BY i.date_creation DESC");
        $stmt->execute([$user_id]);
    } else {
        $stmt = $conn->prepare("SELECT i.*, u1.nom_complet as demandeur_nom, u2.nom_complet as technicien_nom, e.marque, e.modele FROM incidents i LEFT JOIN users u1 ON i.demandeur_id = u1.id LEFT JOIN users u2 ON i.technicien_id = u2.id LEFT JOIN equipements e ON i.equipement_id = e.id ORDER BY i.date_creation DESC");
        $stmt->execute();
    }
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("INSERT INTO incidents (titre, description, priorite, statut, type, categorie, demandeur_id, technicien_id, equipement_id, pieces_jointes) VALUES (?,?,?,?,?,?,?,?,?,?)");
    $stmt->execute([
        $data['titre'],
        $data['description'],
        $data['priorite'],
        $data['statut'] ?? 'EN_ATTENTE',
        $data['type'] ?? 'Incident',
        $data['categorie'],
        $data['demandeur_id'],
        $data['technicien_id'] ?? null,
        $data['equipement_id'] ?? null,
        isset($data['pieces_jointes']) ? (is_string($data['pieces_jointes']) ? $data['pieces_jointes'] : json_encode($data['pieces_jointes'])) : null
    ]);
    echo json_encode(['status' => 'success', 'id' => $conn->lastInsertId()]);

} elseif ($method === 'PUT') {
    $id = $_GET['id'];
    $data = json_decode(file_get_contents("php://input"), true);
    $fields = [];
    $values = [];
    foreach (['statut', 'priorite', 'technicien_id', 'diagnostic', 'solution', 'commentaire'] as $f) {
        if (isset($data[$f])) { $fields[] = "$f = ?"; $values[] = $data[$f]; }
    }
    if ($data['statut'] === 'RESOLU') { $fields[] = "date_resolution = NOW()"; }
    $values[] = $id;
    $stmt = $conn->prepare("UPDATE incidents SET " . implode(', ', $fields) . " WHERE id = ?");
    $stmt->execute($values);
    echo json_encode(['status' => 'success']);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'];
    $conn->prepare("DELETE FROM incidents WHERE id = ?")->execute([$id]);
    echo json_encode(['status' => 'success']);
}
?>