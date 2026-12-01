<?php
declare(strict_types=1);

/**
 * Online Console PHP — Pure Vanilla PHP 8+ & SQLite Backend
 * Zero frameworks. Powers index.html for running, saving, tracking, and pushing PHP Full Course practices.
 */

error_reporting(E_ALL);
ini_set('display_errors', '0');

$ROOT_DIR      = __DIR__;
$STORAGE_DIR   = $ROOT_DIR . DIRECTORY_SEPARATOR . 'storage';
$PRACTICES_DIR = $ROOT_DIR . DIRECTORY_SEPARATOR . 'practices';
$TMP_DIR       = $STORAGE_DIR . DIRECTORY_SEPARATOR . 'tmp';
$DB_PATH       = $STORAGE_DIR . DIRECTORY_SEPARATOR . 'console.sqlite';
$SANDBOX_DB    = $STORAGE_DIR . DIRECTORY_SEPARATOR . 'practice_sandbox.sqlite';

if (PHP_SAPI === 'cli' && ($argv[1] ?? '') === '--term-worker' && isset($argv[2])) {
    runTerminalBackgroundWorker((string)$argv[2], $DB_PATH, $PRACTICES_DIR, $ROOT_DIR, $TMP_DIR);
    exit(0);
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

try {
    ensureDirectories([$STORAGE_DIR, $PRACTICES_DIR, $TMP_DIR]);
    protectStorageDirectory($STORAGE_DIR);

    $pdo = connectSqlite($DB_PATH);
    initializeSchema($pdo);

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = (string)($_GET['action'] ?? 'bootstrap');

    if ($method === 'POST') {
        $clientHeader = $_SERVER['HTTP_X_CONSOLE_CLIENT'] ?? '';
        if ($clientHeader !== '1') {
            jsonResponse(['ok' => false, 'error' => 'Missing console client security header.'], 403);
        }
    }

    $body = [];
    if ($method === 'POST') {
        $raw = file_get_contents('php://input');
        if ($raw !== false && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (!is_array($decoded)) {
                jsonResponse(['ok' => false, 'error' => 'Invalid JSON request payload.'], 400);
            }
            $body = $decoded;
        }
    }

    switch ($action) {
        case 'bootstrap':
            handleBootstrap($pdo, $ROOT_DIR, $DB_PATH, $SANDBOX_DB);
            break;

        case 'get_file':
            handleGetFile($pdo, (int)($_GET['id'] ?? 0), $PRACTICES_DIR);
            break;

        case 'save_file':
            requirePost($method);
            handleSaveFile($pdo, $body, $PRACTICES_DIR, $ROOT_DIR);
            break;

        case 'delete_file':
            requirePost($method);
            handleDeleteFile($pdo, $body, $PRACTICES_DIR, $ROOT_DIR);
            break;

        case 'update_status':
            requirePost($method);
            handleUpdateStatus($pdo, $body, $PRACTICES_DIR, $ROOT_DIR);
            break;

        case 'sync_disk':
            requirePost($method);
            handleSyncFromDisk($pdo, $PRACTICES_DIR, $ROOT_DIR);
            break;

        case 'run':
            requirePost($method);
            handleRunCode($pdo, $body, $PRACTICES_DIR, $TMP_DIR, $SANDBOX_DB);
            break;

        case 'lint':
            requirePost($method);
            handleLintCode($body, $TMP_DIR);
            break;

        case 'db_inspect':
            handleDbInspect($pdo, $DB_PATH, $SANDBOX_DB);
            break;

        case 'clear_history':
            requirePost($method);
            $pdo->exec('DELETE FROM run_history');
            jsonResponse(['ok' => true, 'message' => 'Run history cleared.']);
            break;

        case 'delete_all_data':
            requirePost($method);
            handleDeleteAllData($pdo, $PRACTICES_DIR, $TMP_DIR, $SANDBOX_DB, $ROOT_DIR);
            break;

        case 'get_video_progress':
            jsonResponse(['ok' => true, 'video' => getVideoProgress($pdo)]);
            break;

        case 'save_video_progress':
            requirePost($method);
            handleSaveVideoProgress($pdo, $body);
            break;

        case 'git_status':
            handleGitStatus($pdo, $ROOT_DIR);
            break;

        case 'git_save_settings':
            requirePost($method);
            handleGitSaveSettings($pdo, $body, $ROOT_DIR);
            break;

        case 'git_push':
            requirePost($method);
            handleGitPush($pdo, $body, $PRACTICES_DIR, $ROOT_DIR);
            break;

        case 'term_poll':
            handleTermPoll($pdo, $ROOT_DIR, $TMP_DIR, (int)($_GET['offset'] ?? 0));
            break;

        case 'term_exec':
            requirePost($method);
            handleTermExec($pdo, $body, $ROOT_DIR, $TMP_DIR);
            break;

        case 'term_kill':
            requirePost($method);
            handleTermKill($pdo, $ROOT_DIR, $TMP_DIR);
            break;

        default:
            jsonResponse(['ok' => false, 'error' => "Unknown API action: {$action}"], 404);
    }
} catch (Throwable $e) {
    jsonResponse([
        'ok'    => false,
        'error' => $e->getMessage(),
    ], 500);
}

/* ============================================================================
 * Core Infrastructure & SQLite Setup
 * ========================================================================== */

function jsonResponse(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function requirePost(string $method): void
{
    if ($method !== 'POST') {
        jsonResponse(['ok' => false, 'error' => 'Method not allowed; POST required.'], 405);
    }
}

function ensureDirectories(array $dirs): void
{
    foreach ($dirs as $dir) {
        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new RuntimeException("Unable to create directory: {$dir}");
        }
    }
}

function protectStorageDirectory(string $storageDir): void
{
    $htaccess = $storageDir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!is_file($htaccess)) {
        @file_put_contents($htaccess, "Order deny,allow\nDeny from all\n");
    }
}

function connectSqlite(string $dbPath): PDO
{
    $pdo = new PDO('sqlite:' . $dbPath, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');
    $pdo->exec('PRAGMA foreign_keys = ON;');
    return $pdo;
}

function initializeSchema(PDO $pdo): void
{
    $pdo->exec(<<<'SQL'
        CREATE TABLE IF NOT EXISTS files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folder TEXT NOT NULL DEFAULT '01-Basics',
            filename TEXT NOT NULL,
            path TEXT NOT NULL UNIQUE,
            content TEXT NOT NULL,
            notes TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'practicing',
            run_count INTEGER NOT NULL DEFAULT 0,
            last_exit_code INTEGER NULL,
            last_run_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_files_folder ON files(folder, filename);

        CREATE TABLE IF NOT EXISTS run_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_id INTEGER NULL REFERENCES files(id) ON DELETE SET NULL,
            file_path TEXT NOT NULL,
            stdout TEXT NOT NULL,
            stderr TEXT NOT NULL,
            exit_code INTEGER NOT NULL,
            duration_ms REAL NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_run_history_created ON run_history(id DESC);

        CREATE TABLE IF NOT EXISTS github_pushes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            commit_hash TEXT NOT NULL,
            commit_message TEXT NOT NULL,
            branch TEXT NOT NULL,
            remote_url TEXT NOT NULL,
            status TEXT NOT NULL,
            output TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    SQL);
}

function nowIso(): string
{
    return date('c');
}

function getSetting(PDO $pdo, string $key, string $default = ''): string
{
    $stmt = $pdo->prepare('SELECT value FROM settings WHERE key = :key LIMIT 1');
    $stmt->execute([':key' => $key]);
    $row = $stmt->fetch();
    return $row ? (string)$row['value'] : $default;
}

function setSetting(PDO $pdo, string $key, string $value): void
{
    $stmt = $pdo->prepare(<<<'SQL'
        INSERT INTO settings (key, value, updated_at)
        VALUES (:key, :value, :updated_at)
        ON CONFLICT(key) DO UPDATE SET
            value = excluded.value,
            updated_at = excluded.updated_at
    SQL);
    $stmt->execute([
        ':key'        => $key,
        ':value'      => $value,
        ':updated_at' => nowIso(),
    ]);
}

/* ============================================================================
 * Workspace Reset / Delete All Data Helper
 * ========================================================================== */

function clearDirectoryContents(string $dir): void
{
    if (!is_dir($dir)) {
        return;
    }
    $realRoot = realpath($dir);
    if ($realRoot === false) {
        return;
    }

    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($realRoot, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST
    );

    foreach ($iterator as $item) {
        $path = $item->getPathname();
        if ($item->isDir()) {
            @rmdir($path);
        } else {
            @unlink($path);
        }
    }
}

function handleDeleteAllData(PDO $pdo, string $practicesDir, string $tmpDir, string $sandboxDb, string $rootDir): never
{
    $pdo->exec('DELETE FROM run_history');
    $pdo->exec('DELETE FROM files');
    $pdo->exec('DELETE FROM github_pushes');
    $pdo->exec("DELETE FROM sqlite_sequence WHERE name IN ('files', 'run_history', 'github_pushes')");
    $pdo->exec('VACUUM');

    clearDirectoryContents($practicesDir);
    clearDirectoryContents($tmpDir);

    if (is_file($sandboxDb)) {
        @unlink($sandboxDb);
    }
    if (is_file($sandboxDb . '-wal')) {
        @unlink($sandboxDb . '-wal');
    }
    if (is_file($sandboxDb . '-shm')) {
        @unlink($sandboxDb . '-shm');
    }

    $progressFile = $rootDir . DIRECTORY_SEPARATOR . 'COURSE_PROGRESS.md';
    if (is_file($progressFile)) {
        @unlink($progressFile);
    }

    jsonResponse([
        'ok'      => true,
        'message' => 'All files, run history, and practice data deleted.',
        'files'   => [],
        'git'     => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

/* ============================================================================
 * Path Validation & Disk Mirroring
 * ========================================================================== */

function sanitizeFolder(string $rawFolder): string
{
    $folder = str_replace('\\', '/', trim($rawFolder));
    $folder = trim($folder, '/ ');
    if ($folder === '') {
        return '01-Basics';
    }

    $segments = array_values(array_filter(explode('/', $folder), static fn(string $s): bool => $s !== ''));
    if (count($segments) > 3) {
        throw new InvalidArgumentException('Folder path can have at most 3 nested levels.');
    }

    $cleanSegments = [];
    foreach ($segments as $seg) {
        $seg = trim($seg);
        if ($seg === '.' || $seg === '..') {
            throw new InvalidArgumentException('Invalid folder traversal segment.');
        }
        if (!preg_match('/^[A-Za-z0-9][A-Za-z0-9._ -]{0,58}$/', $seg)) {
            throw new InvalidArgumentException("Invalid folder name '{$seg}'. Use letters, numbers, spaces, hyphens, or underscores.");
        }
        $cleanSegments[] = str_replace(' ', '-', $seg);
    }

    return implode('/', $cleanSegments);
}

function sanitizeFilename(string $rawFilename): string
{
    $name = trim(str_replace(['\\', '/'], '', $rawFilename));
    if ($name === '') {
        throw new InvalidArgumentException('Filename is required.');
    }
    if (!str_ends_with(strtolower($name), '.php')) {
        $name .= '.php';
    }
    if (!preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,78}\.php$/i', $name)) {
        throw new InvalidArgumentException('Filename must start with a letter or number and contain only letters, numbers, hyphens, underscores, or dots.');
    }

    $stem = strtoupper(pathinfo($name, PATHINFO_FILENAME));
    $reserved = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9', 'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'];
    if (in_array($stem, $reserved, true)) {
        throw new InvalidArgumentException("Filename '{$name}' uses a reserved system name.");
    }

    return $name;
}

function sanitizeStatus(string $status): string
{
    $allowed = ['practicing', 'review', 'completed'];
    $s = strtolower(trim($status));
    return in_array($s, $allowed, true) ? $s : 'practicing';
}

function resolvePracticeDiskPath(string $practicesDir, string $folder, string $filename): string
{
    $subDir = $practicesDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $folder);
    if (!is_dir($subDir) && !@mkdir($subDir, 0775, true) && !is_dir($subDir)) {
        throw new RuntimeException("Failed to create module folder: {$folder}");
    }
    $realRoot = realpath($practicesDir);
    $realSub  = realpath($subDir);
    if ($realRoot === false || $realSub === false || !str_starts_with(strtolower($realSub), strtolower($realRoot))) {
        throw new RuntimeException('Security violation: resolved path escaped practices directory.');
    }
    return $realSub . DIRECTORY_SEPARATOR . $filename;
}

function writePracticeFileToDisk(string $practicesDir, string $folder, string $filename, string $content): string
{
    $fullPath = resolvePracticeDiskPath($practicesDir, $folder, $filename);
    if (file_put_contents($fullPath, $content) === false) {
        throw new RuntimeException("Unable to write practice file to disk: {$folder}/{$filename}");
    }
    return $fullPath;
}

function removePracticeFileFromDisk(string $practicesDir, string $relPath): void
{
    $relNormalized = str_replace(['\\', '/'], DIRECTORY_SEPARATOR, ltrim($relPath, '/\\'));
    $candidate = $practicesDir . DIRECTORY_SEPARATOR . $relNormalized;
    $realRoot = realpath($practicesDir);
    $realFile = realpath($candidate);
    if ($realRoot !== false && $realFile !== false && str_starts_with(strtolower($realFile), strtolower($realRoot) . DIRECTORY_SEPARATOR) && is_file($realFile)) {
        @unlink($realFile);
        $parent = dirname($realFile);
        while ($parent && strtolower($parent) !== strtolower($realRoot)) {
            $items = @scandir($parent);
            if ($items !== false && count($items) <= 2) {
                @rmdir($parent);
                $parent = dirname($parent);
            } else {
                break;
            }
        }
    }
}

function regenerateCourseProgressMarkdown(PDO $pdo, string $rootDir): void
{
    $files = $pdo->query('SELECT folder, filename, path, status, run_count, notes, updated_at FROM files ORDER BY folder ASC, filename ASC')->fetchAll();
    $total = count($files);
    $completed = 0;
    $totalRuns = 0;

    foreach ($files as $f) {
        if ($f['status'] === 'completed') {
            $completed++;
        }
        $totalRuns += (int)$f['run_count'];
    }

    $pct = $total > 0 ? round(($completed / $total) * 100, 1) : 0.0;

    $lines = [
        '# PHP Full Course — Practice Tracker',
        '',
        '> Tracked with **Online Console PHP** (Pure PHP + SQLite Workbench, zero frameworks).',
        '',
        "- **Completed Practices**: `{$completed} / {$total}` (`{$pct}%`)",
        "- **Total Console Runs**: `{$totalRuns}`",
        '- **Last Updated**: `' . date('Y-m-d H:i:s T') . '`',
        '',
        '## Practice Log',
        '',
        '| Module | File | Status | Runs | Notes | Updated |',
        '| :--- | :--- | :--- | ---: | :--- | :--- |',
    ];

    foreach ($files as $f) {
        $badge = match ($f['status']) {
            'completed' => 'Completed',
            'review'    => 'Needs Review',
            default     => 'Practicing',
        };
        $noteClean = str_replace(['|', "\r", "\n"], ['\\|', '', ' '], trim((string)$f['notes']));
        if (mb_strlen($noteClean) > 80) {
            $noteClean = mb_substr($noteClean, 0, 77) . '...';
        }
        $updatedShort = substr((string)$f['updated_at'], 0, 10);
        $link = 'practices/' . $f['path'];
        $lines[] = "| `{$f['folder']}` | [{$f['filename']}]({$link}) | {$badge} | {$f['run_count']} | {$noteClean} | {$updatedShort} |";
    }

    $lines[] = '';
    @file_put_contents($rootDir . DIRECTORY_SEPARATOR . 'COURSE_PROGRESS.md', implode("\n", $lines));
}

/* ============================================================================
 * File CRUD & Bootstrap Handlers
 * ========================================================================== */

function listFilesSummary(PDO $pdo): array
{
    return $pdo->query(<<<'SQL'
        SELECT id, folder, filename, path, notes, status, run_count, last_exit_code, last_run_at, created_at, updated_at,
               LENGTH(content) AS size_bytes
        FROM files
        ORDER BY folder ASC, filename ASC
    SQL)->fetchAll();
}

function getVideoProgress(PDO $pdo): array
{
    $videoId   = getSetting($pdo, 'course_video_id', 'zZ6vybT1HQs');
    $timeSec   = max(0.0, (float)getSetting($pdo, 'course_video_time', '0'));
    $duration  = max(0.0, (float)getSetting($pdo, 'course_video_duration', '0'));
    $updatedAt = getSetting($pdo, 'course_video_updated_at', '');

    return [
        'video_id'     => $videoId !== '' ? $videoId : 'zZ6vybT1HQs',
        'current_time' => round($timeSec, 2),
        'duration'     => round($duration, 2),
        'updated_at'   => $updatedAt,
    ];
}

function handleSaveVideoProgress(PDO $pdo, array $body): never
{
    $rawId = trim((string)($body['video_id'] ?? 'zZ6vybT1HQs'));
    if (!preg_match('/^[A-Za-z0-9_-]{6,20}$/', $rawId)) {
        $rawId = 'zZ6vybT1HQs';
    }

    $currentTime = max(0.0, (float)($body['current_time'] ?? 0.0));
    $duration    = max(0.0, (float)($body['duration'] ?? 0.0));
    $now         = nowIso();

    setSetting($pdo, 'course_video_id', $rawId);
    setSetting($pdo, 'course_video_time', (string)round($currentTime, 2));
    if ($duration > 0) {
        setSetting($pdo, 'course_video_duration', (string)round($duration, 2));
    }
    setSetting($pdo, 'course_video_updated_at', $now);

    jsonResponse([
        'ok'    => true,
        'video' => getVideoProgress($pdo),
    ]);
}

function handleBootstrap(PDO $pdo, string $rootDir, string $dbPath, string $sandboxDb): never
{
    syncPracticesDirectoryQuiet($pdo, $rootDir . DIRECTORY_SEPARATOR . 'practices', $rootDir);
    $files = listFilesSummary($pdo);
    $firstFile = null;
    if (!empty($files)) {
        $stmt = $pdo->prepare('SELECT * FROM files WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $files[0]['id']]);
        $firstFile = $stmt->fetch() ?: null;
    }

    $recentRuns = $pdo->query('SELECT id, file_id, file_path, exit_code, duration_ms, created_at FROM run_history ORDER BY id DESC LIMIT 20')->fetchAll();
    $gitSummary = collectGitSummaryQuick($pdo, $rootDir);

    jsonResponse([
        'ok'          => true,
        'runtime'     => [
            'php_version'    => PHP_VERSION,
            'sqlite_version' => (string)$pdo->query('SELECT sqlite_version()')->fetchColumn(),
            'os'             => PHP_OS_FAMILY,
            'db_file'        => 'storage/' . basename($dbPath),
            'sandbox_db'     => 'storage/' . basename($sandboxDb),
            'db_size_kb'     => is_file($dbPath) ? round(filesize($dbPath) / 1024, 1) : 0,
        ],
        'files'       => $files,
        'active_file' => $firstFile,
        'recent_runs' => $recentRuns,
        'git'         => $gitSummary,
        'video'       => getVideoProgress($pdo),
        'terminal'    => getTerminalSummary($pdo, $rootDir, $rootDir . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'tmp'),
    ]);
}

function handleGetFile(PDO $pdo, int $id, string $practicesDir): never
{
    if ($id <= 0) {
        jsonResponse(['ok' => false, 'error' => 'Valid file ID is required.'], 400);
    }
    $stmt = $pdo->prepare('SELECT * FROM files WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $file = $stmt->fetch();
    if (!$file) {
        jsonResponse(['ok' => false, 'error' => 'File not found in SQLite database.'], 404);
    }

    $diskPath = $practicesDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, (string)$file['path']);
    if (is_file($diskPath)) {
        $diskContent = (string)@file_get_contents($diskPath);
        if ($diskContent !== (string)$file['content']) {
            $now = nowIso();
            $upd = $pdo->prepare('UPDATE files SET content = :content, updated_at = :updated_at WHERE id = :id');
            $upd->execute([':content' => $diskContent, ':updated_at' => $now, ':id' => $id]);
            $file['content'] = $diskContent;
            $file['updated_at'] = $now;
        }
    }

    $histStmt = $pdo->prepare('SELECT id, file_path, stdout, stderr, exit_code, duration_ms, created_at FROM run_history WHERE file_id = :id ORDER BY id DESC LIMIT 12');
    $histStmt->execute([':id' => $id]);

    jsonResponse([
        'ok'      => true,
        'file'    => $file,
        'history' => $histStmt->fetchAll(),
    ]);
}

function handleSaveFile(PDO $pdo, array $body, string $practicesDir, string $rootDir): never
{
    $id       = isset($body['id']) ? (int)$body['id'] : 0;
    $folder   = sanitizeFolder((string)($body['folder'] ?? '01-Basics'));
    $filename = sanitizeFilename((string)($body['filename'] ?? ''));
    $content  = (string)($body['content'] ?? "<?php\ndeclare(strict_types=1);\n\n");
    $notes    = trim((string)($body['notes'] ?? ''));
    $status   = sanitizeStatus((string)($body['status'] ?? 'practicing'));
    $relPath  = $folder . '/' . $filename;
    $now      = nowIso();

    $dupStmt = $pdo->prepare('SELECT id FROM files WHERE LOWER(path) = LOWER(:path) AND id != :id LIMIT 1');
    $dupStmt->execute([':path' => $relPath, ':id' => $id]);
    if ($dupStmt->fetch()) {
        jsonResponse(['ok' => false, 'error' => "A file already exists at practices/{$relPath}."], 409);
    }

    $pdo->beginTransaction();
    try {
        if ($id > 0) {
            $oldStmt = $pdo->prepare('SELECT * FROM files WHERE id = :id LIMIT 1');
            $oldStmt->execute([':id' => $id]);
            $existing = $oldStmt->fetch();
            if (!$existing) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'File to update was not found.'], 404);
            }

            $upd = $pdo->prepare(<<<'SQL'
                UPDATE files
                SET folder = :folder,
                    filename = :filename,
                    path = :path,
                    content = :content,
                    notes = :notes,
                    status = :status,
                    updated_at = :updated_at
                WHERE id = :id
            SQL);
            $upd->execute([
                ':folder'     => $folder,
                ':filename'   => $filename,
                ':path'       => $relPath,
                ':content'    => $content,
                ':notes'      => $notes,
                ':status'     => $status,
                ':updated_at' => $now,
                ':id'         => $id,
            ]);

            if ($existing['path'] !== $relPath) {
                removePracticeFileFromDisk($practicesDir, (string)$existing['path']);
            }
        } else {
            $ins = $pdo->prepare(<<<'SQL'
                INSERT INTO files (folder, filename, path, content, notes, status, created_at, updated_at)
                VALUES (:folder, :filename, :path, :content, :notes, :status, :created_at, :updated_at)
            SQL);
            $ins->execute([
                ':folder'     => $folder,
                ':filename'   => $filename,
                ':path'       => $relPath,
                ':content'    => $content,
                ':notes'      => $notes,
                ':status'     => $status,
                ':created_at' => $now,
                ':updated_at' => $now,
            ]);
            $id = (int)$pdo->lastInsertId();
        }

        writePracticeFileToDisk($practicesDir, $folder, $filename, $content);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    regenerateCourseProgressMarkdown($pdo, $rootDir);

    $stmt = $pdo->prepare('SELECT * FROM files WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $savedFile = $stmt->fetch();

    jsonResponse([
        'ok'    => true,
        'file'  => $savedFile,
        'files' => listFilesSummary($pdo),
        'git'   => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

function handleUpdateStatus(PDO $pdo, array $body, string $practicesDir, string $rootDir): never
{
    $id     = (int)($body['id'] ?? 0);
    $status = sanitizeStatus((string)($body['status'] ?? 'practicing'));
    if ($id <= 0) {
        jsonResponse(['ok' => false, 'error' => 'Valid file ID is required.'], 400);
    }

    $stmt = $pdo->prepare('UPDATE files SET status = :status, updated_at = :updated_at WHERE id = :id');
    $stmt->execute([
        ':status'     => $status,
        ':updated_at' => nowIso(),
        ':id'         => $id,
    ]);

    regenerateCourseProgressMarkdown($pdo, $rootDir);

    jsonResponse([
        'ok'    => true,
        'files' => listFilesSummary($pdo),
        'git'   => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

function handleDeleteFile(PDO $pdo, array $body, string $practicesDir, string $rootDir): never
{
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        jsonResponse(['ok' => false, 'error' => 'Valid file ID is required.'], 400);
    }

    $stmt = $pdo->prepare('SELECT * FROM files WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $existing = $stmt->fetch();
    if (!$existing) {
        jsonResponse(['ok' => false, 'error' => 'File not found.'], 404);
    }

    $del = $pdo->prepare('DELETE FROM files WHERE id = :id');
    $del->execute([':id' => $id]);

    removePracticeFileFromDisk($practicesDir, (string)$existing['path']);
    regenerateCourseProgressMarkdown($pdo, $rootDir);

    jsonResponse([
        'ok'    => true,
        'files' => listFilesSummary($pdo),
        'git'   => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

function handleSyncFromDisk(PDO $pdo, string $practicesDir, string $rootDir): never
{
    $imported = 0;
    $updated  = 0;
    $now      = nowIso();

    if (is_dir($practicesDir)) {
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($practicesDir, FilesystemIterator::SKIP_DOTS)
        );
        foreach ($iterator as $fileInfo) {
            if (!$fileInfo->isFile() || strtolower($fileInfo->getExtension()) !== 'php') {
                continue;
            }
            $fullPath = $fileInfo->getPathname();
            $rel = str_replace('\\', '/', substr($fullPath, strlen($practicesDir) + 1));
            $dirPart = dirname($rel);
            $folder = ($dirPart === '.' || $dirPart === '') ? '01-Basics' : $dirPart;
            $filename = basename($rel);
            if (str_starts_with($filename, '.')) {
                continue;
            }
            try {
                $folder   = sanitizeFolder($folder);
                $filename = sanitizeFilename($filename);
            } catch (Throwable) {
                continue;
            }
            $cleanRel = $folder . '/' . $filename;
            $diskContent = (string)file_get_contents($fullPath);

            $check = $pdo->prepare('SELECT id, content FROM files WHERE LOWER(path) = LOWER(:path) LIMIT 1');
            $check->execute([':path' => $cleanRel]);
            $row = $check->fetch();
            if (!$row) {
                $ins = $pdo->prepare(<<<'SQL'
                    INSERT INTO files (folder, filename, path, content, notes, status, created_at, updated_at)
                    VALUES (:folder, :filename, :path, :content, '', 'practicing', :created_at, :updated_at)
                SQL);
                $ins->execute([
                    ':folder'     => $folder,
                    ':filename'   => $filename,
                    ':path'       => $cleanRel,
                    ':content'    => $diskContent,
                    ':created_at' => $now,
                    ':updated_at' => $now,
                ]);
                $imported++;
            } elseif ((string)$row['content'] !== $diskContent) {
                $upd = $pdo->prepare('UPDATE files SET content = :content, updated_at = :updated_at WHERE id = :id');
                $upd->execute([
                    ':content'    => $diskContent,
                    ':updated_at' => $now,
                    ':id'         => $row['id'],
                ]);
                $updated++;
            }
        }
    }

    // Ensure every SQLite file is also present on disk
    $all = $pdo->query('SELECT folder, filename, content FROM files')->fetchAll();
    foreach ($all as $f) {
        writePracticeFileToDisk($practicesDir, (string)$f['folder'], (string)$f['filename'], (string)$f['content']);
    }
    regenerateCourseProgressMarkdown($pdo, $rootDir);

    jsonResponse([
        'ok'       => true,
        'imported' => $imported,
        'updated'  => $updated,
        'files'    => listFilesSummary($pdo),
        'git'      => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

/* ============================================================================
 * PHP Execution & Syntax Linting Engine (Deadlock-Free + Timeout Protected)
 * ========================================================================== */

function parseSimulatedInput(string $rawQuery, string $rawPost): array
{
    $getArr = [];
    if (trim($rawQuery) !== '') {
        parse_str(ltrim(trim($rawQuery), '?'), $getArr);
    }

    $postArr = [];
    $trimmedPost = trim($rawPost);
    if ($trimmedPost !== '') {
        if (str_starts_with($trimmedPost, '{') || str_starts_with($trimmedPost, '[')) {
            $decoded = json_decode($trimmedPost, true);
            if (is_array($decoded)) {
                $postArr = $decoded;
            } else {
                parse_str($trimmedPost, $postArr);
            }
        } else {
            parse_str($trimmedPost, $postArr);
        }
    }

    return [$getArr, $postArr];
}

function executeSubprocess(
    array $cmd,
    string $cwd,
    string $stdinContent,
    float $timeoutSeconds,
    string $tmpDir,
    array $extraEnv = []
): array {
    $stdoutFile = tempnam($tmpDir, 'out_');
    $stderrFile = tempnam($tmpDir, 'err_');
    $stdinFile  = tempnam($tmpDir, 'in_');

    if ($stdoutFile === false || $stderrFile === false || $stdinFile === false) {
        throw new RuntimeException('Unable to allocate temporary I/O buffers.');
    }

    file_put_contents($stdinFile, $stdinContent);

    $descriptors = [
        0 => ['file', $stdinFile, 'r'],
        1 => ['file', $stdoutFile, 'w'],
        2 => ['file', $stderrFile, 'w'],
    ];

    $env = null;
    if (!empty($extraEnv)) {
        $baseEnv = getenv();
        $env = is_array($baseEnv) ? array_merge($baseEnv, $extraEnv) : $extraEnv;
    }

    $options = ['bypass_shell' => true];
    $start = hrtime(true);
    $proc = @proc_open($cmd, $descriptors, $pipes, $cwd, $env, $options);

    if (!is_resource($proc)) {
        @unlink($stdoutFile);
        @unlink($stderrFile);
        @unlink($stdinFile);
        throw new RuntimeException('Failed to spawn child process.');
    }

    $timedOut = false;
    $exitCode = -1;
    $deadlineNs = $start + (int)($timeoutSeconds * 1_000_000_000);

    try {
        while (true) {
            $status = proc_get_status($proc);
            if (!$status['running']) {
                $exitCode = (int)$status['exitcode'];
                break;
            }
            if (hrtime(true) >= $deadlineNs) {
                $timedOut = true;
                $pid = (int)($status['pid'] ?? 0);
                if ($pid > 0 && PHP_OS_FAMILY === 'Windows') {
                    @exec('taskkill /F /T /PID ' . $pid . ' 2>NUL');
                }
                @proc_terminate($proc, 9);
                $exitCode = 124;
                break;
            }
            usleep(12_000); // 12ms poll interval
        }

        $closeCode = @proc_close($proc);
        if (!$timedOut && $exitCode === -1 && is_int($closeCode)) {
            $exitCode = $closeCode;
        }

        $durationMs = round((hrtime(true) - $start) / 1_000_000, 2);
        $maxBytes = 262_144; // 256 KB cap per stream to protect UI & JSON

        $stdout = is_file($stdoutFile) ? (string)file_get_contents($stdoutFile, false, null, 0, $maxBytes + 1) : '';
        $stderr = is_file($stderrFile) ? (string)file_get_contents($stderrFile, false, null, 0, $maxBytes + 1) : '';

        if (strlen($stdout) > $maxBytes) {
            $stdout = substr($stdout, 0, $maxBytes) . "\n\n... [Output truncated at 256 KB]";
        }
        if (strlen($stderr) > $maxBytes) {
            $stderr = substr($stderr, 0, $maxBytes) . "\n\n... [Error stream truncated at 256 KB]";
        }

        if ($timedOut) {
            $stderr = rtrim($stderr . "\n[Timeout] Execution stopped after {$timeoutSeconds}s. Check your code for infinite loops or blocking input.");
        }

        return [
            'stdout'      => $stdout,
            'stderr'      => $stderr,
            'exit_code'   => $exitCode,
            'duration_ms' => $durationMs,
            'timed_out'   => $timedOut,
        ];
    } finally {
        @unlink($stdoutFile);
        @unlink($stderrFile);
        @unlink($stdinFile);
    }
}

function handleRunCode(PDO $pdo, array $body, string $practicesDir, string $tmpDir, string $sandboxDb): never
{
    $code       = (string)($body['code'] ?? '');
    $fileId     = isset($body['file_id']) ? (int)$body['file_id'] : 0;
    $queryStr   = (string)($body['query_string'] ?? '');
    $postData   = (string)($body['post_data'] ?? '');
    $stdinText  = (string)($body['stdin'] ?? '');
    $timeoutSec = max(1.0, min(15.0, (float)($body['timeout'] ?? 5.0)));

    $displayPath = 'scratch.php';
    $execDir = $practicesDir;

    if ($fileId > 0) {
        $stmt = $pdo->prepare('SELECT id, folder, filename, path FROM files WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $fileId]);
        $fileRow = $stmt->fetch();
        if ($fileRow) {
            $displayPath = 'practices/' . $fileRow['path'];
            $candidateDir = $practicesDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, (string)$fileRow['folder']);
            if (is_dir($candidateDir)) {
                $execDir = $candidateDir;
            }
        } else {
            $fileId = 0;
        }
    }

    [$getArr, $postArr] = parseSimulatedInput($queryStr, $postData);
    $explicitMethod = strtoupper(trim((string)($body['request_method'] ?? '')));
    if (in_array($explicitMethod, ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], true)) {
        $reqMethod = $explicitMethod;
    } else {
        $reqMethod = (!empty($postArr) || trim($postData) !== '') ? 'POST' : 'GET';
    }

    $prependFile = tempnam($tmpDir, 'prep_');
    $scriptFile  = $tmpDir . DIRECTORY_SEPARATOR . 'run_' . bin2hex(random_bytes(4)) . '.php';

    if ($prependFile === false) {
        throw new RuntimeException('Unable to create execution bootstrap.');
    }

    $cleanQuery   = ltrim(trim($queryStr), '?');
    $selfPath     = '/' . ltrim($displayPath, '/');
    $cgiCandidate = dirname(PHP_BINARY) . DIRECTORY_SEPARATOR . (PHP_OS_FAMILY === 'Windows' ? 'php-cgi.exe' : 'php-cgi');
    $useCgi       = ($stdinText === '' && is_file($cgiCandidate));

    $prependCode = "<?php\n"
        . 'if (empty($_GET) && !empty(' . var_export($getArr, true) . ')) { $_GET = ' . var_export($getArr, true) . '; }' . "\n"
        . 'if (empty($_POST) && !empty(' . var_export($postArr, true) . ')) { $_POST = ' . var_export($postArr, true) . '; }' . "\n"
        . '$_REQUEST = array_merge($_GET, $_POST);' . "\n"
        . '$_SERVER["REQUEST_METHOD"] = ' . var_export($reqMethod, true) . ";\n"
        . '$_SERVER["QUERY_STRING"] = ' . var_export($cleanQuery, true) . ";\n"
        . '$_SERVER["PHP_SELF"] = ' . var_export($selfPath, true) . ";\n"
        . '$_SERVER["SCRIPT_NAME"] = ' . var_export($selfPath, true) . ";\n"
        . 'if (!defined("PRACTICE_DB_PATH")) { define("PRACTICE_DB_PATH", ' . var_export($sandboxDb, true) . '); }' . "\n";

    file_put_contents($prependFile, $prependCode);
    file_put_contents($scriptFile, $code);

    $responsePayload = [];
    try {
        if ($useCgi) {
            $trimmedPost = trim($postData);
            $formBody = ($trimmedPost !== '' && (str_starts_with($trimmedPost, '{') || str_starts_with($trimmedPost, '[')))
                ? http_build_query($postArr)
                : $postData;

            $cgiEnv = [
                'REDIRECT_STATUS'   => '200',
                'GATEWAY_INTERFACE' => 'CGI/1.1',
                'REQUEST_METHOD'    => $reqMethod,
                'SCRIPT_FILENAME'   => $scriptFile,
                'SCRIPT_NAME'       => $selfPath,
                'PHP_SELF'          => $selfPath,
                'QUERY_STRING'      => $cleanQuery,
                'CONTENT_TYPE'      => 'application/x-www-form-urlencoded',
                'CONTENT_LENGTH'    => (string)strlen($formBody),
            ];

            $cmd = [
                $cgiCandidate,
                '-d', 'opcache.enable_cli=0',
                '-d', 'display_errors=1',
                '-d', 'display_startup_errors=1',
                '-d', 'error_reporting=' . E_ALL,
                '-d', 'html_errors=0',
                '-d', 'max_execution_time=' . (int)ceil($timeoutSec),
                '-d', 'memory_limit=128M',
                '-d', 'auto_prepend_file=' . $prependFile,
                $scriptFile,
            ];

            $result = executeSubprocess($cmd, $execDir, $formBody, $timeoutSec, $tmpDir, $cgiEnv);
            // Strip CGI HTTP response headers before body (only when real CGI headers are present)
            $result['stdout'] = (string)preg_replace(
                '/\A(?:[A-Za-z0-9_-]+:[^\r\n]*\r?\n)*(?:Content-Type|Status|X-Powered-By):[^\r\n]*\r?\n(?:[A-Za-z0-9_-]+:[^\r\n]*\r?\n)*\r?\n/i',
                '',
                $result['stdout'],
                1
            );
        } else {
            $cmd = [
                PHP_BINARY,
                '-d', 'opcache.enable_cli=0',
                '-d', 'display_errors=1',
                '-d', 'display_startup_errors=1',
                '-d', 'error_reporting=' . E_ALL,
                '-d', 'html_errors=0',
                '-d', 'max_execution_time=' . (int)ceil($timeoutSec),
                '-d', 'memory_limit=128M',
                '-d', 'auto_prepend_file=' . $prependFile,
                $scriptFile,
            ];

            $result = executeSubprocess($cmd, $execDir, $stdinText, $timeoutSec, $tmpDir);
        }

        // Replace temporary script path in PHP messages with clean course file path so line numbers & filenames read cleanly
        $stdoutClean = str_replace([$scriptFile, basename($scriptFile)], [$displayPath, basename($displayPath)], $result['stdout']);
        $stderrClean = str_replace([$scriptFile, basename($scriptFile)], [$displayPath, basename($displayPath)], $result['stderr']);

        $now = nowIso();

        $histIns = $pdo->prepare(<<<'SQL'
            INSERT INTO run_history (file_id, file_path, stdout, stderr, exit_code, duration_ms, created_at)
            VALUES (:file_id, :file_path, :stdout, :stderr, :exit_code, :duration_ms, :created_at)
        SQL);
        $histIns->execute([
            ':file_id'     => $fileId > 0 ? $fileId : null,
            ':file_path'   => $displayPath,
            ':stdout'      => $stdoutClean,
            ':stderr'      => $stderrClean,
            ':exit_code'   => $result['exit_code'],
            ':duration_ms' => $result['duration_ms'],
            ':created_at'  => $now,
        ]);

        if ($fileId > 0) {
            $upd = $pdo->prepare(<<<'SQL'
                UPDATE files
                SET run_count = run_count + 1,
                    last_exit_code = :exit_code,
                    last_run_at = :last_run_at
                WHERE id = :id
            SQL);
            $upd->execute([
                ':exit_code'   => $result['exit_code'],
                ':last_run_at' => $now,
                ':id'          => $fileId,
            ]);
        }

        // Keep run_history bounded to newest 200 entries
        $pdo->exec('DELETE FROM run_history WHERE id NOT IN (SELECT id FROM run_history ORDER BY id DESC LIMIT 200)');

        $responsePayload = [
            'ok'          => true,
            'file_path'   => $displayPath,
            'stdout'      => $stdoutClean,
            'stderr'      => $stderrClean,
            'exit_code'   => $result['exit_code'],
            'duration_ms' => $result['duration_ms'],
            'timed_out'   => $result['timed_out'],
            'ran_at'      => $now,
            'files'       => listFilesSummary($pdo),
        ];
    } finally {
        @unlink($prependFile);
        @unlink($scriptFile);
    }

    jsonResponse($responsePayload);
}

function handleLintCode(array $body, string $tmpDir): never
{
    $code = (string)($body['code'] ?? '');
    $displayPath = (string)($body['file_path'] ?? 'practice.php');
    $lintFile = tempnam($tmpDir, 'lint_');
    if ($lintFile === false) {
        throw new RuntimeException('Unable to allocate lint file.');
    }
    file_put_contents($lintFile, $code);

    $lintResponse = [];
    try {
        $res = executeSubprocess([PHP_BINARY, '-d', 'opcache.enable_cli=0', '-l', $lintFile], $tmpDir, '', 4.0, $tmpDir);
        $combined = trim($res['stdout'] . "\n" . $res['stderr']);
        $combined = str_replace([$lintFile, basename($lintFile)], [$displayPath, basename($displayPath)], $combined);

        $line = null;
        if (preg_match('/on line (\d+)/i', $combined, $m)) {
            $line = (int)$m[1];
        }

        $lintResponse = [
            'ok'      => true,
            'valid'   => $res['exit_code'] === 0,
            'message' => $combined,
            'line'    => $line,
        ];
    } finally {
        @unlink($lintFile);
    }

    jsonResponse($lintResponse);
}

/* ============================================================================
 * SQLite Inspector Handler
 * ========================================================================== */

function handleDbInspect(PDO $pdo, string $dbPath, string $sandboxDb): never
{
    $filesCount  = (int)$pdo->query('SELECT COUNT(*) FROM files')->fetchColumn();
    $runsCount   = (int)$pdo->query('SELECT COUNT(*) FROM run_history')->fetchColumn();
    $pushesCount = (int)$pdo->query('SELECT COUNT(*) FROM github_pushes')->fetchColumn();

    $filesRows  = listFilesSummary($pdo);
    $runsRows   = $pdo->query('SELECT id, file_id, file_path, exit_code, duration_ms, SUBSTR(stdout, 1, 140) AS stdout_preview, SUBSTR(stderr, 1, 140) AS stderr_preview, created_at FROM run_history ORDER BY id DESC LIMIT 25')->fetchAll();
    $pushesRows = $pdo->query('SELECT id, commit_hash, commit_message, branch, remote_url, status, created_at FROM github_pushes ORDER BY id DESC LIMIT 20')->fetchAll();

    // Inspect user's practice_sandbox.sqlite tables if created
    $sandboxTables = [];
    if (is_file($sandboxDb)) {
        try {
            $sPdo = connectSqlite($sandboxDb);
            $tbls = $sPdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC")->fetchAll();
            foreach ($tbls as $t) {
                $tName = (string)$t['name'];
                $quoted = '"' . str_replace('"', '""', $tName) . '"';
                $rowCount = (int)$sPdo->query("SELECT COUNT(*) FROM {$quoted}")->fetchColumn();
                $sandboxTables[] = ['name' => $tName, 'rows' => $rowCount];
            }
        } catch (Throwable) {
            // Ignore sandbox inspection issues
        }
    }

    jsonResponse([
        'ok'             => true,
        'sqlite_version' => (string)$pdo->query('SELECT sqlite_version()')->fetchColumn(),
        'console_db'     => [
            'path'        => 'storage/' . basename($dbPath),
            'size_kb'     => is_file($dbPath) ? round(filesize($dbPath) / 1024, 1) : 0,
            'counts'      => [
                'files'         => $filesCount,
                'run_history'   => $runsCount,
                'github_pushes' => $pushesCount,
            ],
            'files'       => $filesRows,
            'run_history' => $runsRows,
            'pushes'      => $pushesRows,
        ],
        'sandbox_db'     => [
            'path'    => 'storage/' . basename($sandboxDb),
            'size_kb' => is_file($sandboxDb) ? round(filesize($sandboxDb) / 1024, 1) : 0,
            'tables'  => $sandboxTables,
        ],
    ]);
}

/* ============================================================================
 * Git & GitHub Integration Engine
 * ========================================================================== */

function runGit(array $gitArgs, string $rootDir, array $extraEnv = [], float $timeout = 25.0): array
{
    $tmpDir = $rootDir . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'tmp';
    ensureDirectories([$tmpDir]);
    $cmd = array_merge(['git', '-C', $rootDir], $gitArgs);
    $env = array_merge(['GIT_TERMINAL_PROMPT' => '0'], $extraEnv);
    return executeSubprocess($cmd, $rootDir, '', $timeout, $tmpDir, $env);
}

function cleanRemoteUrl(string $rawUrl): string
{
    $url = trim($rawUrl);
    if ($url === '') {
        return '';
    }
    // Strip accidental embedded credentials from HTTPS URLs (e.g. https://token@github.com/user/repo.git)
    if (preg_match('#^(https?://)([^/@]+@)(.+)$#i', $url, $m)) {
        $url = $m[1] . $m[3];
    }
    if (!preg_match('#^(https://|git@|ssh://)[A-Za-z0-9._:/@-]+$#i', $url)) {
        throw new InvalidArgumentException('Invalid GitHub repository URL. Example: https://github.com/username/php-full-course.git');
    }
    return $url;
}

function maskToken(string $token): string
{
    $len = strlen($token);
    if ($len === 0) {
        return '';
    }
    if ($len <= 8) {
        return '••••••••';
    }
    return substr($token, 0, 4) . '••••••••' . substr($token, -4);
}

function scrubSecrets(string $text, array $secrets): string
{
    $out = $text;
    foreach ($secrets as $sec) {
        if ($sec !== '') {
            $out = str_replace($sec, '[REDACTED]', $out);
            $out = str_replace(base64_encode('x-access-token:' . $sec), '[REDACTED]', $out);
        }
    }
    return $out;
}

function collectGitSummaryQuick(PDO $pdo, string $rootDir): array
{
    $repoUrl    = getSetting($pdo, 'github_repo_url', '');
    $branch     = getSetting($pdo, 'github_branch', 'main');
    $authorName = getSetting($pdo, 'git_author_name', '');
    $authorMail = getSetting($pdo, 'git_author_email', '');
    $token      = getSetting($pdo, 'github_token', '');

    $isGitInit = is_dir($rootDir . DIRECTORY_SEPARATOR . '.git');
    $changedFiles = [];

    if ($isGitInit) {
        $st = runGit(['status', '--porcelain'], $rootDir, [], 5.0);
        if ($st['exit_code'] === 0 && trim($st['stdout']) !== '') {
            foreach (preg_split('/\r\n|\r|\n/', trim($st['stdout'])) as $line) {
                if (trim($line) !== '') {
                    $changedFiles[] = $line;
                }
            }
        }
        if ($repoUrl === '') {
            $rem = runGit(['remote', 'get-url', 'origin'], $rootDir, [], 4.0);
            if ($rem['exit_code'] === 0 && trim($rem['stdout']) !== '') {
                try {
                    $repoUrl = cleanRemoteUrl(trim($rem['stdout']));
                } catch (Throwable) {
                    $repoUrl = '';
                }
            }
        }
    }

    $lastPush = $pdo->query('SELECT commit_hash, commit_message, branch, remote_url, status, created_at FROM github_pushes ORDER BY id DESC LIMIT 1')->fetch() ?: null;

    return [
        'initialized'   => $isGitInit,
        'repo_url'      => $repoUrl,
        'branch'        => $branch !== '' ? $branch : 'main',
        'author_name'   => $authorName,
        'author_email'  => $authorMail,
        'has_token'     => $token !== '',
        'token_masked'  => maskToken($token),
        'changed_count' => count($changedFiles),
        'changed_files' => array_slice($changedFiles, 0, 30),
        'last_push'     => $lastPush,
    ];
}

function handleGitStatus(PDO $pdo, string $rootDir): never
{
    $summary = collectGitSummaryQuick($pdo, $rootDir);
    $pushes = $pdo->query('SELECT id, commit_hash, commit_message, branch, remote_url, status, output, created_at FROM github_pushes ORDER BY id DESC LIMIT 15')->fetchAll();

    jsonResponse([
        'ok'     => true,
        'git'    => $summary,
        'pushes' => $pushes,
    ]);
}

function handleGitSaveSettings(PDO $pdo, array $body, string $rootDir): never
{
    $repoUrl    = cleanRemoteUrl((string)($body['repo_url'] ?? ''));
    $branchRaw  = trim((string)($body['branch'] ?? 'main'));
    $branch     = preg_match('/^[A-Za-z0-9._\/-]{1,60}$/', $branchRaw) ? $branchRaw : 'main';
    $authorName = trim((string)($body['author_name'] ?? ''));
    $authorMail = trim((string)($body['author_email'] ?? ''));

    setSetting($pdo, 'github_repo_url', $repoUrl);
    setSetting($pdo, 'github_branch', $branch);
    setSetting($pdo, 'git_author_name', $authorName);
    setSetting($pdo, 'git_author_email', $authorMail);

    if (array_key_exists('token', $body)) {
        $newToken = trim((string)$body['token']);
        if ($newToken !== '__KEEP__') {
            setSetting($pdo, 'github_token', $newToken);
        }
    }

    if (!is_dir($rootDir . DIRECTORY_SEPARATOR . '.git')) {
        runGit(['init', '-b', $branch], $rootDir);
    }

    if ($repoUrl !== '') {
        $existing = runGit(['remote', 'get-url', 'origin'], $rootDir);
        if ($existing['exit_code'] === 0) {
            runGit(['remote', 'set-url', 'origin', $repoUrl], $rootDir);
        } else {
            runGit(['remote', 'add', 'origin', $repoUrl], $rootDir);
        }
    }

    if ($authorName !== '') {
        runGit(['config', 'user.name', $authorName], $rootDir);
    }
    if ($authorMail !== '') {
        runGit(['config', 'user.email', $authorMail], $rootDir);
    }

    jsonResponse([
        'ok'  => true,
        'git' => collectGitSummaryQuick($pdo, $rootDir),
    ]);
}

function handleGitPush(PDO $pdo, array $body, string $practicesDir, string $rootDir): never
{
    // Allow inline saving of repo settings if passed from the Push modal
    if (isset($body['repo_url']) && trim((string)$body['repo_url']) !== '') {
        $inlineUrl = cleanRemoteUrl((string)$body['repo_url']);
        setSetting($pdo, 'github_repo_url', $inlineUrl);
    }
    if (isset($body['branch']) && trim((string)$body['branch']) !== '') {
        $inlineBranch = trim((string)$body['branch']);
        if (preg_match('/^[A-Za-z0-9._\/-]{1,60}$/', $inlineBranch)) {
            setSetting($pdo, 'github_branch', $inlineBranch);
        }
    }
    if (isset($body['token']) && trim((string)$body['token']) !== '' && $body['token'] !== '__KEEP__') {
        setSetting($pdo, 'github_token', trim((string)$body['token']));
    }
    if (isset($body['author_name']) && trim((string)$body['author_name']) !== '') {
        setSetting($pdo, 'git_author_name', trim((string)$body['author_name']));
    }
    if (isset($body['author_email']) && trim((string)$body['author_email']) !== '') {
        setSetting($pdo, 'git_author_email', trim((string)$body['author_email']));
    }

    $repoUrl    = getSetting($pdo, 'github_repo_url', '');
    $branch     = getSetting($pdo, 'github_branch', 'main') ?: 'main';
    $token      = getSetting($pdo, 'github_token', '');
    $authorName = getSetting($pdo, 'git_author_name', '');
    $authorMail = getSetting($pdo, 'git_author_email', '');
    $commitMsg  = trim((string)($body['commit_message'] ?? ''));

    if ($commitMsg === '') {
        $commitMsg = 'Practice update — PHP Full Course (' . date('Y-m-d H:i') . ')';
    }

    // 1. Ensure all SQLite practice files and COURSE_PROGRESS.md are written cleanly to disk
    $allFiles = $pdo->query('SELECT folder, filename, content FROM files')->fetchAll();
    foreach ($allFiles as $f) {
        writePracticeFileToDisk($practicesDir, (string)$f['folder'], (string)$f['filename'], (string)$f['content']);
    }
    regenerateCourseProgressMarkdown($pdo, $rootDir);

    $logs = [];

    // 2. Initialize Git repo if needed
    if (!is_dir($rootDir . DIRECTORY_SEPARATOR . '.git')) {
        $initRes = runGit(['init', '-b', $branch], $rootDir);
        if ($initRes['exit_code'] !== 0) {
            runGit(['init'], $rootDir);
        }
        $logs[] = 'Initialized local Git repository.';
    }

    // 3. Ensure Git author identity exists (prevents commit failure on fresh setups)
    if ($authorName !== '') {
        runGit(['config', 'user.name', $authorName], $rootDir);
    } else {
        $chkName = runGit(['config', 'user.name'], $rootDir);
        if (trim($chkName['stdout']) === '') {
            runGit(['config', 'user.name', 'PHP Course Student'], $rootDir);
        }
    }
    if ($authorMail !== '') {
        runGit(['config', 'user.email', $authorMail], $rootDir);
    } else {
        $chkMail = runGit(['config', 'user.email'], $rootDir);
        if (trim($chkMail['stdout']) === '') {
            runGit(['config', 'user.email', 'student@users.noreply.github.com'], $rootDir);
        }
    }

    // 4. Stage all course files (storage/ is excluded by .gitignore)
    $addRes = runGit(['add', '-A'], $rootDir);
    if ($addRes['exit_code'] !== 0) {
        throw new RuntimeException('git add failed: ' . trim($addRes['stderr'] . ' ' . $addRes['stdout']));
    }

    // Double-check storage/ is never staged
    runGit(['reset', '-q', '--', 'storage'], $rootDir);

    // 5. Commit if there are staged changes
    $statusPorcelain = runGit(['status', '--porcelain'], $rootDir);
    $hasChanges = trim($statusPorcelain['stdout']) !== '';

    if ($hasChanges) {
        $commitRes = runGit(['commit', '-m', $commitMsg], $rootDir);
        $logs[] = trim($commitRes['stdout'] . "\n" . $commitRes['stderr']);
        if ($commitRes['exit_code'] !== 0) {
            $errText = scrubSecrets(trim($commitRes['stderr'] . "\n" . $commitRes['stdout']), [$token]);
            jsonResponse(['ok' => false, 'error' => "Git commit failed:\n{$errText}"], 400);
        }
    } else {
        $logs[] = 'Working tree already clean (no new file changes to commit).';
    }

    // Ensure branch name matches target branch
    runGit(['branch', '-M', $branch], $rootDir);

    $revRes = runGit(['rev-parse', '--short', 'HEAD'], $rootDir);
    $commitHash = $revRes['exit_code'] === 0 ? trim($revRes['stdout']) : 'none';

    // 6. Push to GitHub if remote URL is configured
    if ($repoUrl === '') {
        $existingRem = runGit(['remote', 'get-url', 'origin'], $rootDir);
        if ($existingRem['exit_code'] === 0 && trim($existingRem['stdout']) !== '') {
            try {
                $repoUrl = cleanRemoteUrl(trim($existingRem['stdout']));
            } catch (Throwable) {
                $repoUrl = '';
            }
        }
    }

    $pushStatus = 'committed_local';
    if ($repoUrl !== '') {
        $existingRem = runGit(['remote', 'get-url', 'origin'], $rootDir);
        if ($existingRem['exit_code'] === 0) {
            runGit(['remote', 'set-url', 'origin', $repoUrl], $rootDir);
        } else {
            runGit(['remote', 'add', 'origin', $repoUrl], $rootDir);
        }

        $pushArgs = ['push', '-u', 'origin', $branch];
        if ($token !== '' && str_starts_with(strtolower($repoUrl), 'https://')) {
            $basic = base64_encode('x-access-token:' . $token);
            $pushArgs = [
                '-c', "http.extraHeader=AUTHORIZATION: basic {$basic}",
                'push', '-u', 'origin', $branch,
            ];
        }

        $pushRes = runGit($pushArgs, $rootDir, [], 40.0);
        $pushOut = scrubSecrets(trim($pushRes['stdout'] . "\n" . $pushRes['stderr']), [$token]);
        $logs[] = $pushOut !== '' ? $pushOut : 'Pushed to remote.';

        if ($pushRes['exit_code'] === 0) {
            $pushStatus = 'pushed';
        } else {
            $pushStatus = 'failed';
        }
    } else {
        $logs[] = 'Saved & committed locally. Add your GitHub Repository URL in GitHub Settings to push online.';
    }

    $fullOutput = scrubSecrets(trim(implode("\n", array_filter($logs))), [$token]);
    $now = nowIso();

    $insPush = $pdo->prepare(<<<'SQL'
        INSERT INTO github_pushes (commit_hash, commit_message, branch, remote_url, status, output, created_at)
        VALUES (:hash, :msg, :branch, :url, :status, :output, :created_at)
    SQL);
    $insPush->execute([
        ':hash'       => $commitHash,
        ':msg'        => $commitMsg,
        ':branch'     => $branch,
        ':url'        => $repoUrl !== '' ? $repoUrl : '(local git only)',
        ':status'     => $pushStatus,
        ':output'     => $fullOutput,
        ':created_at' => $now,
    ]);

    $pushes = $pdo->query('SELECT id, commit_hash, commit_message, branch, remote_url, status, output, created_at FROM github_pushes ORDER BY id DESC LIMIT 15')->fetchAll();

    jsonResponse([
        'ok'          => $pushStatus !== 'failed',
        'push_status' => $pushStatus,
        'commit_hash' => $commitHash,
        'output'      => $fullOutput,
        'error'       => $pushStatus === 'failed' ? "Local commit ({$commitHash}) succeeded, but remote push failed:\n{$fullOutput}" : null,
        'git'         => collectGitSummaryQuick($pdo, $rootDir),
        'pushes'      => $pushes,
    ], $pushStatus === 'failed' ? 422 : 200);
}

/* ============================================================================
 * Single Integrated Terminal & Antigravity (agy) CLI Engine
 * ========================================================================== */

function resolveAgyBinary(): ?string
{
    $candidates = [];
    $localAppData = getenv('LOCALAPPDATA');
    if (is_string($localAppData) && $localAppData !== '') {
        $candidates[] = $localAppData . DIRECTORY_SEPARATOR . 'agy' . DIRECTORY_SEPARATOR . 'bin' . DIRECTORY_SEPARATOR . 'agy.exe';
        $candidates[] = $localAppData . DIRECTORY_SEPARATOR . 'agy' . DIRECTORY_SEPARATOR . 'bin' . DIRECTORY_SEPARATOR . 'agy.EXE';
    }
    $userProfile = getenv('USERPROFILE');
    if (is_string($userProfile) && $userProfile !== '') {
        $candidates[] = $userProfile . DIRECTORY_SEPARATOR . 'AppData' . DIRECTORY_SEPARATOR . 'Local' . DIRECTORY_SEPARATOR . 'agy' . DIRECTORY_SEPARATOR . 'bin' . DIRECTORY_SEPARATOR . 'agy.exe';
    }
    $candidates[] = 'C:\\Users\\Shon\\AppData\\Local\\agy\\bin\\agy.EXE';

    foreach ($candidates as $path) {
        if (is_file($path)) {
            return $path;
        }
    }

    // Fallback check on PATH
    $whereCmd = PHP_OS_FAMILY === 'Windows' ? ['where.exe', 'agy'] : ['which', 'agy'];
    $p = @proc_open($whereCmd, [0 => ['file', 'NUL', 'r'], 1 => ['pipe', 'w'], 2 => ['file', 'NUL', 'w']], $pipes, null, null, ['bypass_shell' => true]);
    if (is_resource($p)) {
        $out = stream_get_contents($pipes[1]);
        fclose($pipes[1]);
        $code = proc_close($p);
        if ($code === 0 && is_string($out) && trim($out) !== '') {
            $first = trim(preg_split('/\r\n|\r|\n/', trim($out))[0]);
            if ($first !== '' && is_file($first)) {
                return $first;
            }
        }
    }
    return null;
}

function getTermPaths(string $tmpDir): array
{
    return [
        'state' => $tmpDir . DIRECTORY_SEPARATOR . 'single_term_state.json',
        'out'   => $tmpDir . DIRECTORY_SEPARATOR . 'single_term_out.log',
        'job'   => $tmpDir . DIRECTORY_SEPARATOR . 'single_term_job.json',
    ];
}

function readTermState(string $tmpDir): array
{
    $paths = getTermPaths($tmpDir);
    if (!is_file($paths['state'])) {
        return ['running' => false, 'pid' => 0, 'exit_code' => 0];
    }
    $raw = @file_get_contents($paths['state']);
    $data = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($data)) {
        return ['running' => false, 'pid' => 0, 'exit_code' => 0];
    }

    // Verify stale PID if marked running for >3s
    if (!empty($data['running']) && !empty($data['pid']) && PHP_OS_FAMILY === 'Windows') {
        $pid = (int)$data['pid'];
        $startedTs = isset($data['started_at']) ? strtotime((string)$data['started_at']) : 0;
        if ($pid > 0 && $startedTs > 0 && (time() - $startedTs) >= 3) {
            $chk = [];
            @exec('tasklist /FI "PID eq ' . $pid . '" /NH 2>NUL', $chk);
            $joined = implode("\n", $chk);
            if (!str_contains($joined, (string)$pid)) {
                $data['running'] = false;
                $data['pid'] = 0;
                @file_put_contents($paths['state'], json_encode($data, JSON_UNESCAPED_SLASHES));
            }
        }
    }

    return $data;
}

function writeTermState(string $tmpDir, array $state): void
{
    $paths = getTermPaths($tmpDir);
    @file_put_contents($paths['state'], json_encode($state, JSON_UNESCAPED_SLASHES));
}

function getTerminalCwd(PDO $pdo, string $rootDir): string
{
    $saved = getSetting($pdo, 'terminal_cwd', $rootDir);
    if ($saved !== '' && is_dir($saved)) {
        $real = realpath($saved);
        if ($real !== false) {
            return $real;
        }
    }
    return $rootDir;
}

function getTerminalSummary(PDO $pdo, string $rootDir, string $tmpDir): array
{
    $cwd  = getTerminalCwd($pdo, $rootDir);
    $mode = getSetting($pdo, 'terminal_mode', 'shell');
    if ($mode !== 'agy') {
        $mode = 'shell';
    }
    $agyBin = resolveAgyBinary();
    $st     = readTermState($tmpDir);

    return [
        'cwd'           => $cwd,
        'mode'          => $mode,
        'agy_available' => $agyBin !== null,
        'agy_has_chat'  => getSetting($pdo, 'agy_has_session', '0') === '1',
        'running'       => !empty($st['running']),
    ];
}

function splitCommandTokens(string $line): array
{
    $tokens = [];
    $len = strlen($line);
    $cur = '';
    $inQuote = null;

    for ($i = 0; $i < $len; $i++) {
        $ch = $line[$i];
        if ($inQuote !== null) {
            if ($ch === '\\' && $i + 1 < $len && $line[$i + 1] === $inQuote) {
                $cur .= $line[$i + 1];
                $i++;
            } elseif ($ch === $inQuote) {
                $inQuote = null;
            } else {
                $cur .= $ch;
            }
        } else {
            if ($ch === '"' || $ch === "'") {
                $inQuote = $ch;
            } elseif (ctype_space($ch)) {
                if ($cur !== '') {
                    $tokens[] = $cur;
                    $cur = '';
                }
            } else {
                $cur .= $ch;
            }
        }
    }
    if ($cur !== '') {
        $tokens[] = $cur;
    }
    return $tokens;
}

function handleTermExec(PDO $pdo, array $body, string $rootDir, string $tmpDir): never
{
    $st = readTermState($tmpDir);
    if (!empty($st['running'])) {
        jsonResponse([
            'ok'    => false,
            'error' => 'Single terminal busy: wait for the current command to finish or press Ctrl+C to stop it.',
        ], 409);
    }

    $rawInput = trim((string)($body['command'] ?? ''));
    $cwd      = getTerminalCwd($pdo, $rootDir);
    $mode     = getSetting($pdo, 'terminal_mode', 'shell') === 'agy' ? 'agy' : 'shell';
    $agyBin   = resolveAgyBinary();

    if ($rawInput === '') {
        jsonResponse([
            'ok'       => true,
            'instant'  => true,
            'output'   => '',
            'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
        ]);
    }

    // -------------------------------------------------------------------------
    // Mode 1: Interactive agy> Session Mode
    // -------------------------------------------------------------------------
    if ($mode === 'agy') {
        $lower = strtolower($rawInput);
        if (in_array($lower, ['exit', 'quit', '/exit', '/quit'], true)) {
            setSetting($pdo, 'terminal_mode', 'shell');
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "Exited agy interactive session.\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        if (in_array($lower, ['/new', 'new'], true)) {
            setSetting($pdo, 'agy_has_session', '0');
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "Started a fresh agy conversation context.\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        if ($lower === '/help') {
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "agy> Interactive Commands:\n  <any text>  Send prompt to Antigravity (continues conversation automatically)\n  /new        Start a brand-new conversation\n  clear       Clear terminal display\n  exit        Return to PowerShell prompt\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        if ($agyBin === null) {
            setSetting($pdo, 'terminal_mode', 'shell');
            jsonResponse([
                'ok'    => false,
                'error' => 'agy executable was not found on this machine.',
            ], 404);
        }

        $hasChat = getSetting($pdo, 'agy_has_session', '0') === '1';
        $primaryCmd = $hasChat
            ? [$agyBin, '--mode', 'accept-edits', '-c', '-p', $rawInput]
            : [$agyBin, '--mode', 'accept-edits', '-p', $rawInput];
        $fallbackCmd = $hasChat
            ? [$agyBin, '--mode', 'accept-edits', '-p', $rawInput]
            : null;

        launchDetachedTerminalJob($tmpDir, [
            'cmd'          => $primaryCmd,
            'fallback_cmd' => $fallbackCmd,
            'cwd'          => $cwd,
            'mode'         => 'agy',
            'agy_bin'      => $agyBin,
            'is_agy_turn'  => true,
        ]);

        jsonResponse([
            'ok'       => true,
            'instant'  => false,
            'started'  => true,
            'offset'   => 0,
            'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
        ]);
    }

    // -------------------------------------------------------------------------
    // Mode 2: Standard Shell Mode (PowerShell + agy support)
    // -------------------------------------------------------------------------
    $tokens = splitCommandTokens($rawInput);
    $first  = strtolower($tokens[0] ?? '');

    // Built-in cd / Set-Location so working directory persists in SQLite
    if ($first === 'cd' || $first === 'chdir' || $first === 'sl' || $first === 'set-location') {
        $targetArg = trim(substr($rawInput, strlen($tokens[0])));
        $targetArg = trim($targetArg, "\"' ");
        if ($targetArg === '' || $targetArg === '~') {
            $newDir = getenv('USERPROFILE') ?: $rootDir;
        } elseif (preg_match('/^[A-Za-z]:[\\\\\/]?/', $targetArg) || str_starts_with($targetArg, '\\\\')) {
            $newDir = $targetArg;
        } else {
            $newDir = $cwd . DIRECTORY_SEPARATOR . str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $targetArg);
        }

        $realNew = realpath($newDir);
        if ($realNew === false || !is_dir($realNew)) {
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "cd: Cannot find path '{$targetArg}' because it does not exist.\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        setSetting($pdo, 'terminal_cwd', $realNew);
        jsonResponse([
            'ok'       => true,
            'instant'  => true,
            'output'   => '',
            'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
        ]);
    }

    // Direct `agy` invocation
    if ($first === 'agy' || $first === 'agy.exe') {
        if ($agyBin === null) {
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "agy: command not found. Make sure Antigravity CLI is installed.\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        // Bare `agy` -> Enter interactive agy> mode inside this single terminal!
        if (count($tokens) === 1 || (count($tokens) === 2 && in_array(strtolower($tokens[1]), ['new', '/new'], true))) {
            if (count($tokens) === 2) {
                setSetting($pdo, 'agy_has_session', '0');
            }
            setSetting($pdo, 'terminal_mode', 'agy');
            jsonResponse([
                'ok'       => true,
                'instant'  => true,
                'output'   => "Antigravity CLI (agy) — Interactive Terminal Mode\nWorkspace : {$cwd}\nCommands  : Type any prompt to chat & edit code | '/new' fresh chat | 'exit' back to PowerShell\n",
                'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
            ]);
        }

        $sub = strtolower($tokens[1]);
        $knownSubcommands = ['acp', 'agent', 'agents', 'changelog', 'conversations', 'help', 'install', 'mcp', 'mic-serve'];
        $argsAfterAgy = array_slice($tokens, 1);

        if (str_starts_with($sub, '-') || in_array($sub, $knownSubcommands, true)) {
            // Convert interactive-only flags (-i / --prompt-interactive) to -p so non-TTY never hangs
            $mappedArgs = array_map(
                static fn(string $a): string => ($a === '-i' || $a === '--prompt-interactive') ? '-p' : $a,
                $argsAfterAgy
            );
            $cmd = array_merge([$agyBin], $mappedArgs);
            $isPromptFlag = in_array('-p', $mappedArgs, true) || in_array('--print', $mappedArgs, true) || in_array('--prompt', $mappedArgs, true);

            launchDetachedTerminalJob($tmpDir, [
                'cmd'          => $cmd,
                'fallback_cmd' => null,
                'cwd'          => $cwd,
                'mode'         => 'shell',
                'agy_bin'      => $agyBin,
                'is_agy_turn'  => $isPromptFlag,
            ]);
        } else {
            // Natural language passed directly: `agy explain my php code`
            $promptStr = trim(substr($rawInput, strlen($tokens[0])));
            $promptStr = trim($promptStr, "\"'");
            $hasChat = getSetting($pdo, 'agy_has_session', '0') === '1';
            $primaryCmd = $hasChat
                ? [$agyBin, '--mode', 'accept-edits', '-c', '-p', $promptStr]
                : [$agyBin, '--mode', 'accept-edits', '-p', $promptStr];
            $fallbackCmd = $hasChat
                ? [$agyBin, '--mode', 'accept-edits', '-p', $promptStr]
                : null;

            launchDetachedTerminalJob($tmpDir, [
                'cmd'          => $primaryCmd,
                'fallback_cmd' => $fallbackCmd,
                'cwd'          => $cwd,
                'mode'         => 'shell',
                'agy_bin'      => $agyBin,
                'is_agy_turn'  => true,
            ]);
        }

        jsonResponse([
            'ok'       => true,
            'instant'  => false,
            'started'  => true,
            'offset'   => 0,
            'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
        ]);
    }

    // Standard PowerShell command execution
    $shellCmd = PHP_OS_FAMILY === 'Windows'
        ? ['powershell.exe', '-NoLogo', '-NoProfile', '-NonInteractive', '-Command', $rawInput]
        : ['/bin/sh', '-c', $rawInput];

    launchDetachedTerminalJob($tmpDir, [
        'cmd'          => $shellCmd,
        'fallback_cmd' => null,
        'cwd'          => $cwd,
        'mode'         => 'shell',
        'agy_bin'      => $agyBin,
        'is_agy_turn'  => false,
    ]);

    jsonResponse([
        'ok'       => true,
        'instant'  => false,
        'started'  => true,
        'offset'   => 0,
        'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
    ]);
}

function launchDetachedTerminalJob(string $tmpDir, array $jobSpec): void
{
    $paths = getTermPaths($tmpDir);
    @file_put_contents($paths['out'], '');
    @file_put_contents($paths['job'], json_encode($jobSpec, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

    writeTermState($tmpDir, [
        'running'    => true,
        'pid'        => 0,
        'started_at' => nowIso(),
        'mode'       => $jobSpec['mode'] ?? 'shell',
        'cwd'        => $jobSpec['cwd'] ?? __DIR__,
    ]);

    $selfScript = __FILE__;
    if (PHP_OS_FAMILY === 'Windows') {
        $cmdline = 'start "" /B "' . PHP_BINARY . '" -d opcache.enable_cli=0 "' . $selfScript . '" --term-worker "' . $paths['job'] . '"';
        $proc = @proc_open(
            $cmdline,
            [0 => ['file', 'NUL', 'r'], 1 => ['file', 'NUL', 'w'], 2 => ['file', 'NUL', 'w']],
            $pipes,
            $tmpDir
        );
        if (is_resource($proc)) {
            @proc_close($proc);
        }
    } else {
        $proc = @proc_open(
            ['/bin/sh', '-c', escapeshellarg(PHP_BINARY) . ' -d opcache.enable_cli=0 ' . escapeshellarg($selfScript) . ' --term-worker ' . escapeshellarg($paths['job']) . ' >/dev/null 2>&1 &'],
            [0 => ['file', '/dev/null', 'r'], 1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']],
            $pipes,
            $tmpDir
        );
        if (is_resource($proc)) {
            @proc_close($proc);
        }
    }
}

function handleTermPoll(PDO $pdo, string $rootDir, string $tmpDir, int $offset): never
{
    $paths = getTermPaths($tmpDir);
    $st    = readTermState($tmpDir);
    $offset = max(0, $offset);

    $chunk = '';
    $nextOffset = $offset;
    if (is_file($paths['out'])) {
        clearstatcache(true, $paths['out']);
        $size = (int)@filesize($paths['out']);
        if ($size > $offset) {
            $readLen = min(131_072, $size - $offset);
            $data = @file_get_contents($paths['out'], false, null, $offset, $readLen);
            if (is_string($data)) {
                $chunk = $data;
                $nextOffset = $offset + strlen($data);
            }
        }
    }

    $resp = [
        'ok'          => true,
        'chunk'       => $chunk,
        'next_offset' => $nextOffset,
        'running'     => !empty($st['running']),
        'exit_code'   => (int)($st['exit_code'] ?? 0),
        'terminal'    => getTerminalSummary($pdo, $rootDir, $tmpDir),
    ];

    // If an agy turn just completed, return refreshed file tree & git counts in case agy created/edited PHP files
    if (empty($st['running']) && !empty($st['agy_synced'])) {
        $resp['files'] = listFilesSummary($pdo);
        $resp['git']   = collectGitSummaryQuick($pdo, $rootDir);
    }

    jsonResponse($resp);
}

function handleTermKill(PDO $pdo, string $rootDir, string $tmpDir): never
{
    $paths = getTermPaths($tmpDir);
    $st    = readTermState($tmpDir);
    $pid   = (int)($st['pid'] ?? 0);

    if ($pid > 0) {
        if (PHP_OS_FAMILY === 'Windows') {
            @exec('taskkill /F /T /PID ' . $pid . ' 2>NUL');
        } else {
            @exec('kill -9 ' . $pid . ' 2>/dev/null');
        }
    }

    @file_put_contents($paths['out'], "\n^C [Process terminated]\n", FILE_APPEND);
    writeTermState($tmpDir, [
        'running'     => false,
        'pid'         => 0,
        'exit_code'   => 130,
        'finished_at' => nowIso(),
    ]);

    jsonResponse([
        'ok'       => true,
        'terminal' => getTerminalSummary($pdo, $rootDir, $tmpDir),
    ]);
}

function syncPracticesDirectoryQuiet(PDO $pdo, string $practicesDir, string $rootDir): void
{
    if (!is_dir($practicesDir)) {
        return;
    }
    $now = nowIso();
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($practicesDir, FilesystemIterator::SKIP_DOTS)
    );
    foreach ($iterator as $fileInfo) {
        if (!$fileInfo->isFile() || strtolower($fileInfo->getExtension()) !== 'php') {
            continue;
        }
        $fullPath = $fileInfo->getPathname();
        $rel = str_replace('\\', '/', substr($fullPath, strlen($practicesDir) + 1));
        $dirPart = dirname($rel);
        $folder = ($dirPart === '.' || $dirPart === '') ? '01-Basics' : $dirPart;
        $filename = basename($rel);
        if (str_starts_with($filename, '.')) {
            continue;
        }
        try {
            $folder   = sanitizeFolder($folder);
            $filename = sanitizeFilename($filename);
        } catch (Throwable) {
            continue;
        }
        $cleanRel = $folder . '/' . $filename;
        $diskContent = (string)@file_get_contents($fullPath);

        $check = $pdo->prepare('SELECT id, content FROM files WHERE LOWER(path) = LOWER(:path) LIMIT 1');
        $check->execute([':path' => $cleanRel]);
        $row = $check->fetch();
        if (!$row) {
            $ins = $pdo->prepare(<<<'SQL'
                INSERT INTO files (folder, filename, path, content, notes, status, created_at, updated_at)
                VALUES (:folder, :filename, :path, :content, '', 'practicing', :created_at, :updated_at)
            SQL);
            $ins->execute([
                ':folder'     => $folder,
                ':filename'   => $filename,
                ':path'       => $cleanRel,
                ':content'    => $diskContent,
                ':created_at' => $now,
                ':updated_at' => $now,
            ]);
        } elseif ((string)$row['content'] !== $diskContent) {
            $upd = $pdo->prepare('UPDATE files SET content = :content, updated_at = :updated_at WHERE id = :id');
            $upd->execute([
                ':content'    => $diskContent,
                ':updated_at' => $now,
                ':id'         => $row['id'],
            ]);
        }
    }
    regenerateCourseProgressMarkdown($pdo, $rootDir);
}

function runSingleWorkerCommand(array $cmd, string $cwd, string $outFile, string $tmpDir, ?string $agyBin, string $mode): int
{
    $logFp = @fopen($outFile, 'ab');
    if ($logFp === false) {
        return 1;
    }

    $env = getenv();
    if (!is_array($env)) {
        $env = [];
    }
    if ($agyBin !== null && is_file($agyBin)) {
        $agyDir = dirname($agyBin);
        $curPath = (string)($env['PATH'] ?? $env['Path'] ?? getenv('PATH') ?: '');
        if (!str_contains(strtolower($curPath), strtolower($agyDir))) {
            $env['PATH'] = $agyDir . PATH_SEPARATOR . $curPath;
            unset($env['Path']);
        }
    }

    $nullDev = PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null';
    $descriptors = [
        0 => ['file', $nullDev, 'r'],
        1 => $logFp,
        2 => $logFp,
    ];

    $proc = @proc_open($cmd, $descriptors, $pipes, $cwd, $env, ['bypass_shell' => true]);
    if (!is_resource($proc)) {
        fwrite($logFp, "Failed to launch terminal process.\n");
        fclose($logFp);
        return 1;
    }

    $status = proc_get_status($proc);
    $pid = (int)($status['pid'] ?? 0);
    writeTermState($tmpDir, [
        'running'    => true,
        'pid'        => $pid,
        'started_at' => nowIso(),
        'mode'       => $mode,
        'cwd'        => $cwd,
    ]);

    $startNs = hrtime(true);
    $maxNs   = 600 * 1_000_000_000; // 10 min cap for complex agy tasks
    $exitCode = 0;

    while (true) {
        $st = proc_get_status($proc);
        if (!$st['running']) {
            $exitCode = (int)$st['exitcode'];
            break;
        }
        if ((hrtime(true) - $startNs) >= $maxNs) {
            if ($pid > 0 && PHP_OS_FAMILY === 'Windows') {
                @exec('taskkill /F /T /PID ' . $pid . ' 2>NUL');
            }
            @proc_terminate($proc, 9);
            fwrite($logFp, "\n[Terminal timeout reached after 10 minutes]\n");
            $exitCode = 124;
            break;
        }
        usleep(25_000);
    }

    $closeCode = @proc_close($proc);
    if ($exitCode === -1 && is_int($closeCode)) {
        $exitCode = $closeCode;
    }
    fclose($logFp);
    return $exitCode;
}

function runTerminalBackgroundWorker(string $jobFile, string $dbPath, string $practicesDir, string $rootDir, string $tmpDir): void
{
    if (!is_file($jobFile)) {
        return;
    }
    $raw = @file_get_contents($jobFile);
    @unlink($jobFile);
    $job = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($job) || empty($job['cmd']) || !is_array($job['cmd'])) {
        writeTermState($tmpDir, ['running' => false, 'pid' => 0, 'exit_code' => 1]);
        return;
    }

    $paths   = getTermPaths($tmpDir);
    $cwd     = (string)($job['cwd'] ?? $rootDir);
    $mode    = (string)($job['mode'] ?? 'shell');
    $agyBin  = isset($job['agy_bin']) ? (string)$job['agy_bin'] : null;
    $isAgy   = !empty($job['is_agy_turn']);

    $exitCode = runSingleWorkerCommand($job['cmd'], $cwd, $paths['out'], $tmpDir, $agyBin, $mode);

    // If `agy -c -p` failed because there was no prior conversation to continue, automatically fall back to fresh `-p`
    if ($exitCode !== 0 && !empty($job['fallback_cmd']) && is_array($job['fallback_cmd'])) {
        $currentOut = (string)@file_get_contents($paths['out']);
        if (preg_match('/conversation|continue|resume|not found|no recent/i', $currentOut)) {
            @file_put_contents($paths['out'], '');
            $exitCode = runSingleWorkerCommand($job['fallback_cmd'], $cwd, $paths['out'], $tmpDir, $agyBin, $mode);
        }
    }

    if ($isAgy) {
        try {
            $pdo = connectSqlite($dbPath);
            initializeSchema($pdo);
            if ($exitCode === 0) {
                setSetting($pdo, 'agy_has_session', '1');
            }
            syncPracticesDirectoryQuiet($pdo, $practicesDir, $rootDir);
        } catch (Throwable) {
            // Non-fatal
        }
    }

    writeTermState($tmpDir, [
        'running'     => false,
        'pid'         => 0,
        'exit_code'   => $exitCode,
        'finished_at' => nowIso(),
        'mode'        => $mode,
        'cwd'         => $cwd,
        'agy_synced'  => $isAgy,
    ]);
}
