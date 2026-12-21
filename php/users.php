<?php
// Sends back all users. Admin only.
require_once 'db.php';
require_once 'auth.php';
require_admin();

$stmt = $conn->query(
    "SELECT id, firstname, lastname, email, role, created_at
     FROM users ORDER BY created_at DESC"
);

header('Content-Type: application/json');
echo json_encode(['success' => true, 'users' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
