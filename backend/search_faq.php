<?php
// 1. Gestion complète de CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// 2. Connexion à la base de données
$host = "localhost";
$db   = "assistant_ocp"; 
$user = "root";
$pass = "";

$conn = new mysqli($host, $user, $pass, $db);

// Zidna 'mb4' bach les accents b7al 'é' o 'à' ykhrjo mzyanin w maykhrbquch l-JSON
$conn->set_charset("utf8mb4");

if ($conn->connect_error) {
    echo json_encode([
        "trouve" => false,
        "reponse" => "Erreur de connexion à la base de données."
    ]);
    exit;
}

$question = isset($_GET['q']) ? trim($_GET['q']) : '';

if (empty($question)) {
    echo json_encode([
        "trouve" => false,
        "reponse" => "Veuillez poser une question."
    ]);
    exit;
}

// 3. Tariqat l-ba7t l-jdida (Mzyana l-FAQ)
// Hna nqelbo 3la l-mots-clés kamlin (AND) machi (OR) bach njibo l-jawb b-dabt
$words = explode(' ', $question);
$conditions = [];
$params = [];
$types = '';

foreach ($words as $word) {
    $word = trim($word);
    // Nqelbo ghir b l-kelmat li fihom ktr mn 2 7orouf
    if (strlen($word) > 2) { 
        // Nqelbo f l-question blast reponse bach tkon l-diqqa ktr
        $conditions[] = "question LIKE ?"; 
        $params[] = "%$word%";
        $types .= 's';
    }
}

// Ila kant l-question fiha ghir kelmat sghar
if (empty($conditions)) {
    $conditions[] = "question LIKE ?";
    $params[] = "%$question%";
    $types .= 's';
}

// Jem3o l-conditions b 'AND' (Koulchi khasso ykon)
$sql = "SELECT question, reponse FROM faq_ocp WHERE (" . implode(' AND ', $conditions) . ") LIMIT 1";
$stmt = $conn->prepare($sql);

if ($stmt) {
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode([
            "trouve" => true,
            "question" => $row['question'],
            "reponse" => $row['reponse']
        ]);
    } else {
        echo json_encode([
            "trouve" => false,
            "question" => $question,
            "reponse" => "Je n'ai pas trouvé de réponse précise dans la base de connaissances de l'OCP."
        ]);
    }
    $stmt->close();
} else {
    echo json_encode([
        "trouve" => false,
        "reponse" => "Erreur de syntaxe lors de la préparation de la requête SQL."
    ]);
}

$conn->close();
?>