// pathfinding.js
// A* pathfinding for your Maze. 
// We'll read the "rightWall"/"bottomWall" booleans to decide movement legality.

function findPathAStar(maze, startRow, startCol, endRow, endCol) {
    // Quick checks
    if (!maze || !maze.maze) return [];
  
    class Node {
      constructor(row, col, g, h, f, parent) {
        this.row = row;
        this.col = col;
        this.g = g;  // cost from start
        this.h = h;  // heuristic cost to end
        this.f = f;  // g + h
        this.parent = parent;
      }
    }
  
    function heuristic(r1, c1, r2, c2) {
      // Manhattan distance
      return Math.abs(r1 - r2) + Math.abs(c1 - c2);
    }
  
    // Maze dimension
    const rows = maze.maze.length;  // number of completed rows
    const cols = maze.cols;         // from Maze
    let openSet = [];
    let closedSet = new Set();
  
    // Start node
    let startNode = new Node(
      startRow,
      startCol,
      0,
      heuristic(startRow, startCol, endRow, endCol),
      0,
      null
    );
    startNode.f = startNode.g + startNode.h;
    openSet.push(startNode);
  
    // We'll define how to get neighbors respecting your rightWall/bottomWall flags.
    function getNeighbors(node) {
      const neighbors = [];
      const { row, col } = node;
  
      // We must check boundaries:
      if (row < 0 || row >= rows || col < 0 || col >= cols) {
        return neighbors;
      }
  
      // Current cell in the maze
      const currentCell = maze.maze[row][col];
  
      // Move LEFT (col-1) if col > 0 and the *left cell* has rightWall=false
      if (col > 0) {
        let leftCell = maze.maze[row][col - 1];
        // The wall between (row,col-1) and (row,col) is the leftCell.rightWall
        if (leftCell && leftCell.rightWall === false) {
          neighbors.push({ row, col: col - 1 });
        }
      }
  
      // Move RIGHT (col+1) if col < cols-1 and currentCell.rightWall=false
      if (col < cols - 1) {
        // The wall between (row,col) and (row,col+1) is currentCell.rightWall
        if (currentCell && currentCell.rightWall === false) {
          neighbors.push({ row, col: col + 1 });
        }
      }
  
      // Move UP (row-1) if row > 0 and the cell above has bottomWall=false
      if (row > 0) {
        let aboveCell = maze.maze[row - 1][col];
        // The wall between (row-1,col) and (row,col) is aboveCell.bottomWall
        if (aboveCell && aboveCell.bottomWall === false) {
          neighbors.push({ row: row - 1, col });
        }
      }
  
      // Move DOWN (row+1) if row < rows-1 and currentCell.bottomWall=false
      if (row < rows - 1) {
        // The wall between (row,col) and (row+1,col) is currentCell.bottomWall
        if (currentCell && currentCell.bottomWall === false) {
          neighbors.push({ row: row + 1, col });
        }
      }
  
      return neighbors;
    }
  
    while (openSet.length > 0) {
      // Pick node with lowest f
      let currentIndex = 0;
      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].f < openSet[currentIndex].f) {
          currentIndex = i;
        }
      }
      let currentNode = openSet[currentIndex];
  
      // Check goal
      if (currentNode.row === endRow && currentNode.col === endCol) {
        return reconstructPath(currentNode);
      }
  
      // Move from openSet to closedSet
      openSet.splice(currentIndex, 1);
      closedSet.add(`${currentNode.row},${currentNode.col}`);
  
      // Check neighbors
      const neighbors = getNeighbors(currentNode);
      for (let n of neighbors) {
        if (closedSet.has(`${n.row},${n.col}`)) {
          continue; // skip visited
        }
        let gCost = currentNode.g + 1;
        let hCost = heuristic(n.row, n.col, endRow, endCol);
        let fCost = gCost + hCost;
  
        // Check if neighbor is in openSet
        let existingNode = openSet.find(
          (node) => node.row === n.row && node.col === n.col
        );
        if (!existingNode) {
          // Not in openSet => add
          let newNode = new Node(n.row, n.col, gCost, hCost, fCost, currentNode);
          openSet.push(newNode);
        } else if (gCost < existingNode.g) {
          // Found a cheaper path => update
          existingNode.g = gCost;
          existingNode.f = fCost;
          existingNode.parent = currentNode;
        }
      }
    }
  
    // If no path found
    return [];
  }
  
  function reconstructPath(endNode) {
    let path = [];
    let current = endNode;
    while (current) {
      path.push({ row: current.row, col: current.col });
      current = current.parent;
    }
    return path.reverse();
  }
  