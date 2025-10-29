// Global variables and canvas settings.
let maze;
let player;
let enemies = [];
let pathfinder;
let currentPath; 
const cols = 20;
const cellSize = 25;
const canvasHeight = 500;

function setup() {
  createCanvas(cols * cellSize, canvasHeight);
  // Create a Maze instance.
  maze = new Maze(cols, cellSize);
  // Create UI elements.
  createUI();
  // Generate an initial set of rows (e.g., 10 rows)
  let initialRows = 20;
  for (let i = 0; i < initialRows; i++) {
    maze.generateNextRow(rightMergeChanceSlider.value(), bottomOpenChanceSlider.value());
  }
  maze.updateScroll(height);
  // Create the player starting at cell (0, 0).
  player = new Player(0, 0, cellSize);
}

function draw() {
  background(255);
  // Determine the maximum scroll based on maze height.
  let maxScroll = max(0, maze.maze.length * cellSize - height);
  // Center the player vertically if possible.
  let targetScroll = constrain(player.y * cellSize - height / 2 + cellSize / 2, 0, maxScroll);
  maze.scroll = targetScroll;
  
  // Translate according to the updated scroll.
  translate(0, -maze.scroll);
  maze.drawMaze(wallThicknessSlider.value());
  // Draw the player.
  player.draw();
  // Draw the enemies.
  for (let enemy of enemies) {
    enemy.move(player.x, player.y);
    enemy.draw();
  }
  drawPath();
  noLoop();
}

function drawPath() {
  if (currentPath == undefined || currentPath.length <= 1) return; // no line if path is empty or just a single point
  stroke('green');
  strokeWeight(2);
  noFill();
  beginShape();
  for (let p of currentPath) {
    let x = p.col * cellSize + cellSize / 2;
    let y = p.row * cellSize + cellSize / 2;
    vertex(x, y);
  }
  endShape();
}

function mousePressed() {
  let adjustedY = mouseY + maze.scroll;
  let clickedRow = floor(adjustedY / maze.cellSize);
  let clickedCol = floor(mouseX / maze.cellSize);

  // Ensure click is within bounds
  if (
      clickedRow >= 0 && clickedRow < maze.maze.length &&
      clickedCol >= 0 && clickedCol < maze.cols
  ) {
      if (keyIsDown(SHIFT)) {
          enemies.push(new Enemy(clickedCol, clickedRow, maze));
      } else if (pathfindingEnabled) {
          // Normal click (no Shift): Perform pathfinding
          currentPath = findPathAStar(
              maze,
              player.y,
              player.x,
              clickedRow,
              clickedCol
          );
      }
  }
  redraw();
}

function keyPressed() {
  let moved = false;
  if (keyCode === LEFT_ARROW) {
    player.move('left', maze);
    moved = true;
  } else if (keyCode === RIGHT_ARROW) {
    player.move('right', maze);
    moved = true;
  } else if (keyCode === UP_ARROW) {
    player.move('up', maze);
    moved = true;
  } else if (keyCode === DOWN_ARROW) {
    player.move('down', maze);
    moved = true;
  }
  
  if (moved) {
    // If the player is near the bottom of the maze (e.g., within 3 rows),
    // automatically generate more rows (unless the maze has been finalized).
    let threshold = 5;
    if (!nextButton.elt.disabled && maze.maze.length - player.y < threshold) {
      let autoRows = 5;
      for (let i = 0; i < autoRows; i++) {
        maze.generateNextRow(rightMergeChanceSlider.value(), bottomOpenChanceSlider.value());
      }
    }
    redraw();
  }
}
