<?php
// ══════════════════════════════════════════════════════════════════════
// api/rag/search.php — Recherche RAG dans le dataset Kaggle
// Retourne les 3 incidents les plus similaires à la requête
// ══════════════════════════════════════════════════════════════════════
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once '../config/database.php';

$query    = trim($_GET['q'] ?? '');
$priority = $_GET['priority'] ?? null;
$limit    = (int)($_GET['limit'] ?? 3);

if (empty($query)) {
    echo json_encode(['results' => [], 'count' => 0]);
    exit;
}

// ── Recherche FULLTEXT MySQL ──────────────────────────────────────────
// NATURAL LANGUAGE MODE = recherche sémantique sur subject+body+answer+tags
try {
    $sql = "
        SELECT 
            id, subject, answer, type, queue, priority, tags,
            MATCH(subject, body, answer, tags) 
            AGAINST (:q IN NATURAL LANGUAGE MODE) AS score
        FROM kaggle_incidents
        WHERE MATCH(subject, body, answer, tags) 
              AGAINST (:q2 IN NATURAL LANGUAGE MODE)
    ";

    $params = [':q' => $query, ':q2' => $query];

    // Filtrer par priorité si précisé
    if ($priority) {
        $sql .= " AND priority = :priority";
        $params[':priority'] = $priority;
    }

    $sql .= " ORDER BY score DESC LIMIT :limit";

    $stmt = $pdo->prepare($sql);
    foreach ($params as $k => $v) {
        $stmt->bindValue($k, $v);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();

    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Calculer confiance (score normalisé entre 0 et 100)
    $maxScore = !empty($results) ? max(array_column($results, 'score')) : 1;
    
    $formatted = array_map(function($r) use ($maxScore) {
        $confidence = $maxScore > 0 
            ? min(99, round(($r['score'] / $maxScore) * 95) + 5) 
            : 70;
        return [
            'id'         => (int)$r['id'],
            'subject'    => $r['subject'],
            'answer'     => $r['answer'],
            'type'       => $r['type'],
            'queue'      => $r['queue'],
            'priority'   => $r['priority'],
            'tags'       => explode(' ', $r['tags']),
            'confidence' => $confidence
        ];
    }, $results);

    echo json_encode([
        'results' => $formatted,
        'count'   => count($formatted),
        'query'   => $query
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage(), 'results' => []]);
}