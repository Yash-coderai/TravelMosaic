<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$tripId = $_GET['tripId'] ?? 0;

try {
    $stmt = $pdo->prepare("SELECT CustID FROM CustomTrip WHERE TripID = ?");
    $stmt->execute([$tripId]);
    $trip = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($trip) {
        echo json_encode(['success' => true, 'trip' => $trip]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Trip not found']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>