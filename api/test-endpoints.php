<?php
require_once '../config.php';

header('Content-Type: application/json');

// Test database connection
try {
    $testStmt = $pdo->query("SELECT 1 as test");
    $test = $testStmt->fetch();
    
    echo json_encode([
        'success' => true,
        'message' => 'Database connection working',
        'endpoints' => [
            'check-user-auth.php' => file_exists('check-user-auth.php'),
            'save-booking.php' => file_exists('save-booking.php'),
            'get-package.php' => file_exists('get-package.php')
        ]
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>