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
        // In the get_user_trips action, update the query to include payment status
$stmt = $pdo->prepare("
    SELECT 
        ct.TripID as tripId,
        ct.StartDate as startDate,
        ct.EndDate as endDate,
        ct.Budget as budget,
        ct.Status as status,
        cto.OptionType as travelStyle,
        cto.Cost as estimatedCost,
        COUNT(ta.ActivityID) as activityCount,
        -- Get payment status from Payment table via Booking
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM Payment p 
                JOIN Booking b ON p.BookingID = b.BookingID 
                WHERE b.CustID = ct.CustID 
                AND b.TotalAmount = ct.Budget
                AND p.Amount = ct.Budget
            ) THEN 'Paid'
            ELSE 'Pending'
        END as paymentStatus,
        -- Get payment date if exists
        (
            SELECT p.Date FROM Payment p 
            JOIN Booking b ON p.BookingID = b.BookingID 
            WHERE b.CustID = ct.CustID 
            AND b.TotalAmount = ct.Budget
            AND p.Amount = ct.Budget 
            LIMIT 1
        ) as paymentDate,
        -- Get total amount (use Budget for now)
        ct.Budget as totalAmount
    FROM CustomTrip ct
    LEFT JOIN TripActivity ta ON ct.TripID = ta.TripID
    LEFT JOIN CustomTripOptions cto ON ct.TripID = cto.TripID
    WHERE ct.CustID = ?
    GROUP BY ct.TripID
    ORDER BY ct.StartDate DESC
");
        
        $stmt->execute([$input['userId']]);
        $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'trips' => $trips
        ]);
        
    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'trips' => []
    ]);
}
?>