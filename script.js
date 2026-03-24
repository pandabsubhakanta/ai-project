// Tic Tac Toe game with 2-player and AI (Minimax) modes

const boardElement = document.getElementById('board');
const playerTurnText = document.getElementById('currentPlayerText');
const messageText = document.getElementById('message');
const aiThinkingText = document.getElementById('aiThinking');
const restartBtn = document.getElementById('restartBtn');
const twoPlayerBtn = document.getElementById('twoPlayerBtn');
const aiBtn = document.getElementById('aiBtn');
const easyBtn = document.getElementById('easyBtn');
const mediumBtn = document.getElementById('mediumBtn');
const hardBtn = document.getElementById('hardBtn');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreDraw = document.getElementById('scoreDraw');

let difficulty = 'hard';
let board = Array(9).fill('');
let currentPlayer = 'X';
let isGameOver = false;
let gameMode = '2player';
let scores = { X: 0, O: 0, draw: 0 };

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function playSound(type) {
  if (!soundToggle.checked) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let duration = 0.05;
    let frequency = 350;

    if (type === 'move') frequency = 440;
    else if (type === 'win') frequency = 880;
    else if (type === 'draw') frequency = 220;

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Fallback: do nothing if audio is blocked by browser policy
  }
}

function updateStatus() {
  playerTurnText.textContent = currentPlayer;
  if (!isGameOver) {
    messageText.textContent = `Current turn: ${currentPlayer}`;
  }
}

function setMessage(msg) {
  messageText.textContent = msg;
}

function switchMode(mode) {
  gameMode = mode;
  twoPlayerBtn.classList.toggle('active', mode === '2player');
  aiBtn.classList.toggle('active', mode === 'ai');
  document.getElementById('difficultyControls').classList.toggle('hidden', mode !== 'ai');

  if (mode === 'ai') {
    setDifficulty(difficulty); // keep previous difficulty
  }

  resetGame();
}

function setDifficulty(diff) {
  difficulty = diff;
  easyBtn.classList.toggle('active', diff === 'easy');
  mediumBtn.classList.toggle('active', diff === 'medium');
  hardBtn.classList.toggle('active', diff === 'hard');
}

function setupBoard() {
  boardElement.innerHTML = '';

  board.forEach((cell, index) => {
    const cellElement = document.createElement('div');
    cellElement.classList.add('cell');
    cellElement.dataset.index = index;
    cellElement.textContent = cell;

    if (cell) {
      cellElement.classList.add('filled', cell.toLowerCase());
    }

    cellElement.addEventListener('click', () => handleCellClick(index));
    boardElement.appendChild(cellElement);
  });

  updateStatus();
}

function handleCellClick(index) {
  if (isGameOver || board[index] !== '') return;

  board[index] = currentPlayer;
  updateBoardCells();
  playSound('move');

  const result = checkWinner(board);
  if (result.winner) {
    highlightWinningCells(result.combo);
  }
  if (result.winner || checkDraw(board)) {
    endGame(result.winner);
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();

  if (gameMode === 'ai' && currentPlayer === 'O' && !isGameOver) {
    aiThinkingText.classList.remove('hidden');
    setTimeout(aiMove, 250);
  }
}

function updateBoardCells() {
  const cells = document.querySelectorAll('.cell');
  cells.forEach((cellEl, idx) => {
    const mark = board[idx];
    cellEl.textContent = mark;
    cellEl.classList.toggle('filled', Boolean(mark));
    cellEl.classList.toggle('x', mark === 'X');
    cellEl.classList.toggle('o', mark === 'O');
  });
}

function checkWinner(boardState) {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      return { winner: boardState[a], combo };
    }
  }
  return { winner: null, combo: null };
}

function highlightWinningCells(cells) {
  const cellEls = document.querySelectorAll('.cell');
  cells.forEach(idx => cellEls[idx].classList.add('win'));
}

function checkDraw(boardState) {
  return boardState.every(cell => cell !== '');
}

function endGame(winner) {
  isGameOver = true;
  aiThinkingText.classList.add('hidden');

  if (winner) {
    if (gameMode === 'ai') {
      if (winner === 'X') {
        setMessage('You win! X has 3 in a row.');
      } else {
        setMessage('You lose! O wins with 3 in a row.');
      }
    } else {
      setMessage(`${winner} wins! ${winner} has 3 in a row.`);
    }
    scores[winner] += 1;
    playSound('win');
  } else {
    setMessage('It\'s a draw! No three in a row.');
    scores.draw += 1;
    playSound('draw');
  }

  updateScoreboard();
}

function updateScoreboard() {
  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreDraw.textContent = scores.draw;
}

function resetGame() {
  board = Array(9).fill('');
  currentPlayer = 'X';
  isGameOver = false;
  aiThinkingText.classList.add('hidden');
  setMessage('');
  setupBoard();
  updateStatus();
}

function getRandomMove() {
  const emptyCells = board
    .map((val, idx) => (val === '' ? idx : null))
    .filter(idx => idx !== null);
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function aiMove() {
  if (isGameOver) return;

  let moveIndex;

  if (difficulty === 'easy') {
    moveIndex = getRandomMove();
  } else if (difficulty === 'medium') {
    if (Math.random() < 0.5) {
      moveIndex = getRandomMove();
    } else {
      moveIndex = minimax(board, 'O').index;
    }
  } else {
    moveIndex = minimax(board, 'O').index;
  }

  if (moveIndex === undefined || moveIndex === null) {
    moveIndex = getRandomMove();
  }

  board[moveIndex] = 'O';
  currentPlayer = 'X';
  updateBoardCells();
  playSound('move');

  const result = checkWinner(board);
  if (result.winner || checkDraw(board)) {
    highlightWinningCells(result.combo || []);
    endGame(result.winner);
  } else {
    aiThinkingText.classList.add('hidden');
    updateStatus();
  }
}

function minimax(newBoard, player) {
  const availSpots = newBoard
    .map((val, idx) => (val === '' ? idx : null))
    .filter(idx => idx !== null);

  const result = checkWinner(newBoard);
  if (result.winner === 'O') return { score: 10 };
  if (result.winner === 'X') return { score: -10 };
  if (availSpots.length === 0) return { score: 0 };

  const moves = [];

  for (const idx of availSpots) {
    const move = { index: idx };
    newBoard[idx] = player;

    if (player === 'O') {
      const next = minimax(newBoard, 'X');
      move.score = next.score;
    } else {
      const next = minimax(newBoard, 'O');
      move.score = next.score;
    }

    newBoard[idx] = '';
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let bestScore = -Infinity;
    for (const mv of moves) {
      if (mv.score > bestScore) {
        bestScore = mv.score;
        bestMove = mv;
      }
    }
  } else {
    let bestScore = Infinity;
    for (const mv of moves) {
      if (mv.score < bestScore) {
        bestScore = mv.score;
        bestMove = mv;
      }
    }
  }

  return bestMove;
}

// Events
restartBtn.addEventListener('click', resetGame);
twoPlayerBtn.addEventListener('click', () => switchMode('2player'));
aiBtn.addEventListener('click', () => switchMode('ai'));
easyBtn.addEventListener('click', () => setDifficulty('easy'));
mediumBtn.addEventListener('click', () => setDifficulty('medium'));
hardBtn.addEventListener('click', () => setDifficulty('hard'));

setupBoard();
