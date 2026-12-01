<?php
    $input = '<input type="number" name="age" placeholder="Age">';
    $submit = '<button type="submit">submit age</button>';

    echo '<form method="POST">';
    echo $input;
    echo $submit;
    echo '</form>';
    
    $grade = '<input type="number" name="grade" placeholder="grade">';
    $submit2 = '<button type="submit">submit Grade</button>';

    echo '<form method="POST">';
    echo $grade;
    echo $submit2;
    echo '</form>';

    if ($_SERVER["REQUEST_METHOD"] == "POST") {
        // Runs ONLY when the Age form is submitted
        if (isset($_POST["age"])) {
            $age = $_POST["age"];

            if ($age === "" || !is_numeric($age)) {
                echo "try another day";
            } elseif ($age >= 18) {
                echo "You are allowed";
            } else {
                echo "you no allowed on this website";
            }
        }

        // Runs ONLY when the Grade form is submitted
        if (isset($_POST["grade"])) {
            $grade = $_POST["grade"];
            $grade_calcu = "";

            if ($grade >= 90) { // Changed > to >= so 90 counts as A
                $grade_calcu = "A";
            }elseif($grade >= 80){
                $grade_calcu = "B";
            }elseif($grade >= 75 ){
                    $grade_calcu = "C";
            }else{
                $grade_calcu = "F";
                echo "your not able to enroll next sem";
            }

            switch ($grade_calcu) {
                case "A":
                    echo "Excellent";
                    break;
                case "B":
                    echo "Good";
                    break;
                case "C":
                    echo "Better Next Time";
                    break;
                case "F":
                    echo "failed";
                    break;
            }
        }
    }
?>