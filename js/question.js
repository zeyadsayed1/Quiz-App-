export default class Question {
  constructor(quiz, container) {
    this.quiz = quiz;
    this.container = container;
    this.currentQuestion = quiz.getCurrentQuestion();
    this.leftTime = 15;
    this.userAnswered = false;
    this.timerInterval = null;
    this.timerTimeout = null;
  }
displayQuestion() {
  const currentQuestion = this.currentQuestion;
  this.leftTime = 15;
  clearInterval(this.timerInterval);
  clearTimeout(this.timerTimeout);
  const answersArray = [
    ...currentQuestion.incorrect_answers,
    currentQuestion.correct_answer,
  ]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
  this.timerInterval = setInterval(() => {
    this.leftTime--;
    document.querySelector(".timer-value").textContent = this.leftTime;
    const timerBadge = document.querySelector('.stat-badge.timer');
    if (this.leftTime <= 5 && this.leftTime > 0) {
      timerBadge.classList.add('warning');
    }
    if (this.leftTime <= 0) {
      clearInterval(this.timerInterval);
      timerBadge.classList.remove('warning');
    }
  }, 1000);
  this.timerTimeout = setTimeout(() => {
    clearInterval(this.timerInterval);
    this.nextQuestion();
  }, 15000);
  const progress = ((this.quiz.currentQuestionIndex + 1) / this.quiz.questions.length) * 100;
  this.container.innerHTML = ` <div class="game-card question-card">
    <div class="xp-bar-container">
      <div class="xp-bar-header">
        <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
        <span class="xp-value">Question ${this.quiz.currentQuestionIndex + 1}/${this.quiz.questions.length}</span>
      </div>
      <div class="xp-bar">
        <div class="xp-bar-fill" style="width: ${progress}%"></div>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-badge category">
        <i class="fa-solid fa-bookmark"></i>
        <span>${currentQuestion.category}</span>
      </div>
      <div class="stat-badge difficulty ${currentQuestion.difficulty}">
        <i class="fa-solid ${
          currentQuestion.difficulty == "easy"
            ? "fa-face-smile"
            : currentQuestion.difficulty == "medium"
            ? "fa-face-meh"
            : "fa-skull"
        }"></i>
        <span>${currentQuestion.difficulty}</span>
      </div>
      <div class="stat-badge timer">
        <i class="fa-solid fa-stopwatch"></i>
        <span class="timer-value">${this.leftTime}</span>s
      </div>
      <div class="stat-badge counter">
        <i class="fa-solid fa-gamepad"></i>
        <span>${this.quiz.currentQuestionIndex + 1}/${this.quiz.questions.length}</span>
      </div>
    </div>
    <h2 class="question-text">${currentQuestion.question}</h2>
    <div class="answers-grid">
      ${answersArray.map((answer, index) => {
        return `<button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">${index + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>`;
      }).join("")}
    </div>
    <p class="keyboard-hint">
      <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
    </p>
    <div class="score-panel">
      <div class="score-item">
        <div class="score-item-label">Score</div>
        <div class="score-item-value">${this.quiz.score}</div>
      </div>
    </div>
  </div>`;
document.querySelectorAll(".answer-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (this.userAnswered) return;
    this.userAnswered = true;
    
    clearInterval(this.timerInterval);
    clearTimeout(this.timerTimeout);
    
    const correctAnswer = currentQuestion.correct_answer;
    const allButtons = document.querySelectorAll(".answer-btn");
    
    allButtons.forEach((b) => {
      b.disabled = true;
      if (b === btn) {
        if (b.dataset.answer === correctAnswer) {
          b.classList.add("correct");
          this.quiz.incrementScore(); 
        } else {
          b.classList.add("wrong");
        }
      } else {
        if (b.dataset.answer === correctAnswer) {
          b.classList.add("correct");
        } else {
          b.classList.add("disabled");
        }
      }
    });
    
    setTimeout(() => this.nextQuestion(), 1000);
  });
});
}
  nextQuestion() {
  this.userAnswered = false;
  const card = document.querySelector(".game-card.question-card");
  if (!card) return;
  card.classList.add("exit");
  setTimeout(() => {
    if (this.quiz.nextQuestion()) {
      const nextQuestion = new Question(this.quiz, this.container);
      nextQuestion.displayQuestion();
    } else {   
      this.container.innerHTML = this.quiz.endQuiz();
      document.querySelector(".btn-restart").addEventListener("click", (e) => {
        const btn = e.currentTarget;
        const icon = btn.children[0];
        const spinner = btn.children[1];
        icon.classList.add("hidden");
        spinner.classList.remove("hidden");
        btn.disabled = true;
        location.reload();
      });
    }
  }, 300);
}
}
