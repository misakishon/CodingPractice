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
          
    
        
        for($i = 0; $i < count($input_grade); $i++){
            if(is_numeric($input_grade[$i])){
        
            if($input_grade[$i] % 2 == 0){
                 $sum_even_number++;
             }
                
          }
           
           
            
        }
        
      
        
        echo "Sum_even_number is $sum_even_number <br>";
    }
?>