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

        // Verify the booking exists
        $bookingStmt = $pdo->prepare("SELECT CustID, TotalAmount, Status FROM Booking WHERE BookingID = ?");
        $bookingStmt->execute([$input['bookingId']]);
        $booking = $bookingStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$booking) {
            throw new Exception('Booking not found');
        }

        // Insert payment record
        $paymentStmt = $pdo->prepare("
            INSERT INTO Payment (BookingID, Amount, Mode, Date) 
            VALUES (?, ?, ?, CURDATE())
        ");
        $paymentStmt->execute([
            $input['bookingId'],
            $input['amount'],
            $input['paymentMode']
        ]);
        $paymentId = $pdo->lastInsertId();

        // Update booking status to confirmed if it was pending
        $updateStmt = $pdo->prepare("
            UPDATE Booking SET Status = 'Confirmed' WHERE BookingID = ?
        ");
        $updateStmt->execute([$input['bookingId']]);

        $pdo->commit();

        // Generate a transaction ID for the frontend
        $transactionId = 'TXN' . $paymentId . time();

        echo json_encode([
            'success' => true,
            'paymentId' => $paymentId,
            'transactionId' => $transactionId,
            'message' => 'Payment processed successfully'
        ]);

    } else {
        throw new Exception('Invalid action');
    }

} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log("Payment API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>