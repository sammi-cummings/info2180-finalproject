<?php
require_once 'auth.php';
require_once 'db.php';

$currentUser = $_SESSION['user_id'];
$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id) {
    echo json_encode(['error' => 'Invalid contact ID.'], 400);
}

$sql = ' SELECT c.*, 
CONCAT_WS(" ", assign.firstname, assign.lastname) AS assigned_to_name
CONCAT_WS(" ", create.firstname, create.lastname) AS created_by_name
FROM contacts c
JOIN users assign ON  c. assigned_to = assign.id
JOIN users create ON c.created_by = create.id
WHERE c.id = :id
LIMIT 1';

$stmt = $pdo->prepare($sql);
$stmt->execute(['id' => $id]);
$contact = $stmt->fetch();

if (!$contact){
    echo json_encode(['error' => 'Contact not found.'], 404);
}

$notesStmt = $pdo->prepare(
    'SELECT N.id, n.comment, n.created_at,
    CONCAT_WS(" ", a.firstname, a.lastname) AS author_name
    FROM notes n
    JOIN users u ON n.created_by = u.id
    WHERE n.contact_id = :contact_id
    ORDER BY n.created_at DESC'
);
$notesStmt->execute(['contact_id' => $id]);
$notes = $notesStmt->fetch();

echo json_encode(['contacts' => $contact,
'notes' => $notes,
'current_user' => $currentUser]);