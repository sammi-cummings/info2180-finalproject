
<?php

require_once __DIR__ . '/auth.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

echo json_encode([
    'success' => true,
    'user_id' => $_SESSION['user_id'],
    'role' => $_SESSION['role'] ?? null
]);
