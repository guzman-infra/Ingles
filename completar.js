const CompletarGame = {
    frases: [],
    currentSentence: null,
    selectedWords: [],
    blanks: [],

    init(frases) {
        this.frases = frases;
        this.nextSentence();
    },

    nextSentence() {
        // Select random sentence
        const randomIndex = Math.floor(Math.random() * this.frases.length);
        this.currentSentence = { ...this.frases[randomIndex] };
        
        // Shuffle available words
        this.currentSentence.palabras = [...this.currentSentence.palabras].sort(() => Math.random() - 0.5);
        
        this.selectedWords = [];
        this.blanks = [];
        this.render();
    },

    render() {
        this.renderWordsBank();
        this.renderSentence();
        this.updateFeedback('');
    },

    renderWordsBank() {
        const container = document.getElementById('words-container');
        container.innerHTML = '';

        this.currentSentence.palabras.forEach((word, index) => {
            const wordItem = document.createElement('div');
            wordItem.className = 'word-item';
            wordItem.textContent = word;
            wordItem.dataset.word = word;
            wordItem.dataset.index = index;
            wordItem.draggable = true;
            
            // Check if word is already used
            const wordUsed = this.selectedWords.some(sw => sw.word === word && sw.used);
            if (wordUsed) {
                wordItem.classList.add('used');
                wordItem.draggable = false;
            }

            // Drag events
            wordItem.addEventListener('dragstart', (e) => {
                if (wordItem.classList.contains('used')) {
                    e.preventDefault();
                    return;
                }
                e.dataTransfer.setData('text/plain', word);
                e.dataTransfer.setData('index', index);
            });

            // Click alternative event
            wordItem.addEventListener('click', () => {
                if (!wordItem.classList.contains('used')) {
                    this.selectWordForBlank(word);
                }
            });

            container.appendChild(wordItem);
        });
    },

    renderSentence() {
        const display = document.getElementById('sentence-display');
        display.innerHTML = '';

        const parts = this.currentSentence.frase.split('___');
        this.blanks = [];

        parts.forEach((part, index) => {
            // Agregar texto
            if (part.trim()) {
                const textSpan = document.createElement('span');
                textSpan.className = 'sentence-word';
                textSpan.textContent = part;
                display.appendChild(textSpan);
            }

            // Agregar espacio en blanco (excepto después del último texto)
            if (index < parts.length - 1) {
                const blank = document.createElement('div');
                blank.className = 'sentence-blank';
                blank.dataset.blankIndex = this.blanks.length;
                
                // Verificar si hay palabra seleccionada para este blank
                const selectedWord = this.selectedWords.find(sw => sw.blankIndex === this.blanks.length);
                if (selectedWord) {
                    blank.classList.add('filled');
                    blank.textContent = selectedWord.word;
                }

                // Eventos de drag and drop
                blank.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    blank.classList.add('drag-over');
                });

                blank.addEventListener('dragleave', () => {
                    blank.classList.remove('drag-over');
                });

                blank.addEventListener('drop', (e) => {
                    e.preventDefault();
                    blank.classList.remove('drag-over');
                    const word = e.dataTransfer.getData('text/plain');
                    const blankIndex = parseInt(blank.dataset.blankIndex);
                    this.fillBlank(blankIndex, word);
                });

                // Click to select word
                blank.addEventListener('click', () => {
                    const blankIndex = parseInt(blank.dataset.blankIndex);
                    this.selectWordForBlank(null, blankIndex);
                });

                display.appendChild(blank);
                this.blanks.push(blank);
            }
        });
    },

    selectWordForBlank(word, blankIndex = null) {
        // If blankIndex is not specified, find the first empty one
        if (blankIndex === null) {
            blankIndex = this.blanks.findIndex((blank, idx) => 
                !this.selectedWords.some(sw => sw.blankIndex === idx)
            );
        }

        if (blankIndex === -1) {
            this.updateFeedback('All spaces are filled. Check your answer or start a new sentence.', 'error');
            return;
        }

        // If word is provided, use it; otherwise, show selection
        if (word) {
            this.fillBlank(blankIndex, word);
        } else {
            // Show available words to select
            const availableWords = this.currentSentence.palabras.filter(w => 
                !this.selectedWords.some(sw => sw.word === w && sw.used)
            );
            
            if (availableWords.length > 0) {
                // Use the first available word
                this.fillBlank(blankIndex, availableWords[0]);
            }
        }
    },

    fillBlank(blankIndex, word) {
        // Check if word is already used
        const wordUsed = this.selectedWords.some(sw => sw.word === word && sw.used);
        if (wordUsed) {
            this.updateFeedback('This word is already used.', 'error');
            return;
        }

        // Remove previous word from this blank if it exists
        const existingIndex = this.selectedWords.findIndex(sw => sw.blankIndex === blankIndex);
        if (existingIndex !== -1) {
            // Free the previous word
            const prevWord = this.selectedWords[existingIndex].word;
            this.selectedWords.splice(existingIndex, 1);
        }

        // Add new word
        this.selectedWords.push({ blankIndex, word, used: true });
        
        // Sort by blankIndex
        this.selectedWords.sort((a, b) => a.blankIndex - b.blankIndex);

        this.render();
    },

    checkAnswer() {
        if (this.selectedWords.length !== this.currentSentence.respuesta.length) {
            this.updateFeedback('Please complete all spaces before checking.', 'error');
            return;
        }

        const userAnswer = this.selectedWords.map(sw => sw.word.toLowerCase().trim());
        const correctAnswer = this.currentSentence.respuesta.map(r => r.toLowerCase().trim());

        const isCorrect = userAnswer.every((word, index) => word === correctAnswer[index]);

        if (isCorrect) {
            this.updateFeedback('Correct! You have completed the sentence correctly.', 'correct');
        } else {
            const correctStr = this.currentSentence.respuesta.join(', ');
            this.updateFeedback(`Incorrect. The correct answer is: ${correctStr}`, 'incorrect');
        }
    },

    updateFeedback(message, type = '') {
        const feedback = document.getElementById('sentence-feedback');
        feedback.textContent = message;
        feedback.className = 'sentence-feedback';
        if (type) {
            feedback.classList.add(type);
        }
    }
};

