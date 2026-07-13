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
    $stmt = $conn->query("SELECT * FROM equipements ORDER BY date_creation DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("INSERT INTO equipements (marque, modele, numero_serie, type, statut, localisation, date_achat, date_garantie) VALUES (?,?,?,?,?,?,?,?)");
    $stmt->execute([$data['marque'], $data['modele'], $data['numero_serie'], $data['type'], $data['statut'], $data['localisation'], $data['date_achat'], $data['date_garantie']]);
    echo json_encode(['status' => 'success', 'id' => $conn->lastInsertId()]);
} elseif ($method === 'PUT') {
    $id = $_GET['id'];
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("UPDATE equipements SET marque=?, modele=?, numero_serie=?, type=?, statut=?, localisation=?, date_achat=?, date_garantie=? WHERE id=?");
    $stmt->execute([$data['marque'], $data['modele'], $data['numero_serie'], $data['type'], $data['statut'], $data['localisation'], $data['date_achat'], $data['date_garantie'], $id]);
    echo json_encode(['status' => 'success']);
} elseif ($method === 'DELETE') {
    $id = $_GET['id'];
    $conn->prepare("DELETE FROM equipements WHERE id=?")->execute([$id]);
    echo json_encode(['status' => 'success']);
}
?>