/* =============================
   PAGE REFERENCES
============================= */
const playerBox = document.getElementById("player-box");
const categoryBox = document.getElementById("category-box");
const questionBox = document.getElementById("question-box");
const roundBox = document.getElementById("round-box");
const resultBox = document.getElementById("result-box");

/* =============================
   PLAYER DATA
============================= */
let firstPlayer = { name: "", score: 0 };
let secondPlayer = { name: "", score: 0 };

/* =============================
   GAME STATE
============================= */
let currentRound = 1;
let selectedCategories = [];
let chosenCategory = "";
let quizQuestions = [];
let questionPos = 0;

/* =============================
   CATEGORY LIST
============================= */
const categoryPool = [
  "science",
  "history",
  "sports",
  "geography",
  "music",
  "film_and_tv",
  "general_knowledge",
  "technology",
  "food_and_drink",
  "arts_and_literature",
  "society_and_culture",
  "science_and_nature",
  "business_and_finance",
  "computers"
];

/* =============================
   DISPLAY CONTROL
============================= */
function showPage(page) {
  playerBox.classList.add("hide");
  categoryBox.classList.add("hide");
  questionBox.classList.add("hide");
  roundBox.classList.add("hide");
  resultBox.classList.add("hide");

  page.classList.remove("hide");
}

/* =============================
   PLAYER SETUP
============================= */
function beginGame() {
  const p1 = document.getElementById("playerOne").value.trim();
  const p2 = document.getElementById("playerTwo").value.trim();
  const error = document.getElementById("nameError");

  if (p1 === "" || p2 === "") {
    error.textContent = "Please enter both names";
    return;
  }

  if (p1 === p2) {
    error.textContent = "Names must be different";
    return;
  }

  firstPlayer.name = p1;
  secondPlayer.name = p2;

  loadCategoryOptions();
  showPage(categoryBox);
}

/* =============================
   CATEGORY SELECTION
============================= */
function loadCategoryOptions() {
  document.getElementById("roundText").textContent =
    "Round " + currentRound;

  const select = document.getElementById("categoryList");
  select.innerHTML = "";

  for (let cat of categoryPool) {
    if (!selectedCategories.includes(cat)) {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    }
  }
}

async function beginRound() {
  chosenCategory = document.getElementById("categoryList").value;
  selectedCategories.push(chosenCategory);

  quizQuestions = [];
  questionPos = 0;

  await loadQuestions("easy", 2);
  await loadQuestions("medium", 2);
  await loadQuestions("hard", 2);

  displayQuestion();
  showPage(questionBox);
}

/* =============================
   API CALL
============================= */
async function loadQuestions(level, count) {
  const url =
    `https://the-trivia-api.com/v2/questions?categories=${chosenCategory}&difficulty=${level}&limit=${count}`;

  const response = await fetch(url);
  const data = await response.json();

  for (let q of data) {
    quizQuestions.push(q);
  }
}

/* =============================
   QUESTION DISPLAY
============================= */
function displayQuestion() {
  const q = quizQuestions[questionPos];
  const activePlayer = questionPos % 2 === 0 ? firstPlayer : secondPlayer;

  document.getElementById("gameInfo").textContent =
    `Round ${currentRound} | ${chosenCategory} | ${q.difficulty.toUpperCase()} | ${activePlayer.name}'s Turn`;

  document.getElementById("scoreBoard").textContent =
    `${firstPlayer.name}: ${firstPlayer.score} | ${secondPlayer.name}: ${secondPlayer.score}`;

  document.getElementById("questionTitle").textContent = q.question.text;

  const answerBox = document.getElementById("answerList");
  answerBox.innerHTML = "";

  let answers = [...q.incorrectAnswers, q.correctAnswer];
  answers.sort(() => Math.random() - 0.5);

  for (let ans of answers) {
    const btn = document.createElement("button");
    btn.textContent = ans;
    btn.className = "answer-btn";

    btn.onclick = function () {
      checkResult(btn, ans, q.correctAnswer, q.difficulty, activePlayer);
    };

    answerBox.appendChild(btn);
  }

  document.getElementById("nextQuestionBtn").disabled = true;
}

function checkResult(button, selected, correct, level, player) {
  const buttons = document.querySelectorAll(".answer-btn");
  buttons.forEach(b => b.disabled = true);

  const resultDisplay = document.getElementById("result");

  if (selected === correct) {
    button.classList.add("correct");

    if (level === "easy") player.score += 10;
    else if (level === "medium") player.score += 15;
    else player.score += 20;

    if (resultDisplay) resultDisplay.textContent = "✅ Correct!";
  } else {
    button.classList.add("wrong");

    buttons.forEach(b => {
      if (b.textContent === correct) {
        b.classList.add("correct");
      }
    });

    if (resultDisplay) resultDisplay.textContent = `❌ Wrong! Correct Answer: ${correct}`;
  }

  document.getElementById("nextQuestionBtn").disabled = false;
}

function goNext() {
  questionPos++;

  if (questionPos === 6) {
    document.getElementById("continueBtn").disabled =
      selectedCategories.length === categoryPool.length;

    showPage(roundBox);
  } else {
    displayQuestion();
  }
}

/* =============================
   ROUND & FINAL
============================= */
function continueGame() {
  currentRound++;
  loadCategoryOptions();
  showPage(categoryBox);
}

function finishGame() {
  document.getElementById("finalScore").textContent =
    `${firstPlayer.name}: ${firstPlayer.score} | ${secondPlayer.name}: ${secondPlayer.score}`;

  if (firstPlayer.score > secondPlayer.score)
    document.getElementById("resultText").textContent =
      firstPlayer.name + " Wins 🎉";
  else if (secondPlayer.score > firstPlayer.score)
    document.getElementById("resultText").textContent =
      secondPlayer.name + " Wins 🎉";
  else
    document.getElementById("resultText").textContent =
      "It's a Draw 🤝";

  showPage(resultBox);
}

/* =============================
   RESTART GAME
============================= */
function restartGame() {
  firstPlayer = { name: "", score: 0 };
  secondPlayer = { name: "", score: 0 };
  currentRound = 1;
  selectedCategories = [];
  chosenCategory = "";
  quizQuestions = [];
  questionPos = 0;

  document.getElementById("playerOne").value = "";
  document.getElementById("playerTwo").value = "";
  document.getElementById("nameError").textContent = "";
  document.getElementById("finalScore").textContent = "";
  document.getElementById("resultText").textContent = "";
  document.getElementById("scoreBoard").textContent = "";
  document.getElementById("result").textContent = "";

  const continueBtn = document.getElementById("continueBtn");
  if (continueBtn) continueBtn.disabled = false;

  showPage(playerBox);
}
