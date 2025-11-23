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

if (!$input) {
    echo json_encode(['success' => false, 'error' => 'No data received']);
    exit;
}

try {
    $pdo->beginTransaction();

    /* ===============================================================
       🔹 SAVE CUSTOM TRIP
       =============================================================== */
    if ($input['action'] === 'save_custom_trip') {

        // Read budget directly from frontend
        $basePrice = floatval($input['budget']);

        // Save Custom Trip
        $tripStmt = $pdo->prepare("
            INSERT INTO CustomTrip (CustID, StartDate, EndDate, Budget, Status) 
            VALUES (?, ?, ?, ?, 'Planned')
        ");

        $startDate = $input['startDate'];
        $duration  = intval($input['duration']);
        $endDate   = date('Y-m-d', strtotime("$startDate + $duration days"));

        $tripStmt->execute([
            $input['userId'],
            $startDate,
            $endDate,
            $basePrice
        ]);

        $tripId = $pdo->lastInsertId();

        // Insert default options
        $optionStmt = $pdo->prepare("
            INSERT INTO CustomTripOptions (TripID, OptionType, Cost, IsSelected) 
            VALUES (?, ?, ?, ?)
        ");

        $optionStmt->execute([$tripId, 'Hotel',       $basePrice * 0.40, true]);
        $optionStmt->execute([$tripId, 'Meal Plan',   $basePrice * 0.30, true]);
        $optionStmt->execute([$tripId, 'Travel Mode', $basePrice * 0.20, true]);

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'tripId' => $tripId,
            'basePrice' => $basePrice,
            'startDate' => $startDate,
            'endDate' => $endDate,
            'message' => 'Custom trip saved successfully'
        ]);
        exit;
    }

    /* ===============================================================
       ❌ INVALID ACTION
       =============================================================== */
    else {
        throw new Exception('Invalid action: ' . $input['action']);
    }

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
