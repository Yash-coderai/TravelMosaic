<?php
// api/auth.php - Fixed version
require_once __DIR__ . '/../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Get the raw POST data
$input = json_decode(file_get_contents('php://input'), true);

// If no data received, show available actions
if (!$input || empty($input)) {
    echo json_encode([
        'success' => true,
        'message' => 'Auth API is working. Send POST data with action: register or login',
        'available_actions' => ['register', 'login'],
        'received_data' => $input,
        'request_method' => $_SERVER['REQUEST_METHOD']
    ]);
    exit;
}

if (!isset($input['action'])) {
    echo json_encode(['error' => 'No action specified. Use "register" or "login"']);
    exit;
}

try {
    if ($input['action'] === 'register') {
        // Check if all required fields are present
        $required = ['firstName', 'lastName', 'email', 'phone','address', 'password'];
        foreach ($required as $field) {
            if (!isset($input[$field]) || empty($input[$field])) {
                echo json_encode(['error' => "Missing required field: $field"]);
                exit;
            }
        }
        
        // Check if email already exists
        $stmt = $pdo->prepare("SELECT CustID FROM customer WHERE Email = ?");
        $stmt->execute([$input['email']]);
        
        if ($stmt->fetch()) {
            echo json_encode(['error' => 'Email already registered']);
            exit;
        }
        
        // Insert new customer
        $stmt = $pdo->prepare("
            INSERT INTO customer (Name, Email, Phone, Address, Password) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        $fullName = $input['firstName'] . ' ' . $input['lastName'];
        $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
        
        $stmt->execute([
            $fullName,
            $input['email'],
            $input['phone'],
            $input['address'],
            $hashedPassword
        ]);
        
        $customerId = $pdo->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Registration successful',
            'user' => [
                'id' => $customerId,
                'name' => $fullName,
                'firstName' => $input['firstName'],
                'lastName' => $input['lastName'],
                'email' => $input['email'],
                'phone' => $input['phone'],
                'address' => $input['address']
            ]
        ]);
        
    } elseif ($input['action'] === 'login') {
        // Check required fields
        if (!isset($input['email']) || !isset($input['password'])) {
            echo json_encode(['error' => 'Email and password are required']);
            exit;
        }
        
        // Get user with password
        $stmt = $pdo->prepare("SELECT CustID, Name, Email, Phone, Address,Password FROM customer WHERE Email = ?");
        $stmt->execute([$input['email']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            // Verify password
            if (password_verify($input['password'], $user['Password'])) {
                // Split name into first and last name
                $nameParts = explode(' ', $user['Name']);
                $firstName = $nameParts[0] ?? '';
                $lastName = $nameParts[1] ?? '';
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Login successful',
                    'user' => [
                        'id' => $user['CustID'],
                        'name' => $user['Name'],
                        'firstName' => $firstName,
                        'lastName' => $lastName,
                        'email' => $user['Email'],
                        'phone' => $user['Phone'],
                        'address' => $user['Address']
                    ]
                ]);
            } else {
                echo json_encode(['error' => 'Invalid password']);
            }
        } else {
            echo json_encode(['error' => 'User not found']);
        }
    } else {
        echo json_encode(['error' => 'Unknown action. Use "register" or "login"']);
    }
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>