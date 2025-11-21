<?php
require_once '../config/database.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        throw new Exception("Méthode non autorisée");
    }

    $limit = isset($_GET['limit']) ? min(max((int)$_GET['limit'], 1), 100) : 10;
    $offset = isset($_GET['offset']) ? max((int)$_GET['offset'], 0) : 0;

    $database = new Database();
    $businesses = $database->getAllBusinesses($limit, $offset);
    $total = $database->countBusinesses();

    echo json_encode([
        'success' => true,
        'message' => 'Données récupérées avec succès',
        'data' => [
            'total' => $total,
            'businesses' => $businesses,
            'limit' => $limit,
            'offset' => $offset,
            'hasMore' => ($offset + $limit) < $total
        ]
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
        'data' => null
    ], JSON_UNESCAPED_UNICODE);
} catch (Error $e) {
    http_response_code(500);
    error_log("Erreur serveur: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Erreur interne du serveur',
        'data' => null
    ], JSON_UNESCAPED_UNICODE);
}
?>
