<?php
header('Content-Type: application/json; charset=utf-8');
function sendJson($data, $statusCode = 200) {
http_response_code($statusCode);
echo json_encode($data);
exit;
}
try {
require_once __DIR__ . '/db.php';
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? filter_var($_GET['id'], FILTER_VALIDATE_INT) : null;
if (isset($_GET['id']) && ($id === false || $id < 1)) {
sendJson(['error' => 'A valid notice ID is required.'], 400);
}
if ($method === 'GET') {
if ($id !== null) {
$stmt = $pdo->prepare('SELECT id, title, message, created_at FROM notices WHERE id = ?');
$stmt->execute([$id]);
$notice = $stmt->fetch();
if (!$notice) {
sendJson(['error' => 'Notice not found.'], 404);
}
sendJson($notice);
}
$stmt = $pdo->query('SELECT id, title, message, created_at FROM notices ORDER BY id DESC');
sendJson($stmt->fetchAll());
}
if ($method === 'POST') {
$input = json_decode(file_get_contents('php://input'), true);
$title = trim($input['title'] ?? '');
$message = trim($input['message'] ?? '');
if ($title === '' || $message === '') {
sendJson(['error' => 'Title and message are required.'], 400);
}
$stmt = $pdo->prepare('INSERT INTO notices (title, message) VALUES (?, ?)');
$stmt->execute([$title, $message]);
$newId = (int)$pdo->lastInsertId();
sendJson([
'message' => 'Notice added successfully.',
'notice' => [
'id' => $newId,
'title' => $title,
'message' => $message
]
], 201);
}
if ($method === 'PUT') {
if ($id === null) {
sendJson(['error' => 'Notice ID is required.'], 400);
}
$input = json_decode(file_get_contents('php://input'), true);
$title = trim($input['title'] ?? '');
$message = trim($input['message'] ?? '');
if ($title === '' || $message === '') {
sendJson(['error' => 'Title and message are required.'], 400);
}
$check = $pdo->prepare('SELECT id FROM notices WHERE id = ?');
$check->execute([$id]);
if (!$check->fetch()) {
sendJson(['error' => 'Notice not found.'], 404);
}
$stmt = $pdo->prepare('UPDATE notices SET title = ?, message = ? WHERE id = ?');
$stmt->execute([$title, $message, $id]);
sendJson(['message' => 'Notice updated successfully.']);
}
if ($method === 'DELETE') {
if ($id === null) {
sendJson(['error' => 'Notice ID is required.'], 400);
}
$stmt = $pdo->prepare('DELETE FROM notices WHERE id = ?');
$stmt->execute([$id]);
if ($stmt->rowCount() === 0) {
sendJson(['error' => 'Notice not found.'], 404);
}
sendJson(['message' => 'Notice deleted successfully.']);
}
header('Allow: GET, POST, PUT, DELETE');
sendJson(['error' => 'Method not allowed.'], 405);
} catch (PDOException $e) {
error_log($e->getMessage());
sendJson(['error' => 'Database connection failed. Check the database setup.'], 500);
} catch (Throwable $e) {
error_log($e->getMessage());
sendJson(['error' => 'Server error. Please try again.'], 500);
}