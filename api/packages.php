<?php
require_once '../config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Handle GET request for packages
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Get ALL packages from database
        $stmt = $pdo->query("
            SELECT 
                tp.PackageID as id,
                tp.Name as name,
                tp.Destination as destination,
                tp.Price as price,
                tp.Duration as duration,
                COALESCE(d.Percent, 0) as discount
            FROM TravelPackage tp
            LEFT JOIN Discount d ON tp.PackageID = d.PackageID
            ORDER BY tp.PackageID
        ");
        
        $packages = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            // Get features for this package
            $featureStmt = $pdo->prepare("
                SELECT Description 
                FROM PackageDetails 
                WHERE PackageID = ? 
                LIMIT 3
            ");
            $featureStmt->execute([$row['id']]);
            $features = $featureStmt->fetchAll(PDO::FETCH_COLUMN);
            
            $packages[] = [
    'id' => (int)$row['id'],
    'name' => $row['name'],
    'destination' => $row['destination'],
    'price' => floatval($row['price']),
    'duration' => intval($row['duration']),
    'discount' => floatval($row['discount']),
    'features' => $features ?: ['Adventure', 'Luxury Stay', 'Guided Tours'],
    'image' => getPackageImage((int)$row['id'], $row['destination']) // Pass both ID and destination
];
        }
        
        echo json_encode([
            'success' => true, 
            'packages' => $packages,
            'count' => count($packages),
            'message' => 'Successfully loaded ' . count($packages) . ' packages from database'
        ]);
        
    } catch (PDOException $e) {
        error_log("Packages API Error: " . $e->getMessage());
        echo json_encode([
            'success' => false, 
            'error' => 'Database error: ' . $e->getMessage(),
            'packages' => []
        ]);
    }
}

// Helper function to get appropriate images based on destination
function getPackageImage($packageId,$destination) {
    $images = [
    1 => 'https://plus.unsplash.com/premium_photo-1661878942694-6adaa2ce8175?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bWFuYWxpfGVufDB8fDB8fHww',
    2 => 'https://images.unsplash.com/photo-1714381638889-63f8c626d85c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGRhbGhvdXNpZXxlbnwwfHwwfHx8MA%3D%3D', 
    3 => 'https://images.unsplash.com/photo-1706468630738-b0ded0c5fc25?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bmFpbml0YWx8ZW58MHx8MHx8fDA%3D',
    4 => 'https://images.unsplash.com/photo-1643269478488-e95ccb92a5ce?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGppbSUyMGNvcmJldHR8ZW58MHx8MHx8fDA%3D',
    5 => 'https://images.unsplash.com/photo-1616368309964-3a686de13b4d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGFncmF8ZW58MHx8MHx8fDA%3D',
    6 => 'https://images.unsplash.com/photo-1524228529766-4d7fe5dc55ca?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fGphaXB1cnxlbnwwfHwwfHx8MA%3D%3D',
    7 => 'https://images.unsplash.com/photo-1583234832873-0731d7a4c70a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fGdpciUyMGFoZW1kYWJhZHxlbnwwfHwwfHx8MA%3D%3D',
    8 => 'https://plus.unsplash.com/premium_photo-1691030925115-a053aaacc7a1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c29tbmF0aCUyMHRlbXBsZXxlbnwwfHwwfHx8MA%3D%3D',
    9 => 'https://plus.unsplash.com/premium_photo-1676285069083-62cc059bc602?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8YWhlbWRhYmFkfGVufDB8fDB8fHww',
    10 => 'https://images.unsplash.com/photo-1582972236019-ea4af5ffe587?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Z29hfGVufDB8fDB8fHww',
    11 => 'https://plus.unsplash.com/premium_photo-1676488642824-c166f99a6768?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Z29rYXJuYXxlbnwwfHwwfHx8MA%3D%3D',
    12 => 'https://images.unsplash.com/photo-1653924962856-c9d9579f02f0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y29jaGluJTIwbXVubmFyfGVufDB8fDB8fHww', 
    13 => 'https://images.unsplash.com/photo-1573043712293-2eb70e9e36ea?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8a2FueWFrdW1hcml8ZW58MHx8MHx8fDA%3D',
    14 => 'https://images.unsplash.com/photo-1724134078325-a789f691b0f1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fG15c29yZSUyMGNvb3JnfGVufDB8fDB8fHww',
    15 => 'https://images.unsplash.com/photo-1592051290693-c0f2bb382b5d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fG1hbmdhbG9yZXxlbnwwfHwwfHx8MA%3D%3D',
    16 => 'https://plus.unsplash.com/premium_photo-1715952446458-187c271accdf?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8cGF0dGFkYWthbHxlbnwwfHwwfHx8MA%3D%3D',
    17 => 'https://plus.unsplash.com/premium_photo-1661962944134-45f9a031cd5e?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bnVicmElMjB2YWxsZXl8ZW58MHx8MHx8fDA%3D',
    18 => 'https://images.unsplash.com/photo-1667400006865-e8c0f9513fc8?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c3JpbmFnYXIlMjBndWxhbXJnfGVufDB8fDB8fHww',
    19 => 'https://images.unsplash.com/photo-1649147313351-c86537fda0eb?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8a2VkYXJuYXRofGVufDB8fDB8fHww',
    20 => 'https://images.unsplash.com/photo-1642774667024-e9e2f37914d2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8YW1hcm5hdGh8ZW58MHx8MHx8fDA%3D',
    21 => 'https://images.unsplash.com/photo-1711283085126-d0cc54edbfb5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8dmFpc2hubyUyMGRldml8ZW58MHx8MHx8fDA%3D',
    22 => 'https://images.unsplash.com/photo-1716573260891-23ad993e8833?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fHJpc2hpa2VzaHxlbnwwfHwwfHx8MA%3D%3D', 
    23 => 'https://plus.unsplash.com/premium_photo-1661962740957-ccd5130e194e?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fG11c3Nvb3JpZXxlbnwwfHwwfHx8MA%3D%3D',
    24 => 'https://plus.unsplash.com/premium_photo-1697730412085-6f10bddf58c7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8Z2FuZ3Rva3xlbnwwfHwwfHx8MA%3D%3D',
    25 => 'https://images.unsplash.com/photo-1574313884751-84fd8b20c919?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8a2FtYWtoeWF8ZW58MHx8MHx8fDA%3D',
    26 => 'https://plus.unsplash.com/premium_photo-1677048147210-115117c6aea2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8a29uYXJrJTIwcHVyaXxlbnwwfHwwfHx8MA%3D%3D',
    27 => 'https://plus.unsplash.com/premium_photo-1697729933655-7429371661de?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aG93cmFoJTIwYnJpZGdlfGVufDB8fDB8fHww',
    28 => 'https://plus.unsplash.com/premium_photo-1678693021499-c6c5111bbc74?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8a2FsaW1wb25nfGVufDB8fDB8fHww',
    29 => 'https://images.unsplash.com/photo-1597735881932-d9664c9bbcea?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8a2VyYWxhfGVufDB8fDB8fHww',
    30 => 'https://images.unsplash.com/photo-1597735881932-d9664c9bbcea?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8a2VyYWxhfGVufDB8fDB8fHww',
    31 => 'https://images.unsplash.com/photo-1597735881932-d9664c9bbcea?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8a2VyYWxhfGVufDB8fDB8fHww',
    32 => 'https://images.unsplash.com/photo-1664378615002-539311e76bc0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y2FsaWN1dHxlbnwwfHwwfHx8MA%3D%3D', 
    33 => 'https://images.unsplash.com/photo-1669573896031-2ddc21223d6b?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    34 => 'https://images.unsplash.com/photo-1592202178023-2dbb4527b006?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aGFub2l8ZW58MHx8MHx8fDA%3D',
    35 => 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?q=80&w=1050&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    36 => 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?q=80&w=683&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    37 => 'https://images.unsplash.com/photo-1503917988258-f87a78e3c995?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    38 => 'https://images.unsplash.com/photo-1650747812735-2be5308dda3b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8dGhpbXB1fGVufDB8fDB8fHww',
    39 => 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8QXVzdHJhbGlhJTIwJTIwU3lkbmV5fGVufDB8fDB8fHww',
    40 => 'https://images.unsplash.com/photo-1755376498823-8ce2e3e7e16d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fFVTQSUyMC0lMjBOZXclMjBZb3JrfGVufDB8fDB8fHww',
    41 => 'https://images.unsplash.com/photo-1508964942454-1a56651d54ac?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8U2luZ2Fwb3JlfGVufDB8fDB8fHww',
    42 => 'https://images.unsplash.com/photo-1589260097587-942004ad2b3d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fEt1YWxhJTIwTHVtcHVyfGVufDB8fDB8fHww', 
    43 => 'https://images.unsplash.com/photo-1680157336651-28a331c83149?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8SGFub2klMjAlMkMlMjBoYW5nbG9uZyUyMGJheXxlbnwwfHwwfHx8MA%3D%3D',
    44 => 'https://images.unsplash.com/photo-1683822091493-2d4ece3c950f?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    45 => 'https://images.unsplash.com/photo-1546412414-e1885259563a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8ZHViYWl8ZW58MHx8MHx8fDA%3D',
    46 => 'https://images.unsplash.com/photo-1582574643306-d00ea3f7d49b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    47 => 'https://images.unsplash.com/photo-1643793406586-3cb025c0572a?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    48 => 'https://images.unsplash.com/photo-1578922746465-3a80a228f223?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bWFsZGl2ZXN8ZW58MHx8MHx8fDA%3D',
    49 => 'https://images.unsplash.com/photo-1686634664616-be12017d2b4c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8cG9raGFyYXxlbnwwfHwwfHx8MA%3D%3D',
    50 => 'https://images.unsplash.com/photo-1733111248500-fe2ff4d3ccff?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fHRoaW1wdXxlbnwwfHwwfHx8MA%3D%3D',
    51 => 'https://images.unsplash.com/photo-1589291432463-fbddbfd10bbd?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'default' => 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
];
    
    // First, check if we have a specific image for this Package ID
    if (isset($images[$packageId])) {
        return $images[$packageId];
    }
    
    // If no specific image for this ID, return default
    return $images['default'];
}
?>