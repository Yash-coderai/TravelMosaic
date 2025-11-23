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
    if ($input['action'] === 'save_feedback') {
        // Validate required fields (removed rating validation)
        if (!isset($input['userId']) || !isset($input['comments'])) {
            throw new Exception('User ID and comments are required');
        }
        
        $userId = $input['userId'];
        $comments = $input['comments'];
        
        // Insert feedback into database (no rating field)
        $stmt = $pdo->prepare("
            INSERT INTO Feedback (CustID, Date, Comments) 
            VALUES (?, CURDATE(), ?)
        ");
        
        $success = $stmt->execute([$userId, $comments]);
        
        if ($success) {
            $feedbackId = $pdo->lastInsertId();
            
            echo json_encode([
                'success' => true,
                'feedbackId' => $feedbackId,
                'message' => 'Feedback submitted successfully'
            ]);
        } else {
            throw new Exception('Failed to save feedback to database');
        }
        
    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    error_log("Feedback API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>