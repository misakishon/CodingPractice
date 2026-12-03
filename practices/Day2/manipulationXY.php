<?php
class Circle
{
    private $radius;
    private $pi = 3.14;
    private $color;
    private $x;
    private $y;

    public function __construct($radius, $color, $x = 120, $y = 120, $pi = 3.14)
    {
        $this->radius = $radius;
        $this->color = $color;
        $this->x = $x;
        $this->y = $y;
        $this->pi = $pi;
    }

    public function setXY($x, $y)
    {
        $this->x = $x;
        $this->y = $y;
    }

    public function getArea()
    {
        return $this->pi * $this->radius * $this->radius;
    }

    public function DrawCircle()
    {
        $pixelRadius = $this->radius * 12;

        echo "<svg width='360' height='240' style='border: 1px solid #30363d; border-radius: 8px; background: #161b22;'>";
        echo "<circle cx='{$this->x}' cy='{$this->y}' r='{$pixelRadius}' fill='{$this->color}' stroke='white' stroke-width='2' />";
        echo "</svg><br>";
    }

    public function Display()
    {
        echo "Radius: {$this->radius} <br>";
        echo "Color: {$this->color} <br>";
        echo "Position: X = {$this->x}, Y = {$this->y} <br>";
        echo "Area: " . $this->getArea() . "<br><br>";
        $this->DrawCircle();
    }
}

$circle1 = new Circle(5, "red", 120, 120);

// Example: change X and Y coordinates using setXY($x, $y)
// $circle1->setXY(220, 140);

$circle1->Display();
?>
