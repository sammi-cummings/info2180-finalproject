
<?php

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

// Only allow GET requests.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.'
    ]);

    exit;
}

// Retrieve the authenticated user.
$currentUser = (int) $_SESSION['user_id'];

// Validate the contact ID.
$id = filter_var(
    $_GET['id'] ?? null,
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

if ($id === false) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid contact ID.'
    ]);

    exit;
}

try {

    // Retrieve contact details and associated users.
    $sql = "SELECT
                c.*,
                CONCAT_WS(
                    ' ',
                    assigned.firstname,
                    assigned.lastname
                ) AS assigned_to_name,
                CONCAT_WS(
                    ' ',
                    creator.firstname,
                    creator.lastname
                ) AS created_by_name
            FROM contacts c
            LEFT JOIN users assigned
                ON c.assigned_to = assigned.id
            LEFT JOIN users creator
                ON c.created_by = creator.id
            WHERE c.id = :id
            LIMIT 1";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        'id' => $id
    ]);

    $contact = $stmt->fetch(PDO::FETCH_ASSOC);

    // Handle contacts that do not exist.
    if (!$contact) {

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Contact not found.'
        ]);

        exit;
    }

    // Return contact information.
    echo json_encode([
        'success' => true,
        'contact' => $contact,
        'current_user' => $currentUser
    ]);

} catch (PDOException $e) {

    error_log(
        'Contact retrieval error: ' . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Unable to retrieve contact details.'
    ]);
}
