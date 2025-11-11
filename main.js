// Global variables
let gameData = null;

// Load game data
async function loadGameData() {
    try {
        const response = await fetch('data.json');
        gameData = await response.json();
    } catch (error) {
        console.error('Error loading data:', error);
        alert('Error loading game data. Please reload the page.');
    }
}

// Navigation between screens
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function showMainMenu() {
    showScreen('main-menu');
}

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
    await loadGameData();
    
    // Configure main menu buttons
    document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('click', () => {
            const game = card.getAttribute('data-game');
            switch(game) {
                case 'bingo':
                    showScreen('bingo-screen');
                    if (gameData) BingoGame.init(gameData.bingo);
                    break;
                case 'completar':
                    showScreen('completar-screen');
                    if (gameData) CompletarGame.init(gameData.frases);
                    break;
                case 'sopa':
                    showScreen('sopa-screen');
                    if (gameData) SopaGame.init(gameData.sopa);
                    break;
            }
        });
    });
});

