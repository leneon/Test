<?php
require_once '../config/config.php';

/**
 * Classe pour gérer les appels aux APIs externes
 */
class ApiService {
    
    /**
     * Recherche via l'API Yelp Fusion
     */
    public function searchYelp($keyword, $location, $limit = 10, $offset = 0) {
        $url = "https://api.yelp.com/v3/businesses/search";
        
        $params = http_build_query([
            'term' => $keyword,
            'location' => $location,
            'limit' => $limit,
            'offset' => $offset
        ]);

        $headers = [
            'Authorization: Bearer ' . YELP_API_KEY,
            'Accept: application/json'
        ];

        $response = $this->makeRequest($url . '?' . $params, $headers);
        
        if ($response === false) {
            throw new Exception("Erreur lors de l'appel à l'API Yelp");
        }

        return $this->formatYelpResponse($response);
    }

    /**
     * Recherche via l'API Geoapify
     */
    public function searchGeoapify($keyword, $location, $limit = 10) {
        $url = "https://api.geoapify.com/v2/places";
        
        $params = http_build_query([
            'categories' => $keyword,
            'filter' => "place:" . $location,
            'limit' => $limit,
            'apiKey' => GEOAPIFY_API_KEY
        ]);

        $response = $this->makeRequest($url . '?' . $params);
        
        if ($response === false) {
            throw new Exception("Erreur lors de l'appel à l'API Geoapify");
        }

        return $this->formatGeoapifyResponse($response);
    }

    /**
     * Recherche via l'API Foursquare
     */
    public function searchFoursquare($keyword, $location, $limit = 10) {
        $url = "https://api.foursquare.com/v3/places/search";
        
        $params = http_build_query([
            'query' => $keyword,
            'near' => $location,
            'limit' => $limit
        ]);

        $headers = [
            'Authorization: ' . FOURSQUARE_API_KEY,
            'Accept: application/json'
        ];

        $response = $this->makeRequest($url . '?' . $params, $headers);
        
        if ($response === false) {
            throw new Exception("Erreur lors de l'appel à l'API Foursquare");
        }

        return $this->formatFoursquareResponse($response);
    }

    /**
     * Formate la réponse de Yelp
     */
    private function formatYelpResponse($data) {
        if (!isset($data['businesses'])) {
            return ['total' => 0, 'businesses' => []];
        }

        $businesses = [];
        foreach ($data['businesses'] as $business) {
            $businesses[] = [
                'name' => $business['name'] ?? '',
                'address' => $this->formatAddress($business['location'] ?? []),
                'phone' => $business['display_phone'] ?? '',
                'website' => $business['url'] ?? '',
                'image' => $business['image_url'] ?? '',
                'rating' => $business['rating'] ?? 0,
                'review_count' => $business['review_count'] ?? 0
            ];
        }

        return [
            'total' => $data['total'] ?? 0,
            'businesses' => $businesses
        ];
    }

    /**
     * Formate la réponse de Geoapify
     */
    private function formatGeoapifyResponse($data) {
        if (!isset($data['features'])) {
            return ['total' => 0, 'businesses' => []];
        }

        $businesses = [];
        foreach ($data['features'] as $feature) {
            $props = $feature['properties'] ?? [];
            $businesses[] = [
                'name' => $props['name'] ?? '',
                'address' => $props['formatted'] ?? '',
                'phone' => $props['contact']['phone'] ?? '',
                'website' => $props['website'] ?? $props['datasource']['raw']['website'] ?? '',
                'image' => '',
                'rating' => 0,
                'review_count' => 0
            ];
        }

        return [
            'total' => count($businesses),
            'businesses' => $businesses
        ];
    }

    /**
     * Formate la réponse de Foursquare
     */
    private function formatFoursquareResponse($data) {
        if (!isset($data['results'])) {
            return ['total' => 0, 'businesses' => []];
        }

        $businesses = [];
        foreach ($data['results'] as $place) {
            $businesses[] = [
                'name' => $place['name'] ?? '',
                'address' => $this->formatFoursquareAddress($place['location'] ?? []),
                'phone' => $place['tel'] ?? '',
                'website' => $place['website'] ?? '',
                'image' => '',
                'rating' => 0,
                'review_count' => 0
            ];
        }

        return [
            'total' => count($businesses),
            'businesses' => $businesses
        ];
    }

    /**
     * Formate l'adresse depuis Yelp
     */
    private function formatAddress($location) {
        if (empty($location)) {
            return '';
        }

        $parts = [];
        if (!empty($location['address1'])) $parts[] = $location['address1'];
        if (!empty($location['city'])) $parts[] = $location['city'];
        if (!empty($location['zip_code'])) $parts[] = $location['zip_code'];
        if (!empty($location['country'])) $parts[] = $location['country'];

        return implode(', ', $parts);
    }

    /**
     * Formate l'adresse depuis Foursquare
     */
    private function formatFoursquareAddress($location) {
        if (empty($location)) {
            return '';
        }

        $parts = [];
        if (!empty($location['address'])) $parts[] = $location['address'];
        if (!empty($location['locality'])) $parts[] = $location['locality'];
        if (!empty($location['postcode'])) $parts[] = $location['postcode'];
        if (!empty($location['country'])) $parts[] = $location['country'];

        return implode(', ', $parts);
    }
}
?>