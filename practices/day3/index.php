<?php
require_once 'classTank.php';
require_once 'GameClass.php';

$game = new Game(400, 600);
$tank = new Tank('green', 'Heavy', ['x' => 100, 'y' => 150, 'tankbrand' => 'Abrams']);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Tank Game</title>
</head>
<body>
    <?= $game->Display($tank) ?>
</body>
</html>