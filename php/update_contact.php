
<?php

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

// Only allow POST requests.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.'
    ]);

    exit;
}

// Retrieve the authenticated user's ID.
$currentUser = (int) $_SESSION['user_id'];

// Validate the contact ID.
$id = filter_var(
    $_POST['id'] ?? null,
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

// Retrieve and validate the requested action.
$action = $_POST['action'] ?? '';

$allowedActions = [
    'toggle_type',
    'assign_to_me'
];

if (!in_array($action, $allowedActions, true)) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid contact action.'
    ]);

    exit;
}

try {

    // Check whether the contact exists.
    $stmt = $conn->prepare(
        'SELECT id, type, assigned_to
         FROM contacts
         WHERE id = :id
         LIMIT 1'
    );

    $stmt->execute([
        'id' => $id
    ]);

    $contact = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$contact) {

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Contact not found.'
        ]);

        exit;
    }

    // Switch the contact type.
    if ($action === 'toggle_type') {

        $newType = $contact['type'] === 'Sales Lead'
            ? 'Support'
            : 'Sales Lead';

        $stmt = $conn->prepare(
            'UPDATE contacts
             SET type = :type,
                 updated_at = NOW()
             WHERE id = :id'
        );

        $stmt->execute([
            'type' => $newType,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => "Switched to {$newType}.",
            'type' => $newType
        ]);

        exit;
    }

    // Assign the contact to the logged-in user.
    if ($action === 'assign_to_me') {

        $stmt = $conn->prepare(
            'UPDATE contacts
             SET assigned_to = :user_id,
                 updated_at = NOW()
             WHERE id = :id'
        );

        $stmt->execute([
            'user_id' => $currentUser,
            'id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Contact successfully assigned to you.',
            'assigned_to' => $currentUser
        ]);

        exit;
    }

} catch (PDOException $e) {

    error_log(
        'Contact update error: ' . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Unable to update contact.'
    ]);
}

