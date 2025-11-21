<?php
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

// Requête preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}

require_once '../config/config.php';
require_once '../config/database.php';
require_once 'ApiService.php';

try {

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        throw new Exception("Méthode non autorisée");
    }

    // Récup paramètres
    $keyword = $_GET['keyword'] ?? '';
    $location = $_GET['location'] ?? '';
    $limit = isset($_GET['limit']) ? min(max((int)$_GET['limit'], 1), 50) : 10;
    $offset = isset($_GET['offset']) ? max((int)$_GET['offset'], 0) : 0;
    $apiType = strtolower($_GET['api'] ?? 'yelp');

    // Vérifications
    if (!$keyword) throw new Exception("Le mot-clé est obligatoire");
    if (!$location) throw new Exception("La localisation est obligatoire");

    $validApis = ['yelp', 'geoapify', 'foursquare'];
    if (!in_array($apiType, $validApis)) {
        throw new Exception("API invalide. Utilisez: yelp, geoapify, foursquare");
    }

    // Services API
    $apiService = new ApiService();

    switch ($apiType) {
        case 'yelp':
            $results = $apiService->searchYelp($keyword, $location, $limit, $offset);
            break;

        case 'geoapify':
            $results = $apiService->searchGeoapify($keyword, $location, $limit);
            break;

        case 'foursquare':
            $results = $apiService->searchFoursquare($keyword, $location, $limit);
            break;
    }

    // Aucun résultat ?
    if (empty($results['businesses'])) {
        echo json_encode([
            "success" => true,
            "message" => "Aucun résultat trouvé",
            "data" => [
                "total" => 0,
                "businesses" => [],
                "saved" => 0
            ]
        ]);
        exit();
    }

    // Filtre entreprises valides
    $businesses = array_filter($results['businesses'], function($b) {
        return !empty($b['name']) && !empty($b['address']);
    });

    // Sauvegarde DB
    $database = new Database();
    $savedCount = $database->saveBusinesses($businesses);

    // Réponse
    echo json_encode([
        "success" => true,
        "message" => "Recherche effectuée",
        "data" => [
            "total" => $results['total'] ?? count($businesses),
            "businesses" => array_values($businesses),
            "saved" => $savedCount,
            "limit" => $limit,
            "offset" => $offset
        ]
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage(),
        "data" => null
    ]);
} catch (Error $e) {
    http_response_code(500);
    error_log("Fatal error : " . $e->getMessage());
    echo json_encode([
        "success" => false,
        "message" => "Erreur serveur",
        "data" => null
    ]);
}
?>
