(function (root) {
  "use strict";

  root.RCG = root.RCG || {};

  var util = {
    randomInt: function (n) {
      return Math.floor(Math.random() * n);
    },
    randomPick: function (list) {
      return list[util.randomInt(list.length)];
    },
    shuffle: function (list) {
      var out = list.slice();
      for (var i = out.length - 1; i > 0; i--) {
        var j = util.randomInt(i + 1);
        var tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }
  };

  var angles = [
    { deg: 0,   rad: "0",     quadrant: 0, refAngle: 0,  sin: "0",     cos: "1",     tan: "0" },
    { deg: 30,  rad: "π/6",   quadrant: 1, refAngle: 30, sin: "1/2",   cos: "√3/2",  tan: "√3/3" },
    { deg: 45,  rad: "π/4",   quadrant: 1, refAngle: 45, sin: "√2/2",  cos: "√2/2",  tan: "1" },
    { deg: 60,  rad: "π/3",   quadrant: 1, refAngle: 60, sin: "√3/2",  cos: "1/2",   tan: "√3" },
    { deg: 90,  rad: "π/2",   quadrant: 0, refAngle: 90, sin: "1",     cos: "0",     tan: "undefined" },
    { deg: 120, rad: "2π/3",  quadrant: 2, refAngle: 60, sin: "√3/2",  cos: "-1/2",  tan: "-√3" },
    { deg: 135, rad: "3π/4",  quadrant: 2, refAngle: 45, sin: "√2/2",  cos: "-√2/2", tan: "-1" },
    { deg: 150, rad: "5π/6",  quadrant: 2, refAngle: 30, sin: "1/2",   cos: "-√3/2", tan: "-√3/3" },
    { deg: 180, rad: "π",     quadrant: 0, refAngle: 0,  sin: "0",     cos: "-1",    tan: "0" },
    { deg: 210, rad: "7π/6",  quadrant: 3, refAngle: 30, sin: "-1/2",  cos: "-√3/2", tan: "√3/3" },
    { deg: 225, rad: "5π/4",  quadrant: 3, refAngle: 45, sin: "-√2/2", cos: "-√2/2", tan: "1" },
    { deg: 240, rad: "4π/3",  quadrant: 3, refAngle: 60, sin: "-√3/2", cos: "-1/2",  tan: "√3" },
    { deg: 270, rad: "3π/2",  quadrant: 0, refAngle: 90, sin: "-1",    cos: "0",     tan: "undefined" },
    { deg: 300, rad: "5π/3",  quadrant: 4, refAngle: 60, sin: "-√3/2", cos: "1/2",   tan: "-√3" },
    { deg: 315, rad: "7π/4",  quadrant: 4, refAngle: 45, sin: "-√2/2", cos: "√2/2",  tan: "-1" },
    { deg: 330, rad: "11π/6", quadrant: 4, refAngle: 30, sin: "-1/2",  cos: "√3/2",  tan: "-√3/3" },
    { deg: 360, rad: "2π",    quadrant: 0, refAngle: 0,  sin: "0",     cos: "1",     tan: "0" }
  ];

  var byDeg = {};
  for (var i = 0; i < angles.length; i++) {
    byDeg[angles[i].deg] = angles[i];
  }

  var valuePools = {
    sin: ["0", "1/2", "√2/2", "√3/2", "1", "-1/2", "-√2/2", "-√3/2", "-1"],
    cos: ["0", "1/2", "√2/2", "√3/2", "1", "-1/2", "-√2/2", "-√3/2", "-1"],
    tan: ["0", "1", "-1", "√3", "-√3", "√3/3", "-√3/3", "undefined"]
  };

  root.RCG.util = util;
  root.RCG.data = {
    angles: angles,
    byDeg: byDeg,
    degreeOptions: angles.map(function (angle) { return angle.deg; }),
    radianOptions: angles.map(function (angle) { return angle.rad; }),
    valuePools: valuePools
  };
})(typeof window !== "undefined" ? window : globalThis);
