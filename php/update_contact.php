<?php
require_once 'auth.php';
require_once 'db.php';

$currentUser = $_SESSION['user_id'];

if($_SERVER['REQUEST_METHOD'] !== "POST"){
    echo json_encode(['error' => 'Invalid request method']);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
if(!$id){
    echo json_encode(['error' => 'Invalid contact ID']);
}

$stmt = $pdo->prepare('SELECT type FROM contacts WHERE id = :id LIMIT 1');
$stmt ->execute(['id' => $id]);
$contact = $stmt->fetch();

if(!$contact){
    echo json_encode(['error' => 'Contact not found']);
}

$newType =($contact['type'] === 'Sales Lead') ? 'Support' : "Sales Lead";

$updcontact =  $pdo->prepare('UPDATE contacts SET type = :type, updated_at = NOW() WHERE id = :id');
$updcontact->execute(['type' => $newType, 'id' => $id]);

echo json_encode(['message' => "Switched to {$newType}.", 'type' => $newType]);





