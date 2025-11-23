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
    if ($input['action'] === 'get_user_bookings') {
        $userId = $input['userId'];
        
        $stmt = $pdo->prepare("
            SELECT 
                b.BookingID as bookingId,
                b.Date as bookingDate,
                b.NoOfPersons as persons,
                b.TotalAmount as totalAmount,
                b.Status as bookingStatus,
                tp.Name as packageName,
                tp.Destination as destination,
                tp.Duration as duration,
                p.PayID as paymentId,
                p.Amount as paidAmount,
                p.Mode as paymentMode,
                p.Date as paymentDate,
                -- Payment status logic: if PayID exists, then Paid, else Pending
                CASE 
                    WHEN p.PayID IS NOT NULL THEN 'Paid' 
                    ELSE 'Pending' 
                END as paymentStatus
            FROM Booking b
            INNER JOIN BookingDetails bd ON b.BookingID = bd.BookingID
            INNER JOIN TravelPackage tp ON bd.PackageID = tp.PackageID
            LEFT JOIN Payment p ON b.BookingID = p.BookingID
            WHERE b.CustID = ?
            ORDER BY b.Date DESC
        ");
        
        $stmt->execute([$userId]);
        $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Format the data properly
        $formattedBookings = array_map(function($booking) {
            return [
                'bookingId' => (int)$booking['bookingId'],
                'packageName' => $booking['packageName'],
                'destination' => $booking['destination'],
                'bookingDate' => $booking['bookingDate'],
                'travelDate' => $booking['bookingDate'], // Using booking date as travel date
                'persons' => (int)$booking['persons'],
                'totalAmount' => floatval($booking['totalAmount']),
                'status' => $booking['bookingStatus'], // This is the booking status (Confirmed/Cancelled)
                'paymentStatus' => $booking['paymentStatus'], // This is the payment status (Paid/Pending)
                'paymentId' => $booking['paymentId'], // Use PayID as transaction ID
                'transactionId' => $booking['paymentId'] ? 'TXN' . $booking['paymentId'] : null,
                'duration' => (int)$booking['duration'],
                'paidAmount' => $booking['paidAmount'] ? floatval($booking['paidAmount']) : null,
                'paymentMode' => $booking['paymentMode'],
                'paymentDate' => $booking['paymentDate']
            ];
        }, $bookings);
        
        echo json_encode([
            'success' => true,
            'bookings' => $formattedBookings,
            'count' => count($formattedBookings)
        ]);
        
    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    error_log("Bookings API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'bookings' => []
    ]);
}
?>