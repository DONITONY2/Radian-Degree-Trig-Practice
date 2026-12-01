(function (root) {
  "use strict";

  root.RCG = root.RCG || {};
  var util = root.RCG.util;
  var data = root.RCG.data;

  function pickDistinct(pool, exclude, count) {
    var candidates = pool.filter(function (value) { return value !== exclude; });
    var picked = [];
    while (picked.length < count && candidates.length > 0) {
      var index = util.randomInt(candidates.length);
      picked.push(candidates.splice(index, 1)[0]);
    }
    return picked;
  }

  function degreeLabel(deg) {
    return deg + "°";
  }

  function mode1() {
    var angle = util.randomPick(data.angles);
    var answer = degreeLabel(angle.deg);
    var distractors = pickDistinct(data.degreeOptions, angle.deg, 3).map(degreeLabel);
    return {
      mode: 1,
      topic: "rad2deg",
      key: "rad2deg:" + angle.deg,
      prompt: "Convert " + angle.rad + " radians to degrees.",
      answer: answer,
      options: util.shuffle([answer].concat(distractors)),
      explanation: angle.rad + " × 180°/π = " + angle.deg + "°"
    };
  }

  function mode2() {
    var angle = util.randomPick(data.angles);
    var answer = angle.rad;
    var distractors = pickDistinct(data.radianOptions, angle.rad, 3);
    return {
      mode: 2,
      topic: "deg2rad",
      key: "deg2rad:" + angle.deg,
      prompt: "Convert " + angle.deg + "° to radians.",
      answer: answer,
      options: util.shuffle([answer].concat(distractors)),
      explanation: angle.deg + "° × π/180° = " + angle.rad
    };
  }

  var ROMAN = ["", "I", "II", "III", "IV"];

  function axisName(deg) {
    if (deg === 0 || deg === 360) return "positive x-axis";
    if (deg === 90) return "positive y-axis";
    if (deg === 180) return "negative x-axis";
    return "negative y-axis";
  }

  function isPositive(fn, quadrant) {
    if (fn === "sin") return quadrant === 1 || quadrant === 2;
    if (fn === "cos") return quadrant === 1 || quadrant === 4;
    return quadrant === 1 || quadrant === 3;
  }

  function explainTrig(angle, fn) {
    var label = angle.deg + "°";
    var value = angle[fn];

    if (fn === "tan" && value === "undefined") {
      return (
        "tan(" + label + ") is undefined because cos(" + label +
        ") = 0 and tan(θ) = sin(θ) / cos(θ)."
      );
    }

    if (angle.quadrant === 0) {
      var axis = axisName(angle.deg);
      if (fn === "tan") {
        return (
          "tan(" + label + ") = " + value + ". " + label + " lies on the " + axis +
          ", where sin(" + label + ") = " + angle.sin +
          " and cos(" + label + ") = " + angle.cos +
          ", so tan = " + value + "."
        );
      }
      var coordinate = fn === "sin" ? "y-coordinate" : "x-coordinate";
      return (
        fn + "(" + label + ") = " + value + ". " + label + " lies on the " + axis +
        ", where the " + coordinate + " is " + value + "."
      );
    }

    var quadrant = angle.quadrant;
    var roman = ROMAN[quadrant];
    var reference = angle.refAngle;

    if (quadrant === 1) {
      return (
        fn + "(" + label + ") = " + value + ". " + label +
        " is in Quadrant I with reference angle " + reference +
        "°, and " + fn + " is positive there."
      );
    }

    var positive = isPositive(fn, quadrant);
    var signWord = positive ? "positive" : "negative";
    var signPrefix = positive ? "" : "-";

    return (
      fn + "(" + label + ") = " + value + ". " + label + " is in Quadrant " + roman +
      " with reference angle " + reference + "°. " + fn + " is " + signWord +
      " in Quadrant " + roman + ", so " + fn + "(" + label + ") = " + signPrefix +
      fn + "(" + reference + "°) = " + value + "."
    );
  }

  function mode3() {
    var fn = util.randomPick(["sin", "cos", "tan"]);
    var angle = util.randomPick(data.angles);
    var useRadians = util.randomInt(2) === 1;
    var display = useRadians ? angle.rad : degreeLabel(angle.deg);
    var answer = angle[fn];
    var distractors = pickDistinct(data.valuePools[fn], answer, 3);

    return {
      mode: 3,
      topic: "trig",
      key: "trig:" + fn + ":" + angle.deg,
      fn: fn,
      prompt: "What is " + fn + "(" + display + ")?",
      answer: answer,
      options: util.shuffle([answer].concat(distractors)),
      explanation: explainTrig(angle, fn)
    };
  }

  function mode4() {
    var generators = [mode1, mode2, mode3];
    var question = generators[util.randomInt(generators.length)]();
    question.mode = 4;
    return question;
  }

  root.RCG.questions = {
    mode1: mode1,
    mode2: mode2,
    mode3: mode3,
    mode4: mode4
  };
})(typeof window !== "undefined" ? window : globalThis);
