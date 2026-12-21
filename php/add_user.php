<?php
// Validates the info and password rules, hashes the password,
// and saves the user with a role of Admin or Member. Admin only.
require_once 'auth.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_encode(['success' => false, 'errors' => ['Invalid request.']], 405);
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
    $check = $pdo->prepare('SELECT id FROM Users WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) $errors[] = 'A user with that email already exists.';
}

if ($errors) {
    json_encode(['success' => false, 'errors' => $errors], 422);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$insert = $pdo->prepare(
    'INSERT INTO Users (firstname, lastname, password, email, role) VALUES (?, ?, ?, ?, ?)'
);
$insert->execute([$firstname, $lastname, $hash, $email, $role]);

json_encode(['success' => true, 'message' => "$firstname $lastname was added as a $role."], 201);
