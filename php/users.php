<?php
// Sends back all users. Admin only.
require_once 'auth.php';
require_once 'db.php';

$stmt = $pdo->query(
    "SELECT id, firstname, lastname, email, role, created_at
     FROM Users ORDER BY created_at DESC"
);

json_encode(['success' => true, 'users' => $stmt->fetchAll()]);
