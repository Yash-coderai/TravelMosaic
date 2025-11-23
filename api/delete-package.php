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
    if (empty($input['packageId'])) {
        throw new Exception('Package ID is required');
    }

    // Start transaction
    $pdo->beginTransaction();

    // First delete from PackageDetails (child table)
    $stmt1 = $pdo->prepare("DELETE FROM PackageDetails WHERE PackageID = ?");
    $stmt1->execute([$input['packageId']]);

    // Then delete from TravelPackage (parent table)
    $stmt2 = $pdo->prepare("DELETE FROM TravelPackage WHERE PackageID = ?");
    $stmt2->execute([$input['packageId']]);

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Package deleted successfully'
    ]);

} catch (PDOException $e) {
    $pdo->rollBack();
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'error' => $e->getMessage()
    ]);
}
?>