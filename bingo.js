const BingoGame = {
    words: [],
    currentCard: [],
    calledWords: [],
    selectedCells: [],
    currentCall: null,
    isBingo: false,

    init(words) {
        this.words = words;
        this.startNewGame();
    },

    startNewGame() {
        this.selectedCells = [];
        this.calledWords = [];
        this.currentCall = null;
        this.isBingo = false;
        this.generateCard();
        this.updateBoard();
        this.updateFeedback('');
        document.getElementById('call-word').textContent = '-';
        document.getElementById('call-translation').textContent = 'Click "Next Word" to start';
    },

    generateCard() {
        // Shuffle words and take 25 for the card (5x5)
        const shuffled = [...this.words].sort(() => Math.random() - 0.5);
        this.currentCard = [];
        
        for (let i = 0; i < 25; i++) {
            if (i < shuffled.length) {
                this.currentCard.push(shuffled[i]);
            } else {
                // If there aren't enough words, repeat randomly
                this.currentCard.push(shuffled[Math.floor(Math.random() * shuffled.length)]);
            }
        }
    },

    callNext() {
        if (this.isBingo) {
            this.updateFeedback('You already have Bingo! Start a new game.', 'success');
            return;
        }

        // Filter words that haven't been called yet
        const availableWords = this.words.filter(word => 
            !this.calledWords.some(called => 
                called.spanish === word.spanish && called.english === word.english
            )
        );

        if (availableWords.length === 0) {
            this.updateFeedback('All words have been called!', 'error');
            return;
        }

        // Select random word
        const randomWord = availableWords[Math.floor(Math.random() * availableWords.length)];
        
        // Decide whether to show Spanish or English
        const showSpanish = Math.random() > 0.5;
        
        this.currentCall = {
            word: showSpanish ? randomWord.spanish : randomWord.english,
            translation: showSpanish ? randomWord.english : randomWord.spanish,
            fullWord: randomWord,
            showSpanish: showSpanish
        };

        this.calledWords.push(randomWord);
        this.updateCallDisplay();
    },

    updateCallDisplay() {
        if (!this.currentCall) return;

        document.getElementById('call-word').textContent = this.currentCall.word.toUpperCase();
        document.getElementById('call-translation').textContent = 
            `Translate to: ${this.currentCall.translation}`;
    },

    updateBoard() {
        const board = document.getElementById('bingo-board');
        board.innerHTML = '';

        this.currentCard.forEach((word, index) => {
            const cell = document.createElement('div');
            cell.className = 'bingo-cell';
            cell.textContent = word.spanish;
            cell.dataset.index = index;
            cell.dataset.word = JSON.stringify(word);
            
            // Check if it's selected
            const selectedCell = this.selectedCells.find(sc => sc.index === index);
            if (selectedCell) {
                cell.classList.add(selectedCell.correct ? 'correct' : 'incorrect');
            }

            cell.addEventListener('click', () => this.selectCell(index));
            board.appendChild(cell);
        });
    },

    selectCell(index) {
        if (this.isBingo) return;
        if (!this.currentCall) {
            this.updateFeedback('You must first call a word using "Next Word"', 'error');
            return;
        }

        const word = this.currentCard[index];
        const isCorrect = (
            (this.currentCall.showSpanish && word.english === this.currentCall.translation) ||
            (!this.currentCall.showSpanish && word.spanish === this.currentCall.translation)
        );

        // Check if already selected
        const existingIndex = this.selectedCells.findIndex(sc => sc.index === index);
        if (existingIndex !== -1) {
            // Deselect
            this.selectedCells.splice(existingIndex, 1);
            this.updateFeedback('');
        } else {
            // Select
            this.selectedCells.push({ index, correct: isCorrect, word });
            
            // Show immediate feedback
            if (isCorrect) {
                this.updateFeedback(`Correct! "${word.spanish}" = "${word.english}"`, 'success');
            } else {
                this.updateFeedback(
                    `Incorrect. You chose "${word.spanish}" but the correct answer is "${this.currentCall.translation}"`, 
                    'error'
                );
            }
        }

        this.updateBoard();
        this.checkBingo();
    },

    checkBingo() {
        if (this.selectedCells.length < 5) return;

        // Check horizontal lines
        for (let row = 0; row < 5; row++) {
            const rowCells = [];
            for (let col = 0; col < 5; col++) {
                const index = row * 5 + col;
                if (this.selectedCells.some(sc => sc.index === index)) {
                    rowCells.push(index);
                }
            }
            if (rowCells.length === 5) {
                this.winBingo('horizontal');
                return;
            }
        }

        // Check vertical lines
        for (let col = 0; col < 5; col++) {
            const colCells = [];
            for (let row = 0; row < 5; row++) {
                const index = row * 5 + col;
                if (this.selectedCells.some(sc => sc.index === index)) {
                    colCells.push(index);
                }
            }
            if (colCells.length === 5) {
                this.winBingo('vertical');
                return;
            }
        }

        // Check main diagonal
        const diag1 = [0, 6, 12, 18, 24];
        if (diag1.every(index => this.selectedCells.some(sc => sc.index === index))) {
            this.winBingo('diagonal');
            return;
        }

        // Check secondary diagonal
        const diag2 = [4, 8, 12, 16, 20];
        if (diag2.every(index => this.selectedCells.some(sc => sc.index === index))) {
            this.winBingo('diagonal');
            return;
        }
    },

    winBingo(type) {
        if (this.isBingo) return;
        
        this.isBingo = true;
        const correctCount = this.selectedCells.filter(sc => sc.correct).length;
        const totalCount = this.selectedCells.length;
        
        this.updateFeedback(
            `BINGO! You completed a ${type} line. You have ${correctCount} correct out of ${totalCount} selected.`,
            'success'
        );
    },

    updateFeedback(message, type = '') {
        const feedback = document.getElementById('bingo-feedback');
        feedback.textContent = message;
        feedback.className = 'bingo-feedback';
        if (type) {
            feedback.classList.add(type);
        }
    }
};

