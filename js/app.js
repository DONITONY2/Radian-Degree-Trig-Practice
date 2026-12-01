(function (root) {
  "use strict";

  var RCG = root.RCG;
  var game = RCG.game;

  var MODES = [
    { id: 1, name: "Radians → Degrees", blurb: "Convert common radian measures to degrees." },
    { id: 2, name: "Degrees → Radians", blurb: "Convert common degree measures to radians." },
    { id: 3, name: "Trig Values", blurb: "Evaluate sin, cos, and tan at common angles." },
    { id: 4, name: "Mixed Challenge", blurb: "A random mix of all three question types." }
  ];

  var LABELS = ["A", "B", "C", "D"];

  var state = {
    round: null,
    mode: null
  };

  var screens = {
    home: document.getElementById("screen-home"),
    game: document.getElementById("screen-game"),
    results: document.getElementById("screen-results")
  };

  var modeList = document.getElementById("mode-list");
  var hudMode = document.getElementById("hud-mode");
  var hudProgress = document.getElementById("hud-progress");
  var hudScore = document.getElementById("hud-score");
  var hudStreak = document.getElementById("hud-streak");
  var promptEl = document.getElementById("prompt");
  var optionsEl = document.getElementById("options");
  var feedbackEl = document.getElementById("feedback");
  var feedbackText = document.getElementById("feedback-text");
  var explanationEl = document.getElementById("explanation");
  var nextBtn = document.getElementById("next-btn");
  var quitBtn = document.getElementById("quit-btn");
  var liveStatus = document.getElementById("live-status");
  var resultsMode = document.getElementById("results-mode");
  var resultScore = document.getElementById("result-score");
  var resultCorrect = document.getElementById("result-correct");
  var resultStreak = document.getElementById("result-streak");
  var resultBest = document.getElementById("result-best");
  var resultsHeading = document.getElementById("results-heading");
  var againBtn = document.getElementById("again-btn");
  var homeBtn = document.getElementById("home-btn");

  function modeById(id) {
    for (var i = 0; i < MODES.length; i++) {
      if (MODES[i].id === id) return MODES[i];
    }
    return null;
  }

  function showScreen(name) {
    Object.keys(screens).forEach(function (key) {
      screens[key].hidden = key !== name;
    });
    if (name === "home") renderHome();
  }

  function renderHome() {
    modeList.innerHTML = "";
    MODES.forEach(function (mode) {
      var best = game.getBestScore(mode.id);

      var card = document.createElement("button");
      card.type = "button";
      card.setAttribute(
        "aria-label",
        mode.name + ". Best: " + (best === null ? "—" : best) + ". " + mode.blurb
      );
      card.className = "mode-card";
      card.addEventListener("click", function () {
        startRound(mode.id);
      });

      var title = document.createElement("span");
      title.className = "mode-title";
      title.textContent = mode.name;

      var bestEl = document.createElement("span");
      bestEl.className = "mode-best";
      bestEl.textContent = "Best: " + (best === null ? "—" : best);

      var blurb = document.createElement("span");
      blurb.className = "mode-blurb";
      blurb.textContent = mode.blurb;

      card.appendChild(title);
      card.appendChild(bestEl);
      card.appendChild(blurb);
      modeList.appendChild(card);
    });
  }

  function focusHome() {
    if (modeList.firstChild) modeList.firstChild.focus();
  }

  function startRound(modeId) {
    state.mode = modeId;
    state.round = game.createRound(modeId);
    showScreen("game");
    renderQuestion();
  }

  function renderQuestion() {
    var round = state.round;
    var question = game.currentQuestion(round);
    var mode = modeById(round.mode);

    hudMode.textContent = mode.name;
    hudProgress.textContent = "Question " + (round.index + 1) + "/" + round.questions.length;
    hudScore.textContent = "Score " + round.score;
    hudStreak.textContent = "Streak " + round.streak;

    promptEl.textContent = question.prompt;
    liveStatus.textContent = "";
    feedbackEl.hidden = true;
    nextBtn.hidden = true;
    optionsEl.innerHTML = "";

    question.options.forEach(function (option, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "option-btn";
      button.setAttribute("data-value", option);
      button.setAttribute("aria-keyshortcuts", String(index + 1));
      button.addEventListener("click", function () {
        chooseOption(option);
      });

      var key = document.createElement("span");
      key.className = "key";
      key.setAttribute("aria-hidden", "true");
      key.textContent = String(index + 1);

      var letter = document.createElement("span");
      letter.className = "letter";
      letter.setAttribute("aria-hidden", "true");
      letter.textContent = LABELS[index];

      var value = document.createElement("span");
      value.className = "value";
      value.textContent = option;

      button.appendChild(key);
      button.appendChild(letter);
      button.appendChild(value);
      optionsEl.appendChild(button);
    });

    promptEl.focus();
  }

  function chooseOption(choice) {
    var round = state.round;
    if (!round || round.answered || round.finished) return;

    var result = game.submitAnswer(round, choice);
    if (!result) return;

    Array.prototype.forEach.call(optionsEl.children, function (button) {
      var value = button.getAttribute("data-value");
      button.disabled = true;
      if (value === result.answer) button.classList.add("is-correct");
      else if (value === choice) button.classList.add("is-wrong");
    });

    hudScore.textContent = "Score " + round.score;
    hudStreak.textContent = "Streak " + round.streak;

    var headline = result.correct
      ? "Correct! +" + result.points + " points"
      : "Incorrect. The correct answer is " + result.answer + ".";
    feedbackText.textContent = (result.correct ? "✓ " : "✗ ") + headline;
    feedbackText.className = "feedback-text " + (result.correct ? "is-correct" : "is-wrong");
    explanationEl.textContent = result.explanation;
    feedbackEl.hidden = false;
    liveStatus.textContent =
      "Question " + (round.index + 1) + ". " + headline + " " + result.explanation;

    nextBtn.textContent = game.isLastQuestion(round) ? "See Results" : "Next";
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  function advance() {
    var round = state.round;
    if (!round || !round.answered || round.finished) return;

    if (game.isLastQuestion(round)) {
      game.next(round);
      finishRound();
      return;
    }

    game.next(round);
    renderQuestion();
  }

  function finishRound() {
    var round = state.round;
    var mode = modeById(round.mode);
    var previousBest = game.getBestScore(round.mode);
    var saved = game.saveBestScore(round.mode, round.score);
    var best = game.getBestScore(round.mode);
    var beatPrevious = previousBest === null
      ? round.score > 0
      : round.score > previousBest;

    resultsMode.textContent = mode.name;
    resultScore.textContent = round.score + " / " + game.MAX_ROUND_SCORE;
    resultCorrect.textContent = round.correctCount + " / " + round.questions.length;
    resultStreak.textContent = round.bestStreak;

    if (best === null) {
      resultBest.textContent = "Best score unavailable (storage is disabled).";
    } else if (beatPrevious && !saved) {
      resultBest.textContent =
        "New best of " + round.score + " — could not be saved (storage full or blocked).";
    } else {
      resultBest.textContent =
        "Best for this mode: " + best + (saved && beatPrevious ? " — New Best!" : "");
    }

    var saveWarning = best !== null && beatPrevious && !saved
      ? " Best could not be saved."
      : "";
    liveStatus.textContent =
      "Round complete. Score " + round.score + " out of " + game.MAX_ROUND_SCORE +
      ". Correct " + round.correctCount + " of " + round.questions.length +
      ". Best streak " + round.bestStreak + "." + saveWarning;
    showScreen("results");
    resultsHeading.focus();
  }

  nextBtn.addEventListener("click", advance);

  quitBtn.addEventListener("click", function () {
    state.round = null;
    liveStatus.textContent = "";
    showScreen("home");
    focusHome();
  });

  againBtn.addEventListener("click", function () {
    startRound(state.mode);
  });

  homeBtn.addEventListener("click", function () {
    state.round = null;
    liveStatus.textContent = "";
    showScreen("home");
    focusHome();
  });

  document.addEventListener("keydown", function (event) {
    if (screens.game.hidden || !state.round) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var round = state.round;

    if (!round.answered && event.key >= "1" && event.key <= "4") {
      var index = Number(event.key) - 1;
      var question = game.currentQuestion(round);
      if (index < question.options.length) {
        event.preventDefault();
        chooseOption(question.options[index]);
      }
      return;
    }

    if (round.answered && event.key === "Enter" && event.target.tagName !== "BUTTON") {
      event.preventDefault();
      advance();
    }
  });

  showScreen("home");

  root.RCG.app = {
    showScreen: showScreen
  };
})(typeof window !== "undefined" ? window : globalThis);
