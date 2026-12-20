<?php
// Validates the info and password rules, hashes the password,
// and saves the user with a role of Admin or Member. Admin only.
require_once 'db.php';
require_once 'auth.php';
require_admin();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'errors' => ['Invalid request.']]);
    exit;
}

$firstname = trim($_POST['firstname'] ?? '');
$lastname  = trim($_POST['lastname'] ?? '');
$email     = trim($_POST['email'] ?? '');
$password  = $_POST['password'] ?? '';
$role      = $_POST['role'] ?? '';

$errors = [];

if ($firstname === '') $errors[] = 'First name is required.';
if ($lastname === '')  $errors[] = 'Last name is required.';

if ($email === '') {
    $errors[] = 'Email is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Enter a valid email address.';
}

// Password rules: 8+ characters, at least one number, one lowercase, one uppercase
if (!preg_match('/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/', $password)) {
    $errors[] = 'Password must be at least 8 characters and include a number, a lowercase letter and an uppercase letter.';
}

if (!in_array($role, ['Admin', 'Member'], true)) {
    $errors[] = 'Choose a role of Admin or Member.';
}

if (!$errors) {
    $check = $conn->prepare('SELECT id FROM users WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) $errors[] = 'A user with that email already exists.';
}

if ($errors) {
    http_response_code(422);
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$insert = $conn->prepare(
    'INSERT INTO users (firstname, lastname, password, email, role) VALUES (?, ?, ?, ?, ?)'
);
$insert->execute([$firstname, $lastname, $hash, $email, $role]);

http_response_code(201);
echo json_encode(['success' => true, 'message' => "$firstname $lastname was added as a $role."]);
