<?php
require_once 'auth.php';
require_once 'db.php';

header('Content-Type: application/json');

$currentUser = $_SESSION['user_id'];
$filter = (string) ($_GET['filter'] ?? 'all');

$stmt ="SELECT c.id, c.title, c.firstname, c.lastname, c.email, c.company, c.type, c.assigned_to
    FROM Contacts c";
$params = [];

if($filter === 'sales'){
    $sql.= "WHERE c.type =: type";
    $params['type'] = 'Sales Lead';
} elseif($filter === 'support'){
    $sql.= "WHERE c.type =: type";
    $params['type'] = 'Support';
}elseif ($filter === 'assigned'){
    $sql.= 'WHERE c.assigned_to = :users(id)';
    $params['users(id)'] = $currentUser['id'];
};

$sql.= 'ORDER BY c.updated_at DESC';

$stmt = $pdo ->prepare($sql);
$stmt->execute($params);

echo json_encode(['success'=> true, 'contacts'=> $stmt -> fetchall()]);
