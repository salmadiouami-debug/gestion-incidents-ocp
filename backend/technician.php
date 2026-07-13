<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

$conn = new PDO("mysql:host=localhost;dbname=ocp_incident", "root", "");
$conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$conn->exec("set names utf8");

// Auto-create tables if they don't exist
$conn->exec("
CREATE TABLE IF NOT EXISTS commentaires (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT NOT NULL,
    user_id INT NOT NULL,
    contenu TEXT NOT NULL,
    type ENUM('commentaire','rapport') DEFAULT 'commentaire',
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
");

$conn->exec("
CREATE TABLE IF NOT EXISTS historique_interventions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT NOT NULL,
    user_id INT NOT NULL,
    action VARCHAR(255) NOT NULL,
    ancien_statut VARCHAR(50),
    nouveau_statut VARCHAR(50),
    details TEXT,
    date_action DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
");

$conn->exec("
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    incident_id INT,
    titre VARCHAR(255) NOT NULL,
    message TEXT,
    lu TINYINT(1) DEFAULT 0,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
");

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    // ─── GET ACTIONS ───────────────────────────────────────────────────
    if ($method === 'GET') {

        // Get comments for an incident
        if ($action === 'comments') {
            $incident_id = $_GET['incident_id'] ?? null;
            if (!$incident_id) { echo json_encode([]); exit(); }
            $stmt = $conn->prepare("
                SELECT c.*, u.nom_complet as auteur_nom
                FROM commentaires c
                LEFT JOIN users u ON c.user_id = u.id
                WHERE c.incident_id = ?
                ORDER BY c.date_creation DESC
            ");
            $stmt->execute([$incident_id]);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }

        // Get intervention history for an incident
        elseif ($action === 'history') {
            $incident_id = $_GET['incident_id'] ?? null;
            if (!$incident_id) { echo json_encode([]); exit(); }
            $stmt = $conn->prepare("
                SELECT h.*, u.nom_complet as auteur_nom
                FROM historique_interventions h
                LEFT JOIN users u ON h.user_id = u.id
                WHERE h.incident_id = ?
                ORDER BY h.date_action DESC
            ");
            $stmt->execute([$incident_id]);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }

        // Get all history for a technician (global history)
        elseif ($action === 'my_history') {
            $user_id = $_GET['user_id'] ?? null;
            if (!$user_id) { echo json_encode([]); exit(); }
            $stmt = $conn->prepare("
                SELECT h.*, u.nom_complet as auteur_nom, i.titre as incident_titre
                FROM historique_interventions h
                LEFT JOIN users u ON h.user_id = u.id
                LEFT JOIN incidents i ON h.incident_id = i.id
                WHERE h.user_id = ?
                ORDER BY h.date_action DESC
                LIMIT 100
            ");
            $stmt->execute([$user_id]);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }

        // Get notifications for a user
        elseif ($action === 'notifications') {
            $user_id = $_GET['user_id'] ?? null;
            if (!$user_id) { echo json_encode([]); exit(); }
            $stmt = $conn->prepare("
                SELECT n.*, i.titre as incident_titre
                FROM notifications n
                LEFT JOIN incidents i ON n.incident_id = i.id
                WHERE n.user_id = ?
                ORDER BY n.date_creation DESC
                LIMIT 50
            ");
            $stmt->execute([$user_id]);
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }

        // Count unread notifications
        elseif ($action === 'unread_count') {
            $user_id = $_GET['user_id'] ?? null;
            if (!$user_id) { echo json_encode(['count' => 0]); exit(); }
            $stmt = $conn->prepare("SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND lu = 0");
            $stmt->execute([$user_id]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        }

        // Get technician stats
        elseif ($action === 'stats') {
            $user_id = $_GET['user_id'] ?? null;
            if (!$user_id) { echo json_encode([]); exit(); }
            $stmt = $conn->prepare("
                SELECT
                    COUNT(*) as total,
                    SUM(CASE WHEN statut = 'EN_ATTENTE' OR statut = 'ASSIGNEE' THEN 1 ELSE 0 END) as assignees,
                    SUM(CASE WHEN statut = 'EN_COURS' THEN 1 ELSE 0 END) as en_cours,
                    SUM(CASE WHEN statut = 'RESOLU' THEN 1 ELSE 0 END) as resolus,
                    SUM(CASE WHEN statut = 'FERME' THEN 1 ELSE 0 END) as fermes,
                    SUM(CASE WHEN priorite = 'CRITIQUE' THEN 1 ELSE 0 END) as critiques
                FROM incidents WHERE technicien_id = ?
            ");
            $stmt->execute([$user_id]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        }

        else {
            echo json_encode(['error' => 'Action non reconnue']);
        }
    }

    // ─── POST ACTIONS ──────────────────────────────────────────────────
    elseif ($method === 'POST') {
        $data = json_decode(file_get_contents("php://input"), true);

        // Add a comment
        if ($action === 'comment') {
            $stmt = $conn->prepare("INSERT INTO commentaires (incident_id, user_id, contenu, type) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $data['incident_id'],
                $data['user_id'],
                $data['contenu'],
                $data['type'] ?? 'commentaire'
            ]);

            // Log to history
            $conn->prepare("INSERT INTO historique_interventions (incident_id, user_id, action, details) VALUES (?, ?, ?, ?)")
                ->execute([
                    $data['incident_id'],
                    $data['user_id'],
                    $data['type'] === 'rapport' ? 'Rapport d\'intervention ajouté' : 'Commentaire ajouté',
                    $data['contenu']
                ]);

            echo json_encode(['status' => 'success', 'id' => $conn->lastInsertId()]);
        }

        // Mark notification as read
        elseif ($action === 'mark_read') {
            $id = $data['id'] ?? null;
            if ($id) {
                $conn->prepare("UPDATE notifications SET lu = 1 WHERE id = ?")->execute([$id]);
            }
            echo json_encode(['status' => 'success']);
        }

        // Mark all notifications as read
        elseif ($action === 'mark_all_read') {
            $user_id = $data['user_id'] ?? null;
            if ($user_id) {
                $conn->prepare("UPDATE notifications SET lu = 1 WHERE user_id = ?")->execute([$user_id]);
            }
            echo json_encode(['status' => 'success']);
        }

        else {
            echo json_encode(['error' => 'Action non reconnue']);
        }
    }

    // ─── PUT ACTIONS ───────────────────────────────────────────────────
    elseif ($method === 'PUT') {
        $data = json_decode(file_get_contents("php://input"), true);

        // Update incident status with history logging
        if ($action === 'update_status') {
            $id = $_GET['id'] ?? null;
            if (!$id) { echo json_encode(['error' => 'ID manquant']); exit(); }

            // Get current status
            $current = $conn->prepare("SELECT statut FROM incidents WHERE id = ?");
            $current->execute([$id]);
            $oldStatut = $current->fetchColumn();

            // Build update fields
            $fields = [];
            $values = [];
            foreach (['statut', 'diagnostic', 'solution', 'commentaire'] as $f) {
                if (isset($data[$f])) { $fields[] = "$f = ?"; $values[] = $data[$f]; }
            }
            if (isset($data['statut']) && $data['statut'] === 'RESOLU') {
                $fields[] = "date_resolution = NOW()";
            }
            $values[] = $id;

            $stmt = $conn->prepare("UPDATE incidents SET " . implode(', ', $fields) . " WHERE id = ?");
            $stmt->execute($values);

            // Log the status change
            if (isset($data['statut']) && $data['statut'] !== $oldStatut) {
                $conn->prepare("INSERT INTO historique_interventions (incident_id, user_id, action, ancien_statut, nouveau_statut, details) VALUES (?, ?, ?, ?, ?, ?)")
                    ->execute([
                        $id,
                        $data['user_id'] ?? 0,
                        'Changement de statut',
                        $oldStatut,
                        $data['statut'],
                        $data['details'] ?? "Statut modifié de $oldStatut vers {$data['statut']}"
                    ]);

                // Create notification for the demandeur
                $inc = $conn->prepare("SELECT demandeur_id, titre FROM incidents WHERE id = ?");
                $inc->execute([$id]);
                $incident = $inc->fetch(PDO::FETCH_ASSOC);
                if ($incident && $incident['demandeur_id']) {
                    $statutLabels = [
                        'EN_ATTENTE' => 'En attente',
                        'EN_COURS' => 'En cours',
                        'RESOLU' => 'Résolu',
                        'FERME' => 'Fermé',
                        'ASSIGNEE' => 'Assigné'
                    ];
                    $label = $statutLabels[$data['statut']] ?? $data['statut'];
                    $conn->prepare("INSERT INTO notifications (user_id, incident_id, titre, message) VALUES (?, ?, ?, ?)")
                        ->execute([
                            $incident['demandeur_id'],
                            $id,
                            "Ticket #{$id} — Statut mis à jour",
                            "Le ticket \"{$incident['titre']}\" est maintenant : {$label}"
                        ]);
                }
            }

            echo json_encode(['status' => 'success']);
        }

        else {
            echo json_encode(['error' => 'Action non reconnue']);
        }
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
