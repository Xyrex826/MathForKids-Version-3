const num1Text = document.getElementById("num1");
const num2Text = document.getElementById("num2");
const operatorText = document.getElementById("operation");

const answerInput = document.getElementById("answer_input");

const setupModalOverlay = document.getElementById("setupModalOverlay");
const playerNameInput = document.getElementById("playerNameInput");
const operatorOptions = document.getElementById("operatorOptions");
const difficultyOptions = document.getElementById("difficultyOptions");
const timeOptions = document.getElementById("timeOptions");
const startGameBtn = document.getElementById("startGameBtn");

const feedbackMessage = document.getElementById("feedbackMessage");
const hintBtn = document.getElementById("hintBtn");

const leaderboardModalOverlay = document.getElementById("leaderboardModalOverlay");
const leaderboardList = document.getElementById("leaderboardList");
const clearLeaderboardBtn = document.getElementById("clearLeaderboardBtn");
const closeLeaderboardBtn = document.getElementById("closeLeaderboardBtn");
const viewLeaderboardBtn = document.getElementById("viewLeaderboardBtn");

const optionA = document.getElementById("optionA");
const optionB = document.getElementById("optionB");
const optionC = document.getElementById("optionC");
const optionD = document.getElementById("optionD");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const timerDisplay = document.getElementById("timer");

const modalOverlay = document.getElementById("modalOverlay");
const modalCard = document.getElementById("modalCard");
const modalEmoji = document.getElementById("modalEmoji");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const modalContinueBtn = document.getElementById("modalContinueBtn");

const generateBtn = document.getElementById("generateBtn");
const checkBtn = document.getElementById("checkBtn");

const filterDifficulty = document.getElementById("filterDifficulty");
const filterTime = document.getElementById("filterTime");
const filterOperator = document.getElementById("filterOperator");

const confirmClearModalOverlay = document.getElementById("confirmClearModalOverlay");
const confirmYesBtn = document.getElementById("confirmYesBtn");
const confirmNoBtn = document.getElementById("confirmNoBtn");


let correctAnswer;
let score = 0;
let lives = 3;
let questionsAnswered = 0;
let isGameOver = false;
let isTimeUp = false;

let selectedOperator = null;
let selectedDifficulty = null;
let selectedTime = null;
let playerName = "";

const DIFFICULTY_RANGES = {
    easy:   { max: 5,  label: "Easy" },
    medium: { max: 10, label: "Medium" },
    hard:   { max: 20, label: "Hard" }
};

let hintUsedThisQuestion = false;

let QUIZ_TIME = 60;
let timeLeft = QUIZ_TIME;
let timerInterval = null;

const LEADERBOARD_KEY = "mathForKids_leaderboard";

function updateGameInfo(){
    scoreDisplay.textContent = `⭐ Score: ${score}`;
    livesDisplay.textContent = `❤️ Lives: ${lives}`;
}

function updateTimerDisplay(){
    timerDisplay.textContent = `⏱️ Time: ${timeLeft}`;
    timerDisplay.classList.toggle("low-time", timeLeft <= 10);
}

function startTimer(){
    clearInterval(timerInterval);
    timeLeft = QUIZ_TIME;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeLeft -= 1;
        updateTimerDisplay();

        if(timeLeft <= 0){
            clearInterval(timerInterval);
            showTimeUp();
        }
    }, 1000);
}

function setGameControlsEnabled(enabled){
    generateBtn.disabled = !enabled;
    checkBtn.disabled = !enabled;
    hintBtn.disabled = !enabled;
    optionA.disabled = !enabled;
    optionB.disabled = !enabled;
    optionC.disabled = !enabled;
    optionD.disabled = !enabled;
    answerInput.disabled = !enabled;
}

function generateQuestion(){

    hintUsedThisQuestion = false;
    hintBtn.disabled = false;
    feedbackMessage.textContent = "";
    feedbackMessage.className = "feedback-message";

    // Difficulty controls the range of numbers used (matches the Java
    // rand.nextInt(0,10) idea, but the upper bound now depends on the
    // Easy / Medium / Hard button chosen in the setup modal).
    const maxNumber = DIFFICULTY_RANGES[selectedDifficulty]?.max ?? 10;

    let randomGeneratedNumber1 = Math.floor(Math.random() * (maxNumber + 1));
    let randomGeneratedNumber2 = Math.floor(Math.random() * (maxNumber + 1));

    // For randomization/selection of operation
    const operations = ["+", "-", "*", "/"];
    let randomOperation = selectedOperator;

    // If the player picked "Random" in the setup modal, pick an operation
    // randomly here — same idea as Java's indexForOp = rand.nextInt(0,4)
    if(randomOperation === "random"){
        const indexForOp = Math.floor(Math.random() * 4);
        randomOperation = operations[indexForOp];
    }

    let result = 0;

    try{

        if(randomOperation === "+"){
            result = randomGeneratedNumber1 + randomGeneratedNumber2;

        } else if(randomOperation === "-"){
            // avoid getting a negative result
            if(randomGeneratedNumber1 > randomGeneratedNumber2){
                result = randomGeneratedNumber1 - randomGeneratedNumber2;
            } else if(randomGeneratedNumber1 < randomGeneratedNumber2){
                result = randomGeneratedNumber2 - randomGeneratedNumber1;
            } else{
                result = 0;
            }

        } else if(randomOperation === "*"){
            result = randomGeneratedNumber1 * randomGeneratedNumber2;

        } else if(randomOperation === "/"){
            do{
                randomGeneratedNumber1 = Math.floor(Math.random() * maxNumber) + 1;
                randomGeneratedNumber2 = Math.floor(Math.random() * maxNumber) + 1;

                if(randomGeneratedNumber1 < randomGeneratedNumber2){
                    let temp = randomGeneratedNumber1;
                    randomGeneratedNumber1 = randomGeneratedNumber2;
                    randomGeneratedNumber2 = temp;
                }
            } while(randomGeneratedNumber1 % randomGeneratedNumber2 !== 0);

            result = randomGeneratedNumber1 / randomGeneratedNumber2;

        } else{
            console.log("Invalid Keywords");
        }

    } catch(e){
        console.log("An unexpected error occurred: " + e.message);
    }

    correctAnswer = result;

    // Display the larger number first, same rule the Java version used
    // when printing "num1 op num2 = ?"
    if(randomGeneratedNumber1 > randomGeneratedNumber2){
        num1Text.textContent = randomGeneratedNumber1;
        num2Text.textContent = randomGeneratedNumber2;
    } else{
        num1Text.textContent = randomGeneratedNumber2;
        num2Text.textContent = randomGeneratedNumber1;
    }

    // NEW: Map the computer symbols to proper math symbols for the kids
    let displayOperation = randomOperation;
    if (randomOperation === "*") displayOperation = "×";
    if (randomOperation === "/") displayOperation = "÷";
    
    operatorText.textContent = displayOperation;

    answerInput.value = "";

    generateChoices();
}

function generateChoices(){

    let choices = [];

    choices.push(correctAnswer);

    while(choices.length < 4){

        let wrong = correctAnswer + Math.floor(Math.random()*11)-5;

        if(wrong !== correctAnswer && !choices.includes(wrong) && wrong >= 0){

            choices.push(wrong);
        }
    }

    // Shuffle

    choices.sort(() => Math.random() - 0.5);

    optionA.textContent = choices[0];
    optionB.textContent = choices[1];
    optionC.textContent = choices[2];
    optionD.textContent = choices[3];
}

function selectChoice(value){

    answerInput.value = value;

}

optionA.onclick = function(){

    selectChoice(optionA.textContent);

}

optionB.onclick = function(){

    selectChoice(optionB.textContent);

}

optionC.onclick = function(){

    selectChoice(optionC.textContent);

}

optionD.onclick = function(){

    selectChoice(optionD.textContent);

}

// ---- hint button ----
const HINT_TEXT = {
    "+": "Hint: add the two numbers together.",
    "-": "Hint: subtract the smaller number from the larger one.",
    "×": "Hint: multiply the two numbers together.",
    "÷": "Hint: divide the bigger number by the smaller one — it divides evenly!"
};

hintBtn.onclick = function(){
    const currentOperator = operatorText.textContent;
    hintUsedThisQuestion = true;
    hintBtn.disabled = true;

    feedbackMessage.textContent = HINT_TEXT[currentOperator] || "Hint: think it through step by step!";
    feedbackMessage.className = "feedback-message hint";
}

// ---- inline correct/wrong feedback (replaces the old popup) ----
function showInlineFeedback(isCorrect){
    if(isCorrect){
        feedbackMessage.textContent = "Correct!";
        feedbackMessage.className = "feedback-message correct";
    } else {
        feedbackMessage.textContent = `Wrong, try again! (Answer: ${correctAnswer})`;
        feedbackMessage.className = "feedback-message wrong";
    }
}

function showGameOver(){
    isGameOver = true;
    clearInterval(timerInterval);
    setGameControlsEnabled(false);
    saveToLeaderboard("Game Over");

    modalCard.classList.remove("wrong");
    modalCard.classList.add("game-over");

    modalEmoji.textContent = "💔";
    modalTitle.textContent = "Game Over!";
    modalMessage.textContent = `Final score: ${score}. Try again?`;
    modalContinueBtn.textContent = "Restart";

    modalOverlay.classList.add("show");
}

function showTimeUp(){
    isTimeUp = true;
    setGameControlsEnabled(false);
    saveToLeaderboard("Time's Up");

    modalCard.classList.remove("wrong");
    modalCard.classList.add("game-over");

    modalEmoji.textContent = "⏰";
    modalTitle.textContent = "Time's Up!";
    modalMessage.textContent =
        `Score: ${score} | Lives left: ${lives} | Questions answered: ${questionsAnswered}`;
    modalContinueBtn.textContent = "Restart";

    modalOverlay.classList.add("show");
}

function hideFeedback(){
    modalOverlay.classList.remove("show");
}

// ---- leaderboard / progress report (stored in localStorage) ----
function saveToLeaderboard(endReason){
    let entries = [];
    try{
        entries = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    } catch(e){
        entries = [];
    }

    // NEW: Map the computer symbols to full readable words
    const operatorWords = {
        "+": "Addition",
        "-": "Subtraction",
        "*": "Multiplication",
        "/": "Division",
        "random": "Random"
    };
    
    // Look up the word using the selected operator symbol
    let wordOperator = operatorWords[selectedOperator] || selectedOperator;

    entries.push({
        name: playerName || "Anonymous",
        score: score,
        difficulty: DIFFICULTY_RANGES[selectedDifficulty]?.label || selectedDifficulty,
        time: QUIZ_TIME,
        operator: wordOperator, // Saves the full word (e.g., "Addition") instead of the symbol
        questionsAnswered: questionsAnswered,
        endReason: endReason,
        date: new Date().toLocaleString()
    });

    // Keep the top 100 by score
    entries.sort((a, b) => b.score - a.score);
    entries = entries.slice(0, 100);

    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
}


function escapeHtml(str){
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function renderLeaderboard(){
    let entries = [];
    try{
        entries = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    } catch(e){
        entries = [];
    }

    // Get current filter values
    const diffFilterVal = filterDifficulty.value;
    const timeFilterVal = filterTime.value;
    const opFilterVal = filterOperator.value; // <--- NEW

    // Filter the array based on conditions
    let filteredEntries = entries.filter(entry => {
        const matchDiff = diffFilterVal === "all" || entry.difficulty === diffFilterVal;
        
        const entryTime = entry.time ? String(entry.time) : "60"; 
        const matchTime = timeFilterVal === "all" || entryTime === timeFilterVal;
        
        // NEW: Check if the operator matches
        const matchOp = opFilterVal === "all" || entry.operator === opFilterVal; 
        
        // Return true only if ALL selected filters match
        return matchDiff && matchTime && matchOp; 
    });

    if(filteredEntries.length === 0){
        leaderboardList.innerHTML = '<p class="leaderboard-empty">No games found for these filters.</p>';
        return;
    }

    // Render the newly filtered array
    leaderboardList.innerHTML = filteredEntries.map((entry, index) => `
        <div class="leaderboard-row">
            <div class="leaderboard-row-main">
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${escapeHtml(entry.name)}</span>
                <span class="leaderboard-score">⭐ ${entry.score}</span>
            </div>
            <span class="leaderboard-details">${entry.difficulty} · ${entry.time || 60}s · ${entry.operator} · ${entry.questionsAnswered} answered</span>
        </div>
    `).join("");
}

// Add event listeners so the leaderboard updates immediately when a user changes a filter
filterDifficulty.addEventListener("change", renderLeaderboard);
filterTime.addEventListener("change", renderLeaderboard);
filterOperator.addEventListener("change", renderLeaderboard);


viewLeaderboardBtn.onclick = function(){
    renderLeaderboard();
    leaderboardModalOverlay.classList.add("show");
}

closeLeaderboardBtn.onclick = function(){
    leaderboardModalOverlay.classList.remove("show");
}

clearLeaderboardBtn.onclick = function(){
    // Show the custom confirmation modal on top of the leaderboard
    confirmClearModalOverlay.classList.add("show");
}

confirmNoBtn.onclick = function(){
    // Hide the confirmation modal if they change their mind
    confirmClearModalOverlay.classList.remove("show");
}

confirmYesBtn.onclick = function(){
    // Clear the data, re-render, and hide the confirmation modal
    localStorage.removeItem(LEADERBOARD_KEY);
    renderLeaderboard();
    confirmClearModalOverlay.classList.remove("show");
}

function restartGame(){
    score = 0;
    lives = 3;
    questionsAnswered = 0;
    isGameOver = false;
    isTimeUp = false;
    setGameControlsEnabled(true);
    updateGameInfo();
    startTimer();
    generateQuestion();
}

modalContinueBtn.onclick = function(){
    hideFeedback();
    // This modal is now only ever shown for Game Over / Time's Up, so
    // always send the player back to setup for a new round.
    showSetupModal();
}

// Clicking the dark backdrop also closes the modal, same as most
// w3schools-style modal examples.
modalOverlay.onclick = function(e){
    if(e.target === modalOverlay){
        hideFeedback();
        showSetupModal();
    }
}

// ---- setup modal (choose operation + time before playing) ----

function selectSetupButton(group, clickedBtn){
    group.querySelectorAll(".setup-btn").forEach((btn) => {
        btn.classList.remove("selected");
    });
    clickedBtn.classList.add("selected");
}

function refreshStartButtonState(){
    startGameBtn.disabled = !(playerName && selectedOperator && selectedDifficulty && selectedTime);
}

playerNameInput.addEventListener("input", () => {
    playerName = playerNameInput.value.trim();
    refreshStartButtonState();
});

operatorOptions.querySelectorAll(".setup-btn").forEach((btn) => {
    btn.onclick = function(){
        selectedOperator = btn.dataset.value;
        selectSetupButton(operatorOptions, btn);
        refreshStartButtonState();
    };
});

difficultyOptions.querySelectorAll(".setup-btn").forEach((btn) => {
    btn.onclick = function(){
        selectedDifficulty = btn.dataset.value;
        selectSetupButton(difficultyOptions, btn);
        refreshStartButtonState();
    };
});

timeOptions.querySelectorAll(".setup-btn").forEach((btn) => {
    btn.onclick = function(){
        selectedTime = Number(btn.dataset.value);
        selectSetupButton(timeOptions, btn);
        refreshStartButtonState();
    };
});

function showSetupModal(){
    clearInterval(timerInterval);
    setGameControlsEnabled(false);
    setupModalOverlay.classList.add("show");
}

function hideSetupModal(){
    setupModalOverlay.classList.remove("show");
}

startGameBtn.onclick = function(){
    if(!playerName || !selectedOperator || !selectedDifficulty || !selectedTime) return;

    QUIZ_TIME = selectedTime;
    hideSetupModal();
    setGameControlsEnabled(true);
    restartGame();
}

function checkAnswer(){

    questionsAnswered += 1;
    setGameControlsEnabled(false);

    if(Number(answerInput.value) === correctAnswer){

        // Using a hint costs half credit on that question
        score += hintUsedThisQuestion ? 5 : 10;
        updateGameInfo();
        showInlineFeedback(true);

    } else {

        score = Math.max(0, score - 5);
        lives -= 1;
        updateGameInfo();
        showInlineFeedback(false);

        if(lives <= 0){
            // Give the player a moment to see the last "Wrong" message
            // before the Game Over summary takes over.
            setTimeout(() => {
                if(!isTimeUp) showGameOver();
            }, 900);
            return;
        }

    }

    // Briefly show the Correct/Wrong message, then move on automatically —
    // no popup interrupting the flow.
    setTimeout(() => {
        if(isGameOver || isTimeUp) return;
        setGameControlsEnabled(true);
        generateQuestion();
    }, 900);

}

generateBtn.onclick = generateQuestion;

checkBtn.onclick = checkAnswer;

// On page load, don't start the game yet — the setup popup (shown by
// default in the HTML) asks the player to choose an operation and a
// time limit first. The game only begins once "Start Game" is clicked.
updateGameInfo();
setGameControlsEnabled(false);