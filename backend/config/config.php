<?php
/**
 * Configuration de la base de données et de l'API
 */

// Configuration de la base de données
define('DB_HOST', 'localhost');
define('DB_NAME', 'rym_businesses');
define('DB_USER', 'root');
define('DB_PASS', '');

// Clés API (choisissez celle que vous utilisez)
define('YELP_API_KEY', 'xcleoUK3O5LAydsR5q0zIABUq1Ip05FXxhrhowfNvChBk9XwyCQ6bDYQoKprU4im05fR6NFQL1cQ4-e_94Igzlx7nZz77qvZv20SugdJAqfSjBQsNh-izCc1IlkgaXYx');
define('FOURSQUARE_API_KEY', 'fsq3ogvjNQsp8ZTimhIUhkJViB12WpdOMKG8ZO1pi20PXCg=');
define('GEOAPIFY_API_KEY', 'fbce4445521044a5a08a0faa94ca84a3');

// Configuration CORS pour permettre les requêtes depuis React
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=UTF-8');

// Gestion de la requête OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Connexion à la base de données avec PDO
 */
function getDbConnection() {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]
        );
        return $pdo;
    } catch (PDOException $e) {
        error_log("Erreur de connexion à la base de données: " . $e->getMessage());
        throw new Exception("Erreur de connexion à la base de données");
    }
}
?>