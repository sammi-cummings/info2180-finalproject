<?php
// Sends back the id and name of every user, for the "Assigned To" dropdown.
require_once 'auth.php';
require_once 'db.php';

header('Content-Type: application/json');

$stmt = $conn->query("SELECT id, firstname, lastname FROM users ORDER BY firstname, lastname");

echo json_encode([
    'success' => true,
    'users'   => $stmt->fetchAll(PDO::FETCH_ASSOC)
]);