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
    $pdo->beginTransaction();

    if ($input['action'] === 'process_payment') {
        // Save payment
        $paymentStmt = $pdo->prepare("
            INSERT INTO Payment (BookingID, Amount, Mode, Date) 
            VALUES (?, ?, ?, CURDATE())
        ");
        $paymentStmt->execute([
            $input['bookingId'],
            $input['amount'],
            $input['paymentMode']
        ]);

        // Update booking status if needed
        $updateStmt = $pdo->prepare("UPDATE Booking SET Status = 'Confirmed' WHERE BookingID = ?");
        $updateStmt->execute([$input['bookingId']]);

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'paymentId' => $pdo->lastInsertId(),
            'message' => 'Payment processed successfully'
        ]);

    } elseif ($input['action'] === 'save_feedback') {
        // Save feedback
        $feedbackStmt = $pdo->prepare("
            INSERT INTO Feedback (CustID, Date, Comments) 
            VALUES (?, CURDATE(), ?)
        ");
        $feedbackStmt->execute([$input['userId'], $input['comments']]);

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'feedbackId' => $pdo->lastInsertId(),
            'message' => 'Feedback submitted successfully'
        ]);

    } else {
        throw new Exception('Invalid action');
    }

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>