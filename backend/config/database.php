<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'config.php';

/**
 * Classe pour gérer les opérations sur la base de données
 */
class Database {
    private $pdo;

    public function __construct() {
        $this->pdo = getDbConnection();
    }

    /**
     * Insère ou met à jour une entreprise dans la base de données
     * Évite les doublons en utilisant le site web comme identifiant unique
     */
    public function saveBusinesses($businesses) {
        $sql = "INSERT INTO businesses (name, address, phone, website, created_at) 
                VALUES (:name, :address, :phone, :website, NOW())
                ON DUPLICATE KEY UPDATE 
                    name = VALUES(name),
                    address = VALUES(address),
                    phone = VALUES(phone)";

        $stmt = $this->pdo->prepare($sql);
        $savedCount = 0;

        foreach ($businesses as $business) {
            try {
                $stmt->execute([
                    ':name' => $business['name'] ?? '',
                    ':address' => $business['address'] ?? '',
                    ':phone' => $business['phone'] ?? '',
                    ':website' => $business['website'] ?? ''
                ]);
                $savedCount++;
            } catch (PDOException $e) {
                error_log("Erreur lors de l'insertion: " . $e->getMessage());
            }
        }

        return $savedCount;
    }

    /**
     * Vérifie si une entreprise existe déjà dans la base
     */
    public function businessExists($website) {
        if (empty($website)) {
            return false;
        }

        $sql = "SELECT COUNT(*) FROM businesses WHERE website = :website";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':website' => $website]);
        
        return $stmt->fetchColumn() > 0;
    }

    /**
     * Récupère toutes les entreprises de la base
     */
    public function getAllBusinesses($limit = 100, $offset = 0) {
        $sql = "SELECT * FROM businesses ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->pdo->prepare($sql);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll();
    }

    /**
     * Compte le nombre total d'entreprises
     */
    public function countBusinesses() {
        $sql = "SELECT COUNT(*) FROM businesses";
        $stmt = $this->pdo->query($sql);
        return $stmt->fetchColumn();
    }
}
?>