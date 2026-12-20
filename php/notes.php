
<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

header('Content-Type: application/json');

function notes_response($success, $message, $status = 200, $notes = null) {
    http_response_code($status);

    $response = [
        'success' => $success,
        'message' => $message
    ];

    if ($notes !== null) {
        $response['notes'] = $notes;
    }

    echo json_encode($response);
    exit;
}

try {
    // Retrieve notes for a contact
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {

        $contact_id = filter_input(
            INPUT_GET,
            'contact_id',
            FILTER_VALIDATE_INT
        );

        if (!$contact_id || $contact_id < 1) {
            notes_response(false, 'Invalid contact ID.', 400);
        }

        // Check whether the contact exists
        $stmt = $conn->prepare(
            "SELECT id FROM contacts WHERE id = ?"
        );
        $stmt->execute([$contact_id]);

        if (!$stmt->fetch()) {
            notes_response(false, 'Contact not found.', 404);
        }

        // Retrieve notes and their authors
        $stmt = $conn->prepare(
            "SELECT notes.id,
                    notes.comment,
                    notes.created_at,
                    notes.created_by,
                    users.firstname,
                    users.lastname,
                    CONCAT(users.firstname, ' ', users.lastname) AS author
             FROM notes
             INNER JOIN users ON notes.created_by = users.id
             WHERE notes.contact_id = ?
             ORDER BY notes.created_at DESC, notes.id DESC"
        );

        $stmt->execute([$contact_id]);
        $notes = $stmt->fetchAll(PDO::FETCH_ASSOC);

        notes_response(true, 'Notes retrieved successfully.', 200, $notes);
    }

    // Add a new note
    elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {

        $contact_id = filter_input(
            INPUT_POST,
            'contact_id',
            FILTER_VALIDATE_INT
        );

        $comment = $_POST['comment'] ?? '';
        $created_by = $_SESSION['user_id'];

        if (!is_string($comment)) {
            notes_response(false, 'Invalid note.', 400);
        }

        $comment = trim($comment);

        // Validate the submitted information
        if (!$contact_id || $contact_id < 1) {
            notes_response(false, 'Invalid contact ID.', 400);
        }

        if ($comment === '') {
            notes_response(false, 'Please enter a note.', 400);
        }

        if (strlen($comment) > 65535) {
            notes_response(false, 'Note is too long.', 400);
        }

        // Begin database transaction
        $conn->beginTransaction();

        // Check and lock the contact
        $stmt = $conn->prepare(
            "SELECT id FROM contacts WHERE id = ? FOR UPDATE"
        );
        $stmt->execute([$contact_id]);

        if (!$stmt->fetch()) {
            $conn->rollBack();
            notes_response(false, 'Contact not found.', 404);
        }

        // Save the new note
        $stmt = $conn->prepare(
            "INSERT INTO notes (contact_id, comment, created_by)
             VALUES (?, ?, ?)"
        );

        $stmt->execute([
            $contact_id,
            $comment,
            $created_by
        ]);

        // Update the contact's last modified date
        $stmt = $conn->prepare(
            "UPDATE contacts
             SET updated_at = CURRENT_TIMESTAMP
             WHERE id = ?"
        );

        $stmt->execute([$contact_id]);

        // Save both database operations
        $conn->commit();

        notes_response(true, 'Note added successfully.', 201);
    }

    else {
        header('Allow: GET, POST');
        notes_response(false, 'Invalid request method.', 405);
    }

} catch (PDOException $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log($e->getMessage());

    notes_response(false, 'A database error occurred.', 500);
}
