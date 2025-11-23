<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$input = json_decode(file_get_contents('php://input'), true);

try {
    // Start transaction
    $pdo->beginTransaction();

    if (empty($input['packageId'])) {
        // INSERT new package into TravelPackage
        $stmt = $pdo->prepare("
            INSERT INTO TravelPackage 
            (Name, Destination, Price, Duration) 
            VALUES (?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['name'],
            $input['destination'], 
            $input['price'],
            $input['duration']
        ]);
        
        $packageId = $pdo->lastInsertId();
        
    } else {
        // UPDATE existing package in TravelPackage
        $packageId = $input['packageId'];
        
        $stmt = $pdo->prepare("
            UPDATE TravelPackage 
            SET Name = ?, Destination = ?, Price = ?, Duration = ?
            WHERE PackageID = ?
        ");
        
        $stmt->execute([
            $input['name'],
            $input['destination'],
            $input['price'], 
            $input['duration'],
            $packageId
        ]);
        
        // Delete existing package details
        $deleteStmt = $pdo->prepare("DELETE FROM PackageDetails WHERE PackageID = ?");
        $deleteStmt->execute([$packageId]);
    }

    // Insert package details
    if (!empty($input['packageDetails'])) {
        $detailStmt = $pdo->prepare("
            INSERT INTO PackageDetails 
            (PackageID, Type, Description, Price) 
            VALUES (?, ?, ?, ?)
        ");
        
        foreach ($input['packageDetails'] as $detail) {
            $detailStmt->execute([
                $packageId,
                $detail['type'],
                $detail['description'],
                $detail['price']
            ]);
        }
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'packageId' => $packageId,
        'message' => 'Package saved successfully'
    ]);

} catch (PDOException $e) {
    $pdo->rollBack();
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>