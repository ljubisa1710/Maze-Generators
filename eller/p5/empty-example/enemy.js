class Enemy {
    constructor(x, y, maze) {
        this.x = x;
        this.y = y;
        this.maze = maze;
        this.speed = 1;
        this.direction = null;
    }

    move(playerX, playerY) {
        let possibleMoves = this.getPossibleMoves();
        if (possibleMoves.length === 0) return;

        let bestMove = null;
        let bestDistance = Infinity;
        for (let move of possibleMoves) {
            let newX = this.x;
            let newY = this.y;
            if (move === 'RIGHT') newX++;
            if (move === 'DOWN') newY++;
            if (move === 'LEFT') newX--;
            if (move === 'UP') newY--;

            let distance = dist(newX, newY, playerX, playerY);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestMove = move;
            }
        }

        // Random chance of 50% to move towards the player
        if (Math.random() < 0.5) {
            if (bestMove === 'RIGHT') this.x++;
            if (bestMove === 'DOWN') this.y++;
            if (bestMove === 'LEFT') this.x--;
            if (bestMove === 'UP') this.y--;
        } else {
            // Random move
            let randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
            if (randomMove === 'RIGHT') this.x++;
            if (randomMove === 'DOWN') this.y++;
            if (randomMove === 'LEFT') this.x--;
            if (randomMove === 'UP') this.y--;
        }
    }

    getPossibleMoves() {
        let moves = [];

        if (!this.maze.hasWall(this.x, this.y, 'RIGHT')) moves.push('RIGHT');
        if (!this.maze.hasWall(this.x, this.y, 'DOWN')) moves.push('DOWN');
        if (!this.maze.hasWall(this.x, this.y, 'LEFT')) moves.push('LEFT');
        if (!this.maze.hasWall(this.x, this.y, 'UP')) moves.push('UP');

        return moves;
    }

    draw() {
        fill(255, 0, 0);
        rect(this.x * this.maze.cellSize, this.y * this.maze.cellSize, this.maze.cellSize, this.maze.cellSize);
    }
}
