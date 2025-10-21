// Tetris Game with Puzzle Mode
class TetrisGame {
    constructor() {
        this.board = Array(20).fill().map(() => Array(10).fill(0));
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameRunning = false;
        this.gameMode = 'classic'; // 'classic' or 'puzzle'
        this.puzzlePieces = [];
        this.puzzleCleared = 0;
        this.totalPuzzlePieces = 0;
        
        // Tetris pieces (Tetrominoes)
        this.pieces = {
            I: [
                [1, 1, 1, 1]
            ],
            O: [
                [1, 1],
                [1, 1]
            ],
            T: [
                [0, 1, 0],
                [1, 1, 1]
            ],
            S: [
                [0, 1, 1],
                [1, 1, 0]
            ],
            Z: [
                [1, 1, 0],
                [0, 1, 1]
            ],
            J: [
                [1, 0, 0],
                [1, 1, 1]
            ],
            L: [
                [0, 0, 1],
                [1, 1, 1]
            ]
        };
        
        this.pieceColors = {
            I: '#00f5ff',
            O: '#ffff00',
            T: '#800080',
            S: '#00ff00',
            Z: '#ff0000',
            J: '#0000ff',
            L: '#ffa500'
        };
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.setupEventListeners();
        this.generateNextPiece();
        this.updateDisplay();
    }
    
    createBoard() {
        const boardElement = document.getElementById('gameBoard');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 20; row++) {
            for (let col = 0; col < 10; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                boardElement.appendChild(cell);
            }
        }
    }
    
    setupEventListeners() {
        // Mode selection
        document.getElementById('classicMode').addEventListener('click', () => {
            this.setGameMode('classic');
        });
        
        document.getElementById('puzzleMode').addEventListener('click', () => {
            this.setGameMode('puzzle');
        });
        
        // Game controls
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch(e.code) {
                case 'ArrowLeft':
                    this.movePiece(-1, 0);
                    break;
                case 'ArrowRight':
                    this.movePiece(1, 0);
                    break;
                case 'ArrowDown':
                    this.movePiece(0, 1);
                    break;
                case 'ArrowUp':
                    this.rotatePiece();
                    break;
                case 'Space':
                    e.preventDefault();
                    this.hardDrop();
                    break;
                case 'KeyP':
                    this.togglePause();
                    break;
            }
        });
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(mode + 'Mode').classList.add('active');
        
        // Show/hide puzzle info
        const puzzleInfo = document.getElementById('puzzleInfo');
        puzzleInfo.style.display = mode === 'puzzle' ? 'block' : 'none';
        
        if (mode === 'puzzle') {
            this.setupPuzzleMode();
        } else {
            this.clearPuzzlePieces();
        }
        
        this.updateDisplay();
    }
    
    setupPuzzleMode() {
        this.clearPuzzlePieces();
        
        // Create some puzzle pieces scattered on the board
        const puzzlePatterns = [
            // L-shaped puzzle
            {x: 2, y: 15, pattern: [[1,0,0],[1,1,1]]},
            {x: 6, y: 16, pattern: [[0,0,1],[1,1,1]]},
            // T-shaped puzzle
            {x: 1, y: 12, pattern: [[0,1,0],[1,1,1]]},
            {x: 5, y: 14, pattern: [[0,1,0],[1,1,1]]},
            // I-shaped puzzle
            {x: 3, y: 10, pattern: [[1,1,1,1]]},
            {x: 7, y: 11, pattern: [[1,1,1,1]]},
            // O-shaped puzzle
            {x: 0, y: 8, pattern: [[1,1],[1,1]]},
            {x: 8, y: 9, pattern: [[1,1],[1,1]]},
            // S and Z shapes
            {x: 2, y: 6, pattern: [[0,1,1],[1,1,0]]},
            {x: 6, y: 7, pattern: [[1,1,0],[0,1,1]]}
        ];
        
        puzzlePatterns.forEach(puzzle => {
            puzzle.pattern.forEach((row, rowIndex) => {
                row.forEach((cell, colIndex) => {
                    if (cell) {
                        const x = puzzle.x + colIndex;
                        const y = puzzle.y + rowIndex;
                        if (x >= 0 && x < 10 && y >= 0 && y < 20) {
                            this.board[y][x] = 2; // Mark as puzzle piece
                            this.puzzlePieces.push({x, y});
                        }
                    }
                });
            });
        });
        
        this.totalPuzzlePieces = this.puzzlePieces.length;
        this.puzzleCleared = 0;
        this.updatePuzzleProgress();
    }
    
    clearPuzzlePieces() {
        this.puzzlePieces.forEach(piece => {
            this.board[piece.y][piece.x] = 0;
        });
        this.puzzlePieces = [];
        this.totalPuzzlePieces = 0;
        this.puzzleCleared = 0;
    }
    
    generateNextPiece() {
        const pieceTypes = Object.keys(this.pieces);
        const randomType = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
        
        this.nextPiece = {
            type: randomType,
            shape: this.pieces[randomType],
            x: 3,
            y: 0,
            color: this.pieceColors[randomType]
        };
        
        this.updateNextPieceDisplay();
    }
    
    spawnPiece() {
        if (this.nextPiece) {
            this.currentPiece = { ...this.nextPiece };
            this.generateNextPiece();
            
            // Check if game over
            if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
                this.gameOver();
                return false;
            }
            return true;
        }
        return false;
    }
    
    movePiece(dx, dy) {
        if (!this.currentPiece) return;
        
        const newX = this.currentPiece.x + dx;
        const newY = this.currentPiece.y + dy;
        
        if (!this.checkCollision(newX, newY, this.currentPiece.shape)) {
            this.currentPiece.x = newX;
            this.currentPiece.y = newY;
            this.updateDisplay();
            return true;
        }
        return false;
    }
    
    rotatePiece() {
        if (!this.currentPiece) return;
        
        const rotated = this.rotateMatrix(this.currentPiece.shape);
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
            this.currentPiece.shape = rotated;
            this.updateDisplay();
        }
    }
    
    rotateMatrix(matrix) {
        const rows = matrix.length;
        const cols = matrix[0].length;
        const rotated = Array(cols).fill().map(() => Array(rows).fill(0));
        
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                rotated[j][rows - 1 - i] = matrix[i][j];
            }
        }
        
        return rotated;
    }
    
    hardDrop() {
        if (!this.currentPiece) return;
        
        while (this.movePiece(0, 1)) {
            this.score += 2; // Bonus points for hard drop
        }
        this.placePiece();
    }
    
    checkCollision(x, y, shape) {
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const newX = x + col;
                    const newY = y + row;
                    
                    // Check boundaries
                    if (newX < 0 || newX >= 10 || newY >= 20) {
                        return true;
                    }
                    
                    // Check collision with existing pieces (but not puzzle pieces in puzzle mode)
                    if (newY >= 0 && this.board[newY][newX] === 1) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    placePiece() {
        if (!this.currentPiece) return;
        
        // Place the piece on the board
        this.currentPiece.shape.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                if (cell) {
                    const x = this.currentPiece.x + colIndex;
                    const y = this.currentPiece.y + rowIndex;
                    if (y >= 0) {
                        this.board[y][x] = 1;
                    }
                }
            });
        });
        
        this.currentPiece = null;
        this.clearLines();
        this.updateDisplay();
        
        // Spawn next piece
        setTimeout(() => {
            this.spawnPiece();
            this.updateDisplay();
        }, 100);
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let row = 19; row >= 0; row--) {
            if (this.board[row].every(cell => cell === 1 || cell === 2)) {
                // Mark line for clearing animation
                this.board[row].forEach((cell, col) => {
                    const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    if (cellElement) {
                        cellElement.classList.add('line-clear');
                    }
                });
                
                // Remove the line
                this.board.splice(row, 1);
                this.board.unshift(Array(10).fill(0));
                linesCleared++;
                row++; // Check the same row again
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            
            // In puzzle mode, check if puzzle pieces were cleared
            if (this.gameMode === 'puzzle') {
                this.checkPuzzleProgress();
            }
            
            setTimeout(() => {
                this.updateDisplay();
            }, 500);
        }
    }
    
    checkPuzzleProgress() {
        // Count remaining puzzle pieces
        let remainingPuzzlePieces = 0;
        for (let row = 0; row < 20; row++) {
            for (let col = 0; col < 10; col++) {
                if (this.board[row][col] === 2) {
                    remainingPuzzlePieces++;
                }
            }
        }
        
        this.puzzleCleared = this.totalPuzzlePieces - remainingPuzzlePieces;
        this.updatePuzzleProgress();
        
        // Check if puzzle is complete
        if (remainingPuzzlePieces === 0) {
            this.puzzleComplete();
        }
    }
    
    updatePuzzleProgress() {
        const progress = this.totalPuzzlePieces > 0 ? (this.puzzleCleared / this.totalPuzzlePieces) * 100 : 0;
        document.getElementById('puzzleProgress').style.width = progress + '%';
        document.getElementById('puzzleStatus').textContent = 
            `Puzzle pieces cleared: ${this.puzzleCleared}/${this.totalPuzzlePieces}`;
    }
    
    puzzleComplete() {
        this.score += 1000; // Bonus for completing puzzle
        alert('Puzzle Complete! Great job!');
        this.setupPuzzleMode(); // Generate new puzzle
    }
    
    updateDisplay() {
        // Clear all cells
        document.querySelectorAll('.cell').forEach(cell => {
            cell.className = 'cell';
            cell.style.backgroundColor = '';
        });
        
        // Draw board
        for (let row = 0; row < 20; row++) {
            for (let col = 0; col < 10; col++) {
                const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                if (cellElement) {
                    if (this.board[row][col] === 1) {
                        cellElement.classList.add('filled');
                    } else if (this.board[row][col] === 2) {
                        cellElement.classList.add('puzzle-piece');
                    }
                }
            }
        }
        
        // Draw current piece
        if (this.currentPiece) {
            this.currentPiece.shape.forEach((row, rowIndex) => {
                row.forEach((cell, colIndex) => {
                    if (cell) {
                        const x = this.currentPiece.x + colIndex;
                        const y = this.currentPiece.y + rowIndex;
                        if (x >= 0 && x < 10 && y >= 0 && y < 20) {
                            const cellElement = document.querySelector(`[data-row="${y}"][data-col="${x}"]`);
                            if (cellElement) {
                                cellElement.classList.add('current-piece');
                                cellElement.style.backgroundColor = this.currentPiece.color;
                            }
                        }
                    }
                });
            });
        }
        
        // Update score display
        document.getElementById('score').textContent = `Score: ${this.score}`;
        document.getElementById('level').textContent = `Level: ${this.level}`;
        document.getElementById('lines').textContent = `Lines: ${this.lines}`;
    }
    
    updateNextPieceDisplay() {
        const nextBoard = document.getElementById('nextPieceBoard');
        nextBoard.innerHTML = '';
        
        if (this.nextPiece) {
            const size = 4;
            for (let row = 0; row < size; row++) {
                for (let col = 0; col < size; col++) {
                    const cell = document.createElement('div');
                    cell.className = 'next-cell';
                    
                    if (row < this.nextPiece.shape.length && 
                        col < this.nextPiece.shape[row].length && 
                        this.nextPiece.shape[row][col]) {
                        cell.classList.add('filled');
                        cell.style.backgroundColor = this.nextPiece.color;
                    }
                    
                    nextBoard.appendChild(cell);
                }
            }
        }
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.spawnPiece();
            this.gameLoop();
            document.getElementById('startBtn').textContent = 'Playing...';
            document.getElementById('startBtn').disabled = true;
        }
    }
    
    togglePause() {
        this.gameRunning = !this.gameRunning;
        if (this.gameRunning) {
            this.gameLoop();
            document.getElementById('pauseBtn').textContent = 'Pause';
        } else {
            document.getElementById('pauseBtn').textContent = 'Resume';
        }
    }
    
    resetGame() {
        this.board = Array(20).fill().map(() => Array(10).fill(0));
        this.currentPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameRunning = false;
        this.puzzleCleared = 0;
        this.totalPuzzlePieces = 0;
        
        this.clearPuzzlePieces();
        this.generateNextPiece();
        this.updateDisplay();
        
        document.getElementById('startBtn').textContent = 'Start Game';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = 'Pause';
        document.getElementById('gameOver').style.display = 'none';
        
        if (this.gameMode === 'puzzle') {
            this.setupPuzzleMode();
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('startBtn').textContent = 'Start Game';
        document.getElementById('startBtn').disabled = false;
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        // Auto drop
        if (!this.movePiece(0, 1)) {
            this.placePiece();
        }
        
        // Schedule next drop based on level
        const dropSpeed = Math.max(50, 500 - (this.level - 1) * 50);
        setTimeout(() => this.gameLoop(), dropSpeed);
    }
}

// Initialize the game when page loads
let game;

document.addEventListener('DOMContentLoaded', () => {
    game = new TetrisGame();
});

// Global function for game over restart
function resetGame() {
    game.resetGame();
}
