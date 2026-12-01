(function (root) {
  "use strict";

  root.RCG = root.RCG || {};
  var questions = root.RCG.questions;

  var STORAGE_KEY = "rcg.bestScores.v1";
  var storageOverride;

  function getStorage() {
    if (storageOverride !== undefined) return storageOverride;
    try {
      return typeof root.localStorage !== "undefined" ? root.localStorage : null;
    } catch (error) {
      return null;
    }
  }

  function readScores() {
    var storage = getStorage();
    if (!storage) return {};
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && Object.prototype.toString.call(parsed) === "[object Object]"
        ? parsed
        : {};
    } catch (error) {
      return {};
    }
  }

  function writeScores(scores) {
    var storage = getStorage();
    if (!storage) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(scores));
      return true;
    } catch (error) {
      return false;
    }
  }

  var api = {
    ROUND_SIZE: 10,
    MAX_ROUND_SCORE: 250,

    pointsForStreak: function (streak) {
      return 10 + Math.min(5 * (streak - 1), 20);
    },

    createRound: function (mode, size) {
      var questionCount = size || api.ROUND_SIZE;
      var generators = {
        1: questions.mode1,
        2: questions.mode2,
        3: questions.mode3,
        4: questions.mode4
      };
      var generator = generators[mode];
      if (!generator) throw new Error("Unknown mode: " + mode);

      var usedKeys = {};
      var list = [];
      for (var i = 0; i < questionCount; i++) {
        var question;
        var attempts = 0;
        do {
          question = generator();
          attempts += 1;
        } while (usedKeys[question.key] && attempts < 200);
        usedKeys[question.key] = true;
        list.push(question);
      }

      return {
        mode: mode,
        questions: list,
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        correctCount: 0,
        answered: false,
        finished: false
      };
    },

    currentQuestion: function (round) {
      return round.questions[round.index];
    },

    isLastQuestion: function (round) {
      return round.index === round.questions.length - 1;
    },

    submitAnswer: function (round, choice) {
      if (round.answered || round.finished) return null;

      var question = round.questions[round.index];
      var correct = choice === question.answer;
      var points = 0;

      if (correct) {
        round.streak += 1;
        round.correctCount += 1;
        if (round.streak > round.bestStreak) round.bestStreak = round.streak;
        points = api.pointsForStreak(round.streak);
        round.score += points;
      } else {
        round.streak = 0;
      }

      round.answered = true;
      return {
        correct: correct,
        points: points,
        answer: question.answer,
        explanation: question.explanation
      };
    },

    next: function (round) {
      if (!round.answered) return false;
      if (api.isLastQuestion(round)) {
        round.finished = true;
        return false;
      }
      round.index += 1;
      round.answered = false;
      return true;
    },

    getBestScore: function (mode) {
      var scores = readScores();
      var value = scores[String(mode)];
      return typeof value === "number" && isFinite(value) ? value : null;
    },

    saveBestScore: function (mode, score) {
      var scores = readScores();
      var key = String(mode);
      var previous = typeof scores[key] === "number" ? scores[key] : null;
      if (previous !== null && score <= previous) return false;
      scores[key] = score;
      return writeScores(scores);
    },

    _setStorage: function (storage) {
      storageOverride = storage;
    }
  };

  root.RCG.game = api;
})(typeof window !== "undefined" ? window : globalThis);
