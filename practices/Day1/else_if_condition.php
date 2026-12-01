<?php
    $input = '<input type="number" name="age" placeholder="Age">';
    $submit = '<button type="submit">submit age</button>';

    echo '<form method="POST">';
    echo $input;
    echo $submit;
    echo '</form>';

    if ($_SERVER["REQUEST_METHOD"] == "POST") {
        $age = $_POST["age"] ?? "";

        if ($age === "" || !is_numeric($age)) {
            echo "try another day";
        } elseif ($age >= 18) {
            echo "You are allowed";
        } else {
            echo "you no allowed on this website";
        }
    }
?>