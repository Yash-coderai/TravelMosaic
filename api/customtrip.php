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
    if ($input['action'] === 'get_user_trips') {
        $userId = $input['userId'];
        
        $stmt = $pdo->prepare("
            SELECT 
                ct.TripID as tripId,
                ct.StartDate as startDate,
                ct.EndDate as endDate,
                ct.Budget as budget,
                ct.TotalAmount as totalAmount,
                ct.PaymentStatus as paymentStatus,
                ct.PaymentDate as paymentDate,
                ct.Status as status,
                cto.OptionType as travelStyle,
                cto.Cost as estimatedCost,
                COUNT(ta.ActivityID) as activityCount
            FROM CustomTrip ct
            LEFT JOIN TripActivity ta ON ct.TripID = ta.TripID
            LEFT JOIN CustomTripOptions cto ON ct.TripID = cto.TripID
            WHERE ct.CustID = ?
            GROUP BY ct.TripID
            ORDER BY ct.StartDate DESC
        ");
        
        $stmt->execute([$userId]);
        $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Format the data properly
        $formattedTrips = array_map(function($trip) {
            return [
                'tripId' => (int)$trip['tripId'],
                'startDate' => $trip['startDate'],
                'endDate' => $trip['endDate'],
                'budget' => floatval($trip['budget']),
                'totalAmount' => $trip['totalAmount'] ? floatval($trip['totalAmount']) : floatval($trip['budget']),
                'paymentStatus' => $trip['paymentStatus'] ?: 'Pending',
                'paymentDate' => $trip['paymentDate'],
                'status' => $trip['status'] ?: 'Planned',
                'travelers' => 2, // Default value
                'travelStyle' => $trip['travelStyle'] ?: 'Not specified',
                'preferences' => 'Custom trip preferences', // Default value
                'activityCount' => (int)$trip['activityCount']
            ];
        }, $trips);
        
        echo json_encode([
            'success' => true,
            'trips' => $formattedTrips,
            'count' => count($formattedTrips)
        ]);
        
    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    error_log("Custom Trips API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'trips' => []
    ]);
}
?>