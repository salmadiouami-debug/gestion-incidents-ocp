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

    // Assurer que le champ password est assez long pour stocker le hash bcrypt (60 caracteres)
    $conn->exec("ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NOT NULL");

    // Récupérer tous les utilisateurs
    $users = $conn->query("SELECT id, password FROM users")->fetchAll(PDO::FETCH_ASSOC);
    $migratedCount = 0;

    $updateStmt = $conn->prepare("UPDATE users SET password = :hash WHERE id = :id");

    foreach ($users as $user) {
        $pass = $user['password'];
        // Si le mot de passe n'est pas déjà un hash bcrypt
        $isBcrypt = (substr($pass, 0, 4) === '$2y$' || substr($pass, 0, 4) === '$2a$' || substr($pass, 0, 4) === '$2x$');
        
        if (!$isBcrypt) {
            $newHash = password_hash($pass, PASSWORD_BCRYPT);
            $updateStmt->execute([
                ':hash' => $newHash,
                ':id' => $user['id']
            ]);
            $migratedCount++;
        }
    }

    echo json_encode([
        "status" => "success",
        "message" => "Migration des mots de passe terminee avec succes !",
        "counts" => [
            "utilisateurs_totaux" => count($users),
            "mots_de_passe_securises" => $migratedCount
        ]
    ]);

} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erreur lors de la migration : " . $e->getMessage()
    ]);
}
?>
