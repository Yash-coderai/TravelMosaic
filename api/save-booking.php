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

    if ($input['action'] === 'direct_booking') {
        // Get package price first
        $packageStmt = $pdo->prepare("SELECT Price FROM TravelPackage WHERE PackageID = ?");
        $packageStmt->execute([$input['packageId']]);
        $package = $packageStmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$package) {
            throw new Exception('Package not found');
        }
        
        $basePrice = $package['Price'];
        $totalAmount = $basePrice * $input['persons'];

        // Insert into Booking table
        $bookingStmt = $pdo->prepare("
            INSERT INTO Booking (CustID, Date, NoOfPersons, TotalAmount, Status) 
            VALUES (?, CURDATE(), ?, ?, 'Confirmed')
        ");
        
        $bookingStmt->execute([
            $input['userId'],
            $input['persons'],
            $totalAmount
        ]);
        
        $bookingId = $pdo->lastInsertId();
        
        // Insert into BookingDetails table
        $detailStmt = $pdo->prepare("
            INSERT INTO BookingDetails (BookingID, PackageID, Subtotal) 
            VALUES (?, ?, ?)
        ");
        $detailStmt->execute([
            $bookingId,
            $input['packageId'],
            $totalAmount
        ]);
        
        $pdo->commit();
        
        echo json_encode([
            'success' => true,
            'bookingId' => $bookingId,
            'totalAmount' => $totalAmount,
            'message' => 'Booking saved successfully in database'
        ]);

    } elseif ($input['action'] === 'custom_booking') {
        // For custom bookings
        $tripStmt = $pdo->prepare("
            INSERT INTO CustomTrip (CustID, StartDate, EndDate, Budget, Status) 
            VALUES (?, ?, ?, ?, 'Planned')
        ");
        
        $tripStmt->execute([
            $input['userId'],
            $input['startDate'],
            $input['endDate'],
            $input['budget']
        ]);
        
        $tripId = $pdo->lastInsertId();
        
        // Save trip activities
        if (isset($input['activities']) && is_array($input['activities'])) {
            $activityStmt = $pdo->prepare("
                INSERT INTO TripActivity (TripID, Name, Type, Cost) 
                VALUES (?, ?, ?, ?)
            ");
            
            foreach ($input['activities'] as $activity) {
                $activityStmt->execute([
                    $tripId,
                    $activity['name'],
                    $activity['type'],
                    $activity['cost']
                ]);
            }
        }
        
        // Also create a booking record
        $bookingStmt = $pdo->prepare("
            INSERT INTO Booking (CustID, Date, NoOfPersons, TotalAmount, Status) 
            VALUES (?, CURDATE(), ?, ?, 'Confirmed')
        ");
        
        $bookingStmt->execute([
            $input['userId'],
            $input['persons'],
            $input['budget'],
        ]);
        
        $bookingId = $pdo->lastInsertId();
        
        // Link to custom trip (using PackageID 999 for custom trips)
        // $detailStmt = $pdo->prepare("
        //     INSERT INTO BookingDetails (BookingID, PackageID, Subtotal) 
        //     VALUES (?, 999, ?)
        // ");
        // $detailStmt->execute([$bookingId, $input['budget']]);
        
        $pdo->commit();
        
        echo json_encode([
            'success' => true,
            'bookingId' => $bookingId,
            'tripId' => $tripId,
            'message' => 'Custom trip booking saved successfully'
        ]);
        
    } else {
        throw new Exception('Invalid action');
    }

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>