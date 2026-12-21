<?php
require_once 'auth.php';
require_once 'db.php';

$currentUser = $_SESSION['user_id'];

$stmt = $pdo->query('SELECT id, firstname, lastname FROM users ORDER BY firstname ASC, lastname ASC');
echo json_encode(['users' => $stmt->fetchAll()]);

