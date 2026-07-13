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

    // Vérifier si la colonne pieces_jointes existe déjà
    $stmt = $conn->query("SHOW COLUMNS FROM incidents LIKE 'pieces_jointes'");
    $columnExists = $stmt->fetch();

    if (!$columnExists) {
        $conn->exec("ALTER TABLE incidents ADD COLUMN pieces_jointes LONGTEXT DEFAULT NULL");
        echo json_encode([
            "status" => "success",
            "message" => "Migration reussie : La colonne 'pieces_jointes' a ete ajoutee avec succes."
        ]);
    } else {
        echo json_encode([
            "status" => "success",
            "message" => "La colonne 'pieces_jointes' existe deja dans la table 'incidents'."
        ]);
    }

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erreur de migration : " . $e->getMessage()
    ]);
}
?>
