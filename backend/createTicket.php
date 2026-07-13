<?php
// api/tickets/create.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once '../config/database.php';
require_once '../middleware/auth.php'; // JWT middleware

$data = json_decode(file_get_contents('php://input'), true);
$userId = $authUser['id']; // récupéré via JWT

// Générer ID unique
$ticketId = 'INC-' . date('Y') . '-' . str_pad(rand(1, 999999), 6, '0', STR_PAD_LEFT);

try {
    $stmt = $pdo->prepare("
        INSERT INTO tickets 
        (ticket_id, titre, description, categorie, priorite, statut, demandeur_id, date_creation)
        VALUES 
        (:ticket_id, :titre, :description, :categorie, :priorite, 'Ouvert', :demandeur_id, NOW())
    ");

    $stmt->execute([
        ':ticket_id'    => $ticketId,
        ':titre'        => $data['titre']       ?? '',
        ':description'  => $data['description'] ?? '',
        ':categorie'    => $data['categorie']    ?? 'Autre',
        ':priorite'     => $data['priorite']     ?? 'Moyenne',
        ':demandeur_id' => $userId
    ]);

    // ── Notification WebSocket vers le dashboard admin ──────────────────────
    notifyAdmin([
        'ticket_id'     => $ticketId,
        'titre'         => $data['titre'],
        'priorite'      => $data['priorite'],
        'categorie'     => $data['categorie'],
        'date_creation' => date('Y-m-d H:i:s'),
        'statut'        => 'Ouvert'
    ]);

    echo json_encode(['success' => true, 'ticket_id' => $ticketId]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

// ── Fonction notification admin (via Ratchet WebSocket ou Pusher) ────────────
function notifyAdmin($ticketData) {
    // Option 1 : Pusher
    // $pusher->trigger('admin-channel', 'new-ticket', $ticketData);
    
    // Option 2 : Stocker dans table notifications pour polling
    global $pdo;
    $stmt = $pdo->prepare("
        INSERT INTO notifications (type, data, created_at, is_read)
        VALUES ('new_ticket', :data, NOW(), 0)
    ");
    $stmt->execute([':data' => json_encode($ticketData)]);
}