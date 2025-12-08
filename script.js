
// options : PVC [player v/s computer] or PVP [player v/s player]
let gameMode = null;
 // adding event listeners to game type 
document.querySelector("#pvpBtn").addEventListener("click", () => {
    gameMode = "PVP";
    restartGame();
});

document.querySelector("#pvcBtn").addEventListener("click", () => {
    gameMode = "PVC";
    restartGame();
});

// Add active mode highlighted all time
const pvpBtn = document.querySelector("#pvpBtn");
const pvcBtn = document.querySelector("#pvcBtn");

pvpBtn.addEventListener("click", () => {
    gameMode = "PVP";
    pvpBtn.classList.add("active");
    pvcBtn.classList.remove("active");
    restartGame();
});

pvcBtn.addEventListener("click", () => {
    gameMode = "PVC";
    pvcBtn.classList.add("active");
    pvpBtn.classList.remove("active");
    restartGame();
});


const cells = document.querySelectorAll('.cell')
const titleHeader = document.querySelector('#titleHeader')
const xPlayerDisplay = document.querySelector('#xPlayerDisplay')
const oPlayerDisplay = document.querySelector('#oPlayerDisplay')
const restartBtn = document.querySelector('#restartBtn')

// New Score Variables and DOM elements
let xScore = 0;
let oScore = 0;
let drawScore = 0;

const xScoreValue = document.querySelector('#xScoreValue');
const oScoreValue = document.querySelector('#oScoreValue');
const drawScoreValue = document.querySelector('#drawScoreValue');

// Initialise variables for the game

let Player = 'X'
let isPauseGame = false;
let isGameStart = false;

//Array of win conditions
 
const inputCells = ['','','',
                    '','','',
                    '','','']

// Array of win condition 
const winConditions = [
    [0,1,2] , [3,4,5] , [6,7,8] ,// Rows
    [0,3,6] , [1,4,7] , [2,5,8] ,// columns
    [0,4,8] , [2,4,6] // diagonals
]

// Add click event listener to each cell
cells.forEach((cell , index) => {
    cell.addEventListener('click', () => tapCell(cell, index))
})

function tapCell(cell , index){

//  Prevent playing until game mode is chosen
    if (gameMode === null) {
        titleHeader.textContent = " Hello Player , Please Select Game Mode First!!!!";
        return;
    }

    // Ensure cell is empty and game is not paused
if(cell.textContent == '' &&
    !isPauseGame
){
    isGameStart = true
    updateCell(cell , index)
// do a random pick if there are no results
if(!checkWinner()){

    // if game is between player and player
    changePlayer()

    // if game is between computer and palyer
     if (gameMode === "PVC") {  
        // we have to remove below code because it make computer as a weak player
       // randomPick(); // Only computer plays
       // computer hard level player
       aiMove();
    }

}
}    
}

function updateCell(cell, index){
    cell.textContent = Player
    inputCells[index] = Player
    cell.style.color = (Player == 'X') ? '#1892EA' : '#A737FF'
}

function changePlayer() {
     Player = (Player == 'X') ? 'O' : 'X'
}

// for low level computer player
/*
function randomPick() {
    // pause the game to allow computer to pick
    isPauseGame = true

    setTimeout(() => {
        let randomIndex
        do {
            // Pick a random index
            randomIndex =  Math.floor(Math.random() * inputCells.length)
        }while(
            // ensure the choosen cell is empty 
            inputCells[randomIndex] != ''
        )

        // update cell with computer move
        updateCell(cells[randomIndex], randomIndex ,Player )
        // Check if computer won
        if(!checkWinner()){
            changePlayer()
            //switch back to human player
            isPauseGame = false
            return
        }
        Player = (Player == 'X') ? 'O' : 'X'
    },1000) //  Delay of 1 second
}
*/
// for stronger AI --- Minimax function is deployed
// Define scores for the Minimax algorithm
const scores = {
    // These values are relative to the AI (the maximizing player)
    win: 10,
    lose: -10,
    draw: 0
};

// Function to check the winner state for a *hypothetical* board array
function checkBoardState(board) {
    // Check win conditions
    for (const [a, b, c] of winConditions) {
        if (board[a] != '' && board[a] == board[b] && board[a] == board[c]) {
            return board[a]; // Returns 'X' or 'O' (the winner)
        }
    }

    // Check for a draw
    if (board.every(cell => cell != '')) {
        return 'draw';
    }

    return null; // Game is still going
}

// The Minimax Algorithm
function minimax(board, depth, isMaximizing) {
    let result = checkBoardState(board);
    
    // Base Case: If the game has ended
    if (result !== null) {
        if (result === 'draw') return scores.draw;
        
        // Score is calculated relative to the AI (the global 'Player' when aiMove starts)
        return (result === Player ? scores.win : scores.lose) - depth; 
    }

    // If it is the AI's turn (Maximizing)
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = Player; 
                let score = minimax(board, depth + 1, false); 
                board[i] = ""; 
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } 
    // If it is the Human's turn (Minimizing)
    else {
        let bestScore = Infinity;
        let opponent = (Player === 'X') ? 'O' : 'X';
        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = opponent; 
                let score = minimax(board, depth + 1, true); 
                board[i] = ""; 
                bestScore = Math.min(score, bestScore);
            }
            // Optional: You can add Alpha-Beta Pruning here for speed optimization
        }
        return bestScore;
    }
}
// End of new Minimax code



// for tough game with computer
function aiMove() {
    // this is because ki player computer ke sochte waqt fill na kar ske
    isPauseGame = true;

    setTimeout(() => {
        let bestScore = -Infinity;
        let bestMove;

        for (let i = 0; i < inputCells.length; i++) {
            if (inputCells[i] === "") {
                // assumes that AI plays then what happen
                inputCells[i] = Player;
                //below line code evaluate what happen by this step 
                //wheather AI win , loose , draw
                let score = minimax(inputCells, 0, false);
               // make board again like as it before that step
                inputCells[i] = "";
            // AI compares the possibility of all moves then plays
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }

       // Apply the best move
        if (bestMove !== -1) {
             updateCell(cells[bestMove], bestMove);
        }

    // check wheather the game is end or next step
        if (!checkWinner()) {
            changePlayer();
            isPauseGame = false;
            return
        }
    }, 1000);// delay for computer
}
    

function checkWinner(){
    for (const [a, b, c] of winConditions) {
        // check each winning condition 
        if (inputCells[a] == Player &&
            inputCells[b] == Player &&
             inputCells[c] == Player 
        ){
            declareWinner([a, b, c])
                return true
        }
    }
     
    // Check for a draw (if all cells are filled)
    if(inputCells.every(cell => cell !='')){
        declareDraw()
        return true
    }
}



function declareWinner(winningIndices) {
    titleHeader.textContent = `${Player} Win!!`
    isPauseGame = true

// Update score
    if (Player === 'X') {
        xScore++;
        xScoreValue.textContent = xScore;
    } else {
        oScore++;
        oScoreValue.textContent = oScore;
    }

    // Highlight winning cells
    winningIndices.forEach((index) => 
    cells[index].style.background = '#2A2343'
)

restartBtn.style.visibility = 'visible'

}

function declareDraw(){
    titleHeader.textContent ='Draw!!'
    isPauseGame = true

// Update score
    drawScore++;
    drawScoreValue.textContent = drawScore;

    restartBtn.style.visibility = 'visible'
}

function choosePlayer(selectedPlayer) {
    // ensure the game hasn't started
    if(!isGameStart){
        // override the selected palyer value
        Player = selectedPlayer
        if(Player == 'X'){
        xPlayerDisplay.classList.add('Player-active')
        oPlayerDisplay.classList.remove('Player-active')
    } else{
        // highLight O Display
         xPlayerDisplay.classList.remove('Player-active')
        oPlayerDisplay.classList.add('Player-active')
    }
     
}
}

function restartGame()  {
    restartBtn.style.visibility = 'hidden'
    inputCells.fill('')
    cells.forEach(cell => {
        cell.textContent = ''
        cell.style.background = ''
        cell.style.color = ''
    })
    Player = 'X'
    isPauseGame = false;
    isGameStart = false;
    titleHeader.textContent = 'Choose'

// In PVP mode, you don’t need to choose X or O
if(gameMode === "PVP") {
    xPlayerDisplay.style.opacity = 0.4;
    oPlayerDisplay.style.opacity = 0.4;
} else {
   xPlayerDisplay.style.opacity = 1;
   oPlayerDisplay.style.opacity = 1;
}

}

// event added with reatart
restartBtn.addEventListener('click', restartGame)






















