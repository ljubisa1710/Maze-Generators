// player.js
// Player class represents the maze character.
class Player {
  constructor(y, x, cellSize) {
    this.y = y;
    this.x = x;
    this.cellSize = cellSize;
  }
  
  // Draws the player as a red circle.
  draw() {
    fill('red');
    noStroke();
    let posX = this.x * this.cellSize + this.cellSize / 2;
    let posY = this.y * this.cellSize + this.cellSize / 2;
    ellipse(posX, posY, this.cellSize * 0.5, this.cellSize * 0.5);
  }
  
  // Moves the player in a given direction if no wall blocks the way.
  // `maze` is an instance of Maze.
  move(dir, maze) {
    let newY = this.y;
    let newX = this.x;
    
    if (dir === 'left') {
      newX = this.x - 1;
      if (newX < 0) return;
      let rowCells = maze.maze[this.y];
      if (!rowCells) return;
      let leftCell = rowCells[newX];
      // The wall between (y, x-1) and (y, x) is stored in the left cell's rightWall.
      if (leftCell && leftCell.rightWall === false) {
        this.x = newX;
      }
    } else if (dir === 'right') {
      newX = this.x + 1;
      if (newX >= maze.cols) return;
      let rowCells = maze.maze[this.y];
      let currentCell = rowCells[this.x];
      // The wall between (y, x) and (y, x+1) is in the current cell's rightWall.
      if (currentCell && currentCell.rightWall === false) {
        this.x = newX;
      }
    } else if (dir === 'up') {
      newY = this.y - 1;
      if (newY < 0) return;
      let aboveRowCells = maze.maze[newY];
      if (aboveRowCells) {
        let aboveCell = aboveRowCells[this.x];
        // The wall between (y-1, x) and (y, x) is stored in the above cell's bottomWall.
        if (aboveCell && aboveCell.bottomWall === false) {
          this.y = newY;
        }
      }
    } else if (dir === 'down') {
      newY = this.y + 1;
      let nextRowCells = maze.maze[newY];
      if (nextRowCells) {
        let currentCell = maze.maze[this.y][this.x];
        if (currentCell && currentCell.bottomWall === false) {
          this.y = newY;
        }
      }
    }
  }
}
