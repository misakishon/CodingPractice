<?php
    class Car
    {
        // properties / fields
        private $brand;
        private $color;
        public $vehicleType = "car";

        // constructor
        public function __construct($brand, $color =
        "none")
        {
            $this->brand = $brand;
            $this->color = $color;
        }

        public function getCarInfo(){
            return $this->brand . ", " . $this->color;
        }
    }

   $car01 = new Car("Volvo", "green");
    echo $car01->getCarInfo();