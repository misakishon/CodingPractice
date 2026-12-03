
<?php

class Game {
    public $height;
    public $width;

    public function __construct($height, $width) {
        $this->height = $height;
        $this->width = $width;
    }

    public function getGameInfo() {
        return $this->height . ", " . $this->width;
    }

    // Optional $tank parameter lets you render the tank inside the game div
    public function Display($tank = null) {
        $tankHtml = $tank ? $tank->Display() : '';

        return '<div class="game" style="position: relative; width: ' . $this->width . 'px; height: ' . $this->height . 'px; border: 1px solid #000;">'
             . $tankHtml
             . '</div>';
    }
}

?>