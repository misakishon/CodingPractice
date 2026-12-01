<?php
    $input = '<input type = "number"name = "age" placeholder = "Age" >';
    $submit = '<button type = "submit"> submit age </button>';
    echo"$input";
    echo"$submit";
     
     if($_SERVER["REQUEST_METHOD"] == "POST") {
         $age = $_POST["age"] ?? "";
         
         if($age >= 18){
             echo "You are allowed
         } else ($age < 18){
          echo "you no allowed on this website";
          }else{
              echo "try another day";
           }
    
    
?>

