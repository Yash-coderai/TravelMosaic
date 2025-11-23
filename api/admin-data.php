<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

require_once '../config.php';

try {
    // Get total customers count
    $stmt = $pdo->query("SELECT COUNT(*) as total_customers FROM Customer");
    $customers = $stmt->fetch(PDO::FETCH_ASSOC);

    // Get total bookings count
    $stmt = $pdo->query("SELECT COUNT(*) as total_bookings FROM Booking");
    $bookings = $stmt->fetch(PDO::FETCH_ASSOC);

    // Get total revenue from Payment table
    $stmt = $pdo->query("SELECT SUM(Amount) as total_revenue FROM Payment");
    $revenue = $stmt->fetch(PDO::FETCH_ASSOC);

    // Get average booking amount
    $stmt = $pdo->query("SELECT AVG(TotalAmount) as avg_booking FROM Booking WHERE Status = 'Confirmed'");
    $avgBooking = $stmt->fetch(PDO::FETCH_ASSOC);

    // Get recent bookings with customer details - FIXED FOR YOUR DB
    $stmt = $pdo->query("
        SELECT 
            b.BookingID,
            c.CustID,
            c.Name as customer_name,
            c.Email,
            b.Date as booking_date,
            b.NoOfPersons,
            b.TotalAmount,
            b.Status,
            GROUP_CONCAT(tp.Name) as package_names
        FROM Booking b
        JOIN Customer c ON b.CustID = c.CustID
        LEFT JOIN BookingDetails bd ON b.BookingID = bd.BookingID
        LEFT JOIN TravelPackage tp ON bd.PackageID = tp.PackageID
        GROUP BY b.BookingID
        ORDER BY b.Date DESC 
        LIMIT 20
    ");
    $recentBookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get customer feedback - FIXED FOR YOUR DB
    $stmt = $pdo->query("
        SELECT 
            f.FeedbackID,
            c.Name as customer_name,
            f.Date,
            f.Comments
        FROM Feedback f
        JOIN Customer c ON f.CustID = c.CustID
        ORDER BY f.Date DESC 
        LIMIT 10
    ");
    $feedback = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get popular packages (most booked) - FIXED FOR YOUR DB
    $stmt = $pdo->query("
        SELECT 
            tp.Name as package_name,
            tp.Destination,
            tp.Price,
            COUNT(bd.BookingID) as booking_count
        FROM TravelPackage tp
        LEFT JOIN BookingDetails bd ON tp.PackageID = bd.PackageID
        GROUP BY tp.PackageID, tp.Name, tp.Destination, tp.Price
        ORDER BY booking_count DESC
        LIMIT 10
    ");
    $popularPackages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'stats' => [
            'totalCustomers' => (int)($customers['total_customers'] ?? 0),
            'totalBookings' => (int)($bookings['total_bookings'] ?? 0),
            'totalRevenue' => (float)($revenue['total_revenue'] ?? 0),
            'avgBooking' => (float)($avgBooking['avg_booking'] ?? 0)
        ],
        'bookings' => $recentBookings,
        'feedback' => $feedback,
        'popularPackages' => $popularPackages
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage(),
        'stats' => [
            'totalCustomers' => 0,
            'totalBookings' => 0,
            'totalRevenue' => 0,
            'avgBooking' => 0
        ],
        'bookings' => [],
        'feedback' => [],
        'popularPackages' => []
    ]);
}
?>