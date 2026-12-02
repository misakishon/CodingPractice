<?php
echo '<form method="POST">';
echo '<button type="submit" name="start">Start</button> ';
echo '<button type="submit" name="stop">Stop</button>';
echo '</form>';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $seconds = 0;
    $running = true;

    while ($running) {
        if (isset($_POST["stop"])) {
            $running = false;
            echo "Timer stopped.<br>";
        } else {
            $seconds++;
            echo "$seconds<br>";

            if ($seconds >= 10) {
                $running = false;
            }
        }
    }
}
?>