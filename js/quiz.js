
export default class Quiz {
  AnswersScoresArray =
    JSON.parse(window.localStorage.getItem("quizApp_highScores")) || [];
  isNewHighScore = false;
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName && playerName.trim() !== "" ? playerName.trim() : "Player";
    this.userAnswer = false;
    this.questions = [];
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.leftTime = 15;
    this.quizCompleted = false;
  }
  buildApiUrl = function () {
    return `https://opentdb.com/api.php?amount=${this.numberOfQuestions}&category=${this.category}&difficulty=${this.difficulty}&type=multiple`;
  };
async getQuestions() {
  const url = this.buildApiUrl();
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch questions");
    const data = await response.json();
    this.questions = data.results; 
    return this.questions;
  } catch (error) {
    console.error("Error fetching questions:", error);
    throw error;  
  }
}
  incrementScore() {
    this.score++;
  }
 getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex];
  }
  nextQuestion() {
  this.currentQuestionIndex++;
  return this.currentQuestionIndex < this.questions.length;
}
  getScorePercentage() {
    return Math.round((this.score * 100) / this.questions.length);
  }
  saveHighScore() {
    const d = new Date();
    const today = `${d.getDate()} / ${d.getMonth() + 1} / ${d.getFullYear()}`;

    const currentScore = this.score;
    let newScore = {
      name: this.playerName,
      total: this.questions.length,
      score: currentScore,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      category: this.category.trim() !== "" ? this.category : "Any",
      date: today,
    };
    this.AnswersScoresArray.push(newScore);
    this.AnswersScoresArray.sort((a, b) => b.percentage - a.percentage);
    this.AnswersScoresArray = this.AnswersScoresArray.slice(0, 10);
    window.localStorage.setItem(
      "quizApp_highScores",
      JSON.stringify(this.AnswersScoresArray)
    );
  }
  getHighScores() {
    try {
      const highScores =
        JSON.parse(window.localStorage.getItem("quizApp_highScores")) || [];
      return highScores;
    } catch (erorr) {
      console.log(erorr);
    }
  }
    isHighScore() {
    const percentage = this.getScorePercentage();
    const highScores =
      JSON.parse(window.localStorage.getItem("quizApp_highScores")) || [];
    if (highScores.length === 0) return true;
    const highestPercentage = Math.max(
      ...highScores.map((score) => score.percentage)
    );
    return percentage > highestPercentage;
  }
  isComplete() {
    return (this.quizCompleted = true);
  }
 endQuiz() {
  this.isNewHighScore = this.isHighScore();
  if (this.isNewHighScore) {
    this.saveHighScore();
  }
  const bestScores = this.getHighScores();
  const displayResults = bestScores
    .map((score, index) => {
      return `<li class="leaderboard-item ${
        index + 1 === 1 ? "gold" : index + 1 === 2 ? "silver" : index + 1 === 3 ? "bronze" : ""
      }">
        <span class="leaderboard-rank">#${index + 1}</span>
        <span class="leaderboard-name">${score.name}</span>
        <span class="leaderboard-score">${score.percentage}%</span>
      </li>`;
    })
    .join("");
    
  const newHighScoreBadge = this.isNewHighScore
    ? `<div class="new-record-badge">
         <i class="fa-solid fa-star"></i> New High Score!
       </div>`
    : "";
  return `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${this.score}/${this.questions.length}</p>
      <p class="results-percentage">${this.getScorePercentage()}% Accuracy</p>
      ${newHighScoreBadge}
      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
          ${displayResults}
        </ul>
      </div>
      <div class="action-buttons">
        <button class="btn-restart" aria-label="Play again">
          <i class="fa-solid fa-rotate-right"></i>
          <i class="fa-solid fa-spinner hidden fa-xl fa-spin"></i> Play Again
        </button>
      </div>
    </div>
  `;
}
}

