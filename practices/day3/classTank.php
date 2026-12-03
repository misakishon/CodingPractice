<?php

class Tank {
    private $color;
    private $brand;
    private $positionTank = [
        'x' => 0,
        'y' => 0,
        'tankbrand' => ''
    ];

    public function __construct($color, $brand, $positionTank = ['x' => 0, 'y' => 0, 'tankbrand' => '']) {
        $this->color = $color;
        $this->brand = $brand;
        $this->positionTank = $positionTank;
    }

    public function getTankInfo() {
        return $this->color . ", " . $this->brand . ", " . $this->positionTank['x'] . ", " . $this->positionTank['y'] . ", " . $this->positionTank['tankbrand'];
    }

    public function Display() {
        return '<div class="tank" style="position: absolute; left: ' . $this->positionTank['x'] . 'px; top: ' . $this->positionTank['y'] . 'px; color: ' . $this->color . ';">'
             . "Color: {$this->color} <br>"
             . "Brand: {$this->brand} <br>"
             . "Position: X = {$this->positionTank['x']}, Y = {$this->positionTank['y']} <br>"
             . "Tank Brand: {$this->positionTank['tankbrand']} <br>"
             . '</div>';
    }
}