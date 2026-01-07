import Quiz from './quiz.js';
import Question from './question.js';
const mySelectors = {
  playerNameInput: document.getElementById("playerName"),
  quizOptionsForm: document.getElementById("quizOptions"),
  categoryInput: document.getElementById("categoryMenu"),
  difficultyOptions: document.getElementById("difficultyOptions"),
  questionsNumber: document.getElementById("questionsNumber"),
  startQuizBtn: document.getElementById("startQuiz"),
  questionsContainer: document.getElementById("questionsContainer"),
};
let currentQuiz = null;
let quizCompleted = false;

function validateForm(questionsNumber) {  
  const value = questionsNumber.value;
  const errorEmpty = document.querySelector(".form-error.empty");
  const errorInvalid = document.querySelector(".form-error.numbers");
  if (value === "") {
    errorEmpty.classList.remove("hidden");
    setTimeout(() => {
      errorEmpty.classList.add("hidden");
    }, 3000);
    return false;
  }
  const num = parseInt(value);
  if (isNaN(num) || num < 1 || num > 50) {
    errorInvalid.classList.remove("hidden");
    setTimeout(() => {
      errorInvalid.classList.add("hidden");
    }, 3000);
    return false;
  }
  return true;
}
  function showLoading() {
    document.querySelector(".loading-overlay").classList.remove("hidden");
  }
  function hideLoading() {
    document.querySelector(".loading-overlay").classList.add("hidden");
}
 function showError() {
    document.querySelector(
      ".app-container"
    ).innerHTML = ` <div class="game-card error-card">
        <div class="error-icon">
          <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 class="error-title">Oops! Something went wrong</h3>
        <p class="error-message">Failed to load questions. Please try again.</p>
        <button class="btn-play retry-btn">
          <i class="fa-solid fa-rotate-right"></i> Try Again
        </button>
      </div>`;
  }
mySelectors.startQuizBtn.addEventListener("click", async function () {
  if (!validateForm(mySelectors.questionsNumber)) {
    return;
  }
  const playerName = mySelectors.playerNameInput.value.trim();  
  currentQuiz = new Quiz(
    mySelectors.categoryInput.value,
    mySelectors.difficultyOptions.value,
    mySelectors.questionsNumber.value,
    playerName  
  );
  mySelectors.quizOptionsForm.classList.add("hidden");
  showLoading();
  try {
    await currentQuiz.getQuestions();
    hideLoading();
    if (currentQuiz.questions && currentQuiz.questions.length > 0) {
      const firstQuestion = new Question(currentQuiz, mySelectors.questionsContainer);
      firstQuestion.displayQuestion();
    } else {
      throw new Error("No questions found");
    }
  } catch (error) {
    hideLoading();
    showError();
  }
});
document.addEventListener("keydown", (e) => {
  if (!["1", "2", "3", "4"].includes(e.key)) return;
  if (quizCompleted) return;  
  const index = parseInt(e.key) - 1;
  const buttons = document.querySelectorAll(".answer-btn");
  if (buttons[index]) buttons[index].click();
});