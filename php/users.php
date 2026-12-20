<?php
// Sends back all users. Admin only.
require_once 'config.php';
require_admin();

$stmt = $pdo->query(
    "SELECT id, firstname, lastname, email, role, created_at
     FROM Users ORDER BY created_at DESC"
);

json_out(['success' => true, 'users' => $stmt->fetchAll()]);
