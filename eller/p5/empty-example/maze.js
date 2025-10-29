// Maze class encapsulates maze generation using Eller's algorithm.
class Maze {
  constructor(cols, cellSize) {
    this.cols = cols;
    this.cellSize = cellSize;
    this.maze = [];         // Completed rows will be stored here
    this.currentRow = [];   // The row currently being built
    this.currentRowIndex = 0;
    this.nextSet = 1;       // Unique ID for new cells
    this.scroll = 0;        // Vertical scroll offset for drawing
    this.initFirstRow();
  }

  hasWall(x, y, direction) {
    if (y < 0 || y >= this.maze.length || x < 0 || x >= this.cols) {
        return true; // Out of bounds is considered a wall
    }

    let row = this.maze[y]; // Get the row at y
    let cell = row[x]; // Get the cell at (x, y)

    if (direction === 'RIGHT') {
        return cell.rightWall;
    } else if (direction === 'LEFT') {
        return x === 0 || row[x - 1].rightWall;
    } else if (direction === 'DOWN') {
        return cell.bottomWall;
    } else if (direction === 'UP') {
        return y === 0 || this.maze[y - 1][x].bottomWall;
    }
      return true; // Default to a wall if direction is invalid
  }
  
  // Initializes the first row; each cell gets a unique set.
  initFirstRow() {
    for (let i = 0; i < this.cols; i++) {
      this.currentRow.push({
        row: 0,
        col: i,
        set: this.nextSet++,
        rightWall: true,
        bottomWall: undefined
      });
    }
  }
  
  // Generates the next row based on slider parameters.
  // rightMergeChance: probability to remove the right wall.
  // bottomOpenChance: probability to leave an opening (no bottom wall).
  generateNextRow(rightMergeChance, bottomOpenChance) {
    // --- STEP 1: Process right walls and merge sets ---
    for (let i = 0; i < this.cols - 1; i++) {
      let cell = this.currentRow[i];
      let nextCell = this.currentRow[i + 1];
      if (cell.set === nextCell.set) {
        cell.rightWall = true;
      } else {
        if (random() < rightMergeChance) {
          cell.rightWall = false;
          // Merge: Change all cells in nextCell's set to cell's set.
          let oldSet = nextCell.set;
          let newSet = cell.set;
          for (let j = 0; j < this.cols; j++) {
            if (this.currentRow[j].set === oldSet) {
              this.currentRow[j].set = newSet;
            }
          }
        } else {
          cell.rightWall = true;
        }
      }
    }
    
    // --- STEP 2: Decide bottom walls for the current row ---
    // Group cells by their set.
    let groups = {};
    for (let i = 0; i < this.cols; i++) {
      let cell = this.currentRow[i];
      if (!groups[cell.set]) {
        groups[cell.set] = [];
      }
      groups[cell.set].push(i);
    }
    
    // Decide bottom walls.
    for (let i = 0; i < this.cols; i++) {
      let cell = this.currentRow[i];
      if (groups[cell.set].length === 1) {
        // If it's the only cell in its set, force an opening.
        cell.bottomWall = false;
      } else {
        cell.bottomWall = random() < bottomOpenChance ? false : true;
      }
    }
    
    // Ensure each set has at least one opening.
    for (let setId in groups) {
      let indices = groups[setId];
      let hasOpening = false;
      for (let idx of indices) {
        if (this.currentRow[idx].bottomWall === false) {
          hasOpening = true;
          break;
        }
      }
      if (!hasOpening) {
        // Force one random cell in this set to have no bottom wall.
        let forcedIndex = indices[floor(random(indices.length))];
        this.currentRow[forcedIndex].bottomWall = false;
      }
    }
    
    // --- Save the current row ---
    this.maze.push(this.currentRow);
    
    // --- STEP 3: Create the next row ---
    let nextRow = [];
    for (let i = 0; i < this.cols; i++) {
      let newCell;
      if (this.currentRow[i].bottomWall === false) {
        // Inherit the set.
        newCell = {
          row: this.currentRowIndex + 1,
          col: i,
          set: this.currentRow[i].set,
          rightWall: true,
          bottomWall: undefined
        };
      } else {
        // Otherwise assign a new unique set.
        newCell = {
          row: this.currentRowIndex + 1,
          col: i,
          set: this.nextSet++,
          rightWall: true,
          bottomWall: undefined
        };
      }
      nextRow.push(newCell);
    }
    this.currentRow = nextRow;
    this.currentRowIndex++;
  }
  
  // Completes the maze by processing the final row according to the algorithm.
  completeFinalRow() {
    // For the final row, join adjacent cells that are in different sets.
    for (let i = 0; i < this.cols - 1; i++) {
      let cell = this.currentRow[i];
      let nextCell = this.currentRow[i + 1];
      if (cell.set !== nextCell.set) {
        cell.rightWall = false;
        // Merge sets.
        let oldSet = nextCell.set;
        let newSet = cell.set;
        for (let j = 0; j < this.cols; j++) {
          if (this.currentRow[j].set === oldSet) {
            this.currentRow[j].set = newSet;
          }
        }
      }
      // Set bottom wall for every cell.
      cell.bottomWall = true;
    }
    // Ensure the rightmost cell gets a bottom wall.
    this.currentRow[this.cols - 1].bottomWall = true;
    // Save the final row.
    this.maze.push(this.currentRow);
  }
  
  reset() {
    this.maze = [];
    this.currentRow = [];
    this.currentRowIndex = 0;
    this.nextSet = 1;
    this.scroll = 0;
    this.initFirstRow();
    
    // Pre-generate a few rows (e.g., 10 rows) for immediate gameplay.
    const initialRows = 20;
    for (let i = 0; i < initialRows; i++) {
      this.generateNextRow(DEFAULT_RIGHT_MERGE, DEFAULT_BOTTOM_OPEN);
    }

    player.row = 0;
    player.col = 0;
  }
  
  
  // Update the scroll value so the newest rows are visible.
  updateScroll(canvasHeight) {
    this.scroll = max(0, this.maze.length * this.cellSize - canvasHeight);
  }
  
  // Draws all completed rows.
  // wallThickness is used for setting stroke weight.
  drawMaze(wallThickness) {
    stroke(0);
    strokeWeight(wallThickness);
    for (let r = 0; r < this.maze.length; r++) {
      let rowArray = this.maze[r];
      for (let i = 0; i < rowArray.length; i++) {
        let cell = rowArray[i];
        let x = cell.col * this.cellSize;
        let y = cell.row * this.cellSize;
        
        // Top wall for the first row.
        if (cell.row === 0) {
          line(x, y, x + this.cellSize, y);
        }
        // Left wall for the leftmost cells.
        if (cell.col === 0) {
          line(x, y, x, y + this.cellSize);
        }
        // Right wall (or always for the rightmost cell).
        if (cell.rightWall || cell.col === this.cols - 1) {
          line(x + this.cellSize, y, x + this.cellSize, y + this.cellSize);
        }
        // Bottom wall if present.
        if (cell.bottomWall === true) {
          line(x, y + this.cellSize, x + this.cellSize, y + this.cellSize);
        }
      }
    }
  }
}
