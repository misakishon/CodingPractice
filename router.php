<?php
declare(strict_types=1);

/**
 * Pure PHP Built-in Server Router
 * Protects private SQLite storage/ & .git/ paths while serving index.html as the .html entry point.
 */

$uriPath = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));

if (preg_match('#^/(storage|\.git)(/|$)#i', $uriPath)) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo '403 Forbidden';
    return true;
}

if ($uriPath === '/' || $uriPath === '/index.html') {
    header('Content-Type: text/html; charset=utf-8');
    readfile(__DIR__ . DIRECTORY_SEPARATOR . 'index.html');
    return true;
}

if ($uriPath === '/api.php') {
    require __DIR__ . DIRECTORY_SEPARATOR . 'api.php';
    return true;
}

return false;
