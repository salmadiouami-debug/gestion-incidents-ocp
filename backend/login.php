<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host = "localhost";
$db_name = "ocp_incident";
$username = "root";
$password = "";

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->exec("set names utf8");
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => "Erreur DB: " . $e->getMessage()]);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->matricule) && !empty($data->password)) {
    $query = "SELECT * FROM users WHERE matricule = :matricule LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":matricule", $data->matricule);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $passwordMatched = false;
        // Vérifier si le mot de passe stocké est un hash bcrypt (commence par $2y$, $2a$ ou $2x$)
        $isBcrypt = (substr($user['password'], 0, 4) === '$2y$' || substr($user['password'], 0, 4) === '$2a$' || substr($user['password'], 0, 4) === '$2x$');

        if ($isBcrypt) {
            $passwordMatched = password_verify($data->password, $user['password']);
        } else {
            // Comparaison directe pour les mots de passe hérités en clair
            if ($data->password === $user['password']) {
                $passwordMatched = true;
                
                // Migration automatique du mot de passe en base de données vers bcrypt
                try {
                    $newHash = password_hash($data->password, PASSWORD_BCRYPT);
                    $updateStmt = $conn->prepare("UPDATE users SET password = :hash WHERE id = :id");
                    $updateStmt->execute([':hash' => $newHash, ':id' => $user['id']]);
                } catch(Exception $e) {
                    // Ignorer l'erreur pour ne pas bloquer la connexion
                }
            }
        }

        if ($passwordMatched) {
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "user" => [
                    "id" => $user['id'],
                    "matricule" => $user['matricule'],
                    "role" => $user['role'],
                    "nom_complet" => $user['nom_complet']
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Matricule ou mot de passe incorrect."]);
        }
    } else {
        http_response_code(401);
        echo json_encode(["message" => "Matricule ou mot de passe incorrect."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Données incomplètes."]);
}
?>