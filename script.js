 document.addEventListener('DOMContentLoaded', () => {
            // Set current year
            document.getElementById('current-year').textContent = new Date().getFullYear();
            
            // Game state
            const gameState = {
                board: Array(9).fill(''),
                currentPlayer: 'X',
                gameActive: true,
                scores: { X: 0, O: 0, draw: 0 },
                vsComputer: false,
                winningCells: []
            };
            
            // DOM Elements
            const gameBoard = document.getElementById('game-board');
            const statusDisplay = document.getElementById('status');
            const resetGameBtn = document.getElementById('reset-game');
            const resetScoresBtn = document.getElementById('reset-scores');
            const toggleModeBtn = document.getElementById('toggle-mode');
            const winLine = document.getElementById('win-line');
            const cells = [];
            
            // Create the game board
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.setAttribute('data-index', i);
                cell.addEventListener('click', () => handleCellClick(i));
                gameBoard.appendChild(cell);
                cells.push(cell);
            }
            
            // Event Listeners
            resetGameBtn.addEventListener('click', resetGame);
            resetScoresBtn.addEventListener('click', resetScores);
            toggleModeBtn.addEventListener('click', toggleMode);
            
            // Functions
            function handleCellClick(index) {
                if (!gameState.gameActive || gameState.board[index] !== '') return;
                
                // Update board state
                gameState.board[index] = gameState.currentPlayer;
                renderBoard();
                
                // Check for win or draw
                const result = checkResult();
                if (result === 'win') {
                    handleWin();
                } else if (result === 'draw') {
                    handleDraw();
                } else {
                    // Switch player
                    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
                    updateStatus();
                    
                    // Computer's turn if in vs computer mode
                    if (gameState.vsComputer && gameState.currentPlayer === 'O' && gameState.gameActive) {
                        setTimeout(computerMove, 600);
                    }
                }
            }
            
            function computerMove() {
                // Enhanced AI: 
                // 1. Try to win immediately
                // 2. Block player from winning
                // 3. Take center if available
                // 4. Take corners
                // 5. Random move
                
                const emptyCells = gameState.board
                    .map((cell, index) => cell === '' ? index : null)
                    .filter(cell => cell !== null);
                
                if (emptyCells.length === 0) return;
                
                // Try to win
                for (const cell of emptyCells) {
                    gameState.board[cell] = 'O';
                    if (checkResult() === 'win') {
                        handleCellClick(cell);
                        return;
                    }
                    gameState.board[cell] = '';
                }
                
                // Block player from winning
                for (const cell of emptyCells) {
                    gameState.board[cell] = 'X';
                    if (checkResult() === 'win') {
                        gameState.board[cell] = '';
                        handleCellClick(cell);
                        return;
                    }
                    gameState.board[cell] = '';
                }
                
                // Take center if available
                if (gameState.board[4] === '') {
                    handleCellClick(4);
                    return;
                }
                
                // Take corners
                const corners = [0, 2, 6, 8];
                const availableCorners = corners.filter(index => gameState.board[index] === '');
                if (availableCorners.length > 0) {
                    const randomCorner = availableCorners[Math.floor(Math.random() * availableCorners.length)];
                    handleCellClick(randomCorner);
                    return;
                }
                
                // Random move
                const randomIndex = Math.floor(Math.random() * emptyCells.length);
                handleCellClick(emptyCells[randomIndex]);
            }
            
            function checkResult() {
                const winPatterns = [
                    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
                    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
                    [0, 4, 8], [2, 4, 6]             // diagonals
                ];
                
                for (const pattern of winPatterns) {
                    const [a, b, c] = pattern;
                    if (gameState.board[a] && 
                        gameState.board[a] === gameState.board[b] && 
                        gameState.board[a] === gameState.board[c]) {
                        gameState.winningCells = pattern;
                        return 'win';
                    }
                }
                
                return gameState.board.includes('') ? 'continue' : 'draw';
            }
            
            function handleWin() {
                gameState.gameActive = false;
                gameState.scores[gameState.currentPlayer]++;
                updateScores();
                
                // Highlight winning cells
                gameState.winningCells.forEach(index => {
                    cells[index].classList.add('winning-cell');
                });
                
                // Draw win line
                drawWinLine();
                
                // Show confetti
                createConfetti();
                
                // Update status
                statusDisplay.textContent = `Player ${gameState.currentPlayer} Wins!`;
                statusDisplay.classList.add('win');
                
                // Highlight the winning player's score
                highlightScoreCard(gameState.currentPlayer);
            }
            
            function handleDraw() {
                gameState.gameActive = false;
                gameState.scores.draw++;
                updateScores();
                
                // Update status
                statusDisplay.textContent = "It's a Draw!";
                statusDisplay.classList.add('draw');
                
                // Highlight the draw score
                highlightScoreCard('draw');
            }
            
            function drawWinLine() {
                if (gameState.winningCells.length !== 3) return;
                
                const [a, b, c] = gameState.winningCells;
                const boardContainer = document.querySelector('.board-container');
                
                // Get positions of first and last winning cells
                const firstCell = cells[a].getBoundingClientRect();
                const lastCell = cells[c].getBoundingClientRect();
                const boardRect = boardContainer.getBoundingClientRect();
                
                // Calculate the center points relative to the board
                const startX = (firstCell.left + firstCell.right)/2 - boardRect.left;
                const startY = (firstCell.top + firstCell.bottom)/2 - boardRect.top;
                const endX = (lastCell.left + lastCell.right)/2 - boardRect.left;
                const endY = (lastCell.top + lastCell.bottom)/2 - boardRect.top;
                
                // Calculate line length and angle
                const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
                const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;
                
                // Position the line
                winLine.style.width = `${length}px`;
                winLine.style.left = `${startX}px`;
                winLine.style.top = `${startY}px`;
                winLine.style.transform = `rotate(${angle}deg)`;
                
                winLine.style.display = 'block';
            }
            
            function createConfetti() {
                const colors = ['#FF6B6B', '#4ECDC4', '#FFD166', '#FFFFFF', '#F7FFF7'];
                
                for (let i = 0; i < 150; i++) {
                    const confetti = document.createElement('div');
                    confetti.classList.add('confetti');
                    confetti.style.left = `${Math.random() * 100}vw`;
                    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
                    confetti.style.animationDelay = `${Math.random() * 0.5}s`;
                    document.body.appendChild(confetti);
                    
                    // Remove confetti after animation
                    setTimeout(() => {
                        confetti.remove();
                    }, 5000);
                }
            }
            
            function resetGame() {
                gameState.board = Array(9).fill('');
                gameState.currentPlayer = 'X';
                gameState.gameActive = true;
                gameState.winningCells = [];
                
                // Reset UI
                winLine.style.display = 'none';
                cells.forEach(cell => {
                    cell.classList.remove('winning-cell', 'x', 'o');
                });
                
                statusDisplay.classList.remove('win', 'draw');
                statusDisplay.textContent = `Player ${gameState.currentPlayer}'s Turn`;
                statusDisplay.style.background = '';
                
                renderBoard();
            }
            
            function resetScores() {
                gameState.scores = { X: 0, O: 0, draw: 0 };
                updateScores();
                resetGame();
            }
            
            function toggleMode() {
                gameState.vsComputer = !gameState.vsComputer;
                toggleModeBtn.innerHTML = gameState.vsComputer ? 
                    '<i class="fas fa-user-friends"></i> Play vs Human' : 
                    '<i class="fas fa-robot"></i> Play vs Computer';
                resetGame();
            }
            
            function updateStatus() {
                if (!gameState.gameActive) return;
                
                statusDisplay.textContent = gameState.vsComputer && gameState.currentPlayer === 'O' ?
                    "Computer's Turn" : `Player ${gameState.currentPlayer}'s Turn`;
            }
            
            function updateScores() {
                document.getElementById('score-x').textContent = gameState.scores.X;
                document.getElementById('score-o').textContent = gameState.scores.O;
                document.getElementById('score-draw').textContent = gameState.scores.draw;
            }
            
            function highlightScoreCard(player) {
                // Remove active class from all cards
                document.querySelectorAll('.score-card').forEach(card => {
                    card.classList.remove('active');
                });
                
                // Add active class to the winner's card
                const card = document.getElementById(`score-${player.toLowerCase()}-card`);
                if (card) {
                    card.classList.add('active');
                    
                    // Remove highlight after animation
                    setTimeout(() => {
                        card.classList.remove('active');
                    }, 3000);
                }
            }
            
            function renderBoard() {
                gameState.board.forEach((value, index) => {
                    if (value === '') {
                        cells[index].classList.remove('x', 'o');
                    } else {
                        cells[index].classList.add(value.toLowerCase());
                    }
                });
            }
            
            // Initialize the game
            updateScores();
        });