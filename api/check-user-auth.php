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

if (!$input || !isset($input['userId'])) {
    echo json_encode(['success' => false, 'error' => 'User ID required']);
    exit;
}

try {
    // Check if user exists in database
    $stmt = $pdo->prepare("
        SELECT CustID, Name, Email, Phone, Address 
        FROM Customer 
        WHERE CustID = ?
    ");
    $stmt->execute([$input['userId']]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        echo json_encode([
            'success' => true,
            'user' => $user,
            'message' => 'User authenticated'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'error' => 'User not found in database'
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>