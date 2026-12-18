<?php

function GetData($LastName, $firstName) {
    $pdo = new PDO('sqlite:' . dirname(__DIR__, 2) . '/storage/practice_sandbox.sqlite');

    $pdo->exec('CREATE TABLE IF NOT EXISTS day7_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )');

    $stmt = $pdo->prepare('INSERT INTO day7_users (first_name, last_name) VALUES (?, ?)');
    $stmt->execute([trim($firstName), trim($LastName)]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    GetData($_POST['lastName'] ?? '', $_POST['firstName'] ?? '');
    header('Content-Type: application/json');
    echo json_encode(['ok' => true]);
}
