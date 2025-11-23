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
    if ($input['action'] === 'process_payment') {
        $pdo->beginTransaction();

        // Verify custom trip exists
        $tripStmt = $pdo->prepare("SELECT CustID, Budget FROM CustomTrip WHERE TripID = ?");
        $tripStmt->execute([$input['tripId']]);
        $trip = $tripStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$trip) {
            throw new Exception('Custom trip not found');
        }

        // Get the first available PackageID from TravelPackage
        $packageStmt = $pdo->query("SELECT PackageID FROM TravelPackage ORDER BY PackageID LIMIT 1");
        $package = $packageStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$package) {
            throw new Exception('No travel packages available');
        }
        
        $packageId = $package['PackageID'];

        // Create booking record
        $bookingStmt = $pdo->prepare("
            INSERT INTO Booking (CustID, Date, NoOfPersons, TotalAmount, Status) 
            VALUES (?, CURDATE(), 1, ?, 'Confirmed')
        ");
        $bookingStmt->execute([$trip['CustID'], $input['amount']]);
        $bookingId = $pdo->lastInsertId();

        // Use a valid PackageID that exists in TravelPackage
        $detailStmt = $pdo->prepare("
            INSERT INTO BookingDetails (BookingID, PackageID, Subtotal) 
            VALUES (?, ?, ?)
        ");
        $detailStmt->execute([$bookingId, $packageId, $input['amount']]);

        // Insert payment record
        $paymentStmt = $pdo->prepare("
            INSERT INTO Payment (BookingID, Amount, Mode, Date) 
            VALUES (?, ?, ?, CURDATE())
        ");
        $paymentStmt->execute([$bookingId, $input['amount'], $input['paymentMode']]);
        $paymentId = $pdo->lastInsertId();

        $pdo->commit();

        // Generate transaction ID
        $transactionId = 'TXN_CT' . $input['tripId'] . '_' . time();

        echo json_encode([
            'success' => true,
            'message' => 'Custom trip payment processed successfully',
            'paymentId' => $paymentId,
            'bookingId' => $bookingId,
            'transactionId' => $transactionId
        ]);

    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log("Custom Trip Payment API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>