<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    try {
        $pdo->beginTransaction();
        
        // Insert booking
        $stmt = $pdo->prepare("
            INSERT INTO Booking (CustID, Date, NoOfPersons, TotalAmount, Status) 
            VALUES (?, CURDATE(), ?, ?, 'Confirmed')
        ");
        $stmt->execute([
            $input['customerId'],
            $input['persons'],
            $input['totalAmount']
        ]);
        
        $bookingId = $pdo->lastInsertId();
        
        // Insert booking details
        $stmt = $pdo->prepare("
            INSERT INTO BookingDetails (BookingID, PackageID, Subtotal) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([
            $bookingId,
            $input['packageId'],
            $input['totalAmount']
        ]);
        
        // Insert payment
        $stmt = $pdo->prepare("
            INSERT INTO Payment (BookingID, Amount, Mode, Date) 
            VALUES (?, ?, ?, CURDATE())
        ");
        $stmt->execute([
            $bookingId,
            $input['totalAmount'],
            $input['paymentMode'] ?? 'UPI'
        ]);
        
        $pdo->commit();
        
        echo json_encode([
            'success' => true,
            'bookingId' => $bookingId,
            'message' => 'Booking confirmed successfully'
        ]);
        
    } catch (PDOException $e) {
        $pdo->rollBack();
        echo json_encode(['error' => 'Booking failed: ' . $e->getMessage()]);
    }
}
?>