<?php
// Validates and saves a new contact. Stores the assigned user and creator IDs
// and sets created_at and updated_at to the current date and time.
require_once 'auth.php';
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'errors' => ['Invalid request.']]);
    exit;
}

// Clean the inputs: trim spaces and strip any HTML tags
function clean($value) {
    return trim(strip_tags($value ?? ''));
}

$title       = clean($_POST['title'] ?? '');
$firstname   = clean($_POST['firstname'] ?? '');
$lastname    = clean($_POST['lastname'] ?? '');
$email       = clean($_POST['email'] ?? '');
$telephone   = clean($_POST['telephone'] ?? '');
$company     = clean($_POST['company'] ?? '');
$type        = clean($_POST['type'] ?? '');
$assigned_to = (int) ($_POST['assigned_to'] ?? 0);

$errors = [];

if (!in_array($title, ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'], true)) {
    $errors[] = 'Choose a title.';
}

if ($firstname === '') {
    $errors[] = 'First name is required.';
}

if ($lastname === '') {
    $errors[] = 'Last name is required.';
}

if ($email === '') {
    $errors[] = 'Email is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Enter a valid email address.';
}

if ($telephone !== '' && !preg_match('/^[0-9+\-\s()]{7,20}$/', $telephone)) {
    $errors[] = 'Enter a valid telephone number.';
}

if ($company === '') {
    $errors[] = 'Company is required.';
}

if (!in_array($type, ['Sales Lead', 'Support'], true)) {
    $errors[] = 'Choose a type of Sales Lead or Support.';
}

// The assigned user must really exist
if ($assigned_to <= 0) {
    $errors[] = 'Choose who the contact is assigned to.';
} else {
    $check = $conn->prepare('SELECT id FROM users WHERE id = ?');
    $check->execute([$assigned_to]);
    if (!$check->fetch()) {
        $errors[] = 'The selected user does not exist.';
    }
}

if ($errors) {
    http_response_code(422);
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

$insert = $conn->prepare(
    'INSERT INTO contacts
        (title, firstname, lastname, email, telephone, company, type, assigned_to, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())'
);
$insert->execute([
    $title, $firstname, $lastname, $email, $telephone, $company,
    $type, $assigned_to, $_SESSION['user_id']
]);

http_response_code(201);
echo json_encode([
    'success' => true,
    'message' => "$title $firstname $lastname was added as a contact."
]);