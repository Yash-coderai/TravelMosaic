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
    if ($input['action'] === 'update_profile') {
        // Validate required fields
        if (!isset($input['userId']) || !isset($input['updates'])) {
            throw new Exception('User ID and updates are required');
        }
        
        $userId = $input['userId'];
        $updates = $input['updates'];
        
        // Validate required fields in updates
        if (!isset($updates['firstName']) || !isset($updates['lastName']) || !isset($updates['phone'])) {
            throw new Exception('First name, last name, and phone are required');
        }
        
        // Prepare the update query
        $fullName = $updates['firstName'] . ' ' . $updates['lastName'];
        $phone = $updates['phone'];
        $address = isset($updates['address']) ? $updates['address'] : '';
        
        $stmt = $pdo->prepare("
            UPDATE customer 
            SET Name = ?, Phone = ?, Address = ?
            WHERE CustID = ?
        ");
        
        $success = $stmt->execute([
            $fullName,
            $phone,
            $address,
            $userId
        ]);
        
        if ($success && $stmt->rowCount() > 0) {
            echo json_encode([
                'success' => true,
                'message' => 'Profile updated successfully',
                'updatedFields' => [
                    'name' => $fullName,
                    'phone' => $phone,
                    'address' => $address
                ]
            ]);
        } else {
            throw new Exception('No changes made or user not found');
        }
        
    } else {
        throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    error_log("Profile API Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>