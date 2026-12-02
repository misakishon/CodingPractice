<?php
    echo '<form method="POST">';
    
    for ($i = 0; $i < 5; $i++) {   
        $num = $i + 1;
        $input_grade = '<input type="number" name="grade[]" placeholder="Grade ' . $num . '">';
        echo "$input_grade<br><br>";     
    }
      
    $submit = '<button type="submit">Submit Grade</button>';
    echo $submit;
    echo '</form>';
 
    if ($_SERVER["REQUEST_METHOD"] == "POST") {
        $input_grade = $_POST['grade'] ?? [];
        $sum = 0;
         
        for ($i = 0; $i < count($input_grade); $i++) {
            if (is_numeric($input_grade[$i])) {
                $sum += $input_grade[$i];
            }
        }
        
        
        echo "Total Sum: $sum<br>";
          $sum_even_number = 0;
          $sum_odd_number = 0;
          
    
        
        for($i = 0; $i < count($input_grade); $i++){
            if(is_numeric($input_grade[$i])){
        
            if($input_grade[$i] % 2 == 0){
                 $sum_even_number++;
             }else{
                 $sum_odd_number++;
             }
                
          }   
            
        }
        
        $result = "";
        
        if($sum >= 90){
            $result = "A";
        }elseif($sum >= 80){
            $result ="B";
        }elseif($sum>= 75){
            $result ="C";
        }else{
            $result = "F";
        }
        
       switch ($result){
           case "A":
               echo "Exellent<br>";
               break;
           case "B":
               echo "Good<br>";
               break;
           case "C":
               echo "Better next time<br>";
               break;
           case "F":
               echo "Failed<br>";
           }
        
      
        
        echo "Sum_even_number is $sum_even_number <br>";
        echo "Sum_odd_number is $sum_odd_number <br>";
    }
?>