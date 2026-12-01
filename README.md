# Online Console PHP — Full Course Workbench

A zero-framework **Online PHP Console** designed to run, save, organize, and push every practice exercise in your **PHP Full Course**.

- **Website UI**: Pure single-file [`index.html`](./index.html) (HTML + CSS + Vanilla JS, zero frameworks)
- **Backend**: Pure Vanilla PHP 8+ [`api.php`](./api.php) with **SQLite** (`PDO` WAL mode)
- **Practice Storage**: Saved in SQLite (`storage/console.sqlite`) **and** mirrored as real `.php` files inside `practices/<module>/`
- **GitHub Tracking**: One-click **Push GitHub** button auto-updates [`COURSE_PROGRESS.md`](./COURSE_PROGRESS.md), commits your `.php` practices, and pushes to GitHub

## Quick Start

Double-click **`start.bat`** or run in terminal:

```powershell
cd C:\TrainAi\OnlineConsolePHp
php -S 127.0.0.1:8080 router.php
```

Then open **`http://127.0.0.1:8080/index.html`**.

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` or `F5` | Run current PHP file |
| `Ctrl + S` | Save file & lesson notes to SQLite + `practices/` |
| `Alt + N` | Create new PHP practice file |
| `Alt + L` | Check PHP syntax (`php -l`) |
| `Ctrl + /` | Toggle line comments (`//`) |
| `Ctrl + B` | Toggle Course Explorer sidebar |
