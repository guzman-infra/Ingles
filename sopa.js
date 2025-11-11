const SopaGame = {
    wordSets: [],
    currentSet: null,
    grid: [],
    gridSize: 15,
    words: [],
    foundWords: [],
    selectedCells: [],
    isSelecting: false,
    startCell: null,

    init(wordSets) {
        this.wordSets = wordSets;
        this.startNewGame();
    },

    startNewGame() {
        // Select random word set
        const randomIndex = Math.floor(Math.random() * this.wordSets.length);
        this.currentSet = { ...this.wordSets[randomIndex] };
        this.words = [...this.currentSet.palabras];
        this.foundWords = [];
        this.selectedCells = [];
        this.isSelecting = false;
        this.startCell = null;
        
        this.generateGrid();
        this.renderGrid();
        this.renderWordsList();
        this.updateFeedback('');
    },

    generateGrid() {
        // Initialize empty grid
        this.grid = Array(this.gridSize).fill(null).map(() => 
            Array(this.gridSize).fill('')
        );

        // Place words in the grid
        const placedWords = [];
        const directions = [
            { dx: 1, dy: 0 },   // Horizontal
            { dx: 0, dy: 1 },   // Vertical
            { dx: 1, dy: 1 },   // Diagonal
            { dx: 1, dy: -1 }   // Reverse diagonal
        ];

        this.words.forEach(word => {
            let placed = false;
            let attempts = 0;
            const wordUpper = word.toUpperCase();

            while (!placed && attempts < 100) {
                attempts++;
                
                // Select random direction
                const dir = directions[Math.floor(Math.random() * directions.length)];
                
                // Select random starting position
                const maxRow = this.gridSize - (dir.dy === 1 ? wordUpper.length - 1 : 
                              dir.dy === -1 ? wordUpper.length - 1 : 0);
                const maxCol = this.gridSize - (dir.dx === 1 ? wordUpper.length - 1 : 0);
                
                const startRow = Math.floor(Math.random() * Math.max(1, maxRow));
                const startCol = Math.floor(Math.random() * Math.max(1, maxCol));

                // Check if it can be placed
                let canPlace = true;
                for (let i = 0; i < wordUpper.length; i++) {
                    const row = startRow + dir.dy * i;
                    const col = startCol + dir.dx * i;
                    
                    if (row < 0 || row >= this.gridSize || col < 0 || col >= this.gridSize) {
                        canPlace = false;
                        break;
                    }
                    
                    const cell = this.grid[row][col];
                    if (cell !== '' && cell !== wordUpper[i]) {
                        canPlace = false;
                        break;
                    }
                }

                if (canPlace) {
                    // Place word
                    for (let i = 0; i < wordUpper.length; i++) {
                        const row = startRow + dir.dy * i;
                        const col = startCol + dir.dx * i;
                        this.grid[row][col] = wordUpper[i];
                    }
                    
                    placedWords.push({
                        word: wordUpper,
                        startRow,
                        startCol,
                        direction: dir
                    });
                    placed = true;
                }
            }
        });

        // Fill empty spaces with random letters
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === '') {
                    this.grid[row][col] = letters[Math.floor(Math.random() * letters.length)];
                }
            }
        }
    },

    renderGrid() {
        const gridElement = document.getElementById('sopa-grid');
        gridElement.innerHTML = '';
        gridElement.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'sopa-cell';
                cell.textContent = this.grid[row][col];
                cell.dataset.row = row;
                cell.dataset.col = col;

                // Check if it's in a found word
                const isFound = this.isCellInFoundWord(row, col);
                if (isFound) {
                    cell.classList.add('found');
                }

                // Mouse events
                cell.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    this.startSelection(row, col);
                });

                cell.addEventListener('mouseenter', () => {
                    if (this.isSelecting) {
                        this.updateSelection(row, col);
                    }
                });

                cell.addEventListener('mouseup', () => {
                    this.endSelection();
                });

                // Touch events for mobile
                cell.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    this.startSelection(row, col);
                });

                cell.addEventListener('touchmove', (e) => {
                    e.preventDefault();
                    const touch = e.touches[0];
                    const element = document.elementFromPoint(touch.clientX, touch.clientY);
                    if (element && element.dataset.row && element.dataset.col) {
                        this.updateSelection(parseInt(element.dataset.row), parseInt(element.dataset.col));
                    }
                });

                cell.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    this.endSelection();
                });

                gridElement.appendChild(cell);
            }
        }
    },

    startSelection(row, col) {
        this.isSelecting = true;
        this.startCell = { row, col };
        this.selectedCells = [{ row, col }];
        this.updateGridDisplay();
    },

    updateSelection(row, col) {
        if (!this.isSelecting || !this.startCell) return;

        // Calculate all cells between startCell and current cell
        const dx = row - this.startCell.row;
        const dy = col - this.startCell.col;
        
        // Determine direction
        let dirX = 0, dirY = 0;
        if (Math.abs(dx) >= Math.abs(dy)) {
            dirX = dx > 0 ? 1 : -1;
        } else {
            dirY = dy > 0 ? 1 : -1;
        }

        // If diagonal
        if (Math.abs(dx) === Math.abs(dy) && dx !== 0) {
            dirX = dx > 0 ? 1 : -1;
            dirY = dy > 0 ? 1 : -1;
        }

        this.selectedCells = [];
        const maxDist = Math.max(Math.abs(dx), Math.abs(dy));
        
        for (let i = 0; i <= maxDist; i++) {
            const r = this.startCell.row + dirX * i;
            const c = this.startCell.col + dirY * i;
            if (r >= 0 && r < this.gridSize && c >= 0 && c < this.gridSize) {
                this.selectedCells.push({ row: r, col: c });
            }
        }

        this.updateGridDisplay();
    },

    endSelection() {
        if (!this.isSelecting) return;
        
        this.isSelecting = false;
        
        if (this.selectedCells.length > 0) {
            this.checkWord();
        }
        
        this.selectedCells = [];
        this.startCell = null;
        this.updateGridDisplay();
    },

    updateGridDisplay() {
        const cells = document.querySelectorAll('.sopa-cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            cell.classList.remove('selected');
            
            if (this.selectedCells.some(sc => sc.row === row && sc.col === col)) {
                cell.classList.add('selected');
            }
        });
    },

    checkWord() {
        if (this.selectedCells.length < 2) return;

        // Build word from selected cells
        const selectedWord = this.selectedCells
            .map(sc => this.grid[sc.row][sc.col])
            .join('');

        // Check normal word
        const foundIndex = this.words.findIndex(w => 
            w.toUpperCase() === selectedWord || 
            w.toUpperCase() === selectedWord.split('').reverse().join('')
        );

        if (foundIndex !== -1) {
            const word = this.words[foundIndex].toUpperCase();
            if (!this.foundWords.includes(word)) {
                this.foundWords.push(word);
                this.markWordAsFound(word);
                this.updateFeedback(`You found "${word}"!`);
                this.renderWordsList();
                
                if (this.foundWords.length === this.words.length) {
                    this.updateFeedback('Congratulations! You found all the words.', 'success');
                }
            }
        } else {
            this.updateFeedback('That is not a word from the list.');
        }
    },

    markWordAsFound(word) {
        // Find all positions of the word in the grid
        const wordUpper = word.toUpperCase();
        const wordReversed = wordUpper.split('').reverse().join('');

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                // Check all directions
                const directions = [
                    { dx: 1, dy: 0 },
                    { dx: 0, dy: 1 },
                    { dx: 1, dy: 1 },
                    { dx: 1, dy: -1 }
                ];

                directions.forEach(dir => {
                    let match = true;
                    const cells = [];

                    for (let i = 0; i < wordUpper.length; i++) {
                        const r = row + dir.dy * i;
                        const c = col + dir.dx * i;

                        if (r < 0 || r >= this.gridSize || c < 0 || c >= this.gridSize) {
                            match = false;
                            break;
                        }

                        cells.push({ row: r, col: c });
                        
                        const cellLetter = this.grid[r][c];
                        if (cellLetter !== wordUpper[i] && cellLetter !== wordReversed[i]) {
                            match = false;
                            break;
                        }
                    }

                    if (match) {
                        // Mark all cells as found
                        cells.forEach(cell => {
                            const cellElement = document.querySelector(
                                `.sopa-cell[data-row="${cell.row}"][data-col="${cell.col}"]`
                            );
                            if (cellElement) {
                                cellElement.classList.add('found');
                            }
                        });
                    }
                });
            }
        }
    },

    isCellInFoundWord(row, col) {
        // Check if this cell is in any found word
        for (const word of this.foundWords) {
            const wordUpper = word.toUpperCase();
            const directions = [
                { dx: 1, dy: 0 },
                { dx: 0, dy: 1 },
                { dx: 1, dy: 1 },
                { dx: 1, dy: -1 }
            ];

            for (let r = 0; r < this.gridSize; r++) {
                for (let c = 0; c < this.gridSize; c++) {
                    directions.forEach(dir => {
                        for (let i = 0; i < wordUpper.length; i++) {
                            const checkRow = r + dir.dy * i;
                            const checkCol = c + dir.dx * i;

                            if (checkRow === row && checkCol === col && 
                                checkRow >= 0 && checkRow < this.gridSize &&
                                checkCol >= 0 && checkCol < this.gridSize) {
                                const cellLetter = this.grid[checkRow][checkCol];
                                if (cellLetter === wordUpper[i] || 
                                    cellLetter === wordUpper.split('').reverse().join('')[i]) {
                                    return true;
                                }
                            }
                        }
                    });
                }
            }
        }
        return false;
    },

    renderWordsList() {
        const list = document.getElementById('words-list');
        list.innerHTML = '';

        this.words.forEach(word => {
            const li = document.createElement('li');
            li.textContent = word;
            
            if (this.foundWords.includes(word.toUpperCase())) {
                li.classList.add('found');
            }
            
            list.appendChild(li);
        });
    },

    updateFeedback(message, type = '') {
        const feedback = document.getElementById('sopa-feedback');
        feedback.textContent = message;
        feedback.className = 'sopa-feedback';
        if (type) {
            feedback.classList.add(type);
        }
    }
};

