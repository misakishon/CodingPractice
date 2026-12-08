<?php
declare(strict_types=1);

/**
 * Pure PHP Built-in Server Router
 * Protects private SQLite storage/ & .git/ paths while serving index.html as the .html entry point.
 */

$uriPath = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));

if (preg_match('#^/(storage|\.git|node_modules)(/|$)#i', $uriPath)) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo '403 Forbidden';
    return true;
}

if (str_starts_with($uriPath, '/dist/')) {
    $distBase = realpath(__DIR__ . DIRECTORY_SEPARATOR . 'dist');
    $distFile = $distBase !== false ? realpath(__DIR__ . str_replace('/', DIRECTORY_SEPARATOR, $uriPath)) : false;
    if ($distBase !== false && $distFile !== false && str_starts_with($distFile, $distBase . DIRECTORY_SEPARATOR) && is_file($distFile)) {
        $ext = strtolower(pathinfo($distFile, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'js', 'mjs' => 'application/javascript; charset=utf-8',
            'css'       => 'text/css; charset=utf-8',
            'map'       => 'application/json; charset=utf-8',
            default     => 'application/octet-stream',
        };
        header('Content-Type: ' . $mime);
        header('Access-Control-Allow-Origin: *');
        header('Cache-Control: no-cache');
        readfile($distFile);
        return true;
    }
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
