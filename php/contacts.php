<?php

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.'
    ]);
    exit;
}

$currentUser = (int) $_SESSION['user_id'];
$filter = (string) ($_GET['filter'] ?? 'all');

$allowedFilters = ['all', 'sales', 'support', 'assigned'];

if (!in_array($filter, $allowedFilters, true)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid contact filter.'
    ]);
    exit;
}

$sql = "SELECT
            c.id,
            c.title,
            c.firstname,
            c.lastname,
            c.email,
            c.company,
            c.type,
            c.assigned_to
        FROM contacts c";

$params = [];

if ($filter === 'sales') {
    $sql .= " WHERE c.type = :type";
    $params['type'] = 'Sales Lead';

} elseif ($filter === 'support') {
    $sql .= " WHERE c.type = :type";
    $params['type'] = 'Support';

} elseif ($filter === 'assigned') {
    $sql .= " WHERE c.assigned_to = :user_id";
    $params['user_id'] = $currentUser;
}

$sql .= " ORDER BY c.updated_at DESC, c.id DESC";

try {
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $contacts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'contacts' => $contacts
    ]);

} catch (PDOException $e) {
    error_log('Contacts retrieval error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Unable to retrieve contacts.'
    ]);
}
