// Default slider values.
const DEFAULT_RIGHT_MERGE = 0.5;
const DEFAULT_BOTTOM_OPEN = 0.5;
const DEFAULT_WALL_THICKNESS = 2;

let nextButton, resetMazeButton, exportButton, resetDefaultsButton, lastLineButton, pathfindingButton;
let rightMergeChanceSlider, bottomOpenChanceSlider, wallThicknessSlider;
let pathfindingEnabled = false;

// Sets up all UI elements and attaches their callbacks.
function createUI() {
  // Next Level button
  nextButton = createButton("Next Level");
  nextButton.mousePressed(() => {
    maze.generateNextRow(rightMergeChanceSlider.value(), bottomOpenChanceSlider.value());
    maze.updateScroll(height);
    redraw();
  });
  styleButton(nextButton);
  
  // Last Line button to complete the final row.
  lastLineButton = createButton("Last Line");
  lastLineButton.mousePressed(() => {
    maze.completeFinalRow();
    maze.updateScroll(height);
    // Disable further generation.
    nextButton.attribute('disabled', '');
    lastLineButton.attribute('disabled', '');
    redraw();
  });
  styleButton(lastLineButton);
  
  // Reset Maze button
  resetMazeButton = createButton("Reset Maze");
  resetMazeButton.mousePressed(() => {
    maze.reset();
    // Re-enable generation buttons.
    nextButton.removeAttribute('disabled');
    lastLineButton.removeAttribute('disabled');
    redraw();
  });
  styleButton(resetMazeButton);
  
  // Export Maze button
  exportButton = createButton("Export Maze");
  exportButton.mousePressed(() => {
    saveCanvas('maze', 'png');
  });
  styleButton(exportButton);
  
  // Reset Defaults button
  resetDefaultsButton = createButton("Reset Defaults");
  resetDefaultsButton.mousePressed(() => {
    rightMergeChanceSlider.value(DEFAULT_RIGHT_MERGE);
    bottomOpenChanceSlider.value(DEFAULT_BOTTOM_OPEN);
    wallThicknessSlider.value(DEFAULT_WALL_THICKNESS);
  });
  styleButton(resetDefaultsButton);

  // Toggle Pathfinding button
  pathfindingButton = createButton("Toggle Pathfinding");
  pathfindingButton.mousePressed(() => {
    pathfindingEnabled = !pathfindingEnabled;
    if (!pathfindingEnabled) {
      currentPath = [];  // Clear the path entirely
      redraw();
    }
  });
  styleButton(pathfindingButton);
  
  // Create sliders with labels.
  let label1 = createP("Right Merge Chance (remove right wall probability):");
  label1.style('color', 'white');
  rightMergeChanceSlider = createSlider(0, 1, DEFAULT_RIGHT_MERGE, 0.01);
  
  let label2 = createP("Bottom Open Chance (no bottom wall probability):");
  label2.style('color', 'white');
  bottomOpenChanceSlider = createSlider(0, 1, DEFAULT_BOTTOM_OPEN, 0.01);
  
  let label3 = createP("Wall Thickness:");
  label3.style('color', 'white');
  wallThicknessSlider = createSlider(1, 10, DEFAULT_WALL_THICKNESS, 1);
}

// Helper function to style buttons.
function styleButton(btn) {
  btn.style('color', 'white');
  btn.style('background-color', 'black');
}
