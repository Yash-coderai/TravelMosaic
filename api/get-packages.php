<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    // Get all packages
    $stmt = $pdo->prepare("
        SELECT 
            p.PackageID,
            p.Name,
            p.Destination,
            p.Price,
            p.Duration
        FROM TravelPackage p
        ORDER BY p.PackageID
    ");
    
    $stmt->execute();
    $packages = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get package details for each package
    $packagesWithDetails = [];
    foreach ($packages as $package) {
        $detailsStmt = $pdo->prepare("
            SELECT Type, Description, Price 
            FROM PackageDetails 
            WHERE PackageID = ?
        ");
        $detailsStmt->execute([$package['PackageID']]);
        $details = $detailsStmt->fetchAll(PDO::FETCH_ASSOC);
        
        $packagesWithDetails[] = [
            'PackageID' => $package['PackageID'],
            'Name' => $package['Name'],
            'Destination' => $package['Destination'],
            'Price' => $package['Price'],
            'Duration' => $package['Duration'],
            'details' => $details
        ];
    }
    
    echo json_encode([
        'success' => true,
        'packages' => $packagesWithDetails
    ]);
    
} catch (Exception $e) {
    error_log("Get Packages API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>