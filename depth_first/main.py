import numpy as np
import matplotlib.pyplot as plt
import cv2

# Maze generation using Depth-First Search (DFS)
def generate_maze(width, height):
    maze = np.ones((height, width), dtype=np.uint8)  # Start with a full wall maze (1 = wall, 0 = path)
    stack = [(1, 1)]  # Start position
    visited = set(stack)

    directions = [(-2, 0), (2, 0), (0, -2), (0, 2)]  # Up, Down, Left, Right

    while stack:
        x, y = stack[-1]
        np.random.shuffle(directions)

        for dx, dy in directions:
            nx, ny = x + dx, y + dy
            if 1 <= nx < height - 1 and 1 <= ny < width - 1 and (nx, ny) not in visited:
                maze[nx, ny] = 0
                maze[x + dx // 2, y + dy // 2] = 0
                stack.append((nx, ny))
                visited.add((nx, ny))
                break
        else:
            stack.pop()

    return maze

# Maze parameters
maze_width = 31  # Must be odd
maze_height = 31  # Must be odd

# Generate the maze
maze = generate_maze(maze_width, maze_height)

# Set start (top-left) and end (bottom-right) points
maze[1, 1] = 0
maze[maze_height - 2, maze_width - 2] = 0

# Convert maze to color image with white paths and black walls
maze_image = np.zeros((maze_height, maze_width, 3), dtype=np.uint8)
maze_image[maze == 1] = [0, 0, 0]  # Walls in black
maze_image[maze == 0] = [255, 255, 255]  # Paths in white
maze_image[1, 1] = [0, 255, 0]  # Start in green
maze_image[maze_height - 2, maze_width - 2] = [255, 0, 0]  # End in red

# Resize for better visibility
scaled_maze = cv2.resize(maze_image, (maze_width * 20, maze_height * 20), interpolation=cv2.INTER_NEAREST)

# Save the image
image_path = "dfs_maze_white_path.png"
cv2.imwrite(image_path, scaled_maze)

# Display the image
plt.imshow(scaled_maze)
plt.axis("off")
plt.show()
