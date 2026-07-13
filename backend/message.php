<?php
// api/chatbot/message.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';
require_once '../config/claude.php'; // Anthropic API key

$data = json_decode(file_get_contents('php://input'), true);
$message     = $data['message']      ?? '';
$step        = $data['step']         ?? 'idle';
$ticketDraft = $data['ticket_draft'] ?? [];

// ── 1. Recherche RAG dans la base Kaggle ─────────────────────────────────────
function searchKaggleDB($pdo, $query) {
    $stmt = $pdo->prepare("
        SELECT title, solution, category, confidence_score
        FROM kaggle_incidents
        WHERE MATCH(title, description, solution) AGAINST (:q IN NATURAL LANGUAGE MODE)
        LIMIT 3
    ");
    $stmt->execute([':q' => $query]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// ── 2. Appel Claude API (Anthropic) ──────────────────────────────────────────
function callClaudeAPI($systemPrompt, $userMessage) {
    $apiKey = CLAUDE_API_KEY;
    
    $payload = [
        'model'      => 'claude-sonnet-4-20250514',
        'max_tokens' => 1000,
        'system'     => $systemPrompt,
        'messages'   => [
            ['role' => 'user', 'content' => $userMessage]
        ]
    ];

    $ch = curl_init('https://api.anthropic.com/v1/messages');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'x-api-key: ' . $apiKey,
            'anthropic-version: 2023-06-01'
        ]
    ]);

    $response = curl_exec($ch);
    curl_close($ch);
    $result = json_decode($response, true);
    return $result['content'][0]['text'] ?? 'Erreur de communication avec l\'IA.';
}

// ── 3. Construire le prompt système ──────────────────────────────────────────
$systemPrompt = <<<PROMPT
Tu es un assistant IT intelligent pour OCP Khouribga.
Ton rôle : aider l'utilisateur à résoudre son problème informatique.

RÈGLES :
1. Réponds TOUJOURS en JSON valide avec cette structure :
{
  "message": "...",
  "step": "idle|collecting|confirm|done",
  "ticketDraft": { "titre": "", "description": "", "categorie": "", "priorite": "", "statut": "Ouvert", "demandeur": "" }
}

2. Catégories possibles : Matériel, Logiciel, Réseau, Messagerie, Accès, Impression, Téléphonie, Autre

3. Priorités :
   - Critique : activité complètement bloquée
   - Haute : impact important mais travail partiel possible
   - Moyenne : gêne partielle
   - Faible : demande simple

4. FLUX :
   - Si tu peux proposer une solution → step="idle", propose-la, demande si ça résout le problème
   - Si l'utilisateur dit que le problème persiste → step="collecting", collecte les infos manquantes
   - Quand tu as assez d'infos → step="confirm", génère le ticketDraft complet
   - Après confirmation → step="done"

5. Sois concis, professionnel, en français.
PROMPT;

// ── 4. Ajouter le contexte RAG si disponible ──────────────────────────────────
$ragContext = '';
if (!empty($message)) {
    $solutions = searchKaggleDB($pdo, $message);
    if (!empty($solutions)) {
        $ragContext = "\n\nSOLUTIONS SIMILAIRES TROUVÉES DANS LA BASE :\n";
        foreach ($solutions as $sol) {
            $ragContext .= "- [{$sol['category']}] {$sol['title']}: {$sol['solution']} (confiance: {$sol['confidence_score']}%)\n";
        }
    }
}

// ── 5. Construire le message utilisateur avec contexte ────────────────────────
$fullMessage = $message;
if (!empty($ragContext)) {
    $fullMessage .= "\n\n[CONTEXTE RAG]" . $ragContext;
}
if (!empty($ticketDraft)) {
    $fullMessage .= "\n\n[TICKET EN COURS]: " . json_encode($ticketDraft);
}
$fullMessage .= "\n\n[ÉTAPE ACTUELLE]: " . $step;

// ── 6. Appel IA ───────────────────────────────────────────────────────────────
$aiResponse = callClaudeAPI($systemPrompt, $fullMessage);

// ── 7. Parser la réponse JSON ─────────────────────────────────────────────────
$parsed = json_decode($aiResponse, true);
if (!$parsed) {
    $parsed = [
        'message'     => $aiResponse,
        'step'        => 'idle',
        'ticketDraft' => null
    ];
}

echo json_encode($parsed);