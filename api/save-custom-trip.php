<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Get the raw input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['success' => false, 'error' => 'No data received']);
    exit;
}

// Get user ID from request body
$custId = $input['userId'] ?? 0;

if ($custId === null || $custId === '') {
    echo json_encode(['success' => false, 'error' => 'User authentication required']);
    exit;
}

try {
    $pdo->beginTransaction();

    // Insert into CustomTrip
    $tripStmt = $pdo->prepare("INSERT INTO CustomTrip (CustID, StartDate, EndDate, Budget, Status) VALUES (?, ?, ?, ?, 'Planned')");
    $tripStmt->execute([
        $custId, 
        $input['startDate'], 
        $input['endDate'], 
        $input['budget']
    ]);
    $tripId = $pdo->lastInsertId();

    // Insert meaningful activities based on travel style
    $travelStyle = $input['travelStyle'] ?? 'Adventure';
    
    $activities = [
        ['Accommodation', 'Hotel Stay', $input['budget'] * 0.4],
        ['Meals', 'Daily Meals', $input['budget'] * 0.2],
        ['Transport', 'Local Transport', $input['budget'] * 0.1],
        ['Activities', $travelStyle . ' Activities', $input['budget'] * 0.3]
    ];

    $activityStmt = $pdo->prepare("INSERT INTO TripActivity (TripID, Name, Type, Cost) VALUES (?, ?, ?, ?)");
    foreach ($activities as $activity) {
        $activityStmt->execute([$tripId, $activity[1], $activity[0], $activity[2]]);
    }

    // Insert trip options
    $options = [
        ['Hotel', $input['budget'] * 0.4],
        ['Meal Plan', $input['budget'] * 0.2],
        ['Travel Mode', $input['budget'] * 0.1]
    ];

    $optionStmt = $pdo->prepare("INSERT INTO CustomTripOptions (TripID, OptionType, Cost, IsSelected) VALUES (?, ?, ?, TRUE)");
    foreach ($options as $option) {
        $optionStmt->execute([$tripId, $option[0], $option[1]]);
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'tripId' => $tripId,
        'message' => 'Custom trip created successfully! Our team will contact you soon.'
    ]);

} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    
    echo json_encode([
    ]);
}
?>