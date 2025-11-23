<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if (isset($_GET['packageId'])) {
    $packageId = intval($_GET['packageId']);
    
    try {
        $stmt = $pdo->prepare("
            SELECT * 
            FROM TravelPackage 
            WHERE PackageID = ?
        ");
        $stmt->execute([$packageId]);
        $package = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($package) {
            // Log what we're returning for debugging
            error_log("Package data for ID $packageId: " . print_r($package, true));
            
            echo json_encode([
                'success' => true,
                'packages' => [$package] // Return as array for consistency
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => 'Package not found with ID: ' . $packageId
            ]);
        }
        
    } catch (PDOException $e) {
        error_log("Database error in get-package.php: " . $e->getMessage());
        echo json_encode([
            'success' => false,
            'error' => 'Database error: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'error' => 'No package ID provided'
    ]);
}
?>