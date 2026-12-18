/* ShowWork Math - calculation engine.
   Every function takes an object of values and returns either
   { error: "message" } or { answers: [{label, value}], steps: ["..."] }. */
(function (root) {
  'use strict';

  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function fmt(n) {
    if (!isNum(n)) return String(n);
    var r = Number(n.toFixed(6));
    if (r === 0) r = 0; // turns -0 into 0
    return String(r);
  }
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }
  function err(m) { return { error: m }; }
  function par(n) { return n < 0 ? '(' + n + ')' : String(n); }
  function coefX(a) {
    if (a === 1) return 'x';
    if (a === -1) return '-x';
    return fmt(a) + 'x';
  }
  function frac(n, d) {
    var g = gcd(n, d); n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return d === 1 ? String(n) : n + '/' + d;
  }
  function parseList(str) {
    if (typeof str !== 'string') return null;
    var parts = str.split(/[\s,;]+/).filter(function (p) { return p !== ''; });
    if (!parts.length) return null;
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var n = Number(parts[i]);
      if (!isFinite(n)) return null;
      out.push(n);
    }
    return out;
  }

  /* ---------- Percentages ---------- */
  function percentOf(v) {
    if (!isNum(v.x) || !isNum(v.y)) return err('Enter both numbers.');
    var dec = v.x / 100, ans = dec * v.y;
    return {
      answers: [{ label: fmt(v.x) + '% of ' + fmt(v.y) + ' =', value: fmt(ans) }],
      steps: [
        'Turn the percent into a decimal by dividing by 100: ' + fmt(v.x) + ' ÷ 100 = ' + fmt(dec) + '.',
        'Multiply the decimal by ' + fmt(v.y) + ': ' + fmt(dec) + ' × ' + fmt(v.y) + ' = ' + fmt(ans) + '.'
      ]
    };
  }
  function percentIs(v) {
    if (!isNum(v.x) || !isNum(v.y)) return err('Enter both numbers.');
    if (v.y === 0) return err('The "out of" number cannot be 0.');
    var ratio = v.x / v.y, ans = ratio * 100;
    return {
      answers: [{ label: fmt(v.x) + ' is what % of ' + fmt(v.y) + '?', value: fmt(ans) + '%' }],
      steps: [
        'Divide the part by the whole: ' + fmt(v.x) + ' ÷ ' + fmt(v.y) + ' = ' + fmt(ratio) + '.',
        'Multiply by 100 to turn it into a percent: ' + fmt(ratio) + ' × 100 = ' + fmt(ans) + '%.'
      ]
    };
  }
  function percentChange(v) {
    if (!isNum(v.x) || !isNum(v.y)) return err('Enter both numbers.');
    if (v.x === 0) return err('The old value cannot be 0 (you cannot measure a percent change from zero).');
    var diff = v.y - v.x, ratio = diff / Math.abs(v.x), pct = ratio * 100;
    var word = pct > 0 ? 'increase' : (pct < 0 ? 'decrease' : 'change');
    return {
      answers: [{ label: 'Percent ' + word + ':', value: fmt(Math.abs(pct)) + '%' + (pct === 0 ? '' : (pct > 0 ? ' up' : ' down')) }],
      steps: [
        'Find the difference: new − old = ' + fmt(v.y) + ' − ' + par(Number(fmt(v.x))) + ' = ' + fmt(diff) + '.',
        'Divide by the old value: ' + fmt(diff) + ' ÷ ' + fmt(Math.abs(v.x)) + ' = ' + fmt(ratio) + '.',
        'Multiply by 100: ' + fmt(ratio) + ' × 100 = ' + fmt(pct) + '%.',
        pct > 0 ? 'The value went up by ' + fmt(pct) + '%.' : (pct < 0 ? 'The value went down by ' + fmt(-pct) + '%.' : 'The value did not change.')
      ]
    };
  }

  function percentUp(v) {
    if (!isNum(v.x) || !isNum(v.y)) return err('Enter both numbers.');
    var dec = v.x / 100, add = v.y * dec, ans = v.y + add;
    return {
      answers: [{ label: fmt(v.y) + ' increased by ' + fmt(v.x) + '% =', value: fmt(ans) }, { label: 'Amount of the increase:', value: fmt(add) }],
      steps: [
        'Turn the percent into a decimal by dividing by 100: ' + fmt(v.x) + ' ÷ 100 = ' + fmt(dec) + '.',
        'Find the amount of the increase: ' + fmt(v.y) + ' × ' + fmt(dec) + ' = ' + fmt(add) + '.',
        'Add it to the original number: ' + fmt(v.y) + ' + ' + fmt(add) + ' = ' + fmt(ans) + '.',
        'Shortcut: multiply by ' + fmt(1 + dec) + ' (that is 1 + ' + fmt(dec) + ') to get the new number in one step.'
      ]
    };
  }
  function percentDown(v) {
    if (!isNum(v.x) || !isNum(v.y)) return err('Enter both numbers.');
    var dec = v.x / 100, sub = v.y * dec, ans = v.y - sub;
    return {
      answers: [{ label: fmt(v.y) + ' decreased by ' + fmt(v.x) + '% =', value: fmt(ans) }, { label: 'Amount of the decrease:', value: fmt(sub) }],
      steps: [
        'Turn the percent into a decimal by dividing by 100: ' + fmt(v.x) + ' ÷ 100 = ' + fmt(dec) + '.',
        'Find the amount of the decrease: ' + fmt(v.y) + ' × ' + fmt(dec) + ' = ' + fmt(sub) + '.',
        'Subtract it from the original number: ' + fmt(v.y) + ' − ' + fmt(sub) + ' = ' + fmt(ans) + '.',
        'Shortcut: multiply by ' + fmt(1 - dec) + ' (that is 1 − ' + fmt(dec) + ') to get the new number in one step.'
      ]
    };
  }

  /* ---------- Fractions ---------- */
  function fraction(v) {
    var n1 = v.n1, d1 = v.d1, n2 = v.n2, d2 = v.d2, op = v.op;
    var w1 = isNum(v.w1) ? v.w1 : 0, w2 = isNum(v.w2) ? v.w2 : 0;
    var all = [n1, d1, n2, d2, w1, w2];
    for (var i = 0; i < 6; i++) {
      if (!isNum(all[i]) || !Number.isInteger(all[i])) return err('Use whole numbers for the whole parts, tops and bottoms.');
    }
    if (d1 === 0 || d2 === 0) return err('A denominator (the bottom number) cannot be 0.');
    if (d1 < 0) { n1 = -n1; d1 = -d1; }
    if (d2 < 0) { n2 = -n2; d2 = -d2; }
    var steps = [];
    if (w1 !== 0) {
      if (n1 < 0) return err('For a mixed number, put the minus sign on the whole number and keep the top positive.');
      var m1 = (w1 < 0 ? -1 : 1) * (Math.abs(w1) * d1 + n1);
      steps.push('Turn the mixed number ' + w1 + ' ' + n1 + '/' + d1 + ' into an improper fraction: ' + (w1 < 0 ? '−' : '') + '(' + Math.abs(w1) + ' × ' + d1 + ' + ' + n1 + ') ÷ ' + d1 + ' = ' + m1 + '/' + d1 + '.');
      n1 = m1;
    }
    if (w2 !== 0) {
      if (n2 < 0) return err('For a mixed number, put the minus sign on the whole number and keep the top positive.');
      var m2 = (w2 < 0 ? -1 : 1) * (Math.abs(w2) * d2 + n2);
      steps.push('Turn the mixed number ' + w2 + ' ' + n2 + '/' + d2 + ' into an improper fraction: ' + (w2 < 0 ? '−' : '') + '(' + Math.abs(w2) + ' × ' + d2 + ' + ' + n2 + ') ÷ ' + d2 + ' = ' + m2 + '/' + d2 + '.');
      n2 = m2;
    }
    var f1 = n1 + '/' + d1, f2 = n2 + '/' + d2, rn, rd;

    if (op === 'add' || op === 'sub') {
      var L = d1 / gcd(d1, d2) * d2, a = n1 * (L / d1), b = n2 * (L / d2);
      steps.push('Find a common denominator: the least common multiple of ' + d1 + ' and ' + d2 + ' is ' + L + '.');
      steps.push('Rewrite each fraction over ' + L + ': ' + f1 + ' = ' + a + '/' + L + ' and ' + f2 + ' = ' + b + '/' + L + '.');
      rn = op === 'add' ? a + b : a - b; rd = L;
      steps.push((op === 'add' ? 'Add' : 'Subtract') + ' the tops and keep the bottom: ' + a + (op === 'add' ? ' + ' : ' − ') + par(b) + ' = ' + rn + ', so the result is ' + rn + '/' + rd + '.');
    } else if (op === 'mul') {
      rn = n1 * n2; rd = d1 * d2;
      steps.push('Multiply the tops: ' + n1 + ' × ' + par(n2) + ' = ' + rn + '.');
      steps.push('Multiply the bottoms: ' + d1 + ' × ' + d2 + ' = ' + rd + '.');
    } else if (op === 'div') {
      if (n2 === 0) return err('You cannot divide by a fraction whose top is 0.');
      steps.push('Dividing by a fraction means multiplying by its reciprocal (flip it): ' + f1 + ' ÷ ' + f2 + ' = ' + f1 + ' × ' + d2 + '/' + n2 + '.');
      rn = n1 * d2; rd = d1 * n2;
      if (rd < 0) { rn = -rn; rd = -rd; }
      steps.push('Multiply across: ' + n1 + ' × ' + d2 + ' = ' + rn + ' on top and ' + d1 + ' × ' + Math.abs(n2) + ' = ' + rd + ' on the bottom.');
    } else {
      return err('Pick an operation.');
    }

    var sn, sd;
    if (rn === 0) {
      sn = 0; sd = 1;
      steps.push('The top is 0, so the answer is 0.');
    } else {
      var g = gcd(rn, rd);
      sn = rn / g; sd = rd / g;
      if (g > 1) steps.push('Simplify: the greatest common factor of ' + Math.abs(rn) + ' and ' + rd + ' is ' + g + ', so divide the top and bottom by ' + g + ' to get ' + sn + '/' + sd + '.');
      else steps.push(rn + '/' + rd + ' is already in lowest terms.');
    }
    var answers = [{ label: 'Answer:', value: sd === 1 ? String(sn) : sn + '/' + sd }];
    if (sd !== 1 && Math.abs(sn) > sd) {
      var whole = Math.trunc(sn / sd), rem = Math.abs(sn) % sd;
      answers.push({ label: 'Mixed number:', value: whole + ' ' + rem + '/' + sd });
      steps.push('As a mixed number: ' + Math.abs(sn) + ' ÷ ' + sd + ' = ' + Math.abs(whole) + ' remainder ' + rem + ', so ' + whole + ' ' + rem + '/' + sd + '.');
    }
    if (sd !== 1) answers.push({ label: 'Decimal:', value: fmt(sn / sd) });
    return { answers: answers, steps: steps };
  }

  /* ---------- Linear equation ---------- */
  function linear(v) {
    if (!isNum(v.a) || !isNum(v.b) || !isNum(v.c)) return err('Enter a, b and c.');
    if (v.a === 0) return err('"a" cannot be 0. If a is 0 there is no x left to solve for.');
    var a = v.a, b = v.b, c = v.c;
    var eq = coefX(a) + (b < 0 ? ' - ' + fmt(-b) : ' + ' + fmt(b)) + ' = ' + fmt(c);
    var rhs = c - b, x = rhs / a;
    var steps = ['Start with: ' + eq + '.'];
    if (b === 0) steps.push('There is nothing to move: b is 0, so ' + coefX(a) + ' = ' + fmt(c) + '.');
    else steps.push((b > 0 ? 'Subtract ' + fmt(b) : 'Add ' + fmt(-b)) + ' on both sides: ' + coefX(a) + ' = ' + fmt(c) + (b > 0 ? ' - ' + fmt(b) : ' + ' + fmt(-b)) + ' = ' + fmt(rhs) + '.');
    if (a === 1) steps.push('x is already alone: x = ' + fmt(x) + '.');
    else steps.push('Divide both sides by ' + fmt(a) + ': x = ' + fmt(rhs) + ' ÷ ' + par(Number(fmt(a))) + ' = ' + fmt(x) + '.');
    var check = a * x + b;
    steps.push('Check: ' + fmt(a) + ' × ' + par(Number(fmt(x))) + ' + ' + par(Number(fmt(b))) + ' = ' + fmt(check) + (Math.abs(check - c) < 1e-9 ? ', which matches the right side (' + fmt(c) + '). ✓' : ' (rounded).'));
    return { answers: [{ label: 'x =', value: fmt(x) }], steps: steps };
  }

  /* ---------- Quadratic ---------- */
  function quadratic(v) {
    var a = v.a, b = v.b, c = v.c;
    if (!isNum(a) || !isNum(b) || !isNum(c)) return err('Enter a, b and c.');
    if (a === 0) return err('"a" cannot be 0. That makes it a straight line, not a quadratic. Try the Linear Equation Solver.');
    var D = b * b - 4 * a * c, steps = [], ans = [];
    steps.push('Match your equation to ax² + bx + c = 0: a = ' + fmt(a) + ', b = ' + fmt(b) + ', c = ' + fmt(c) + '.');
    steps.push('Find the discriminant: D = b² − 4ac = ' + par(Number(fmt(b))) + '² − 4 × ' + par(Number(fmt(a))) + ' × ' + par(Number(fmt(c))) + ' = ' + fmt(D) + '.');
    var h = -b / (2 * a), k = a * h * h + b * h + c;
    if (D > 0) {
      var s = Math.sqrt(D), x1 = (-b + s) / (2 * a), x2 = (-b - s) / (2 * a);
      steps.push('D is positive, so there are two real solutions. Use x = (−b ± √D) ÷ (2a), where √D = ' + fmt(s) + '.');
      steps.push('x1 = (' + fmt(-b) + ' + ' + fmt(s) + ') ÷ ' + fmt(2 * a) + ' = ' + fmt(x1) + '.');
      steps.push('x2 = (' + fmt(-b) + ' − ' + fmt(s) + ') ÷ ' + fmt(2 * a) + ' = ' + fmt(x2) + '.');
      ans.push({ label: 'x1 =', value: fmt(x1) }, { label: 'x2 =', value: fmt(x2) });
    } else if (D === 0) {
      steps.push('D is 0, so there is exactly one solution (a repeated root): x = −b ÷ (2a) = ' + fmt(-b) + ' ÷ ' + fmt(2 * a) + ' = ' + fmt(h) + '.');
      ans.push({ label: 'x =', value: fmt(h) });
    } else {
      var im = Math.abs(Math.sqrt(-D) / (2 * a));
      steps.push('D is negative, so there are no real solutions. The two solutions are complex numbers: x = −b ÷ (2a) ± (√(−D) ÷ (2a)) i.');
      steps.push('Real part: ' + fmt(-b) + ' ÷ ' + fmt(2 * a) + ' = ' + fmt(h) + '. Imaginary part: √' + fmt(-D) + ' ÷ ' + fmt(Math.abs(2 * a)) + ' = ' + fmt(im) + '.');
      ans.push({ label: 'x1 =', value: fmt(h) + ' + ' + fmt(im) + 'i' }, { label: 'x2 =', value: fmt(h) + ' − ' + fmt(im) + 'i' });
    }
    steps.push('Bonus: the vertex of the parabola is at x = −b ÷ (2a) = ' + fmt(h) + ', and y = ' + fmt(k) + ' there.');
    ans.push({ label: 'Vertex:', value: '(' + fmt(h) + ', ' + fmt(k) + ')' });
    return { answers: ans, steps: steps };
  }

  /* ---------- Pythagorean theorem ---------- */
  function pythagHyp(v) {
    if (!isNum(v.a) || !isNum(v.b)) return err('Enter both legs.');
    if (v.a <= 0 || v.b <= 0) return err('Side lengths must be greater than 0.');
    var s = v.a * v.a + v.b * v.b, c = Math.sqrt(s);
    return {
      answers: [
        { label: 'Hypotenuse c =', value: fmt(c) },
        { label: 'Area:', value: fmt(v.a * v.b / 2) },
        { label: 'Perimeter:', value: fmt(v.a + v.b + c) }
      ],
      steps: [
        'Use a² + b² = c², where a and b are the legs and c is the hypotenuse.',
        'Square each leg and add: ' + fmt(v.a) + '² + ' + fmt(v.b) + '² = ' + fmt(v.a * v.a) + ' + ' + fmt(v.b * v.b) + ' = ' + fmt(s) + '.',
        'Take the square root: c = √' + fmt(s) + ' = ' + fmt(c) + '.',
        'Area of the triangle = ½ × a × b = ' + fmt(v.a * v.b / 2) + '. Perimeter = a + b + c = ' + fmt(v.a + v.b + c) + '.'
      ]
    };
  }
  function pythagLeg(v) {
    if (!isNum(v.a) || !isNum(v.c)) return err('Enter the known leg and the hypotenuse.');
    if (v.a <= 0 || v.c <= 0) return err('Side lengths must be greater than 0.');
    if (v.c <= v.a) return err('The hypotenuse is always the longest side, so it must be bigger than the leg.');
    var s = v.c * v.c - v.a * v.a, b = Math.sqrt(s);
    return {
      answers: [
        { label: 'Missing leg b =', value: fmt(b) },
        { label: 'Area:', value: fmt(v.a * b / 2) },
        { label: 'Perimeter:', value: fmt(v.a + b + v.c) }
      ],
      steps: [
        'Use a² + b² = c². Rearranged, b² = c² − a².',
        'Square and subtract: ' + fmt(v.c) + '² − ' + fmt(v.a) + '² = ' + fmt(v.c * v.c) + ' − ' + fmt(v.a * v.a) + ' = ' + fmt(s) + '.',
        'Take the square root: b = √' + fmt(s) + ' = ' + fmt(b) + '.',
        'Area of the triangle = ½ × a × b = ' + fmt(v.a * b / 2) + '. Perimeter = a + b + c = ' + fmt(v.a + b + v.c) + '.'
      ]
    };
  }

  /* ---------- Slope ---------- */
  function lineEq(m, b) {
    m = Number(m.toFixed(6)); b = Number(b.toFixed(6));
    if (m === 0) return 'y = ' + fmt(b);
    var s = 'y = ' + coefX(m);
    if (b > 0) s += ' + ' + fmt(b); else if (b < 0) s += ' - ' + fmt(-b);
    return s;
  }
  function slope(v) {
    var x1 = v.x1, y1 = v.y1, x2 = v.x2, y2 = v.y2;
    if (!isNum(x1) || !isNum(y1) || !isNum(x2) || !isNum(y2)) return err('Enter all four coordinates.');
    if (x1 === x2 && y1 === y2) return err('The two points are the same point. Enter two different points.');
    var dx = x2 - x1, dy = y2 - y1, dist = Math.sqrt(dx * dx + dy * dy);
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var steps = [], ans = [];
    steps.push('Slope is rise over run: m = (y2 − y1) ÷ (x2 − x1).');
    if (dx === 0) {
      steps.push('Run = ' + fmt(x2) + ' − ' + par(Number(fmt(x1))) + ' = 0. You cannot divide by 0, so the slope is undefined and the line is vertical.');
      steps.push('Every point on the line has x = ' + fmt(x1) + ', so the equation is x = ' + fmt(x1) + '.');
      ans.push({ label: 'Slope:', value: 'undefined (vertical line)' }, { label: 'Equation:', value: 'x = ' + fmt(x1) });
    } else {
      var m = dy / dx, b = y1 - m * x1;
      var mText = (Number.isInteger(dx) && Number.isInteger(dy)) ? frac(dy, dx) : fmt(m);
      steps.push('Rise = ' + fmt(y2) + ' − ' + par(Number(fmt(y1))) + ' = ' + fmt(dy) + ' and run = ' + fmt(x2) + ' − ' + par(Number(fmt(x1))) + ' = ' + fmt(dx) + '.');
      steps.push('m = ' + fmt(dy) + ' ÷ ' + par(Number(fmt(dx))) + ' = ' + mText + (mText.indexOf('/') > -1 ? ' ≈ ' + fmt(m) : '') + '.');
      steps.push('Find the y-intercept with b = y1 − m × x1 = ' + fmt(y1) + ' − ' + par(Number(fmt(m))) + ' × ' + par(Number(fmt(x1))) + ' = ' + fmt(b) + '.');
      steps.push('Put it in y = mx + b form: ' + lineEq(m, b) + '.');
      ans.push({ label: 'Slope m =', value: mText + (mText.indexOf('/') > -1 ? ' ≈ ' + fmt(m) : '') }, { label: 'Equation:', value: lineEq(m, b) });
    }
    steps.push('Distance between the points = √((x2 − x1)² + (y2 − y1)²) = √(' + fmt(dx * dx) + ' + ' + fmt(dy * dy) + ') = ' + fmt(dist) + '.');
    steps.push('Midpoint = ((x1 + x2) ÷ 2, (y1 + y2) ÷ 2) = (' + fmt(mx) + ', ' + fmt(my) + ').');
    ans.push({ label: 'Distance:', value: fmt(dist) }, { label: 'Midpoint:', value: '(' + fmt(mx) + ', ' + fmt(my) + ')' });
    return { answers: ans, steps: steps };
  }

  /* ---------- GCF and LCM ---------- */
  function primeFactors(n) {
    var out = [];
    while (n % 2 === 0) { out.push(2); n /= 2; }
    for (var p = 3; p * p <= n; p += 2) {
      while (n % p === 0) { out.push(p); n /= p; }
    }
    if (n > 1) out.push(n);
    return out;
  }
  function euclid(a, b, steps) {
    var x = Math.max(a, b), y = Math.min(a, b);
    while (y) {
      var q = Math.floor(x / y), r = x % y;
      steps.push(x + ' = ' + q + ' × ' + y + ' + ' + r);
      x = y; y = r;
    }
    return x;
  }
  function gcdlcm(v) {
    var xs = parseList(v.list);
    if (!xs) return err('Type whole numbers separated by commas or spaces, like 12, 18, 24.');
    if (xs.length < 2) return err('Enter at least two numbers.');
    if (xs.length > 10) return err('Enter ten numbers or fewer.');
    for (var i = 0; i < xs.length; i++) {
      if (!Number.isInteger(xs[i]) || xs[i] < 1 || xs[i] > 1e9) return err('Use whole numbers from 1 to 1,000,000,000.');
    }
    var steps = ['Prime factors of each number:'];
    xs.forEach(function (n) {
      var pf = primeFactors(n);
      steps.push(n + (pf.length ? ' = ' + pf.join(' × ') : ' has no prime factors'));
    });
    steps.push("Greatest common factor, using Euclid's method (divide, then repeat with the remainder until it is 0; the last divisor is the answer):");
    var g = xs[0];
    for (var j = 1; j < xs.length; j++) {
      steps.push('gcd(' + g + ', ' + xs[j] + '):');
      g = euclid(g, xs[j], steps);
      steps.push('= ' + g);
    }
    steps.push('Least common multiple: lcm(a, b) = a × b ÷ gcd(a, b).');
    var l = xs[0];
    for (var k = 1; k < xs.length; k++) {
      var gg = gcd(l, xs[k]), next = l / gg * xs[k];
      if (next > 9007199254740991) return err('Those numbers are too large for an exact LCM.');
      steps.push('lcm(' + l + ', ' + xs[k] + ') = ' + l + ' × ' + xs[k] + ' ÷ ' + gg + ' = ' + next);
      l = next;
    }
    return { answers: [{ label: 'GCF =', value: String(g) }, { label: 'LCM =', value: String(l) }], steps: steps };
  }

  /* ---------- Statistics ---------- */
  function stats(v) {
    var xs = parseList(v.list);
    if (!xs) return err('Type numbers separated by commas or spaces, like 3, 7, 7, 2, 9.');
    if (xs.length > 500) return err('Enter 500 numbers or fewer.');
    var n = xs.length, sum = 0, i;
    for (i = 0; i < n; i++) sum += xs[i];
    var mean = sum / n;
    var sorted = xs.slice().sort(function (a, b) { return a - b; });
    var median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    var counts = {}, order = [];
    xs.forEach(function (x) { var key = fmt(x); if (!counts[key]) { counts[key] = { v: x, c: 0 }; order.push(key); } counts[key].c++; });
    var maxC = 0;
    order.forEach(function (key) { if (counts[key].c > maxC) maxC = counts[key].c; });
    var modes = [];
    if (maxC > 1) order.forEach(function (key) { if (counts[key].c === maxC) modes.push(counts[key].v); });
    modes.sort(function (a, b) { return a - b; });
    var range = sorted[n - 1] - sorted[0];
    var ssq = 0;
    for (i = 0; i < n; i++) ssq += (xs[i] - mean) * (xs[i] - mean);
    var popVar = ssq / n, popSd = Math.sqrt(popVar);
    var sampVar = n > 1 ? ssq / (n - 1) : NaN, sampSd = n > 1 ? Math.sqrt(sampVar) : NaN;
    var list = function (a) { return a.map(fmt).join(', '); };

    var steps = [];
    steps.push('Sort the numbers from smallest to largest: ' + list(sorted) + '.');
    steps.push('Count = ' + n + '. Sum = ' + fmt(sum) + '.');
    steps.push('Mean = sum ÷ count = ' + fmt(sum) + ' ÷ ' + n + ' = ' + fmt(mean) + '.');
    if (n % 2) steps.push('Median: there are ' + n + ' numbers (an odd count), so the median is the middle one: ' + fmt(median) + '.');
    else steps.push('Median: there are ' + n + ' numbers (an even count), so average the two middle ones: (' + fmt(sorted[n / 2 - 1]) + ' + ' + fmt(sorted[n / 2]) + ') ÷ 2 = ' + fmt(median) + '.');
    steps.push(modes.length ? 'Mode: ' + list(modes) + ' appears ' + maxC + ' times, more than any other value.' : 'Mode: every value appears only once, so there is no mode.');
    steps.push('Range = largest − smallest = ' + fmt(sorted[n - 1]) + ' − ' + par(Number(fmt(sorted[0]))) + ' = ' + fmt(range) + '.');
    steps.push('Add up the squared distances from the mean: ' + fmt(ssq) + '.');
    steps.push('Population variance = ' + fmt(ssq) + ' ÷ ' + n + ' = ' + fmt(popVar) + ', so population standard deviation = √' + fmt(popVar) + ' = ' + fmt(popSd) + '.');
    if (n > 1) steps.push('Sample variance = ' + fmt(ssq) + ' ÷ ' + (n - 1) + ' = ' + fmt(sampVar) + ', so sample standard deviation = √' + fmt(sampVar) + ' = ' + fmt(sampSd) + '.');
    var ans = [
      { label: 'Mean:', value: fmt(mean) },
      { label: 'Median:', value: fmt(median) },
      { label: 'Mode:', value: modes.length ? list(modes) : 'none' },
      { label: 'Range:', value: fmt(range) },
      { label: 'Sum:', value: fmt(sum) },
      { label: 'Count:', value: String(n) },
      { label: 'Std dev (population):', value: fmt(popSd) }
    ];
    if (n > 1) ans.push({ label: 'Std dev (sample):', value: fmt(sampSd) });
    return { answers: ans, steps: steps };
  }

  /* ---------- Right triangle trig ---------- */
  function trig(v) {
    var A = v.angle, len = v.len, known = v.known;
    if (!isNum(A) || !isNum(len)) return err('Enter the angle and the side length.');
    if (A <= 0 || A >= 90) return err('The angle must be between 0 and 90 degrees (the other angle is the right angle).');
    if (len <= 0) return err('The side length must be greater than 0.');
    var rad = A * Math.PI / 180, s = Math.sin(rad), c = Math.cos(rad), t = Math.tan(rad);
    var opp, adj, hyp, steps = [];
    steps.push('Remember SOH-CAH-TOA: sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.');
    steps.push('For ' + fmt(A) + '°: sin = ' + fmt(s) + ', cos = ' + fmt(c) + ', tan = ' + fmt(t) + '.');
    if (known === 'opposite') {
      opp = len; hyp = len / s; adj = len / t;
      steps.push('You know the opposite side. From sin: hypotenuse = opposite ÷ sin(' + fmt(A) + '°) = ' + fmt(len) + ' ÷ ' + fmt(s) + ' = ' + fmt(hyp) + '.');
      steps.push('From tan: adjacent = opposite ÷ tan(' + fmt(A) + '°) = ' + fmt(len) + ' ÷ ' + fmt(t) + ' = ' + fmt(adj) + '.');
    } else if (known === 'adjacent') {
      adj = len; hyp = len / c; opp = len * t;
      steps.push('You know the adjacent side. From cos: hypotenuse = adjacent ÷ cos(' + fmt(A) + '°) = ' + fmt(len) + ' ÷ ' + fmt(c) + ' = ' + fmt(hyp) + '.');
      steps.push('From tan: opposite = adjacent × tan(' + fmt(A) + '°) = ' + fmt(len) + ' × ' + fmt(t) + ' = ' + fmt(opp) + '.');
    } else if (known === 'hypotenuse') {
      hyp = len; opp = len * s; adj = len * c;
      steps.push('You know the hypotenuse. From sin: opposite = hypotenuse × sin(' + fmt(A) + '°) = ' + fmt(len) + ' × ' + fmt(s) + ' = ' + fmt(opp) + '.');
      steps.push('From cos: adjacent = hypotenuse × cos(' + fmt(A) + '°) = ' + fmt(len) + ' × ' + fmt(c) + ' = ' + fmt(adj) + '.');
    } else {
      return err('Pick which side you know.');
    }
    var B = 90 - A;
    steps.push('The angles of a triangle add to 180°, and one is 90°, so the other angle is 90° − ' + fmt(A) + '° = ' + fmt(B) + '°.');
    return {
      answers: [
        { label: 'Opposite:', value: fmt(opp) },
        { label: 'Adjacent:', value: fmt(adj) },
        { label: 'Hypotenuse:', value: fmt(hyp) },
        { label: 'Other angle:', value: fmt(B) + '°' }
      ],
      steps: steps
    };
  }
  function trigAngle(v) {
    if (!isNum(v.opp) || !isNum(v.adj)) return err('Enter both sides.');
    if (v.opp <= 0 || v.adj <= 0) return err('Side lengths must be greater than 0.');
    var ratio = v.opp / v.adj, A = Math.atan(ratio) * 180 / Math.PI, B = 90 - A;
    var hyp = Math.sqrt(v.opp * v.opp + v.adj * v.adj);
    return {
      answers: [
        { label: 'Angle A =', value: fmt(A) + '°' },
        { label: 'Other angle:', value: fmt(B) + '°' },
        { label: 'Hypotenuse:', value: fmt(hyp) }
      ],
      steps: [
        'tan(A) = opposite ÷ adjacent = ' + fmt(v.opp) + ' ÷ ' + fmt(v.adj) + ' = ' + fmt(ratio) + '.',
        'Use the inverse tangent to get the angle: A = tan⁻¹(' + fmt(ratio) + ') = ' + fmt(A) + '°.',
        'The other angle is 90° − ' + fmt(A) + '° = ' + fmt(B) + '°.',
        'Hypotenuse (Pythagorean theorem) = √(' + fmt(v.opp) + '² + ' + fmt(v.adj) + '²) = ' + fmt(hyp) + '.'
      ]
    };
  }

  /* ---------- Polynomials: derivative and integral ---------- */
  var POLY_HELP = 'Type a polynomial using whole-number powers, like 3x^4 - 2x^2 + 5x - 7.';
  function parsePoly(str) {
    if (typeof str !== 'string' || !str.trim()) return { error: POLY_HELP };
    var s = str.toLowerCase().replace(/\s+/g, '').replace(/\*/g, '').replace(/−/g, '-');
    if (!/^[0-9x^.+\-]+$/.test(s)) return { error: 'Only numbers, x, ^, + and - are allowed. ' + POLY_HELP };
    s = s.replace(/-/g, '+-');
    var parts = s.split('+').filter(function (p) { return p !== ''; });
    if (!parts.length) return { error: POLY_HELP };
    var map = {}, num = /^-?(\d+\.?\d*|\.\d+)$/;
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i], coef, exp, xi = t.indexOf('x');
      if (xi === -1) {
        if (!num.test(t)) return { error: 'Could not read "' + t + '". ' + POLY_HELP };
        coef = parseFloat(t); exp = 0;
      } else {
        var cs = t.slice(0, xi), rest = t.slice(xi + 1);
        if (cs === '') coef = 1;
        else if (cs === '-') coef = -1;
        else if (num.test(cs)) coef = parseFloat(cs);
        else return { error: 'Could not read "' + t + '". ' + POLY_HELP };
        if (rest === '') exp = 1;
        else if (/^\^\d+$/.test(rest)) exp = parseInt(rest.slice(1), 10);
        else return { error: 'Could not read "' + t + '". Use whole-number powers like x^3. ' + POLY_HELP };
        if (exp > 50) return { error: 'Keep powers at 50 or below.' };
      }
      map[exp] = (map[exp] || 0) + coef;
    }
    return { map: map };
  }
  function termBody(t) {
    var m = (t.mag.indexOf('/') > -1 && t.exp > 0) ? '(' + t.mag + ')' : t.mag;
    if (t.exp === 0) return t.mag;
    var x = t.exp === 1 ? 'x' : 'x^' + t.exp;
    return (t.one ? '' : m) + x;
  }
  function joinTerms(list) {
    var out = '';
    for (var i = 0; i < list.length; i++) {
      var t = list[i], body = termBody(t);
      if (i === 0) out += (t.neg ? '-' : '') + body;
      else out += (t.neg ? ' - ' : ' + ') + body;
    }
    return out || '0';
  }
  function polyList(map) {
    var exps = Object.keys(map).map(Number).sort(function (a, b) { return b - a; }), list = [];
    exps.forEach(function (e) {
      var c = map[e];
      if (c !== 0) list.push({ neg: c < 0, mag: fmt(Math.abs(c)), one: Math.abs(c) === 1, exp: e });
    });
    return list;
  }
  function evalPoly(map, x) {
    var s = 0;
    Object.keys(map).forEach(function (k) { s += map[k] * Math.pow(x, Number(k)); });
    return s;
  }
  function oneTerm(c, e) { return joinTerms([{ neg: c < 0, mag: fmt(Math.abs(c)), one: Math.abs(c) === 1, exp: e }]); }
  function xPart(e) { return e === 0 ? '' : (e === 1 ? 'x' : 'x^' + e); }

  function derivative(v) {
    var p = parsePoly(v.poly);
    if (p.error) return err(p.error);
    var map = p.map, f = joinTerms(polyList(map));
    var steps = ['Your function: f(x) = ' + f + '.',
      'Power rule: the derivative of c·x^n is c·n·x^(n−1). Multiply by the power, then lower the power by 1. The derivative of a plain number is 0.'];
    var d = {}, exps = Object.keys(map).map(Number).sort(function (a, b) { return b - a; });
    exps.forEach(function (e) {
      var c = map[e];
      if (c === 0) return;
      if (e === 0) {
        steps.push('d/dx[' + fmt(c) + '] = 0, because a constant does not change.');
      } else {
        var nc = c * e;
        d[e - 1] = (d[e - 1] || 0) + nc;
        steps.push('d/dx[' + oneTerm(c, e) + '] = ' + fmt(c) + ' × ' + e + xPart(e - 1) + ' = ' + oneTerm(nc, e - 1) + '.');
      }
    });
    var res = joinTerms(polyList(d));
    steps.push('Add the pieces together: f\'(x) = ' + res + '.');
    var ans = [{ label: "f'(x) =", value: res }];
    if (isNum(v.at)) {
      var val = evalPoly(d, v.at);
      steps.push('Plug in x = ' + fmt(v.at) + ': f\'(' + fmt(v.at) + ') = ' + fmt(val) + '.');
      ans.push({ label: "f'(" + fmt(v.at) + ') =', value: fmt(val) });
    }
    return { answers: ans, steps: steps };
  }

  function integTerm(c, e) {
    var n1 = e + 1;
    if (Number.isInteger(c)) {
      var g = gcd(Math.abs(c), n1), p = c / g, q = n1 / g;
      return { neg: p < 0, mag: q === 1 ? String(Math.abs(p)) : Math.abs(p) + '/' + q, one: q === 1 && Math.abs(p) === 1, exp: n1 };
    }
    var val = c / n1;
    return { neg: val < 0, mag: fmt(Math.abs(val)), one: Math.abs(val) === 1, exp: n1 };
  }
  function integral(v) {
    var p = parsePoly(v.poly);
    if (p.error) return err(p.error);
    var hasLo = isNum(v.lo), hasHi = isNum(v.hi);
    if (hasLo !== hasHi) return err('Enter both limits for a definite integral, or leave both blank.');
    var map = p.map, f = joinTerms(polyList(map));
    var steps = ['Your function: f(x) = ' + f + '.',
      'Reverse power rule: the integral of c·x^n is c·x^(n+1) ÷ (n+1). Raise the power by 1, then divide by the new power. Add + C at the end.'];
    var terms = [], F = {}, exps = Object.keys(map).map(Number).sort(function (a, b) { return b - a; });
    exps.forEach(function (e) {
      var c = map[e];
      if (c === 0) return;
      var t = integTerm(c, e);
      terms.push(t);
      F[e + 1] = c / (e + 1);
      steps.push('∫ ' + oneTerm(c, e) + ' dx = ' + fmt(c) + xPart(e + 1) + ' ÷ ' + (e + 1) + ' = ' + joinTerms([t]) + '.');
    });
    var body = terms.length ? joinTerms(terms) + ' + C' : 'C';
    steps.push('Add the pieces and the constant of integration: ∫ f(x) dx = ' + body + '.');
    var ans = [{ label: '∫ f(x) dx =', value: body }];
    if (hasLo) {
      var Fhi = evalPoly(F, v.hi), Flo = evalPoly(F, v.lo);
      steps.push('Definite integral from ' + fmt(v.lo) + ' to ' + fmt(v.hi) + ': find F(upper) − F(lower), where F is the antiderivative (the + C cancels).');
      steps.push('F(' + fmt(v.hi) + ') = ' + fmt(Fhi) + ' and F(' + fmt(v.lo) + ') = ' + fmt(Flo) + '.');
      steps.push(fmt(Fhi) + ' − ' + par(Number(fmt(Flo))) + ' = ' + fmt(Fhi - Flo) + '.');
      ans.push({ label: 'From ' + fmt(v.lo) + ' to ' + fmt(v.hi) + ' =', value: fmt(Fhi - Flo) });
    }
    return { answers: ans, steps: steps };
  }

  /* ---------- Inflation (US CPI-U annual averages, 1982-84 = 100) ---------- */
  /* Source: U.S. Bureau of Labor Statistics CPI-U, U.S. city average, all items, not seasonally adjusted.
     1913-2024 are annual averages. 2025 is the average of the 11 months BLS published
     (October 2025 was not collected during the federal funding lapse). */
  var CPI = {
    1913:9.9,1914:10.0,1915:10.1,1916:10.9,1917:12.8,1918:15.1,1919:17.3,1920:20.0,1921:17.9,1922:16.8,
    1923:17.1,1924:17.1,1925:17.5,1926:17.7,1927:17.4,1928:17.1,1929:17.1,1930:16.7,1931:15.2,1932:13.7,
    1933:13.0,1934:13.4,1935:13.7,1936:13.9,1937:14.4,1938:14.1,1939:13.9,1940:14.0,1941:14.7,1942:16.3,
    1943:17.3,1944:17.6,1945:18.0,1946:19.5,1947:22.3,1948:24.1,1949:23.8,1950:24.1,1951:26.0,1952:26.5,
    1953:26.7,1954:26.9,1955:26.8,1956:27.2,1957:28.1,1958:28.9,1959:29.1,1960:29.6,1961:29.9,1962:30.2,
    1963:30.6,1964:31.0,1965:31.5,1966:32.4,1967:33.4,1968:34.8,1969:36.7,1970:38.8,1971:40.5,1972:41.8,
    1973:44.4,1974:49.3,1975:53.8,1976:56.9,1977:60.6,1978:65.2,1979:72.6,1980:82.4,1981:90.9,1982:96.5,
    1983:99.6,1984:103.9,1985:107.6,1986:109.6,1987:113.6,1988:118.3,1989:124.0,1990:130.7,1991:136.2,1992:140.3,
    1993:144.5,1994:148.2,1995:152.4,1996:156.9,1997:160.5,1998:163.0,1999:166.6,2000:172.2,2001:177.1,2002:179.9,
    2003:184.0,2004:188.9,2005:195.3,2006:201.6,2007:207.342,2008:215.303,2009:214.537,2010:218.056,2011:224.939,2012:229.594,
    2013:232.957,2014:236.736,2015:237.017,2016:240.007,2017:245.12,2018:251.107,2019:255.657,2020:258.811,2021:270.97,2022:292.655,
    2023:304.702,2024:313.689,2025:321.943
  };
  var CPI_FIRST = 1913, CPI_LAST = 2025;

  function commas(s) { return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function money(n) {
    var neg = n < 0, s = Math.abs(n).toFixed(2).split('.');
    return (neg ? '-' : '') + '$' + commas(s[0]) + '.' + s[1];
  }
  function pct(n) { return Number(n.toFixed(2)) + '%'; }
  function cpiText(y) { return String(CPI[y]); }

  function inflationCpi(v) {
    if (!isNum(v.amt) || v.amt <= 0) return err('Enter an amount greater than 0.');
    if (v.amt > 1e12) return err('That amount is too large. Try something under one trillion.');
    var y1 = v.y1, y2 = v.y2;
    if (!isNum(y1) || !isNum(y2) || !Number.isInteger(y1) || !Number.isInteger(y2)) return err('Enter two whole years, like 2000 and 2025.');
    if (y1 < CPI_FIRST || y1 > CPI_LAST || y2 < CPI_FIRST || y2 > CPI_LAST) return err('Pick years from ' + CPI_FIRST + ' to ' + CPI_LAST + '. That is the range of official CPI data.');
    var c1 = CPI[y1], c2 = CPI[y2], ratio = c2 / c1, out = v.amt * ratio, steps = [];
    steps.push('Look up the Consumer Price Index (CPI-U, 1982-84 = 100) for each year: ' + y1 + ' was ' + cpiText(y1) + ' and ' + y2 + ' was ' + cpiText(y2) + '.');
    steps.push('Divide the later index by the earlier one to get the price ratio: ' + cpiText(y2) + ' ÷ ' + cpiText(y1) + ' = ' + Number(ratio.toFixed(6)) + '.');
    steps.push('Multiply your amount by the ratio: ' + money(v.amt) + ' × ' + Number(ratio.toFixed(6)) + ' = ' + money(out) + '.');
    var total = (ratio - 1) * 100;
    steps.push('Total change in prices: (' + Number(ratio.toFixed(6)) + ' − 1) × 100 = ' + pct(total) + '.');
    var yrs = Math.abs(y2 - y1), ans = [
      { label: money(v.amt) + ' in ' + y1 + ' is worth', value: money(out) + ' in ' + y2 },
      { label: 'Total price change:', value: pct(total) }
    ];
    if (yrs > 0) {
      var avg = (Math.pow(ratio, 1 / yrs) - 1) * 100;
      steps.push('Average change per year, compounded over ' + yrs + ' year' + (yrs === 1 ? '' : 's') + ': ' + Number(ratio.toFixed(6)) + '^(1 ÷ ' + yrs + ') − 1 = ' + pct(avg) + '.');
      ans.push({ label: 'Average per year:', value: pct(avg) });
    }
    if (y1 === CPI_LAST || y2 === CPI_LAST) steps.push('Note: the 2025 figure is the average of the 11 months published by the Bureau of Labor Statistics (October 2025 was not collected).');
    return { answers: ans, steps: steps };
  }

  function inflationRate(v) {
    if (!isNum(v.amt) || v.amt <= 0) return err('Enter an amount greater than 0.');
    if (!isNum(v.rate) || v.rate < -50 || v.rate > 100) return err('Enter a yearly inflation rate between -50 and 100 percent.');
    if (!isNum(v.yrs) || v.yrs < 0 || v.yrs > 200) return err('Enter a number of years between 0 and 200.');
    var g = 1 + v.rate / 100, f = Math.pow(g, v.yrs), future = v.amt * f, power = v.amt / f, steps = [];
    steps.push('Turn the rate into a growth factor: 1 + ' + fmt(v.rate) + ' ÷ 100 = ' + fmt(g) + '.');
    steps.push('Raise it to the number of years: ' + fmt(g) + '^' + fmt(v.yrs) + ' = ' + Number(f.toFixed(6)) + '.');
    steps.push('Cost later of something that costs ' + money(v.amt) + ' today: ' + money(v.amt) + ' × ' + Number(f.toFixed(6)) + ' = ' + money(future) + '.');
    steps.push('Buying power later of ' + money(v.amt) + ': ' + money(v.amt) + ' ÷ ' + Number(f.toFixed(6)) + ' = ' + money(power) + ' in today\'s money.');
    return {
      answers: [
        { label: 'Something that costs ' + money(v.amt) + ' today will cost', value: money(future) },
        { label: money(v.amt) + ' will buy only', value: money(power) + ' worth' },
        { label: 'Total price change:', value: pct((f - 1) * 100) }
      ], steps: steps
    };
  }

  /* ---------- Temperature ---------- */
  function cToF(v) {
    if (!isNum(v.t)) return err('Enter a temperature in degrees Celsius.');
    if (v.t < -273.15) return err('Nothing can be colder than absolute zero, which is -273.15°C.');
    var mult = v.t * 9 / 5, f = mult + 32, k = v.t + 273.15;
    return {
      answers: [{ label: fmt(v.t) + '°C =', value: fmt(f) + '°F' }, { label: 'In Kelvin:', value: fmt(k) + ' K' }],
      steps: [
        'Use the formula: °F = °C × 9/5 + 32.',
        'Multiply the Celsius value by 9/5: ' + par(Number(fmt(v.t))) + ' × 9 ÷ 5 = ' + fmt(mult) + '.',
        'Add 32: ' + fmt(mult) + ' + 32 = ' + fmt(f) + '.',
        'So ' + fmt(v.t) + '°C is ' + fmt(f) + '°F. (Kelvin is °C + 273.15 = ' + fmt(k) + ' K.)'
      ]
    };
  }
  function fToC(v) {
    if (!isNum(v.t)) return err('Enter a temperature in degrees Fahrenheit.');
    if (v.t < -459.67) return err('Nothing can be colder than absolute zero, which is -459.67°F.');
    var sub = v.t - 32, c = sub * 5 / 9, k = c + 273.15;
    return {
      answers: [{ label: fmt(v.t) + '°F =', value: fmt(c) + '°C' }, { label: 'In Kelvin:', value: fmt(k) + ' K' }],
      steps: [
        'Use the formula: °C = (°F − 32) × 5/9.',
        'Subtract 32 from the Fahrenheit value: ' + par(Number(fmt(v.t))) + ' − 32 = ' + fmt(sub) + '.',
        'Multiply by 5/9: ' + par(Number(fmt(sub))) + ' × 5 ÷ 9 = ' + fmt(c) + '.',
        'So ' + fmt(v.t) + '°F is ' + fmt(c) + '°C. (Kelvin is °C + 273.15 = ' + fmt(k) + ' K.)'
      ]
    };
  }

  /* ---------- Time (add or subtract) ---------- */
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function dhms(total) {
    var d = Math.floor(total / 86400), r = total - d * 86400,
      h = Math.floor(r / 3600), m = Math.floor((r - h * 3600) / 60), s = r - h * 3600 - m * 60;
    return { d: d, h: h, m: m, s: s };
  }
  function dhmsText(p) {
    var out = [];
    if (p.d) out.push(plural(p.d, 'day'));
    if (p.h) out.push(plural(p.h, 'hour'));
    if (p.m) out.push(plural(p.m, 'minute'));
    if (p.s) out.push(plural(p.s, 'second'));
    return out.length ? out.join(', ') : '0 seconds';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function timeCalc(v) {
    var keys = ['d1', 'h1', 'm1', 's1', 'd2', 'h2', 'm2', 's2'], x = {};
    for (var i = 0; i < keys.length; i++) {
      var n = v[keys[i]];
      if (n === undefined || (typeof n === 'number' && isNaN(n))) n = 0;
      if (!isNum(n) || !Number.isInteger(n) || n < 0) return err('Use whole numbers that are 0 or more in every time box. Leave a box empty for 0.');
      if (n > 1000000) return err('One of those numbers is too large. Try something under one million.');
      x[keys[i]] = n;
    }
    if (v.op !== 'add' && v.op !== 'sub') return err('Pick add or subtract.');
    var t1 = x.d1 * 86400 + x.h1 * 3600 + x.m1 * 60 + x.s1, t2 = x.d2 * 86400 + x.h2 * 3600 + x.m2 * 60 + x.s2;
    var label = function (d, h, m, s) { return d + ' d ' + h + ' h ' + m + ' m ' + s + ' s'; };
    var steps = [];
    steps.push('Turn the first time into seconds (1 day = 86,400 s, 1 hour = 3,600 s, 1 minute = 60 s): ' + label(x.d1, x.h1, x.m1, x.s1) + ' = ' + commas(t1) + ' seconds.');
    steps.push('Turn the second time into seconds: ' + label(x.d2, x.h2, x.m2, x.s2) + ' = ' + commas(t2) + ' seconds.');
    var res = v.op === 'add' ? t1 + t2 : t1 - t2, neg = res < 0, abs = Math.abs(res);
    steps.push((v.op === 'add' ? 'Add' : 'Subtract') + ' the seconds: ' + commas(t1) + (v.op === 'add' ? ' + ' : ' − ') + commas(t2) + ' = ' + commas(res) + ' seconds.');
    if (neg) steps.push('The second time is longer than the first, so the answer is negative. Convert ' + commas(abs) + ' seconds and put a minus sign in front.');
    var p = dhms(abs);
    steps.push('Convert back: ' + commas(abs) + ' ÷ 86,400 = ' + p.d + ' day' + (p.d === 1 ? '' : 's') + ', then the rest ÷ 3,600 = ' + p.h + ' hour' + (p.h === 1 ? '' : 's') + ', then ÷ 60 = ' + p.m + ' minute' + (p.m === 1 ? '' : 's') + ' and ' + p.s + ' second' + (p.s === 1 ? '' : 's') + '.');
    var sign = neg ? '-' : '', totalH = Math.floor(abs / 3600), rem = abs - totalH * 3600;
    var hms = sign + totalH + ':' + pad2(Math.floor(rem / 60)) + ':' + pad2(rem % 60);
    return {
      answers: [
        { label: 'Result:', value: neg ? '-(' + dhmsText(p) + ')' : dhmsText(p) },
        { label: 'As hours:minutes:seconds:', value: hms },
        { label: 'Total hours:', value: fmt(res / 3600) },
        { label: 'Total minutes:', value: fmt(res / 60) },
        { label: 'Total seconds:', value: commas(res) }
      ], steps: steps
    };
  }

  /* ---------- Hours worked (start/end times, breaks, decimal hours, pay) ---------- */
  function parseClock(str) {
    var s = String(str == null ? '' : str).toLowerCase().replace(/[.\s]/g, '');
    if (!s) return null;
    var ap = null, m = s.match(/^(.*?)(am|pm|a|p)$/);
    if (m) { s = m[1]; ap = m[2].charAt(0); }
    var h, mi;
    if (/^\d{1,2}$/.test(s)) { h = parseInt(s, 10); mi = 0; }
    else if (/^\d{1,2}:\d{2}$/.test(s)) { h = parseInt(s.split(':')[0], 10); mi = parseInt(s.split(':')[1], 10); }
    else if (/^\d{3,4}$/.test(s)) { mi = parseInt(s.slice(-2), 10); h = parseInt(s.slice(0, -2), 10); }
    else return null;
    if (mi > 59) return null;
    if (ap) {
      if (h < 1 || h > 12) return null;
      if (h === 12) h = 0;
      if (ap === 'p') h += 12;
    } else if (h > 23) return null;
    return h * 60 + mi;
  }
  function clockText(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + pad2(m) + ' ' + ap;
  }
  function hmText(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, out = [];
    if (h) out.push(plural(h, 'hour'));
    if (m) out.push(plural(m, 'minute'));
    return out.length ? out.join(', ') : '0 minutes';
  }
  function dec2(mins) { return String(Number((mins / 60).toFixed(2))); }
  function shiftMinutes(st, en, brk, who) {
    // returns {mins, span, overnight} or {error}
    var s = parseClock(st), e = parseClock(en);
    if (s === null) return { error: who + 'Enter a start time like 9:00 AM or 17:30.' };
    if (e === null) return { error: who + 'Enter an end time like 5:30 PM or 17:30.' };
    if (e === s) return { error: who + 'The start and end times are the same. Change one of them.' };
    var overnight = e < s, span = overnight ? e + 1440 - s : e - s;
    if (brk >= span) return { error: who + 'The unpaid break is as long as, or longer than, the shift.' };
    return { s: s, e: e, span: span, mins: span - brk, overnight: overnight, brk: brk };
  }
  function cleanBreak(b) {
    if (b === undefined || b === '' || (typeof b === 'number' && isNaN(b))) return 0;
    return b;
  }
  function hoursShift(v) {
    var brk = cleanBreak(v.brk);
    if (!isNum(brk) || brk < 0 || brk > 1440 || !Number.isInteger(brk)) return err('Enter the unpaid break in whole minutes (0 or more). Leave it empty for no break.');
    var days = (v.days === undefined || (typeof v.days === 'number' && isNaN(v.days))) ? 1 : v.days;
    if (!isNum(days) || !Number.isInteger(days) || days < 1 || days > 366) return err('Enter the number of days as a whole number from 1 to 366.');
    var hasRate = isNum(v.rate);
    if (hasRate && (v.rate < 0 || v.rate > 100000)) return err('Enter an hourly pay rate of 0 or more, or leave it empty.');
    var r = shiftMinutes(v.st, v.en, brk, '');
    if (r.error) return err(r.error);
    var steps = [];
    steps.push('Turn each time into minutes after midnight: ' + clockText(r.s) + ' = ' + commas(r.s) + ' and ' + clockText(r.e) + ' = ' + commas(r.e) + '.');
    if (r.overnight) steps.push('The end time is earlier than the start time, so the shift runs past midnight. Add 24 hours (1,440 minutes) to the end: ' + commas(r.e) + ' + 1,440 − ' + commas(r.s) + ' = ' + commas(r.span) + ' minutes.');
    else steps.push('Subtract the start from the end: ' + commas(r.e) + ' − ' + commas(r.s) + ' = ' + commas(r.span) + ' minutes (' + hmText(r.span) + ').');
    if (brk) steps.push('Subtract the unpaid break: ' + commas(r.span) + ' − ' + brk + ' = ' + commas(r.mins) + ' minutes (' + hmText(r.mins) + ').');
    else steps.push('No unpaid break, so the time worked is ' + commas(r.mins) + ' minutes (' + hmText(r.mins) + ').');
    steps.push('Decimal hours: ' + commas(r.mins) + ' ÷ 60 = ' + dec2(r.mins) + ' hours.');
    var ans = [{ label: 'Time worked per day:', value: hmText(r.mins) }, { label: 'Decimal hours per day:', value: dec2(r.mins) }];
    var total = r.mins * days;
    if (days > 1) {
      steps.push('Total for ' + days + ' days: ' + commas(r.mins) + ' × ' + days + ' = ' + commas(total) + ' minutes (' + hmText(total) + ', or ' + dec2(total) + ' hours).');
      ans.push({ label: 'Total for ' + days + ' days:', value: hmText(total) });
      ans.push({ label: 'Total decimal hours:', value: dec2(total) });
    }
    if (hasRate) {
      var pay = total / 60 * v.rate;
      steps.push('Pay: ' + dec2(total) + ' hours × ' + money(v.rate) + ' per hour = ' + money(pay) + ' (before taxes, rounded to the cent).');
      ans.push({ label: 'Pay before taxes:', value: money(pay) });
    }
    return { answers: ans, steps: steps };
  }

  var DAYS = [['mo', 'Monday'], ['tu', 'Tuesday'], ['we', 'Wednesday'], ['th', 'Thursday'], ['fr', 'Friday'], ['sa', 'Saturday'], ['su', 'Sunday']];
  function hoursWeek(v) {
    var hasRate = isNum(v.rate);
    if (hasRate && (v.rate < 0 || v.rate > 100000)) return err('Enter an hourly pay rate of 0 or more, or leave it empty.');
    var rows = [], total = 0, steps = [];
    for (var i = 0; i < DAYS.length; i++) {
      var k = DAYS[i][0], name = DAYS[i][1] + ': ';
      var st = String(v[k + 's'] == null ? '' : v[k + 's']).trim(), en = String(v[k + 'e'] == null ? '' : v[k + 'e']).trim();
      if (!st && !en) continue;
      if (!st || !en) return err(name + 'Enter both a start and an end time, or leave both empty for a day off.');
      var brk = cleanBreak(v[k + 'b']);
      if (!isNum(brk) || brk < 0 || brk > 1440 || !Number.isInteger(brk)) return err(name + 'Enter the break in whole minutes, or leave it empty.');
      var r = shiftMinutes(st, en, brk, name);
      if (r.error) return err(r.error);
      rows.push({ name: DAYS[i][1], r: r });
      total += r.mins;
      steps.push(DAYS[i][1] + ': ' + clockText(r.s) + ' to ' + clockText(r.e) + (r.overnight ? ' (past midnight)' : '') + (brk ? ', minus a ' + brk + '-minute break' : '') + ' = ' + hmText(r.mins) + ' (' + commas(r.mins) + ' minutes).');
    }
    if (!rows.length) return err('Enter a start and end time for at least one day.');
    steps.push('Add the days together: ' + rows.map(function (x) { return commas(x.r.mins); }).join(' + ') + ' = ' + commas(total) + ' minutes (' + hmText(total) + ').');
    steps.push('Decimal hours: ' + commas(total) + ' ÷ 60 = ' + dec2(total) + ' hours.');
    var ans = [
      { label: 'Total time worked:', value: hmText(total) },
      { label: 'Decimal hours:', value: dec2(total) },
      { label: 'Days worked:', value: String(rows.length) },
      { label: 'Average per day worked:', value: hmText(Math.round(total / rows.length)) }
    ];
    if (hasRate) {
      var pay;
      if (v.ot === 'yes' && total > 2400) {
        var reg = 2400, ot = total - 2400;
        pay = reg / 60 * v.rate + ot / 60 * v.rate * 1.5;
        steps.push('Overtime: the first 40 hours are paid at ' + money(v.rate) + ' and the ' + dec2(ot) + ' hours over 40 are paid at 1.5 times that rate (' + money(v.rate * 1.5) + ').');
        steps.push('Pay: 40 × ' + money(v.rate) + ' + ' + dec2(ot) + ' × ' + money(v.rate * 1.5) + ' = ' + money(pay) + ' (before taxes, rounded to the cent).');
        ans.push({ label: 'Regular hours:', value: '40' });
        ans.push({ label: 'Overtime hours:', value: dec2(ot) });
      } else {
        pay = total / 60 * v.rate;
        steps.push('Pay: ' + dec2(total) + ' hours × ' + money(v.rate) + ' per hour = ' + money(pay) + ' (before taxes, rounded to the cent).');
      }
      ans.push({ label: 'Pay before taxes:', value: money(pay) });
    }
    return { answers: ans, steps: steps };
  }

  /* ---------- Minutes to decimal hours (and back) ---------- */
  function dec2n(x) { return String(Number(x.toFixed(2))); }
  function minToDec(v) {
    var m = v.mins;
    if (!isNum(m) || m < 0 || m > 1000000) return err('Enter the minutes as a number from 0 to 1,000,000.');
    var exact = m / 60, steps = [];
    steps.push('Divide the minutes by 60, because there are 60 minutes in an hour: ' + commas(m) + ' ÷ 60 = ' + String(Number(exact.toFixed(6))) + '.');
    steps.push('Round to two decimal places, the way timesheets and payroll usually do: ' + dec2n(exact) + ' hours.');
    var ans = [{ label: 'Decimal hours:', value: dec2n(exact) }, { label: 'More precisely:', value: String(Number(exact.toFixed(4))) }];
    if (Number.isInteger(m)) {
      ans.push({ label: 'Same time as:', value: hmText(m) });
      if (m >= 60) steps.push(commas(m) + ' minutes is ' + hmText(m) + ', which is ' + Math.floor(m / 60) + ' + ' + dec2n((m % 60) / 60) + ' = ' + dec2n(exact) + ' hours.');
    }
    return { answers: ans, steps: steps };
  }
  function hmToDec(v) {
    var h = cleanBreak(v.h), m = cleanBreak(v.m);
    if (!isNum(h) || h < 0 || h > 100000) return err('Enter the hours as a number from 0 to 100,000, or leave it empty.');
    if (!isNum(m) || m < 0 || m > 1000000) return err('Enter the minutes as a number from 0 to 1,000,000, or leave it empty.');
    if (h === 0 && m === 0) return err('Enter some hours or some minutes.');
    var total = h * 60 + m, exact = total / 60, steps = [];
    steps.push('Turn the minutes into a fraction of an hour: ' + commas(m) + ' ÷ 60 = ' + String(Number((m / 60).toFixed(6))) + '.');
    steps.push('Add the whole hours: ' + commas(h) + ' + ' + String(Number((m / 60).toFixed(6))) + ' = ' + String(Number(exact.toFixed(6))) + '.');
    steps.push('Round to two decimal places: ' + dec2n(exact) + ' hours.');
    var ans = [{ label: 'Decimal hours:', value: dec2n(exact) }, { label: 'More precisely:', value: String(Number(exact.toFixed(4))) }];
    if (Number.isInteger(total)) ans.push({ label: 'Total minutes:', value: commas(total) });
    return { answers: ans, steps: steps };
  }
  function decToHm(v) {
    var d = v.dec;
    if (!isNum(d) || d < 0 || d > 100000) return err('Enter the decimal hours as a number from 0 to 100,000.');
    var whole = Math.floor(d + 1e-9), frac = d - whole, mins = Math.round(frac * 60), steps = [];
    if (mins === 60) { whole += 1; mins = 0; }
    steps.push('The whole number is the hours: ' + whole + '.');
    steps.push('Multiply the part after the decimal point by 60: ' + String(Number(frac.toFixed(6))) + ' × 60 = ' + String(Number((frac * 60).toFixed(4))) + ' minutes, which rounds to ' + mins + '.');
    var total = whole * 60 + mins;
    return { answers: [
      { label: 'Hours and minutes:', value: hmText(total) },
      { label: 'As h:mm:', value: whole + ':' + pad2(mins) },
      { label: 'Total minutes:', value: commas(total) }
    ], steps: steps };
  }


  /* ---------- Number theory & everyday math (new batch) ---------- */
  function isPrimeN(n) {
    n = Math.round(n);
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
    return true;
  }
  function toRoman(v) {
    var n = Math.round(v.num);
    if (!isNum(n) || n < 1 || n > 3999) return err('Enter a whole number from 1 to 3,999.');
    var table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    var steps = [], out = '', rem = n;
    table.forEach(function (p) {
      var count = Math.floor(rem / p[0]);
      if (count > 0) { steps.push(count + ' × ' + p[0] + ' (' + p[1] + ') = ' + new Array(count + 1).join(p[1])); out += new Array(count + 1).join(p[1]); rem -= count * p[0]; }
    });
    steps.push('Put the symbols together: ' + out + '.');
    return { answers: [{ label: 'Roman numeral:', value: out }], steps: steps };
  }
  function fromRoman(v) {
    var s = String(v.str || '').toUpperCase().replace(/[^IVXLCDM]/g, '');
    if (!s) return err('Enter a Roman numeral using I, V, X, L, C, D, M.');
    var map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, total = 0, steps = [];
    for (var i = 0; i < s.length; i++) {
      var a = map[s[i]], b = map[s[i + 1]] || 0;
      if (a < b) { total -= a; steps.push(s[i] + ' before a bigger numeral, so subtract ' + a + '.'); }
      else { total += a; steps.push(s[i] + ' adds ' + a + '.'); }
    }
    steps.push('Total: ' + total + '.');
    return { answers: [{ label: 'Number:', value: commas(total) }], steps: steps };
  }
  function primeFactorization(v) {
    var n = Math.round(v.n);
    if (!isNum(n) || n < 2 || n > 1e12) return err('Enter a whole number from 2 up to a trillion.');
    var pf = primeFactors(n), steps = ['Divide by the smallest prime that fits, and keep dividing until what is left is 1:'];
    var remaining = n;
    pf.forEach(function (p) { steps.push(commas(remaining) + ' ÷ ' + p + ' = ' + commas(remaining / p)); remaining /= p; });
    var counts = {}, order = [];
    pf.forEach(function (p) { if (!counts[p]) { counts[p] = 0; order.push(p); } counts[p]++; });
    var expr = order.map(function (p) { return counts[p] > 1 ? p + '^' + counts[p] : String(p); }).join(' × ');
    return { answers: [{ label: 'Prime factorization:', value: pf.join(' × ') }, { label: 'In exponent form:', value: expr }], steps: steps };
  }
  function primeCheck(v) {
    var n = Math.round(v.n);
    if (!isNum(n) || n < 1 || n > 1e12) return err('Enter a whole number from 1 up to a trillion.');
    var steps = [];
    if (n < 2) { steps.push(n + ' is less than 2, so by definition it is not prime.'); return { answers: [{ label: 'Is it prime?', value: 'No' }], steps: steps }; }
    var prime = true, divisor = null;
    for (var i = 2; i * i <= n; i++) { if (n % i === 0) { prime = false; divisor = i; break; } }
    if (prime) steps.push('No whole number from 2 up to √' + n + ' (≈ ' + Math.floor(Math.sqrt(n)) + ') divides it evenly, so it is prime.');
    else steps.push(n + ' ÷ ' + divisor + ' = ' + (n / divisor) + ', an even division, so it is not prime.');
    var out = [{ label: 'Is it prime?', value: prime ? 'Yes' : 'No' }];
    if (!prime) out.push({ label: 'Smallest factor found:', value: String(divisor) });
    return { answers: out, steps: steps };
  }
  function factorialCalc(v) {
    var n = Math.round(v.n);
    if (!isNum(n) || n < 0 || n > 170) return err('Enter a whole number from 0 to 170 (170! is about the largest JavaScript can show exactly).');
    var steps = [], r = 1;
    var parts = [];
    for (var i = 2; i <= n; i++) { r *= i; parts.push(i); }
    steps.push(n + '! means multiplying every whole number from 1 up to ' + n + '.');
    if (parts.length) steps.push('1 × ' + parts.join(' × ') + ' = ' + commas(r));
    else steps.push('By definition, 0! = 1.');
    return { answers: [{ label: n + '! =', value: commas(r) }], steps: steps };
  }
  function permCalc(v) {
    var n = Math.round(v.n), r = Math.round(v.r);
    if (!isNum(n) || !isNum(r) || n < 0 || r < 0 || n > 1000) return err('Enter whole numbers, with n from 0 to 1,000.');
    if (r > n) return err('r cannot be bigger than n — you cannot choose more items than you have.');
    var p = 1; for (var i = 0; i < r; i++) p *= (n - i);
    var steps = ['Permutations count order, so P(n, r) = n! ÷ (n − r)!',
      'P(' + n + ', ' + r + ') = ' + n + ' × ' + (n - 1) + ' × ... × ' + (n - r + 1) + ' = ' + commas(p)];
    return { answers: [{ label: 'P(' + n + ', ' + r + ') =', value: commas(p) }], steps: steps };
  }
  function combCalc(v) {
    var n = Math.round(v.n), r0 = Math.round(v.r), r = Math.min(r0, n - r0);
    if (!isNum(n) || !isNum(r0) || n < 0 || r0 < 0 || n > 1000) return err('Enter whole numbers, with n from 0 to 1,000.');
    if (r0 > n) return err('r cannot be bigger than n — you cannot choose more items than you have.');
    var c = 1; for (var j = 0; j < r; j++) c = c * (n - r + j + 1) / (j + 1);
    c = Math.round(c);
    var steps = ['Combinations ignore order, so C(n, r) = n! ÷ (r! × (n − r)!)',
      'C(' + n + ', ' + r0 + ') = ' + commas(c)];
    return { answers: [{ label: 'C(' + n + ', ' + r0 + ') =', value: commas(c) }], steps: steps };
  }
  function moduloCalc(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter two numbers.');
    if (b === 0) return err('Cannot divide by 0.');
    var q = Math.floor(a / b), rem = a - q * b;
    var steps = [a + ' ÷ ' + b + ' = ' + fmt(a / b) + ', and the whole-number part is ' + q + '.',
      a + ' − (' + q + ' × ' + b + ') = ' + fmt(rem) + '.'];
    return { answers: [{ label: a + ' mod ' + b + ' =', value: fmt(rem) }, { label: 'Whole quotient:', value: String(q) }], steps: steps };
  }
  function fibonacciCalc(v) {
    var n = Math.round(v.n);
    if (!isNum(n) || n < 1 || n > 1000) return err('Enter a whole number from 1 to 1,000 for which term you want.');
    var a = 0, b = 1, seq = [0, 1], steps = ['The sequence starts 0, 1, and each term after is the sum of the two before it.'];
    for (var i = 2; i <= n; i++) { var c = a + b; a = b; b = c; seq.push(c); }
    var term = n === 0 ? 0 : (n === 1 ? 1 : seq[n]);
    var shown = seq.slice(0, Math.min(seq.length, 15)).join(', ') + (seq.length > 15 ? ', ...' : '');
    steps.push('First terms: ' + shown);
    return { answers: [{ label: 'Term #' + n + ':', value: (term > 1e15 ? term.toExponential(6) : commas(term)) }], steps: steps };
  }
  function sciStdToSci(v) {
    var x = v.x;
    if (!isNum(x) || x === 0) return err('Enter a non-zero number.');
    var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if (Math.abs(m) >= 10) { m /= 10; e += 1; } else if (Math.abs(m) < 1) { m *= 10; e -= 1; }
    m = Math.round(m * 1e10) / 1e10;
    var steps = ['Move the decimal point until only one non-zero digit is to its left: that takes ' + Math.abs(e) + ' place' + (Math.abs(e) === 1 ? '' : 's') + ' ' + (e >= 0 ? 'left' : 'right') + '.'];
    return { answers: [{ label: 'Scientific notation:', value: m + ' × 10^' + e }], steps: steps };
  }
  function sciPartsToStd(v) {
    var mant = v.m, exp = Math.round(v.e);
    if (!isNum(mant) || !isNum(exp)) return err('Enter the mantissa and exponent.');
    var val = mant * Math.pow(10, exp);
    return { answers: [{ label: 'Standard form:', value: fmt(val) }], steps: ['Multiply the mantissa by 10 raised to the exponent: ' + mant + ' × 10^' + exp + ' = ' + fmt(val) + '.'] };
  }
  function roundingCalc(v) {
    var x = v.x, d = Math.round(v.d);
    if (!isNum(x)) return err('Enter a number.');
    if (!isNum(d) || d < 0 || d > 15) return err('Enter decimal places from 0 to 15.');
    var factor = Math.pow(10, d), r = Math.round(x * factor) / factor;
    var steps = ['Look at digit ' + (d + 1) + ' place' + (d === 1 ? '' : 's') + ' after the decimal point to decide whether to round up or down.',
      x + ' rounded to ' + d + ' decimal place' + (d === 1 ? '' : 's') + ' is ' + r + '.'];
    return { answers: [{ label: 'Rounded:', value: String(r) }], steps: steps };
  }
  function sigFigsCalc(v) {
    var x = v.x, s = Math.round(v.s);
    if (!isNum(x) || x === 0) return err('Enter a non-zero number.');
    if (!isNum(s) || s < 1 || s > 15) return err('Enter significant figures from 1 to 15.');
    var neg = x < 0; x = Math.abs(x);
    var e = Math.floor(Math.log10(x));
    var factor = Math.pow(10, s - 1 - e);
    var r = Math.round(x * factor) / factor;
    if (neg) r = -r;
    var steps = ['Count from the first non-zero digit: the first ' + s + ' significant figure' + (s === 1 ? '' : 's') + ' go up to the digit in the 10^' + (e - s + 1) + ' place.',
      'Rounded to ' + s + ' significant figure' + (s === 1 ? '' : 's') + ': ' + r + '.'];
    return { answers: [{ label: 'Rounded:', value: String(r) }], steps: steps };
  }
  function simplifyFrac(v) {
    var n = Math.round(v.n), d = Math.round(v.d);
    if (!isNum(n) || !isNum(d) || d === 0) return err('Enter whole numbers, with a bottom number that is not 0.');
    var g = gcd(n, d);
    var sn = n / g, sd = d / g;
    if (sd < 0) { sn = -sn; sd = -sd; }
    var steps = ['Greatest common factor of ' + n + ' and ' + d + ' is ' + g + ' (found with Euclid\'s method).',
      n + ' ÷ ' + g + ' = ' + sn + ', and ' + d + ' ÷ ' + g + ' = ' + sd + '.'];
    return { answers: [{ label: 'Simplified:', value: sn + '/' + sd }], steps: steps };
  }
  function ratioSimplify(v) {
    var parts = String(v.list || '').split(/[\s,:;]+/).filter(function (p) { return p !== ''; }).map(Number);
    if (parts.length < 2 || parts.some(function (p) { return !isFinite(p) || !Number.isInteger(p) || p < 0; })) return err('Enter two or more whole numbers, like 4:6 or 2, 3, 5.');
    var g = parts[0];
    for (var i = 1; i < parts.length; i++) g = gcd(g, parts[i]);
    if (g === 0) return err('At least one number must be greater than 0.');
    var simplified = parts.map(function (p) { return p / g; });
    var steps = ['Greatest common factor of ' + parts.join(', ') + ' is ' + g + '.',
      'Divide every term by ' + g + ': ' + parts.map(function (p, i) { return p + ' ÷ ' + g + ' = ' + simplified[i]; }).join('; ') + '.'];
    return { answers: [{ label: 'Simplified ratio:', value: simplified.join(' : ') }], steps: steps };
  }


  /* ---------- Long division ---------- */
  function longDivision(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter both numbers.');
    if (b === 0) return err('You cannot divide by 0.');
    var steps = [], ans = [];
    var dec = a / b;
    if (Number.isInteger(a) && Number.isInteger(b)) {
      var neg = (a < 0) !== (b < 0);
      var A = Math.abs(a), B = Math.abs(b);
      var q = Math.floor(A / B), r = A - q * B;
      var qs = neg ? -q : q;
      steps.push(commas(B) + ' fits into ' + commas(A) + ' ' + q + ' time(s), since ' + commas(B) + ' × ' + q + ' = ' + commas(B * q) + '.');
      steps.push('What is left over: ' + commas(A) + ' − ' + commas(B * q) + ' = ' + r + '.');
      ans.push({ label: 'Quotient:', value: commas(qs) + (r ? ' remainder ' + r : '') });
      if (r !== 0) {
        steps.push('As a decimal, keep dividing the remainder: ' + fmt(a) + ' ÷ ' + fmt(b) + ' = ' + fmt(dec) + '.');
        ans.push({ label: 'As a decimal:', value: fmt(dec) });
      }
    } else {
      steps.push(fmt(a) + ' ÷ ' + fmt(b) + ' = ' + fmt(dec) + '.');
      ans.push({ label: 'Answer:', value: fmt(dec) });
    }
    return { answers: ans, steps: steps };
  }

  /* ---------- Long multiplication ---------- */
  function longMultiplication(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter both numbers.');
    var neg = (a < 0) !== (b < 0);
    var A = Math.abs(a), B = Math.abs(b);
    var steps = [];
    if (!Number.isInteger(A) || !Number.isInteger(B)) {
      var p = a * b;
      steps.push('Multiply: ' + fmt(a) + ' × ' + fmt(b) + ' = ' + fmt(p) + '.');
      return { answers: [{ label: 'Product:', value: fmt(p) }], steps: steps };
    }
    var bStr = String(B), parts = [];
    for (var i = 0; i < bStr.length; i++) {
      var digit = Number(bStr[bStr.length - 1 - i]);
      if (digit === 0) continue;
      var placeVal = digit * Math.pow(10, i);
      parts.push({ placeVal: placeVal, partial: A * placeVal });
    }
    if (!parts.length) {
      steps.push('Anything multiplied by 0 is 0.');
      return { answers: [{ label: 'Product:', value: '0' }], steps: steps };
    }
    steps.push('Multiply ' + commas(A) + ' by each place value of ' + commas(B) + '.');
    var total = 0;
    parts.forEach(function (p) {
      steps.push(commas(A) + ' × ' + commas(p.placeVal) + ' = ' + commas(p.partial) + '.');
      total += p.partial;
    });
    steps.push('Add the partial products: ' + parts.map(function (p) { return commas(p.partial); }).join(' + ') + ' = ' + commas(total) + '.');
    return { answers: [{ label: 'Product:', value: commas(neg ? -total : total) }], steps: steps };
  }

  /* ---------- Mixed numbers (reuses the fraction engine) ---------- */
  function mixedNumCalc(v) { return fraction(v); }

  /* ---------- Fraction <-> decimal ---------- */
  function fracToDec(v) {
    var n = v.n, d = v.d;
    if (!isNum(n) || !isNum(d)) return err('Enter the top and bottom numbers.');
    if (d === 0) return err('The bottom number (denominator) cannot be 0.');
    var dec = n / d;
    var steps = ['Divide the top by the bottom: ' + fmt(n) + ' ÷ ' + fmt(d) + ' = ' + fmt(dec) + '.'];
    var rdv = Math.abs(d), g = gcd(Math.abs(n) || 1, rdv) || 1;
    var t = rdv / g;
    while (t % 2 === 0) t /= 2;
    while (t % 5 === 0) t /= 5;
    if (t !== 1) steps.push('This decimal repeats forever, since the simplified denominator has a prime factor other than 2 or 5 — the value above is rounded.');
    return { answers: [{ label: 'Decimal:', value: fmt(dec) }], steps: steps };
  }
  function decToFrac(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a decimal number.');
    var neg = x < 0, ax = Math.abs(x);
    var str = String(ax), dotIdx = str.indexOf('.');
    if (dotIdx === -1) return { answers: [{ label: 'Fraction:', value: (neg ? '-' : '') + ax + '/1' }], steps: ['That is a whole number, so it is already ' + ax + '/1.'] };
    var decs = str.length - dotIdx - 1, denom = Math.pow(10, decs), numer = Math.round(ax * denom);
    var steps = ['Write ' + fmt(ax) + ' over a power of 10 with as many zeros as decimal places: ' + numer + '/' + denom + '.'];
    var g = gcd(numer, denom) || 1, sn = numer / g, sd = denom / g;
    steps.push(g > 1 ? 'Simplify by dividing top and bottom by their greatest common factor, ' + g + ': ' + sn + '/' + sd + '.' : 'That fraction is already in lowest terms.');
    var ans = [{ label: 'Fraction:', value: (neg ? '-' : '') + sn + '/' + sd }];
    if (sd !== 1 && sn > sd) {
      var whole = Math.trunc(sn / sd), rem = sn % sd;
      ans.push({ label: 'Mixed number:', value: (neg ? '-' : '') + whole + ' ' + rem + '/' + sd });
    }
    return { answers: ans, steps: steps };
  }

  /* ---------- Fraction <-> percent ---------- */
  function fracToPercent(v) {
    var n = v.n, d = v.d;
    if (!isNum(n) || !isNum(d)) return err('Enter the top and bottom numbers.');
    if (d === 0) return err('The bottom number cannot be 0.');
    var p = (n / d) * 100;
    return { answers: [{ label: 'Percent:', value: fmt(p) + '%' }], steps: ['Divide the top by the bottom, then multiply by 100: (' + fmt(n) + ' ÷ ' + fmt(d) + ') × 100 = ' + fmt(p) + '%.'] };
  }
  function percentToFrac(v) {
    var p = v.p;
    if (!isNum(p)) return err('Enter a percent.');
    var steps = [], neg = p < 0, ap = Math.abs(p);
    var str = String(ap), dotIdx = str.indexOf('.'), numer, denom;
    if (dotIdx === -1) { numer = ap; denom = 100; steps.push('Write the percent over 100: ' + ap + '/100.'); }
    else {
      var decs = str.length - dotIdx - 1, mul = Math.pow(10, decs);
      numer = Math.round(ap * mul); denom = 100 * mul;
      steps.push('Write the percent over 100: ' + fmt(ap) + '/100.');
      steps.push('Clear the decimal point by multiplying top and bottom by ' + mul + ': ' + numer + '/' + denom + '.');
    }
    var g = gcd(numer, denom) || 1, sn = numer / g, sd = denom / g;
    steps.push(g > 1 ? 'Simplify by dividing by the greatest common factor, ' + g + ': ' + sn + '/' + sd + '.' : 'That fraction is already in lowest terms.');
    return { answers: [{ label: 'Fraction:', value: (neg ? '-' : '') + sn + '/' + sd }], steps: steps };
  }

  /* ---------- Proportion ---------- */
  function proportionSolve(v) {
    var keys = ['a', 'b', 'c', 'd'], missing = null, vals = {};
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!isNum(v[k])) {
        if (missing) return err('Leave exactly one box empty — the one you want to solve for.');
        missing = k;
      } else vals[k] = v[k];
    }
    if (!missing) return err('Leave exactly one box empty — the one you want to solve for.');
    var a = vals.a, b = vals.b, c = vals.c, d = vals.d, steps = [], x;
    steps.push('Set up the proportion a/b = c/d, and cross multiply: a × d = b × c.');
    if (missing === 'a') { if (d === 0) return err('d cannot be 0.'); x = (b * c) / d; steps.push('Solve for a: a = (b × c) ÷ d = (' + fmt(b) + ' × ' + fmt(c) + ') ÷ ' + fmt(d) + ' = ' + fmt(x) + '.'); }
    else if (missing === 'b') { if (c === 0) return err('c cannot be 0.'); x = (a * d) / c; steps.push('Solve for b: b = (a × d) ÷ c = (' + fmt(a) + ' × ' + fmt(d) + ') ÷ ' + fmt(c) + ' = ' + fmt(x) + '.'); }
    else if (missing === 'c') { if (b === 0) return err('b cannot be 0.'); x = (a * d) / b; steps.push('Solve for c: c = (a × d) ÷ b = (' + fmt(a) + ' × ' + fmt(d) + ') ÷ ' + fmt(b) + ' = ' + fmt(x) + '.'); }
    else { if (a === 0) return err('a cannot be 0.'); x = (b * c) / a; steps.push('Solve for d: d = (b × c) ÷ a = (' + fmt(b) + ' × ' + fmt(c) + ') ÷ ' + fmt(a) + ' = ' + fmt(x) + '.'); }
    return { answers: [{ label: missing + ' =', value: fmt(x) }], steps: steps };
  }

  /* ---------- Factoring a quadratic ---------- */
  function factorQuadratic(v) {
    var a = v.a, b = v.b, c = v.c;
    if (!isNum(a) || !isNum(b) || !isNum(c)) return err('Enter a, b and c.');
    if (a === 0) return err('"a" cannot be 0 — that is a linear expression, not a quadratic.');
    var steps = ['Match your expression to ax² + bx + c: a = ' + fmt(a) + ', b = ' + fmt(b) + ', c = ' + fmt(c) + '.'];
    var D = b * b - 4 * a * c;
    steps.push('Find the discriminant: D = b² − 4ac = ' + fmt(D) + '.');
    if (D < 0) {
      steps.push('D is negative, so this expression has no real factors — it does not factor over the real numbers.');
      return { answers: [{ label: 'Factored form:', value: 'Does not factor over the reals' }], steps: steps };
    }
    var sq = Math.sqrt(D), r1n = -b + sq, r2n = -b - sq, dAll = 2 * a;
    var perfectSq = Number.isInteger(a) && Number.isInteger(b) && Number.isInteger(c) && Number.isInteger(sq);
    var r1Str, r2Str;
    if (perfectSq) {
      r1Str = frac(r1n, dAll); r2Str = frac(r2n, dAll);
      steps.push('The discriminant is a perfect square, so the roots are rational: x = ' + r1Str + ' and x = ' + r2Str + '.');
    } else {
      r1Str = fmt(r1n / dAll); r2Str = fmt(r2n / dAll);
      steps.push('x = (' + fmt(-b) + ' ± √' + fmt(D) + ') ÷ ' + fmt(dAll) + ', giving x = ' + r1Str + ' and x = ' + r2Str + '.');
    }
    function termStr(rStr) {
      var rNum = Number(rStr);
      if (rNum === 0) return 'x';
      var absStr = rStr.charAt(0) === '-' ? rStr.slice(1) : rStr;
      return rNum > 0 ? ('x − ' + absStr) : ('x + ' + absStr);
    }
    var factored = (a === 1 ? '' : (a === -1 ? '-' : fmt(a))) + '(' + termStr(r1Str) + ')(' + termStr(r2Str) + ')';
    steps.push('Write the factored form: a(x − x1)(x − x2) = ' + factored + '.');
    return { answers: [{ label: 'Factored form:', value: factored }, { label: 'Roots:', value: 'x = ' + r1Str + ', x = ' + r2Str }], steps: steps };
  }

  /* ---------- Exponents ---------- */
  function exponentsCalc(v) {
    var b = v.b, e = v.e;
    if (!isNum(b) || !isNum(e)) return err('Enter the base and the exponent.');
    var result = Math.pow(b, e), steps = [];
    if (Number.isInteger(e) && e >= 0) {
      steps.push(fmt(b) + '^' + fmt(e) + ' means ' + fmt(b) + ' multiplied by itself ' + e + ' time(s).');
      if (e === 0) steps.push('Anything (other than 0) to the power 0 is 1.');
      else if (e <= 10) steps.push(Array(e).fill(fmt(b)).join(' × ') + ' = ' + fmt(result) + '.');
    } else if (Number.isInteger(e) && e < 0) {
      steps.push('A negative exponent means the reciprocal: ' + fmt(b) + '^' + fmt(e) + ' = 1 ÷ ' + fmt(b) + '^' + fmt(-e) + '.');
      steps.push('= 1 ÷ ' + fmt(Math.pow(b, -e)) + ' = ' + fmt(result) + '.');
    } else {
      steps.push('A fractional exponent is a root: ' + fmt(b) + '^' + fmt(e) + ' = ' + fmt(result) + '.');
    }
    return { answers: [{ label: 'Result:', value: fmt(result) }], steps: steps };
  }

  /* ---------- Roots / radicals ---------- */
  function rootsCalc(v) {
    var n = v.n, x = v.x;
    if (!isNum(n) || !isNum(x)) return err('Enter the root index and the number.');
    if (n === 0) return err('The root index cannot be 0.');
    if (x < 0 && n % 2 === 0) return err('An even root of a negative number is not a real number.');
    var result = x < 0 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n);
    var steps = ['Find the ' + (n === 2 ? 'square root' : (n === 3 ? 'cube root' : fmt(n) + 'th root')) + ' of ' + fmt(x) + ': ' + fmt(x) + '^(1/' + fmt(n) + ') = ' + fmt(result) + '.'];
    var ans = [{ label: 'Result:', value: fmt(result) }];
    if (n === 2 && Number.isInteger(x) && x >= 0) {
      var outside = 1, inside = x;
      for (var p = 2; p * p <= inside; p++) { while (inside % (p * p) === 0) { inside /= (p * p); outside *= p; } }
      if (outside > 1 && inside !== x) {
        ans.push({ label: 'Simplified radical:', value: outside + '√' + inside });
        steps.push('Simplified form: √' + commas(x) + ' = ' + outside + '√' + inside + ', since ' + outside + '² × ' + inside + ' = ' + commas(x) + '.');
      }
    }
    return { answers: ans, steps: steps };
  }

  /* ---------- Logarithm ---------- */
  function logCalc(v) {
    var b = v.b, x = v.x;
    if (!isNum(b) || !isNum(x)) return err('Enter the base and the number.');
    if (b <= 0 || b === 1) return err('The base must be positive and not equal to 1.');
    if (x <= 0) return err('You can only take the log of a positive number.');
    var result = Math.log(x) / Math.log(b);
    var steps = ['log base ' + fmt(b) + ' of ' + fmt(x) + ' asks: ' + fmt(b) + ' to what power gives ' + fmt(x) + '?',
      'Using the change-of-base formula: log' + fmt(b) + '(' + fmt(x) + ') = ln(' + fmt(x) + ') ÷ ln(' + fmt(b) + ') = ' + fmt(result) + '.',
      'Check: ' + fmt(b) + '^' + fmt(result) + ' ≈ ' + fmt(Math.pow(b, result)) + '.'];
    return { answers: [{ label: 'log base ' + fmt(b) + ' of ' + fmt(x) + ':', value: fmt(result) }], steps: steps };
  }

  /* ---------- FOIL ---------- */
  function trinomialStr(A, B, C) {
    var s = '';
    function addTerm(coef, label) {
      if (coef === 0) return;
      var sign = coef < 0 ? ' − ' : (s ? ' + ' : '');
      var mag = Math.abs(coef);
      var magStr = (label && mag === 1) ? '' : fmt(mag);
      s += sign + magStr + label;
    }
    addTerm(A, 'x²'); addTerm(B, 'x'); addTerm(C, '');
    if (s === '') s = '0';
    return s.replace(/^ − /, '-');
  }
  function foilCalc(v) {
    var a = v.a, b = v.b, c = v.c, d = v.d;
    if (![a, b, c, d].every(isNum)) return err('Enter a, b, c and d for (ax + b)(cx + d).');
    var A = a * c, B = a * d + b * c, C = b * d;
    var steps = ['FOIL stands for First, Outer, Inner, Last — multiply each pair of terms.',
      'First: ' + fmt(a) + 'x × ' + fmt(c) + 'x = ' + fmt(A) + 'x².',
      'Outer: ' + fmt(a) + 'x × ' + fmt(d) + ' = ' + fmt(a * d) + 'x.',
      'Inner: ' + fmt(b) + ' × ' + fmt(c) + 'x = ' + fmt(b * c) + 'x.',
      'Last: ' + fmt(b) + ' × ' + fmt(d) + ' = ' + fmt(C) + '.',
      'Combine the two middle (x) terms: ' + fmt(a * d) + 'x + ' + fmt(b * c) + 'x = ' + fmt(B) + 'x.'];
    return { answers: [{ label: 'Expanded:', value: trinomialStr(A, B, C) }], steps: steps };
  }

  /* ---------- Completing the square ---------- */
  function completeSquare(v) {
    var a = v.a, b = v.b, c = v.c;
    if (!isNum(a) || !isNum(b) || !isNum(c)) return err('Enter a, b and c.');
    if (a === 0) return err('"a" cannot be 0.');
    var h = -b / (2 * a), k = c - a * h * h;
    var steps = ['Start with ax² + bx + c = ' + fmt(a) + 'x² + ' + fmt(b) + 'x + ' + fmt(c) + '.',
      'Factor a out of the first two terms and find h = −b ÷ (2a) = ' + fmt(-b) + ' ÷ ' + fmt(2 * a) + ' = ' + fmt(h) + '.',
      'Find k = c − a·h² = ' + fmt(c) + ' − ' + fmt(a) + ' × ' + fmt(h) + '² = ' + fmt(k) + '.'];
    var form = (a === 1 ? '' : (a === -1 ? '-' : fmt(a))) + '(x ' + (h >= 0 ? '− ' + fmt(h) : '+ ' + fmt(-h)) + ')² ' + (k >= 0 ? '+ ' + fmt(k) : '− ' + fmt(-k));
    steps.push('Vertex form: ' + form + '.');
    return { answers: [{ label: 'Vertex form:', value: form }, { label: 'Vertex (h, k):', value: '(' + fmt(h) + ', ' + fmt(k) + ')' }], steps: steps };
  }

  /* ---------- System of two linear equations ---------- */
  function systemSolve(v) {
    var a1 = v.a1, b1 = v.b1, c1 = v.c1, a2 = v.a2, b2 = v.b2, c2 = v.c2;
    if (![a1, b1, c1, a2, b2, c2].every(isNum)) return err('Enter all six numbers.');
    var steps = ['Set up the two equations: ' + fmt(a1) + 'x + ' + fmt(b1) + 'y = ' + fmt(c1) + ' and ' + fmt(a2) + 'x + ' + fmt(b2) + 'y = ' + fmt(c2) + '.'];
    var D = a1 * b2 - a2 * b1;
    steps.push('Find the main determinant: D = a1×b2 − a2×b1 = ' + fmt(a1) + '×' + fmt(b2) + ' − ' + fmt(a2) + '×' + fmt(b1) + ' = ' + fmt(D) + '.');
    if (D === 0) {
      var Dx0 = c1 * b2 - c2 * b1, Dy0 = a1 * c2 - a2 * c1;
      if (Dx0 === 0 && Dy0 === 0) { steps.push('D is 0 and the equations are multiples of each other, so there are infinitely many solutions.'); return { answers: [{ label: 'Solution:', value: 'Infinitely many solutions' }], steps: steps }; }
      steps.push('D is 0 but the equations are not proportional, so the lines are parallel and never meet.');
      return { answers: [{ label: 'Solution:', value: 'No solution (parallel lines)' }], steps: steps };
    }
    var Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1, x = Dx / D, y = Dy / D;
    steps.push('Find Dx (swap in the answer column for x): Dx = c1×b2 − c2×b1 = ' + fmt(Dx) + '.');
    steps.push('Find Dy (swap in the answer column for y): Dy = a1×c2 − a2×c1 = ' + fmt(Dy) + '.');
    steps.push('x = Dx ÷ D = ' + fmt(Dx) + ' ÷ ' + fmt(D) + ' = ' + fmt(x) + '. y = Dy ÷ D = ' + fmt(Dy) + ' ÷ ' + fmt(D) + ' = ' + fmt(y) + '.');
    return { answers: [{ label: 'x =', value: fmt(x) }, { label: 'y =', value: fmt(y) }], steps: steps };
  }

  /* ---------- 2x2 Matrix ---------- */
  function matrixStr(r11, r12, r21, r22) { return '[' + fmt(r11) + ', ' + fmt(r12) + '; ' + fmt(r21) + ', ' + fmt(r22) + ']'; }
  function matrix2AddSub(v, sign) {
    var keys = ['a11', 'a12', 'a21', 'a22', 'b11', 'b12', 'b21', 'b22'];
    for (var i = 0; i < keys.length; i++) if (!isNum(v[keys[i]])) return err('Fill in all 8 numbers.');
    var r11 = v.a11 + sign * v.b11, r12 = v.a12 + sign * v.b12, r21 = v.a21 + sign * v.b21, r22 = v.a22 + sign * v.b22;
    var steps = [(sign === 1 ? 'Add' : 'Subtract') + ' matching positions: top-left ' + fmt(v.a11) + (sign === 1 ? ' + ' : ' − ') + fmt(v.b11) + ' = ' + fmt(r11) + ', and so on for each spot.'];
    return { answers: [{ label: 'Result:', value: matrixStr(r11, r12, r21, r22) }], steps: steps };
  }
  function matrix2Add(v) { return matrix2AddSub(v, 1); }
  function matrix2Sub(v) { return matrix2AddSub(v, -1); }
  function matrix2Mul(v) {
    var keys = ['a11', 'a12', 'a21', 'a22', 'b11', 'b12', 'b21', 'b22'];
    for (var i = 0; i < keys.length; i++) if (!isNum(v[keys[i]])) return err('Fill in all 8 numbers.');
    var r11 = v.a11 * v.b11 + v.a12 * v.b21, r12 = v.a11 * v.b12 + v.a12 * v.b22;
    var r21 = v.a21 * v.b11 + v.a22 * v.b21, r22 = v.a21 * v.b12 + v.a22 * v.b22;
    var steps = ['Multiply each row of the first matrix by each column of the second.',
      'Top-left: ' + fmt(v.a11) + '×' + fmt(v.b11) + ' + ' + fmt(v.a12) + '×' + fmt(v.b21) + ' = ' + fmt(r11) + '.',
      'Top-right: ' + fmt(v.a11) + '×' + fmt(v.b12) + ' + ' + fmt(v.a12) + '×' + fmt(v.b22) + ' = ' + fmt(r12) + '.',
      'Bottom-left: ' + fmt(v.a21) + '×' + fmt(v.b11) + ' + ' + fmt(v.a22) + '×' + fmt(v.b21) + ' = ' + fmt(r21) + '.',
      'Bottom-right: ' + fmt(v.a21) + '×' + fmt(v.b12) + ' + ' + fmt(v.a22) + '×' + fmt(v.b22) + ' = ' + fmt(r22) + '.'];
    return { answers: [{ label: 'Product:', value: matrixStr(r11, r12, r21, r22) }], steps: steps };
  }
  function matrix2Det(v) {
    var keys = ['a11', 'a12', 'a21', 'a22'];
    for (var i = 0; i < keys.length; i++) if (!isNum(v[keys[i]])) return err('Fill in all 4 numbers.');
    var d = v.a11 * v.a22 - v.a12 * v.a21;
    return { answers: [{ label: 'Determinant:', value: fmt(d) }], steps: ['Determinant of a 2×2 matrix: ad − bc = ' + fmt(v.a11) + '×' + fmt(v.a22) + ' − ' + fmt(v.a12) + '×' + fmt(v.a21) + ' = ' + fmt(d) + '.'] };
  }

  /* ---------- Complex numbers ---------- */
  function cplxStr(re, im) { if (im === 0) return fmt(re); return fmt(re) + (im >= 0 ? ' + ' : ' − ') + fmt(Math.abs(im)) + 'i'; }
  function complexAdd(v) {
    if (![v.a, v.b, v.c, v.d].every(isNum)) return err('Enter both complex numbers.');
    var re = v.a + v.c, im = v.b + v.d;
    return { answers: [{ label: 'Result:', value: cplxStr(re, im) }], steps: ['Add real parts: ' + fmt(v.a) + ' + ' + fmt(v.c) + ' = ' + fmt(re) + '. Add imaginary parts: ' + fmt(v.b) + ' + ' + fmt(v.d) + ' = ' + fmt(im) + '.'] };
  }
  function complexSub(v) {
    if (![v.a, v.b, v.c, v.d].every(isNum)) return err('Enter both complex numbers.');
    var re = v.a - v.c, im = v.b - v.d;
    return { answers: [{ label: 'Result:', value: cplxStr(re, im) }], steps: ['Subtract real parts: ' + fmt(v.a) + ' − ' + fmt(v.c) + ' = ' + fmt(re) + '. Subtract imaginary parts: ' + fmt(v.b) + ' − ' + fmt(v.d) + ' = ' + fmt(im) + '.'] };
  }
  function complexMul(v) {
    if (![v.a, v.b, v.c, v.d].every(isNum)) return err('Enter both complex numbers.');
    var re = v.a * v.c - v.b * v.d, im = v.a * v.d + v.b * v.c;
    return { answers: [{ label: 'Result:', value: cplxStr(re, im) }], steps: ['Multiply using FOIL and i² = −1: (' + fmt(v.a) + ' + ' + fmt(v.b) + 'i)(' + fmt(v.c) + ' + ' + fmt(v.d) + 'i) = (' + fmt(v.a) + '×' + fmt(v.c) + ' − ' + fmt(v.b) + '×' + fmt(v.d) + ') + (' + fmt(v.a) + '×' + fmt(v.d) + ' + ' + fmt(v.b) + '×' + fmt(v.c) + ')i.'] };
  }
  function complexDiv(v) {
    if (![v.a, v.b, v.c, v.d].every(isNum)) return err('Enter both complex numbers.');
    if (v.c === 0 && v.d === 0) return err('You cannot divide by 0 + 0i.');
    var denom = v.c * v.c + v.d * v.d;
    var re = (v.a * v.c + v.b * v.d) / denom, im = (v.b * v.c - v.a * v.d) / denom;
    var steps = ['Multiply top and bottom by the conjugate of the bottom, ' + fmt(v.c) + ' − ' + fmt(v.d) + 'i.',
      'Bottom becomes c² + d² = ' + fmt(v.c) + '² + ' + fmt(v.d) + '² = ' + fmt(denom) + '.',
      'Top becomes (' + fmt(v.a) + '×' + fmt(v.c) + ' + ' + fmt(v.b) + '×' + fmt(v.d) + ') + (' + fmt(v.b) + '×' + fmt(v.c) + ' − ' + fmt(v.a) + '×' + fmt(v.d) + ')i = ' + fmt(v.a * v.c + v.b * v.d) + ' + ' + fmt(v.b * v.c - v.a * v.d) + 'i.'];
    return { answers: [{ label: 'Result:', value: cplxStr(re, im) }], steps: steps };
  }


  /* ---------- Geometry & Trigonometry ---------- */
  var GPI = Math.PI;

  function circleFromRadius(v) {
    var r = v.r;
    if (!isNum(r) || r <= 0) return err('Enter a radius greater than 0.');
    var d = 2 * r, c = 2 * GPI * r, a = GPI * r * r;
    return { answers: [{ label: 'Diameter:', value: fmt(d) }, { label: 'Circumference:', value: fmt(c) }, { label: 'Area:', value: fmt(a) }],
      steps: ['Diameter = 2 × r = 2 × ' + fmt(r) + ' = ' + fmt(d) + '.', 'Circumference = 2πr = 2 × π × ' + fmt(r) + ' = ' + fmt(c) + '.', 'Area = πr² = π × ' + fmt(r) + '² = ' + fmt(a) + '.'] };
  }
  function circleFromDiameter(v) {
    var d = v.d;
    if (!isNum(d) || d <= 0) return err('Enter a diameter greater than 0.');
    var r = d / 2, c = GPI * d, a = GPI * r * r;
    return { answers: [{ label: 'Radius:', value: fmt(r) }, { label: 'Circumference:', value: fmt(c) }, { label: 'Area:', value: fmt(a) }],
      steps: ['Radius = diameter ÷ 2 = ' + fmt(d) + ' ÷ 2 = ' + fmt(r) + '.', 'Circumference = πd = π × ' + fmt(d) + ' = ' + fmt(c) + '.', 'Area = πr² = π × ' + fmt(r) + '² = ' + fmt(a) + '.'] };
  }
  function circleFromArea(v) {
    var a = v.a;
    if (!isNum(a) || a <= 0) return err('Enter an area greater than 0.');
    var r = Math.sqrt(a / GPI), d = 2 * r, c = 2 * GPI * r;
    return { answers: [{ label: 'Radius:', value: fmt(r) }, { label: 'Diameter:', value: fmt(d) }, { label: 'Circumference:', value: fmt(c) }],
      steps: ['Radius = √(area ÷ π) = √(' + fmt(a) + ' ÷ π) = ' + fmt(r) + '.', 'Diameter = 2 × r = ' + fmt(d) + '.', 'Circumference = 2πr = ' + fmt(c) + '.'] };
  }
  function circleFromCircumference(v) {
    var c = v.c;
    if (!isNum(c) || c <= 0) return err('Enter a circumference greater than 0.');
    var r = c / (2 * GPI), d = 2 * r, a = GPI * r * r;
    return { answers: [{ label: 'Radius:', value: fmt(r) }, { label: 'Diameter:', value: fmt(d) }, { label: 'Area:', value: fmt(a) }],
      steps: ['Radius = circumference ÷ (2π) = ' + fmt(c) + ' ÷ 2π = ' + fmt(r) + '.', 'Diameter = 2 × r = ' + fmt(d) + '.', 'Area = πr² = ' + fmt(a) + '.'] };
  }

  function sphereCalc(v) {
    var r = v.r;
    if (!isNum(r) || r <= 0) return err('Enter a radius greater than 0.');
    var vol = (4 / 3) * GPI * r * r * r, sa = 4 * GPI * r * r;
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Surface area:', value: fmt(sa) }],
      steps: ['Volume = (4/3)πr³ = (4/3) × π × ' + fmt(r) + '³ = ' + fmt(vol) + '.', 'Surface area = 4πr² = 4 × π × ' + fmt(r) + '² = ' + fmt(sa) + '.'] };
  }

  function cylinderCalc(v) {
    var r = v.r, h = v.h;
    if (!isNum(r) || !isNum(h) || r <= 0 || h <= 0) return err('Enter a radius and height, both greater than 0.');
    var vol = GPI * r * r * h, lateral = 2 * GPI * r * h, total = lateral + 2 * GPI * r * r;
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Lateral (side) area:', value: fmt(lateral) }, { label: 'Total surface area:', value: fmt(total) }],
      steps: ['Volume = πr²h = π × ' + fmt(r) + '² × ' + fmt(h) + ' = ' + fmt(vol) + '.', 'Lateral area (the curved side) = 2πrh = ' + fmt(lateral) + '.', 'Total surface area = lateral area + the two circular ends (2πr²) = ' + fmt(lateral) + ' + ' + fmt(2 * GPI * r * r) + ' = ' + fmt(total) + '.'] };
  }

  function tankHoriz(v) {
    var d = v.d, l = v.l;
    if (!isNum(d) || !isNum(l) || d <= 0 || l <= 0) return err('Enter a diameter and length, both greater than 0.');
    var r = d / 2, vol = GPI * r * r * l;
    return { answers: [{ label: 'Total volume:', value: fmt(vol) + ' cubic units' }, { label: 'In gallons (US):', value: fmt(vol * 7.48052) }],
      steps: ['A horizontal tank is a cylinder lying on its side — the full volume is the same as any cylinder: πr²l.', 'Radius = diameter ÷ 2 = ' + fmt(d) + ' ÷ 2 = ' + fmt(r) + '.', 'Volume = π × ' + fmt(r) + '² × ' + fmt(l) + ' = ' + fmt(vol) + ' cubic units.', 'This is the tank\'s full (100% full) capacity; the fill level at a partial depth is not a simple fraction of this for a horizontal tank.'] };
  }
  function tankVert(v) {
    var d = v.d, h = v.h;
    if (!isNum(d) || !isNum(h) || d <= 0 || h <= 0) return err('Enter a diameter and height, both greater than 0.');
    var r = d / 2, vol = GPI * r * r * h;
    return { answers: [{ label: 'Total volume:', value: fmt(vol) + ' cubic units' }, { label: 'In gallons (US):', value: fmt(vol * 7.48052) }],
      steps: ['A vertical tank stands upright, so its volume is a straightforward cylinder: πr²h.', 'Radius = diameter ÷ 2 = ' + fmt(d) + ' ÷ 2 = ' + fmt(r) + '.', 'Volume = π × ' + fmt(r) + '² × ' + fmt(h) + ' = ' + fmt(vol) + ' cubic units.'] };
  }

  function coneCalc(v) {
    var r = v.r, h = v.h;
    if (!isNum(r) || !isNum(h) || r <= 0 || h <= 0) return err('Enter a radius and height, both greater than 0.');
    var slant = Math.sqrt(r * r + h * h), vol = (1 / 3) * GPI * r * r * h, lateral = GPI * r * slant, total = lateral + GPI * r * r;
    return { answers: [{ label: 'Slant height:', value: fmt(slant) }, { label: 'Volume:', value: fmt(vol) }, { label: 'Total surface area:', value: fmt(total) }],
      steps: ['Slant height = √(r² + h²) = √(' + fmt(r) + '² + ' + fmt(h) + '²) = ' + fmt(slant) + '.', 'Volume = (1/3)πr²h = ' + fmt(vol) + '.', 'Surface area = πr(r + slant height) = π × ' + fmt(r) + ' × (' + fmt(r) + ' + ' + fmt(slant) + ') = ' + fmt(total) + '.'] };
  }

  function frustumCalc(v) {
    var r1 = v.r1, r2 = v.r2, h = v.h;
    if (!isNum(r1) || !isNum(r2) || !isNum(h) || r1 <= 0 || r2 <= 0 || h <= 0) return err('Enter both radii and the height, all greater than 0.');
    var slant = Math.sqrt((r1 - r2) * (r1 - r2) + h * h);
    var vol = (1 / 3) * GPI * h * (r1 * r1 + r1 * r2 + r2 * r2);
    var lateral = GPI * (r1 + r2) * slant, total = lateral + GPI * r1 * r1 + GPI * r2 * r2;
    return { answers: [{ label: 'Slant height:', value: fmt(slant) }, { label: 'Volume:', value: fmt(vol) }, { label: 'Total surface area:', value: fmt(total) }],
      steps: ['A frustum is a cone with the tip cut off, leaving two circular faces of radius r1 and r2.', 'Slant height = √((r1 − r2)² + h²) = ' + fmt(slant) + '.', 'Volume = (1/3)πh(r1² + r1r2 + r2²) = ' + fmt(vol) + '.', 'Surface area = π(r1 + r2) × slant height + the two circular ends = ' + fmt(total) + '.'] };
  }

  function pyramidCalc(v) {
    var s = v.s, h = v.h;
    if (!isNum(s) || !isNum(h) || s <= 0 || h <= 0) return err('Enter a base side length and height, both greater than 0.');
    var vol = (1 / 3) * s * s * h;
    var slant = Math.sqrt((s / 2) * (s / 2) + h * h);
    var lateral = 2 * s * slant, total = s * s + lateral;
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Slant height:', value: fmt(slant) }, { label: 'Total surface area:', value: fmt(total) }],
      steps: ['Assumes a square base, side s, with the apex centered above it.', 'Volume = (1/3) × base area × height = (1/3) × ' + fmt(s) + '² × ' + fmt(h) + ' = ' + fmt(vol) + '.', 'Slant height = √((s/2)² + h²) = ' + fmt(slant) + '.', 'Surface area = base (s²) + 4 triangular sides (2 × s × slant height) = ' + fmt(s * s) + ' + ' + fmt(lateral) + ' = ' + fmt(total) + '.'] };
  }

  function rectPrismCalc(v) {
    var l = v.l, w = v.w, h = v.h;
    if (!isNum(l) || !isNum(w) || !isNum(h) || l <= 0 || w <= 0 || h <= 0) return err('Enter length, width, and height, all greater than 0.');
    var vol = l * w * h, sa = 2 * (l * w + l * h + w * h);
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Surface area:', value: fmt(sa) }],
      steps: ['Volume = l × w × h = ' + fmt(l) + ' × ' + fmt(w) + ' × ' + fmt(h) + ' = ' + fmt(vol) + '.', 'Surface area = 2(lw + lh + wh) = 2 × (' + fmt(l * w) + ' + ' + fmt(l * h) + ' + ' + fmt(w * h) + ') = ' + fmt(sa) + '.'] };
  }

  function triPrismCalc(v) {
    var b = v.b, th = v.th, len = v.len;
    if (!isNum(b) || !isNum(th) || !isNum(len) || b <= 0 || th <= 0 || len <= 0) return err('Enter the triangle\'s base, height, and the prism length, all greater than 0.');
    var vol = 0.5 * b * th * len;
    var leg = Math.sqrt((b / 2) * (b / 2) + th * th);
    var triPerim = b + 2 * leg, sa = b * th + triPerim * len;
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Surface area:', value: fmt(sa) + ' (assumes an isosceles triangle)' }],
      steps: ['Volume = triangle area × prism length = (1/2 × ' + fmt(b) + ' × ' + fmt(th) + ') × ' + fmt(len) + ' = ' + fmt(vol) + '.', 'Assuming the cross-section is an isosceles triangle, each slanted side = √((b/2)² + height²) = ' + fmt(leg) + '.', 'Surface area = the two triangular ends (' + fmt(b * th) + ') + the three rectangular sides (triangle perimeter × length = ' + fmt(triPerim) + ' × ' + fmt(len) + ') = ' + fmt(sa) + '.'] };
  }

  function capsuleCalc(v) {
    var r = v.r, h = v.h;
    if (!isNum(r) || !isNum(h) || r <= 0 || h < 0) return err('Enter a radius greater than 0 and a cylinder height of 0 or more.');
    var cylVol = GPI * r * r * h, sphVol = (4 / 3) * GPI * r * r * r, vol = cylVol + sphVol;
    var cylSA = 2 * GPI * r * h, sphSA = 4 * GPI * r * r, sa = cylSA + sphSA;
    return { answers: [{ label: 'Volume:', value: fmt(vol) }, { label: 'Surface area:', value: fmt(sa) }],
      steps: ['A capsule is a cylinder with a hemisphere capping each end — the two hemispheres together make one full sphere.', 'Cylinder volume = πr²h = ' + fmt(cylVol) + '. Sphere volume = (4/3)πr³ = ' + fmt(sphVol) + '.', 'Total volume = ' + fmt(cylVol) + ' + ' + fmt(sphVol) + ' = ' + fmt(vol) + '.', 'Total surface area = cylinder side (2πrh = ' + fmt(cylSA) + ') + sphere surface (4πr² = ' + fmt(sphSA) + ') = ' + fmt(sa) + '.'] };
  }

  function tubeCalc(v) {
    var R = v.R, r = v.r, l = v.l;
    if (!isNum(R) || !isNum(r) || !isNum(l) || R <= 0 || r < 0 || l <= 0) return err('Enter an outer radius and length greater than 0, and an inner radius of 0 or more.');
    if (r >= R) return err('The inner radius must be smaller than the outer radius.');
    var vol = GPI * (R * R - r * r) * l;
    return { answers: [{ label: 'Volume (material):', value: fmt(vol) }],
      steps: ['A tube is a cylinder with a smaller cylinder removed from its center.', 'Volume = π(R² − r²) × length = π × (' + fmt(R) + '² − ' + fmt(r) + '²) × ' + fmt(l) + ' = ' + fmt(vol) + '.'] };
  }

  function trapezoidCalc(v) {
    var a = v.a, b = v.b, h = v.h, c = v.c, d = v.d;
    if (![a, b, h].every(isNum) || a <= 0 || b <= 0 || h <= 0) return err('Enter both parallel sides and the height, all greater than 0.');
    var area = ((a + b) / 2) * h;
    var ans = [{ label: 'Area:', value: fmt(area) }];
    var steps = ['Area = ((a + b) ÷ 2) × h = ((' + fmt(a) + ' + ' + fmt(b) + ') ÷ 2) × ' + fmt(h) + ' = ' + fmt(area) + '.'];
    if (isNum(c) && isNum(d) && c > 0 && d > 0) {
      var perim = a + b + c + d;
      ans.push({ label: 'Perimeter:', value: fmt(perim) });
      steps.push('Perimeter = a + b + c + d = ' + fmt(a) + ' + ' + fmt(b) + ' + ' + fmt(c) + ' + ' + fmt(d) + ' = ' + fmt(perim) + '.');
    }
    return { answers: ans, steps: steps };
  }

  function parallelogramCalc(v) {
    var base = v.base, h = v.h, side = v.side;
    if (!isNum(base) || !isNum(h) || base <= 0 || h <= 0) return err('Enter a base and height, both greater than 0.');
    var area = base * h;
    var ans = [{ label: 'Area:', value: fmt(area) }];
    var steps = ['Area = base × height = ' + fmt(base) + ' × ' + fmt(h) + ' = ' + fmt(area) + '.'];
    if (isNum(side) && side > 0) {
      var perim = 2 * (base + side);
      ans.push({ label: 'Perimeter:', value: fmt(perim) });
      steps.push('Perimeter = 2 × (base + side) = 2 × (' + fmt(base) + ' + ' + fmt(side) + ') = ' + fmt(perim) + '.');
    }
    return { answers: ans, steps: steps };
  }

  function rhombusCalc(v) {
    var d1 = v.d1, d2 = v.d2;
    if (!isNum(d1) || !isNum(d2) || d1 <= 0 || d2 <= 0) return err('Enter both diagonals, greater than 0.');
    var area = (d1 * d2) / 2, side = Math.sqrt((d1 / 2) * (d1 / 2) + (d2 / 2) * (d2 / 2)), perim = 4 * side;
    return { answers: [{ label: 'Area:', value: fmt(area) }, { label: 'Side length:', value: fmt(side) }, { label: 'Perimeter:', value: fmt(perim) }],
      steps: ['Area = (d1 × d2) ÷ 2 = (' + fmt(d1) + ' × ' + fmt(d2) + ') ÷ 2 = ' + fmt(area) + '.', 'The diagonals of a rhombus cross at right angles and bisect each other, so each side = √((d1/2)² + (d2/2)²) = ' + fmt(side) + '.', 'Perimeter = 4 × side = ' + fmt(perim) + '.'] };
  }

  function regularPolygonCalc(v) {
    var n = v.n, s = v.s;
    if (!isNum(n) || !isNum(s) || n < 3 || !Number.isInteger(n) || s <= 0) return err('Enter a whole number of sides (3 or more) and a side length greater than 0.');
    var perim = n * s;
    var area = (n * s * s) / (4 * Math.tan(GPI / n));
    return { answers: [{ label: 'Perimeter:', value: fmt(perim) }, { label: 'Area:', value: fmt(area) }],
      steps: ['Perimeter = number of sides × side length = ' + n + ' × ' + fmt(s) + ' = ' + fmt(perim) + '.', 'Area = (n × s²) ÷ (4 × tan(π ÷ n)) = (' + n + ' × ' + fmt(s) + '²) ÷ (4 × tan(π ÷ ' + n + ')) = ' + fmt(area) + '.'] };
  }

  function stadiumCalc(v) {
    var l = v.l, r = v.r;
    if (!isNum(l) || !isNum(r) || l <= 0 || r <= 0) return err('Enter the straight length and the end radius, both greater than 0.');
    var area = l * 2 * r + GPI * r * r, perim = 2 * l + 2 * GPI * r;
    return { answers: [{ label: 'Area:', value: fmt(area) }, { label: 'Perimeter:', value: fmt(perim) }],
      steps: ['A stadium shape is a rectangle with a semicircle capping each end (like a running track).', 'Area = rectangle (length × 2r) + the two semicircles (one full circle, πr²) = ' + fmt(l * 2 * r) + ' + ' + fmt(GPI * r * r) + ' = ' + fmt(area) + '.', 'Perimeter = the two straight sides (2 × length) + the two semicircle arcs (one full circumference, 2πr) = ' + fmt(2 * l) + ' + ' + fmt(2 * GPI * r) + ' = ' + fmt(perim) + '.'] };
  }

  function triangleSSS(v) {
    var a = v.a, b = v.b, c = v.c;
    if (![a, b, c].every(isNum) || a <= 0 || b <= 0 || c <= 0) return err('Enter all three side lengths, greater than 0.');
    if (a + b <= c || a + c <= b || b + c <= a) return err('These three lengths cannot form a triangle — any two sides must add up to more than the third.');
    var A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180 / GPI;
    var B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180 / GPI;
    var C = 180 - A - B;
    var s = (a + b + c) / 2, area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
    return { answers: [{ label: 'Angle A (opposite a):', value: fmt(A) + '°' }, { label: 'Angle B (opposite b):', value: fmt(B) + '°' }, { label: 'Angle C (opposite c):', value: fmt(C) + '°' }, { label: 'Area:', value: fmt(area) }],
      steps: ['With all three sides known, use the Law of Cosines to find each angle: cos(A) = (b² + c² − a²) ÷ (2bc).', 'A = cos⁻¹((' + fmt(b) + '² + ' + fmt(c) + '² − ' + fmt(a) + '²) ÷ (2 × ' + fmt(b) + ' × ' + fmt(c) + ')) = ' + fmt(A) + '°.', 'B = cos⁻¹((' + fmt(a) + '² + ' + fmt(c) + '² − ' + fmt(b) + '²) ÷ (2 × ' + fmt(a) + ' × ' + fmt(c) + ')) = ' + fmt(B) + '°.', 'C = 180° − A − B = ' + fmt(C) + '°.', 'Area (Heron\'s formula): with s = (a+b+c)/2 = ' + fmt(s) + ', area = √(s(s−a)(s−b)(s−c)) = ' + fmt(area) + '.'] };
  }
  function triangleSAS(v) {
    var a = v.a, b = v.b, C = v.C;
    if (![a, b, C].every(isNum) || a <= 0 || b <= 0 || C <= 0 || C >= 180) return err('Enter both sides (greater than 0) and the included angle (between 0 and 180 degrees).');
    var Crad = C * GPI / 180;
    var c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(Crad));
    var A = Math.asin((a * Math.sin(Crad)) / c) * 180 / GPI;
    var B = 180 - C - A;
    var area = 0.5 * a * b * Math.sin(Crad);
    return { answers: [{ label: 'Third side (c):', value: fmt(c) }, { label: 'Angle A (opposite a):', value: fmt(A) + '°' }, { label: 'Angle B (opposite b):', value: fmt(B) + '°' }, { label: 'Area:', value: fmt(area) }],
      steps: ['With two sides and the angle between them, use the Law of Cosines to find the third side: c = √(a² + b² − 2ab·cos(C)).', 'c = √(' + fmt(a) + '² + ' + fmt(b) + '² − 2 × ' + fmt(a) + ' × ' + fmt(b) + ' × cos(' + fmt(C) + '°)) = ' + fmt(c) + '.', 'Then use the Law of Sines to find angle A: sin(A) = (a × sin(C)) ÷ c, so A = ' + fmt(A) + '°.', 'B = 180° − C − A = ' + fmt(B) + '°.', 'Area = (1/2)ab·sin(C) = ' + fmt(area) + '.'] };
  }

  function equilateralCalc(v) {
    var s = v.s;
    if (!isNum(s) || s <= 0) return err('Enter a side length greater than 0.');
    var h = s * Math.sqrt(3) / 2, area = (Math.sqrt(3) / 4) * s * s, perim = 3 * s;
    return { answers: [{ label: 'Height:', value: fmt(h) }, { label: 'Area:', value: fmt(area) }, { label: 'Perimeter:', value: fmt(perim) }],
      steps: ['All three sides and angles are equal (each angle is 60°).', 'Height = s × (√3 ÷ 2) = ' + fmt(s) + ' × ' + fmt(Math.sqrt(3) / 2) + ' = ' + fmt(h) + '.', 'Area = (√3 ÷ 4) × s² = ' + fmt(area) + '.', 'Perimeter = 3 × s = ' + fmt(perim) + '.'] };
  }

  function isoscelesCalc(v) {
    var b = v.b, a = v.a;
    if (!isNum(b) || !isNum(a) || b <= 0 || a <= 0) return err('Enter the base and the length of the two equal sides, both greater than 0.');
    if (a <= b / 2) return err('The equal sides must be longer than half the base, or this triangle can\'t close.');
    var h = Math.sqrt(a * a - (b / 2) * (b / 2)), area = 0.5 * b * h, perim = b + 2 * a;
    return { answers: [{ label: 'Height:', value: fmt(h) }, { label: 'Area:', value: fmt(area) }, { label: 'Perimeter:', value: fmt(perim) }],
      steps: ['The height splits the base in half and forms a right triangle with the equal side as the hypotenuse.', 'Height = √(a² − (b/2)²) = √(' + fmt(a) + '² − ' + fmt(b / 2) + '²) = ' + fmt(h) + '.', 'Area = (1/2) × base × height = ' + fmt(area) + '.', 'Perimeter = base + 2 × equal side = ' + fmt(b) + ' + 2 × ' + fmt(a) + ' = ' + fmt(perim) + '.'] };
  }

  function distance2D(v) {
    if (![v.x1, v.y1, v.x2, v.y2].every(isNum)) return err('Enter both points\' x and y coordinates.');
    var dx = v.x2 - v.x1, dy = v.y2 - v.y1, dist = Math.sqrt(dx * dx + dy * dy);
    return { answers: [{ label: 'Distance:', value: fmt(dist) }],
      steps: ['Distance = √((x2 − x1)² + (y2 − y1)²) = √((' + fmt(dx) + ')² + (' + fmt(dy) + ')²) = ' + fmt(dist) + '.'] };
  }
  function distance3D(v) {
    if (![v.x1, v.y1, v.z1, v.x2, v.y2, v.z2].every(isNum)) return err('Enter both points\' x, y, and z coordinates.');
    var dx = v.x2 - v.x1, dy = v.y2 - v.y1, dz = v.z2 - v.z1, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return { answers: [{ label: 'Distance:', value: fmt(dist) }],
      steps: ['Distance = √((x2 − x1)² + (y2 − y1)² + (z2 − z1)²) = √((' + fmt(dx) + ')² + (' + fmt(dy) + ')² + (' + fmt(dz) + ')²) = ' + fmt(dist) + '.'] };
  }

  function midpoint2D(v) {
    if (![v.x1, v.y1, v.x2, v.y2].every(isNum)) return err('Enter both points\' x and y coordinates.');
    var mx = (v.x1 + v.x2) / 2, my = (v.y1 + v.y2) / 2;
    return { answers: [{ label: 'Midpoint:', value: '(' + fmt(mx) + ', ' + fmt(my) + ')' }],
      steps: ['Midpoint = ((x1 + x2) ÷ 2, (y1 + y2) ÷ 2) = ((' + fmt(v.x1) + ' + ' + fmt(v.x2) + ') ÷ 2, (' + fmt(v.y1) + ' + ' + fmt(v.y2) + ') ÷ 2) = (' + fmt(mx) + ', ' + fmt(my) + ').'] };
  }
  function midpoint3D(v) {
    if (![v.x1, v.y1, v.z1, v.x2, v.y2, v.z2].every(isNum)) return err('Enter both points\' x, y, and z coordinates.');
    var mx = (v.x1 + v.x2) / 2, my = (v.y1 + v.y2) / 2, mz = (v.z1 + v.z2) / 2;
    return { answers: [{ label: 'Midpoint:', value: '(' + fmt(mx) + ', ' + fmt(my) + ', ' + fmt(mz) + ')' }],
      steps: ['Midpoint = ((x1+x2)÷2, (y1+y2)÷2, (z1+z2)÷2) = (' + fmt(mx) + ', ' + fmt(my) + ', ' + fmt(mz) + ').'] };
  }


  /* ---------- Statistics & Probability ---------- */
  function meanOf(arr) { return arr.reduce(function (a, b) { return a + b; }, 0) / arr.length; }
  function sortedCopy(arr) { return arr.slice().sort(function (a, b) { return a - b; }); }
  function medianOfSorted(arr) {
    var n = arr.length, mid = Math.floor(n / 2);
    return n % 2 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
  }
  function quartilesOf(sorted) {
    var n = sorted.length, mid = Math.floor(n / 2);
    var lower = sorted.slice(0, mid);
    var upper = n % 2 ? sorted.slice(mid + 1) : sorted.slice(mid);
    return { q1: medianOfSorted(lower), q2: medianOfSorted(sorted), q3: medianOfSorted(upper) };
  }
  function erfApprox(x) {
    var sign = x < 0 ? -1 : 1; x = Math.abs(x);
    var a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    var t = 1 / (1 + p * x);
    var y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return sign * y;
  }
  function ncdfApprox(z) { return 0.5 * (1 + erfApprox(z / Math.sqrt(2))); }
  function nCrBig(n, r0) {
    var r = Math.min(r0, n - r0), c = 1;
    for (var j = 0; j < r; j++) c = c * (n - r + j + 1) / (j + 1);
    return Math.round(c);
  }

  function stdDevPop(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 2) return err('Enter two or more numbers, separated by commas or spaces.');
    var mean = meanOf(arr);
    var sq = arr.map(function (x) { return (x - mean) * (x - mean); });
    var sumSq = sq.reduce(function (a, b) { return a + b; }, 0);
    var variance = sumSq / arr.length, sd = Math.sqrt(variance);
    return { answers: [{ label: 'Population standard deviation:', value: fmt(sd) }, { label: 'Population variance:', value: fmt(variance) }, { label: 'Mean:', value: fmt(mean) }],
      steps: ['Mean = (' + arr.join(' + ') + ') ÷ ' + arr.length + ' = ' + fmt(mean) + '.', 'Find each value\'s squared difference from the mean, then average all of those: variance = ' + fmt(sumSq) + ' ÷ ' + arr.length + ' = ' + fmt(variance) + '.', 'Standard deviation is the square root of variance: √' + fmt(variance) + ' = ' + fmt(sd) + '.'] };
  }
  function stdDevSamp(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 2) return err('Enter two or more numbers, separated by commas or spaces.');
    var mean = meanOf(arr);
    var sq = arr.map(function (x) { return (x - mean) * (x - mean); });
    var sumSq = sq.reduce(function (a, b) { return a + b; }, 0);
    var variance = sumSq / (arr.length - 1), sd = Math.sqrt(variance);
    return { answers: [{ label: 'Sample standard deviation:', value: fmt(sd) }, { label: 'Sample variance:', value: fmt(variance) }, { label: 'Mean:', value: fmt(mean) }],
      steps: ['Mean = (' + arr.join(' + ') + ') ÷ ' + arr.length + ' = ' + fmt(mean) + '.', 'Find each value\'s squared difference from the mean, sum them, then divide by n − 1 (not n) since this is a sample: variance = ' + fmt(sumSq) + ' ÷ ' + (arr.length - 1) + ' = ' + fmt(variance) + '.', 'Standard deviation is the square root of variance: √' + fmt(variance) + ' = ' + fmt(sd) + '.'] };
  }
  function variancePop(v) {
    var r = stdDevPop(v);
    if (r.error) return r;
    return { answers: [{ label: 'Population variance:', value: r.answers[1].value }, { label: 'Population standard deviation:', value: r.answers[0].value }, { label: 'Mean:', value: r.answers[2].value }], steps: r.steps };
  }
  function varianceSamp(v) {
    var r = stdDevSamp(v);
    if (r.error) return r;
    return { answers: [{ label: 'Sample variance:', value: r.answers[1].value }, { label: 'Sample standard deviation:', value: r.answers[0].value }, { label: 'Mean:', value: r.answers[2].value }], steps: r.steps };
  }

  function quartilesCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 4) return err('Enter four or more numbers, separated by commas or spaces.');
    var sorted = sortedCopy(arr), q = quartilesOf(sorted), iqr = q.q3 - q.q1;
    return { answers: [{ label: 'Q1 (lower quartile):', value: fmt(q.q1) }, { label: 'Q2 (median):', value: fmt(q.q2) }, { label: 'Q3 (upper quartile):', value: fmt(q.q3) }, { label: 'Interquartile range (IQR):', value: fmt(iqr) }],
      steps: ['Sort the data: ' + sorted.join(', ') + '.', 'Q2 is the median of the whole set: ' + fmt(q.q2) + '.', 'Q1 is the median of the lower half, and Q3 is the median of the upper half (excluding the middle value if the count is odd).', 'IQR = Q3 − Q1 = ' + fmt(q.q3) + ' − ' + fmt(q.q1) + ' = ' + fmt(iqr) + '.'] };
  }

  function fiveNumberCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 4) return err('Enter four or more numbers, separated by commas or spaces.');
    var sorted = sortedCopy(arr), q = quartilesOf(sorted);
    return { answers: [{ label: 'Minimum:', value: fmt(sorted[0]) }, { label: 'Q1:', value: fmt(q.q1) }, { label: 'Median (Q2):', value: fmt(q.q2) }, { label: 'Q3:', value: fmt(q.q3) }, { label: 'Maximum:', value: fmt(sorted[sorted.length - 1]) }],
      steps: ['Sort the data: ' + sorted.join(', ') + '.', 'Minimum and maximum are the first and last values. Q1, the median (Q2), and Q3 split the sorted data into quarters.'] };
  }

  function boxPlotCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 4) return err('Enter four or more numbers, separated by commas or spaces.');
    var sorted = sortedCopy(arr), q = quartilesOf(sorted), iqr = q.q3 - q.q1;
    var lowFence = q.q1 - 1.5 * iqr, highFence = q.q3 + 1.5 * iqr;
    var outliers = sorted.filter(function (x) { return x < lowFence || x > highFence; });
    var whiskLow = sorted.filter(function (x) { return x >= lowFence; })[0];
    var whiskHigh = sorted.filter(function (x) { return x <= highFence; }).slice(-1)[0];
    var ans = [{ label: 'Minimum:', value: fmt(sorted[0]) }, { label: 'Q1:', value: fmt(q.q1) }, { label: 'Median:', value: fmt(q.q2) }, { label: 'Q3:', value: fmt(q.q3) }, { label: 'Maximum:', value: fmt(sorted[sorted.length - 1]) },
      { label: 'Whisker range:', value: fmt(whiskLow) + ' to ' + fmt(whiskHigh) }, { label: 'Outliers:', value: outliers.length ? outliers.map(fmt).join(', ') : 'None' }];
    return { answers: ans, steps: ['Sort the data and find the five-number summary (min, Q1, median, Q3, max).', 'IQR = Q3 − Q1 = ' + fmt(iqr) + '.', 'A box plot draws a box from Q1 to Q3 with a line at the median, then whiskers out to the farthest point within 1.5 × IQR of each quartile.', 'Fences: below ' + fmt(lowFence) + ' or above ' + fmt(highFence) + ' counts as an outlier, plotted as a separate dot instead of extending the whisker.'] };
  }

  function stemLeafCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 2) return err('Enter two or more whole numbers, separated by commas or spaces.');
    if (arr.some(function (x) { return x < 0 || !Number.isInteger(x); })) return err('This calculator works with non-negative whole numbers (0 or more).');
    var sorted = sortedCopy(arr);
    var stems = {};
    sorted.forEach(function (x) { var stem = Math.floor(x / 10), leaf = x % 10; (stems[stem] = stems[stem] || []).push(leaf); });
    var stemKeys = Object.keys(stems).map(Number).sort(function (a, b) { return a - b; });
    var lines = stemKeys.map(function (s) { return s + ' | ' + stems[s].join(' '); });
    return { answers: [{ label: 'Stem-and-leaf plot:', value: lines.join('<br>') }, { label: 'Key:', value: 'stem | leaf, e.g. "3 | 4" means 34' }],
      steps: ['Sort the data: ' + sorted.join(', ') + '.', 'Each stem is the tens digit (or higher) and each leaf is the ones digit — group every value under its stem.', 'The plot above shows the shape of the data: longer rows mean more values fall in that range.'] };
  }

  function zScoreCalc(v) {
    var x = v.x, mean = v.mean, sd = v.sd;
    if (!isNum(x) || !isNum(mean) || !isNum(sd)) return err('Enter the value, the mean, and the standard deviation.');
    if (sd <= 0) return err('The standard deviation must be greater than 0.');
    var z = (x - mean) / sd;
    return { answers: [{ label: 'Z-score:', value: fmt(z) }],
      steps: ['Z-score = (value − mean) ÷ standard deviation = (' + fmt(x) + ' − ' + fmt(mean) + ') ÷ ' + fmt(sd) + ' = ' + fmt(z) + '.', (z >= 0 ? 'A positive z-score means the value is above the mean.' : 'A negative z-score means the value is below the mean.') + ' Here it is ' + fmt(Math.abs(z)) + ' standard deviation(s) away.'] };
  }

  function percentileCalc(v) {
    var arr = parseList(v.list), x = v.x;
    if (!arr || arr.length < 2 || !isNum(x)) return err('Enter two or more numbers for the dataset, and the value to rank.');
    var below = arr.filter(function (n) { return n < x; }).length;
    var equal = arr.filter(function (n) { return n === x; }).length;
    var pct = ((below + 0.5 * equal) / arr.length) * 100;
    return { answers: [{ label: 'Percentile rank:', value: fmt(pct) + '%' }],
      steps: [fmt(below) + ' of ' + arr.length + ' values are below ' + fmt(x) + ', and ' + equal + ' equal it.', 'Percentile = (values below + 0.5 × values equal) ÷ total × 100 = (' + below + ' + 0.5 × ' + equal + ') ÷ ' + arr.length + ' × 100 = ' + fmt(pct) + '%.'] };
  }

  function skewKurtCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 3) return err('Enter three or more numbers, separated by commas or spaces.');
    var n = arr.length, mean = meanOf(arr);
    var m2 = arr.reduce(function (s, x) { return s + Math.pow(x - mean, 2); }, 0) / n;
    var m3 = arr.reduce(function (s, x) { return s + Math.pow(x - mean, 3); }, 0) / n;
    var m4 = arr.reduce(function (s, x) { return s + Math.pow(x - mean, 4); }, 0) / n;
    var skew = m3 / Math.pow(m2, 1.5);
    var kurt = m4 / (m2 * m2) - 3;
    return { answers: [{ label: 'Skewness:', value: fmt(skew) }, { label: 'Excess kurtosis:', value: fmt(kurt) }],
      steps: ['Mean = ' + fmt(mean) + '.', 'Skewness measures lopsidedness: ' + fmt(skew) + (skew > 0 ? ' (a longer tail on the high side)' : (skew < 0 ? ' (a longer tail on the low side)' : ' (symmetric)')) + '.', 'Excess kurtosis measures how heavy the tails are compared to a normal distribution (which has excess kurtosis 0): ' + fmt(kurt) + '.'] };
  }

  function weightedAvgCalc(v) {
    var values = parseList(v.values), weights = parseList(v.weights);
    if (!values || !weights || values.length !== weights.length || !values.length) return err('Enter the same number of values and weights, separated by commas or spaces.');
    var sumW = weights.reduce(function (a, b) { return a + b; }, 0);
    if (sumW === 0) return err('The weights cannot all add up to 0.');
    var sumVW = values.reduce(function (s, val, i) { return s + val * weights[i]; }, 0);
    var wavg = sumVW / sumW;
    var terms = values.map(function (val, i) { return val + '×' + weights[i]; }).join(' + ');
    return { answers: [{ label: 'Weighted average:', value: fmt(wavg) }],
      steps: ['Multiply each value by its weight, add those up, then divide by the total of the weights.', '(' + terms + ') ÷ (' + weights.join(' + ') + ') = ' + fmt(sumVW) + ' ÷ ' + fmt(sumW) + ' = ' + fmt(wavg) + '.'] };
  }

  function geoMeanCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 2 || arr.some(function (x) { return x <= 0; })) return err('Enter two or more positive numbers, separated by commas or spaces.');
    var logs = arr.map(Math.log), meanLog = meanOf(logs), gm = Math.exp(meanLog);
    return { answers: [{ label: 'Geometric mean:', value: fmt(gm) }],
      steps: ['Geometric mean = nth root of the product of all n values: (' + arr.join(' × ') + ')^(1/' + arr.length + ').', 'Computed here as exp(average of the logs) to keep the numbers manageable: ' + fmt(gm) + '.'] };
  }

  function harmonicMeanCalc(v) {
    var arr = parseList(v.list);
    if (!arr || arr.length < 2 || arr.some(function (x) { return x <= 0; })) return err('Enter two or more positive numbers, separated by commas or spaces.');
    var sumRecip = arr.reduce(function (s, x) { return s + 1 / x; }, 0);
    var hm = arr.length / sumRecip;
    return { answers: [{ label: 'Harmonic mean:', value: fmt(hm) }],
      steps: ['Harmonic mean = (number of values) ÷ (sum of 1 ÷ each value) = ' + arr.length + ' ÷ ' + fmt(sumRecip) + ' = ' + fmt(hm) + '.', 'The harmonic mean is pulled down toward the smallest values — it\'s the right average for rates like speed over equal distances.'] };
  }

  function probabilitySingle(v) {
    var fav = v.fav, total = v.total;
    if (!isNum(fav) || !isNum(total) || total <= 0 || fav < 0 || fav > total) return err('Enter favorable outcomes (0 or more) and total outcomes (greater than 0), with favorable no more than total.');
    var p = fav / total, comp = 1 - p;
    return { answers: [{ label: 'Probability:', value: frac(fav, total) + ' = ' + fmt(p) + ' = ' + fmt(p * 100) + '%' }, { label: 'Complement (does not happen):', value: fmt(comp) + ' = ' + fmt(comp * 100) + '%' }],
      steps: ['Probability = favorable outcomes ÷ total outcomes = ' + fav + ' ÷ ' + total + ' = ' + fmt(p) + '.', 'The complement (the event not happening) is 1 − ' + fmt(p) + ' = ' + fmt(comp) + '.'] };
  }
  function probabilityCombo(v) {
    var pA = v.pA, pB = v.pB;
    if (!isNum(pA) || !isNum(pB) || pA < 0 || pA > 100 || pB < 0 || pB > 100) return err('Enter both probabilities as percentages from 0 to 100.');
    var a = pA / 100, b = pB / 100, pAnd = a * b, pOr = a + b - a * b;
    return { answers: [{ label: 'P(A and B), independent:', value: fmt(pAnd * 100) + '%' }, { label: 'P(A or B), independent:', value: fmt(pOr * 100) + '%' }],
      steps: ['For two independent events, P(A and B) = P(A) × P(B) = ' + fmt(a) + ' × ' + fmt(b) + ' = ' + fmt(pAnd) + '.', 'P(A or B) = P(A) + P(B) − P(A and B) = ' + fmt(a) + ' + ' + fmt(b) + ' − ' + fmt(pAnd) + ' = ' + fmt(pOr) + '.'] };
  }

  function binomialCalc(v) {
    var n = Math.round(v.n), p = v.p, k = Math.round(v.k);
    if (!isNum(n) || !isNum(p) || !isNum(k) || n < 0 || n > 1000 || p < 0 || p > 1 || k < 0 || k > n) return err('Enter a whole number of trials (0 to 1,000), a success probability between 0 and 1, and a whole number of successes no more than n.');
    var c = nCrBig(n, k), prob = c * Math.pow(p, k) * Math.pow(1 - p, n - k);
    var mean = n * p, variance = n * p * (1 - p);
    return { answers: [{ label: 'P(X = ' + k + '):', value: fmt(prob) + ' = ' + fmt(prob * 100) + '%' }, { label: 'Mean (expected successes):', value: fmt(mean) }, { label: 'Variance:', value: fmt(variance) }],
      steps: ['P(X = k) = C(n, k) × p^k × (1 − p)^(n − k).', 'C(' + n + ', ' + k + ') = ' + commas(c) + '.', 'P(X = ' + k + ') = ' + commas(c) + ' × ' + fmt(p) + '^' + k + ' × ' + fmt(1 - p) + '^' + (n - k) + ' = ' + fmt(prob) + '.', 'Mean = n × p = ' + fmt(mean) + '. Variance = n × p × (1 − p) = ' + fmt(variance) + '.'] };
  }

  function normalDistCalc(v) {
    var x = v.x, mean = v.mean, sd = v.sd;
    if (!isNum(x) || !isNum(mean) || !isNum(sd) || sd <= 0) return err('Enter the value, the mean, and a standard deviation greater than 0.');
    var z = (x - mean) / sd, below = ncdfApprox(z), above = 1 - below;
    return { answers: [{ label: 'Z-score:', value: fmt(z) }, { label: 'P(X ≤ ' + fmt(x) + '):', value: fmt(below * 100) + '%' }, { label: 'P(X > ' + fmt(x) + '):', value: fmt(above * 100) + '%' }],
      steps: ['Convert to a z-score: (' + fmt(x) + ' − ' + fmt(mean) + ') ÷ ' + fmt(sd) + ' = ' + fmt(z) + '.', 'Look up (or compute) the area under the normal curve to the left of that z-score: ' + fmt(below * 100) + '%.', 'The area to the right is the rest: 100% − ' + fmt(below * 100) + '% = ' + fmt(above * 100) + '%.'] };
  }


  /* ---------- Physics & Chemistry ---------- */
  var ATOMIC_WEIGHTS = {
    H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.180,
    Na:22.990,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.948,K:39.098,Ca:40.078,
    Sc:44.956,Ti:47.867,V:50.942,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,
    Ga:69.723,Ge:72.630,As:74.922,Se:78.971,Br:79.904,Kr:83.798,Rb:85.468,Sr:87.62,Y:88.906,Zr:91.224,
    Nb:92.906,Mo:95.95,Tc:98,Ru:101.07,Rh:102.91,Pd:106.42,Ag:107.87,Cd:112.41,In:114.82,Sn:118.71,
    Sb:121.76,Te:127.60,I:126.90,Xe:131.29,Cs:132.91,Ba:137.33,La:138.91,Ce:140.12,Pr:140.91,Nd:144.24,
    Pm:145,Sm:150.36,Eu:151.96,Gd:157.25,Tb:158.93,Dy:162.50,Ho:164.93,Er:167.26,Tm:168.93,Yb:173.05,
    Lu:174.97,Hf:178.49,Ta:180.95,W:183.84,Re:186.21,Os:190.23,Ir:192.22,Pt:195.08,Au:196.97,Hg:200.59,
    Tl:204.38,Pb:207.2,Bi:208.98,Po:209,At:210,Rn:222,Fr:223,Ra:226,Ac:227,Th:232.04,
    Pa:231.04,U:238.03,Np:237,Pu:244,Am:243,Cm:247,Bk:247,Cf:251,Es:252,Fm:257,
    Md:258,No:259,Lr:262,Rf:267,Db:268,Sg:271,Bh:272,Hs:270,Mt:276,Ds:281,
    Rg:280,Cn:285,Nh:286,Fl:289,Mc:290,Lv:293,Ts:294,Og:294
  };
  function parseFormula(s) {
    s = String(s || '').replace(/\s+/g, '');
    var i = 0;
    function parseGroup() {
      var counts = {};
      while (i < s.length && s[i] !== ')') {
        if (s[i] === '(' || s[i] === '[') {
          i++;
          var inner = parseGroup();
          if (i >= s.length || (s[i] !== ')' && s[i] !== ']')) throw new Error('mismatched parentheses');
          i++;
          var numStart = i;
          while (i < s.length && /[0-9]/.test(s[i])) i++;
          var mult = numStart === i ? 1 : parseInt(s.slice(numStart, i), 10);
          for (var el in inner) counts[el] = (counts[el] || 0) + inner[el] * mult;
        } else {
          var m = /^[A-Z][a-z]?/.exec(s.slice(i));
          if (!m) throw new Error('unrecognized character "' + s[i] + '"');
          var el2 = m[0];
          if (!ATOMIC_WEIGHTS.hasOwnProperty(el2)) throw new Error('"' + el2 + '" is not a known element symbol');
          i += el2.length;
          var numStart2 = i;
          while (i < s.length && /[0-9]/.test(s[i])) i++;
          var cnt = numStart2 === i ? 1 : parseInt(s.slice(numStart2, i), 10);
          counts[el2] = (counts[el2] || 0) + cnt;
        }
      }
      return counts;
    }
    if (!s) throw new Error('empty formula');
    var counts = parseGroup();
    if (i !== s.length) throw new Error('unexpected character at position ' + (i + 1));
    return counts;
  }

  function molecularWeightCalc(v) {
    var counts;
    try { counts = parseFormula(v.formula); } catch (e) { return err('Could not read that formula: ' + e.message + '. Use element symbols with capital first letters, like Ca(OH)2 or C6H12O6.'); }
    var els = Object.keys(counts);
    if (!els.length) return err('Enter a chemical formula, like H2O or C6H12O6.');
    var total = 0, parts = [];
    els.forEach(function (el) {
      var w = ATOMIC_WEIGHTS[el] * counts[el];
      total += w;
      parts.push(el + ': ' + fmt(ATOMIC_WEIGHTS[el]) + ' × ' + counts[el] + ' = ' + fmt(w));
    });
    return { answers: [{ label: 'Molecular weight:', value: fmt(total) + ' g/mol' }],
      steps: ['Add up the atomic weight of each element, times how many atoms of it appear.'].concat(parts).concat(['Total = ' + fmt(total) + ' g/mol.']) };
  }

  function densityCalc_density(v) {
    var m = v.mass, vol = v.volume;
    if (!isNum(m) || !isNum(vol) || vol <= 0) return err('Enter a mass and a volume greater than 0.');
    var d = m / vol;
    return { answers: [{ label: 'Density:', value: fmt(d) + ' kg/m³' }], steps: ['Density = mass ÷ volume = ' + fmt(m) + ' ÷ ' + fmt(vol) + ' = ' + fmt(d) + ' kg/m³.'] };
  }
  function densityCalc_mass(v) {
    var d = v.density, vol = v.volume;
    if (!isNum(d) || !isNum(vol) || vol <= 0) return err('Enter a density and a volume greater than 0.');
    var m = d * vol;
    return { answers: [{ label: 'Mass:', value: fmt(m) + ' kg' }], steps: ['Mass = density × volume = ' + fmt(d) + ' × ' + fmt(vol) + ' = ' + fmt(m) + ' kg.'] };
  }
  function densityCalc_volume(v) {
    var d = v.density, m = v.mass;
    if (!isNum(d) || !isNum(m) || d <= 0) return err('Enter a mass and a density greater than 0.');
    var vol = m / d;
    return { answers: [{ label: 'Volume:', value: fmt(vol) + ' m³' }], steps: ['Volume = mass ÷ density = ' + fmt(m) + ' ÷ ' + fmt(d) + ' = ' + fmt(vol) + ' m³.'] };
  }

  function molarityCalc_m(v) {
    var mol = v.moles, vol = v.volume;
    if (!isNum(mol) || !isNum(vol) || vol <= 0) return err('Enter the moles of solute and a volume greater than 0.');
    var M = mol / vol;
    return { answers: [{ label: 'Molarity:', value: fmt(M) + ' mol/L' }], steps: ['Molarity = moles of solute ÷ liters of solution = ' + fmt(mol) + ' ÷ ' + fmt(vol) + ' = ' + fmt(M) + ' mol/L.'] };
  }
  function molarityCalc_moles(v) {
    var M = v.molarity, vol = v.volume;
    if (!isNum(M) || !isNum(vol) || vol < 0) return err('Enter a molarity and a volume (0 or more).');
    var mol = M * vol;
    return { answers: [{ label: 'Moles of solute:', value: fmt(mol) + ' mol' }], steps: ['Moles = molarity × liters of solution = ' + fmt(M) + ' × ' + fmt(vol) + ' = ' + fmt(mol) + ' mol.'] };
  }
  function molarityCalc_volume(v) {
    var M = v.molarity, mol = v.moles;
    if (!isNum(M) || !isNum(mol) || M <= 0) return err('Enter the moles of solute and a molarity greater than 0.');
    var vol = mol / M;
    return { answers: [{ label: 'Volume of solution:', value: fmt(vol) + ' L' }], steps: ['Volume = moles of solute ÷ molarity = ' + fmt(mol) + ' ÷ ' + fmt(M) + ' = ' + fmt(vol) + ' L.'] };
  }

  function speedCalc(v) {
    var d = v.distance, t = v.time;
    if (!isNum(d) || !isNum(t) || t <= 0) return err('Enter a distance and a time greater than 0.');
    var s = d / t;
    return { answers: [{ label: 'Speed:', value: fmt(s) + ' m/s' }], steps: ['Speed = distance ÷ time = ' + fmt(d) + ' ÷ ' + fmt(t) + ' = ' + fmt(s) + ' m/s.'] };
  }
  function distanceCalc(v) {
    var s = v.speed, t = v.time;
    if (!isNum(s) || !isNum(t) || t < 0) return err('Enter a speed and a time (0 or more).');
    var d = s * t;
    return { answers: [{ label: 'Distance:', value: fmt(d) + ' m' }], steps: ['Distance = speed × time = ' + fmt(s) + ' × ' + fmt(t) + ' = ' + fmt(d) + ' m.'] };
  }
  function timeFromSpeedCalc(v) {
    var d = v.distance, s = v.speed;
    if (!isNum(d) || !isNum(s) || s <= 0) return err('Enter a distance and a speed greater than 0.');
    var t = d / s;
    return { answers: [{ label: 'Time:', value: fmt(t) + ' s' }], steps: ['Time = distance ÷ speed = ' + fmt(d) + ' ÷ ' + fmt(s) + ' = ' + fmt(t) + ' s.'] };
  }

  function velocityCalc(v) {
    var u = v.u, a = v.a, t = v.t;
    if (!isNum(u) || !isNum(a) || !isNum(t)) return err('Enter the initial velocity, acceleration, and time.');
    var vf = u + a * t;
    return { answers: [{ label: 'Final velocity:', value: fmt(vf) + ' m/s' }], steps: ['Final velocity = initial velocity + acceleration × time = ' + fmt(u) + ' + ' + fmt(a) + ' × ' + fmt(t) + ' = ' + fmt(vf) + ' m/s.'] };
  }

  function accelerationCalc(v) {
    var u = v.u, vf = v.v, t = v.t;
    if (!isNum(u) || !isNum(vf) || !isNum(t) || t <= 0) return err('Enter the initial velocity, final velocity, and a time greater than 0.');
    var a = (vf - u) / t;
    return { answers: [{ label: 'Acceleration:', value: fmt(a) + ' m/s²' }], steps: ['Acceleration = (final velocity − initial velocity) ÷ time = (' + fmt(vf) + ' − ' + fmt(u) + ') ÷ ' + fmt(t) + ' = ' + fmt(a) + ' m/s².'] };
  }

  function forceCalc_f(v) {
    var m = v.mass, a = v.a;
    if (!isNum(m) || !isNum(a)) return err('Enter a mass and an acceleration.');
    var f = m * a;
    return { answers: [{ label: 'Force:', value: fmt(f) + ' N' }], steps: ['Force = mass × acceleration = ' + fmt(m) + ' × ' + fmt(a) + ' = ' + fmt(f) + ' N.'] };
  }
  function forceCalc_m(v) {
    var f = v.force, a = v.a;
    if (!isNum(f) || !isNum(a) || a === 0) return err('Enter a force and an acceleration that is not 0.');
    var m = f / a;
    return { answers: [{ label: 'Mass:', value: fmt(m) + ' kg' }], steps: ['Mass = force ÷ acceleration = ' + fmt(f) + ' ÷ ' + fmt(a) + ' = ' + fmt(m) + ' kg.'] };
  }
  function forceCalc_a(v) {
    var f = v.force, m = v.mass;
    if (!isNum(f) || !isNum(m) || m <= 0) return err('Enter a force and a mass greater than 0.');
    var a = f / m;
    return { answers: [{ label: 'Acceleration:', value: fmt(a) + ' m/s²' }], steps: ['Acceleration = force ÷ mass = ' + fmt(f) + ' ÷ ' + fmt(m) + ' = ' + fmt(a) + ' m/s².'] };
  }

  function momentumCalc_p(v) {
    var m = v.mass, vel = v.v;
    if (!isNum(m) || !isNum(vel)) return err('Enter a mass and a velocity.');
    var p = m * vel;
    return { answers: [{ label: 'Momentum:', value: fmt(p) + ' kg·m/s' }], steps: ['Momentum = mass × velocity = ' + fmt(m) + ' × ' + fmt(vel) + ' = ' + fmt(p) + ' kg·m/s.'] };
  }
  function momentumCalc_m(v) {
    var p = v.momentum, vel = v.v;
    if (!isNum(p) || !isNum(vel) || vel === 0) return err('Enter a momentum and a velocity that is not 0.');
    var m = p / vel;
    return { answers: [{ label: 'Mass:', value: fmt(m) + ' kg' }], steps: ['Mass = momentum ÷ velocity = ' + fmt(p) + ' ÷ ' + fmt(vel) + ' = ' + fmt(m) + ' kg.'] };
  }
  function momentumCalc_v(v) {
    var p = v.momentum, m = v.mass;
    if (!isNum(p) || !isNum(m) || m <= 0) return err('Enter a momentum and a mass greater than 0.');
    var vel = p / m;
    return { answers: [{ label: 'Velocity:', value: fmt(vel) + ' m/s' }], steps: ['Velocity = momentum ÷ mass = ' + fmt(p) + ' ÷ ' + fmt(m) + ' = ' + fmt(vel) + ' m/s.'] };
  }

  function kineticEnergyCalc_ke(v) {
    var m = v.mass, vel = v.v;
    if (!isNum(m) || !isNum(vel) || m < 0) return err('Enter a mass (0 or more) and a velocity.');
    var ke = 0.5 * m * vel * vel;
    return { answers: [{ label: 'Kinetic energy:', value: fmt(ke) + ' J' }], steps: ['Kinetic energy = ½ × mass × velocity² = ½ × ' + fmt(m) + ' × ' + fmt(vel) + '² = ' + fmt(ke) + ' J.'] };
  }
  function kineticEnergyCalc_m(v) {
    var ke = v.ke, vel = v.v;
    if (!isNum(ke) || !isNum(vel) || vel === 0 || ke < 0) return err('Enter a kinetic energy (0 or more) and a velocity that is not 0.');
    var m = 2 * ke / (vel * vel);
    return { answers: [{ label: 'Mass:', value: fmt(m) + ' kg' }], steps: ['Mass = 2 × kinetic energy ÷ velocity² = 2 × ' + fmt(ke) + ' ÷ ' + fmt(vel) + '² = ' + fmt(m) + ' kg.'] };
  }
  function kineticEnergyCalc_v(v) {
    var ke = v.ke, m = v.mass;
    if (!isNum(ke) || !isNum(m) || m <= 0 || ke < 0) return err('Enter a kinetic energy (0 or more) and a mass greater than 0.');
    var vel = Math.sqrt(2 * ke / m);
    return { answers: [{ label: 'Speed:', value: fmt(vel) + ' m/s' }], steps: ['Speed = √(2 × kinetic energy ÷ mass) = √(2 × ' + fmt(ke) + ' ÷ ' + fmt(m) + ') = ' + fmt(vel) + ' m/s.'] };
  }

  function potentialEnergyCalc_pe(v) {
    var m = v.mass, h = v.h, g = isNum(v.g) ? v.g : 9.80665;
    if (!isNum(m) || !isNum(h)) return err('Enter a mass and a height.');
    var pe = m * g * h;
    return { answers: [{ label: 'Potential energy:', value: fmt(pe) + ' J' }], steps: ['Potential energy = mass × gravity × height = ' + fmt(m) + ' × ' + fmt(g) + ' × ' + fmt(h) + ' = ' + fmt(pe) + ' J.'] };
  }
  function potentialEnergyCalc_m(v) {
    var pe = v.pe, h = v.h, g = isNum(v.g) ? v.g : 9.80665;
    if (!isNum(pe) || !isNum(h) || h === 0) return err('Enter a potential energy and a height that is not 0.');
    var m = pe / (g * h);
    return { answers: [{ label: 'Mass:', value: fmt(m) + ' kg' }], steps: ['Mass = potential energy ÷ (gravity × height) = ' + fmt(pe) + ' ÷ (' + fmt(g) + ' × ' + fmt(h) + ') = ' + fmt(m) + ' kg.'] };
  }
  function potentialEnergyCalc_h(v) {
    var pe = v.pe, m = v.mass, g = isNum(v.g) ? v.g : 9.80665;
    if (!isNum(pe) || !isNum(m) || m <= 0) return err('Enter a potential energy and a mass greater than 0.');
    var h = pe / (g * m);
    return { answers: [{ label: 'Height:', value: fmt(h) + ' m' }], steps: ['Height = potential energy ÷ (mass × gravity) = ' + fmt(pe) + ' ÷ (' + fmt(m) + ' × ' + fmt(g) + ') = ' + fmt(h) + ' m.'] };
  }

  function workCalc(v) {
    var f = v.force, d = v.d, ang = isNum(v.angle) ? v.angle : 0;
    if (!isNum(f) || !isNum(d)) return err('Enter a force and a distance.');
    var rad = ang * Math.PI / 180;
    var w = f * d * Math.cos(rad);
    return { answers: [{ label: 'Work:', value: fmt(w) + ' J' }], steps: ['Work = force × distance × cos(angle) = ' + fmt(f) + ' × ' + fmt(d) + ' × cos(' + fmt(ang) + '°) = ' + fmt(w) + ' J.'] };
  }
  function powerCalc(v) {
    var w = v.work, t = v.time;
    if (!isNum(w) || !isNum(t) || t <= 0) return err('Enter a work (energy) value and a time greater than 0.');
    var p = w / t;
    return { answers: [{ label: 'Power:', value: fmt(p) + ' W' }], steps: ['Power = work ÷ time = ' + fmt(w) + ' ÷ ' + fmt(t) + ' = ' + fmt(p) + ' W.'] };
  }

  function frictionCalc_f(v) {
    var mu = v.mu, n = v.normal;
    if (!isNum(mu) || !isNum(n) || mu < 0 || n < 0) return err('Enter a coefficient of friction and a normal force, both 0 or more.');
    var f = mu * n;
    return { answers: [{ label: 'Friction force:', value: fmt(f) + ' N' }], steps: ['Friction force = coefficient of friction × normal force = ' + fmt(mu) + ' × ' + fmt(n) + ' = ' + fmt(f) + ' N.'] };
  }
  function frictionCalc_mu(v) {
    var f = v.friction, n = v.normal;
    if (!isNum(f) || !isNum(n) || n <= 0) return err('Enter a friction force and a normal force greater than 0.');
    var mu = f / n;
    return { answers: [{ label: 'Coefficient of friction:', value: fmt(mu) }], steps: ['Coefficient of friction = friction force ÷ normal force = ' + fmt(f) + ' ÷ ' + fmt(n) + ' = ' + fmt(mu) + '.'] };
  }
  function frictionCalc_n(v) {
    var f = v.friction, mu = v.mu;
    if (!isNum(f) || !isNum(mu) || mu <= 0) return err('Enter a friction force and a coefficient of friction greater than 0.');
    var n = f / mu;
    return { answers: [{ label: 'Normal force:', value: fmt(n) + ' N' }], steps: ['Normal force = friction force ÷ coefficient of friction = ' + fmt(f) + ' ÷ ' + fmt(mu) + ' = ' + fmt(n) + ' N.'] };
  }

  function pressureCalc_p(v) {
    var f = v.force, a = v.area;
    if (!isNum(f) || !isNum(a) || a <= 0) return err('Enter a force and an area greater than 0.');
    var p = f / a;
    return { answers: [{ label: 'Pressure:', value: fmt(p) + ' Pa' }], steps: ['Pressure = force ÷ area = ' + fmt(f) + ' ÷ ' + fmt(a) + ' = ' + fmt(p) + ' Pa.'] };
  }
  function pressureCalc_f(v) {
    var p = v.pressure, a = v.area;
    if (!isNum(p) || !isNum(a) || a < 0) return err('Enter a pressure and an area (0 or more).');
    var f = p * a;
    return { answers: [{ label: 'Force:', value: fmt(f) + ' N' }], steps: ['Force = pressure × area = ' + fmt(p) + ' × ' + fmt(a) + ' = ' + fmt(f) + ' N.'] };
  }
  function pressureCalc_a(v) {
    var p = v.pressure, f = v.force;
    if (!isNum(p) || !isNum(f) || p <= 0) return err('Enter a force and a pressure greater than 0.');
    var a = f / p;
    return { answers: [{ label: 'Area:', value: fmt(a) + ' m²' }], steps: ['Area = force ÷ pressure = ' + fmt(f) + ' ÷ ' + fmt(p) + ' = ' + fmt(a) + ' m².'] };
  }

  var GAS_R = 8.314462618;
  function idealGasCalc_p(v) {
    var n = v.n, t = v.t, vol = v.v;
    if (!isNum(n) || !isNum(t) || !isNum(vol) || vol <= 0) return err('Enter moles, temperature (Kelvin), and a volume greater than 0.');
    var p = n * GAS_R * t / vol;
    return { answers: [{ label: 'Pressure:', value: fmt(p) + ' Pa' }], steps: ['Ideal gas law: PV = nRT, so P = nRT ÷ V.', 'P = ' + fmt(n) + ' × ' + GAS_R + ' × ' + fmt(t) + ' ÷ ' + fmt(vol) + ' = ' + fmt(p) + ' Pa.'] };
  }
  function idealGasCalc_v(v) {
    var n = v.n, t = v.t, p = v.p;
    if (!isNum(n) || !isNum(t) || !isNum(p) || p <= 0) return err('Enter moles, temperature (Kelvin), and a pressure greater than 0.');
    var vol = n * GAS_R * t / p;
    return { answers: [{ label: 'Volume:', value: fmt(vol) + ' m³' }], steps: ['Ideal gas law: PV = nRT, so V = nRT ÷ P.', 'V = ' + fmt(n) + ' × ' + GAS_R + ' × ' + fmt(t) + ' ÷ ' + fmt(p) + ' = ' + fmt(vol) + ' m³.'] };
  }
  function idealGasCalc_n(v) {
    var p = v.p, vol = v.v, t = v.t;
    if (!isNum(p) || !isNum(vol) || !isNum(t) || t <= 0) return err('Enter a pressure, a volume, and a temperature (Kelvin) greater than 0.');
    var n = p * vol / (GAS_R * t);
    return { answers: [{ label: 'Moles:', value: fmt(n) + ' mol' }], steps: ['Ideal gas law: PV = nRT, so n = PV ÷ RT.', 'n = ' + fmt(p) + ' × ' + fmt(vol) + ' ÷ (' + GAS_R + ' × ' + fmt(t) + ') = ' + fmt(n) + ' mol.'] };
  }
  function idealGasCalc_t(v) {
    var p = v.p, vol = v.v, n = v.n;
    if (!isNum(p) || !isNum(vol) || !isNum(n) || n <= 0) return err('Enter a pressure, a volume, and an amount of moles greater than 0.');
    var t = p * vol / (GAS_R * n);
    return { answers: [{ label: 'Temperature:', value: fmt(t) + ' K' }], steps: ['Ideal gas law: PV = nRT, so T = PV ÷ nR.', 'T = ' + fmt(p) + ' × ' + fmt(vol) + ' ÷ (' + fmt(n) + ' × ' + GAS_R + ') = ' + fmt(t) + ' K.'] };
  }

  function ohmsLawCalc_v(v) {
    var i = v.i, r = v.r;
    if (!isNum(i) || !isNum(r)) return err('Enter a current and a resistance.');
    var volt = i * r;
    return { answers: [{ label: 'Voltage:', value: fmt(volt) + ' V' }], steps: ['Voltage = current × resistance = ' + fmt(i) + ' × ' + fmt(r) + ' = ' + fmt(volt) + ' V.'] };
  }
  function ohmsLawCalc_i(v) {
    var volt = v.v, r = v.r;
    if (!isNum(volt) || !isNum(r) || r <= 0) return err('Enter a voltage and a resistance greater than 0.');
    var i = volt / r;
    return { answers: [{ label: 'Current:', value: fmt(i) + ' A' }], steps: ['Current = voltage ÷ resistance = ' + fmt(volt) + ' ÷ ' + fmt(r) + ' = ' + fmt(i) + ' A.'] };
  }
  function ohmsLawCalc_r(v) {
    var volt = v.v, i = v.i;
    if (!isNum(volt) || !isNum(i) || i === 0) return err('Enter a voltage and a current that is not 0.');
    var r = volt / i;
    return { answers: [{ label: 'Resistance:', value: fmt(r) + ' Ω' }], steps: ['Resistance = voltage ÷ current = ' + fmt(volt) + ' ÷ ' + fmt(i) + ' = ' + fmt(r) + ' Ω.'] };
  }


  /* ---------- Time, Date & Health ---------- */
  function parseISODate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return d;
  }
  function fmtDateLong(d) { return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); }
  function fmtDateShort(d) { return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); }
  function addDaysUTC(d, n) { var r = new Date(d.getTime()); r.setUTCDate(r.getUTCDate() + Math.round(n)); return r; }
  function daysBetweenUTC(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
  function ymdBetweenUTC(a, b) {
    var d1 = a, d2 = b, swapped = false;
    if (d2 < d1) { var t = d1; d1 = d2; d2 = t; swapped = true; }
    var y = d2.getUTCFullYear() - d1.getUTCFullYear(), m = d2.getUTCMonth() - d1.getUTCMonth(), d = d2.getUTCDate() - d1.getUTCDate();
    if (d < 0) { m--; d += new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    return { y: y, m: m, d: d, swapped: swapped };
  }
  function parseHM(s) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(s || ''));
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;
    return h * 60 + mi;
  }
  function fmtHM24(mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; return (Math.floor(mins / 60) < 10 ? '0' : '') + Math.floor(mins / 60) + ':' + (mins % 60 < 10 ? '0' : '') + (mins % 60); }
  function fmtHM12(mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; var h = Math.floor(mins / 60), m = mins % 60, ap = h < 12 ? 'AM' : 'PM'; return ((h + 11) % 12 + 1) + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }

  function dateDiffCalc(v) {
    var d1 = parseISODate(v.date1), d2 = parseISODate(v.date2);
    if (!d1 || !d2) return err('Enter two valid dates.');
    var days = Math.abs(daysBetweenUTC(d1, d2));
    var ymd = ymdBetweenUTC(d1, d2);
    var weeks = Math.floor(days / 7), wrem = days % 7;
    return { answers: [{ label: 'Total days:', value: commas(days) }, { label: 'In years, months, days:', value: ymd.y + ' years, ' + ymd.m + ' months, ' + ymd.d + ' days' }, { label: 'In weeks:', value: weeks + ' weeks, ' + wrem + ' days' }],
      steps: ['From ' + fmtDateShort(d1 < d2 ? d1 : d2) + ' to ' + fmtDateShort(d1 < d2 ? d2 : d1) + ' is ' + commas(days) + ' days.', 'Broken into calendar years, months, and days: ' + ymd.y + ' years, ' + ymd.m + ' months, and ' + ymd.d + ' days.'] };
  }

  function dateAddCalc(v) {
    var d = parseISODate(v.date), n = v.days;
    if (!d || !isNum(n)) return err('Enter a valid date and a number of days.');
    var r = addDaysUTC(d, n);
    return { answers: [{ label: 'Resulting date:', value: fmtDateLong(r) }],
      steps: [(n >= 0 ? 'Adding ' : 'Subtracting ') + Math.abs(Math.round(n)) + (Math.abs(Math.round(n)) === 1 ? ' day' : ' days') + (n >= 0 ? ' to ' : ' from ') + fmtDateShort(d) + ' lands on ' + fmtDateLong(r) + '.'] };
  }

  function ageCalc(v) {
    var birth = parseISODate(v.birth), asof = parseISODate(v.asof);
    if (!birth) return err('Enter a valid birth date.');
    if (!asof) asof = parseISODate(new Date().toISOString().slice(0, 10));
    if (asof < birth) return err('The "as of" date needs to be on or after the birth date.');
    var ymd = ymdBetweenUTC(birth, asof);
    var totalDays = daysBetweenUTC(birth, asof);
    return { answers: [{ label: 'Age:', value: ymd.y + ' years, ' + ymd.m + ' months, ' + ymd.d + ' days' }, { label: 'Total days alive:', value: commas(totalDays) }],
      steps: ['From ' + fmtDateShort(birth) + ' to ' + fmtDateShort(asof) + ' is ' + ymd.y + ' years, ' + ymd.m + ' months, and ' + ymd.d + ' days (' + commas(totalDays) + ' days total).'] };
  }

  function militaryTimeCalc_to24(v) {
    var h = Math.round(v.hour12), m = Math.round(v.minute), ap = String(v.ampm || '').toUpperCase();
    if (!isNum(h) || h < 1 || h > 12 || !isNum(m) || m < 0 || m > 59 || (ap !== 'AM' && ap !== 'PM')) return err('Enter an hour from 1 to 12, a minute from 0 to 59, and AM or PM.');
    var h24 = (ap === 'AM') ? (h === 12 ? 0 : h) : (h === 12 ? 12 : h + 12);
    return { answers: [{ label: '24-hour (military) time:', value: fmtHM24(h24 * 60 + m) }],
      steps: [h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap + ' converts to ' + fmtHM24(h24 * 60 + m) + ' in 24-hour time.'] };
  }
  function militaryTimeCalc_to12(v) {
    var h = Math.round(v.hour24), m = Math.round(v.minute);
    if (!isNum(h) || h < 0 || h > 23 || !isNum(m) || m < 0 || m > 59) return err('Enter an hour from 0 to 23 and a minute from 0 to 59.');
    return { answers: [{ label: '12-hour time:', value: fmtHM12(h * 60 + m) }],
      steps: [(h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ' in 24-hour time converts to ' + fmtHM12(h * 60 + m) + '.'] };
  }

  function timeZoneCalc(v) {
    var mins = parseHM(v.time), from = v.fromOffset, to = v.toOffset;
    if (mins === null || !isNum(from) || !isNum(to)) return err('Enter a valid time, and the UTC offset (in hours) for each time zone.');
    var utcMins = mins - from * 60;
    var destMins = utcMins + to * 60;
    var dayShift = Math.floor(destMins / 1440);
    var dayNote = dayShift === 0 ? 'the same day' : (dayShift > 0 ? (dayShift === 1 ? 'the next day' : dayShift + ' days later') : (dayShift === -1 ? 'the previous day' : Math.abs(dayShift) + ' days earlier'));
    return { answers: [{ label: 'Converted time:', value: fmtHM24(destMins) + ' (' + dayNote + ')' }],
      steps: ['Convert to UTC first: ' + fmtHM24(mins) + ' at UTC' + (from >= 0 ? '+' : '') + from + ' = ' + fmtHM24(utcMins) + ' UTC.', 'Then apply the destination offset: ' + fmtHM24(utcMins) + ' UTC + ' + to + ' hours = ' + fmtHM24(destMins) + ', ' + dayNote + '.'] };
  }

  function sunriseSunsetCalc(v) {
    var lat = v.lat, lon = v.lon, utcOffset = isNum(v.utcOffset) ? v.utcOffset : 0, d = parseISODate(v.date);
    if (!isNum(lat) || lat < -90 || lat > 90 || !isNum(lon) || lon < -180 || lon > 180 || !d) return err('Enter a latitude (-90 to 90), a longitude (-180 to 180), and a valid date.');
    var start = Date.UTC(d.getUTCFullYear(), 0, 1);
    var N = Math.floor((d.getTime() - start) / 86400000) + 1;
    var rad = Math.PI / 180, deg = 180 / Math.PI;
    function calcTime(isSunrise) {
      var lngHour = lon / 15;
      var t = N + ((isSunrise ? 6 : 18) - lngHour) / 24;
      var M = (0.9856 * t) - 3.289;
      var L = M + (1.916 * Math.sin(M * rad)) + (0.020 * Math.sin(2 * M * rad)) + 282.634;
      L = ((L % 360) + 360) % 360;
      var RA = deg * Math.atan(0.91764 * Math.tan(L * rad));
      RA = ((RA % 360) + 360) % 360;
      var Lquad = Math.floor(L / 90) * 90, RAquad = Math.floor(RA / 90) * 90;
      RA = RA + (Lquad - RAquad);
      RA = RA / 15;
      var sinDec = 0.39782 * Math.sin(L * rad);
      var cosDec = Math.cos(Math.asin(sinDec));
      var zenith = 90.833;
      var cosH = (Math.cos(zenith * rad) - (sinDec * Math.sin(lat * rad))) / (cosDec * Math.cos(lat * rad));
      if (cosH > 1) return null;   // sun never rises
      if (cosH < -1) return null;  // sun never sets
      var H = isSunrise ? 360 - deg * Math.acos(cosH) : deg * Math.acos(cosH);
      H = H / 15;
      var T = H + RA - (0.06571 * t) - 6.622;
      var UT = T - lngHour;
      UT = ((UT % 24) + 24) % 24;
      return UT * 60;
    }
    var srUTC = calcTime(true), ssUTC = calcTime(false);
    if (srUTC === null || ssUTC === null) {
      return { answers: [{ label: 'Note:', value: 'The sun does not rise and set normally there on this date (polar day or night).' }], steps: ['At this latitude and time of year, the sun stays continuously above or below the horizon, so there is no ordinary sunrise or sunset.'] };
    }
    var srLocal = srUTC + utcOffset * 60, ssLocal = ssUTC + utcOffset * 60;
    return { answers: [{ label: 'Sunrise:', value: fmtHM12(srLocal) }, { label: 'Sunset:', value: fmtHM12(ssLocal) }],
      steps: ['Using the sunrise equation with latitude ' + fmt(lat) + '° and longitude ' + fmt(lon) + '° for day ' + N + ' of the year.', 'Sunrise works out to ' + fmtHM12(srLocal) + ' and sunset to ' + fmtHM12(ssLocal) + ', at UTC' + (utcOffset >= 0 ? '+' : '') + utcOffset + '.', 'This is an approximation (accurate to within a few minutes) and does not account for elevation or unusual local horizons.'] };
  }

  function bmiCalc(v) {
    var w = v.weight, h = v.height;
    if (!isNum(w) || w <= 0 || !isNum(h) || h <= 0) return err('Enter a weight and a height greater than 0.');
    var hM = h / 100, bmi = w / (hM * hM);
    var cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obesity';
    return { answers: [{ label: 'BMI:', value: fmt(bmi) }, { label: 'Category:', value: cat }],
      steps: ['BMI = weight (kg) ÷ height (m)² = ' + fmt(w) + ' ÷ ' + fmt(hM) + '² = ' + fmt(bmi) + '.', 'Standard adult BMI categories: under 18.5 is underweight, 18.5–24.9 is normal, 25–29.9 is overweight, and 30 or above is obesity.'] };
  }

  function heartRateCalc(v) {
    var age = v.age;
    if (!isNum(age) || age <= 0 || age > 120) return err('Enter an age from 1 to 120.');
    var maxHR = 220 - age, lo = maxHR * 0.5, hi = maxHR * 0.85;
    return { answers: [{ label: 'Estimated maximum heart rate:', value: fmt(maxHR) + ' bpm' }, { label: 'Target zone (50–85%):', value: fmt(lo) + '–' + fmt(hi) + ' bpm' }],
      steps: ['Estimated max heart rate = 220 − age = 220 − ' + age + ' = ' + fmt(maxHR) + ' bpm.', 'A common target training zone is 50–85% of that: ' + fmt(lo) + ' to ' + fmt(hi) + ' bpm.'] };
  }

  function dueDateCalc(v) {
    var lmp = parseISODate(v.lmp);
    if (!lmp) return err('Enter the first day of the last menstrual period.');
    var due = addDaysUTC(lmp, 280);
    var today = parseISODate(new Date().toISOString().slice(0, 10));
    var daysSince = daysBetweenUTC(lmp, today);
    var weeksNote = '';
    if (daysSince >= 0 && daysSince <= 300) weeksNote = ' As of today, that\'s about ' + Math.floor(daysSince / 7) + ' weeks and ' + (daysSince % 7) + ' days along.';
    return { answers: [{ label: 'Estimated due date:', value: fmtDateLong(due) }],
      steps: ["Naegele's rule: due date = first day of last period + 280 days (40 weeks).", 'Last period started ' + fmtDateShort(lmp) + ', so the estimated due date is ' + fmtDateLong(due) + '.' + weeksNote] };
  }


  /* ---------- Unit Conversions & Utilities ---------- */
  var UNIT_LABELS = {
    speed: { 'm/s': 'm/s', 'km/h': 'km/h', 'mph': 'mph', 'knot': 'knots', 'ft/s': 'ft/s' },
    weight: { 'kg': 'kilograms', 'g': 'grams', 'mg': 'milligrams', 'lb': 'pounds', 'oz': 'ounces', 'tonne': 'metric tons', 'uston': 'US tons', 'stone': 'stone' },
    pressure: { 'Pa': 'pascals', 'kPa': 'kilopascals', 'bar': 'bar', 'atm': 'atmospheres', 'psi': 'psi', 'mmHg': 'mmHg', 'torr': 'torr' },
    energy: { 'J': 'joules', 'kJ': 'kilojoules', 'cal': 'calories', 'kcal': 'kilocalories (food Calories)', 'Wh': 'watt-hours', 'kWh': 'kilowatt-hours', 'BTU': 'BTU' },
    power: { 'W': 'watts', 'kW': 'kilowatts', 'hp': 'horsepower', 'BTUh': 'BTU/hour' },
    force: { 'N': 'newtons', 'kN': 'kilonewtons', 'lbf': 'pound-force', 'dyn': 'dynes', 'kgf': 'kilogram-force' },
    datastorage: { 'bit': 'bits', 'byte': 'bytes', 'KB': 'kilobytes (KiB)', 'MB': 'megabytes (MiB)', 'GB': 'gigabytes (GiB)', 'TB': 'terabytes (TiB)' },
    bandwidth: { 'bps': 'bits/second', 'Kbps': 'kilobits/second', 'Mbps': 'megabits/second', 'Gbps': 'gigabits/second', 'Bps': 'bytes/second', 'KBps': 'kilobytes/second', 'MBps': 'megabytes/second', 'GBps': 'gigabytes/second' },
    angle: { 'deg': 'degrees', 'rad': 'radians', 'grad': 'gradians', 'arcmin': 'arcminutes', 'arcsec': 'arcseconds', 'rev': 'revolutions' },
    cooking: { 'tsp': 'teaspoons', 'tbsp': 'tablespoons', 'cup': 'cups', 'flOz': 'fluid ounces', 'pint': 'pints', 'quart': 'quarts', 'gallon': 'gallons', 'mL': 'milliliters', 'L': 'liters' }
  };
  var FACTORS = {
    speed: { 'm/s': 1, 'km/h': 1 / 3.6, 'mph': 0.44704, 'knot': 0.514444, 'ft/s': 0.3048 },
    weight: { 'kg': 1, 'g': 0.001, 'mg': 0.000001, 'lb': 0.45359237, 'oz': 0.028349523125, 'tonne': 1000, 'uston': 907.18474, 'stone': 6.35029318 },
    pressure: { 'Pa': 1, 'kPa': 1000, 'bar': 100000, 'atm': 101325, 'psi': 6894.757293168, 'mmHg': 133.322387415, 'torr': 133.3223684 },
    energy: { 'J': 1, 'kJ': 1000, 'cal': 4.184, 'kcal': 4184, 'Wh': 3600, 'kWh': 3600000, 'BTU': 1055.05585262 },
    power: { 'W': 1, 'kW': 1000, 'hp': 745.699871582, 'BTUh': 0.29307107 },
    force: { 'N': 1, 'kN': 1000, 'lbf': 4.4482216153, 'dyn': 0.00001, 'kgf': 9.80665 },
    datastorage: { 'bit': 1, 'byte': 8, 'KB': 8 * 1024, 'MB': 8 * 1024 * 1024, 'GB': 8 * 1024 * 1024 * 1024, 'TB': 8 * 1024 * 1024 * 1024 * 1024 },
    bandwidth: { 'bps': 1, 'Kbps': 1000, 'Mbps': 1e6, 'Gbps': 1e9, 'Bps': 8, 'KBps': 8000, 'MBps': 8e6, 'GBps': 8e9 },
    angle: { 'deg': 1, 'rad': 180 / Math.PI, 'grad': 0.9, 'arcmin': 1 / 60, 'arcsec': 1 / 3600, 'rev': 360 },
    cooking: { 'tsp': 4.92892159375, 'tbsp': 14.78676478125, 'cup': 236.5882365, 'flOz': 29.5735295625, 'pint': 473.176473, 'quart': 946.352946, 'gallon': 3785.411784, 'mL': 1, 'L': 1000 }
  };
  function convertFactor(category, value, from, to) {
    var table = FACTORS[category], labels = UNIT_LABELS[category];
    if (!isNum(value) || !table[from] || !table[to]) return err('Enter a value and choose valid units.');
    var base = value * table[from];
    var result = base / table[to];
    return { answers: [{ label: 'Result:', value: fmt(result) + ' ' + to }],
      steps: [fmt(value) + ' ' + labels[from] + ' = ' + fmt(result) + ' ' + labels[to] + '.', 'Converted by changing to a common base unit, then dividing by the target unit\'s size.'] };
  }

  function speedConvert(v) { return convertFactor('speed', v.value, v.from, v.to); }
  function weightConvert(v) { return convertFactor('weight', v.value, v.from, v.to); }
  function pressureConvert(v) { return convertFactor('pressure', v.value, v.from, v.to); }
  function energyConvert(v) { return convertFactor('energy', v.value, v.from, v.to); }
  function powerConvert(v) { return convertFactor('power', v.value, v.from, v.to); }
  function forceConvert(v) { return convertFactor('force', v.value, v.from, v.to); }
  function dataStorageConvert(v) { return convertFactor('datastorage', v.value, v.from, v.to); }
  function bandwidthConvert(v) { return convertFactor('bandwidth', v.value, v.from, v.to); }
  function angleConvert(v) { return convertFactor('angle', v.value, v.from, v.to); }
  function cookingConvert(v) { return convertFactor('cooking', v.value, v.from, v.to); }

  function fuelEconomyConvert(v) {
    var val = v.value, from = v.from, to = v.to;
    if (!isNum(val) || val <= 0) return err('Enter a fuel economy value greater than 0.');
    var toKmL = { 'mpgUS': function (x) { return x * 1.609344 / 3.785411784; }, 'mpgImp': function (x) { return x * 1.609344 / 4.54609; }, 'kmL': function (x) { return x; }, 'L100km': function (x) { return 100 / x; }, 'miL': function (x) { return x * 1.609344; } };
    var fromKmL = { 'mpgUS': function (x) { return x * 3.785411784 / 1.609344; }, 'mpgImp': function (x) { return x * 4.54609 / 1.609344; }, 'kmL': function (x) { return x; }, 'L100km': function (x) { return 100 / x; }, 'miL': function (x) { return x / 1.609344; } };
    if (!toKmL[from] || !fromKmL[to]) return err('Choose valid units.');
    var kmL = toKmL[from](val);
    var result = fromKmL[to](kmL);
    var labels = { mpgUS: 'US mpg', mpgImp: 'imperial mpg', kmL: 'km/L', L100km: 'L/100km', miL: 'mi/L' };
    return { answers: [{ label: 'Result:', value: fmt(result) + ' ' + labels[to] }],
      steps: [fmt(val) + ' ' + labels[from] + ' is about ' + fmt(kmL) + ' km/L, which converts to ' + fmt(result) + ' ' + labels[to] + '.', 'L/100km is an inverse measure (distance per fuel vs. fuel per distance), so it\'s converted by dividing 100 by the km/L value, not by a simple multiplication.'] };
  }

  function shoeSizeConvert(v) {
    var size = v.size, from = v.from;
    if (!isNum(size)) return err('Enter a shoe size.');
    var toUSMens = { usm: function (x) { return x; }, usw: function (x) { return x - 1.5; }, uk: function (x) { return x + 1; }, eu: function (x) { return x - 33; } };
    if (!toUSMens[from]) return err('Choose a valid size system.');
    var usm = toUSMens[from](size);
    var usw = usm + 1.5, uk = usm - 1, eu = usm + 33;
    return { answers: [{ label: 'US Men\'s:', value: fmt(usm) }, { label: 'US Women\'s:', value: fmt(usw) }, { label: 'UK:', value: fmt(uk) }, { label: 'EU:', value: fmt(eu) }],
      steps: ['These use commonly published approximate size-chart relationships: US Women\'s ≈ US Men\'s + 1.5, UK ≈ US Men\'s − 1, and EU ≈ US Men\'s + 33.', 'Exact sizing varies by brand and shoe last, so treat this as a starting point and try shoes on when possible.'] };
  }

  function randomNumberCalc(v) {
    var lo = v.min, hi = v.max, count = Math.round(v.count), allowDup = v.allowDup !== 'no';
    if (!isNum(lo) || !isNum(hi) || lo > hi) return err('Enter a minimum and a maximum, with minimum no greater than maximum.');
    if (!isNum(count) || count < 1 || count > 100) return err('Enter a count from 1 to 100.');
    var range = Math.floor(hi) - Math.ceil(lo) + 1;
    if (!allowDup && count > range) return err('You asked for ' + count + ' unique numbers, but the range only has ' + range + '.');
    var results = [];
    if (allowDup) {
      for (var i = 0; i < count; i++) results.push(Math.floor(Math.random() * range) + Math.ceil(lo));
    } else {
      var pool = []; for (var j = Math.ceil(lo); j <= Math.floor(hi); j++) pool.push(j);
      for (var k = pool.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var t = pool[k]; pool[k] = pool[r]; pool[r] = t; }
      results = pool.slice(0, count);
    }
    return { answers: [{ label: count === 1 ? 'Random number:' : 'Random numbers:', value: results.join(', ') }],
      steps: ['Picked ' + count + ' random whole number' + (count === 1 ? '' : 's') + ' between ' + fmt(lo) + ' and ' + fmt(hi) + (allowDup ? ', repeats allowed' : ', all different') + '.'] };
  }

  function diceRollCalc(v) {
    var numDice = Math.round(v.numDice), sides = Math.round(v.sides);
    if (!isNum(numDice) || numDice < 1 || numDice > 50 || !isNum(sides) || sides < 2 || sides > 1000) return err('Enter 1 to 50 dice, with 2 to 1000 sides each.');
    var rolls = [], total = 0;
    for (var i = 0; i < numDice; i++) { var r = Math.floor(Math.random() * sides) + 1; rolls.push(r); total += r; }
    return { answers: [{ label: 'Rolls:', value: rolls.join(', ') }, { label: 'Total:', value: String(total) }],
      steps: ['Rolled ' + numDice + ' ' + sides + '-sided ' + (numDice === 1 ? 'die' : 'dice') + ': ' + rolls.join(', ') + '.', 'Sum of all rolls: ' + total + '.'] };
  }
  function coinFlipCalc(v) {
    var n = Math.round(v.flips);
    if (!isNum(n) || n < 1 || n > 100) return err('Enter a number of flips from 1 to 100.');
    var results = [], heads = 0;
    for (var i = 0; i < n; i++) { var h = Math.random() < 0.5; results.push(h ? 'Heads' : 'Tails'); if (h) heads++; }
    return { answers: [{ label: 'Results:', value: results.join(', ') }, { label: 'Heads / Tails:', value: heads + ' / ' + (n - heads) }],
      steps: ['Flipped a coin ' + n + ' time' + (n === 1 ? '' : 's') + ': ' + results.join(', ') + '.'] };
  }

  function wordCharCountCalc(v) {
    var text = String(v.text || '');
    if (!text.trim()) return err('Enter some text to count.');
    var chars = text.length;
    var charsNoSpaces = text.replace(/\s/g, '').length;
    var words = (text.match(/\S+/g) || []).length;
    var sentences = (text.match(/[.!?]+(\s|$)/g) || []).length || (text.trim() ? 1 : 0);
    var paragraphs = text.split(/\n\s*\n/).filter(function (p) { return p.trim() !== ''; }).length || (text.trim() ? 1 : 0);
    return { answers: [{ label: 'Words:', value: commas(words) }, { label: 'Characters (with spaces):', value: commas(chars) }, { label: 'Characters (no spaces):', value: commas(charsNoSpaces) }, { label: 'Sentences (approx.):', value: commas(sentences) }, { label: 'Paragraphs:', value: commas(paragraphs) }],
      steps: ['Words are counted as groups of characters separated by whitespace: ' + commas(words) + ' words.', 'Characters are counted both including and excluding spaces: ' + commas(chars) + ' and ' + commas(charsNoSpaces) + '.', 'Sentences are estimated by counting ., !, and ? marks, and paragraphs by counting blank-line breaks.'] };
  }

  function battingAverageCalc(v) {
    var hits = v.hits, atBats = v.atBats;
    if (!isNum(hits) || !isNum(atBats) || atBats <= 0 || hits < 0 || hits > atBats) return err('Enter hits (0 or more) and at-bats greater than 0, with hits no more than at-bats.');
    var avg = hits / atBats;
    return { answers: [{ label: 'Batting average:', value: avg.toFixed(3).replace(/^0/, '') }],
      steps: ['Batting average = hits ÷ at-bats = ' + hits + ' ÷ ' + atBats + ' = ' + avg.toFixed(3).replace(/^0/, '') + '.'] };
  }
  function eraCalc(v) {
    var earnedRuns = v.earnedRuns, inningsPitched = v.inningsPitched;
    if (!isNum(earnedRuns) || !isNum(inningsPitched) || inningsPitched <= 0 || earnedRuns < 0) return err('Enter earned runs (0 or more) and innings pitched greater than 0.');
    var era = (earnedRuns * 9) / inningsPitched;
    return { answers: [{ label: 'ERA:', value: fmt(era) }],
      steps: ['ERA = (earned runs × 9) ÷ innings pitched = (' + earnedRuns + ' × 9) ÷ ' + inningsPitched + ' = ' + fmt(era) + '.'] };
  }


  /* ================= Batch 2: converters, dates, grades, shapes, trig, finance ================= */
  function fmtConv(n) {
    if (!isNum(n)) return String(n);
    if (n === 0) return '0';
    var a = Math.abs(n);
    if (a >= 1e-4 && a < 1e15) {
      var s = String(Number(n.toPrecision(10)));
      if (/e/i.test(s)) s = n.toFixed(10).replace(/0+$/, '').replace(/\.$/, '');
      var parts = s.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return parts.join('.');
    }
    return Number(n.toPrecision(7)).toExponential().replace('e+', ' × 10^').replace('e-', ' × 10^-');
  }
  function fmtRound(n, d) { var r = Number(n.toFixed(d)); return r === 0 ? '0' : String(r); }

  UNIT_LABELS.length = { 'mm': 'millimeters', 'cm': 'centimeters', 'm': 'meters', 'km': 'kilometers', 'in': 'inches', 'ft': 'feet', 'yd': 'yards', 'mi': 'miles', 'nmi': 'nautical miles', 'um': 'micrometers' };
  FACTORS.length = { 'mm': 0.001, 'cm': 0.01, 'm': 1, 'km': 1000, 'in': 0.0254, 'ft': 0.3048, 'yd': 0.9144, 'mi': 1609.344, 'nmi': 1852, 'um': 0.000001 };
  UNIT_LABELS.area = { 'sq in': 'square inches', 'sq ft': 'square feet', 'sq yd': 'square yards', 'sq mi': 'square miles', 'acre': 'acres', 'sq mm': 'square millimeters', 'sq cm': 'square centimeters', 'sq m': 'square meters', 'ha': 'hectares', 'sq km': 'square kilometers' };
  FACTORS.area = { 'sq in': 0.00064516, 'sq ft': 0.09290304, 'sq yd': 0.83612736, 'sq mi': 2589988.110336, 'acre': 4046.8564224, 'sq mm': 0.000001, 'sq cm': 0.0001, 'sq m': 1, 'ha': 10000, 'sq km': 1000000 };
  UNIT_LABELS.volume = { 'mL': 'milliliters', 'L': 'liters', 'm3': 'cubic meters', 'in3': 'cubic inches', 'ft3': 'cubic feet', 'yd3': 'cubic yards', 'tsp': 'teaspoons', 'tbsp': 'tablespoons', 'floz': 'US fluid ounces', 'cup': 'US cups', 'pt': 'US pints', 'qt': 'US quarts', 'gal': 'US gallons', 'impgal': 'imperial gallons' };
  FACTORS.volume = { 'mL': 0.001, 'L': 1, 'm3': 1000, 'in3': 0.016387064, 'ft3': 28.316846592, 'yd3': 764.554857984, 'tsp': 0.00492892159375, 'tbsp': 0.01478676478125, 'floz': 0.0295735295625, 'cup': 0.2365882365, 'pt': 0.473176473, 'qt': 0.946352946, 'gal': 3.785411784, 'impgal': 4.54609 };
  UNIT_LABELS.time = { 'ms': 'milliseconds', 's': 'seconds', 'min': 'minutes', 'h': 'hours', 'day': 'days', 'week': 'weeks', 'month': 'months (30.44 days)', 'year': 'years (365.24 days)' };
  FACTORS.time = { 'ms': 0.001, 's': 1, 'min': 60, 'h': 3600, 'day': 86400, 'week': 604800, 'month': 2629746, 'year': 31556952 };
  UNIT_LABELS.weight2 = UNIT_LABELS.weight; FACTORS.weight2 = FACTORS.weight;

  function oneOf(label) {
    var t = String(label).replace(/inches\b/, 'inch').replace(/feet\b/, 'foot');
    if (t !== label) return t;
    return String(label).replace(/([A-Za-z]{3,})s\b/, '$1');
  }
  function convertRich(cat, v, from, to, extra) {
    var table = FACTORS[cat], labels = UNIT_LABELS[cat], value = v.value;
    if (!isNum(value)) return err('Enter a value to convert.');
    if (!table[from] || !table[to]) return err('Choose valid units.');
    var base = value * table[from], result = base / table[to], one = table[from] / table[to];
    var ans = [{ label: fmtConv(value) + ' ' + (Math.abs(value) === 1 ? oneOf(labels[from]) : labels[from]) + ' =', value: fmtConv(result) + ' ' + (Math.abs(result) === 1 ? oneOf(labels[to]) : labels[to]) }];
    if (value !== 1) ans.push({ label: '1 ' + oneOf(labels[from]) + ' =', value: fmtConv(one) + ' ' + (one === 1 ? oneOf(labels[to]) : labels[to]) });
    var steps = ['1 ' + oneOf(labels[from]) + ' equals ' + fmtConv(one) + ' ' + (one === 1 ? oneOf(labels[to]) : labels[to]) + '.',
      'Multiply: ' + fmtConv(value) + ' × ' + fmtConv(one) + ' = ' + fmtConv(result) + ' ' + labels[to] + '.'];
    if (extra) { var ex = extra(result, base); if (ex) { ans.push(ex.answer); steps.push(ex.step); } }
    return { answers: ans, steps: steps };
  }
  function lengthConvert(v) { return convertRich('length', v, v.from, v.to); }
  function areaConvert(v) { return convertRich('area', v, v.from, v.to); }
  function volumeConvert(v) { return convertRich('volume', v, v.from, v.to); }
  function timeUnitConvert(v) { return convertRich('time', v, v.from, v.to); }
  function ftInFromInches(inches) {
    var neg = inches < 0, a = Math.abs(inches), ft = Math.floor(a / 12), rem = Math.round((a - ft * 12) * 100) / 100;
    if (rem >= 12) { ft += 1; rem = 0; }
    return (neg ? '-' : '') + ft + ' ft ' + fmtRound(rem, 2) + ' in';
  }
  function cmToInchesCalc(v) {
    return convertRich('length', { value: v.value }, 'cm', 'in', function (r) {
      return { answer: { label: 'In feet and inches:', value: ftInFromInches(r) }, step: 'As feet and inches: ' + fmtRound(r, 4) + ' in = ' + ftInFromInches(r) + '.' };
    });
  }
  function inchesToCmCalc(v) {
    return convertRich('length', { value: v.value }, 'in', 'cm', function (r, base) {
      return { answer: { label: 'In millimeters:', value: fmtConv(r * 10) + ' mm' }, step: 'Millimeters are ten times the centimeters: ' + fmtConv(r * 10) + ' mm.' };
    });
  }
  function metersToFeetCalc(v) {
    return convertRich('length', { value: v.value }, 'm', 'ft', function (r) {
      return { answer: { label: 'In feet and inches:', value: ftInFromInches(r * 12) }, step: 'As feet and inches: ' + ftInFromInches(r * 12) + '.' };
    });
  }
  function feetToMetersCalc(v) { return convertRich('length', { value: v.value }, 'ft', 'm'); }
  function lbOz(lb) { var neg = lb < 0, a = Math.abs(lb), w = Math.floor(a), oz = Math.round((a - w) * 16 * 100) / 100; if (oz >= 16) { w += 1; oz = 0; } return (neg ? '-' : '') + w + ' lb ' + fmtRound(oz, 2) + ' oz'; }
  function kgToLbCalc(v) {
    return convertRich('weight', { value: v.value }, 'kg', 'lb', function (r) {
      return { answer: { label: 'In pounds and ounces:', value: lbOz(r) }, step: 'As pounds and ounces: ' + lbOz(r) + '.' };
    });
  }
  function lbToKgCalc(v) { return convertRich('weight', { value: v.value }, 'lb', 'kg', function (r) { return { answer: { label: 'In grams:', value: fmtConv(r * 1000) + ' g' }, step: 'In grams: ' + fmtConv(r * 1000) + ' g.' }; }); }
  function acresToSqftCalc(v) { return convertRich('area', { value: v.value }, 'acre', 'sq ft', function (r, base) { return { answer: { label: 'In square meters:', value: fmtConv(base) + ' sq m' }, step: 'In square meters: ' + fmtConv(base) + ' sq m.' }; }); }
  function sqftToAcresCalc(v) { return convertRich('area', { value: v.value }, 'sq ft', 'acre'); }
  function cuftToCuydCalc(v) { return convertRich('volume', { value: v.value }, 'ft3', 'yd3', function (r) { return { answer: { label: 'Cubic feet in a cubic yard:', value: '27' }, step: 'A cubic yard is 3 ft × 3 ft × 3 ft = 27 cubic feet, so divide cubic feet by 27.' }; }); }
  function cuydToCuftCalc(v) { return convertRich('volume', { value: v.value }, 'yd3', 'ft3', function (r) { return { answer: { label: 'Cubic feet in a cubic yard:', value: '27' }, step: 'A cubic yard is 3 ft × 3 ft × 3 ft = 27 cubic feet, so multiply cubic yards by 27.' }; }); }

  function temperatureConvert(v) {
    var x = v.value, from = v.from, to = v.to;
    if (!isNum(x)) return err('Enter a temperature.');
    var toC = { C: function (t) { return t; }, F: function (t) { return (t - 32) * 5 / 9; }, K: function (t) { return t - 273.15; }, R: function (t) { return (t - 491.67) * 5 / 9; } };
    var fromC = { C: function (c) { return c; }, F: function (c) { return c * 9 / 5 + 32; }, K: function (c) { return c + 273.15; }, R: function (c) { return (c + 273.15) * 9 / 5; } };
    var name = { C: '°C', F: '°F', K: ' K', R: ' °R' };
    if (!toC[from] || !fromC[to]) return err('Choose valid units.');
    var c = toC[from](x);
    if (c < -273.15 - 1e-9) return err('That is below absolute zero (−273.15 °C), so it is not a possible temperature.');
    var r = fromC[to](c);
    var formula = {
      'C>F': '°F = °C × 9/5 + 32', 'F>C': '°C = (°F − 32) × 5/9', 'C>K': 'K = °C + 273.15', 'K>C': '°C = K − 273.15',
      'F>K': 'K = (°F − 32) × 5/9 + 273.15', 'K>F': '°F = (K − 273.15) × 9/5 + 32', 'C>R': '°R = (°C + 273.15) × 9/5', 'R>C': '°C = (°R − 491.67) × 5/9',
      'F>R': '°R = °F + 459.67', 'R>F': '°F = °R − 459.67', 'K>R': '°R = K × 9/5', 'R>K': 'K = °R × 5/9'
    }[from + '>' + to];
    var ans = [{ label: fmtRound(x, 4) + name[from] + ' =', value: fmtRound(r, 4) + name[to] }];
    var steps = [];
    if (from === to) steps.push('The from and to units are the same, so the value does not change.');
    else { steps.push('Formula: ' + formula + '.'); steps.push('Put in ' + fmtRound(x, 4) + name[from] + ' to get ' + fmtRound(r, 4) + name[to] + '.'); }
    ['C', 'F', 'K'].forEach(function (u) { if (u !== to && u !== from) ans.push({ label: 'Also in ' + (u === 'C' ? 'Celsius' : u === 'F' ? 'Fahrenheit' : 'Kelvin') + ':', value: fmtRound(fromC[u](c), 4) + name[u] }); });
    return { answers: ans, steps: steps };
  }

  function heightFtInToCm(v) {
    var ft = v.ft, inch = isNum(v.inch) ? v.inch : 0;
    if (!isNum(ft) || ft < 0 || inch < 0) return err('Enter feet (0 or more) and inches (0 or more).');
    var totalIn = ft * 12 + inch, cm = totalIn * 2.54;
    return { answers: [{ label: fmtRound(ft, 2) + ' ft ' + fmtRound(inch, 2) + ' in =', value: fmtRound(cm, 2) + ' cm' }, { label: 'In meters:', value: fmtRound(cm / 100, 3) + ' m' }, { label: 'Total inches:', value: fmtRound(totalIn, 2) }],
      steps: ['Change feet to inches: ' + fmtRound(ft, 2) + ' × 12 = ' + fmtRound(ft * 12, 2) + ', then add the inches: ' + fmtRound(ft * 12, 2) + ' + ' + fmtRound(inch, 2) + ' = ' + fmtRound(totalIn, 2) + ' in.', 'Multiply inches by 2.54: ' + fmtRound(totalIn, 2) + ' × 2.54 = ' + fmtRound(cm, 2) + ' cm.'] };
  }
  function heightCmToFtIn(v) {
    var cm = v.cm;
    if (!isNum(cm) || cm < 0) return err('Enter a height in centimeters (0 or more).');
    var totalIn = cm / 2.54;
    return { answers: [{ label: fmtRound(cm, 2) + ' cm =', value: ftInFromInches(totalIn) }, { label: 'Total inches:', value: fmtRound(totalIn, 2) }, { label: 'In meters:', value: fmtRound(cm / 100, 3) + ' m' }],
      steps: ['Divide centimeters by 2.54 to get inches: ' + fmtRound(cm, 2) + ' ÷ 2.54 = ' + fmtRound(totalIn, 2) + ' in.', 'Divide by 12 for feet and keep the remainder as inches: ' + ftInFromInches(totalIn) + '.'] };
  }

  /* ---------- Dates ---------- */
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function todayUTC() { var n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); }
  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), dn = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dn);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
  }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function dayOfWeekCalc(v) {
    var d = parseISODate(v.date);
    if (!d) return err('Enter a valid date.');
    var y = d.getUTCFullYear(), jan1 = new Date(Date.UTC(y, 0, 1)), doy = daysBetweenUTC(jan1, d) + 1, total = isLeap(y) ? 366 : 365;
    var diff = daysBetweenUTC(todayUTC(), d);
    var rel = diff === 0 ? 'That is today.' : (diff > 0 ? 'That is ' + commas(diff) + ' day' + (diff === 1 ? '' : 's') + ' from today.' : 'That was ' + commas(-diff) + ' day' + (diff === -1 ? '' : 's') + ' ago.');
    return { answers: [{ label: fmtDateShort(d) + ' is a', value: WEEKDAYS[d.getUTCDay()] }, { label: 'Day of the year:', value: doy + ' of ' + total }, { label: 'ISO week number:', value: String(isoWeek(d)) }, { label: 'Leap year?', value: isLeap(y) ? 'Yes' : 'No' }],
      steps: ['Counting from a known date, ' + fmtDateShort(d) + ' falls on a ' + WEEKDAYS[d.getUTCDay()] + '.', 'It is day ' + doy + ' of the ' + total + '-day year ' + y + ', in ISO week ' + isoWeek(d) + '.', rel] };
  }
  function parseDateList(s) {
    var out = {}, parts = String(s || '').split(/[\s,;]+/);
    parts.forEach(function (p) { if (!p) return; var d = parseISODate(p); if (d) out[d.getTime()] = true; });
    return out;
  }
  function isBizDay(d, hol) { var w = d.getUTCDay(); return w !== 0 && w !== 6 && !hol[d.getTime()]; }
  function businessDaysBetween(v) {
    var a = parseISODate(v.date1), b = parseISODate(v.date2);
    if (!a || !b) return err('Enter a start date and an end date.');
    var hol = parseDateList(v.holidays), swapped = false;
    if (b < a) { var t = a; a = b; b = t; swapped = true; }
    var total = daysBetweenUTC(a, b) + 1;
    if (total > 36600) return err('Please keep the dates within about 100 years of each other.');
    var biz = 0, wk = 0, hd = 0;
    for (var i = 0; i < total; i++) { var d = addDaysUTC(a, i), w = d.getUTCDay(); if (w === 0 || w === 6) wk++; else if (hol[d.getTime()]) hd++; else biz++; }
    return { answers: [{ label: 'Business days:', value: commas(biz) }, { label: 'Weekend days:', value: commas(wk) }, { label: 'Holidays skipped:', value: commas(hd) }, { label: 'Calendar days (inclusive):', value: commas(total) }],
      steps: [(swapped ? 'The dates were in reverse order, so they were swapped. ' : '') + 'From ' + fmtDateShort(a) + ' through ' + fmtDateShort(b) + ' is ' + commas(total) + ' calendar days, counting both the first and last day.',
        'Saturdays and Sundays are not business days: ' + commas(wk) + ' of them fall in this range.', hd ? 'You listed ' + hd + ' holiday' + (hd === 1 ? '' : 's') + ' on weekdays, which are also skipped.' : 'No holidays were skipped (add dates below to skip them).', commas(total) + ' − ' + commas(wk) + ' − ' + commas(hd) + ' = ' + commas(biz) + ' business days.'] };
  }
  function businessDaysAdd(v) {
    var a = parseISODate(v.date1), n = Math.round(v.n);
    if (!a) return err('Enter a start date.');
    if (!isNum(n)) return err('Enter the number of business days.');
    if (Math.abs(n) > 20000) return err('Please use fewer than 20,000 business days.');
    var hol = parseDateList(v.holidays), step = n >= 0 ? 1 : -1, left = Math.abs(n), d = a;
    while (left > 0) { d = addDaysUTC(d, step); if (isBizDay(d, hol)) left--; }
    var cal = daysBetweenUTC(a, d);
    return { answers: [{ label: (n >= 0 ? 'Date after ' : 'Date before ') + Math.abs(n) + ' business days:', value: fmtDateLong(d) }, { label: 'Calendar days apart:', value: commas(Math.abs(cal)) }],
      steps: ['Start at ' + fmtDateLong(a) + ' and move ' + (step > 0 ? 'forward' : 'back') + ' one day at a time.', 'Skip Saturdays, Sundays and any holidays you listed, and count only the business days.', 'After ' + Math.abs(n) + ' business days you land on ' + fmtDateLong(d) + ', which is ' + commas(Math.abs(cal)) + ' calendar days ' + (step > 0 ? 'later.' : 'earlier.')] };
  }
  function daysUntilCalc(v) {
    var d = parseISODate(v.date);
    if (!d) return err('Enter a date.');
    var t = todayUTC(), diff = daysBetweenUTC(t, d);
    var weeks = Math.floor(Math.abs(diff) / 7), rem = Math.abs(diff) % 7;
    var lab = diff > 0 ? 'Days until ' + fmtDateShort(d) + ':' : (diff < 0 ? 'Days since ' + fmtDateShort(d) + ':' : 'That date is');
    var ans = [{ label: lab, value: diff === 0 ? 'Today' : commas(Math.abs(diff)) }, { label: 'In weeks and days:', value: weeks + (weeks === 1 ? ' week ' : ' weeks ') + rem + (rem === 1 ? ' day' : ' days') }, { label: 'Day of the week:', value: WEEKDAYS[d.getUTCDay()] }];
    if (diff !== 0) ans.push({ label: 'In hours:', value: commas(Math.abs(diff) * 24) });
    if (diff !== 0) { var a = diff > 0 ? t : d, b = diff > 0 ? d : t, ymd = ymdBetweenUTC(a, b); ans.push({ label: 'In years, months, days:', value: ymd.y + ' y ' + ymd.m + ' m ' + ymd.d + ' d' }); }
    return { answers: ans, steps: ['Today is ' + fmtDateShort(t) + ' (from your device clock).', 'Counting the days from today to ' + fmtDateShort(d) + ' gives ' + commas(Math.abs(diff)) + ' day' + (Math.abs(diff) === 1 ? '' : 's') + (diff > 0 ? ' to go.' : diff < 0 ? ' that have passed.' : '.'), 'Divide by 7 for weeks: ' + weeks + (weeks === 1 ? ' week' : ' weeks') + ' and ' + rem + (rem === 1 ? ' day.' : ' days.')] };
  }

  /* ---------- Grades ---------- */
  var GRADE_POINTS = { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'D-': 0.7, 'F': 0 };
  function gpaCalc(v) {
    var tp = 0, tc = 0, steps = [], n = 0;
    for (var i = 1; i <= 8; i++) {
      var c = v['c' + i], g = v['g' + i];
      if (!isNum(c) || !g || GRADE_POINTS[g] === undefined) continue;
      if (c < 0) return err('Credits cannot be negative.');
      var p = GRADE_POINTS[g]; tp += p * c; tc += c; n++;
      steps.push('Course ' + i + ': ' + g + ' = ' + p.toFixed(1) + ' points × ' + fmt(c) + ' credits = ' + fmt(p * c) + ' quality points.');
    }
    if (!n) return err('Enter the credits and a grade for at least one course.');
    var semesterGpa = tp / tc, ans = [{ label: 'Semester GPA:', value: semesterGpa.toFixed(2) }, { label: 'Total credits:', value: fmt(tc) }, { label: 'Quality points:', value: fmt(Math.round(tp * 100) / 100) }];
    steps.push('Add the quality points: ' + fmt(Math.round(tp * 100) / 100) + ' across ' + fmt(tc) + ' credits.');
    steps.push('GPA = quality points ÷ credits = ' + fmt(Math.round(tp * 100) / 100) + ' ÷ ' + fmt(tc) + ' = ' + semesterGpa.toFixed(2) + '.');
    if (isNum(v.cg) && isNum(v.cc) && v.cc > 0) {
      var cum = (v.cg * v.cc + tp) / (v.cc + tc);
      ans.push({ label: 'Cumulative GPA with this term:', value: cum.toFixed(2) });
      steps.push('Cumulative GPA = (' + fmt(v.cg) + ' × ' + fmt(v.cc) + ' + ' + fmt(Math.round(tp * 100) / 100) + ') ÷ (' + fmt(v.cc) + ' + ' + fmt(tc) + ') = ' + cum.toFixed(2) + '.');
    }
    return { answers: ans, steps: steps };
  }
  function letterFor(p) { return p >= 93 ? 'A' : p >= 90 ? 'A-' : p >= 87 ? 'B+' : p >= 83 ? 'B' : p >= 80 ? 'B-' : p >= 77 ? 'C+' : p >= 73 ? 'C' : p >= 70 ? 'C-' : p >= 67 ? 'D+' : p >= 63 ? 'D' : p >= 60 ? 'D-' : 'F'; }
  function finalGradeCalc(v) {
    var cur = v.cur, w = v.w, want = v.want;
    if (!isNum(cur) || !isNum(w) || !isNum(want)) return err('Enter your current grade, the final exam weight and the grade you want.');
    if (w <= 0 || w > 100) return err('The final exam weight must be more than 0 and no more than 100 percent.');
    var need = (want - cur * (1 - w / 100)) / (w / 100);
    var steps = ['Your current grade counts for ' + fmt(100 - w) + '% of the course, so it contributes ' + fmt(cur) + ' × ' + fmt(1 - w / 100) + ' = ' + fmt(Math.round(cur * (1 - w / 100) * 1000) / 1000) + ' points.',
      'You need ' + fmt(want) + ' overall, so the final must supply ' + fmt(want) + ' − ' + fmt(Math.round(cur * (1 - w / 100) * 1000) / 1000) + ' = ' + fmt(Math.round((want - cur * (1 - w / 100)) * 1000) / 1000) + ' points.',
      'Divide by the final\'s weight: ' + fmt(Math.round((want - cur * (1 - w / 100)) * 1000) / 1000) + ' ÷ ' + fmt(w / 100) + ' = ' + fmt(Math.round(need * 100) / 100) + '%.'];
    var note;
    if (need > 100) note = 'That is more than 100%, so ' + fmt(want) + '% is out of reach unless extra credit is offered.';
    else if (need <= 0) note = 'You already have enough: even a 0 on the final keeps you at or above ' + fmt(want) + '%.';
    else note = 'You need about ' + (Math.round(need * 10) / 10) + '% on the final, which is a ' + letterFor(need) + ' on a typical scale.';
    steps.push(note);
    return { answers: [{ label: 'Score needed on the final:', value: need <= 0 ? '0% (already secured)' : (Math.round(need * 100) / 100) + '%' }], steps: steps };
  }
  function weightedGradeCalc(v) {
    var sw = 0, sp = 0, steps = [], n = 0;
    for (var i = 1; i <= 6; i++) {
      var s = v['s' + i], w = v['w' + i];
      if (!isNum(s) || !isNum(w)) continue;
      if (w < 0) return err('Weights cannot be negative.');
      sp += s * w; sw += w; n++;
      steps.push('Item ' + i + ': ' + fmt(s) + '% × weight ' + fmt(w) + ' = ' + fmt(Math.round(s * w * 100) / 100) + '.');
    }
    if (!n || sw <= 0) return err('Enter a score and a weight for at least one item.');
    var g = sp / sw;
    steps.push('Add the weighted scores: ' + fmt(Math.round(sp * 100) / 100) + '. Add the weights: ' + fmt(sw) + '.');
    steps.push('Grade = weighted total ÷ total weight = ' + fmt(Math.round(sp * 100) / 100) + ' ÷ ' + fmt(sw) + ' = ' + (Math.round(g * 100) / 100) + '%.');
    var ans = [{ label: 'Current grade:', value: (Math.round(g * 100) / 100) + '%' }, { label: 'Letter grade (typical scale):', value: letterFor(g) }];
    if (sw < 100) ans.push({ label: 'Weight counted so far:', value: fmt(sw) + '%' });
    return { answers: ans, steps: steps };
  }
  function randomNamePick(v) {
    var names = String(v.names || '').split(/[\n,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var k = Math.round(v.count);
    if (!names.length) return err('Type or paste at least one name.');
    if (!isNum(k) || k < 1) return err('Enter how many names to pick (1 or more).');
    var unique = v.unique !== 'no';
    if (unique && k > names.length) return err('You asked for ' + k + ' names but listed only ' + names.length + '.');
    var picks = [];
    if (unique) { var pool = names.slice(); for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; } picks = pool.slice(0, k); }
    else for (var q = 0; q < k; q++) picks.push(names[Math.floor(Math.random() * names.length)]);
    return { answers: [{ label: picks.length === 1 ? 'Picked:' : 'Picked ' + picks.length + ':', value: picks.join(', ') }, { label: 'Names in the list:', value: String(names.length) }],
      steps: ['Read ' + names.length + ' name' + (names.length === 1 ? '' : 's') + ' from your list (one per line or separated by commas).', 'Each name has an equal chance of being picked' + (unique ? ', and no name is picked twice.' : ', and a name can be picked more than once.')] };
  }

  /* ---------- Geometry ---------- */
  function rectangleCalc(v) {
    var l = v.l, w = v.w;
    if (!isNum(l) || !isNum(w) || l <= 0 || w <= 0) return err('Enter a length and a width greater than 0.');
    var a = l * w, p = 2 * (l + w), dg = Math.sqrt(l * l + w * w);
    return { answers: [{ label: 'Area:', value: fmt(a) }, { label: 'Perimeter:', value: fmt(p) }, { label: 'Diagonal:', value: fmt(dg) }],
      steps: ['Area = length × width = ' + fmt(l) + ' × ' + fmt(w) + ' = ' + fmt(a) + ' square units.', 'Perimeter = 2 × (length + width) = 2 × (' + fmt(l) + ' + ' + fmt(w) + ') = ' + fmt(p) + '.', 'Diagonal = √(length² + width²) = √(' + fmt(l * l) + ' + ' + fmt(w * w) + ') = ' + fmt(dg) + '.'] };
  }
  function rectangleFromArea(v) {
    var a = v.a, l = v.l;
    if (!isNum(a) || !isNum(l) || a <= 0 || l <= 0) return err('Enter an area and a side, both greater than 0.');
    var w = a / l, p = 2 * (l + w);
    return { answers: [{ label: 'Other side:', value: fmt(w) }, { label: 'Perimeter:', value: fmt(p) }, { label: 'Diagonal:', value: fmt(Math.sqrt(l * l + w * w)) }],
      steps: ['Area = length × width, so width = area ÷ length = ' + fmt(a) + ' ÷ ' + fmt(l) + ' = ' + fmt(w) + '.', 'Perimeter = 2 × (' + fmt(l) + ' + ' + fmt(w) + ') = ' + fmt(p) + '.'] };
  }
  function squareCalc(v) {
    var s = v.s;
    if (!isNum(s) || s <= 0) return err('Enter a side length greater than 0.');
    return { answers: [{ label: 'Area:', value: fmt(s * s) }, { label: 'Perimeter:', value: fmt(4 * s) }, { label: 'Diagonal:', value: fmt(s * Math.SQRT2) }],
      steps: ['Area = side² = ' + fmt(s) + ' × ' + fmt(s) + ' = ' + fmt(s * s) + '.', 'Perimeter = 4 × side = ' + fmt(4 * s) + '.', 'Diagonal = side × √2 = ' + fmt(s) + ' × 1.414214 = ' + fmt(s * Math.SQRT2) + '.'] };
  }
  function squareFromArea(v) {
    var a = v.a;
    if (!isNum(a) || a <= 0) return err('Enter an area greater than 0.');
    var s = Math.sqrt(a);
    return { answers: [{ label: 'Side:', value: fmt(s) }, { label: 'Perimeter:', value: fmt(4 * s) }, { label: 'Diagonal:', value: fmt(s * Math.SQRT2) }], steps: ['Side = √area = √' + fmt(a) + ' = ' + fmt(s) + '.', 'Perimeter = 4 × ' + fmt(s) + ' = ' + fmt(4 * s) + '.'] };
  }
  function areaRect(v) { return shapeArea('Rectangle', v.l * v.w, [v.l, v.w], 'Area = length × width = ' + fmt(v.l) + ' × ' + fmt(v.w) + ' = ' + fmt(v.l * v.w) + '.'); }
  function shapeArea(name, area, inputs, step) {
    for (var i = 0; i < inputs.length; i++) if (!isNum(inputs[i]) || inputs[i] <= 0) return err('Enter every measurement as a number greater than 0.');
    return { answers: [{ label: name + ' area:', value: fmt(area) + ' square units' }], steps: [step, 'The answer is in square units of whatever you measured in (for example, feet in gives square feet).'] };
  }
  function areaTriangle(v) { return shapeArea('Triangle', 0.5 * v.b * v.h, [v.b, v.h], 'Area = ½ × base × height = 0.5 × ' + fmt(v.b) + ' × ' + fmt(v.h) + ' = ' + fmt(0.5 * v.b * v.h) + '.'); }
  function areaCircle(v) { return shapeArea('Circle', Math.PI * v.r * v.r, [v.r], 'Area = π × radius² = 3.141593 × ' + fmt(v.r) + '² = ' + fmt(Math.PI * v.r * v.r) + '.'); }
  function areaTrapezoid(v) { return shapeArea('Trapezoid', (v.a + v.b) / 2 * v.h, [v.a, v.b, v.h], 'Area = ½ × (base 1 + base 2) × height = 0.5 × (' + fmt(v.a) + ' + ' + fmt(v.b) + ') × ' + fmt(v.h) + ' = ' + fmt((v.a + v.b) / 2 * v.h) + '.'); }
  function areaParallelogram(v) { return shapeArea('Parallelogram', v.b * v.h, [v.b, v.h], 'Area = base × height = ' + fmt(v.b) + ' × ' + fmt(v.h) + ' = ' + fmt(v.b * v.h) + '.'); }
  function areaEllipse(v) { return shapeArea('Ellipse', Math.PI * v.a * v.b, [v.a, v.b], 'Area = π × a × b = 3.141593 × ' + fmt(v.a) + ' × ' + fmt(v.b) + ' = ' + fmt(Math.PI * v.a * v.b) + '.'); }
  function cubeFromSide(v) {
    var s = v.s;
    if (!isNum(s) || s <= 0) return err('Enter a side length greater than 0.');
    return { answers: [{ label: 'Volume:', value: fmt(s * s * s) }, { label: 'Surface area:', value: fmt(6 * s * s) }, { label: 'Face diagonal:', value: fmt(s * Math.SQRT2) }, { label: 'Space diagonal:', value: fmt(s * Math.sqrt(3)) }],
      steps: ['Volume = side³ = ' + fmt(s) + '³ = ' + fmt(s * s * s) + '.', 'Surface area = 6 × side² = 6 × ' + fmt(s * s) + ' = ' + fmt(6 * s * s) + '.', 'Face diagonal = side × √2 = ' + fmt(s * Math.SQRT2) + ', and the space diagonal = side × √3 = ' + fmt(s * Math.sqrt(3)) + '.'] };
  }
  function cubeFromVolume(v) {
    var vol = v.vol;
    if (!isNum(vol) || vol <= 0) return err('Enter a volume greater than 0.');
    var s = Math.cbrt(vol);
    return { answers: [{ label: 'Side:', value: fmt(s) }, { label: 'Surface area:', value: fmt(6 * s * s) }], steps: ['Side = cube root of the volume = ∛' + fmt(vol) + ' = ' + fmt(s) + '.', 'Surface area = 6 × ' + fmt(s) + '² = ' + fmt(6 * s * s) + '.'] };
  }
  function annulusCalc(v) {
    var R = v.R, r = v.r;
    if (!isNum(R) || !isNum(r) || R <= 0 || r < 0) return err('Enter an outer radius greater than 0 and an inner radius of 0 or more.');
    if (r >= R) return err('The inner radius must be smaller than the outer radius.');
    var a = Math.PI * (R * R - r * r);
    return { answers: [{ label: 'Ring area:', value: fmt(a) }, { label: 'Ring width:', value: fmt(R - r) }, { label: 'Outer circumference:', value: fmt(2 * Math.PI * R) }, { label: 'Inner circumference:', value: fmt(2 * Math.PI * r) }],
      steps: ['Area = π × (R² − r²) = 3.141593 × (' + fmt(R * R) + ' − ' + fmt(r * r) + ') = ' + fmt(a) + '.', 'Width = R − r = ' + fmt(R) + ' − ' + fmt(r) + ' = ' + fmt(R - r) + '.'] };
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function lawCosSAS(v) {
    var a = v.a, b = v.b, C = v.C;
    if (!isNum(a) || !isNum(b) || !isNum(C) || a <= 0 || b <= 0 || C <= 0 || C >= 180) return err('Enter two sides greater than 0 and the angle between them, between 0 and 180 degrees.');
    var c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C)));
    var A = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), B = 180 - A - C, area = 0.5 * a * b * Math.sin(rad(C));
    return { answers: [{ label: 'Side c:', value: fmt(c) }, { label: 'Angle A:', value: fmt(A) + '°' }, { label: 'Angle B:', value: fmt(B) + '°' }, { label: 'Area:', value: fmt(area) }],
      steps: ['Law of cosines: c² = a² + b² − 2ab·cos(C) = ' + fmt(a * a) + ' + ' + fmt(b * b) + ' − 2 × ' + fmt(a) + ' × ' + fmt(b) + ' × cos(' + fmt(C) + '°).', 'c = √' + fmt(c * c) + ' = ' + fmt(c) + '.', 'Angle A = cos⁻¹((b² + c² − a²) ÷ 2bc) = ' + fmt(A) + '°. Angle B = 180° − A − C = ' + fmt(B) + '°.', 'Area = ½ × a × b × sin(C) = ' + fmt(area) + '.'] };
  }
  function lawCosSSS(v) {
    var a = v.a, b = v.b, c = v.c;
    if (!isNum(a) || !isNum(b) || !isNum(c) || a <= 0 || b <= 0 || c <= 0) return err('Enter three side lengths greater than 0.');
    if (a + b <= c || a + c <= b || b + c <= a) return err('Those sides cannot form a triangle: each side must be shorter than the other two added together.');
    var A = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), B = deg(Math.acos((a * a + c * c - b * b) / (2 * a * c))), C = 180 - A - B, s = (a + b + c) / 2, area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
    return { answers: [{ label: 'Angle A:', value: fmt(A) + '°' }, { label: 'Angle B:', value: fmt(B) + '°' }, { label: 'Angle C:', value: fmt(C) + '°' }, { label: 'Area:', value: fmt(area) }],
      steps: ['Law of cosines solved for an angle: A = cos⁻¹((b² + c² − a²) ÷ 2bc) = ' + fmt(A) + '°.', 'B = cos⁻¹((a² + c² − b²) ÷ 2ac) = ' + fmt(B) + '°.', 'The angles add to 180°, so C = 180° − ' + fmt(A) + '° − ' + fmt(B) + '° = ' + fmt(C) + '°.', 'Area (Heron\'s formula) = ' + fmt(area) + '.'] };
  }
  function lawSinesAAS(v) {
    var A = v.A, B = v.B, a = v.a;
    if (!isNum(A) || !isNum(B) || !isNum(a) || A <= 0 || B <= 0 || a <= 0) return err('Enter two angles and the side opposite angle A, all greater than 0.');
    if (A + B >= 180) return err('The two angles must add to less than 180 degrees.');
    var C = 180 - A - B, b = a * Math.sin(rad(B)) / Math.sin(rad(A)), c = a * Math.sin(rad(C)) / Math.sin(rad(A));
    return { answers: [{ label: 'Angle C:', value: fmt(C) + '°' }, { label: 'Side b:', value: fmt(b) }, { label: 'Side c:', value: fmt(c) }],
      steps: ['The angles of a triangle add to 180°, so C = 180° − ' + fmt(A) + '° − ' + fmt(B) + '° = ' + fmt(C) + '°.', 'Law of sines: a ÷ sin(A) = b ÷ sin(B), so b = ' + fmt(a) + ' × sin(' + fmt(B) + '°) ÷ sin(' + fmt(A) + '°) = ' + fmt(b) + '.', 'Likewise c = ' + fmt(a) + ' × sin(' + fmt(C) + '°) ÷ sin(' + fmt(A) + '°) = ' + fmt(c) + '.'] };
  }
  function lawSinesSSA(v) {
    var a = v.a, b = v.b, A = v.A;
    if (!isNum(a) || !isNum(b) || !isNum(A) || a <= 0 || b <= 0 || A <= 0 || A >= 180) return err('Enter sides a and b and the angle A opposite side a (between 0 and 180 degrees).');
    var sinB = b * Math.sin(rad(A)) / a;
    if (sinB > 1 + 1e-12) return err('No triangle fits these numbers: side a is too short to reach.');
    var tangent = Math.abs(sinB - 1) < 1e-9;
    sinB = Math.min(1, sinB);
    var B1 = tangent ? 90 : deg(Math.asin(sinB)), B2 = 180 - B1, sols = [];
    [B1, B2].forEach(function (B, i) { if (i === 1 && Math.abs(B2 - B1) < 1e-9) return; if (A + B < 180 - 1e-9) { var C = 180 - A - B; sols.push({ B: B, C: C, c: a * Math.sin(rad(C)) / Math.sin(rad(A)) }); } });
    if (!sols.length) return err('No triangle fits these numbers.');
    var ans = [], steps = ['Law of sines: sin(B) = b × sin(A) ÷ a = ' + fmt(b) + ' × sin(' + fmt(A) + '°) ÷ ' + fmt(a) + ' = ' + fmt(sinB) + '.'];
    sols.forEach(function (s, i) { var t = sols.length > 1 ? ' (solution ' + (i + 1) + ')' : ''; ans.push({ label: 'Angle B' + t + ':', value: fmt(s.B) + '°' }); ans.push({ label: 'Angle C' + t + ':', value: fmt(s.C) + '°' }); ans.push({ label: 'Side c' + t + ':', value: fmt(s.c) }); });
    steps.push(sols.length > 1 ? 'Two different triangles fit (the ambiguous case): B can be ' + fmt(sols[0].B) + '° or ' + fmt(sols[1].B) + '°.' : 'Exactly one triangle fits these numbers.');
    return { answers: ans, steps: steps };
  }
  function trigFunctions(v) {
    var x = v.angle, unit = v.unit;
    if (!isNum(x)) return err('Enter an angle.');
    var r = unit === 'rad' ? x : rad(x), s = Math.sin(r), c = Math.cos(r), t = Math.tan(r);
    var z = function (q) { return Math.abs(q) < 1e-12 ? 0 : q; };
    s = z(s); c = z(c);
    var show = function (q) { return fmt(q); };
    var tan = c === 0 ? 'undefined' : show(s / c), csc = s === 0 ? 'undefined' : show(1 / s), sec = c === 0 ? 'undefined' : show(1 / c), cot = s === 0 ? 'undefined' : show(c / s);
    var lab = unit === 'rad' ? fmt(x) + ' rad' : fmt(x) + '°';
    return { answers: [{ label: 'sin(' + lab + ') =', value: show(s) }, { label: 'cos(' + lab + ') =', value: show(c) }, { label: 'tan(' + lab + ') =', value: tan }, { label: 'csc =', value: csc }, { label: 'sec =', value: sec }, { label: 'cot =', value: cot }],
      steps: ['Angle in radians: ' + fmt(r) + (unit === 'rad' ? '.' : ' (degrees × π ÷ 180).'), 'sin = ' + show(s) + ' and cos = ' + show(c) + '.', 'tan = sin ÷ cos, csc = 1 ÷ sin, sec = 1 ÷ cos, cot = cos ÷ sin. Where the bottom is 0 the value is undefined.'] };
  }

  /* ---------- Math basics ---------- */
  function sqrtCalc(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a number.');
    if (x < 0) return { answers: [{ label: 'Square root:', value: fmt(Math.sqrt(-x)) + 'i' }], steps: ['A negative number has no real square root. In complex numbers, √' + fmt(x) + ' = ' + fmt(Math.sqrt(-x)) + 'i, where i is √(−1).'] };
    var r = Math.sqrt(x), ans = [{ label: '√' + fmt(x) + ' =', value: fmt(r) }], steps = ['Find the number that multiplies by itself to give ' + fmt(x) + ': √' + fmt(x) + ' = ' + fmt(r) + '.'];
    if (Number.isInteger(x) && x > 0) {
      if (Number.isInteger(r)) steps.push(fmt(x) + ' is a perfect square: ' + r + ' × ' + r + ' = ' + fmt(x) + '.');
      else {
        var outside = 1, inside = x;
        for (var p = 2; p * p <= inside; p++) { while (inside % (p * p) === 0) { inside /= (p * p); outside *= p; } }
        if (outside > 1) { ans.push({ label: 'Simplified radical form:', value: outside + '√' + inside }); steps.push('Simplified: √' + commas(x) + ' = ' + outside + '√' + inside + ', because ' + outside + '² × ' + inside + ' = ' + commas(x) + '.'); }
        else steps.push(fmt(x) + ' is not a perfect square and has no square factor to pull out, so √' + fmt(x) + ' is already in simplest radical form.');
      }
    }
    ans.push({ label: 'x² (squared):', value: fmt(x * x) });
    return { answers: ans, steps: steps };
  }
  function cubeRootCalc(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a number.');
    var r = Math.cbrt(x), steps = ['Find the number that multiplies by itself three times to give ' + fmt(x) + ': ∛' + fmt(x) + ' = ' + fmt(r) + '.'];
    if (Number.isInteger(x) && Number.isInteger(Math.round(r)) && Math.round(r) * Math.round(r) * Math.round(r) === x) steps.push(fmt(x) + ' is a perfect cube: ' + Math.round(r) + ' × ' + Math.round(r) + ' × ' + Math.round(r) + ' = ' + fmt(x) + '.');
    if (x < 0) steps.push('Unlike square roots, a negative number has a real cube root (negative).');
    return { answers: [{ label: '∛' + fmt(x) + ' =', value: fmt(r) }, { label: 'x³ (cubed):', value: fmt(x * x * x) }], steps: steps };
  }
  function percentErrorCalc(v) {
    var o = v.obs, t = v.tru;
    if (!isNum(o) || !isNum(t)) return err('Enter the measured value and the true value.');
    if (t === 0) return err('The true value cannot be 0, because percent error divides by it.');
    var diff = o - t, pe = Math.abs(diff) / Math.abs(t) * 100;
    return { answers: [{ label: 'Percent error:', value: fmt(pe) + '%' }, { label: 'Signed error:', value: fmt(diff / Math.abs(t) * 100) + '%' }],
      steps: ['Find the difference: measured − true = ' + fmt(o) + ' − ' + par(Number(fmt(t))) + ' = ' + fmt(diff) + '.', 'Divide by the true value: |' + fmt(diff) + '| ÷ |' + fmt(t) + '| = ' + fmt(Math.abs(diff) / Math.abs(t)) + '.', 'Multiply by 100: ' + fmt(pe) + '%.', diff > 0 ? 'The measurement was higher than the true value.' : (diff < 0 ? 'The measurement was lower than the true value.' : 'The measurement matches the true value exactly.')] };
  }
  function percentDiffCalc(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter both numbers.');
    if (a + b === 0) return err('The two numbers cannot add to 0 (their average would be 0).');
    var avg = (a + b) / 2, d = Math.abs(a - b), pd = d / Math.abs(avg) * 100;
    return { answers: [{ label: 'Percent difference:', value: fmt(pd) + '%' }, { label: 'Average of the two:', value: fmt(avg) }],
      steps: ['Find the difference: |' + fmt(a) + ' − ' + fmt(b) + '| = ' + fmt(d) + '.', 'Find the average: (' + fmt(a) + ' + ' + fmt(b) + ') ÷ 2 = ' + fmt(avg) + '.', 'Divide the difference by the average and multiply by 100: ' + fmt(d) + ' ÷ ' + fmt(Math.abs(avg)) + ' × 100 = ' + fmt(pd) + '%.'] };
  }
  function bestFraction(x, maxDen) {
    var h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x, i = 0;
    while (i++ < 40) { var a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0; if (k2 > maxDen) break; h0 = h1; k0 = k1; h1 = h2; k1 = k2; if (Math.abs(b - a) < 1e-12) break; b = 1 / (b - a); }
    return [h1, k1];
  }
  function decimalToFraction(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a decimal number.');
    var neg = x < 0, ax = Math.abs(x);
    var steps = [], ans = [];
    var str = String(ax);
    if (str.indexOf('e') === -1) {
      var dot = str.indexOf('.');
      if (dot === -1) return { answers: [{ label: 'Fraction:', value: (neg ? '-' : '') + ax + '/1' }], steps: ['A whole number is already a fraction over 1: ' + ax + '/1.'] };
      var decs = str.length - dot - 1;
      if (decs <= 9) {
        var den = Math.pow(10, decs), num = Math.round(ax * den), g = gcd(num, den);
        steps.push('Write the digits over a power of 10: ' + fmt(ax) + ' has ' + decs + ' decimal place' + (decs === 1 ? '' : 's') + ', so it is ' + num + '/' + den + '.');
        steps.push(g > 1 ? 'Divide top and bottom by their greatest common factor, ' + g + ': ' + (num / g) + '/' + (den / g) + '.' : 'That is already in lowest terms.');
        ans.push({ label: 'Fraction:', value: (neg ? '-' : '') + (num / g) + '/' + (den / g) });
        if (num / g > den / g) { var w = Math.floor(num / den), rm = (num / g) % (den / g); if (rm) ans.push({ label: 'Mixed number:', value: (neg ? '-' : '') + w + ' ' + rm + '/' + (den / g) }); }
        var bf = bestFraction(ax, 100);
        if (bf[1] !== den / g && Math.abs(bf[0] / bf[1] - ax) < 0.0006 * Math.max(1, ax)) { ans.push({ label: 'Close simple fraction:', value: (neg ? '-' : '') + bf[0] + '/' + bf[1] }); steps.push('If your decimal is a rounded repeating decimal, the closest simple fraction is ' + bf[0] + '/' + bf[1] + ' (that is ' + fmt(bf[0] / bf[1]) + ').'); }
        return { answers: ans, steps: steps };
      }
    }
    var f = bestFraction(ax, 10000);
    return { answers: [{ label: 'Closest fraction:', value: (neg ? '-' : '') + f[0] + '/' + f[1] }], steps: ['This decimal is long, so the closest fraction with a bottom number up to 10,000 is ' + f[0] + '/' + f[1] + '.'] };
  }

  /* ---------- Money ---------- */
  function usd(n) { var s = (Math.round(n * 100) / 100).toFixed(2).split('.'); return '$' + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + s[1]; }
  function amortizationCalc(v) {
    var P = v.amount, rate = v.rate, yrs = v.years, extra = isNum(v.extra) ? v.extra : 0;
    if (!isNum(P) || !isNum(rate) || !isNum(yrs) || P <= 0 || rate < 0 || yrs <= 0) return err('Enter a loan amount and a term greater than 0, and an interest rate of 0 or more.');
    if (yrs > 50) return err('Please use a term of 50 years or less.');
    if (extra < 0) return err('Extra payment cannot be negative.');
    var n = Math.round(yrs * 12), r = rate / 100 / 12;
    var pay = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
    var bal = P, totalInt = 0, m = 0, yearRows = [], yInt = 0, yPrin = 0, firstInt = P * r, firstPrin = pay - firstInt;
    while (bal > 0.005 && m < n + 1) {
      var i = bal * r, pr = Math.min(bal, pay - i + extra);
      if (pr < 0) pr = 0;
      bal -= pr; totalInt += i; yInt += i; yPrin += pr; m++;
      if (m % 12 === 0 || bal <= 0.005) { yearRows.push('Year ' + Math.ceil(m / 12) + ': paid ' + usd(yPrin) + ' toward the loan and ' + usd(yInt) + ' in interest, balance left ' + usd(Math.max(bal, 0)) + '.'); yInt = 0; yPrin = 0; }
    }
    var total = P + totalInt, noExtraInt = pay * n - P;
    var ans = [{ label: 'Monthly payment (principal + interest):', value: usd(pay) }, { label: 'Total interest:', value: usd(totalInt) }, { label: 'Total paid:', value: usd(total) }, { label: 'Months to pay off:', value: m + ' (' + (Math.floor(m / 12)) + ' yr ' + (m % 12) + ' mo)' }];
    if (extra > 0) ans.push({ label: 'Interest saved with extra payments:', value: usd(noExtraInt - totalInt) });
    var steps = ['Monthly rate = ' + fmt(rate) + '% ÷ 12 = ' + fmt(Math.round(r * 1e8) / 1e6) + '%. Number of payments = ' + n + '.', 'Payment = P × r ÷ (1 − (1 + r)^−n) = ' + usd(pay) + (extra > 0 ? ', plus ' + usd(extra) + ' extra each month.' : '.'),
      'First month: interest = ' + usd(P) + ' × ' + fmt(Math.round(r * 1e8) / 1e8) + ' = ' + usd(firstInt) + ', so ' + usd(firstPrin + extra) + ' goes toward the balance.'];
    return { answers: ans, steps: steps.concat(yearRows) };
  }
  function houseAffordCalc(v) {
    var inc = v.income, debts = isNum(v.debts) ? v.debts : 0, down = isNum(v.down) ? v.down : 0, rate = v.rate, yrs = v.years, taxPct = isNum(v.tax) ? v.tax : 1.2, ins = isNum(v.ins) ? v.ins : 1200;
    if (!isNum(inc) || inc <= 0 || !isNum(rate) || rate < 0 || !isNum(yrs) || yrs <= 0) return err('Enter your yearly income, an interest rate and a loan term.');
    if (debts < 0 || down < 0 || taxPct < 0 || ins < 0) return err('Amounts cannot be negative.');
    var mi = inc / 12, front = 0.28 * mi, back = 0.36 * mi - debts, M = Math.min(front, back);
    if (M <= 0) return err('With those monthly debts, your debt-to-income ratio is already above 36%, so the rule leaves nothing for housing.');
    var n = Math.round(yrs * 12), r = rate / 100 / 12, k = r === 0 ? 1 / n : r / (1 - Math.pow(1 + r, -n)), t = taxPct / 100 / 12;
    var L = (M - ins / 12 - t * down) / (k + t);
    if (L <= 0) return err('Taxes and insurance alone use up the monthly housing budget. Try a lower tax rate or insurance amount.');
    var price = L + down, pi = L * k, taxM = t * price;
    return { answers: [{ label: 'Home price you can afford:', value: usd(price) }, { label: 'Loan amount:', value: usd(L) }, { label: 'Monthly housing budget:', value: usd(M) }, { label: 'Principal and interest:', value: usd(pi) }, { label: 'Property tax + insurance per month:', value: usd(taxM + ins / 12) }],
      steps: ['28% rule: housing should be at most 28% of monthly income: ' + usd(mi) + ' × 0.28 = ' + usd(front) + '.', '36% rule: all debt should be at most 36%: ' + usd(mi) + ' × 0.36 − ' + usd(debts) + ' debts = ' + usd(back) + '.', 'The lower of the two is the budget: ' + usd(M) + ' a month.', 'Take out property tax (' + fmt(taxPct) + '% of price a year) and insurance (' + usd(ins) + ' a year), then solve for the loan that the remaining payment supports at ' + fmt(rate) + '% over ' + fmt(yrs) + ' years: ' + usd(L) + '.', 'Add your down payment of ' + usd(down) + ' to get a price of about ' + usd(price) + '.'] };
  }

  /* ---------- Pace, aspect ratio ---------- */
  function hmsText(sec) { sec = Math.round(sec); var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function paceFromTime(v) {
    var d = v.dist, unit = v.unit, h = isNum(v.h) ? v.h : 0, m = isNum(v.m) ? v.m : 0, s = isNum(v.s) ? v.s : 0;
    if (!isNum(d) || d <= 0) return err('Enter a distance greater than 0.');
    var total = h * 3600 + m * 60 + s;
    if (total <= 0) return err('Enter a time greater than 0.');
    var km = unit === 'mi' ? d * 1.609344 : d, mi = km / 1.609344;
    return { answers: [{ label: 'Pace per mile:', value: hmsText(total / mi) }, { label: 'Pace per kilometer:', value: hmsText(total / km) }, { label: 'Speed:', value: fmt(mi / (total / 3600)) + ' mph (' + fmt(km / (total / 3600)) + ' km/h)' }],
      steps: ['Total time = ' + h + ' h ' + m + ' min ' + s + ' s = ' + commas(total) + ' seconds.', 'Distance = ' + fmt(d) + ' ' + (unit === 'mi' ? 'miles' : 'kilometers') + ' = ' + fmt(mi) + ' miles = ' + fmt(km) + ' km.', 'Pace per mile = ' + commas(total) + ' s ÷ ' + fmt(mi) + ' mi = ' + hmsText(total / mi) + '. Pace per km = ' + hmsText(total / km) + '.'] };
  }
  function timeFromPace(v) {
    var d = v.dist, unit = v.unit, pm = isNum(v.pm) ? v.pm : 0, ps = isNum(v.ps) ? v.ps : 0, punit = v.punit;
    if (!isNum(d) || d <= 0) return err('Enter a distance greater than 0.');
    var pace = pm * 60 + ps;
    if (pace <= 0) return err('Enter a pace greater than 0.');
    var paceKm = punit === 'mi' ? pace / 1.609344 : pace, km = unit === 'mi' ? d * 1.609344 : d, total = paceKm * km;
    return { answers: [{ label: 'Finish time:', value: hmsText(total) }, { label: 'Pace per mile:', value: hmsText(paceKm * 1.609344) }, { label: 'Pace per kilometer:', value: hmsText(paceKm) }],
      steps: ['Pace = ' + hmsText(pace) + ' per ' + (punit === 'mi' ? 'mile' : 'kilometer') + ' = ' + commas(Math.round(pace)) + ' seconds.', 'Distance = ' + fmt(d) + ' ' + (unit === 'mi' ? 'miles' : 'kilometers') + '.', 'Time = pace × distance = ' + hmsText(total) + '.'] };
  }
  function aspectRatioSimplify(v) {
    var w = v.w, h = v.h;
    if (!isNum(w) || !isNum(h) || w <= 0 || h <= 0 || !Number.isInteger(w) || !Number.isInteger(h)) return err('Enter a whole-number width and height greater than 0.');
    var g = gcd(w, h), rw = w / g, rh = h / g;
    return { answers: [{ label: 'Aspect ratio:', value: rw + ':' + rh }, { label: 'As a decimal:', value: fmt(w / h) + ' : 1' }, { label: 'Megapixels:', value: fmt(Math.round(w * h / 1e4) / 100) + ' MP' }],
      steps: ['Find the greatest common factor of ' + w + ' and ' + h + ': ' + g + '.', 'Divide both by it: ' + w + ' ÷ ' + g + ' = ' + rw + ' and ' + h + ' ÷ ' + g + ' = ' + rh + ', so the ratio is ' + rw + ':' + rh + '.'] };
  }
  function aspectRatioResize(v) {
    var ow = v.ow, oh = v.oh, nw = v.nw, nh = v.nh;
    if (!isNum(ow) || !isNum(oh) || ow <= 0 || oh <= 0) return err('Enter the original width and height.');
    var hasW = isNum(nw) && nw > 0, hasH = isNum(nh) && nh > 0;
    if (!hasW && !hasH) return err('Enter either a new width or a new height.');
    if (hasW) { var h2 = nw * oh / ow; return { answers: [{ label: 'New height:', value: fmt(Math.round(h2 * 100) / 100) }, { label: 'New size:', value: fmt(nw) + ' × ' + fmt(Math.round(h2 * 100) / 100) }], steps: ['Keep the same shape: new height = new width × (original height ÷ original width) = ' + fmt(nw) + ' × (' + fmt(oh) + ' ÷ ' + fmt(ow) + ') = ' + fmt(Math.round(h2 * 100) / 100) + '.'] }; }
    var w2 = nh * ow / oh; return { answers: [{ label: 'New width:', value: fmt(Math.round(w2 * 100) / 100) }, { label: 'New size:', value: fmt(Math.round(w2 * 100) / 100) + ' × ' + fmt(nh) }], steps: ['Keep the same shape: new width = new height × (original width ÷ original height) = ' + fmt(nh) + ' × (' + fmt(ow) + ' ÷ ' + fmt(oh) + ') = ' + fmt(Math.round(w2 * 100) / 100) + '.'] };
  }

  /* ================= Batch 3: personal finance (loans, home) ================= */
  function fzPct(n, d) { d = d == null ? 2 : d; var f = Math.pow(10, d); return fmt(Math.round(n * f) / f) + '%'; }
  function fzYrMo(m) {
    m = Math.round(m); var y = Math.floor(m / 12), mo = m % 12, out = [];
    if (y) out.push(y + (y === 1 ? ' year' : ' years'));
    if (mo || !y) out.push(mo + (mo === 1 ? ' month' : ' months'));
    return out.join(' ');
  }
  function fzPmt(P, rate, n) { var r = rate / 1200; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); }
  function fzBal(P, rate, n, k) {
    var r = rate / 1200; if (r === 0) return P * (1 - k / n);
    var pay = fzPmt(P, rate, n);
    return Math.max(0, P * Math.pow(1 + r, k) - pay * (Math.pow(1 + r, k) - 1) / r);
  }
  function fzSim(P, rate, pay, extra, lump) {
    var r = rate / 1200, bal = Math.max(0, P - (lump || 0)), m = 0, tot = 0;
    while (bal > 0.005 && m < 1200) {
      var i = bal * r, pr = pay + extra - i;
      if (pr <= 0) return { never: true };
      if (pr > bal) pr = bal;
      bal -= pr; tot += i; m++;
    }
    return { months: m, interest: tot };
  }
  function fzOk(x) { return isNum(x); }
  function fzOpt(x, d) { return isNum(x) ? x : (d || 0); }

  function mortgagePayoffCalc(v) {
    var bal = v.bal, rate = v.rate, yrs = v.years, extra = fzOpt(v.extra), lump = fzOpt(v.lump);
    if (!fzOk(bal) || bal <= 0 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter your remaining balance, interest rate and years left. The rate can be 0 but not negative.');
    if (extra < 0 || lump < 0) return err('Extra payments cannot be negative.');
    if (lump >= bal) return err('A one-time payment that large pays the whole balance off today.');
    var n = Math.round(yrs * 12), pay = fzPmt(bal, rate, n), baseInt = pay * n - bal, s = fzSim(bal, rate, pay, extra, lump);
    if (s.never) return err('Those numbers do not pay the loan down. Check the rate and term.');
    var saved = baseInt - s.interest, sooner = n - s.months;
    var ans = [{ label: 'New payoff time:', value: fzYrMo(s.months) }, { label: 'Time saved:', value: fzYrMo(Math.max(sooner, 0)) }, { label: 'Interest saved:', value: usd(saved) }, { label: 'Interest paid with extra payments:', value: usd(s.interest) }, { label: 'Required monthly payment (P&I):', value: usd(pay) }];
    var steps = ['Without extra payments: ' + usd(bal) + ' at ' + fmt(rate) + '% over ' + n + ' months is ' + usd(pay) + ' a month, which pays ' + usd(baseInt) + ' in interest.',
      'Extra payments go straight to principal: ' + usd(extra) + ' more each month' + (lump > 0 ? ' and a one-time ' + usd(lump) + ' now' : '') + '. Every dollar of principal removed stops earning interest.',
      'Running the loan month by month, it is paid off in ' + s.months + ' months (' + fzYrMo(s.months) + ') with ' + usd(s.interest) + ' of interest.',
      'Interest saved = ' + usd(baseInt) + ' − ' + usd(s.interest) + ' = ' + usd(saved) + '.'];
    return { answers: ans, steps: steps };
  }

  function refinanceCalc(v) {
    var bal = v.bal, rate = v.rate, yrs = v.years, nr = v.nrate, ny = v.nyears, cost = fzOpt(v.costs);
    if (!fzOk(bal) || bal <= 0 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(nr) || nr < 0 || !fzOk(ny) || ny <= 0) return err('Enter your balance, current rate and years left, plus the new rate and new term.');
    if (cost < 0) return err('Closing costs cannot be negative.');
    var n = Math.round(yrs * 12), nn = Math.round(ny * 12), p1 = fzPmt(bal, rate, n), p2 = fzPmt(bal, nr, nn);
    var save = p1 - p2, t1 = p1 * n, t2 = p2 * nn + cost, life = t1 - t2;
    var be = save > 0 ? Math.ceil(cost / save) : null;
    var ans = [{ label: 'New monthly payment:', value: usd(p2) }, { label: 'Monthly change:', value: (save >= 0 ? usd(save) + ' lower' : usd(-save) + ' higher') },
      { label: 'Break-even on closing costs:', value: be === null ? 'Never (payment does not drop)' : (cost === 0 ? 'Immediately (no costs)' : be + ' months (' + fzYrMo(be) + ')') },
      { label: 'Lifetime cost, keep current loan:', value: usd(t1) }, { label: 'Lifetime cost, refinance (with costs):', value: usd(t2) }, { label: life >= 0 ? 'Lifetime savings:' : 'Lifetime extra cost:', value: usd(Math.abs(life)) }];
    var steps = ['Current payment: ' + usd(bal) + ' at ' + fmt(rate) + '% over ' + n + ' months = ' + usd(p1) + '.', 'New payment: ' + usd(bal) + ' at ' + fmt(nr) + '% over ' + nn + ' months = ' + usd(p2) + '.',
      'Monthly difference = ' + usd(p1) + ' − ' + usd(p2) + ' = ' + usd(save) + '.',
      be === null ? 'Because the new payment is not lower, closing costs are never earned back through the payment.' : 'Break-even = closing costs ÷ monthly savings = ' + usd(cost) + ' ÷ ' + usd(save) + ' = ' + be + ' months. Stay longer than that and the refinance pays off.',
      'Lifetime check: ' + usd(t1) + ' of remaining payments versus ' + usd(p2 * nn) + ' of new payments plus ' + usd(cost) + ' of costs = ' + usd(t2) + '. A longer new term can cost more in total even with a lower payment.'];
    return { answers: ans, steps: steps };
  }

  function studentLoanCalc(v) {
    var amt = v.amount, rate = v.rate, school = fzOpt(v.school), yrs = v.years, extra = fzOpt(v.extra);
    if (!fzOk(amt) || amt <= 0 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the loan amount, interest rate and repayment term in years.');
    if (school < 0 || extra < 0) return err('Years in school and extra payments cannot be negative.');
    var accrued = amt * rate / 100 * school, start = amt + accrued, n = Math.round(yrs * 12), pay = fzPmt(start, rate, n), baseInt = pay * n - start, s = fzSim(start, rate, pay, extra, 0);
    if (s.never) return err('Those numbers do not pay the loan down.');
    var ans = [{ label: 'Monthly payment:', value: usd(pay) }, { label: 'Balance when repayment starts:', value: usd(start) }, { label: 'Total interest (including time in school):', value: usd(accrued + baseInt) }, { label: 'Total you will repay:', value: usd(start + baseInt) }];
    if (extra > 0) { ans.push({ label: 'Paid off with extra payments in:', value: fzYrMo(s.months) }); ans.push({ label: 'Interest saved by paying extra:', value: usd(baseInt - s.interest) }); }
    var steps = ['Interest that builds while you are in school: ' + usd(amt) + ' × ' + fmt(rate) + '% × ' + fmt(school) + ' years = ' + usd(accrued) + '. On unsubsidized loans this is added to the balance when repayment starts.', 'Starting balance = ' + usd(amt) + ' + ' + usd(accrued) + ' = ' + usd(start) + '.',
      'Payment = balance × r ÷ (1 − (1 + r)^−n) with r = ' + fmt(rate) + '% ÷ 12 and n = ' + n + ' payments = ' + usd(pay) + '.', 'Interest during repayment = ' + usd(pay) + ' × ' + n + ' − ' + usd(start) + ' = ' + usd(baseInt) + '.'];
    if (extra > 0) steps.push('With ' + usd(extra) + ' extra each month the loan is gone in ' + s.months + ' months, saving ' + usd(baseInt - s.interest) + ' in interest.');
    return { answers: ans, steps: steps };
  }

  function fzParseLines(txt) {
    return String(txt || '').split(/\n|;/).map(function (l) { return l.trim(); }).filter(function (l) { return l.length; });
  }
  function fzNum(s) { var n = Number(String(s).replace(/[$,%\s]/g, '')); return isFinite(n) && String(s).trim() !== '' ? n : NaN; }
  function debtSnowballCalc(v) {
    var lines = fzParseLines(v.debts), extra = fzOpt(v.extra), debts = [], i;
    if (!lines.length) return err('Enter at least one debt, one per line: name, balance, APR, minimum payment.');
    if (lines.length > 12) return err('Please list 12 debts or fewer.');
    for (i = 0; i < lines.length; i++) {
      var p = lines[i].split(','); if (p.length < 4) return err('Line ' + (i + 1) + ' needs four parts separated by commas: name, balance, APR, minimum payment.');
      var d = { name: p[0].trim() || ('Debt ' + (i + 1)), bal: fzNum(p[1]), apr: fzNum(p[2]), min: fzNum(p[3]) };
      if (!fzOk(d.bal) || d.bal <= 0 || !fzOk(d.apr) || d.apr < 0 || !fzOk(d.min) || d.min <= 0) return err('Line ' + (i + 1) + ': balance and minimum must be greater than 0, and APR 0 or more.');
      debts.push(d);
    }
    if (extra < 0) return err('Extra payment cannot be negative.');
    function run(order, useExtra) {
      var ds = debts.map(function (d) { return { name: d.name, bal: d.bal, apr: d.apr, min: d.min }; }), budget = 0, k, m = 0, tot = 0, paidOrder = [];
      ds.forEach(function (d) { budget += d.min; }); budget += useExtra ? extra : 0;
      while (m < 600) {
        var left = ds.filter(function (d) { return d.bal > 0.005; });
        if (!left.length) break;
        left.forEach(function (d) { var it = d.bal * d.apr / 1200; d.bal += it; tot += it; });
        var avail = budget;
        left.forEach(function (d) { var pm = Math.min(d.min, d.bal); d.bal -= pm; avail -= pm; });
        if (useExtra || true) {
          var tgt = left.filter(function (d) { return d.bal > 0.005; }).sort(order);
          for (k = 0; k < tgt.length && avail > 0.005; k++) { var pm2 = Math.min(avail, tgt[k].bal); tgt[k].bal -= pm2; avail -= pm2; }
        }
        left.forEach(function (d) { if (d.bal <= 0.005 && paidOrder.indexOf(d.name) < 0) paidOrder.push(d.name + ' (month ' + (m + 1) + ')'); });
        m++;
      }
      return { months: m, interest: tot, done: ds.every(function (d) { return d.bal <= 0.005; }), order: paidOrder };
    }
    var snow = run(function (a, b) { return a.bal - b.bal; }, true), aval = run(function (a, b) { return b.apr - a.apr; }, true), base = run(function (a, b) { return b.apr - a.apr; }, false);
    if (!snow.done || !aval.done) return err('At that payment, the debts do not get paid off within 50 years. Add more to your monthly payment.');
    var ans = [{ label: 'Snowball (smallest balance first):', value: fzYrMo(snow.months) + ', ' + usd(snow.interest) + ' interest' }, { label: 'Avalanche (highest rate first):', value: fzYrMo(aval.months) + ', ' + usd(aval.interest) + ' interest' }];
    if (base.done) ans.push({ label: 'Minimum payments only (no extra):', value: fzYrMo(base.months) + ', ' + usd(base.interest) + ' interest' });
    ans.push({ label: 'Avalanche saves vs snowball:', value: usd(Math.max(0, snow.interest - aval.interest)) + ' and ' + fzYrMo(Math.max(0, snow.months - aval.months)) });
    var total = debts.reduce(function (s, d) { return s + d.bal; }, 0), mins = debts.reduce(function (s, d) { return s + d.min; }, 0);
    var steps = ['Total debt: ' + usd(total) + '. Minimum payments add up to ' + usd(mins) + ' a month, and you add ' + usd(extra) + ', so ' + usd(mins + extra) + ' goes to debt every month.',
      'Snowball pays the smallest balance first. Payoff order: ' + snow.order.join(', ') + '.', 'Avalanche pays the highest interest rate first. Payoff order: ' + aval.order.join(', ') + '.',
      'When a debt is paid off, its payment rolls into the next one, so the total monthly payment stays the same.', 'Avalanche almost always costs less in interest. Snowball gives quicker early wins, which helps some people stick with the plan.'];
    return { answers: ans, steps: steps };
  }

  function debtToIncomeCalc(v) {
    var inc = v.income, h = fzOpt(v.housing), car = fzOpt(v.car), st = fzOpt(v.student), cc = fzOpt(v.cards), ot = fzOpt(v.other);
    if (!fzOk(inc) || inc <= 0) return err('Enter your gross (before-tax) monthly income.');
    if (h < 0 || car < 0 || st < 0 || cc < 0 || ot < 0) return err('Debt payments cannot be negative.');
    var all = h + car + st + cc + ot, dti = all / inc * 100, front = h / inc * 100;
    var grade = dti <= 20 ? 'Very low. Lenders see this as excellent.' : dti <= 36 ? 'Healthy. Most lenders are comfortable here.' : dti <= 43 ? 'Manageable, but getting tight. Many mortgages cap at about 43%.' : dti <= 50 ? 'High. Approval gets harder and rates may be worse.' : 'Very high. Most lenders will say no without changes.';
    var room36 = inc * 0.36 - all, room43 = inc * 0.43 - all;
    var ans = [{ label: 'Debt-to-income ratio (back-end):', value: fzPct(dti, 1) }, { label: 'Housing ratio (front-end):', value: fzPct(front, 1) }, { label: 'Total monthly debt payments:', value: usd(all) }, { label: 'What that means:', value: grade },
      { label: 'Room left under 36%:', value: room36 >= 0 ? usd(room36) + ' a month' : 'Over by ' + usd(-room36) }, { label: 'Room left under 43%:', value: room43 >= 0 ? usd(room43) + ' a month' : 'Over by ' + usd(-room43) }];
    var steps = ['Add up monthly debt payments: ' + usd(h) + ' + ' + usd(car) + ' + ' + usd(st) + ' + ' + usd(cc) + ' + ' + usd(ot) + ' = ' + usd(all) + '.', 'DTI = ' + usd(all) + ' ÷ ' + usd(inc) + ' × 100 = ' + fzPct(dti, 1) + '.', 'Front-end ratio counts housing only: ' + usd(h) + ' ÷ ' + usd(inc) + ' = ' + fzPct(front, 1) + '. Lenders often want it under 28%.', 'Use minimum required payments, not what you pay extra. Groceries, utilities and insurance are not counted.'];
    return { answers: ans, steps: steps };
  }

  function creditUtilCalc(v) {
    var bal = v.balance, lim = v.limit, tgt = fzOpt(v.target, 30);
    if (!fzOk(bal) || bal < 0 || !fzOk(lim) || lim <= 0) return err('Enter your total card balances and total credit limits. The limit must be greater than 0.');
    if (tgt <= 0 || tgt >= 100) return err('Choose a target between 1 and 99 percent.');
    var u = bal / lim * 100, need = Math.max(0, bal - lim * tgt / 100), need10 = Math.max(0, bal - lim * 0.1), need30 = Math.max(0, bal - lim * 0.3);
    var grade = u <= 10 ? 'Excellent. Under 10% is the best range for scores.' : u <= 30 ? 'Good. Under 30% is the common guideline.' : u <= 50 ? 'Fair. It is likely pulling your score down.' : 'High. Paying balances down should help your score.';
    var ans = [{ label: 'Credit utilization:', value: fzPct(u, 1) }, { label: 'What that means:', value: grade }, { label: 'Pay down to reach ' + fmt(tgt) + '%:', value: usd(need) }];
    if (tgt !== 30) ans.push({ label: 'Pay down to reach 30%:', value: usd(need30) });
    if (tgt !== 10) ans.push({ label: 'Pay down to reach 10%:', value: usd(need10) });
    var steps = ['Utilization = balances ÷ credit limits × 100 = ' + usd(bal) + ' ÷ ' + usd(lim) + ' × 100 = ' + fzPct(u, 1) + '.', 'To reach ' + fmt(tgt) + '%, your balance must be at most ' + usd(lim * tgt / 100) + ', so pay ' + usd(bal) + ' − ' + usd(lim * tgt / 100) + ' = ' + usd(need) + '.', 'Scoring models also look at each card on its own, so one maxed-out card can hurt even if your total looks fine.'];
    return { answers: ans, steps: steps };
  }

  function balloonCalc(v) {
    var amt = v.amount, rate = v.rate, am = v.amort, yrs = v.years;
    if (!fzOk(amt) || amt <= 0 || !fzOk(rate) || rate < 0 || !fzOk(am) || am <= 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the loan amount, interest rate, amortization years and years until the balloon payment.');
    if (yrs > am) return err('The balloon date cannot be later than the amortization period.');
    var n = Math.round(am * 12), k = Math.round(yrs * 12), pay = fzPmt(amt, rate, n), bal = fzBal(amt, rate, n, k), paid = pay * k, interest = paid - (amt - bal);
    var ans = [{ label: 'Monthly payment:', value: usd(pay) }, { label: 'Balloon payment due in ' + fmt(yrs) + ' years:', value: usd(bal) }, { label: 'Balloon as share of the loan:', value: fzPct(bal / amt * 100, 1) }, { label: 'Interest paid before the balloon:', value: usd(interest) }, { label: 'Total cost (payments + balloon):', value: usd(paid + bal) }];
    var steps = ['Payments are set as if the loan lasted ' + n + ' months: ' + usd(amt) + ' at ' + fmt(rate) + '% gives ' + usd(pay) + ' a month.', 'You make ' + k + ' payments, then the unpaid balance comes due all at once.', 'Balance after ' + k + ' payments = ' + usd(bal) + '. That is the balloon payment.', 'Interest paid = payments made − principal repaid = ' + usd(paid) + ' − ' + usd(amt - bal) + ' = ' + usd(interest) + '.'];
    return { answers: ans, steps: steps };
  }

  function interestRateCalc(v) {
    var amt = v.amount, pay = v.payment, yrs = v.years;
    if (!fzOk(amt) || amt <= 0 || !fzOk(pay) || pay <= 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the loan amount, the monthly payment and the term in years.');
    var n = Math.round(yrs * 12);
    if (pay * n < amt - 0.005) return err('That payment adds up to less than the loan amount, so no interest rate fits. Check the numbers.');
    var lo = 0, hi = 100;
    if (Math.abs(pay * n - amt) < 0.005) { lo = 0; hi = 0; }
    for (var i = 0; i < 100 && hi > lo; i++) { var mid = (lo + hi) / 2; if (fzPmt(amt, mid, n) < pay) lo = mid; else hi = mid; }
    var rate = (lo + hi) / 2, total = pay * n;
    var ans = [{ label: 'Interest rate (APR):', value: fzPct(rate, 3) }, { label: 'Total paid:', value: usd(total) }, { label: 'Total interest:', value: usd(total - amt) }];
    var steps = ['Total of all payments = ' + usd(pay) + ' × ' + n + ' = ' + usd(total) + ', so the loan costs ' + usd(total - amt) + ' in interest.', 'There is no simple formula for the rate, so the calculator tries rates until the payment formula gives exactly ' + usd(pay) + ' on ' + usd(amt) + ' over ' + n + ' months.', 'It lands on ' + fzPct(rate, 3) + ' a year (' + fzPct(rate / 12, 4) + ' a month).', 'This is the rate on the loan itself. Fees can make the APR on your disclosure a little higher.'];
    return { answers: ans, steps: steps };
  }

  function loanTermCalc(v) {
    var amt = v.amount, rate = v.rate, pay = v.payment;
    if (!fzOk(amt) || amt <= 0 || !fzOk(rate) || rate < 0 || !fzOk(pay) || pay <= 0) return err('Enter the loan balance, interest rate and the monthly payment you plan to make.');
    var r = rate / 1200;
    if (pay <= amt * r + 0.005) return err('That payment only covers interest (' + usd(amt * r) + ' a month), so the loan would never be paid off. Raise the payment.');
    var n = r === 0 ? amt / pay : -Math.log(1 - amt * r / pay) / Math.log(1 + r), m = Math.ceil(n - 1e-9), s = fzSim(amt, rate, pay, 0, 0), more = fzSim(amt, rate, pay + 100, 0, 0);
    var ans = [{ label: 'Time to pay off:', value: fzYrMo(s.months) }, { label: 'Number of payments:', value: String(s.months) }, { label: 'Total interest:', value: usd(s.interest) }, { label: 'Total paid:', value: usd(amt + s.interest) }, { label: 'Paying $100 more a month finishes in:', value: fzYrMo(more.months) + ' (saves ' + usd(s.interest - more.interest) + ')' }];
    var steps = ['Number of payments n = −ln(1 − balance × r ÷ payment) ÷ ln(1 + r), with r = ' + fmt(rate) + '% ÷ 12 = ' + fmt(Math.round(r * 1e8) / 1e6) + '%.', 'n = ' + fmt(Math.round(n * 100) / 100) + ', which rounds up to ' + m + ' payments (the last one is a little smaller).', 'That is ' + fzYrMo(s.months) + ', with ' + usd(s.interest) + ' of interest in total.'];
    return { answers: ans, steps: steps };
  }

  function carLeaseCalc(v) {
    var msrp = v.msrp, price = v.price, down = fzOpt(v.down), res = v.residual, term = v.term, apr = v.apr, tax = fzOpt(v.tax);
    if (!fzOk(msrp) || msrp <= 0 || !fzOk(price) || price <= 0 || !fzOk(res) || res <= 0 || res >= 100 || !fzOk(term) || term <= 0 || !fzOk(apr) || apr < 0) return err('Enter the MSRP, negotiated price, residual percent (1 to 99), lease term in months and an interest rate.');
    if (down < 0 || down >= price) return err('The down payment must be 0 or more and less than the price.');
    var cap = price - down, resid = msrp * res / 100, mf = apr / 2400, dep = (cap - resid) / term, fin = (cap + resid) * mf, base = dep + fin, taxAmt = base * tax / 100, pay = base + taxAmt;
    if (cap <= resid) return err('The residual value is higher than the price, which is unusual. Check the numbers.');
    var ans = [{ label: 'Monthly lease payment:', value: usd(pay) }, { label: 'Depreciation part:', value: usd(dep) }, { label: 'Finance (rent charge) part:', value: usd(fin) }, { label: 'Sales tax on payment:', value: usd(taxAmt) }, { label: 'Total of payments:', value: usd(pay * term) }, { label: 'Total cost including down payment:', value: usd(pay * term + down) }, { label: 'Money factor:', value: String(Math.round(mf * 1e6) / 1e6) }];
    var steps = ['Residual value = ' + usd(msrp) + ' × ' + fmt(res) + '% = ' + usd(resid) + '. Capitalized cost = ' + usd(price) + ' − ' + usd(down) + ' = ' + usd(cap) + '.', 'Depreciation = (cap cost − residual) ÷ term = (' + usd(cap) + ' − ' + usd(resid) + ') ÷ ' + term + ' = ' + usd(dep) + ' a month.', 'Money factor = APR ÷ 2400 = ' + fmt(apr) + ' ÷ 2400 = ' + String(Math.round(mf * 1e6) / 1e6) + '. Finance charge = (cap cost + residual) × money factor = ' + usd(fin) + '.', 'Payment before tax = ' + usd(dep) + ' + ' + usd(fin) + ' = ' + usd(base) + '; with ' + fmt(tax) + '% tax = ' + usd(pay) + '.', 'Fees, taxes on the down payment and mileage overage can add to this. Ask the dealer for the full lease worksheet.'];
    return { answers: ans, steps: steps };
  }

  function carAffordCalc(v) {
    var inc = v.income, down = fzOpt(v.down), rate = v.rate, yrs = v.years, other = fzOpt(v.other), pctCap = fzOpt(v.cap, 10);
    if (!fzOk(inc) || inc <= 0 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter your yearly income, an interest rate and a loan term in years.');
    if (down < 0 || other < 0 || pctCap <= 0) return err('Down payment and other costs cannot be negative, and the percent must be above 0.');
    var allowed = inc / 12 * pctCap / 100, pay = allowed - other;
    if (pay <= 0) return err('Insurance and other car costs already use up the budget. Lower them or raise the percent.');
    var n = Math.round(yrs * 12), r = rate / 1200, loan = r === 0 ? pay * n : pay * (1 - Math.pow(1 + r, -n)) / r, price = loan + down;
    var ans = [{ label: 'Car price you can afford:', value: usd(price) }, { label: 'Loan amount:', value: usd(loan) }, { label: 'Monthly car payment:', value: usd(pay) }, { label: 'Total car budget per month:', value: usd(allowed) }, { label: 'Total interest on the loan:', value: usd(pay * n - loan) }];
    var steps = ['Rule of thumb: spend at most ' + fmt(pctCap) + '% of gross income on the car. ' + usd(inc) + ' ÷ 12 × ' + fmt(pctCap) + '% = ' + usd(allowed) + ' a month for payment, insurance, gas and upkeep together.', 'Take out the other costs of ' + usd(other) + ' to get a payment of ' + usd(pay) + '.', 'Loan = payment × (1 − (1 + r)^−n) ÷ r with r = ' + fmt(rate) + '% ÷ 12 and n = ' + n + ': ' + usd(loan) + '.', 'Price = loan + down payment = ' + usd(loan) + ' + ' + usd(down) + ' = ' + usd(price) + '. The 20/4/10 rule suggests at least 20% down and a loan of 4 years or less.'];
    return { answers: ans, steps: steps };
  }

  function helocCalc(v) {
    var val = v.value, bal = v.balance, cltv = v.cltv, rate = v.rate, draw = v.draw, yrs = fzOpt(v.repay, 20);
    if (!fzOk(val) || val <= 0 || !fzOk(bal) || bal < 0 || !fzOk(cltv) || cltv <= 0 || cltv > 100 || !fzOk(rate) || rate < 0) return err('Enter your home value, mortgage balance, the lender limit (percent) and a rate.');
    var maxTotal = val * cltv / 100, avail = Math.max(0, maxTotal - bal), eq = val - bal;
    var d = isNum(draw) && draw > 0 ? Math.min(draw, avail) : avail;
    var io = d * rate / 1200, n = Math.round(yrs * 12), rp = d > 0 ? fzPmt(d, rate, n) : 0;
    var ans = [{ label: 'Available HELOC credit:', value: usd(avail) }, { label: 'Your home equity:', value: usd(eq) + ' (' + fzPct(eq / val * 100, 1) + ')' }, { label: 'Combined loan-to-value now:', value: fzPct(bal / val * 100, 1) }, { label: 'Interest-only payment on ' + usd(d) + ':', value: usd(io) }, { label: 'Repayment-phase payment (' + fmt(yrs) + ' yr):', value: usd(rp) }];
    var steps = ['Lenders let you borrow up to ' + fmt(cltv) + '% of the home value across all loans: ' + usd(val) + ' × ' + fmt(cltv) + '% = ' + usd(maxTotal) + '.', 'Subtract the mortgage: ' + usd(maxTotal) + ' − ' + usd(bal) + ' = ' + usd(avail) + ' of possible HELOC credit.', 'Interest-only payment on ' + usd(d) + ' at ' + fmt(rate) + '% = ' + usd(d) + ' × ' + fmt(rate) + '% ÷ 12 = ' + usd(io) + '.', 'In the repayment phase you pay principal and interest over ' + n + ' months: ' + usd(rp) + '. HELOC rates are usually variable, so payments can change.'];
    return { answers: ans, steps: steps };
  }

  function biweeklyCalc(v) {
    var amt = v.amount, rate = v.rate, yrs = v.years;
    if (!fzOk(amt) || amt <= 0 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the loan amount, interest rate and term in years.');
    var n = Math.round(yrs * 12), pay = fzPmt(amt, rate, n), bw = pay / 2, r = rate / 100 / 26, bal = amt, k = 0, tot = 0;
    while (bal > 0.005 && k < 26 * 60) { var i = bal * r, pr = bw - i; if (pr <= 0) return err('The payment does not cover interest. Check the numbers.'); if (pr > bal) pr = bal; bal -= pr; tot += i; k++; }
    var baseInt = pay * n - amt, years = k / 26, mSaved = n - Math.round(years * 12);
    var ans = [{ label: 'Biweekly payment:', value: usd(bw) }, { label: 'Monthly payment:', value: usd(pay) }, { label: 'Biweekly payoff time:', value: fzYrMo(Math.round(years * 12)) }, { label: 'Time saved:', value: fzYrMo(Math.max(0, mSaved)) }, { label: 'Interest saved:', value: usd(Math.max(0, baseInt - tot)) }, { label: 'Interest, monthly vs biweekly:', value: usd(baseInt) + ' vs ' + usd(tot) }];
    var steps = ['Monthly payment on ' + usd(amt) + ' at ' + fmt(rate) + '% over ' + n + ' months = ' + usd(pay) + '.', 'Biweekly payment = half of that = ' + usd(bw) + ', paid every 2 weeks. There are 26 biweekly payments a year, which equals 13 monthly payments instead of 12.', 'That one extra monthly payment a year goes to principal, so the loan is paid off in ' + k + ' payments (' + fmt(Math.round(years * 100) / 100) + ' years).', 'Interest saved = ' + usd(baseInt) + ' − ' + usd(tot) + ' = ' + usd(baseInt - tot) + '. Many lenders do not accept true biweekly payments, but you get the same effect by adding one-twelfth of a payment each month.'];
    return { answers: ans, steps: steps };
  }

  function loanCompareCalc(v) {
    var amt = v.amount, ra = v.rateA, ya = v.yearsA, fa = fzOpt(v.feesA), rb = v.rateB, yb = v.yearsB, fb = fzOpt(v.feesB);
    if (!fzOk(amt) || amt <= 0 || !fzOk(ra) || ra < 0 || !fzOk(rb) || rb < 0 || !fzOk(ya) || ya <= 0 || !fzOk(yb) || yb <= 0) return err('Enter the loan amount plus a rate and term for both loans.');
    if (fa < 0 || fb < 0) return err('Fees cannot be negative.');
    var na = Math.round(ya * 12), nb = Math.round(yb * 12), pa = fzPmt(amt, ra, na), pb = fzPmt(amt, rb, nb), ta = pa * na + fa, tb = pb * nb + fb;
    var cheaper = ta === tb ? 'Equal' : (ta < tb ? 'Loan A' : 'Loan B');
    var ans = [{ label: 'Loan A payment:', value: usd(pa) }, { label: 'Loan B payment:', value: usd(pb) }, { label: 'Loan A total cost (with fees):', value: usd(ta) }, { label: 'Loan B total cost (with fees):', value: usd(tb) }, { label: 'Lower total cost:', value: cheaper + (ta === tb ? '' : ' by ' + usd(Math.abs(ta - tb))) }, { label: 'Interest only, A vs B:', value: usd(pa * na - amt) + ' vs ' + usd(pb * nb - amt) }];
    var steps = ['Loan A: ' + usd(amt) + ' at ' + fmt(ra) + '% over ' + na + ' months = ' + usd(pa) + ' a month, ' + usd(pa * na) + ' in payments plus ' + usd(fa) + ' fees = ' + usd(ta) + '.', 'Loan B: ' + usd(amt) + ' at ' + fmt(rb) + '% over ' + nb + ' months = ' + usd(pb) + ' a month, ' + usd(pb * nb) + ' in payments plus ' + usd(fb) + ' fees = ' + usd(tb) + '.', 'Compare the monthly payment (what you can afford now) and the total cost (what the loan really costs). A longer term lowers the payment but usually raises the total.'];
    return { answers: ans, steps: steps };
  }

  /* ---------- Home ---------- */
  function rentVsBuyCalc(v) {
    var price = v.price, dp = v.down, rate = v.rate, term = v.term, taxP = v.tax, maint = v.maint, app = v.appr, rent = v.rent, rg = v.rentgrow, yrs = v.years, inv = v.invest, ins = fzOpt(v.ins);
    var all = [price, dp, rate, term, taxP, maint, app, rent, rg, yrs, inv];
    for (var i = 0; i < all.length; i++) if (!fzOk(all[i])) return err('Fill in every box. Enter 0 where something does not apply.');
    if (price <= 0 || term <= 0 || yrs <= 0 || rent <= 0 || dp < 0 || dp >= 100 || yrs > term) return err('Check the price, down payment (under 100%), rent, and that you stay no longer than the loan term.');
    var down = price * dp / 100, loan = price - down, n = Math.round(term * 12), pay = fzPmt(loan, rate, n), months = Math.round(yrs * 12), closing = price * 0.03;
    var buyOut = down + closing, sale = price * Math.pow(1 + app / 100, yrs), rentTotal = 0, ownCosts = 0, y, mo;
    for (y = 0; y < yrs; y++) {
      var homeVal = price * Math.pow(1 + app / 100, y);
      ownCosts += pay * 12 + homeVal * taxP / 100 + homeVal * maint / 100 + ins;
      rentTotal += rent * Math.pow(1 + rg / 100, y) * 12;
    }
    var balEnd = fzBal(loan, rate, n, months), back = sale * 0.94 - balEnd, netBuy = buyOut + ownCosts - back;
    var grow = (down + closing) * (Math.pow(1 + inv / 100, yrs) - 1), netRent = rentTotal - grow;
    var diff = netRent - netBuy;
    var ans = [{ label: diff > 0 ? 'Buying comes out ahead by:' : 'Renting comes out ahead by:', value: usd(Math.abs(diff)) + ' over ' + fmt(yrs) + ' years' }, { label: 'Net cost of buying:', value: usd(netBuy) }, { label: 'Net cost of renting:', value: usd(netRent) }, { label: 'Monthly mortgage payment (P&I):', value: usd(pay) }, { label: 'Home value when you sell:', value: usd(sale) }, { label: 'Equity cash-out after 6% selling costs:', value: usd(back) }];
    var steps = ['Buying outlay up front: down payment ' + usd(down) + ' plus closing costs of 3% = ' + usd(closing) + '.', 'Costs while you own: mortgage payments, property tax (' + fmt(taxP) + '% of value), maintenance (' + fmt(maint) + '% of value) and insurance, for ' + fmt(yrs) + ' years = ' + usd(ownCosts) + '.', 'When you sell: value ' + usd(sale) + ' (' + fmt(app) + '% a year), minus 6% selling costs, minus the loan balance ' + usd(balEnd) + ' = ' + usd(back) + ' back in your pocket.', 'Net cost of buying = ' + usd(buyOut) + ' + ' + usd(ownCosts) + ' − ' + usd(back) + ' = ' + usd(netBuy) + '.', 'Renting: rent starts at ' + usd(rent) + ' and rises ' + fmt(rg) + '% a year, totaling ' + usd(rentTotal) + '. If you invest the down payment and closing money at ' + fmt(inv) + '%, it grows by ' + usd(grow) + ', so net renting cost = ' + usd(netRent) + '.', 'This is a simplified comparison. It ignores taxes on gains, the mortgage interest deduction and the value of owning versus renting for personal reasons.'];
    return { answers: ans, steps: steps };
  }

  function rentFromIncome(v) {
    var inc = v.income;
    if (!fzOk(inc) || inc <= 0) return err('Enter your gross yearly income.');
    var mo = inc / 12, r30 = mo * 0.3, r33 = mo / 3, r25 = mo * 0.25;
    var ans = [{ label: 'Rent by the 30% rule:', value: usd(r30) + ' a month' }, { label: 'Landlord 3x rule (rent × 3 ≤ monthly income):', value: usd(r33) + ' a month' }, { label: 'Conservative 25% rule:', value: usd(r25) + ' a month' }, { label: 'Comfortable range:', value: usd(r25) + ' to ' + usd(r30) }];
    var steps = ['Gross monthly income = ' + usd(inc) + ' ÷ 12 = ' + usd(mo) + '.', '30% rule: ' + usd(mo) + ' × 30% = ' + usd(r30) + '. This is the same as the "40 times rent" landlord rule, since 40 × rent ≤ yearly income means rent ≤ 2.5% of yearly income, or 30% of monthly.', '3x rule: many landlords want monthly income of at least three times the rent, so rent ≤ ' + usd(mo) + ' ÷ 3 = ' + usd(r33) + '.', 'Conservative 25%: ' + usd(mo) + ' × 25% = ' + usd(r25) + ', which leaves more room for saving and debt payments.', 'Rent is only part of housing. Utilities, renters insurance and parking come on top, so aim for the lower figure if your other debts are high.'];
    return { answers: ans, steps: steps };
  }
  function incomeFromRent(v) {
    var rent = v.rent;
    if (!fzOk(rent) || rent <= 0) return err('Enter the monthly rent.');
    var a30 = rent * 40, a33 = rent * 36, a25 = rent * 48;
    var ans = [{ label: 'Yearly income needed, 30% rule:', value: usd(a30) }, { label: 'Yearly income needed, landlord 3x rule:', value: usd(a33) }, { label: 'Yearly income needed, conservative 25%:', value: usd(a25) }, { label: 'Hourly wage for the 30% rule:', value: usd(a30 / 2080) + ' an hour' }];
    var steps = ['30% rule: rent should be at most 30% of gross income, so income ≥ ' + usd(rent) + ' × 12 ÷ 0.30 = ' + usd(a30) + ' (that is 40 times the monthly rent).', 'Landlord 3x rule: monthly income ≥ 3 × rent, so yearly income ≥ ' + usd(rent) + ' × 36 = ' + usd(a33) + '.', 'Conservative 25%: ' + usd(rent) + ' × 12 ÷ 0.25 = ' + usd(a25) + '.', 'Hourly wage = yearly income ÷ 2,080 hours (40 hours × 52 weeks) = ' + usd(a30 / 2080) + '. A guarantor or a larger deposit can sometimes stand in when your income falls short.'];
    return { answers: ans, steps: steps };
  }

  function downPaymentCalc(v) {
    var price = v.price, pct = v.pct, saved = fzOpt(v.saved), mo = fzOpt(v.monthly);
    if (!fzOk(price) || price <= 0 || !fzOk(pct) || pct <= 0 || pct > 100) return err('Enter the home price and a down payment percent between 0 and 100.');
    var dp = price * pct / 100, loan = price - dp, gap = Math.max(0, dp - saved), months = gap > 0 && mo > 0 ? Math.ceil(gap / mo) : 0;
    var ans = [{ label: 'Down payment needed:', value: usd(dp) }, { label: 'Loan amount:', value: usd(loan) }, { label: 'Still to save:', value: usd(gap) }, { label: 'PMI likely?', value: pct < 20 ? 'Yes, below 20% down' : 'No, 20% or more down' }];
    if (gap > 0 && mo > 0) ans.push({ label: 'Time to save the rest:', value: fzYrMo(months) + ' at ' + usd(mo) + ' a month' });
    ans.push({ label: 'Closing costs to plan for (about 3%):', value: usd(price * 0.03) });
    var steps = ['Down payment = ' + usd(price) + ' × ' + fmt(pct) + '% = ' + usd(dp) + '.', 'Loan = price − down payment = ' + usd(price) + ' − ' + usd(dp) + ' = ' + usd(loan) + '.', 'Still to save = ' + usd(dp) + ' − ' + usd(saved) + ' = ' + usd(gap) + '.'];
    if (gap > 0 && mo > 0) steps.push('At ' + usd(mo) + ' a month: ' + usd(gap) + ' ÷ ' + usd(mo) + ' = ' + months + ' months.');
    steps.push('Below 20% down, lenders usually charge private mortgage insurance (PMI). Plan for closing costs, usually 2% to 5% of the price, on top of the down payment.');
    return { answers: ans, steps: steps };
  }

  function closingCostsCalc(v) {
    var price = v.price, dp = v.down, orig = fzOpt(v.orig), title = fzOpt(v.title), appr = fzOpt(v.appraisal), pre = fzOpt(v.prepaid);
    if (!fzOk(price) || price <= 0 || !fzOk(dp) || dp < 0 || dp >= 100) return err('Enter the home price and a down payment percent below 100.');
    if (orig < 0 || title < 0 || appr < 0 || pre < 0) return err('Costs cannot be negative.');
    var down = price * dp / 100, loan = price - down, o = loan * orig / 100, tot = o + title + appr + pre;
    var ans = [{ label: 'Estimated closing costs:', value: usd(tot) }, { label: 'As a percent of the price:', value: fzPct(tot / price * 100, 2) }, { label: 'Cash needed at closing (down + costs):', value: usd(down + tot) }, { label: 'Typical range (2% to 5% of price):', value: usd(price * 0.02) + ' to ' + usd(price * 0.05) }, { label: 'Lender origination fee:', value: usd(o) }];
    var steps = ['Loan amount = ' + usd(price) + ' − ' + usd(down) + ' down = ' + usd(loan) + '.', 'Lender fee = ' + usd(loan) + ' × ' + fmt(orig) + '% = ' + usd(o) + '.', 'Add title, escrow and attorney fees (' + usd(title) + '), appraisal, inspection and credit report (' + usd(appr) + ') and prepaid taxes and insurance (' + usd(pre) + ').', 'Total = ' + usd(tot) + ', or ' + fzPct(tot / price * 100, 2) + ' of the price. Closing costs vary by state and lender, so compare against your Loan Estimate.'];
    return { answers: ans, steps: steps };
  }

  function pmiCalc(v) {
    var price = v.price, dp = v.down, rate = v.rate, yrs = v.years, pm = v.pmi;
    if (!fzOk(price) || price <= 0 || !fzOk(dp) || dp < 0 || dp >= 100 || !fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(pm) || pm < 0) return err('Enter the price, down payment percent (under 100), interest rate, term and PMI rate.');
    var loan = price * (1 - dp / 100), n = Math.round(yrs * 12), pay = fzPmt(loan, rate, n), monthly = loan * pm / 100 / 12;
    if (dp >= 20) return { answers: [{ label: 'PMI required:', value: 'No. You put 20% or more down.' }, { label: 'Monthly payment (P&I):', value: usd(pay) }], steps: ['With ' + fmt(dp) + '% down, your loan is ' + fzPct(100 - dp, 1) + ' of the price, which is at or below the 80% loan-to-value limit, so lenders normally do not require PMI.'] };
    var k = 0, target = price * 0.8; while (k < n && fzBal(loan, rate, n, k) > target) k++;
    var total = monthly * k;
    var ans = [{ label: 'Monthly PMI:', value: usd(monthly) }, { label: 'Payment with PMI:', value: usd(pay + monthly) }, { label: 'Payment without PMI:', value: usd(pay) }, { label: 'PMI can drop off after:', value: fzYrMo(k) }, { label: 'Total PMI paid until then:', value: usd(total) }, { label: 'Down payment needed to skip PMI:', value: usd(price * 0.2) }];
    var steps = ['Loan = ' + usd(price) + ' × ' + fzPct(100 - dp, 1) + ' = ' + usd(loan) + '. Principal and interest = ' + usd(pay) + '.', 'PMI = loan × ' + fmt(pm) + '% ÷ 12 = ' + usd(monthly) + ' a month.', 'PMI can be removed when your balance reaches 80% of the original price (' + usd(target) + '). Your regular payments get there after ' + k + ' months (' + fzYrMo(k) + ').', 'Total PMI paid = ' + usd(monthly) + ' × ' + k + ' = ' + usd(total) + '. Paying extra principal gets you there sooner, and you can ask the lender to cancel PMI at 80%.'];
    return { answers: ans, steps: steps };
  }

  function mortgagePointsCalc(v) {
    var loan = v.amount, rate = v.rate, yrs = v.years, pts = v.points, red = v.reduction, keep = fzOpt(v.keep, 10);
    if (!fzOk(loan) || loan <= 0 || !fzOk(rate) || rate <= 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(pts) || pts <= 0 || !fzOk(red) || red <= 0) return err('Enter the loan, rate, term, number of points and the rate reduction each point buys.');
    var nr = rate - pts * red; if (nr < 0) return err('That many points would take the rate below zero.');
    var n = Math.round(yrs * 12), p1 = fzPmt(loan, rate, n), p2 = fzPmt(loan, nr, n), cost = loan * pts / 100, save = p1 - p2, be = Math.ceil(cost / save), k = Math.min(n, Math.round(keep * 12)), net = save * k - cost;
    var ans = [{ label: 'Cost of the points:', value: usd(cost) }, { label: 'New interest rate:', value: fzPct(nr, 3) }, { label: 'Monthly savings:', value: usd(save) }, { label: 'Break-even:', value: be + ' months (' + fzYrMo(be) + ')' }, { label: net >= 0 ? 'Net savings if you keep the loan ' + fmt(keep) + ' years:' : 'Net loss if you keep the loan ' + fmt(keep) + ' years:', value: usd(Math.abs(net)) }];
    var steps = ['One point costs 1% of the loan, so ' + fmt(pts) + ' points = ' + usd(loan) + ' × ' + fmt(pts) + '% = ' + usd(cost) + '.', 'Rate drops by ' + fmt(red) + '% per point: ' + fmt(rate) + '% − ' + fmt(Math.round(pts * red * 1000) / 1000) + '% = ' + fmt(Math.round(nr * 1000) / 1000) + '%.', 'Payment falls from ' + usd(p1) + ' to ' + usd(p2) + ', saving ' + usd(save) + ' a month.', 'Break-even = ' + usd(cost) + ' ÷ ' + usd(save) + ' = ' + be + ' months. Points only pay off if you keep the loan longer than that.', 'Keeping the loan ' + fmt(keep) + ' years: ' + usd(save) + ' × ' + k + ' − ' + usd(cost) + ' = ' + usd(net) + '.'];
    return { answers: ans, steps: steps };
  }

  function homeSaleCalc(v) {
    var price = v.price, bal = fzOpt(v.balance), comm = fzOpt(v.commission), oth = fzOpt(v.other), rep = fzOpt(v.repairs), basis = v.basis, st = v.status;
    if (!fzOk(price) || price <= 0) return err('Enter the sale price.');
    if (bal < 0 || comm < 0 || oth < 0 || rep < 0) return err('Amounts cannot be negative.');
    var c = price * comm / 100, o = price * oth / 100, costs = c + o + rep, net = price - bal - costs;
    var ans = [{ label: 'Estimated net proceeds:', value: usd(net) }, { label: 'Agent commissions:', value: usd(c) }, { label: 'Other closing costs:', value: usd(o) }, { label: 'Total selling costs:', value: usd(costs) }];
    var steps = ['Commission = ' + usd(price) + ' × ' + fmt(comm) + '% = ' + usd(c) + '. Seller closing costs (title, transfer, escrow) = ' + usd(price) + ' × ' + fmt(oth) + '% = ' + usd(o) + '. Repairs and concessions = ' + usd(rep) + '.', 'Net proceeds = sale price − mortgage payoff − selling costs = ' + usd(price) + ' − ' + usd(bal) + ' − ' + usd(costs) + ' = ' + usd(net) + '.'];
    if (isNum(basis) && basis > 0) {
      var gain = price - costs - basis, ex = st === 'mfj' ? 500000 : 250000, taxable = Math.max(0, gain - ex);
      ans.push({ label: 'Estimated gain (price − costs − basis):', value: usd(gain) }); ans.push({ label: 'Home sale exclusion:', value: usd(ex) }); ans.push({ label: 'Taxable gain:', value: usd(taxable) });
      steps.push('Gain = ' + usd(price) + ' − ' + usd(costs) + ' − your cost basis ' + usd(basis) + ' = ' + usd(gain) + '. Basis is what you paid plus major improvements.');
      steps.push('If you owned and lived in the home for at least 2 of the last 5 years, up to ' + usd(ex) + ' of gain is tax-free. Taxable gain = ' + usd(taxable) + '.');
    }
    steps.push('This is an estimate. Your closing statement shows the exact numbers, and a tax pro can confirm the exclusion.');
    return { answers: ans, steps: steps };
  }

  /* ================= Batch 3: saving and investing ================= */
  function fzFV(pv, pmtMonthly, ratePct, years, freq) {
    var f = freq || 12, a = Math.pow(1 + ratePct / 100 / f, f * years), rm = Math.pow(1 + ratePct / 100 / f, f / 12) - 1;
    var ann = rm === 0 ? 12 * years : (Math.pow(1 + rm, 12 * years) - 1) / rm;
    return pv * a + pmtMonthly * ann;
  }
  function fzFreqName(f) { return { 1: 'annually', 2: 'semiannually', 4: 'quarterly', 12: 'monthly', 365: 'daily' }[f] || f + ' times a year'; }

  function futureValueCalc(v) {
    var pv = fzOpt(v.pv), pm = fzOpt(v.pmt), rate = v.rate, yrs = v.years, f = Number(v.freq) || 12;
    if (!fzOk(rate) || rate < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter an interest rate (0 or more) and the number of years.');
    if (pv < 0 || pm < 0) return err('Amounts cannot be negative.');
    if (pv === 0 && pm === 0) return err('Enter a starting amount, a monthly contribution, or both.');
    var fv = fzFV(pv, pm, rate, yrs, f), contrib = pv + pm * 12 * yrs, gain = fv - contrib;
    var ans = [{ label: 'Future value:', value: usd(fv) }, { label: 'Total you put in:', value: usd(contrib) }, { label: 'Interest earned:', value: usd(gain) }, { label: 'Growth multiple:', value: fmt(Math.round(fv / Math.max(contrib, 1) * 100) / 100) + '×' }];
    var steps = ['Starting amount grows: ' + usd(pv) + ' × (1 + ' + fmt(rate) + '% ÷ ' + f + ')^(' + f + ' × ' + fmt(yrs) + ') = ' + usd(pv * Math.pow(1 + rate / 100 / f, f * yrs)) + ' (compounded ' + fzFreqName(f) + ').', 'Monthly contributions of ' + usd(pm) + ' for ' + fmt(yrs) + ' years grow to ' + usd(fv - pv * Math.pow(1 + rate / 100 / f, f * yrs)) + '.', 'Future value = ' + usd(fv) + '. You put in ' + usd(contrib) + ', so interest earned is ' + usd(gain) + '.', 'Contributions are assumed to be made at the end of each month.'];
    return { answers: ans, steps: steps };
  }

  function apyFromRate(v) {
    var rate = v.rate, f = Number(v.freq) || 12, dep = fzOpt(v.deposit);
    if (!fzOk(rate) || rate < 0) return err('Enter an interest rate of 0 or more.');
    var apy = (Math.pow(1 + rate / 100 / f, f) - 1) * 100, one = dep * apy / 100, five = dep * (Math.pow(1 + apy / 100, 5) - 1);
    var ans = [{ label: 'APY:', value: fzPct(apy, 4) }, { label: 'Difference from the stated rate:', value: fzPct(apy - rate, 4) }];
    if (dep > 0) { ans.push({ label: 'Interest on ' + usd(dep) + ' in 1 year:', value: usd(one) }); ans.push({ label: 'Interest in 5 years:', value: usd(five) }); }
    var steps = ['APY = (1 + rate ÷ n)^n − 1, where n is the number of times interest is added each year.', 'With ' + fmt(rate) + '% compounded ' + fzFreqName(f) + ' (n = ' + f + '): (1 + ' + fmt(rate / 100) + ' ÷ ' + f + ')^' + f + ' − 1 = ' + fzPct(apy, 4) + '.', 'APY includes the effect of interest earning interest, so it is higher than the stated rate unless interest is added only once a year.'];
    return { answers: ans, steps: steps };
  }
  function aprFromApy(v) {
    var apy = v.apy, f = Number(v.freq) || 12;
    if (!fzOk(apy) || apy < 0) return err('Enter an APY of 0 or more.');
    var rate = f * (Math.pow(1 + apy / 100, 1 / f) - 1) * 100;
    var ans = [{ label: 'Stated (nominal) rate:', value: fzPct(rate, 4) }, { label: 'Compounding:', value: fzFreqName(f) }];
    var steps = ['Rate = n × ((1 + APY)^(1/n) − 1), with n = ' + f + ' compounding periods a year.', 'n × ((1 + ' + fmt(apy / 100) + ')^(1/' + f + ') − 1) = ' + fzPct(rate, 4) + '.'];
    return { answers: ans, steps: steps };
  }

  function continuousCalc(v) {
    var P = v.principal, rate = v.rate, t = v.years;
    if (!fzOk(P) || P <= 0 || !fzOk(rate) || rate < 0 || !fzOk(t) || t <= 0) return err('Enter a starting amount, a rate (0 or more) and the number of years.');
    var A = P * Math.exp(rate / 100 * t), ann = P * Math.pow(1 + rate / 100, t), eff = (Math.exp(rate / 100) - 1) * 100;
    var ans = [{ label: 'Value with continuous compounding:', value: usd(A) }, { label: 'Interest earned:', value: usd(A - P) }, { label: 'Same rate compounded annually:', value: usd(ann) }, { label: 'Extra from continuous compounding:', value: usd(A - ann) }, { label: 'Effective annual rate:', value: fzPct(eff, 4) }];
    var steps = ['Continuous compounding formula: A = P × e^(r × t), where e ≈ 2.71828.', 'A = ' + usd(P) + ' × e^(' + fmt(rate / 100) + ' × ' + fmt(t) + ') = ' + usd(P) + ' × ' + fmt(Math.round(Math.exp(rate / 100 * t) * 1e6) / 1e6) + ' = ' + usd(A) + '.', 'For comparison, annual compounding gives ' + usd(P) + ' × (1 + ' + fmt(rate / 100) + ')^' + fmt(t) + ' = ' + usd(ann) + '.', 'Effective annual rate = e^r − 1 = ' + fzPct(eff, 4) + '.'];
    return { answers: ans, steps: steps };
  }

  function sinkingFundCalc(v) {
    var tgt = v.target, yrs = v.years, rate = fzOpt(v.rate), cur = fzOpt(v.current);
    if (!fzOk(tgt) || tgt <= 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the amount you need and the number of years until you need it.');
    if (rate < 0 || cur < 0) return err('Rate and current savings cannot be negative.');
    var grown = fzFV(cur, 0, rate, yrs, 12), need = Math.max(0, tgt - grown), a = fzFV(0, 1, rate, yrs, 12), mo = need / a, n = Math.round(yrs * 12);
    var ans = [{ label: 'Save each month:', value: usd(mo) }, { label: 'Save each year:', value: usd(mo * 12) }, { label: 'Total deposits:', value: usd(mo * n) }, { label: 'Interest earned (deposits only):', value: usd(Math.max(0, mo * a - mo * n)) }];
    var steps = ['Your current ' + usd(cur) + ' grows to ' + usd(grown) + ' by then at ' + fmt(rate) + '%.', 'Still needed from new deposits = ' + usd(tgt) + ' − ' + usd(grown) + ' = ' + usd(need) + '.', 'A $1 monthly deposit grows to ' + fmt(Math.round(a * 10000) / 10000) + ' over ' + n + ' months at ' + fmt(rate) + '%.', 'Monthly deposit = ' + usd(need) + ' ÷ ' + fmt(Math.round(a * 10000) / 10000) + ' = ' + usd(mo) + '.'];
    return { answers: ans, steps: steps };
  }

  function k401Calc(v) {
    var sal = v.salary, pc = v.pct, mr = fzOpt(v.match), cap = fzOpt(v.cap), bal = fzOpt(v.balance), rate = v.rate, yrs = v.years, raise = fzOpt(v.raise);
    if (!fzOk(sal) || sal <= 0 || !fzOk(pc) || pc < 0 || !fzOk(rate) || !fzOk(yrs) || yrs <= 0) return err('Enter your salary, your contribution percent, an expected return and the years until you retire.');
    if (pc > 100 || mr < 0 || cap < 0 || bal < 0) return err('Check the percentages and balance.');
    var LIMIT = 24500, total = bal, contribTot = 0, matchTot = 0, s = sal, capped = false;
    for (var y = 0; y < yrs; y++) {
      var emp = s * pc / 100; if (emp > LIMIT) { emp = LIMIT; capped = true; }
      var match = Math.min(emp, s * cap / 100) * mr / 100;
      total = total * (1 + rate / 100) + (emp + match) * (1 + rate / 200);
      contribTot += emp; matchTot += match; s *= 1 + raise / 100;
    }
    var growth = total - bal - contribTot - matchTot, first = Math.min(sal * pc / 100, LIMIT), firstMatch = Math.min(first, sal * cap / 100) * mr / 100;
    var ans = [{ label: 'Balance at retirement:', value: usd(total) }, { label: 'Your contributions:', value: usd(contribTot) }, { label: 'Employer match:', value: usd(matchTot) }, { label: 'Investment growth:', value: usd(growth) }, { label: 'First-year total saved:', value: usd(first + firstMatch) }];
    var steps = ['Year 1: you contribute ' + fmt(pc) + '% of ' + usd(sal) + ' = ' + usd(first) + '. The employer adds ' + fmt(mr) + '% of your contributions up to ' + fmt(cap) + '% of pay = ' + usd(firstMatch) + '.', 'Each year the balance grows by ' + fmt(rate) + '% and the new contributions are added (they earn about half a year of growth). Your salary rises ' + fmt(raise) + '% a year.', 'After ' + fmt(yrs) + ' years the balance is ' + usd(total) + ': ' + usd(contribTot) + ' from you, ' + usd(matchTot) + ' from your employer and ' + usd(growth) + ' of growth.', capped ? 'Note: your contribution reached the 2026 employee limit of ' + usd(LIMIT) + ' in some years, so it was capped there (not counting the catch-up for age 50 and over).' : 'The 2026 employee limit is ' + usd(LIMIT) + ' (plus catch-up if you are 50 or older).'];
    return { answers: ans, steps: steps };
  }

  function rothIraCalc(v) {
    var bal = fzOpt(v.balance), ann = v.annual, rate = v.rate, yrs = v.years, tax = fzOpt(v.tax, 15);
    if (!fzOk(ann) || ann < 0 || !fzOk(rate) || !fzOk(yrs) || yrs <= 0) return err('Enter a yearly contribution, an expected return and the number of years.');
    if (bal < 0 || tax < 0 || tax >= 100) return err('Check the balance and tax rate.');
    var LIM = 7500, a = Math.min(ann, LIM), r = rate / 100, total = bal, contrib = bal;
    for (var y = 0; y < yrs; y++) { total = total * (1 + r) + a * (1 + r / 2); contrib += a; }
    var earn = total - contrib, taxable = contrib + earn * (1 - tax / 100), saved = total - taxable;
    var ans = [{ label: 'Roth IRA balance (tax-free):', value: usd(total) }, { label: 'Total contributed:', value: usd(contrib) }, { label: 'Tax-free earnings:', value: usd(earn) }, { label: 'Same money in a taxable account:', value: usd(taxable) }, { label: 'Tax avoided with a Roth:', value: usd(saved) }];
    var steps = ['Each year you contribute ' + usd(a) + (ann > LIM ? ' (capped at the 2026 limit of ' + usd(LIM) + ' for under age 50)' : '') + ' and the balance grows ' + fmt(rate) + '%.', 'After ' + fmt(yrs) + ' years: ' + usd(total) + '. You put in ' + usd(contrib) + ', so earnings are ' + usd(earn) + '.', 'Qualified Roth withdrawals are tax-free. In a taxable account, ' + fmt(tax) + '% of the earnings would be taxed, leaving about ' + usd(taxable) + '.', 'Roth IRA income limits apply: in 2026 the contribution phases out between $153,000 and $168,000 for single filers and $242,000 and $252,000 for married couples filing jointly.'];
    return { answers: ans, steps: steps };
  }

  function rothVsTradCalc(v) {
    var amt = v.amount, tnow = v.taxNow, tret = v.taxRet, yrs = v.years, rate = v.rate;
    if (!fzOk(amt) || amt <= 0 || !fzOk(tnow) || tnow < 0 || tnow >= 100 || !fzOk(tret) || tret < 0 || tret >= 100 || !fzOk(yrs) || yrs <= 0 || !fzOk(rate)) return err('Enter the pre-tax amount, both tax rates (under 100), the years and an expected return.');
    var g = Math.pow(1 + rate / 100, yrs), trad = amt * g, tradAfter = trad * (1 - tret / 100), rothIn = amt * (1 - tnow / 100), roth = rothIn * g;
    var win = Math.abs(roth - tradAfter) < 0.005 ? 'Tie' : (roth > tradAfter ? 'Roth' : 'Traditional');
    var ans = [{ label: 'Traditional, after tax in retirement:', value: usd(tradAfter) }, { label: 'Roth, tax-free:', value: usd(roth) }, { label: 'Better choice with these rates:', value: win + (win === 'Tie' ? '' : ' by ' + usd(Math.abs(roth - tradAfter))) }, { label: 'Traditional balance before tax:', value: usd(trad) }];
    var steps = ['Traditional: the full ' + usd(amt) + ' is invested (tax is deferred), grows ' + fmt(rate) + '% a year for ' + fmt(yrs) + ' years to ' + usd(trad) + ', then ' + fmt(tret) + '% tax leaves ' + usd(tradAfter) + '.', 'Roth: you pay ' + fmt(tnow) + '% tax now, so only ' + usd(rothIn) + ' goes in. It grows to ' + usd(roth) + ' and comes out tax-free.', 'If your tax rate now equals your rate in retirement, the two end up the same. Roth wins when you expect a higher rate later, and Traditional wins when you expect a lower rate.'];
    return { answers: ans, steps: steps };
  }

  function retirementCalc(v) {
    var age = v.age, ra = v.retireAge, life = v.life, bal = fzOpt(v.balance), mo = fzOpt(v.monthly), rate = v.rate, inc = v.income, inf = v.inflation, ss = fzOpt(v.ss);
    if (!fzOk(age) || !fzOk(ra) || !fzOk(life) || age <= 0 || ra <= age || life <= ra) return err('Enter your age, a retirement age above it, and a life expectancy above your retirement age.');
    if (!fzOk(rate) || !fzOk(inc) || inc <= 0 || !fzOk(inf)) return err('Enter an expected return, the monthly income you want and an inflation rate.');
    if (bal < 0 || mo < 0 || ss < 0) return err('Amounts cannot be negative.');
    var yrs = ra - age, retYrs = life - ra, proj = fzFV(bal, mo, rate, yrs, 12);
    var need0 = Math.max(0, inc - ss), needAtRet = need0 * Math.pow(1 + inf / 100, yrs);
    var real = (1 + rate / 100) / (1 + inf / 100) - 1, rm = Math.pow(1 + real, 1 / 12) - 1, n = retYrs * 12;
    var factor = rm === 0 ? n : (1 - Math.pow(1 + rm, -n)) / rm, target = needAtRet * factor, gap = proj - target;
    var a = fzFV(0, 1, rate, yrs, 12), extra = gap < 0 ? -gap / a : 0, sustain = proj / factor;
    var ans = [{ label: 'Projected savings at ' + fmt(ra) + ':', value: usd(proj) }, { label: 'Savings you need:', value: usd(target) }, { label: gap >= 0 ? 'Surplus:' : 'Shortfall:', value: usd(Math.abs(gap)) }, { label: 'Income your savings can support:', value: usd(sustain / Math.pow(1 + inf / 100, yrs)) + ' a month in today\'s dollars (plus Social Security)' }];
    if (gap < 0) ans.push({ label: 'Extra to save each month:', value: usd(extra) });
    var steps = ['Years until retirement: ' + yrs + '. Savings grow from ' + usd(bal) + ' plus ' + usd(mo) + ' a month at ' + fmt(rate) + '% to ' + usd(proj) + '.', 'You want ' + usd(inc) + ' a month in today\'s dollars. Social Security covers ' + usd(ss) + ', leaving ' + usd(need0) + '. With ' + fmt(inf) + '% inflation that becomes ' + usd(needAtRet) + ' a month by age ' + ra + '.', 'Savings must fund that for ' + retYrs + ' years while still earning ' + fmt(rate) + '%. Adjusting for inflation, the real return is ' + fzPct(real * 100, 2) + ', so the nest egg needed is ' + usd(target) + '.', gap >= 0 ? 'You are on track with ' + usd(gap) + ' to spare.' : 'You are short by ' + usd(-gap) + '. Saving ' + usd(extra) + ' more each month closes the gap.'];
    return { answers: ans, steps: steps };
  }

  function fireCalc(v) {
    var exp = v.expenses, cur = fzOpt(v.savings), sv = v.annual, rate = v.rate, wr = v.wr;
    if (!fzOk(exp) || exp <= 0 || !fzOk(sv) || sv < 0 || !fzOk(rate) || !fzOk(wr) || wr <= 0) return err('Enter your yearly spending, yearly savings, an expected real return and a withdrawal rate above 0.');
    if (cur < 0) return err('Current savings cannot be negative.');
    var target = exp / (wr / 100), r = rate / 100, y = 0, b = cur, prev = cur;
    if (b >= target) { return { answers: [{ label: 'Financial independence number:', value: usd(target) }, { label: 'Years to get there:', value: 'You are already there' }], steps: ['Number = yearly spending ÷ withdrawal rate = ' + usd(exp) + ' ÷ ' + fmt(wr) + '% = ' + usd(target) + '.', 'Your savings of ' + usd(cur) + ' already meet it.'] }; }
    while (b < target && y < 100) { prev = b; b = b * (1 + r) + sv; y++; }
    if (b < target) return err('At that savings amount you do not reach the goal within 100 years. Save more or lower your spending.');
    var frac = (target - prev) / (b - prev), yearsTo = y - 1 + frac, rateSave = sv / (sv + exp) * 100;
    var ans = [{ label: 'Financial independence number:', value: usd(target) }, { label: 'Years to reach it:', value: fmt(Math.round(yearsTo * 10) / 10) + ' years' }, { label: 'Monthly income it supports:', value: usd(exp / 12) }, { label: 'Still to build:', value: usd(target - cur) }];
    var steps = ['Number = yearly spending ÷ withdrawal rate = ' + usd(exp) + ' ÷ ' + fmt(wr) + '% = ' + usd(target) + '. At 4%, this is 25 times your yearly spending.', 'Each year your savings grow by ' + fmt(rate) + '% (use an after-inflation return) and you add ' + usd(sv) + '.', 'It crosses ' + usd(target) + ' in year ' + y + ', about ' + fmt(Math.round(yearsTo * 10) / 10) + ' years.', 'The 4% rule comes from historical studies of 30 year retirements. People retiring very early often use 3% to 3.5% to be safe.'];
    return { answers: ans, steps: steps };
  }

  function savingsRateCalc(v) {
    var inc = v.income, sv = v.saved, rate = fzOpt(v.rate, 5);
    if (!fzOk(inc) || inc <= 0 || !fzOk(sv) || sv < 0) return err('Enter your monthly income and the amount you save each month.');
    if (sv > inc) return err('You cannot save more than you earn. Check the numbers.');
    var r = sv / inc, i = rate / 100;
    var years = r >= 1 ? 0 : (i === 0 ? 25 * (1 - r) / r : Math.log(1 + 25 * i * (1 - r) / r) / Math.log(1 + i));
    var ans = [{ label: 'Savings rate:', value: fzPct(r * 100, 1) }, { label: 'Spending rate:', value: fzPct((1 - r) * 100, 1) }, { label: 'Saved per year:', value: usd(sv * 12) }];
    if (r > 0) ans.push({ label: 'Years to financial independence (starting from $0):', value: fmt(Math.round(years * 10) / 10) + ' years' });
    var steps = ['Savings rate = ' + usd(sv) + ' ÷ ' + usd(inc) + ' = ' + fzPct(r * 100, 1) + '.'];
    if (r > 0) steps.push('Assumes you retire when savings reach 25 times your yearly spending (the 4% rule), start with nothing, and earn ' + fmt(rate) + '% above inflation.'), steps.push('Years = ln(1 + 25 × i × (1 − s) ÷ s) ÷ ln(1 + i), with s = ' + fmt(Math.round(r * 1000) / 1000) + ' and i = ' + fmt(i) + ': about ' + fmt(Math.round(years * 10) / 10) + ' years.'), steps.push('The higher your savings rate, the faster it works: you build the nest egg sooner and need a smaller one because you spend less.');
    return { answers: ans, steps: steps };
  }

  function emergencyFundCalc(v) {
    var ess = v.essentials, months = Number(v.months), saved = fzOpt(v.saved), mo = fzOpt(v.monthly);
    if (!fzOk(ess) || ess <= 0 || !isFinite(months) || months <= 0) return err('Enter your monthly essential costs and the number of months you want covered.');
    if (saved < 0 || mo < 0) return err('Amounts cannot be negative.');
    var goal = ess * months, gap = Math.max(0, goal - saved), time = gap > 0 && mo > 0 ? Math.ceil(gap / mo) : 0, cov = saved / ess;
    var ans = [{ label: 'Emergency fund goal:', value: usd(goal) }, { label: 'You have now:', value: usd(saved) + ' (' + fmt(Math.round(cov * 10) / 10) + ' months of expenses)' }, { label: 'Still to save:', value: usd(gap) }];
    if (gap > 0 && mo > 0) ans.push({ label: 'Time to reach the goal:', value: fzYrMo(time) + ' at ' + usd(mo) + ' a month' });
    if (gap === 0) ans.push({ label: 'Status:', value: 'Goal reached' });
    var steps = ['Goal = monthly essentials × months = ' + usd(ess) + ' × ' + fmt(months) + ' = ' + usd(goal) + '.', 'Essentials are the bills you must pay if income stops: housing, utilities, food, insurance, transportation and minimum debt payments.', 'Still to save = ' + usd(goal) + ' − ' + usd(saved) + ' = ' + usd(gap) + '.'];
    if (gap > 0 && mo > 0) steps.push('At ' + usd(mo) + ' a month, ' + usd(gap) + ' ÷ ' + usd(mo) + ' = ' + time + ' months.');
    steps.push('Three months is a common minimum. Six or more suits single-income households, self-employed people and anyone with unstable work.');
    return { answers: ans, steps: steps };
  }

  function netWorthCalc(v) {
    var A = [v.cash, v.invest, v.retire, v.home, v.vehicles, v.otherA].map(function (x) { return fzOpt(x); }), L = [v.mortgage, v.carLoans, v.student, v.cards, v.otherL].map(function (x) { return fzOpt(x); });
    var i, bad = false; A.concat(L).forEach(function (x) { if (x < 0) bad = true; }); if (bad) return err('Enter amounts as positive numbers. Debts go in the liabilities boxes.');
    var ta = A.reduce(function (s, x) { return s + x; }, 0), tl = L.reduce(function (s, x) { return s + x; }, 0), nw = ta - tl;
    if (ta === 0 && tl === 0) return err('Enter at least one asset or debt.');
    var liquid = A[0] + A[1], ans = [{ label: 'Net worth:', value: (nw < 0 ? '−' : '') + usd(Math.abs(nw)) }, { label: 'Total assets:', value: usd(ta) }, { label: 'Total debts:', value: usd(tl) }, { label: 'Debt as share of assets:', value: ta > 0 ? fzPct(tl / ta * 100, 1) : 'n/a' }, { label: 'Cash and investments (not retirement):', value: usd(liquid) }, { label: 'Net worth without home equity:', value: ((nw - (A[3] - L[0])) < 0 ? '−' : '') + usd(Math.abs(nw - (A[3] - L[0]))) }];
    var steps = ['Assets = cash ' + usd(A[0]) + ' + investments ' + usd(A[1]) + ' + retirement ' + usd(A[2]) + ' + home ' + usd(A[3]) + ' + vehicles ' + usd(A[4]) + ' + other ' + usd(A[5]) + ' = ' + usd(ta) + '.', 'Debts = mortgage ' + usd(L[0]) + ' + car loans ' + usd(L[1]) + ' + student loans ' + usd(L[2]) + ' + credit cards ' + usd(L[3]) + ' + other ' + usd(L[4]) + ' = ' + usd(tl) + '.', 'Net worth = assets − debts = ' + usd(ta) + ' − ' + usd(tl) + ' = ' + (nw < 0 ? '−' : '') + usd(Math.abs(nw)) + '.', 'Use what things would sell for, not what you paid. A negative net worth is common early in life, especially with student loans, and shrinks as you pay down debt and invest.'];
    return { answers: ans, steps: steps };
  }

  function dividendCalc(v) {
    var inv = v.invest, y = v.yield, dg = fzOpt(v.divGrowth), pg = fzOpt(v.priceGrowth), yrs = v.years, drip = v.drip === 'yes';
    if (!fzOk(inv) || inv <= 0 || !fzOk(y) || y < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the amount invested, the dividend yield and the number of years.');
    var shares = inv, price = 1, dps = y / 100, tot = 0, y1 = shares * dps;
    for (var i = 0; i < yrs; i++) {
      var d = shares * dps; tot += d; var np = price * (1 + pg / 100);
      if (drip) shares += d / np; price = np; dps *= 1 + dg / 100;
    }
    var val = shares * price, noDrip = inv * Math.pow(1 + pg / 100, yrs), income = shares * dps;
    var ans = [{ label: 'Dividends in year 1:', value: usd(y1) + ' (' + usd(y1 / 12) + ' a month)' }, { label: 'Dividends paid over ' + fmt(yrs) + ' years:', value: usd(tot) }, { label: 'Investment value at the end:', value: usd(val) }, { label: 'Yearly dividend income in year ' + (Math.floor(yrs) + 1) + ':', value: usd(income) }];
    if (drip) ans.push({ label: 'Extra value from reinvesting dividends:', value: usd(val - noDrip) });
    var steps = ['Year 1 dividends = ' + usd(inv) + ' × ' + fmt(y) + '% = ' + usd(y1) + '.', 'Each year the share price grows ' + fmt(pg) + '% and the dividend per share grows ' + fmt(dg) + '%.', drip ? 'Dividends are used to buy more shares each year (reinvested), which raises later dividends.' : 'Dividends are taken as cash and not reinvested.', 'After ' + fmt(yrs) + ' years you have collected ' + usd(tot) + ' in dividends and the holdings are worth ' + usd(val) + '. Past dividends are not guaranteed, and companies can cut them.'];
    return { answers: ans, steps: steps };
  }

  function stockProfitCalc(v) {
    var sh = v.shares, buy = v.buy, sell = v.sell, fb = fzOpt(v.feeBuy), fs = fzOpt(v.feeSell);
    if (!fzOk(sh) || sh <= 0 || !fzOk(buy) || buy <= 0 || !fzOk(sell) || sell < 0) return err('Enter the number of shares, the buy price and the sell price.');
    if (fb < 0 || fs < 0) return err('Fees cannot be negative.');
    var cost = sh * buy + fb, proceeds = sh * sell - fs, pl = proceeds - cost, pc = pl / cost * 100, be = (cost + fs) / sh;
    var ans = [{ label: pl >= 0 ? 'Profit:' : 'Loss:', value: usd(Math.abs(pl)) }, { label: 'Return on investment:', value: fzPct(pc, 2) }, { label: 'Total cost:', value: usd(cost) }, { label: 'Total proceeds:', value: usd(proceeds) }, { label: 'Break-even sell price:', value: usd(be) + ' per share' }];
    var steps = ['Cost = shares × buy price + buy fee = ' + fmt(sh) + ' × ' + usd(buy) + ' + ' + usd(fb) + ' = ' + usd(cost) + '.', 'Proceeds = shares × sell price − sell fee = ' + fmt(sh) + ' × ' + usd(sell) + ' − ' + usd(fs) + ' = ' + usd(proceeds) + '.', 'Profit = ' + usd(proceeds) + ' − ' + usd(cost) + ' = ' + usd(pl) + '. Return = profit ÷ cost = ' + fzPct(pc, 2) + '.', 'Break-even price = (cost + sell fee) ÷ shares = ' + usd(be) + '. Taxes on gains are not included.'];
    return { answers: ans, steps: steps };
  }

  function stockAverageCalc(v) {
    var lines = fzParseLines(v.buys), cp = v.current, sh = 0, cost = 0, i;
    if (!lines.length) return err('Enter each purchase on its own line: shares, price.');
    for (i = 0; i < lines.length; i++) {
      var p = lines[i].split(','); if (p.length < 2) return err('Line ' + (i + 1) + ' needs two numbers separated by a comma: shares, price.');
      var s = fzNum(p[0]), pr = fzNum(p[1]);
      if (!fzOk(s) || s <= 0 || !fzOk(pr) || pr < 0) return err('Line ' + (i + 1) + ': enter shares above 0 and a price of 0 or more.');
      sh += s; cost += s * pr;
    }
    var avg = cost / sh, ans = [{ label: 'Average cost per share:', value: usd(avg) }, { label: 'Total shares:', value: fmt(sh) }, { label: 'Total invested:', value: usd(cost) }];
    var steps = ['Total shares = ' + fmt(sh) + '. Total invested = sum of shares × price for each purchase = ' + usd(cost) + '.', 'Average cost = total invested ÷ total shares = ' + usd(cost) + ' ÷ ' + fmt(sh) + ' = ' + usd(avg) + '.'];
    if (isNum(cp) && cp >= 0) { var val = sh * cp, pl = val - cost; ans.push({ label: 'Value at ' + usd(cp) + ':', value: usd(val) }); ans.push({ label: pl >= 0 ? 'Gain:' : 'Loss:', value: usd(Math.abs(pl)) + ' (' + fzPct(pl / cost * 100, 2) + ')' }); steps.push('At the current price of ' + usd(cp) + ', your shares are worth ' + usd(val) + ', a ' + (pl >= 0 ? 'gain' : 'loss') + ' of ' + usd(Math.abs(pl)) + '.'); }
    steps.push('Buying more at a lower price pulls your average cost down, and buying at a higher price pulls it up.');
    return { answers: ans, steps: steps };
  }

  function bondYieldCalc(v) {
    var face = v.face, cr = v.coupon, price = v.price, yrs = v.years, f = Number(v.freq) || 2;
    if (!fzOk(face) || face <= 0 || !fzOk(cr) || cr < 0 || !fzOk(price) || price <= 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the face value, coupon rate, current price and years to maturity.');
    var cpn = face * cr / 100, cy = cpn / price * 100, n = Math.round(yrs * f), c = cpn / f, lo = -0.99, hi = 5;
    function pv(r) { var s = 0; for (var k = 1; k <= n; k++) s += c / Math.pow(1 + r, k); return s + face / Math.pow(1 + r, n); }
    for (var i = 0; i < 200; i++) { var mid = (lo + hi) / 2; if (pv(mid) > price) lo = mid; else hi = mid; }
    var ytm = ((lo + hi) / 2) * f * 100, approx = (cpn + (face - price) / yrs) / ((face + price) / 2) * 100;
    var ans = [{ label: 'Yield to maturity (YTM):', value: fzPct(ytm, 3) }, { label: 'Current yield:', value: fzPct(cy, 3) }, { label: 'Annual coupon payment:', value: usd(cpn) }, { label: 'Approximate YTM (shortcut):', value: fzPct(approx, 3) }, { label: price < face ? 'Trading at a discount of:' : (price > face ? 'Trading at a premium of:' : 'Trading at:'), value: price === face ? 'par' : fzPct(Math.abs(price - face) / face * 100, 2) }];
    var steps = ['Coupon = ' + usd(face) + ' × ' + fmt(cr) + '% = ' + usd(cpn) + ' a year. Current yield = ' + usd(cpn) + ' ÷ ' + usd(price) + ' = ' + fzPct(cy, 3) + '.', 'YTM is the rate that makes the present value of all coupons plus the face value equal to the price of ' + usd(price) + '. There are ' + n + ' payments of ' + usd(c) + '.', 'Trying rates until the present value matches gives ' + fzPct(ytm, 3) + ' a year.', 'Shortcut estimate = (coupon + (face − price) ÷ years) ÷ ((face + price) ÷ 2) = ' + fzPct(approx, 3) + '.'];
    return { answers: ans, steps: steps };
  }

  function fzFlows(txt) {
    var parts = String(txt || '').split(/[\s,;]+/).filter(function (x) { return x.length; }), out = [];
    for (var i = 0; i < parts.length; i++) { var n = fzNum(parts[i]); if (!isFinite(n)) return null; out.push(n); }
    return out;
  }
  function irrCalc(v) {
    var fl = fzFlows(v.flows);
    if (!fl || fl.length < 2) return err('Enter at least two cash flows separated by commas or spaces. Use a negative number for money you put in.');
    if (fl.length > 60) return err('Please use 60 cash flows or fewer.');
    var hasNeg = fl.some(function (x) { return x < 0; }), hasPos = fl.some(function (x) { return x > 0; });
    if (!hasNeg || !hasPos) return err('You need at least one negative cash flow (money out) and one positive one (money in).');
    function npv(r) { var s = 0; for (var k = 0; k < fl.length; k++) s += fl[k] / Math.pow(1 + r, k); return s; }
    var lo = -0.9999, hi = 10, flo = npv(lo), fhi = npv(hi);
    if (flo * fhi > 0) { hi = 1000; fhi = npv(hi); if (flo * fhi > 0) return err('No single rate of return fits these cash flows.'); }
    for (var i = 0; i < 300; i++) { var mid = (lo + hi) / 2, fm = npv(mid); if ((fm > 0) === (flo > 0)) { lo = mid; flo = fm; } else hi = mid; }
    var irr = (lo + hi) / 2 * 100, net = fl.reduce(function (s, x) { return s + x; }, 0), out = fl.filter(function (x) { return x < 0; }).reduce(function (s, x) { return s + x; }, 0);
    var ans = [{ label: 'IRR per period:', value: fzPct(irr, 3) }, { label: 'Net cash flow (no discounting):', value: usd(net) }, { label: 'Number of periods:', value: String(fl.length - 1) }, { label: 'Money out:', value: usd(-out) }];
    var steps = ['Cash flows: ' + fl.map(function (x) { return usd(x); }).join(', ') + ' (period 0 to ' + (fl.length - 1) + ').', 'IRR is the rate r that makes NPV = 0, where NPV = Σ cash flow ÷ (1 + r)^period.', 'The calculator tries rates until the NPV is zero, and finds ' + fzPct(irr, 3) + ' per period.', 'If the periods are years, that is the annual return. If they are months, convert with (1 + r)^12 − 1 = ' + fzPct((Math.pow(1 + irr / 100, 12) - 1) * 100, 2) + ' a year.'];
    return { answers: ans, steps: steps };
  }

  function paybackCalc(v) {
    var inv = v.invest, cf = v.cash, g = fzOpt(v.growth), dr = fzOpt(v.discount);
    if (!fzOk(inv) || inv <= 0 || !fzOk(cf) || cf <= 0) return err('Enter the up-front cost and the first-year cash inflow, both above 0.');
    var cum = 0, dcum = 0, y = 0, pay = null, dpay = null, c = cf;
    while (y < 100 && (pay === null || (dr > 0 && dpay === null))) {
      var prev = cum, dprev = dcum; cum += c; dcum += c / Math.pow(1 + dr / 100, y + 1); y++;
      if (pay === null && cum >= inv) pay = y - 1 + (inv - prev) / c;
      if (dpay === null && dcum >= inv) dpay = y - 1 + (inv - dprev) / (c / Math.pow(1 + dr / 100, y));
      c *= 1 + g / 100;
    }
    if (pay === null) return err('The investment is not paid back within 100 years at those cash flows.');
    var ans = [{ label: 'Payback period:', value: fmt(Math.round(pay * 100) / 100) + ' years (' + fzYrMo(Math.round(pay * 12)) + ')' }];
    if (dr > 0) ans.push({ label: 'Discounted payback:', value: dpay === null ? 'More than 100 years' : fmt(Math.round(dpay * 100) / 100) + ' years' });
    ans.push({ label: 'Simple return per year:', value: fzPct(cf / inv * 100, 2) + ' of cost in year 1' });
    var steps = ['Add up the cash inflows year by year until they reach ' + usd(inv) + '. Year 1 brings ' + usd(cf) + ', growing ' + fmt(g) + '% a year.', 'The total passes the cost during year ' + Math.ceil(pay) + ', at about ' + fmt(Math.round(pay * 100) / 100) + ' years.'];
    if (dr > 0) steps.push('Discounted payback shrinks each year\'s cash by ' + fmt(dr) + '% a year first, so it takes longer: ' + (dpay === null ? 'over 100 years' : fmt(Math.round(dpay * 100) / 100) + ' years') + '.');
    steps.push('Payback tells you how fast you get your money back. It ignores what happens after that, so compare it with NPV or IRR for long projects.');
    return { answers: ans, steps: steps };
  }

  function realRateCalc(v) {
    var nom = v.nominal, inf = v.inflation, tax = fzOpt(v.tax);
    if (!fzOk(nom) || !fzOk(inf)) return err('Enter the nominal return and the inflation rate.');
    if (tax < 0 || tax >= 100) return err('Tax rate must be between 0 and 99.');
    var after = nom * (1 - tax / 100), real = ((1 + nom / 100) / (1 + inf / 100) - 1) * 100, realAT = ((1 + after / 100) / (1 + inf / 100) - 1) * 100, grow = 10000 * Math.pow(1 + real / 100, 10);
    var ans = [{ label: 'Real rate of return:', value: fzPct(real, 3) }, { label: 'Quick estimate (nominal − inflation):', value: fzPct(nom - inf, 3) }];
    if (tax > 0) ans.push({ label: 'Real return after ' + fmt(tax) + '% tax:', value: fzPct(realAT, 3) });
    ans.push({ label: '$10,000 grows in buying power to:', value: usd(grow) + ' in 10 years' });
    var steps = ['Real rate = (1 + nominal) ÷ (1 + inflation) − 1 = (1 + ' + fmt(nom / 100) + ') ÷ (1 + ' + fmt(inf / 100) + ') − 1 = ' + fzPct(real, 3) + '. This is the Fisher equation.', 'The shortcut nominal − inflation = ' + fzPct(nom - inf, 3) + ' is close when rates are small.'];
    if (tax > 0) steps.push('Tax first: ' + fmt(nom) + '% × (1 − ' + fmt(tax) + '%) = ' + fzPct(after, 3) + ', then adjust for inflation to get ' + fzPct(realAT, 3) + '.');
    steps.push('A real return of ' + fzPct(real, 2) + ' means $10,000 of buying power becomes ' + usd(grow) + ' in 10 years, measured in today\'s dollars.');
    return { answers: ans, steps: steps };
  }

  function lumpVsAnnuityCalc(v) {
    var lump = v.lump, pay = v.payment, yrs = v.years, rate = v.rate, begin = v.timing === 'begin';
    if (!fzOk(lump) || lump <= 0 || !fzOk(pay) || pay <= 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(rate) || rate < 0) return err('Enter the lump sum, the yearly payment, the number of years and the return you could earn.');
    var n = Math.round(yrs), r = rate / 100;
    function pvAt(rr) { var s = 0; for (var k = 1; k <= n; k++) s += pay / Math.pow(1 + rr, begin ? k - 1 : k); return s; }
    var pv = pvAt(r), nominal = pay * n, diff = pv - lump;
    var lo = 0, hi = 5; for (var i = 0; i < 200; i++) { var mid = (lo + hi) / 2; if (pvAt(mid) > lump) lo = mid; else hi = mid; }
    var be = (lo + hi) / 2 * 100, impossible = pvAt(0) < lump;
    var ans = [{ label: 'Worth today of the payments:', value: usd(pv) }, { label: 'Lump sum:', value: usd(lump) }, { label: 'Better choice at ' + fmt(rate) + '% return:', value: diff > 0 ? 'Annuity payments (by ' + usd(diff) + ' today)' : (diff < 0 ? 'Lump sum (by ' + usd(-diff) + ' today)' : 'Equal') }, { label: 'Total of all payments:', value: usd(nominal) }, { label: 'Break-even return:', value: impossible ? 'None. Payments total less than the lump sum.' : fzPct(be, 3) }];
    var steps = ['Value each payment in today\'s dollars: payment ÷ (1 + ' + fmt(rate) + '%)^year, and add them up. ' + n + ' payments of ' + usd(pay) + ' are worth ' + usd(pv) + ' today' + (begin ? ' (paid at the start of each year)' : ' (paid at the end of each year)') + '.', 'Compare with the lump sum of ' + usd(lump) + ': difference = ' + usd(diff) + '.', impossible ? 'Even with no growth, the payments add up to less than the lump sum, so the lump sum wins on any return.' : 'At a return of about ' + fzPct(be, 3) + ' the two choices are worth the same. If you can reliably earn more than that, take the lump sum. If you can earn less, the payments win.', 'Also think about taxes, how long you expect to live, inflation (fixed payments lose buying power) and whether you can handle a large sum.'];
    return { answers: ans, steps: steps };
  }

  function collegeCalc(v) {
    var age = v.age, start = v.startAge, cost = v.cost, infl = v.inflation, yrsC = v.years, saved = fzOpt(v.saved), rate = v.rate;
    if (!fzOk(age) || age < 0 || !fzOk(start) || start <= age || !fzOk(cost) || cost <= 0 || !fzOk(infl) || !fzOk(yrsC) || yrsC <= 0 || !fzOk(rate)) return err('Enter the child\'s age, the age they start college (older than now), yearly cost today, inflation, years of college and an expected return.');
    if (saved < 0) return err('Savings cannot be negative.');
    var yrs = start - age, total = 0, need = 0, k;
    for (k = 0; k < yrsC; k++) { var c = cost * Math.pow(1 + infl / 100, yrs + k); total += c; need += c / Math.pow(1 + rate / 100, k); }
    var have = saved * Math.pow(1 + rate / 100, yrs), gap = need - have, a = fzFV(0, 1, rate, yrs, 12), mo = gap > 0 ? gap / a : 0;
    var ans = [{ label: 'Save each month:', value: usd(mo) }, { label: 'Total college cost (future dollars):', value: usd(total) }, { label: 'Yearly cost in the first year of college:', value: usd(cost * Math.pow(1 + infl / 100, yrs)) }, { label: 'Fund needed on day one of college:', value: usd(need) }, { label: 'Your savings by then:', value: usd(have) }];
    var steps = ['Years until college: ' + yrs + '. The first year costs ' + usd(cost) + ' × (1 + ' + fmt(infl) + '%)^' + yrs + ' = ' + usd(cost * Math.pow(1 + infl / 100, yrs)) + ', and each later year costs more.', 'All ' + yrsC + ' years total ' + usd(total) + '. Because money left in the account keeps growing at ' + fmt(rate) + '%, you need ' + usd(need) + ' on the first day.', 'Your current savings grow to ' + usd(have) + '. The gap is ' + usd(Math.max(gap, 0)) + '.', gap > 0 ? 'Monthly deposit = ' + usd(gap) + ' ÷ ' + fmt(Math.round(a * 1000) / 1000) + ' = ' + usd(mo) + '.' : 'Your savings already cover the projected cost.'];
    return { answers: ans, steps: steps };
  }

  function latteCalc(v) {
    var c = v.cost, per = v.perWeek, yrs = v.years, rate = fzOpt(v.rate);
    if (!fzOk(c) || c <= 0 || !fzOk(per) || per <= 0 || per > 100 || !fzOk(yrs) || yrs <= 0) return err('Enter what each purchase costs, how many times a week you buy it, and the number of years.');
    var yr = c * per * 52, mo = yr / 12, fv = fzFV(0, mo, rate, yrs, 12), spent = yr * yrs;
    var ans = [{ label: 'Spent per year:', value: usd(yr) }, { label: 'Spent per month:', value: usd(mo) }, { label: 'Spent over ' + fmt(yrs) + ' years:', value: usd(spent) }, { label: 'If invested at ' + fmt(rate) + '% instead:', value: usd(fv) }, { label: 'Growth you would earn:', value: usd(fv - spent) }];
    var steps = ['Per year = ' + usd(c) + ' × ' + fmt(per) + ' times a week × 52 weeks = ' + usd(yr) + '. That is ' + usd(mo) + ' a month.', 'Over ' + fmt(yrs) + ' years you spend ' + usd(spent) + '.', 'Invest the same ' + usd(mo) + ' each month at ' + fmt(rate) + '% a year and it grows to ' + usd(fv) + '.', 'This is not a rule that you must give up small pleasures. It shows what a small habit costs over time so you can decide if it is worth it.'];
    return { answers: ans, steps: steps };
  }

  function subscriptionCalc(v) {
    var lines = fzParseLines(v.subs), rate = fzOpt(v.rate), items = [], i;
    if (!lines.length) return err('Enter each subscription on its own line: name, monthly cost.');
    for (i = 0; i < lines.length; i++) {
      var p = lines[i].split(','); if (p.length < 2) return err('Line ' + (i + 1) + ' needs a name and a monthly cost separated by a comma.');
      var amt = fzNum(p[p.length - 1]); if (!fzOk(amt) || amt < 0) return err('Line ' + (i + 1) + ': enter the monthly cost as a number.');
      items.push({ name: p.slice(0, -1).join(',').trim() || ('Item ' + (i + 1)), amt: amt });
    }
    var mo = items.reduce(function (s, x) { return s + x.amt; }, 0), top = items.slice().sort(function (a, b) { return b.amt - a.amt; })[0], fv10 = fzFV(0, mo, rate, 10, 12);
    var ans = [{ label: 'Total per month:', value: usd(mo) }, { label: 'Total per year:', value: usd(mo * 12) }, { label: 'Over 5 years:', value: usd(mo * 60) }, { label: 'Over 10 years:', value: usd(mo * 120) }, { label: 'Largest subscription:', value: top.name + ' (' + usd(top.amt) + ' a month, ' + usd(top.amt * 12) + ' a year)' }];
    if (rate > 0) ans.push({ label: 'If invested for 10 years at ' + fmt(rate) + '%:', value: usd(fv10) });
    var steps = [items.length + ' subscriptions add up to ' + usd(mo) + ' a month: ' + items.map(function (x) { return x.name + ' ' + usd(x.amt); }).join(', ') + '.', 'Per year = ' + usd(mo) + ' × 12 = ' + usd(mo * 12) + '. Over 10 years that is ' + usd(mo * 120) + '.', 'Annual plans billed once a year: divide the price by 12 to get the monthly cost to enter here.'];
    return { answers: ans, steps: steps };
  }

  function investFeeCalc(v) {
    var bal = fzOpt(v.balance), mo = fzOpt(v.monthly), rate = v.rate, fa = v.feeA, fb = v.feeB, yrs = v.years;
    if (!fzOk(rate) || !fzOk(fa) || fa < 0 || !fzOk(fb) || fb < 0 || !fzOk(yrs) || yrs <= 0) return err('Enter the expected return, two fee percentages and the number of years.');
    if (bal < 0 || mo < 0 || (bal === 0 && mo === 0)) return err('Enter a starting balance, a monthly contribution, or both.');
    var A = fzFV(bal, mo, rate - fa, yrs, 12), B = fzFV(bal, mo, rate - fb, yrs, 12), none = fzFV(bal, mo, rate, yrs, 12), diff = Math.abs(A - B);
    var ans = [{ label: 'With ' + fmt(fa) + '% fees:', value: usd(A) }, { label: 'With ' + fmt(fb) + '% fees:', value: usd(B) }, { label: 'Difference:', value: usd(diff) + ' (' + fzPct(diff / Math.max(A, B) * 100, 1) + ' of the larger balance)' }, { label: 'With no fees at all:', value: usd(none) }, { label: 'Lost to ' + fmt(Math.max(fa, fb)) + '% fees:', value: usd(none - Math.min(A, B)) }];
    var steps = ['Fees come out of your return every year, so the growth rate is the return minus the fee: ' + fmt(rate) + '% − ' + fmt(fa) + '% = ' + fmt(Math.round((rate - fa) * 1000) / 1000) + '% and ' + fmt(rate) + '% − ' + fmt(fb) + '% = ' + fmt(Math.round((rate - fb) * 1000) / 1000) + '%.', 'Growing ' + usd(bal) + ' plus ' + usd(mo) + ' a month for ' + fmt(yrs) + ' years gives ' + usd(A) + ' and ' + usd(B) + '.', 'The gap of ' + usd(diff) + ' comes from the fee difference of ' + fmt(Math.round(Math.abs(fa - fb) * 1000) / 1000) + ' percentage points, compounding for ' + fmt(yrs) + ' years.', 'Funds list an expense ratio. Advisors may add their own fee on top, so add them together.'];
    return { answers: ans, steps: steps };
  }

  /* ================= Batch 3: income, tax, everyday money, business ================= */
  var FZ_FED = {
    single: { b: [[0, 0.10], [12400, 0.12], [50400, 0.22], [105700, 0.24], [201775, 0.32], [256225, 0.35], [640600, 0.37]], sd: 16100, med: 200000, ltcg: [49450, 545500], name: 'single' },
    mfj: { b: [[0, 0.10], [24800, 0.12], [100800, 0.22], [211400, 0.24], [403550, 0.32], [512450, 0.35], [768700, 0.37]], sd: 32200, med: 250000, ltcg: [98900, 613700], name: 'married filing jointly' }
  };
  var FZ_SSBASE = 184500;
  function fzFedTax(taxable, st) {
    var cfg = FZ_FED[st] || FZ_FED.single, b = cfg.b, tax = 0, rows = [], top = 0.10, next = null, i;
    for (i = 0; i < b.length; i++) {
      var lo = b[i][0], hi = i + 1 < b.length ? b[i + 1][0] : Infinity;
      if (taxable > lo) { var amt = Math.min(taxable, hi) - lo; tax += amt * b[i][1]; rows.push({ rate: b[i][1], amt: amt, tax: amt * b[i][1] }); top = b[i][1]; next = hi === Infinity ? null : hi; }
    }
    return { tax: tax, rows: rows, marginal: top, next: next };
  }

  function paycheckCalc(v) {
    var pay = v.pay, type = v.type, hrs = fzOpt(v.hours, 40), freq = Number(v.freq), st = v.status, pre = fzOpt(v.pretax), health = fzOpt(v.health), sp = fzOpt(v.state);
    if (!fzOk(pay) || pay <= 0 || !isFinite(freq) || freq <= 0) return err('Enter your pay and choose how often you are paid.');
    if (type === 'hourly' && (!fzOk(hrs) || hrs <= 0 || hrs > 100)) return err('Enter the hours you work each week (1 to 100).');
    if (pre < 0 || pre > 100 || health < 0 || sp < 0 || sp > 30) return err('Check the deduction and tax percentages.');
    var cfg = FZ_FED[st] || FZ_FED.single, gross = type === 'hourly' ? pay * hrs * 52 : pay, k401 = gross * pre / 100, hAnn = health * freq;
    var taxable = Math.max(0, gross - k401 - hAnn - cfg.sd), fed = fzFedTax(taxable, st).tax, fw = Math.max(0, gross - hAnn);
    var ss = 0.062 * Math.min(fw, FZ_SSBASE), med = 0.0145 * fw + 0.009 * Math.max(0, fw - cfg.med), state = sp / 100 * Math.max(0, gross - k401 - hAnn);
    var net = gross - k401 - hAnn - fed - ss - med - state, tax = fed + ss + med + state;
    var ans = [{ label: 'Take-home pay per paycheck:', value: usd(net / freq) }, { label: 'Take-home pay per year:', value: usd(net) }, { label: 'Gross pay per paycheck:', value: usd(gross / freq) }, { label: 'Federal income tax per paycheck:', value: usd(fed / freq) }, { label: 'Social Security + Medicare per paycheck:', value: usd((ss + med) / freq) }, { label: 'State tax per paycheck:', value: usd(state / freq) }, { label: 'Retirement + health per paycheck:', value: usd((k401 + hAnn) / freq) }, { label: 'Total tax as share of gross:', value: fzPct(tax / gross * 100, 1) }];
    var steps = ['Gross yearly pay = ' + usd(gross) + (type === 'hourly' ? ' (' + usd(pay) + ' × ' + fmt(hrs) + ' hours × 52 weeks)' : '') + '.', 'Pre-tax deductions: retirement ' + usd(k401) + ' and health ' + usd(hAnn) + ' a year.', 'Federal taxable income = gross − pre-tax deductions − standard deduction (' + usd(cfg.sd) + ') = ' + usd(taxable) + '. Using the 2026 ' + cfg.name + ' brackets, federal tax = ' + usd(fed) + '.', 'Social Security = 6.2% of pay up to ' + usd(FZ_SSBASE) + ' = ' + usd(ss) + '. Medicare = 1.45% = ' + usd(med) + '. Retirement contributions are still subject to these taxes.', 'State tax at ' + fmt(sp) + '% = ' + usd(state) + '.', 'Take-home = gross − deductions − taxes = ' + usd(net) + ' a year, or ' + usd(net / freq) + ' per paycheck. Your employer\'s withholding may differ a little because of your W-4 and credits.'];
    return { answers: ans, steps: steps };
  }

  function salaryFromAnnual(v) {
    var s = v.salary, hrs = v.hours, wks = v.weeks;
    if (!fzOk(s) || s <= 0 || !fzOk(hrs) || hrs <= 0 || hrs > 100 || !fzOk(wks) || wks <= 0 || wks > 52) return err('Enter a yearly salary, hours per week (1 to 100) and paid weeks per year (1 to 52).');
    var h = s / (hrs * wks);
    var ans = [{ label: 'Hourly pay:', value: usd(h) }, { label: 'Monthly:', value: usd(s / 12) }, { label: 'Semi-monthly (24 paychecks):', value: usd(s / 24) }, { label: 'Biweekly (26 paychecks):', value: usd(s / 26) }, { label: 'Weekly:', value: usd(s / 52) }, { label: 'Daily (5-day week):', value: usd(s / 52 / 5) }];
    var steps = ['Hours worked in a year = ' + fmt(hrs) + ' × ' + fmt(wks) + ' = ' + fmt(hrs * wks) + '.', 'Hourly = yearly ÷ hours = ' + usd(s) + ' ÷ ' + fmt(hrs * wks) + ' = ' + usd(h) + '.', 'Monthly = yearly ÷ 12 = ' + usd(s / 12) + '. Biweekly = yearly ÷ 26 = ' + usd(s / 26) + '. Weekly = yearly ÷ 52 = ' + usd(s / 52) + '.', 'All amounts are before tax.'];
    return { answers: ans, steps: steps };
  }
  function salaryFromHourly(v) {
    var h = v.hourly, hrs = v.hours, wks = v.weeks;
    if (!fzOk(h) || h <= 0 || !fzOk(hrs) || hrs <= 0 || hrs > 100 || !fzOk(wks) || wks <= 0 || wks > 52) return err('Enter an hourly rate, hours per week (1 to 100) and paid weeks per year (1 to 52).');
    var annual = h * hrs * wks;
    var ans = [{ label: 'Yearly salary:', value: usd(annual) }, { label: 'Monthly:', value: usd(annual / 12) }, { label: 'Semi-monthly (24 paychecks):', value: usd(annual / 24) }, { label: 'Biweekly (26 paychecks):', value: usd(annual / 26) }, { label: 'Weekly:', value: usd(h * hrs) }, { label: 'Daily (5-day week):', value: usd(h * hrs / 5) }];
    var steps = ['Yearly = hourly × hours per week × weeks = ' + usd(h) + ' × ' + fmt(hrs) + ' × ' + fmt(wks) + ' = ' + usd(annual) + '.', 'Monthly = yearly ÷ 12 = ' + usd(annual / 12) + '. Biweekly = yearly ÷ 26 = ' + usd(annual / 26) + '.', 'Weekly = ' + usd(h) + ' × ' + fmt(hrs) + ' = ' + usd(h * hrs) + '. All amounts are before tax.'];
    return { answers: ans, steps: steps };
  }

  function overtimeCalc(v) {
    var rate = v.rate, reg = v.regular, ot = v.overtime, m = Number(v.mult) || 1.5;
    if (!fzOk(rate) || rate <= 0 || !fzOk(reg) || reg < 0 || !fzOk(ot) || ot < 0) return err('Enter the hourly rate, regular hours and overtime hours.');
    var otr = rate * m, regPay = rate * reg, otPay = otr * ot, tot = regPay + otPay, hrs = reg + ot;
    var ans = [{ label: 'Total pay for the week:', value: usd(tot) }, { label: 'Overtime rate:', value: usd(otr) + ' an hour' }, { label: 'Regular pay:', value: usd(regPay) }, { label: 'Overtime pay:', value: usd(otPay) }, { label: 'Average hourly pay:', value: hrs > 0 ? usd(tot / hrs) : '$0.00' }, { label: 'Same week for a year:', value: usd(tot * 52) }];
    var steps = ['Overtime rate = ' + usd(rate) + ' × ' + fmt(m) + ' = ' + usd(otr) + '.', 'Regular pay = ' + fmt(reg) + ' × ' + usd(rate) + ' = ' + usd(regPay) + '. Overtime pay = ' + fmt(ot) + ' × ' + usd(otr) + ' = ' + usd(otPay) + '.', 'Total = ' + usd(regPay) + ' + ' + usd(otPay) + ' = ' + usd(tot) + ' before tax.', 'Under the federal Fair Labor Standards Act, most hourly workers must get 1.5 times their regular rate for hours over 40 in a workweek. Some states add daily overtime or double time.'];
    return { answers: ans, steps: steps };
  }

  function fzRaiseAns(cur, nw) {
    return [{ label: 'New salary:', value: usd(nw) }, { label: 'Increase per year:', value: usd(nw - cur) }, { label: 'Increase per month:', value: usd((nw - cur) / 12) }, { label: 'Increase per biweekly check:', value: usd((nw - cur) / 26) }, { label: 'New hourly equivalent (2,080 hours):', value: usd(nw / 2080) }];
  }
  function raiseFromPct(v) {
    var cur = v.current, p = v.pct;
    if (!fzOk(cur) || cur <= 0 || !fzOk(p)) return err('Enter your current yearly pay and the raise percent.');
    var nw = cur * (1 + p / 100), ans = fzRaiseAns(cur, nw);
    var steps = ['New pay = current × (1 + raise ÷ 100) = ' + usd(cur) + ' × ' + fmt(1 + p / 100) + ' = ' + usd(nw) + '.', 'Increase = ' + usd(nw) + ' − ' + usd(cur) + ' = ' + usd(nw - cur) + ' a year.', 'Hourly equivalent = ' + usd(nw) + ' ÷ 2,080 = ' + usd(nw / 2080) + ' (40 hours × 52 weeks).', 'These are before-tax amounts. Take-home pay rises by less because part of the raise is taxed.'];
    return { answers: ans, steps: steps };
  }
  function raiseFromNew(v) {
    var cur = v.current, nw = v.newpay;
    if (!fzOk(cur) || cur <= 0 || !fzOk(nw) || nw <= 0) return err('Enter your current pay and the new pay, both above 0.');
    var p = (nw - cur) / cur * 100, ans = [{ label: 'Raise percent:', value: fzPct(p, 2) }].concat(fzRaiseAns(cur, nw).slice(1));
    var steps = ['Raise percent = (new − current) ÷ current × 100 = (' + usd(nw) + ' − ' + usd(cur) + ') ÷ ' + usd(cur) + ' × 100 = ' + fzPct(p, 2) + '.', 'Increase = ' + usd(nw - cur) + ' a year, or ' + usd((nw - cur) / 12) + ' a month.', 'A raise that is smaller than inflation is a cut in buying power. Compare the percent with the current inflation rate.'];
    return { answers: ans, steps: steps };
  }

  function bonusTaxCalc(v) {
    var b = v.bonus, fed = fzOpt(v.fed, 22), st = fzOpt(v.state), fica = v.fica !== 'no';
    if (!fzOk(b) || b <= 0) return err('Enter the bonus amount.');
    if (fed < 0 || fed > 50 || st < 0 || st > 30) return err('Check the tax percentages.');
    var f = b * fed / 100, fc = fica ? b * 0.0765 : 0, s = b * st / 100, tot = f + fc + s, net = b - tot;
    var ans = [{ label: 'Bonus you take home:', value: usd(net) }, { label: 'Federal withholding (' + fmt(fed) + '%):', value: usd(f) }, { label: 'Social Security + Medicare (7.65%):', value: usd(fc) }, { label: 'State tax (' + fmt(st) + '%):', value: usd(s) }, { label: 'Total withheld:', value: usd(tot) + ' (' + fzPct(tot / b * 100, 1) + ')' }];
    var steps = ['Employers usually withhold federal income tax on bonuses at a flat supplemental rate of 22% (37% on the part of supplemental pay over $1 million in a year).', 'Federal = ' + usd(b) + ' × ' + fmt(fed) + '% = ' + usd(f) + '.', fica ? 'Social Security (6.2%) and Medicare (1.45%) = ' + usd(b) + ' × 7.65% = ' + usd(fc) + '. Social Security stops once your pay for the year passes ' + usd(FZ_SSBASE) + '.' : 'FICA is turned off in this estimate.', 'State = ' + usd(b) + ' × ' + fmt(st) + '% = ' + usd(s) + '.', 'Take-home = ' + usd(b) + ' − ' + usd(tot) + ' = ' + usd(net) + '. Withholding is not your final tax. Your real tax is settled on your return, and a bonus is taxed as normal income at your bracket.'];
    return { answers: ans, steps: steps };
  }

  function commissionFlat(v) {
    var sales = v.sales, r = v.rate, base = fzOpt(v.base);
    if (!fzOk(sales) || sales < 0 || !fzOk(r) || r < 0) return err('Enter your sales and the commission rate.');
    var c = sales * r / 100, tot = c + base;
    var ans = [{ label: 'Commission earned:', value: usd(c) }, { label: 'Total pay (with base):', value: usd(tot) }, { label: 'Commission share of pay:', value: tot > 0 ? fzPct(c / tot * 100, 1) : '0%' }];
    var steps = ['Commission = sales × rate = ' + usd(sales) + ' × ' + fmt(r) + '% = ' + usd(c) + '.', 'Total pay = commission + base pay = ' + usd(c) + ' + ' + usd(base) + ' = ' + usd(tot) + '.', 'To find the sales needed for a pay goal, subtract base pay from the goal and divide by the rate.'];
    return { answers: ans, steps: steps };
  }
  function commissionTiered(v) {
    var sales = v.sales, lim = v.limit, r1 = v.rate1, r2 = v.rate2, base = fzOpt(v.base);
    if (!fzOk(sales) || sales < 0 || !fzOk(lim) || lim < 0 || !fzOk(r1) || r1 < 0 || !fzOk(r2) || r2 < 0) return err('Enter your sales, the tier limit and both commission rates.');
    var a = Math.min(sales, lim), b = Math.max(0, sales - lim), c1 = a * r1 / 100, c2 = b * r2 / 100, c = c1 + c2;
    var ans = [{ label: 'Commission earned:', value: usd(c) }, { label: 'Tier 1 commission:', value: usd(c1) }, { label: 'Tier 2 commission:', value: usd(c2) }, { label: 'Total pay (with base):', value: usd(c + base) }, { label: 'Effective commission rate:', value: sales > 0 ? fzPct(c / sales * 100, 2) : '0%' }];
    var steps = ['The first ' + usd(lim) + ' of sales earns ' + fmt(r1) + '%: ' + usd(a) + ' × ' + fmt(r1) + '% = ' + usd(c1) + '.', 'Sales above that earn ' + fmt(r2) + '%: ' + usd(b) + ' × ' + fmt(r2) + '% = ' + usd(c2) + '.', 'Total commission = ' + usd(c) + '. Add base pay of ' + usd(base) + ' to get ' + usd(c + base) + '.'];
    return { answers: ans, steps: steps };
  }

  function selfEmploymentCalc(v) {
    var p = v.profit, fp = fzOpt(v.fed, 12), sp = fzOpt(v.state);
    if (!fzOk(p) || p <= 0) return err('Enter your net self-employment profit for the year.');
    if (fp < 0 || fp > 50 || sp < 0 || sp > 20) return err('Check the tax percentages.');
    var se = p * 0.9235;
    if (se < 400) return { answers: [{ label: 'Self-employment tax:', value: '$0.00 (net earnings under $400)' }], steps: ['Self-employment tax applies when net earnings from self-employment are $400 or more. Yours are ' + usd(se) + ' after the 92.35% adjustment.'] };
    var ss = 0.124 * Math.min(se, FZ_SSBASE), md = 0.029 * se, tax = ss + md, half = tax / 2, inc = Math.max(0, p - half) * fp / 100, st = Math.max(0, p - half) * sp / 100, total = tax + inc + st;
    var ans = [{ label: 'Self-employment tax:', value: usd(tax) }, { label: 'Deductible half of SE tax:', value: usd(half) }, { label: 'Suggested set-aside per quarter:', value: usd(total / 4) }, { label: 'Total to set aside this year:', value: usd(total) + ' (' + fzPct(total / p * 100, 1) + ' of profit)' }, { label: 'Social Security part:', value: usd(ss) }, { label: 'Medicare part:', value: usd(md) }];
    var steps = ['Net earnings = profit × 92.35% = ' + usd(p) + ' × 0.9235 = ' + usd(se) + '.', 'Social Security = 12.4% × earnings up to ' + usd(FZ_SSBASE) + ' = ' + usd(ss) + '. Medicare = 2.9% × earnings = ' + usd(md) + '. Total SE tax = ' + usd(tax) + '.', 'You can deduct half of SE tax (' + usd(half) + ') when figuring income tax.', 'Income tax estimate = (' + usd(p) + ' − ' + usd(half) + ') × ' + fmt(fp) + '% = ' + usd(inc) + '. State tax at ' + fmt(sp) + '% = ' + usd(st) + '.', 'Set aside ' + usd(total) + ' for the year, or ' + usd(total / 4) + ' per quarter. Estimated payments are due in April, June, September and January. A 0.9% extra Medicare tax applies to high earners and is not included.'];
    return { answers: ans, steps: steps };
  }

  function freelanceRateCalc(v) {
    var tgt = v.target, exp = fzOpt(v.expenses), tax = fzOpt(v.tax, 25), hrs = v.hours, off = fzOpt(v.weeksOff);
    if (!fzOk(tgt) || tgt <= 0 || !fzOk(hrs) || hrs <= 0 || hrs > 80) return err('Enter the take-home pay you want and the billable hours per week (1 to 80).');
    if (exp < 0 || tax < 0 || tax >= 90 || off < 0 || off >= 52) return err('Check the expenses, tax rate and weeks off.');
    var gross = tgt / (1 - tax / 100), rev = gross + exp, wks = 52 - off, bh = hrs * wks, rate = rev / bh;
    var ans = [{ label: 'Hourly rate to charge:', value: usd(rate) }, { label: 'Yearly revenue needed:', value: usd(rev) }, { label: 'Monthly revenue needed:', value: usd(rev / 12) }, { label: 'Billable hours per year:', value: fmt(bh) }, { label: 'Day rate (8 billable hours):', value: usd(rate * 8) }];
    var steps = ['Pre-tax profit needed = take-home ÷ (1 − tax rate) = ' + usd(tgt) + ' ÷ ' + fmt(1 - tax / 100) + ' = ' + usd(gross) + '.', 'Add business expenses of ' + usd(exp) + ' to get revenue of ' + usd(rev) + '.', 'Billable hours = ' + fmt(hrs) + ' hours × ' + fmt(wks) + ' working weeks = ' + fmt(bh) + '. Only count hours you can actually bill, not time spent on admin and finding clients.', 'Rate = ' + usd(rev) + ' ÷ ' + fmt(bh) + ' = ' + usd(rate) + ' an hour.'];
    return { answers: ans, steps: steps };
  }

  function mileageCalc(v) {
    var miles = v.miles, rate = Number(v.rate), tax = fzOpt(v.tax, 22);
    if (!fzOk(miles) || miles <= 0 || !isFinite(rate) || rate <= 0) return err('Enter the miles driven and choose a rate.');
    if (tax < 0 || tax > 50) return err('Enter a tax rate between 0 and 50.');
    var amt = miles * rate / 100, save = amt * tax / 100;
    var ans = [{ label: 'Mileage reimbursement or deduction:', value: usd(amt) }, { label: 'Rate used:', value: fmt(rate) + ' cents per mile' }, { label: 'Tax savings if deducted at ' + fmt(tax) + '%:', value: usd(save) }, { label: 'Average per month (if over a year):', value: usd(amt / 12) }];
    var steps = ['Amount = miles × rate = ' + fmt(miles) + ' × $' + fmt(rate / 100) + ' = ' + usd(amt) + '.', 'The IRS 2026 standard rates are 72.5 cents (business, January to June) and 76 cents (business, July to December), 20.5 cents then 23.5 cents (medical, and certain military moves) and 14 cents (charity). Use the rate for the dates you drove.', 'If you can deduct it, the tax savings are about ' + usd(amt) + ' × ' + fmt(tax) + '% = ' + usd(save) + '. Commuting miles do not count as business miles.', 'Keep a log of the date, miles and purpose of each trip.'];
    return { answers: ans, steps: steps };
  }

  function taxBracketCalc(v) {
    var inc = v.income, st = v.status, ded = v.deduction, cfg = FZ_FED[st] || FZ_FED.single;
    if (!fzOk(inc) || inc < 0) return err('Enter your yearly income.');
    var d = isNum(ded) && ded >= 0 ? ded : cfg.sd, taxable = Math.max(0, inc - d), r = fzFedTax(taxable, st);
    var eff = inc > 0 ? r.tax / inc * 100 : 0, effT = taxable > 0 ? r.tax / taxable * 100 : 0;
    var ans = [{ label: 'Federal tax bracket (marginal rate):', value: fzPct(r.marginal * 100, 0) }, { label: 'Estimated federal income tax:', value: usd(r.tax) }, { label: 'Taxable income:', value: usd(taxable) }, { label: 'Effective rate on total income:', value: fzPct(eff, 2) }, { label: 'Next bracket starts at taxable income of:', value: r.next === null ? 'None, you are in the top bracket' : usd(r.next) + ' (' + usd(r.next - taxable) + ' away)' }];
    var steps = ['Taxable income = ' + usd(inc) + ' − ' + usd(d) + (isNum(ded) && ded >= 0 ? ' deductions' : ' standard deduction (2026, ' + cfg.name + ')') + ' = ' + usd(taxable) + '.'];
    r.rows.forEach(function (x) { steps.push(fzPct(x.rate * 100, 0) + ' bracket: ' + usd(x.amt) + ' × ' + fzPct(x.rate * 100, 0) + ' = ' + usd(x.tax) + '.'); });
    steps.push('Total tax = ' + usd(r.tax) + '. Your marginal rate is ' + fzPct(r.marginal * 100, 0) + ', which applies only to income above the start of that bracket. The effective rate on taxable income is ' + fzPct(effT, 2) + '.');
    steps.push('This uses 2026 federal ordinary-income brackets. It does not include credits, other taxes, or state tax.');
    return { answers: ans, steps: steps };
  }

  function capitalGainsCalc(v) {
    var buy = v.buy, sell = v.sell, fees = fzOpt(v.fees), term = v.term, other = fzOpt(v.income), st = v.status, cfg = FZ_FED[st] || FZ_FED.single;
    if (!fzOk(buy) || buy < 0 || !fzOk(sell) || sell < 0) return err('Enter what you paid and what you sold for.');
    if (fees < 0 || other < 0) return err('Fees and income cannot be negative.');
    var gain = sell - buy - fees;
    if (gain <= 0) return { answers: [{ label: 'Result:', value: gain === 0 ? 'No gain, no tax' : 'Capital loss of ' + usd(-gain) }, { label: 'Tax owed:', value: '$0.00' }], steps: ['Gain = ' + usd(sell) + ' − ' + usd(buy) + ' − ' + usd(fees) + ' = ' + usd(gain) + '.', 'A loss can offset other capital gains, and up to $3,000 a year of losses can offset ordinary income. Extra losses carry forward.'] };
    var tax = 0, parts = [], steps;
    if (term === 'short') {
      var a = fzFedTax(other + gain, st).tax, b = fzFedTax(other, st).tax; tax = a - b;
      steps = ['Held a year or less, so the gain is taxed as ordinary income. Gain = ' + usd(sell) + ' − ' + usd(buy) + ' − ' + usd(fees) + ' = ' + usd(gain) + '.', 'Adding the gain on top of ' + usd(other) + ' of other taxable income raises federal tax from ' + usd(b) + ' to ' + usd(a) + ', so the tax on the gain is ' + usd(tax) + '.'];
    } else {
      var t0 = cfg.ltcg[0], t15 = cfg.ltcg[1], at0 = Math.max(0, Math.min(gain, t0 - other)), room15 = Math.max(0, t15 - Math.max(other, t0)), at15 = Math.min(gain - at0, room15), at20 = gain - at0 - at15;
      tax = at15 * 0.15 + at20 * 0.20;
      steps = ['Held more than a year, so long-term rates apply. Gain = ' + usd(sell) + ' − ' + usd(buy) + ' − ' + usd(fees) + ' = ' + usd(gain) + '.', '2026 thresholds (' + cfg.name + '): 0% up to ' + usd(t0) + ' of taxable income, 15% up to ' + usd(t15) + ', 20% above. Your other taxable income is ' + usd(other) + ', and the gain sits on top of it.', usd(at0) + ' of the gain is taxed at 0%, ' + usd(at15) + ' at 15% and ' + usd(at20) + ' at 20%, so tax = ' + usd(tax) + '.'];
    }
    steps.push('Not included: the 3.8% net investment income tax for high earners, state tax, and special rates for collectibles and depreciation recapture.');
    var ans = [{ label: 'Estimated federal tax on the gain:', value: usd(tax) }, { label: 'Capital gain:', value: usd(gain) }, { label: 'Money left after tax:', value: usd(sell - fees - tax) }, { label: 'Effective tax rate on the gain:', value: fzPct(tax / gain * 100, 1) }, { label: 'Holding period:', value: term === 'short' ? 'Short-term (a year or less)' : 'Long-term (more than a year)' }];
    return { answers: ans, steps: steps };
  }

  /* ---------- everyday money ---------- */
  function unitPriceCalc(v) {
    var lines = fzParseLines(v.items), items = [], i;
    if (lines.length < 2) return err('Enter at least two products to compare, one per line: name, price, quantity.');
    if (lines.length > 10) return err('Please compare 10 products or fewer.');
    for (i = 0; i < lines.length; i++) {
      var p = lines[i].split(','); if (p.length < 3) return err('Line ' + (i + 1) + ' needs three parts: name, price, quantity.');
      var pr = fzNum(p[p.length - 2]), q = fzNum(p[p.length - 1]);
      if (!fzOk(pr) || pr < 0 || !fzOk(q) || q <= 0) return err('Line ' + (i + 1) + ': enter a price of 0 or more and a quantity above 0.');
      items.push({ name: p.slice(0, -2).join(',').trim() || ('Item ' + (i + 1)), price: pr, qty: q, unit: pr / q });
    }
    var sorted = items.slice().sort(function (a, b) { return a.unit - b.unit; }), best = sorted[0], worst = sorted[sorted.length - 1], pct = worst.unit > 0 ? (1 - best.unit / worst.unit) * 100 : 0;
    var ans = [{ label: 'Best value:', value: best.name + ' at $' + fmt(Math.round(best.unit * 10000) / 10000) + ' per unit' }];
    items.forEach(function (x) { ans.push({ label: x.name + ':', value: '$' + fmt(Math.round(x.unit * 10000) / 10000) + ' per unit' }); });
    ans.push({ label: 'Savings, best vs most expensive:', value: fzPct(pct, 1) + ' less per unit' });
    var steps = ['Unit price = price ÷ quantity. Use the same unit for every product (ounces, sheets, pounds).'];
    items.forEach(function (x) { steps.push(x.name + ': ' + usd(x.price) + ' ÷ ' + fmt(x.qty) + ' = $' + fmt(Math.round(x.unit * 10000) / 10000) + ' per unit.'); });
    steps.push('The lowest unit price is ' + best.name + '. A bigger package is not always cheaper per unit, and it only saves money if you will use it all.');
    return { answers: ans, steps: steps };
  }

  function vatAdd(v) {
    var net = v.amount, r = v.rate;
    if (!fzOk(net) || net < 0 || !fzOk(r) || r < 0) return err('Enter the price before VAT and a VAT rate.');
    var vat = net * r / 100, gross = net + vat;
    return { answers: [{ label: 'Price including VAT:', value: usd(gross) }, { label: 'VAT amount:', value: usd(vat) }, { label: 'Price before VAT:', value: usd(net) }], steps: ['VAT = price × rate = ' + usd(net) + ' × ' + fmt(r) + '% = ' + usd(vat) + '.', 'Price with VAT = ' + usd(net) + ' + ' + usd(vat) + ' = ' + usd(gross) + ', which is ' + usd(net) + ' × ' + fmt(1 + r / 100) + '.'] };
  }
  function vatRemove(v) {
    var gross = v.amount, r = v.rate;
    if (!fzOk(gross) || gross < 0 || !fzOk(r) || r < 0) return err('Enter the price including VAT and a VAT rate.');
    var net = gross / (1 + r / 100), vat = gross - net;
    return { answers: [{ label: 'Price before VAT:', value: usd(net) }, { label: 'VAT amount:', value: usd(vat) }, { label: 'Price including VAT:', value: usd(gross) }], steps: ['Price before VAT = price with VAT ÷ (1 + rate) = ' + usd(gross) + ' ÷ ' + fmt(1 + r / 100) + ' = ' + usd(net) + '.', 'VAT = ' + usd(gross) + ' − ' + usd(net) + ' = ' + usd(vat) + '.', 'Do not subtract the rate from the total. 20% of ' + usd(gross) + ' is not the VAT in it, because the VAT is a percent of the lower, pre-VAT price.'] };
  }

  function billSplitCalc(v) {
    var bill = v.bill, tip = fzOpt(v.tip), n = v.people, round = v.round === 'yes';
    if (!fzOk(bill) || bill <= 0 || !fzOk(n) || n < 1 || !Number.isInteger(n)) return err('Enter the bill and a whole number of people (1 or more).');
    if (tip < 0) return err('Tip cannot be negative.');
    var tipAmt = bill * tip / 100, total = bill + tipAmt, each = total / n, shown = round ? Math.ceil(each) : each;
    var ans = [{ label: 'Each person pays:', value: usd(shown) }, { label: 'Tip total:', value: usd(tipAmt) }, { label: 'Grand total:', value: usd(total) }, { label: 'Tip per person:', value: usd(tipAmt / n) }, { label: 'Bill per person (before tip):', value: usd(bill / n) }];
    if (round) ans.push({ label: 'Extra from rounding up:', value: usd(shown * n - total) });
    var steps = ['Tip = ' + usd(bill) + ' × ' + fmt(tip) + '% = ' + usd(tipAmt) + '. Total = ' + usd(bill) + ' + ' + usd(tipAmt) + ' = ' + usd(total) + '.', 'Each person = ' + usd(total) + ' ÷ ' + n + ' = ' + usd(each) + (round ? ', rounded up to ' + usd(shown) + '.' : '.'), 'If the bill already includes an automatic gratuity, set the tip to 0 or add only what you want on top.'];
    return { answers: ans, steps: steps };
  }

  function proratedRentCalc(v) {
    var rent = v.rent, ds = v.date, method = v.method;
    if (!fzOk(rent) || rent <= 0) return err('Enter the monthly rent.');
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ds || '')); if (!m) return err('Choose your move-in (or move-out) date.');
    var y = +m[1], mo = +m[2], d = +m[3], dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (d > dim) return err('That date is not valid.');
    var base = method === '30' ? 30 : dim, left = dim - d + 1, daysCharged = Math.min(left, base), daily = rent / base, first = daily * daysCharged;
    var monthName = new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    var ans = [{ label: 'Prorated rent for ' + monthName + ' (move in):', value: usd(first) }, { label: 'Days charged:', value: left + ' of ' + dim }, { label: 'Daily rent:', value: usd(daily) }, { label: 'If this is a move-out date, rent through that day:', value: usd(daily * Math.min(d, base)) + ' for ' + d + ' days' }, { label: 'First full month, plus prorated:', value: usd(first + rent) }];
    var steps = ['Daily rent = monthly rent ÷ days = ' + usd(rent) + ' ÷ ' + base + ' = ' + usd(daily) + (method === '30' ? ' (using a 30-day month)' : ' (' + monthName + ' has ' + dim + ' days)') + '.', 'Moving in on day ' + d + ', you live there ' + left + ' days that month (the move-in day counts).', 'Prorated rent = ' + usd(daily) + ' × ' + left + ' = ' + usd(first) + '.', 'Leases vary. Some use 30 days, some use the actual days, and some charge the full month. Check your lease for the method.'];
    return { answers: ans, steps: steps };
  }

  function budget503020Calc(v) {
    var inc = v.income, ne = v.needs, wa = v.wants, sa = v.savings;
    if (!fzOk(inc) || inc <= 0) return err('Enter your monthly take-home pay.');
    var n = inc * 0.5, w = inc * 0.3, s = inc * 0.2;
    var ans = [{ label: 'Needs (50%):', value: usd(n) }, { label: 'Wants (30%):', value: usd(w) }, { label: 'Savings and debt payoff (20%):', value: usd(s) }, { label: 'Per week (needs / wants / savings):', value: usd(n * 12 / 52) + ' / ' + usd(w * 12 / 52) + ' / ' + usd(s * 12 / 52) }];
    var steps = ['Needs = ' + usd(inc) + ' × 50% = ' + usd(n) + ' (rent, utilities, groceries, insurance, transportation, minimum debt payments).', 'Wants = ' + usd(inc) + ' × 30% = ' + usd(w) + ' (dining out, entertainment, subscriptions, hobbies, trips).', 'Savings = ' + usd(inc) + ' × 20% = ' + usd(s) + ' (emergency fund, retirement, investing, and extra debt payments).'];
    if (isNum(ne) && isNum(wa) && isNum(sa)) {
      var tot = ne + wa + sa; ans.push({ label: 'Your actual split:', value: fzPct(ne / inc * 100, 0) + ' / ' + fzPct(wa / inc * 100, 0) + ' / ' + fzPct(sa / inc * 100, 0) });
      ans.push({ label: 'Needs vs target:', value: (ne <= n ? usd(n - ne) + ' under' : usd(ne - n) + ' over') }); ans.push({ label: 'Savings vs target:', value: (sa >= s ? usd(sa - s) + ' ahead' : usd(s - sa) + ' short') });
      steps.push('Your actual numbers: needs ' + usd(ne) + ' (' + fzPct(ne / inc * 100, 1) + '), wants ' + usd(wa) + ' (' + fzPct(wa / inc * 100, 1) + '), savings ' + usd(sa) + ' (' + fzPct(sa / inc * 100, 1) + '). Together they come to ' + usd(tot) + ' of your ' + usd(inc) + '.');
    }
    steps.push('The 50/30/20 rule is a starting point. In high-cost areas needs may take more than half, and that is fine if savings still happen.');
    return { answers: ans, steps: steps };
  }

  function groceryBudgetCalc(v) {
    var n = v.people, lvl = v.level, out = fzOpt(v.eatout), cost = fzOpt(v.mealcost, 15);
    if (!fzOk(n) || n < 1 || !Number.isInteger(n) || n > 20) return err('Enter a whole number of people from 1 to 20.');
    if (out < 0 || cost < 0) return err('Eating-out numbers cannot be negative.');
    var plans = { thrifty: 1018.2, low: 1122.0, moderate: 1386.7, liberal: 1675.3 }, names = { thrifty: 'Thrifty', low: 'Low-cost', moderate: 'Moderate-cost', liberal: 'Liberal' };
    var base = plans[lvl] || plans.moderate, per = base / 4, f = n === 1 ? 1.2 : n === 2 ? 1.1 : n === 3 ? 1.05 : n <= 4 ? 1 : n <= 6 ? 0.95 : 0.9, groceries = per * n * f, eat = out * cost * 52 / 12;
    var ans = [{ label: 'Monthly grocery budget:', value: usd(groceries) }, { label: 'Weekly grocery budget:', value: usd(groceries * 12 / 52) }, { label: 'Per person per month:', value: usd(groceries / n) }, { label: 'Eating out per month:', value: usd(eat) }, { label: 'Food total per month:', value: usd(groceries + eat) }];
    var steps = ['USDA estimates a family of four (two adults and two children) spends about ' + usd(base) + ' a month on the ' + names[lvl] + ' food plan (mid-2026 prices). That is about ' + usd(per) + ' per person.', 'USDA adjusts for household size because larger households save through bulk buying: ' + (f === 1 ? 'no adjustment for 4 people' : (f > 1 ? '+' : '') + Math.round((f - 1) * 100) + '% for ' + n + ' people') + '.', 'Groceries = ' + usd(per) + ' × ' + n + ' × ' + fmt(f) + ' = ' + usd(groceries) + ' a month.', 'Eating out = ' + fmt(out) + ' meals a week × ' + usd(cost) + ' × 52 ÷ 12 = ' + usd(eat) + ' a month.', 'These are home-cooked food costs only. Household supplies, pet food and takeout are extra. Real costs depend on your area, ages and diet.'];
    return { answers: ans, steps: steps };
  }

  var FZ_WED = [['Venue and catering', 45], ['Photography and video', 12], ['Attire, hair and makeup', 8], ['Flowers and decor', 8], ['Music and entertainment', 8], ['Rings', 3], ['Planner, officiant and fees', 3], ['Invitations and stationery', 2], ['Cake and desserts', 2], ['Transport, favors and extras', 4], ['Cushion for surprises', 5]];
  function weddingBudgetCalc(v) {
    var b = v.budget, g = v.guests;
    if (!fzOk(b) || b <= 0 || !fzOk(g) || g <= 0) return err('Enter your total budget and the number of guests.');
    var ans = [{ label: 'Budget per guest:', value: usd(b / g) }, { label: 'Venue and catering budget per guest:', value: usd(b * 0.45 / g) }];
    FZ_WED.forEach(function (x) { ans.push({ label: x[0] + ' (' + x[1] + '%):', value: usd(b * x[1] / 100) }); });
    var steps = ['Split the total of ' + usd(b) + ' using common planning shares. The largest piece, venue and catering, is usually about 45%.', 'Budget per guest = ' + usd(b) + ' ÷ ' + fmt(g) + ' = ' + usd(b / g) + '. Each guest added raises catering, rentals and favors, so the guest count is the biggest lever.', 'Cushion: set aside about 5% for things that cost more than expected.', 'These shares are a starting point, not a rule. Move money between categories based on what matters most to you.'];
    return { answers: ans, steps: steps };
  }

  function zeroBasedCalc(v) {
    var inc = v.income, lines = fzParseLines(v.items), items = [], i;
    if (!fzOk(inc) || inc <= 0) return err('Enter your monthly income.');
    if (!lines.length) return err('Enter at least one line: name, amount.');
    for (i = 0; i < lines.length; i++) {
      var p = lines[i].split(','); if (p.length < 2) return err('Line ' + (i + 1) + ' needs a name and an amount separated by a comma.');
      var a = fzNum(p[p.length - 1]); if (!fzOk(a) || a < 0) return err('Line ' + (i + 1) + ': enter the amount as a number.');
      items.push({ name: p.slice(0, -1).join(',').trim() || ('Item ' + (i + 1)), amt: a });
    }
    var tot = items.reduce(function (s, x) { return s + x.amt; }, 0), left = inc - tot;
    var status = Math.abs(left) < 0.005 ? 'Zero-based. Every dollar has a job.' : (left > 0 ? 'Give the remaining ' + usd(left) + ' a job (savings, debt or a category above).' : 'Over by ' + usd(-left) + '. Cut a category or find more income.');
    var top = items.slice().sort(function (a, b) { return b.amt - a.amt; })[0];
    var ans = [{ label: left >= 0 ? 'Left to assign:' : 'Over budget by:', value: usd(Math.abs(left)) }, { label: 'Status:', value: status }, { label: 'Total planned:', value: usd(tot) + ' (' + fzPct(tot / inc * 100, 1) + ' of income)' }, { label: 'Largest line:', value: top.name + ', ' + usd(top.amt) + ' (' + fzPct(top.amt / inc * 100, 1) + ')' }];
    var steps = ['Income ' + usd(inc) + ' minus planned spending ' + usd(tot) + ' = ' + usd(left) + '.', 'In a zero-based budget, income minus every planned dollar equals zero. Savings and debt payments count as spending lines, because they are jobs you give your money.', items.map(function (x) { return x.name + ' ' + usd(x.amt) + ' (' + fzPct(x.amt / inc * 100, 1) + ')'; }).join('; ') + '.'];
    return { answers: ans, steps: steps };
  }

  function vacationBudgetCalc(v) {
    var tr = v.travelers, nights = v.nights, fl = fzOpt(v.flight), lod = fzOpt(v.lodging), food = fzOpt(v.food), act = fzOpt(v.activities), loc = fzOpt(v.transport), buf = fzOpt(v.buffer, 10), mo = fzOpt(v.months);
    if (!fzOk(tr) || tr < 1 || !fzOk(nights) || nights < 1) return err('Enter the number of travelers and nights.');
    if (fl < 0 || lod < 0 || food < 0 || act < 0 || loc < 0 || buf < 0) return err('Costs cannot be negative.');
    var days = nights + 1, F = fl * tr, L = lod * nights, Fo = food * tr * days, A = act * days, sub = F + L + Fo + A + loc, B = sub * buf / 100, tot = sub + B;
    var ans = [{ label: 'Total trip budget:', value: usd(tot) }, { label: 'Per person:', value: usd(tot / tr) }, { label: 'Per day:', value: usd(tot / days) }, { label: 'Transportation to the destination:', value: usd(F) }, { label: 'Lodging:', value: usd(L) }, { label: 'Food:', value: usd(Fo) }, { label: 'Activities:', value: usd(A) }, { label: 'Local transportation:', value: usd(loc) }, { label: 'Buffer (' + fmt(buf) + '%):', value: usd(B) }];
    if (mo > 0) ans.push({ label: 'Save per month for ' + fmt(mo) + ' months:', value: usd(tot / mo) });
    var steps = ['Getting there: ' + usd(fl) + ' × ' + tr + ' travelers = ' + usd(F) + '. Lodging: ' + usd(lod) + ' × ' + nights + ' nights = ' + usd(L) + '.', 'Food: ' + usd(food) + ' × ' + tr + ' people × ' + days + ' days = ' + usd(Fo) + '. Activities: ' + usd(act) + ' × ' + days + ' days = ' + usd(A) + '. Local transportation: ' + usd(loc) + '.', 'Subtotal ' + usd(sub) + ' plus a ' + fmt(buf) + '% buffer of ' + usd(B) + ' = ' + usd(tot) + '.', mo > 0 ? 'Saving ' + usd(tot) + ' over ' + fmt(mo) + ' months takes ' + usd(tot / mo) + ' a month.' : 'Enter the months until your trip to see how much to save each month.'];
    return { answers: ans, steps: steps };
  }

  function carOwnershipCalc(v) {
    var price = v.price, resale = fzOpt(v.resale), yrs = v.years, ins = fzOpt(v.insurance), fuel = fzOpt(v.fuel), maint = fzOpt(v.maint), other = fzOpt(v.other), intr = fzOpt(v.interest), miles = v.miles;
    if (!fzOk(price) || price <= 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(miles) || miles <= 0) return err('Enter the purchase price, how many years you will keep the car and the miles you drive per year.');
    if (resale < 0 || ins < 0 || fuel < 0 || maint < 0 || other < 0 || intr < 0) return err('Costs cannot be negative.');
    if (resale > price) return err('The resale value is higher than the purchase price. Check the numbers.');
    var dep = price - resale, run = (ins + fuel + maint + other) * yrs, tot = dep + run + intr, tm = yrs * 12, tmi = miles * yrs;
    var ans = [{ label: 'Total cost of owning:', value: usd(tot) }, { label: 'Per month:', value: usd(tot / tm) }, { label: 'Per year:', value: usd(tot / yrs) }, { label: 'Per mile:', value: '$' + fmt(Math.round(tot / tmi * 1000) / 1000) }, { label: 'Depreciation (lost value):', value: usd(dep) + ' (' + fzPct(dep / price * 100, 0) + ' of price)' }, { label: 'Insurance, fuel, upkeep and fees:', value: usd(run) }];
    var steps = ['Depreciation = price − resale value = ' + usd(price) + ' − ' + usd(resale) + ' = ' + usd(dep) + '.', 'Running costs = (' + usd(ins) + ' insurance + ' + usd(fuel) + ' fuel + ' + usd(maint) + ' maintenance + ' + usd(other) + ' fees) × ' + fmt(yrs) + ' years = ' + usd(run) + '.', 'Add loan interest of ' + usd(intr) + '. Total = ' + usd(dep) + ' + ' + usd(run) + ' + ' + usd(intr) + ' = ' + usd(tot) + '.', 'Per month = ' + usd(tot) + ' ÷ ' + tm + ' = ' + usd(tot / tm) + '. Per mile = ' + usd(tot) + ' ÷ ' + fmt(tmi) + ' miles = $' + fmt(Math.round(tot / tmi * 1000) / 1000) + '. The car payment alone is only part of what a car costs.'];
    return { answers: ans, steps: steps };
  }

  function purchasingPowerCalc(v) {
    var amt = v.amount, inf = v.inflation, yrs = v.years;
    if (!fzOk(amt) || amt <= 0 || !fzOk(inf) || !fzOk(yrs) || yrs <= 0) return err('Enter an amount, an inflation rate and the number of years.');
    var f = Math.pow(1 + inf / 100, yrs), need = amt * f, power = amt / f, loss = (1 - 1 / f) * 100;
    var ans = [{ label: 'Money needed in ' + fmt(yrs) + ' years to match ' + usd(amt) + ' today:', value: usd(need) }, { label: 'What ' + usd(amt) + ' will buy then (in today\'s dollars):', value: usd(power) }, { label: 'Loss of buying power:', value: fzPct(loss, 1) }, { label: 'Total price increase:', value: fzPct((f - 1) * 100, 1) }];
    var steps = ['Prices grow by ' + fmt(inf) + '% a year, so after ' + fmt(yrs) + ' years they are ' + fmt(Math.round(f * 10000) / 10000) + ' times higher: (1 + ' + fmt(inf / 100) + ')^' + fmt(yrs) + '.', 'To buy the same things you need ' + usd(amt) + ' × ' + fmt(Math.round(f * 10000) / 10000) + ' = ' + usd(need) + '.', 'Cash that sits still buys less: ' + usd(amt) + ' ÷ ' + fmt(Math.round(f * 10000) / 10000) + ' = ' + usd(power) + ' in today\'s dollars, a drop of ' + fzPct(loss, 1) + '.'];
    return { answers: ans, steps: steps };
  }

  /* ---------- business ---------- */
  function contributionMarginCalc(v) {
    var price = v.price, vc = v.variable, fixed = fzOpt(v.fixed), units = fzOpt(v.units);
    if (!fzOk(price) || price <= 0 || !fzOk(vc) || vc < 0) return err('Enter the selling price per unit and the variable cost per unit.');
    if (fixed < 0 || units < 0) return err('Fixed costs and units cannot be negative.');
    var cm = price - vc, ratio = cm / price * 100;
    var ans = [{ label: 'Contribution margin per unit:', value: usd(cm) }, { label: 'Contribution margin ratio:', value: fzPct(ratio, 2) }];
    var steps = ['Contribution margin = price − variable cost = ' + usd(price) + ' − ' + usd(vc) + ' = ' + usd(cm) + ' per unit.', 'Ratio = ' + usd(cm) + ' ÷ ' + usd(price) + ' = ' + fzPct(ratio, 2) + '. Each sale contributes this much toward fixed costs and profit.'];
    if (cm > 0 && fixed > 0) { var be = Math.ceil(fixed / cm); ans.push({ label: 'Break-even units:', value: fmt(be) + ' units (' + usd(be * price) + ' in sales)' }); steps.push('Break-even units = fixed costs ÷ contribution margin = ' + usd(fixed) + ' ÷ ' + usd(cm) + ' = ' + fmt(Math.round(fixed / cm * 100) / 100) + ', so ' + fmt(be) + ' whole units.'); }
    if (units > 0) { var p = cm * units - fixed; ans.push({ label: 'Profit at ' + fmt(units) + ' units:', value: (p < 0 ? '−' : '') + usd(Math.abs(p)) }); steps.push('Profit = contribution margin × units − fixed costs = ' + usd(cm) + ' × ' + fmt(units) + ' − ' + usd(fixed) + ' = ' + usd(p) + '.'); }
    if (cm <= 0) steps.push('The contribution margin is zero or negative, so each sale loses money before fixed costs. Raise the price or cut variable costs.');
    return { answers: ans, steps: steps };
  }

  function cogsCalc(v) {
    var b = v.begin, p = v.purchases, e = v.end, rev = v.revenue;
    if (!fzOk(b) || b < 0 || !fzOk(p) || p < 0 || !fzOk(e) || e < 0) return err('Enter beginning inventory, purchases and ending inventory.');
    if (e > b + p) return err('Ending inventory cannot be more than beginning inventory plus purchases.');
    var avail = b + p, cogs = avail - e, ans = [{ label: 'Cost of goods sold (COGS):', value: usd(cogs) }, { label: 'Goods available for sale:', value: usd(avail) }];
    var steps = ['Goods available for sale = beginning inventory + purchases = ' + usd(b) + ' + ' + usd(p) + ' = ' + usd(avail) + '.', 'COGS = goods available − ending inventory = ' + usd(avail) + ' − ' + usd(e) + ' = ' + usd(cogs) + '.'];
    if (isNum(rev) && rev > 0) { var gp = rev - cogs; ans.push({ label: 'Gross profit:', value: (gp < 0 ? '−' : '') + usd(Math.abs(gp)) }); ans.push({ label: 'Gross margin:', value: fzPct(gp / rev * 100, 2) }); steps.push('Gross profit = revenue − COGS = ' + usd(rev) + ' − ' + usd(cogs) + ' = ' + usd(gp) + ', a margin of ' + fzPct(gp / rev * 100, 2) + '.'); }
    steps.push('COGS covers the direct cost of the products you sold, such as materials and freight in. It leaves out rent, marketing and other overhead.');
    return { answers: ans, steps: steps };
  }

  function clvCalc(v) {
    var aov = v.order, freq = v.orders, yrs = v.years, gm = v.margin, cac = fzOpt(v.cac);
    if (!fzOk(aov) || aov <= 0 || !fzOk(freq) || freq <= 0 || !fzOk(yrs) || yrs <= 0 || !fzOk(gm) || gm <= 0 || gm > 100) return err('Enter the average order, orders per year, customer lifespan in years and gross margin (1 to 100).');
    if (cac < 0) return err('Acquisition cost cannot be negative.');
    var rev = aov * freq * yrs, clv = rev * gm / 100, yearly = aov * freq * gm / 100;
    var ans = [{ label: 'Customer lifetime value (profit):', value: usd(clv) }, { label: 'Lifetime revenue per customer:', value: usd(rev) }, { label: 'Profit per customer per year:', value: usd(yearly) }];
    var steps = ['Revenue per year = order × orders per year = ' + usd(aov) + ' × ' + fmt(freq) + ' = ' + usd(aov * freq) + '. Over ' + fmt(yrs) + ' years = ' + usd(rev) + '.', 'Lifetime value = revenue × gross margin = ' + usd(rev) + ' × ' + fmt(gm) + '% = ' + usd(clv) + '.'];
    if (cac > 0) { var ratio = clv / cac, pb = cac / yearly * 12; ans.push({ label: 'LTV to CAC ratio:', value: fmt(Math.round(ratio * 100) / 100) + ' : 1' }); ans.push({ label: 'Months to earn back acquisition cost:', value: fmt(Math.round(pb * 10) / 10) + ' months' }); steps.push('LTV ÷ CAC = ' + usd(clv) + ' ÷ ' + usd(cac) + ' = ' + fmt(Math.round(ratio * 100) / 100) + '. A ratio of 3 or more is a common target.'); steps.push('Payback = CAC ÷ monthly profit per customer = ' + usd(cac) + ' ÷ ' + usd(yearly / 12) + ' = ' + fmt(Math.round(pb * 10) / 10) + ' months.'); }
    return { answers: ans, steps: steps };
  }

  /* ================= Batch 4A: finance (depreciation, annuities, business ratios) ================= */
  function q4Pos(x) { return isNum(x) && x > 0; }
  function q4Opt(x, d) { return isNum(x) ? x : (d || 0); }
  function q4Pct(n, d) { d = d == null ? 2 : d; var f = Math.pow(10, d); return fmt(Math.round(n * f) / f) + '%'; }
  function q4Ratio(n, d) { d = d == null ? 2 : d; var f = Math.pow(10, d); return fmt(Math.round(n * f) / f); }
  function q4Fv(pmt, i, n, due) { var f = i === 0 ? n : (Math.pow(1 + i, n) - 1) / i; return pmt * f * (due ? (1 + i) : 1); }
  function q4Pv(pmt, i, n, due) { var f = i === 0 ? n : (1 - Math.pow(1 + i, -n)) / i; return pmt * f * (due ? (1 + i) : 1); }

  function ddbDepreciationCalc(v) {
    var cost = v.cost, salv = q4Opt(v.salvage), life = Math.round(v.life), yr = isNum(v.year) ? Math.round(v.year) : 1;
    if (!q4Pos(cost) || !isNum(life) || life < 1 || life > 60) return err('Enter the asset cost and a useful life from 1 to 60 years.');
    if (salv < 0 || salv >= cost) return err('Salvage value must be zero or more and less than the cost.');
    if (yr < 1 || yr > life) return err('The year must be between 1 and ' + life + '.');
    var rate = 2 / life, bv = cost, rows = [], acc = 0;
    for (var y = 1; y <= life; y++) {
      var d = Math.max(0, Math.min(bv * rate, bv - salv)); bv -= d; acc += d; rows.push({ y: y, d: d, end: bv, acc: acc });
    }
    var r = rows[yr - 1];
    var steps = ['Straight-line rate = 1 ÷ ' + life + ' = ' + q4Pct(100 / life) + '. The double-declining rate is twice that: ' + q4Pct(rate * 100) + '.',
      'Each year, depreciation = beginning book value × ' + q4Pct(rate * 100) + ', but it never takes the book value below the salvage value of ' + usd(salv) + '.'];
    var show = life <= 10 ? rows : rows.slice(0, 5);
    show.forEach(function (x) { steps.push('Year ' + x.y + ': depreciation ' + usd(x.d) + ', book value at year end ' + usd(x.end) + '.'); });
    if (life > 10) steps.push('… (the remaining years follow the same rule, ending at ' + usd(rows[life - 1].end) + ').');
    return { answers: [{ label: 'Depreciation in year ' + yr + ':', value: usd(r.d) }, { label: 'Book value at end of year ' + yr + ':', value: usd(r.end) }, { label: 'Accumulated depreciation:', value: usd(r.acc) }, { label: 'Double-declining rate:', value: q4Pct(rate * 100) }], steps: steps };
  }

  function realEstateDepCalc(v) {
    var price = v.price, land = q4Opt(v.land), month = Math.round(v.month), life = v.type === 'com' ? 39 : 27.5;
    if (!q4Pos(price)) return err('Enter the purchase price.');
    if (land < 0 || land >= price) return err('Land value must be zero or more and less than the purchase price.');
    if (!isNum(month) || month < 1 || month > 12) return err('Choose the month the property was placed in service.');
    var basis = price - land, annual = basis / life, first = annual * (12 - month + 0.5) / 12, rem = basis - first;
    var full = Math.floor(rem / annual + 1e-9), last = rem - full * annual, yrs = 1 + full + (last > 0.005 ? 1 : 0);
    var steps = ['Only the building can be depreciated: ' + usd(price) + ' − ' + usd(land) + ' land = ' + usd(basis) + '.',
      (v.type === 'com' ? 'Commercial property is depreciated over 39 years' : 'Residential rental property is depreciated over 27.5 years') + ', straight line: ' + usd(basis) + ' ÷ ' + life + ' = ' + usd(annual) + ' a year.',
      'Mid-month convention: the property counts as placed in service in the middle of month ' + month + ', so the first year gets ' + fmt(12 - month + 0.5) + ' of 12 months: ' + usd(annual) + ' × ' + fmt(12 - month + 0.5) + ' ÷ 12 = ' + usd(first) + '.',
      'The rest (' + usd(rem) + ') is deducted ' + usd(annual) + ' a year, with a final partial year of ' + usd(last) + ', so the deductions run over ' + yrs + ' tax years.'];
    return { answers: [{ label: 'Full-year depreciation:', value: usd(annual) }, { label: 'First-year deduction:', value: usd(first) }, { label: 'Monthly depreciation:', value: usd(annual / 12) }, { label: 'Depreciable basis:', value: usd(basis) }, { label: 'Tax years to fully depreciate:', value: String(yrs) }], steps: steps };
  }

  function fvAnnuityCalc(v) {
    var p = v.pmt, rate = v.rate, yrs = v.years, f = Number(v.freq), due = v.type === 'begin';
    if (!q4Pos(p) || !isNum(rate) || rate < 0 || !q4Pos(yrs) || !(f > 0)) return err('Enter the payment, an interest rate of 0 or more, and the number of years.');
    var n = Math.round(yrs * f), i = rate / 100 / f, fv = q4Fv(p, i, n, due), tot = p * n;
    var steps = ['Rate per period i = ' + fmt(rate) + '% ÷ ' + f + ' = ' + fmt(i * 100) + '%, number of payments n = ' + fmt(yrs) + ' × ' + f + ' = ' + n + '.',
      'Future value = payment × ((1 + i)^n − 1) ÷ i' + (due ? ', times (1 + i) because payments are made at the start of each period' : '') + '.',
      'FV = ' + usd(p) + ' × ' + q4Ratio(i === 0 ? n : (Math.pow(1 + i, n) - 1) / i, 4) + (due ? ' × ' + q4Ratio(1 + i, 6) : '') + ' = ' + usd(fv) + '.',
      'You paid in ' + usd(tot) + ', so interest earned = ' + usd(fv) + ' − ' + usd(tot) + ' = ' + usd(fv - tot) + '.'];
    return { answers: [{ label: 'Future value of the annuity:', value: usd(fv) }, { label: 'Total payments made:', value: usd(tot) }, { label: 'Interest earned:', value: usd(fv - tot) }], steps: steps };
  }

  function pvAnnuityCalc(v) {
    var p = v.pmt, rate = v.rate, yrs = v.years, f = Number(v.freq), due = v.type === 'begin';
    if (!q4Pos(p) || !isNum(rate) || rate < 0 || !q4Pos(yrs) || !(f > 0)) return err('Enter the payment, an interest rate of 0 or more, and the number of years.');
    var n = Math.round(yrs * f), i = rate / 100 / f, pv = q4Pv(p, i, n, due), tot = p * n;
    var steps = ['Rate per period i = ' + fmt(rate) + '% ÷ ' + f + ' = ' + fmt(i * 100) + '%, number of payments n = ' + n + '.',
      'Present value = payment × (1 − (1 + i)^−n) ÷ i' + (due ? ', times (1 + i) because payments come at the start of each period' : '') + '.',
      'PV = ' + usd(p) + ' × ' + q4Ratio(i === 0 ? n : (1 - Math.pow(1 + i, -n)) / i, 4) + (due ? ' × ' + q4Ratio(1 + i, 6) : '') + ' = ' + usd(pv) + '.',
      'The payments add up to ' + usd(tot) + ', but because of interest they are worth ' + usd(pv) + ' today (a difference of ' + usd(tot - pv) + ').'];
    return { answers: [{ label: 'Present value of the annuity:', value: usd(pv) }, { label: 'Total of all payments:', value: usd(tot) }, { label: 'Value lost to discounting:', value: usd(tot - pv) }], steps: steps };
  }

  function emiCalc(v) {
    var P = v.amount, rate = v.rate, t = v.tenure, n = v.unit === 'months' ? Math.round(t) : Math.round(t * 12);
    if (!q4Pos(P) || !isNum(rate) || rate < 0 || !q4Pos(t) || n < 1) return err('Enter the loan amount, an interest rate of 0 or more, and the tenure.');
    var r = rate / 1200, emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1), tot = emi * n, int1 = P * r;
    var steps = ['Monthly rate r = ' + fmt(rate) + '% ÷ 12 = ' + q4Ratio(r * 100, 5) + '%, number of EMIs n = ' + n + '.',
      'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1) = ' + usd(P) + ' × ' + q4Ratio(r, 6) + ' × ' + q4Ratio(Math.pow(1 + r, n), 5) + ' ÷ ' + q4Ratio(Math.pow(1 + r, n) - 1, 5) + ' = ' + usd(emi) + '.',
      'Total repaid = ' + usd(emi) + ' × ' + n + ' = ' + usd(tot) + ', so total interest = ' + usd(tot - P) + '.',
      'In the first EMI, interest is ' + usd(P) + ' × ' + q4Ratio(r, 6) + ' = ' + usd(int1) + ' and principal is ' + usd(emi - int1) + '.'];
    return { answers: [{ label: 'Monthly EMI:', value: usd(emi) }, { label: 'Total interest:', value: usd(tot - P) }, { label: 'Total payment:', value: usd(tot) }, { label: 'Interest share of total:', value: q4Pct((tot - P) / tot * 100, 1) }], steps: steps };
  }

  function equalPrincipalCalc(v) {
    var P = v.amount, rate = v.rate, yrs = v.years, n = Math.round(yrs * 12);
    if (!q4Pos(P) || !isNum(rate) || rate < 0 || !q4Pos(yrs) || n < 1) return err('Enter the loan amount, an interest rate of 0 or more, and the number of years.');
    var r = rate / 1200, pr = P / n, first = pr + P * r, last = pr + pr * r, totInt = r * P * (n + 1) / 2;
    var steps = ['Each payment repays the same principal: ' + usd(P) + ' ÷ ' + n + ' = ' + usd(pr) + '.',
      'Interest is charged on the balance that is left, so payments shrink every month.',
      'Payment 1 = ' + usd(pr) + ' + interest on ' + usd(P) + ' (' + usd(P * r) + ') = ' + usd(first) + '.',
      'Payment 2 = ' + usd(pr) + ' + interest on ' + usd(P - pr) + ' (' + usd((P - pr) * r) + ') = ' + usd(pr + (P - pr) * r) + '.',
      'Last payment = ' + usd(pr) + ' + interest on ' + usd(pr) + ' (' + usd(pr * r) + ') = ' + usd(last) + '.',
      'Total interest = r × P × (n + 1) ÷ 2 = ' + usd(totInt) + '.'];
    return { answers: [{ label: 'First payment:', value: usd(first) }, { label: 'Last payment:', value: usd(last) }, { label: 'Principal each month:', value: usd(pr) }, { label: 'Total interest:', value: usd(totInt) }, { label: 'Total paid:', value: usd(P + totInt) }], steps: steps };
  }

  function equivalentRateCalc(v) {
    var rate = v.rate, from = v.from, to = v.to;
    if (!isNum(rate) || rate < 0) return err('Enter an interest rate of 0 or more.');
    var names = { '1': 'annually', '2': 'semiannually', '4': 'quarterly', '12': 'monthly', '365': 'daily', c: 'continuously' };
    var ear = from === 'c' ? Math.exp(rate / 100) - 1 : Math.pow(1 + rate / 100 / Number(from), Number(from)) - 1;
    var out = to === 'c' ? Math.log(1 + ear) * 100 : Number(to) * (Math.pow(1 + ear, 1 / Number(to)) - 1) * 100;
    var steps = ['First find the effective annual rate (the true yearly growth) of ' + fmt(rate) + '% compounded ' + names[from] + ': ' + (from === 'c' ? 'e^' + fmt(rate / 100) + ' − 1' : '(1 + ' + fmt(rate) + '% ÷ ' + from + ')^' + from + ' − 1') + ' = ' + q4Pct(ear * 100, 4) + '.',
      'Now find the rate that gives the same effective annual rate when compounded ' + names[to] + ': ' + (to === 'c' ? 'ln(1 + ' + q4Ratio(ear, 6) + ')' : to + ' × ((1 + ' + q4Ratio(ear, 6) + ')^(1/' + to + ') − 1)') + ' = ' + q4Pct(out, 4) + '.'];
    return { answers: [{ label: 'Equivalent rate, compounded ' + names[to] + ':', value: q4Pct(out, 4) }, { label: 'Effective annual rate:', value: q4Pct(ear * 100, 4) }], steps: steps };
  }

  function loanAffordCalc(v) {
    var pay = v.pay, rate = v.rate, yrs = v.years, down = q4Opt(v.down);
    if (!q4Pos(pay) || !isNum(rate) || rate < 0 || !q4Pos(yrs)) return err('Enter the monthly payment you can afford, an interest rate of 0 or more, and the loan term.');
    if (down < 0) return err('Down payment cannot be negative.');
    var n = Math.round(yrs * 12), r = rate / 1200, loan = q4Pv(pay, r, n, false), totInt = pay * n - loan;
    var steps = ['Monthly rate r = ' + fmt(rate) + '% ÷ 12 = ' + q4Ratio(r * 100, 5) + '%, number of payments n = ' + n + '.',
      'Loan you can carry = payment × (1 − (1 + r)^−n) ÷ r = ' + usd(pay) + ' × ' + q4Ratio(r === 0 ? n : (1 - Math.pow(1 + r, -n)) / r, 4) + ' = ' + usd(loan) + '.',
      'Add your down payment of ' + usd(down) + ' to get the total price you can buy: ' + usd(loan + down) + '.',
      'Over the whole loan you would pay ' + usd(pay * n) + ', of which ' + usd(totInt) + ' is interest.'];
    return { answers: [{ label: 'Loan you can afford:', value: usd(loan) }, { label: 'Price including down payment:', value: usd(loan + down) }, { label: 'Total interest:', value: usd(totInt) }, { label: 'Total of payments:', value: usd(pay * n) }], steps: steps };
  }

  function pitiCalc(v) {
    var price = v.price, dp = v.down, rate = v.rate, yrs = v.years, tax = q4Opt(v.tax), ins = q4Opt(v.ins), hoa = q4Opt(v.hoa), pmiRate = q4Opt(v.pmi, 0.5);
    if (!q4Pos(price) || !isNum(dp) || dp < 0 || dp >= 100 || !isNum(rate) || rate < 0 || !q4Pos(yrs)) return err('Enter the home price, a down payment from 0% to under 100%, the interest rate and the loan term.');
    var loan = price * (1 - dp / 100), n = Math.round(yrs * 12), r = rate / 1200, pi = r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n));
    var mt = price * tax / 100 / 12, mi = ins / 12, pm = dp < 20 ? loan * pmiRate / 100 / 12 : 0, tot = pi + mt + mi + hoa + pm;
    var steps = ['Loan amount = ' + usd(price) + ' × (1 − ' + fmt(dp) + '%) = ' + usd(loan) + '.',
      'Principal and interest = ' + usd(pi) + ' a month (' + fmt(rate) + '% over ' + n + ' months).',
      'Property tax = ' + usd(price) + ' × ' + fmt(tax) + '% ÷ 12 = ' + usd(mt) + '. Homeowners insurance = ' + usd(ins) + ' ÷ 12 = ' + usd(mi) + '.',
      dp < 20 ? 'Because the down payment is under 20%, private mortgage insurance is added: ' + usd(loan) + ' × ' + fmt(pmiRate) + '% ÷ 12 = ' + usd(pm) + '.' : 'The down payment is 20% or more, so no mortgage insurance is added.',
      'Total monthly payment = ' + usd(pi) + ' + ' + usd(mt) + ' + ' + usd(mi) + ' + ' + usd(hoa) + ' HOA + ' + usd(pm) + ' PMI = ' + usd(tot) + '.'];
    return { answers: [{ label: 'Total monthly payment:', value: usd(tot) }, { label: 'Principal and interest:', value: usd(pi) }, { label: 'Property tax:', value: usd(mt) }, { label: 'Homeowners insurance:', value: usd(mi) }, { label: 'HOA dues:', value: usd(hoa) }, { label: 'Mortgage insurance (PMI):', value: usd(pm) }, { label: 'Loan amount:', value: usd(loan) }], steps: steps };
  }

  function investmentCalc(v) {
    var start = q4Opt(v.start), mo = q4Opt(v.monthly), rate = v.rate, yrs = v.years, infl = q4Opt(v.infl);
    if (!isNum(rate) || rate < -50 || !q4Pos(yrs) || start < 0 || mo < 0 || (start === 0 && mo === 0)) return err('Enter a starting amount or a monthly contribution, a yearly return and the number of years.');
    var n = Math.round(yrs * 12), i = rate / 1200, g = Math.pow(1 + i, n), fv = start * g + mo * (i === 0 ? n : (g - 1) / i), put = start + mo * n;
    var steps = ['Monthly return i = ' + fmt(rate) + '% ÷ 12 = ' + q4Ratio(i * 100, 5) + '%, months n = ' + n + '.',
      'Growth of the starting amount = ' + usd(start) + ' × (1 + i)^n = ' + usd(start * g) + '.',
      'Growth of the monthly deposits = ' + usd(mo) + ' × ((1 + i)^n − 1) ÷ i = ' + usd(fv - start * g) + '.',
      'Future value = ' + usd(fv) + '. You put in ' + usd(put) + ', so growth is ' + usd(fv - put) + '.'];
    var ans = [{ label: 'Future value:', value: usd(fv) }, { label: 'Total you contributed:', value: usd(put) }, { label: 'Investment growth:', value: usd(fv - put) }];
    if (infl > 0) { var real = fv / Math.pow(1 + infl / 100, yrs); ans.push({ label: 'Worth in today\'s dollars (' + fmt(infl) + '% inflation):', value: usd(real) }); steps.push('Adjusting for ' + fmt(infl) + '% inflation over ' + fmt(yrs) + ' years: ' + usd(fv) + ' ÷ ' + q4Ratio(Math.pow(1 + infl / 100, yrs), 4) + ' = ' + usd(real) + ' in today\'s buying power.'); }
    return { answers: ans, steps: steps };
  }

  function layawayCalc(v) {
    var price = v.price, dp = q4Opt(v.deposit), fee = q4Opt(v.fee), wk = Math.round(v.weeks);
    if (!q4Pos(price) || dp < 0 || dp > 100 || fee < 0 || !isNum(wk) || wk < 1) return err('Enter the item price, a deposit from 0% to 100%, any fee, and the number of weeks.');
    var dep = price * dp / 100, bal = price - dep, tot = price + fee, per = (bal + fee) / wk;
    var steps = ['Deposit = ' + usd(price) + ' × ' + fmt(dp) + '% = ' + usd(dep) + '.', 'Left to pay = ' + usd(price) + ' − ' + usd(dep) + ' = ' + usd(bal) + ', plus the layaway fee of ' + usd(fee) + ' = ' + usd(bal + fee) + '.',
      'Spread over ' + wk + ' weeks: ' + usd(bal + fee) + ' ÷ ' + wk + ' = ' + usd(per) + ' a week.', 'Total cost = ' + usd(price) + ' + ' + usd(fee) + ' fee = ' + usd(tot) + '.'];
    return { answers: [{ label: 'Weekly payment:', value: usd(per) }, { label: 'Deposit due today:', value: usd(dep) }, { label: 'Balance plus fee:', value: usd(bal + fee) }, { label: 'Total cost:', value: usd(tot) }], steps: steps };
  }

  function marginFromPrice(v) {
    var c = v.cost, p = v.price;
    if (!isNum(c) || !isNum(p) || c < 0 || p <= 0) return err('Enter the cost (0 or more) and a selling price above 0.');
    var profit = p - c, m = profit / p * 100, mk = c > 0 ? profit / c * 100 : null;
    var steps = ['Profit = selling price − cost = ' + usd(p) + ' − ' + usd(c) + ' = ' + usd(profit) + '.', 'Gross margin = profit ÷ selling price = ' + usd(profit) + ' ÷ ' + usd(p) + ' = ' + q4Pct(m) + '.'];
    var ans = [{ label: 'Gross margin:', value: q4Pct(m) }, { label: 'Profit:', value: usd(profit) }];
    if (mk !== null) { ans.push({ label: 'Markup on cost:', value: q4Pct(mk) }); steps.push('For comparison, markup = profit ÷ cost = ' + usd(profit) + ' ÷ ' + usd(c) + ' = ' + q4Pct(mk) + '. Margin is measured against the price, markup against the cost.'); }
    return { answers: ans, steps: steps };
  }
  function priceFromMargin(v) {
    var c = v.cost, m = v.margin;
    if (!isNum(c) || c < 0 || !isNum(m) || m < 0 || m >= 100) return err('Enter the cost and a margin from 0% to under 100%.');
    var p = c / (1 - m / 100), profit = p - c;
    return { answers: [{ label: 'Selling price:', value: usd(p) }, { label: 'Profit:', value: usd(profit) }, { label: 'Markup on cost:', value: c > 0 ? q4Pct(profit / c * 100) : 'n/a' }], steps: ['Margin is a share of the selling price, so cost is ' + fmt(100 - m) + '% of the price.', 'Price = cost ÷ (1 − margin) = ' + usd(c) + ' ÷ ' + q4Ratio(1 - m / 100, 4) + ' = ' + usd(p) + '.', 'Profit = ' + usd(p) + ' − ' + usd(c) + ' = ' + usd(profit) + ', which is ' + fmt(m) + '% of ' + usd(p) + '.'] };
  }

  function markdownCalc(v) {
    var c = v.cost, p = v.price, md = v.markdown;
    if (!isNum(c) || c < 0 || !q4Pos(p) || !isNum(md) || md < 0 || md >= 100) return err('Enter the cost, the regular price and a markdown from 0% to under 100%.');
    var np = p * (1 - md / 100), op = p - c, nprofit = np - c, om = op / p * 100, nm = nprofit / np * 100;
    var steps = ['Sale price = ' + usd(p) + ' × (1 − ' + fmt(md) + '%) = ' + usd(np) + ' (you save the customer ' + usd(p - np) + ').', 'Profit per unit falls from ' + usd(op) + ' (margin ' + q4Pct(om) + ') to ' + usd(nprofit) + ' (margin ' + (np > 0 ? q4Pct(nm) : 'n/a') + ').'];
    var ans = [{ label: 'New selling price:', value: usd(np) }, { label: 'Profit per unit:', value: usd(nprofit) }, { label: 'New gross margin:', value: np > 0 ? q4Pct(nm) : 'n/a' }, { label: 'Old gross margin:', value: q4Pct(om) }];
    if (nprofit > 0 && op > 0) { var more = op / nprofit; ans.push({ label: 'Sales needed to earn the same profit:', value: q4Ratio(more, 2) + '× the old volume' }); steps.push('To earn the same total profit you must sell ' + usd(op) + ' ÷ ' + usd(nprofit) + ' = ' + q4Ratio(more, 2) + ' times as many units.'); }
    else if (nprofit <= 0) steps.push('At this markdown the price is at or below cost, so every sale loses money or breaks even.');
    return { answers: ans, steps: steps };
  }

  function profitCalc(v) {
    var p = v.price, u = v.units, uc = q4Opt(v.ucost), fx = q4Opt(v.fixed);
    if (!q4Pos(p) || !q4Pos(u) || uc < 0 || fx < 0) return err('Enter the price per unit, the units sold, and your costs (0 or more).');
    var rev = p * u, vc = uc * u, gp = rev - vc, np = gp - fx, be = p > uc ? fx / (p - uc) : null;
    var steps = ['Revenue = ' + usd(p) + ' × ' + fmt(u) + ' units = ' + usd(rev) + '.', 'Variable costs = ' + usd(uc) + ' × ' + fmt(u) + ' = ' + usd(vc) + ', so gross profit = ' + usd(gp) + '.', 'Net profit = gross profit − fixed costs = ' + usd(gp) + ' − ' + usd(fx) + ' = ' + usd(np) + '.', 'Net profit margin = ' + usd(np) + ' ÷ ' + usd(rev) + ' = ' + q4Pct(np / rev * 100) + '.'];
    var ans = [{ label: 'Net profit:', value: usd(np) }, { label: 'Revenue:', value: usd(rev) }, { label: 'Gross profit:', value: usd(gp) }, { label: 'Net profit margin:', value: q4Pct(np / rev * 100) }];
    if (be !== null) { ans.push({ label: 'Break-even units:', value: fmt(Math.ceil(be)) }); steps.push('Break-even = fixed costs ÷ (price − unit cost) = ' + usd(fx) + ' ÷ ' + usd(p - uc) + ' = ' + q4Ratio(be, 2) + ', so about ' + Math.ceil(be) + ' units.'); }
    return { answers: ans, steps: steps };
  }

  function sellingPriceCalc(v) {
    var c = v.cost, pct = v.pct, m = v.method;
    if (!isNum(c) || c < 0 || !isNum(pct) || pct < 0) return err('Enter the cost and the percentage you want to earn.');
    if (m === 'margin' && pct >= 100) return err('A margin must be under 100%.');
    var p = m === 'margin' ? c / (1 - pct / 100) : c * (1 + pct / 100), profit = p - c;
    var other = m === 'margin' ? (c > 0 ? profit / c * 100 : null) : profit / p * 100;
    var steps = [m === 'margin' ? 'Margin is a share of the selling price: price = cost ÷ (1 − margin) = ' + usd(c) + ' ÷ ' + q4Ratio(1 - pct / 100, 4) + ' = ' + usd(p) + '.' : 'Markup is added to the cost: price = cost × (1 + markup) = ' + usd(c) + ' × ' + q4Ratio(1 + pct / 100, 4) + ' = ' + usd(p) + '.', 'Profit per item = ' + usd(p) + ' − ' + usd(c) + ' = ' + usd(profit) + '.'];
    return { answers: [{ label: 'Selling price:', value: usd(p) }, { label: 'Profit per item:', value: usd(profit) }, { label: m === 'margin' ? 'Equivalent markup:' : 'Equivalent margin:', value: other === null ? 'n/a' : q4Pct(other) }], steps: steps };
  }

  function q4PayBlock(annual, steps) {
    return [{ label: 'Gross pay per year:', value: usd(annual) }, { label: 'Per month:', value: usd(annual / 12) }, { label: 'Per paycheck, semimonthly (24):', value: usd(annual / 24) }, { label: 'Per paycheck, biweekly (26):', value: usd(annual / 26) }, { label: 'Per week:', value: usd(annual / 52) }];
  }
  function grossPayHourly(v) {
    var rate = v.rate, h = v.hours, ot = q4Opt(v.ot), mult = isNum(v.mult) ? v.mult : 1.5;
    if (!q4Pos(rate) || !q4Pos(h) || ot < 0 || mult < 1) return err('Enter an hourly rate, regular hours per week, and overtime hours (0 or more).');
    var reg = rate * h, otp = rate * mult * ot, wk = reg + otp;
    return { answers: q4PayBlock(wk * 52), steps: ['Regular pay = ' + usd(rate) + ' × ' + fmt(h) + ' hours = ' + usd(reg) + '.', 'Overtime pay = ' + usd(rate) + ' × ' + fmt(mult) + ' × ' + fmt(ot) + ' hours = ' + usd(otp) + '.', 'Gross pay per week = ' + usd(reg) + ' + ' + usd(otp) + ' = ' + usd(wk) + '.', 'Annual = weekly × 52 = ' + usd(wk * 52) + '. Monthly = annual ÷ 12. This is before taxes and deductions.'] };
  }
  function grossPaySalary(v) {
    var s = v.salary;
    if (!q4Pos(s)) return err('Enter your annual salary.');
    return { answers: q4PayBlock(s), steps: ['Annual salary: ' + usd(s) + '.', 'Per month = ' + usd(s) + ' ÷ 12 = ' + usd(s / 12) + '. Semimonthly = ÷ 24 = ' + usd(s / 24) + '. Biweekly = ÷ 26 = ' + usd(s / 26) + '. Weekly = ÷ 52 = ' + usd(s / 52) + '.', 'These are gross amounts, before taxes and deductions. Divide by 2,080 hours to get the equivalent hourly rate: ' + usd(s / 2080) + '.'] };
  }

  function q4ParseTime(tok) {
    var m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?\s*$/i.exec(tok);
    if (!m) return null;
    var h = Number(m[1]), mi = m[2] ? Number(m[2]) : 0, ap = m[3] ? m[3][0].toLowerCase() : null;
    if (mi > 59 || h > 24) return null;
    if (ap) { if (h < 1 || h > 12) return null; h = (h % 12) + (ap === 'p' ? 12 : 0); }
    return h * 60 + mi;
  }
  function q4HM(mins) { var h = Math.floor(mins / 60), m = Math.round(mins % 60); if (m === 60) { h++; m = 0; } return h + ':' + (m < 10 ? '0' : '') + m; }
  function timeCardCalc(v) {
    var lines = String(v.lines || '').split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean), rate = q4Opt(v.rate), ota = isNum(v.otafter) ? v.otafter : 40, total = 0, steps = [];
    if (!lines.length) return err('Enter at least one day, like "8:00 AM, 5:00 PM, 30".');
    for (var k = 0; k < lines.length; k++) {
      var parts = lines[k].split(/[,;|]+|\s+-\s+|\s+to\s+/i).map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) return err('Line ' + (k + 1) + ' needs a start time and an end time, like "8:00 AM, 5:00 PM, 30".');
      var a = q4ParseTime(parts[0]), b = q4ParseTime(parts[1]), br = parts.length > 2 ? Number(parts[2]) : 0;
      if (a === null || b === null || !isFinite(br) || br < 0) return err('Line ' + (k + 1) + ' has a time or break that is not readable. Use times like 8:00 AM or 17:30, and a break in minutes.');
      var d = b - a; if (d <= 0) d += 1440; d -= br;
      if (d < 0) return err('Line ' + (k + 1) + ': the break is longer than the shift.');
      total += d; steps.push('Day ' + (k + 1) + ': ' + parts[0] + ' to ' + parts[1] + ' minus ' + br + ' minute break = ' + q4HM(d) + ' (' + q4Ratio(d / 60, 2) + ' hours).');
    }
    var th = total / 60, reg = Math.min(th, ota), ot = Math.max(0, th - ota);
    steps.push('Total = ' + q4HM(total) + ' = ' + q4Ratio(th, 2) + ' hours. Hours over ' + fmt(ota) + ' count as overtime: ' + q4Ratio(ot, 2) + '.');
    var ans = [{ label: 'Total hours:', value: q4HM(total) + ' (' + q4Ratio(th, 2) + ' decimal)' }, { label: 'Regular hours:', value: q4Ratio(reg, 2) }, { label: 'Overtime hours:', value: q4Ratio(ot, 2) }];
    if (rate > 0) { var pay = rate * reg + rate * 1.5 * ot; ans.push({ label: 'Gross pay:', value: usd(pay) }); steps.push('Pay = ' + usd(rate) + ' × ' + q4Ratio(reg, 2) + ' + ' + usd(rate) + ' × 1.5 × ' + q4Ratio(ot, 2) + ' = ' + usd(pay) + '.'); }
    return { answers: ans, steps: steps };
  }

  function liquidityCalc(v) {
    var cash = q4Opt(v.cash), rec = q4Opt(v.rec), inv = q4Opt(v.inv), oth = q4Opt(v.other), cl = v.cl;
    if (!q4Pos(cl) || cash < 0 || rec < 0 || inv < 0 || oth < 0) return err('Enter your current liabilities (above 0) and your current assets (0 or more).');
    var ca = cash + rec + inv + oth, cur = ca / cl, quick = (cash + rec) / cl, cr = cash / cl;
    var read = cur >= 2 ? 'comfortable' : cur >= 1 ? 'adequate but thin' : 'below 1, meaning short-term debts exceed short-term assets';
    return { answers: [{ label: 'Current ratio:', value: q4Ratio(cur) }, { label: 'Quick (acid-test) ratio:', value: q4Ratio(quick) }, { label: 'Cash ratio:', value: q4Ratio(cr) }, { label: 'Working capital:', value: usd(ca - cl) }], steps: ['Current assets = cash + receivables + inventory + other = ' + usd(ca) + '.', 'Current ratio = current assets ÷ current liabilities = ' + usd(ca) + ' ÷ ' + usd(cl) + ' = ' + q4Ratio(cur, 3) + ' (' + read + ').', 'Quick ratio leaves out inventory: (' + usd(cash) + ' + ' + usd(rec) + ') ÷ ' + usd(cl) + ' = ' + q4Ratio(quick, 3) + '.', 'Cash ratio = ' + usd(cash) + ' ÷ ' + usd(cl) + ' = ' + q4Ratio(cr, 3) + '. Working capital = ' + usd(ca) + ' − ' + usd(cl) + ' = ' + usd(ca - cl) + '.'] };
  }

  function profitabilityCalc(v) {
    var rev = v.revenue, cogs = q4Opt(v.cogs), opex = q4Opt(v.opex), intr = q4Opt(v.interest), tax = q4Opt(v.tax), assets = v.assets, eq = v.equity;
    if (!q4Pos(rev) || cogs < 0 || opex < 0 || intr < 0 || tax < 0) return err('Enter revenue above 0 and costs of 0 or more.');
    var gp = rev - cogs, oi = gp - opex, ni = oi - intr - tax;
    var steps = ['Gross profit = revenue − cost of goods sold = ' + usd(rev) + ' − ' + usd(cogs) + ' = ' + usd(gp) + ', a gross margin of ' + q4Pct(gp / rev * 100) + '.', 'Operating income = gross profit − operating expenses = ' + usd(oi) + ', an operating margin of ' + q4Pct(oi / rev * 100) + '.', 'Net income = operating income − interest − taxes = ' + usd(ni) + ', a net margin of ' + q4Pct(ni / rev * 100) + '.'];
    var ans = [{ label: 'Gross profit margin:', value: q4Pct(gp / rev * 100) }, { label: 'Operating margin:', value: q4Pct(oi / rev * 100) }, { label: 'Net profit margin:', value: q4Pct(ni / rev * 100) }, { label: 'Net income:', value: usd(ni) }];
    if (q4Pos(assets)) { ans.push({ label: 'Return on assets (ROA):', value: q4Pct(ni / assets * 100) }); steps.push('ROA = net income ÷ total assets = ' + usd(ni) + ' ÷ ' + usd(assets) + ' = ' + q4Pct(ni / assets * 100) + '.'); }
    if (q4Pos(eq)) { ans.push({ label: 'Return on equity (ROE):', value: q4Pct(ni / eq * 100) }); steps.push('ROE = net income ÷ shareholders\' equity = ' + usd(ni) + ' ÷ ' + usd(eq) + ' = ' + q4Pct(ni / eq * 100) + '.'); }
    return { answers: ans, steps: steps };
  }

  function debtRatioCalc(v) {
    var a = v.assets, l = v.liabilities;
    if (!q4Pos(a) || !isNum(l) || l < 0) return err('Enter total assets above 0 and total liabilities of 0 or more.');
    var eq = a - l, dr = l / a, steps = ['Debt ratio = total liabilities ÷ total assets = ' + usd(l) + ' ÷ ' + usd(a) + ' = ' + q4Ratio(dr, 4) + ' (' + q4Pct(dr * 100) + ' of assets are financed by debt).', 'Equity = assets − liabilities = ' + usd(eq) + '.'];
    var ans = [{ label: 'Debt ratio:', value: q4Ratio(dr, 3) + ' (' + q4Pct(dr * 100) + ')' }, { label: 'Equity:', value: usd(eq) }];
    if (eq > 0) { ans.push({ label: 'Debt-to-equity ratio:', value: q4Ratio(l / eq, 3) }, { label: 'Equity multiplier:', value: q4Ratio(a / eq, 3) }); steps.push('Debt-to-equity = ' + usd(l) + ' ÷ ' + usd(eq) + ' = ' + q4Ratio(l / eq, 3) + '. Equity multiplier = assets ÷ equity = ' + q4Ratio(a / eq, 3) + '.'); }
    else steps.push('Liabilities are at least as large as assets, so equity is zero or negative and equity-based ratios are not meaningful.');
    return { answers: ans, steps: steps };
  }

  function stockRatiosCalc(v) {
    var price = v.price, eps = v.eps, div = q4Opt(v.div), bv = v.bv, g = v.growth;
    if (!q4Pos(price) || !isNum(eps)) return err('Enter the share price and earnings per share.');
    var ans = [], steps = [];
    if (eps > 0) { ans.push({ label: 'Price-to-earnings (P/E):', value: q4Ratio(price / eps) }, { label: 'Earnings yield:', value: q4Pct(eps / price * 100) }); steps.push('P/E = price ÷ earnings per share = ' + usd(price) + ' ÷ ' + usd(eps) + ' = ' + q4Ratio(price / eps, 3) + '. Earnings yield = ' + usd(eps) + ' ÷ ' + usd(price) + ' = ' + q4Pct(eps / price * 100) + '.'); }
    else { ans.push({ label: 'Price-to-earnings (P/E):', value: 'n/a (negative earnings)' }); steps.push('Earnings per share is zero or negative, so P/E is not meaningful.'); }
    if (div > 0) { ans.push({ label: 'Dividend yield:', value: q4Pct(div / price * 100) }); steps.push('Dividend yield = annual dividend ÷ price = ' + usd(div) + ' ÷ ' + usd(price) + ' = ' + q4Pct(div / price * 100) + '.'); if (eps > 0) { ans.push({ label: 'Payout ratio:', value: q4Pct(div / eps * 100) }); steps.push('Payout ratio = dividend ÷ earnings = ' + usd(div) + ' ÷ ' + usd(eps) + ' = ' + q4Pct(div / eps * 100) + '.'); } }
    if (q4Pos(bv)) { ans.push({ label: 'Price-to-book (P/B):', value: q4Ratio(price / bv) }); steps.push('P/B = price ÷ book value per share = ' + usd(price) + ' ÷ ' + usd(bv) + ' = ' + q4Ratio(price / bv, 3) + '.'); }
    if (q4Pos(g) && eps > 0) { ans.push({ label: 'PEG ratio:', value: q4Ratio(price / eps / g) }); steps.push('PEG = P/E ÷ expected earnings growth = ' + q4Ratio(price / eps, 3) + ' ÷ ' + fmt(g) + ' = ' + q4Ratio(price / eps / g, 3) + '.'); }
    return { answers: ans, steps: steps };
  }

  function gstAdd(v) {
    var a = v.amount, r = v.rate;
    if (!q4Pos(a) || !isNum(r) || r < 0) return err('Enter the amount before GST and a GST rate of 0 or more.');
    var g = a * r / 100;
    return { answers: [{ label: 'Total including GST:', value: usd(a + g) }, { label: 'GST amount:', value: usd(g) }, { label: 'CGST + SGST (half each):', value: usd(g / 2) + ' + ' + usd(g / 2) }], steps: ['GST = amount × rate = ' + usd(a) + ' × ' + fmt(r) + '% = ' + usd(g) + '.', 'Total = ' + usd(a) + ' + ' + usd(g) + ' = ' + usd(a + g) + '.', 'Where GST is split into a central and a state part (as in India), each half is ' + usd(g / 2) + '.'] };
  }
  function gstRemove(v) {
    var t = v.total, r = v.rate;
    if (!q4Pos(t) || !isNum(r) || r < 0) return err('Enter the price including GST and a GST rate of 0 or more.');
    var net = t / (1 + r / 100), g = t - net;
    return { answers: [{ label: 'Price before GST:', value: usd(net) }, { label: 'GST included:', value: usd(g) }, { label: 'CGST + SGST (half each):', value: usd(g / 2) + ' + ' + usd(g / 2) }], steps: ['The price includes GST, so price before GST = total ÷ (1 + rate) = ' + usd(t) + ' ÷ ' + q4Ratio(1 + r / 100, 4) + ' = ' + usd(net) + '.', 'GST = ' + usd(t) + ' − ' + usd(net) + ' = ' + usd(g) + '.', 'Do not subtract the rate from the total: ' + fmt(r) + '% of ' + usd(t) + ' would give the wrong answer, because GST was added to the smaller pre-tax price.'] };
  }

  function deferredAnnuityCalc(v) {
    var p = v.pmt, rate = v.rate, yrs = v.years, df = q4Opt(v.defer);
    if (!q4Pos(p) || !isNum(rate) || rate < 0 || !q4Pos(yrs) || df < 0) return err('Enter the monthly payment, a rate of 0 or more, the years of payments and the years until they start.');
    var n = Math.round(yrs * 12), i = rate / 1200, pvStart = q4Pv(p, i, n, false), k = Math.round(df * 12), today = pvStart / Math.pow(1 + i, k);
    return { answers: [{ label: 'Value today:', value: usd(today) }, { label: 'Value when payments begin:', value: usd(pvStart) }, { label: 'Total of all payments:', value: usd(p * n) }], steps: ['Monthly rate i = ' + fmt(rate) + '% ÷ 12 = ' + q4Ratio(i * 100, 5) + '%. Payments: ' + n + ' months, starting after ' + k + ' months.', 'Value at the start of the payments = ' + usd(p) + ' × (1 − (1 + i)^−' + n + ') ÷ i = ' + usd(pvStart) + '.', 'Discount that back over the ' + k + '-month wait: ' + usd(pvStart) + ' ÷ (1 + i)^' + k + ' = ' + usd(today) + '.', 'The payments add up to ' + usd(p * n) + ' but are worth ' + usd(today) + ' today.'] };
  }

  function q4Flows(s) { var l = parseList(s); return l && l.length ? l : null; }
  function pvCashFlowsCalc(v) {
    var f = q4Flows(v.flows), r = v.rate;
    if (!f) return err('Enter the cash flows as numbers separated by commas, for example 1000, 1500, 2000.');
    if (!isNum(r) || r <= -100) return err('Enter a discount rate per period, such as 8.');
    var pv = 0, steps = ['Each cash flow is divided by (1 + ' + fmt(r) + '%) raised to its period number.'];
    f.forEach(function (c, k) { var d = c / Math.pow(1 + r / 100, k + 1); pv += d; if (k < 12) steps.push('Period ' + (k + 1) + ': ' + usd(c) + ' ÷ ' + q4Ratio(Math.pow(1 + r / 100, k + 1), 5) + ' = ' + usd(d) + '.'); });
    if (f.length > 12) steps.push('… and so on for the remaining ' + (f.length - 12) + ' periods.');
    var tot = f.reduce(function (a, b) { return a + b; }, 0);
    steps.push('Present value = sum of the discounted flows = ' + usd(pv) + '.');
    return { answers: [{ label: 'Present value:', value: usd(pv) }, { label: 'Total of the cash flows:', value: usd(tot) }, { label: 'Number of periods:', value: String(f.length) }], steps: steps };
  }
  function fvCashFlowsCalc(v) {
    var f = q4Flows(v.flows), r = v.rate;
    if (!f) return err('Enter the cash flows as numbers separated by commas, for example 1000, 1500, 2000.');
    if (!isNum(r) || r <= -100) return err('Enter an interest rate per period, such as 8.');
    var n = f.length, fv = 0, steps = ['Each cash flow grows at ' + fmt(r) + '% per period from its period to the end of period ' + n + '.'];
    f.forEach(function (c, k) { var g = Math.pow(1 + r / 100, n - (k + 1)), d = c * g; fv += d; if (k < 12) steps.push('Period ' + (k + 1) + ': ' + usd(c) + ' × ' + q4Ratio(g, 5) + ' = ' + usd(d) + '.'); });
    if (n > 12) steps.push('… and so on for the remaining ' + (n - 12) + ' periods.');
    var tot = f.reduce(function (a, b) { return a + b; }, 0);
    steps.push('Future value = sum of the grown flows = ' + usd(fv) + '.');
    return { answers: [{ label: 'Future value:', value: usd(fv) }, { label: 'Total of the cash flows:', value: usd(tot) }, { label: 'Growth from interest:', value: usd(fv - tot) }], steps: steps };
  }

  /* ================= Batch 4B: algebra, number theory and fractions ================= */
  function q4Int(x) { return isNum(x) && Math.floor(x) === x; }
  function q4Commas(s) { return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function q4Clean(n) { return Number(n.toPrecision(12)); }
  function q4BigText(b) {
    var neg = b < BigInt(0), s = (neg ? -b : b).toString();
    if (s.length <= 30) return (neg ? '-' : '') + q4Commas(s);
    return (neg ? '-' : '') + s[0] + '.' + s.slice(1, 8) + ' × 10^' + (s.length - 1) + ' (' + s.length + ' digits)';
  }
  function q4Sup(n) { var m = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return String(n).split('').map(function (c) { return m[+c]; }).join(''); }
  function q4RadSym(i) { return i === 2 ? '√' : i === 3 ? '∛' : i === 4 ? '∜' : q4Sup(i) + '√'; }
  function q4Divisors(n) {
    var lo = [], hi = [];
    for (var d = 1; d * d <= n; d++) { if (n % d === 0) { lo.push(d); if (d * d !== n) hi.push(n / d); } }
    return lo.concat(hi.reverse());
  }
  function q4Frac(n, d) { var g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return { n: n, d: d, s: d === 1 ? String(n) : n + '/' + d }; }
  function q4ParseFrac(t) {
    t = String(t).trim(); var m;
    if ((m = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(t))) { var n = +m[1], d = +m[2]; if (d === 0) return null; return q4Frac(n, d); }
    if (/^-?\d+$/.test(t)) return q4Frac(+t, 1);
    return null;
  }

  function cubicEquationCalc(v) {
    var a = v.a, b = v.b, c = v.c, d = v.d;
    if (![a, b, c, d].every(isNum)) return err('Enter all four coefficients a, b, c and d.');
    if (a === 0) return err('The coefficient a cannot be 0, or it is not a cubic. Use the quadratic calculator instead.');
    var B = b / a, C = c / a, D = d / a, p = C - B * B / 3, q = 2 * B * B * B / 27 - B * C / 3 + D, sh = -B / 3;
    var disc = q * q / 4 + p * p * p / 27, tol = 1e-10 * Math.max(q * q / 4, Math.abs(p * p * p / 27), 1e-300);
    var roots = [], kind;
    if (Math.abs(disc) <= tol) {
      if (Math.abs(p) < 1e-12 && Math.abs(q) < 1e-12) { roots = [{ re: sh, im: 0 }, { re: sh, im: 0 }, { re: sh, im: 0 }]; kind = 'one real root repeated three times'; }
      else { roots = [{ re: 3 * q / p + sh, im: 0 }, { re: -3 * q / (2 * p) + sh, im: 0 }, { re: -3 * q / (2 * p) + sh, im: 0 }]; kind = 'three real roots, two of them equal'; }
    } else if (disc > 0) {
      var sd = Math.sqrt(disc), u = Math.cbrt(-q / 2 + sd), w = Math.cbrt(-q / 2 - sd);
      roots = [{ re: u + w + sh, im: 0 }, { re: -(u + w) / 2 + sh, im: Math.sqrt(3) / 2 * (u - w) }, { re: -(u + w) / 2 + sh, im: -Math.sqrt(3) / 2 * (u - w) }];
      kind = 'one real root and two complex roots';
    } else {
      var r = 2 * Math.sqrt(-p / 3), ph = Math.acos(Math.max(-1, Math.min(1, (3 * q / (2 * p)) * Math.sqrt(-3 / p))));
      for (var k = 0; k < 3; k++) roots.push({ re: r * Math.cos((ph - 2 * Math.PI * k) / 3) + sh, im: 0 });
      roots.sort(function (x, y) { return x.re - y.re; });
      kind = 'three distinct real roots';
    }
    function show(z) { var re = q4Clean(z.re); if (Math.abs(z.im) < 1e-12) return fmt(re); return fmt(re) + (z.im > 0 ? ' + ' : ' − ') + fmt(q4Clean(Math.abs(z.im))) + 'i'; }
    var answers = roots.map(function (z, i) { return { label: 'Root x' + (i + 1) + ':', value: show(z) }; });
    answers.push({ label: 'Nature of the roots:', value: kind });
    var steps = ['Divide every term by a = ' + fmt(a) + ' to get x³ + ' + fmt(B) + 'x² + ' + fmt(C) + 'x + ' + fmt(D) + ' = 0.',
      'Substitute x = t − B/3 = t + ' + fmt(sh) + ' to remove the squared term. This gives t³ + pt + q = 0 with p = ' + fmt(p) + ' and q = ' + fmt(q) + '.',
      'The discriminant q²/4 + p³/27 = ' + fmt(disc) + (disc > tol ? ' is positive, so there is one real root.' : disc < -tol ? ' is negative, so there are three distinct real roots.' : ' is zero, so there is a repeated root.'),
      'Solving for t and adding ' + fmt(sh) + ' back gives the roots: ' + roots.map(show).join(', ') + '.'];
    return { answers: answers, steps: steps };
  }

  function diffSquaresAB(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter both numbers a and b.');
    var s = a * a - b * b;
    return { answers: [{ label: 'a² − b² =', value: fmt(s) }, { label: 'Factored: (a − b)(a + b) =', value: '(' + fmt(a - b) + ') × (' + fmt(a + b) + ')' }],
      steps: ['The difference of two squares factors as a² − b² = (a − b)(a + b).', 'a − b = ' + fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(a - b) + ' and a + b = ' + fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b) + '.', 'Multiply: ' + fmt(a - b) + ' × ' + fmt(a + b) + ' = ' + fmt(s) + ', which matches ' + fmt(a * a) + ' − ' + fmt(b * b) + '.'] };
  }
  function diffSquaresN(v) {
    var n = v.n;
    if (!q4Int(n) || n < 1 || n > 1e12) return err('Enter a whole number from 1 to 1,000,000,000,000.');
    var pairs = [], lim = Math.floor(Math.sqrt(n));
    for (var p = 1; p <= lim; p++) { if (n % p === 0) { var q = n / p; if ((p + q) % 2 === 0) pairs.push([(p + q) / 2, (q - p) / 2, p, q]); } }
    var steps = ['x² − y² = (x − y)(x + y), so write ' + fmt(n) + ' as a product p × q where p and q are both odd or both even.', 'Then x = (p + q) ÷ 2 and y = (q − p) ÷ 2.'];
    if (!pairs.length) {
      steps.push(n % 4 === 2 ? fmt(n) + ' leaves a remainder of 2 when divided by 4, and no such number is a difference of two squares.' : 'No factor pair of ' + fmt(n) + ' has both factors of the same parity, so it is not a difference of two integer squares.');
      return { answers: [{ label: 'Representations:', value: 'None with whole numbers' }], steps: steps };
    }
    pairs.slice(0, 12).forEach(function (r) { steps.push(fmt(n) + ' = ' + r[2] + ' × ' + r[3] + ' gives x = ' + r[0] + ', y = ' + r[1] + ': ' + r[0] + '² − ' + r[1] + '² = ' + (r[0] * r[0]) + ' − ' + (r[1] * r[1]) + ' = ' + fmt(n) + '.'); });
    var answers = [{ label: 'Number of representations:', value: String(pairs.length) }];
    pairs.slice(0, 6).forEach(function (r) { answers.push({ label: fmt(n) + ' =', value: r[0] + '² − ' + r[1] + '²' }); });
    return { answers: answers, steps: steps };
  }

  function dotProductCalc(v) {
    var a = parseList(v.a), b = parseList(v.b);
    if (!a || !b) return err('Enter each vector as numbers separated by commas, such as 1, 2, 3.');
    if (a.length !== b.length) return err('Both vectors need the same number of components (you entered ' + a.length + ' and ' + b.length + ').');
    if (a.length < 2 || a.length > 10) return err('Enter vectors with 2 to 10 components.');
    var dot = 0, ma = 0, mb = 0, terms = [];
    for (var i = 0; i < a.length; i++) { dot += a[i] * b[i]; ma += a[i] * a[i]; mb += b[i] * b[i]; terms.push('(' + fmt(a[i]) + ' × ' + fmt(b[i]) + ')'); }
    ma = Math.sqrt(ma); mb = Math.sqrt(mb);
    var answers = [{ label: 'Dot product a · b:', value: fmt(q4Clean(dot)) }, { label: '|a|:', value: fmt(q4Clean(ma)) }, { label: '|b|:', value: fmt(q4Clean(mb)) }];
    var steps = ['Multiply matching components and add: a · b = ' + terms.join(' + ') + ' = ' + fmt(q4Clean(dot)) + '.', '|a| = √(sum of squares of a) = ' + fmt(q4Clean(ma)) + ' and |b| = ' + fmt(q4Clean(mb)) + '.'];
    if (ma === 0 || mb === 0) { answers.push({ label: 'Angle between:', value: 'undefined (a zero vector)' }); }
    else {
      var cs = Math.max(-1, Math.min(1, dot / (ma * mb))), ang = Math.acos(cs) * 180 / Math.PI;
      answers.push({ label: 'Angle between the vectors:', value: fmt(q4Clean(ang)) + '°' });
      answers.push({ label: 'Orthogonal (perpendicular)?', value: Math.abs(dot) < 1e-9 ? 'Yes' : 'No' });
      steps.push('cos θ = (a · b) ÷ (|a| |b|) = ' + fmt(q4Clean(cs)) + ', so θ = ' + fmt(q4Clean(ang)) + '°.');
    }
    return { answers: answers, steps: steps };
  }

  function inequalityCalc(v) {
    var a = v.a, b = v.b, c = v.c, op = v.op;
    if (![a, b, c].every(isNum)) return err('Enter the numbers a, b and c.');
    if (a === 0) return err('The coefficient a cannot be 0 because there would be no x to solve for.');
    var flip = { '<': '>', '<=': '≥', '>': '<', '>=': '≤' }, same = { '<': '<', '<=': '≤', '>': '>', '>=': '≥' };
    if (!same[op]) return err('Choose an inequality sign.');
    var rhs = q4Clean((c - b) / a), sym = a < 0 ? flip[op] : same[op], strict = sym === '<' || sym === '>';
    var interval = (sym === '<' || sym === '≤') ? '(−∞, ' + fmt(rhs) + (strict ? ')' : ']') : (strict ? '(' : '[') + fmt(rhs) + ', ∞)';
    var steps = ['Start with ' + fmt(a) + 'x ' + (b < 0 ? '− ' + fmt(-b) : '+ ' + fmt(b)) + ' ' + same[op] + ' ' + fmt(c) + '.', 'Subtract ' + fmt(b) + ' from both sides: ' + fmt(a) + 'x ' + same[op] + ' ' + fmt(c - b) + '.',
      'Divide both sides by ' + fmt(a) + (a < 0 ? '. Because you divide by a negative number, the inequality sign flips to ' + sym + '.' : '. The sign stays the same.'), 'Solution: x ' + sym + ' ' + fmt(rhs) + '.'];
    return { answers: [{ label: 'Solution:', value: 'x ' + sym + ' ' + fmt(rhs) }, { label: 'Interval notation:', value: interval }], steps: steps };
  }

  function largeExponentCalc(v) {
    var b = v.base, e = v.exp;
    if (!q4Int(b) || !q4Int(e) || e < 0) return err('Enter a whole-number base and a whole-number exponent of 0 or more.');
    if (Math.abs(b) > 1e9 || e > 1e6) return err('Please use a base up to 1,000,000,000 and an exponent up to 1,000,000.');
    if (Math.abs(b) > 1 && e * Math.log10(Math.abs(b)) > 20000) return err('That answer has more than 20,000 digits. Try a smaller base or exponent.');
    var r = BigInt(b) ** BigInt(e), s = (r < BigInt(0) ? -r : r).toString(), len = s.length;
    var sci = len === 1 ? s : s[0] + '.' + (s.slice(1, 10).replace(/0+$/, '') || '0') + ' × 10^' + (len - 1);
    var answers = [{ label: fmt(b) + '^' + fmt(e) + ' =', value: q4BigText(r) }, { label: 'Number of digits:', value: q4Commas(len) }, { label: 'Scientific notation:', value: (r < BigInt(0) ? '-' : '') + sci }];
    var steps = ['Multiply ' + fmt(b) + ' by itself ' + fmt(e) + ' times, using exact whole-number arithmetic so no digits are rounded.', 'The result has ' + q4Commas(len) + ' digits, so in scientific notation it is ' + (r < BigInt(0) ? '-' : '') + sci + '.'];
    if (len > 30 && len <= 600) steps.push('Full value: ' + (r < BigInt(0) ? '-' : '') + s + '.');
    else if (len > 600) steps.push('First 40 digits: ' + s.slice(0, 40) + '… and last 40 digits: …' + s.slice(-40) + '.');
    return { answers: answers, steps: steps };
  }

  function percentToleranceCalc(v) {
    var n = v.nominal, t = v.tol, m = v.measured;
    if (!isNum(n) || !isNum(t) || t < 0) return err('Enter the nominal (target) value and a tolerance of 0% or more.');
    var abs = Math.abs(n) * t / 100, lo = n - abs, hi = n + abs;
    var answers = [{ label: 'Lowest allowed value:', value: fmt(q4Clean(lo)) }, { label: 'Highest allowed value:', value: fmt(q4Clean(hi)) }, { label: 'Tolerance as ± amount:', value: '± ' + fmt(q4Clean(abs)) }];
    var steps = ['Tolerance amount = nominal × tolerance ÷ 100 = ' + fmt(n) + ' × ' + fmt(t) + ' ÷ 100 = ' + fmt(q4Clean(abs)) + '.', 'Lowest = ' + fmt(n) + ' − ' + fmt(q4Clean(abs)) + ' = ' + fmt(q4Clean(lo)) + ' and highest = ' + fmt(n) + ' + ' + fmt(q4Clean(abs)) + ' = ' + fmt(q4Clean(hi)) + '.'];
    if (isNum(m)) {
      var ok = m >= lo - 1e-12 && m <= hi + 1e-12, dev = n === 0 ? null : (m - n) / Math.abs(n) * 100;
      answers.push({ label: 'Measured value ' + fmt(m) + ':', value: ok ? 'Within tolerance' : 'Out of tolerance' });
      if (dev !== null) { answers.push({ label: 'Deviation from nominal:', value: fmt(q4Clean(dev)) + '%' }); steps.push('The measured value ' + fmt(m) + ' is ' + fmt(q4Clean(dev)) + '% from the nominal, so it is ' + (ok ? 'inside' : 'outside') + ' the ±' + fmt(t) + '% limit.'); }
    }
    return { answers: answers, steps: steps };
  }

  function simplifyRadicalsCalc(v) {
    var n = v.n, k = v.index;
    if (!q4Int(n) || !q4Int(k) || k < 2 || k > 10) return err('Enter a whole number under the root and a root index from 2 to 10.');
    if (Math.abs(n) > 1e12) return err('Please use a number up to 1,000,000,000,000.');
    if (n < 0 && k % 2 === 0) return err('An even root of a negative number is not a real number.');
    var sign = n < 0 ? -1 : 1, m = Math.abs(n);
    if (m === 0) return { answers: [{ label: 'Simplified:', value: '0' }], steps: ['The ' + k + '-th root of 0 is 0.'] };
    var fs = primeFactors(m), counts = {}, order = [];
    fs.forEach(function (p) { if (!counts[p]) { counts[p] = 0; order.push(p); } counts[p]++; });
    var out = 1, inn = 1, parts = [];
    order.forEach(function (p) { var e = counts[p], q = Math.floor(e / k), r = e % k; out *= Math.pow(p, q); inn *= Math.pow(p, r); parts.push(p + (e > 1 ? q4Sup(e) : '')); });
    out *= sign;
    var sym = q4RadSym(k), res;
    if (inn === 1) res = fmt(out);
    else res = (out === 1 ? '' : out === -1 ? '-' : fmt(out)) + sym + (k === 2 ? '' : '') + fmt(inn);
    var steps = ['Factor ' + fmt(m) + ' into primes: ' + (m === 1 ? '1' : parts.join(' × ')) + '.', 'For a ' + (k === 2 ? 'square' : k === 3 ? 'cube' : k + 'th') + ' root, every group of ' + k + ' equal prime factors comes out of the root as one factor.', 'Outside the root: ' + fmt(out) + '. Left inside: ' + fmt(inn) + '.', 'Simplified: ' + res + '.'];
    var dec = sign * Math.pow(m, 1 / k);
    return { answers: [{ label: 'Simplified form:', value: res }, { label: 'Decimal value:', value: fmt(q4Clean(dec)) }], steps: steps };
  }

  function absoluteValueCalc(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a number.');
    return { answers: [{ label: '|' + fmt(x) + '| =', value: fmt(Math.abs(x)) }, { label: 'Distance from zero on the number line:', value: fmt(Math.abs(x)) + ' units' }],
      steps: [x < 0 ? 'The number is negative, so the absolute value removes the minus sign: |' + fmt(x) + '| = ' + fmt(-x) + '.' : 'The number is zero or positive, so the absolute value is unchanged: |' + fmt(x) + '| = ' + fmt(x) + '.', 'Absolute value is the distance from 0 on the number line, so it is never negative.'] };
  }
  function absoluteDifferenceCalc(v) {
    var a = v.a, b = v.b;
    if (!isNum(a) || !isNum(b)) return err('Enter both numbers.');
    var d = q4Clean(Math.abs(a - b));
    return { answers: [{ label: '|a − b| =', value: fmt(d) }, { label: 'Signed difference a − b:', value: fmt(q4Clean(a - b)) }],
      steps: ['Subtract the numbers: ' + fmt(a) + ' − ' + (b < 0 ? '(' + fmt(b) + ')' : fmt(b)) + ' = ' + fmt(q4Clean(a - b)) + '.', 'Take the absolute value: |' + fmt(q4Clean(a - b)) + '| = ' + fmt(d) + '. This is the distance between the two numbers on the number line.'] };
  }

  function pascalsTriangleCalc(v) {
    var n = v.rows;
    if (!q4Int(n) || n < 1 || n > 20) return err('Enter a number of rows from 1 to 20.');
    var rows = [[1]];
    for (var i = 1; i < n; i++) { var p = rows[i - 1], r = [1]; for (var j = 1; j < i; j++) r.push(p[j - 1] + p[j]); r.push(1); rows.push(r); }
    var last = rows[n - 1];
    var steps = ['Each number is the sum of the two numbers directly above it, and each row starts and ends with 1.'];
    rows.forEach(function (r, i) { steps.push('Row ' + i + ': ' + r.join(' ')); });
    return { answers: [{ label: 'Row ' + (n - 1) + ' (row ' + n + ' counting from 1):', value: last.join(' ') }, { label: 'Sum of that row (2^' + (n - 1) + '):', value: q4Commas(Math.pow(2, n - 1)) }, { label: 'Numbers in the triangle:', value: String(n * (n + 1) / 2) }], steps: steps };
  }

  function combWithRepCalc(v) {
    var n = v.n, r = v.r;
    if (!q4Int(n) || !q4Int(r) || n < 1 || r < 0 || n > 2000 || r > 2000) return err('Enter whole numbers: n from 1 to 2000 (types of items) and r from 0 to 2000 (items chosen).');
    var res = BigInt(1), top = n - 1;
    for (var i = 1; i <= r; i++) res = res * BigInt(top + i) / BigInt(i);
    var ord = BigInt(n) ** BigInt(r);
    return { answers: [{ label: 'Combinations with repetition:', value: q4BigText(res) }, { label: 'Ordered choices with repetition (n^r):', value: q4BigText(ord) }],
      steps: ['The formula is C(n + r − 1, r) = (n + r − 1)! ÷ (r! (n − 1)!), with n = ' + n + ' and r = ' + r + '.', 'That is C(' + (n + r - 1) + ', ' + r + '), which equals ' + q4BigText(res) + '.', 'The order of the items does not matter and each item can be chosen again.'] };
  }

  function multifactorialCalc(v) {
    var n = v.n, k = v.k;
    if (!q4Int(n) || !q4Int(k) || n < 0 || n > 3000 || k < 1 || k > 10) return err('Enter n from 0 to 3000 and a step k from 1 to 10.');
    var res = BigInt(1), terms = [];
    for (var x = n; x > 0; x -= k) { res *= BigInt(x); terms.push(x); }
    var bangs = new Array(k + 1).join('!');
    var shown = terms.length > 12 ? terms.slice(0, 5).join(' × ') + ' × … × ' + terms.slice(-3).join(' × ') : (terms.join(' × ') || '1');
    return { answers: [{ label: n + bangs + ' =', value: q4BigText(res) }, { label: 'Number of factors multiplied:', value: String(terms.length || 1) }],
      steps: ['A multifactorial with step ' + k + ' multiplies n, n − ' + k + ', n − ' + (2 * k) + ' and so on, down to the last positive number.', n + bangs + ' = ' + shown + ' = ' + q4BigText(res) + '.'] };
  }

  function circularPermCalc(v) {
    var n = v.n, t = v.type;
    if (!q4Int(n) || n < 1 || n > 500) return err('Enter a whole number of objects from 1 to 500.');
    var f = BigInt(1); for (var i = 2; i < n; i++) f *= BigInt(i);
    var flip = t === 'flip' && n >= 3, res = flip ? f / BigInt(2) : f;
    return { answers: [{ label: flip ? 'Circular arrangements (flips count as the same):' : 'Circular arrangements:', value: q4BigText(res) }, { label: 'Ordinary (line) arrangements n!:', value: q4BigText(f * BigInt(n)) }],
      steps: ['In a circle there is no first seat, so fix one object in place and arrange the other ' + (n - 1) + ' in a line: (n − 1)! = ' + q4BigText(f) + '.'].concat(flip ? ['A necklace or bracelet can be turned over, so each arrangement is the same as its mirror image: divide by 2 to get ' + q4BigText(res) + '.'] : ['Rotations of the same seating count as one arrangement, which is why the answer is (n − 1)! and not n!.']) };
  }

  function commonFactorsCalc(v) {
    var L = parseList(v.list);
    if (!L || L.length < 2 || L.length > 8 || !L.every(function (x) { return q4Int(x) && x > 0 && x <= 1e12; })) return err('Enter 2 to 8 positive whole numbers separated by commas, such as 24, 36, 60.');
    var g = L.reduce(function (a, b) { return gcd(a, b); }), cf = q4Divisors(g);
    return { answers: [{ label: 'Common factors:', value: cf.join(', ') }, { label: 'Greatest common factor:', value: fmt(g) }, { label: 'Number of common factors:', value: String(cf.length) }],
      steps: ['The greatest common factor (GCF) of ' + L.join(', ') + ' is ' + fmt(g) + '.', 'Every common factor divides the GCF, so list the factors of ' + fmt(g) + ': ' + cf.join(', ') + '.'] };
  }

  function factorsCalc(v) {
    var n = v.n;
    if (!q4Int(n) || n < 1 || n > 1e12) return err('Enter a whole number from 1 to 1,000,000,000,000.');
    var d = q4Divisors(n), pf = n === 1 ? [] : primeFactors(n), pairs = [];
    for (var i = 0; i < d.length / 2; i++) pairs.push(d[i] + ' × ' + d[d.length - 1 - i]);
    var sum = d.reduce(function (a, b) { return a + b; }, 0), ps = d.length === 2 ? 'prime' : n === 1 ? 'neither prime nor composite' : 'composite';
    var counts = {}, ord = []; pf.forEach(function (p) { if (!counts[p]) { counts[p] = 0; ord.push(p); } counts[p]++; });
    var pstr = n === 1 ? '1' : ord.map(function (p) { return p + (counts[p] > 1 ? q4Sup(counts[p]) : ''); }).join(' × ');
    return { answers: [{ label: 'Factors of ' + fmt(n) + ':', value: d.length > 60 ? d.slice(0, 30).join(', ') + ', … (' + d.length + ' in all)' : d.join(', ') }, { label: 'Number of factors:', value: String(d.length) }, { label: 'Prime factorization:', value: pstr }, { label: 'Sum of the factors:', value: q4Commas(sum) }, { label: 'Type of number:', value: ps }],
      steps: ['Test every whole number up to √' + fmt(n) + ' ≈ ' + fmt(q4Clean(Math.sqrt(n))) + '; each one that divides ' + fmt(n) + ' evenly pairs with a second factor.', 'Factor pairs: ' + pairs.join(', ') + '.', 'Prime factorization: ' + pstr + '.'] };
  }

  function multiplesCalc(v) {
    var n = v.n, c = v.count;
    if (!q4Int(n) || n === 0 || Math.abs(n) > 1e9 || !q4Int(c) || c < 1 || c > 100) return err('Enter a whole number (not 0) and how many multiples to list, from 1 to 100.');
    var L = []; for (var i = 1; i <= c; i++) L.push(n * i);
    return { answers: [{ label: 'First ' + c + ' multiples of ' + fmt(n) + ':', value: L.join(', ') }, { label: 'The ' + c + 'th multiple:', value: q4Commas(L[c - 1]) }, { label: 'Sum of these multiples:', value: q4Commas(n * c * (c + 1) / 2) }],
      steps: ['A multiple of ' + fmt(n) + ' is ' + fmt(n) + ' times a whole number: ' + fmt(n) + ' × 1, ' + fmt(n) + ' × 2, ' + fmt(n) + ' × 3, and so on.', 'The ' + c + 'th multiple is ' + fmt(n) + ' × ' + c + ' = ' + q4Commas(n * c) + '.'] };
  }

  function lcdCalc(v) {
    var items = String(v.list || '').split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (items.length < 2 || items.length > 10) return err('Enter 2 to 10 fractions separated by commas, such as 1/2, 3/4, 5/6.');
    var fr = items.map(function (t) { var m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(t); if (m) return +m[2] === 0 ? null : { n: +m[1], d: +m[2] }; if (/^-?\d+$/.test(t)) return { n: +t, d: 1 }; return null; });
    if (fr.some(function (f) { return !f; })) return err('Each fraction must look like 3/4 with a denominator that is not 0.');
    var l = 1; fr.forEach(function (f) { l = l / gcd(l, f.d) * f.d; });
    if (l > 1e12) return err('The least common denominator is too large to show.');
    var conv = fr.map(function (f) { return (f.n * (l / f.d)) + '/' + l; });
    var steps = ['The least common denominator (LCD) is the least common multiple of the denominators: ' + fr.map(function (f) { return f.d; }).join(', ') + '. LCM = ' + l + '.'];
    fr.forEach(function (f, i) { steps.push((f.d === 1 ? f.n : f.n + '/' + f.d) + ' × (' + (l / f.d) + '/' + (l / f.d) + ') = ' + conv[i] + '.'); });
    return { answers: [{ label: 'Least common denominator:', value: String(l) }, { label: 'Fractions rewritten:', value: conv.join(',  ') }], steps: steps };
  }

  function euclidCalc(v) {
    var a = v.a, b = v.b;
    if (!q4Int(a) || !q4Int(b) || a < 1 || b < 1 || a > 1e12 || b > 1e12) return err('Enter two positive whole numbers up to 1,000,000,000,000.');
    var x = Math.max(a, b), y = Math.min(a, b), steps = ['Euclid\'s algorithm repeats: divide the larger number by the smaller and keep the remainder, until the remainder is 0. The last non-zero remainder is the GCD.'];
    var s0 = 1, s1 = 0, t0 = 0, t1 = 1, p = x, q = y;
    while (q) { var k = Math.floor(p / q), r = p % q; steps.push(p + ' = ' + k + ' × ' + q + ' + ' + r); var ns = s0 - k * s1, nt = t0 - k * t1; s0 = s1; s1 = ns; t0 = t1; t1 = nt; p = q; q = r; }
    var g = p, lcm = x / g * y;
    steps.push('The last non-zero remainder is ' + g + ', so GCD(' + a + ', ' + b + ') = ' + g + '.');
    steps.push('Working back through the steps (the extended algorithm) gives Bézout\'s identity: ' + g + ' = ' + x + ' × (' + s0 + ') + ' + y + ' × (' + t0 + ').');
    return { answers: [{ label: 'GCD (greatest common divisor):', value: String(g) }, { label: 'LCM (least common multiple):', value: q4Commas(lcm) }, { label: 'Bézout coefficients:', value: 'x = ' + s0 + ', y = ' + t0 + ' (for ' + x + 'x + ' + y + 'y)' }], steps: steps };
  }

  function goldenRatioCalc(v) {
    var a = v.value, w = v.which, phi = (1 + Math.sqrt(5)) / 2;
    if (!isNum(a) || a <= 0) return err('Enter a positive length.');
    var lg, sh, tot;
    if (w === 'short') { sh = a; lg = a * phi; } else if (w === 'total') { tot = a; lg = a / phi; sh = lg / phi; } else { lg = a; sh = a / phi; }
    tot = lg + sh;
    return { answers: [{ label: 'Longer part (a):', value: fmt(q4Clean(lg)) }, { label: 'Shorter part (b):', value: fmt(q4Clean(sh)) }, { label: 'Whole length (a + b):', value: fmt(q4Clean(tot)) }, { label: 'Golden ratio φ:', value: '1.618034' }],
      steps: ['Two parts are in the golden ratio when (a + b) ÷ a = a ÷ b = φ = (1 + √5) ÷ 2 ≈ 1.618034.', w === 'short' ? 'Longer part = shorter part × φ = ' + fmt(a) + ' × 1.618034 = ' + fmt(q4Clean(lg)) + '.' : w === 'total' ? 'Longer part = whole ÷ φ = ' + fmt(a) + ' ÷ 1.618034 = ' + fmt(q4Clean(lg)) + ', and the shorter part = longer ÷ φ = ' + fmt(q4Clean(sh)) + '.' : 'Shorter part = longer part ÷ φ = ' + fmt(a) + ' ÷ 1.618034 = ' + fmt(q4Clean(sh)) + '.', 'Check: whole ÷ longer = ' + fmt(q4Clean(tot / lg)) + ' and longer ÷ shorter = ' + fmt(q4Clean(lg / sh)) + '.'] };
  }

  function decimalToPercentCalc(v) {
    var x = v.x;
    if (!isNum(x)) return err('Enter a decimal number.');
    var p = q4Clean(x * 100);
    return { answers: [{ label: fmt(x) + ' as a percent:', value: fmt(p) + '%' }], steps: ['To change a decimal to a percent, multiply by 100 (move the decimal point two places to the right).', fmt(x) + ' × 100 = ' + fmt(p) + ', so ' + fmt(x) + ' = ' + fmt(p) + '%.'] };
  }
  function percentToDecimalCalc(v) {
    var p = v.p;
    if (!isNum(p)) return err('Enter a percent.');
    var d = q4Clean(p / 100);
    return { answers: [{ label: fmt(p) + '% as a decimal:', value: fmt(d) }], steps: ['To change a percent to a decimal, divide by 100 (move the decimal point two places to the left).', fmt(p) + ' ÷ 100 = ' + fmt(d) + ', so ' + fmt(p) + '% = ' + fmt(d) + '.'] };
  }

  function q4MixedIn(v) {
    var w = v.whole, n = v.num, d = v.den;
    if (!q4Int(w) || !q4Int(n) || !q4Int(d)) return { e: 'Enter whole numbers for the whole part, numerator and denominator.' };
    if (d <= 0) return { e: 'The denominator must be a positive whole number.' };
    if (n < 0) return { e: 'Enter the numerator as 0 or more. For a negative mixed number, make the whole number negative.' };
    return { w: w, n: n, d: d, neg: w < 0 || (w === 0 && Object.is(w, -0)) };
  }
  function mixedToDecimalCalc(v) {
    var m = q4MixedIn(v); if (m.e) return err(m.e);
    var sign = m.w < 0 ? -1 : 1, imp = Math.abs(m.w) * m.d + m.n, dec = q4Clean(sign * imp / m.d);
    return { answers: [{ label: 'Decimal:', value: fmt(dec) }, { label: 'As an improper fraction:', value: q4Frac(sign * imp, m.d).s }, { label: 'As a percent:', value: fmt(q4Clean(dec * 100)) + '%' }],
      steps: ['Divide the fraction part: ' + m.n + ' ÷ ' + m.d + ' = ' + fmt(q4Clean(m.n / m.d)) + '.', 'Add it to the whole number: ' + fmt(Math.abs(m.w)) + ' + ' + fmt(q4Clean(m.n / m.d)) + ' = ' + fmt(q4Clean(Math.abs(dec))) + (sign < 0 ? ', and the mixed number is negative, so the answer is ' + fmt(dec) + '.' : '.')] };
  }
  function mixedToImproperCalc(v) {
    var m = q4MixedIn(v); if (m.e) return err(m.e);
    var sign = m.w < 0 ? -1 : 1, imp = Math.abs(m.w) * m.d + m.n, s = q4Frac(sign * imp, m.d);
    return { answers: [{ label: 'Improper fraction:', value: sign * imp + '/' + m.d }, { label: 'Simplified:', value: s.s }, { label: 'Decimal:', value: fmt(q4Clean(sign * imp / m.d)) }],
      steps: ['Multiply the whole number by the denominator: ' + fmt(Math.abs(m.w)) + ' × ' + m.d + ' = ' + (Math.abs(m.w) * m.d) + '.', 'Add the numerator: ' + (Math.abs(m.w) * m.d) + ' + ' + m.n + ' = ' + imp + '.', 'Keep the same denominator: ' + (sign < 0 ? '−' : '') + imp + '/' + m.d + '.' + (s.s !== sign * imp + '/' + m.d ? ' In lowest terms that is ' + s.s + '.' : '')] };
  }
  function improperToMixedCalc(v) {
    var n = v.num, d = v.den;
    if (!q4Int(n) || !q4Int(d) || d === 0) return err('Enter a whole-number numerator and a denominator that is not 0.');
    if (d < 0) { n = -n; d = -d; }
    var neg = n < 0, a = Math.abs(n), w = Math.floor(a / d), r = a % d, s = q4Frac(r, d), sg = neg ? '−' : '';
    var res = r === 0 ? sg + w : (w === 0 ? sg + s.s : sg + w + ' ' + s.s);
    return { answers: [{ label: 'Mixed number:', value: res }, { label: 'Decimal:', value: fmt(q4Clean(n / d)) }],
      steps: ['Divide ' + a + ' by ' + d + ': ' + a + ' ÷ ' + d + ' = ' + w + ' with a remainder of ' + r + '.', 'The quotient ' + w + ' is the whole number and the remainder ' + r + ' is the new numerator over ' + d + ': ' + r + '/' + d + '.', r === 0 ? 'The remainder is 0, so the fraction is exactly the whole number ' + sg + w + '.' : 'Simplify the fraction part: ' + r + '/' + d + ' = ' + s.s + '. Mixed number: ' + res + '.'] };
  }

  function compareFractionsCalc(v) {
    var a = v.a, b = v.b, c = v.c, d = v.d;
    if (![a, b, c, d].every(q4Int) || b === 0 || d === 0) return err('Enter whole numbers for both fractions. The denominators cannot be 0.');
    var f1 = q4Frac(a, b), f2 = q4Frac(c, d), l = a * Math.sign(b) * Math.abs(d), r = c * Math.sign(d) * Math.abs(b);
    var rel = l > r ? '>' : l < r ? '<' : '=';
    var x = fmt(q4Clean(a / b)), y = fmt(q4Clean(c / d));
    return { answers: [{ label: 'Comparison:', value: a + '/' + b + ' ' + rel + ' ' + c + '/' + d }, { label: 'Larger fraction:', value: rel === '=' ? 'They are equal' : (rel === '>' ? a + '/' + b : c + '/' + d) }, { label: 'As decimals:', value: x + ' and ' + y }],
      steps: ['Cross-multiply: ' + a + ' × ' + Math.abs(d) + ' = ' + l + ' and ' + c + ' × ' + Math.abs(b) + ' = ' + r + '.', (l === r ? 'The cross products are equal, so the fractions are equal.' : 'Since ' + l + (l > r ? ' > ' : ' < ') + r + ', the first fraction is ' + (l > r ? 'greater' : 'less') + ' than the second.'), 'Check with decimals: ' + x + (rel === '=' ? ' = ' : rel === '>' ? ' > ' : ' < ') + y + '.'] };
  }

  function equivalentFractionsCalc(v) {
    var n = v.num, d = v.den, c = v.count;
    if (!q4Int(n) || !q4Int(d) || d === 0 || !q4Int(c) || c < 1 || c > 20) return err('Enter a whole-number numerator and denominator (not 0) and a count from 1 to 20.');
    var s = q4Frac(n, d), L = [];
    for (var k = 1; k <= c; k++) L.push((s.n * k) + '/' + (s.d * k));
    return { answers: [{ label: 'Simplest form:', value: s.s }, { label: 'Equivalent fractions:', value: L.join(',  ') }, { label: 'Decimal value:', value: fmt(q4Clean(n / d)) }],
      steps: ['Divide the top and bottom by their greatest common factor ' + (gcd(n, d) || 1) + ' to get the simplest form ' + s.s + '.', 'Multiply the top and bottom of ' + s.n + '/' + s.d + ' by 1, 2, 3, … to get equivalent fractions: ' + L.join(', ') + '.', 'Every fraction in the list equals ' + fmt(q4Clean(n / d)) + ' as a decimal.'] };
  }

  function orderFractionsCalc(v) {
    var items = String(v.list || '').split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (items.length < 2 || items.length > 20) return err('Enter 2 to 20 fractions or decimals separated by commas, such as 3/4, 2/3, 0.7.');
    var vals = [];
    for (var i = 0; i < items.length; i++) {
      var t = items[i], m = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(t), x;
      if (m) { if (+m[2] === 0) return err('A fraction cannot have 0 as its denominator.'); x = +m[1] / +m[2]; }
      else if (/^-?\d*\.?\d+$/.test(t)) x = Number(t);
      else return err('"' + t + '" is not a fraction like 3/4 or a number like 0.7.');
      vals.push({ t: t, x: x });
    }
    var desc = v.order === 'desc', sorted = vals.slice().sort(function (p, q) { return desc ? q.x - p.x : p.x - q.x; });
    var sign = desc ? ' > ' : ' < ';
    return { answers: [{ label: desc ? 'Greatest to least:' : 'Least to greatest:', value: sorted.map(function (o) { return o.t; }).join(sign) }, { label: 'Smallest:', value: vals.reduce(function (a, b) { return b.x < a.x ? b : a; }).t }, { label: 'Largest:', value: vals.reduce(function (a, b) { return b.x > a.x ? b : a; }).t }],
      steps: ['Change each fraction to a decimal so they can be compared directly: ' + vals.map(function (o) { return o.t + ' = ' + fmt(q4Clean(o.x)); }).join('; ') + '.', 'Put the decimals in ' + (desc ? 'descending' : 'ascending') + ' order and write the original fractions in that order: ' + sorted.map(function (o) { return o.t; }).join(sign) + '.'] };
  }

  var q4Places = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions', 'ten trillions', 'hundred trillions'];
  var q4Dec = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths', 'hundred-thousandths', 'millionths', 'ten-millionths', 'hundred-millionths', 'billionths'];
  function q4Digits(x) {
    if (!isNum(x) || Math.abs(x) >= 1e15) return null;
    var s = String(Math.abs(x)); if (/e/i.test(s)) return null;
    var p = s.split('.'), ip = p[0], fp = p[1] || '', out = [];
    if (fp.length > q4Dec.length) return null;
    for (var i = 0; i < ip.length; i++) out.push({ d: +ip[i], pw: ip.length - 1 - i, name: q4Places[ip.length - 1 - i] });
    for (var j = 0; j < fp.length; j++) out.push({ d: +fp[j], pw: -(j + 1), name: q4Dec[j] });
    return out;
  }
  function expandedFormCalc(v) {
    var x = v.n, ds = q4Digits(x);
    if (!ds) return err('Enter a number below 1,000,000,000,000,000 with up to 9 decimal places.');
    var parts = ds.filter(function (o) { return o.d !== 0; }).map(function (o) { return { val: q4Clean(o.d * Math.pow(10, o.pw)), prod: o.d + ' × ' + fmt(q4Clean(Math.pow(10, o.pw))) }; });
    if (!parts.length) return { answers: [{ label: 'Expanded form:', value: '0' }], steps: ['Zero has no non-zero digits, so its expanded form is just 0.'] };
    var sg = x < 0 ? 'Negative: ' : '';
    return { answers: [{ label: 'Expanded form:', value: sg + parts.map(function (p) { return fmt(p.val); }).join(' + ') }, { label: 'Expanded form with multiplication:', value: sg + parts.map(function (p) { return '(' + p.prod + ')'; }).join(' + ') }],
      steps: ['Write each digit with the value of its place: ' + ds.filter(function (o) { return o.d !== 0; }).map(function (o) { return o.d + ' in the ' + o.name + ' place = ' + fmt(q4Clean(o.d * Math.pow(10, o.pw))); }).join('; ') + '.', 'Add the place values to get back to ' + fmt(x) + '.'] };
  }
  function placeValueCalc(v) {
    var x = v.n, ds = q4Digits(x);
    if (!ds) return err('Enter a number below 1,000,000,000,000,000 with up to 9 decimal places.');
    var steps = ['Each digit has a place that tells its value. Moving left, each place is worth 10 times more.'];
    ds.forEach(function (o) { steps.push('The digit ' + o.d + ' is in the ' + o.name + ' place, so it is worth ' + fmt(q4Clean(o.d * Math.pow(10, o.pw))) + '.'); });
    var first = ds[0];
    return { answers: [{ label: 'Number of digits:', value: String(ds.length) }, { label: 'Leading digit ' + first.d + ' is in the:', value: first.name + ' place' }, { label: 'Value of the leading digit:', value: q4Commas(fmt(q4Clean(first.d * Math.pow(10, first.pw)))) }, { label: 'Last digit ' + ds[ds.length - 1].d + ' is in the:', value: ds[ds.length - 1].name + ' place' }], steps: steps };
  }

  function roundToMultipleCalc(v) {
    var x = v.x, m = v.m, mode = v.mode;
    if (!isNum(x) || !isNum(m) || m <= 0) return err('Enter a number and a positive multiple to round to.');
    var q = x / m, k = mode === 'up' ? Math.ceil(q - 1e-12) : mode === 'down' ? Math.floor(q + 1e-12) : Math.floor(q + 0.5 + 1e-12);
    var r = q4Clean(k * m), how = mode === 'up' ? 'rounded up' : mode === 'down' ? 'rounded down' : 'rounded to the nearest';
    var lo = q4Clean(Math.floor(q + 1e-12) * m), hi = q4Clean(Math.ceil(q - 1e-12) * m);
    return { answers: [{ label: fmt(x) + ' ' + how + ' multiple of ' + fmt(m) + ':', value: fmt(r) }, { label: 'Multiple below and above:', value: fmt(lo) + ' and ' + fmt(hi) }, { label: 'Change:', value: fmt(q4Clean(r - x)) }],
      steps: ['Divide by the multiple: ' + fmt(x) + ' ÷ ' + fmt(m) + ' = ' + fmt(q4Clean(q)) + '.', 'Round that quotient ' + (mode === 'up' ? 'up' : mode === 'down' ? 'down' : 'to the nearest whole number') + ': ' + k + '.', 'Multiply back: ' + k + ' × ' + fmt(m) + ' = ' + fmt(r) + '.'] };
  }

  function q4Col(a, b, sub) {
    var A = String(a), B = String(b), n = Math.max(A.length, B.length), names = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions', 'ten trillions', 'hundred trillions'];
    A = new Array(n - A.length + 1).join('0') + A; B = new Array(n - B.length + 1).join('0') + B;
    var out = [], carry = 0, res = '';
    for (var i = n - 1; i >= 0; i--) {
      var x = +A[i], y = +B[i], pos = names[n - 1 - i] || 'next';
      if (!sub) { var t = x + y + carry; out.push('The ' + pos + ' column: ' + x + ' + ' + y + (carry ? ' + ' + carry + ' carried' : '') + ' = ' + t + (t > 9 ? ', so write ' + (t % 10) + ' and carry 1.' : ', so write ' + t + '.')); res = (t % 10) + res; carry = t > 9 ? 1 : 0; }
      else { var xx = x - carry, bor = 0; if (xx < y) { xx += 10; bor = 1; } out.push('The ' + pos + ' column: ' + (carry ? x + ' − 1 borrowed = ' + (x - carry) : x) + (bor ? ', borrow 1 to make ' + xx : '') + '; ' + xx + ' − ' + y + ' = ' + (xx - y) + '.'); res = (xx - y) + res; carry = bor; }
    }
    if (!sub && carry) { out.push('Write the final carry 1 in front.'); res = '1' + res; }
    return { res: res.replace(/^0+(?=\d)/, ''), steps: out };
  }
  function longAdditionCalc(v) {
    var a = v.a, b = v.b;
    if (!q4Int(a) || !q4Int(b) || a < 0 || b < 0 || a >= 1e15 || b >= 1e15) return err('Enter two whole numbers of 0 or more, each below 1,000,000,000,000,000.');
    var c = q4Col(a, b, false);
    return { answers: [{ label: fmt(a) + ' + ' + fmt(b) + ' =', value: q4Commas(c.res) }], steps: ['Line the numbers up by place value and add from the right (the ones column) to the left.'].concat(c.steps, ['The sum is ' + q4Commas(c.res) + '.']) };
  }
  function longSubtractionCalc(v) {
    var a = v.a, b = v.b;
    if (!q4Int(a) || !q4Int(b) || a < 0 || b < 0 || a >= 1e15 || b >= 1e15) return err('Enter two whole numbers of 0 or more, each below 1,000,000,000,000,000.');
    if (b > a) return err('The second number must not be larger than the first, or the answer is negative. Swap them or use the absolute difference calculator.');
    var c = q4Col(a, b, true);
    return { answers: [{ label: fmt(a) + ' − ' + fmt(b) + ' =', value: q4Commas(c.res) }], steps: ['Line the numbers up by place value and subtract from the right (the ones column) to the left, borrowing when the top digit is smaller.'].concat(c.steps, ['The difference is ' + q4Commas(c.res) + '.']) };
  }

  function diamondProblemCalc(v) {
    var p = v.prod, s = v.sum;
    if (!isNum(p) || !isNum(s)) return err('Enter the product (top) and the sum (bottom).');
    var D = s * s - 4 * p;
    if (D < 0) return err('No real numbers have that product and sum, because s² − 4p is negative (' + fmt(D) + ').');
    var r = Math.sqrt(D), x = q4Clean((s - r) / 2), y = q4Clean((s + r) / 2), whole = q4Int(x) && q4Int(y);
    return { answers: [{ label: 'The two numbers:', value: fmt(x) + ' and ' + fmt(y) }, { label: 'Check product:', value: fmt(q4Clean(x * y)) }, { label: 'Check sum:', value: fmt(q4Clean(x + y)) }],
      steps: ['Left and right corners are two numbers that multiply to the top (' + fmt(p) + ') and add to the bottom (' + fmt(s) + ').', 'They are the solutions of t² − ' + fmt(s) + 't + ' + fmt(p) + ' = 0, so t = (' + fmt(s) + ' ± √' + fmt(D) + ') ÷ 2.', 'The numbers are ' + fmt(x) + ' and ' + fmt(y) + (whole ? '.' : ', which are not whole numbers, so this diamond cannot be solved with integers.')] };
  }

  function inverseTrigCalc(v) {
    var x = v.x, f = v.fn, r;
    if (!isNum(x)) return err('Enter a number.');
    if ((f === 'asin' || f === 'acos') && Math.abs(x) > 1) return err('For arcsin and arccos the input must be between −1 and 1.');
    if ((f === 'acsc' || f === 'asec') && Math.abs(x) < 1) return err('For arccsc and arcsec the input must be 1 or more, or −1 or less.');
    var nm = { asin: 'arcsin (sin⁻¹)', acos: 'arccos (cos⁻¹)', atan: 'arctan (tan⁻¹)', acsc: 'arccsc (csc⁻¹)', asec: 'arcsec (sec⁻¹)', acot: 'arccot (cot⁻¹)' };
    if (!nm[f]) return err('Choose an inverse trig function.');
    if (f === 'asin') r = Math.asin(x); else if (f === 'acos') r = Math.acos(x); else if (f === 'atan') r = Math.atan(x);
    else if (f === 'acsc') r = Math.asin(1 / x); else if (f === 'asec') r = Math.acos(1 / x); else r = x === 0 ? Math.PI / 2 : (x > 0 ? Math.atan(1 / x) : Math.atan(1 / x) + Math.PI);
    var deg = r * 180 / Math.PI;
    return { answers: [{ label: nm[f].split(' ')[0] + '(' + fmt(x) + ') in degrees:', value: fmt(q4Clean(deg)) + '°' }, { label: 'In radians:', value: fmt(q4Clean(r)) }, { label: 'In terms of π:', value: fmt(q4Clean(r / Math.PI)) + 'π' }],
      steps: ['The ' + nm[f] + ' function gives the angle whose ' + { asin: 'sine', acos: 'cosine', atan: 'tangent', acsc: 'cosecant', asec: 'secant', acot: 'cotangent' }[f] + ' is ' + fmt(x) + '.', (f === 'acsc' || f === 'asec' || f === 'acot') ? 'Use the reciprocal relationship: the answer is found from the ' + (f === 'acsc' ? 'arcsin' : f === 'asec' ? 'arccos' : 'arctan') + ' of 1 ÷ ' + fmt(x) + '.' : 'Evaluate the function on the principal range.', 'Result: ' + fmt(q4Clean(r)) + ' radians = ' + fmt(q4Clean(deg)) + '°.'] };
  }

  function sumListCalc(v) {
    var L = parseList(v.list);
    if (!L || L.length < 1 || L.length > 2000) return err('Enter numbers separated by commas, spaces or new lines (up to 2000).');
    var s = L.reduce(function (a, b) { return a + b; }, 0), n = L.length, mean = s / n;
    var steps = ['Add all ' + n + ' numbers' + (n <= 12 ? ': ' + L.map(fmt).join(' + ') + ' = ' + fmt(q4Clean(s)) + '.' : ' together to get ' + fmt(q4Clean(s)) + '.'), 'The average is the sum divided by the count: ' + fmt(q4Clean(s)) + ' ÷ ' + n + ' = ' + fmt(q4Clean(mean)) + '.'];
    return { answers: [{ label: 'Sum:', value: fmt(q4Clean(s)) }, { label: 'Count:', value: String(n) }, { label: 'Average (mean):', value: fmt(q4Clean(mean)) }, { label: 'Smallest:', value: fmt(Math.min.apply(null, L)) }, { label: 'Largest:', value: fmt(Math.max.apply(null, L)) }], steps: steps };
  }

  /* ================= Batch 4C: geometry, statistics tools, physics, time, conversions, construction ================= */
  function q4N(x) { return isNum(x); }
  function q4R(x, d) { d = d == null ? 6 : d; return fmt(Number(x.toPrecision(d + 4)) && Number(Number(x.toPrecision(12)).toFixed(d))); }
  function q4G(x) { x = Number(x); if (!isFinite(x)) return String(x); var a = Math.abs(x); if (a !== 0 && (a < 1e-3 || a >= 1e13)) { var m = /^(-?[\d.]+)e([+-])(\d+)$/.exec(x.toExponential(5).replace(/\.?0+e/, 'e')); return m[1] + ' × 10^' + (m[2] === '-' ? '-' : '') + m[3]; } return fmt(Number(x.toPrecision(8))); }
  function q4Pi(x) { return Math.PI * x; }

  /* ---- geometry ---- */
  function hemisphereCalc(v) {
    var x = v.val, g = v.given, r;
    if (!q4N(x) || x <= 0) return err('Enter a positive number.');
    if (g === 'd') r = x / 2; else if (g === 'v') r = Math.cbrt(3 * x / (2 * Math.PI)); else if (g === 'a') r = Math.sqrt(x / (3 * Math.PI)); else r = x;
    var base = Math.PI * r * r, curved = 2 * base, total = 3 * base, vol = 2 / 3 * Math.PI * r * r * r;
    var how = g === 'd' ? 'Radius = diameter ÷ 2 = ' + q4G(x) + ' ÷ 2 = ' + q4G(r) + '.' : g === 'v' ? 'Radius = ∛(3V ÷ 2π) = ∛(3 × ' + q4G(x) + ' ÷ 6.283185) = ' + q4G(r) + '.' : g === 'a' ? 'Radius = √(total surface area ÷ 3π) = √(' + q4G(x) + ' ÷ 9.424778) = ' + q4G(r) + '.' : 'Radius r = ' + q4G(r) + '.';
    return { answers: [{ label: 'Radius:', value: q4G(r) }, { label: 'Diameter:', value: q4G(2 * r) }, { label: 'Volume (2/3 π r³):', value: q4G(vol) }, { label: 'Curved surface area (2π r²):', value: q4G(curved) }, { label: 'Base area (π r²):', value: q4G(base) }, { label: 'Total surface area (3π r²):', value: q4G(total) }],
      steps: [how, 'Volume = (2/3) × π × r³ = (2/3) × 3.141593 × ' + q4G(r) + '³ = ' + q4G(vol) + '.', 'Curved surface = 2πr² = ' + q4G(curved) + ' and the flat circular base = πr² = ' + q4G(base) + '.', 'Total surface area = curved surface + base = 3πr² = ' + q4G(total) + '. A hemisphere is exactly half of a sphere, so its volume is half of 4/3 π r³.'] };
  }
  function frustumPyramidCalc(v) {
    var a = v.a, b = v.b, h = v.h;
    if (!q4N(a) || !q4N(b) || !q4N(h) || a <= 0 || b < 0 || h <= 0) return err('Enter positive lengths for the base side and height, and a top side of 0 or more.');
    if (b > a) return err('The top side b should not be longer than the bottom side a. Swap them or flip the shape.');
    var A1 = a * a, A2 = b * b, vol = h / 3 * (A1 + A2 + Math.sqrt(A1 * A2)), s = Math.sqrt(h * h + Math.pow((a - b) / 2, 2)), lat = 2 * (a + b) * s, tot = lat + A1 + A2;
    return { answers: [{ label: 'Volume:', value: q4G(vol) }, { label: 'Slant height:', value: q4G(s) }, { label: 'Lateral surface area:', value: q4G(lat) }, { label: 'Total surface area:', value: q4G(tot) }, { label: 'Base area / top area:', value: q4G(A1) + ' / ' + q4G(A2) }],
      steps: ['Base area A₁ = a² = ' + q4G(a) + '² = ' + q4G(A1) + ' and top area A₂ = b² = ' + q4G(A2) + '.', 'Volume = (h ÷ 3) × (A₁ + A₂ + √(A₁ × A₂)) = (' + q4G(h) + ' ÷ 3) × (' + q4G(A1) + ' + ' + q4G(A2) + ' + ' + q4G(Math.sqrt(A1 * A2)) + ') = ' + q4G(vol) + '.', 'Slant height s = √(h² + ((a − b) ÷ 2)²) = ' + q4G(s) + '.', 'Lateral area = 2(a + b) × s = ' + q4G(lat) + ', and total surface area = lateral + A₁ + A₂ = ' + q4G(tot) + '.'] };
  }

  /* ---- statistics and generators ---- */
  function descriptiveStatsCalc(v) {
    var L = parseList(v.list);
    if (!L || L.length < 2 || L.length > 5000) return err('Enter at least 2 numbers separated by commas, spaces or new lines.');
    var n = L.length, s = L.slice().sort(function (a, b) { return a - b; }), sum = L.reduce(function (a, b) { return a + b; }, 0), mean = sum / n;
    var ss = L.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0), vs = ss / (n - 1), vp = ss / n;
    var cnt = {}, best = 0; L.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > best) best = cnt[x]; });
    var modes = best > 1 ? Object.keys(cnt).filter(function (k) { return cnt[k] === best; }).map(Number).sort(function (a, b) { return a - b; }) : [];
    var q = quartilesOf(s);
    return { answers: [{ label: 'Count:', value: String(n) }, { label: 'Sum:', value: q4G(sum) }, { label: 'Mean:', value: q4G(mean) }, { label: 'Median:', value: q4G(q.q2) }, { label: 'Mode:', value: modes.length ? modes.map(q4G).join(', ') : 'none (no repeated value)' },
      { label: 'Minimum / Maximum:', value: q4G(s[0]) + ' / ' + q4G(s[n - 1]) }, { label: 'Range:', value: q4G(s[n - 1] - s[0]) }, { label: 'Q1 / Q3:', value: q4G(q.q1) + ' / ' + q4G(q.q3) }, { label: 'Interquartile range (IQR):', value: q4G(q.q3 - q.q1) },
      { label: 'Sample standard deviation (s):', value: q4G(Math.sqrt(vs)) }, { label: 'Population standard deviation (σ):', value: q4G(Math.sqrt(vp)) }, { label: 'Sample variance:', value: q4G(vs) }],
      steps: ['Sorted data: ' + (n <= 25 ? s.map(q4G).join(', ') : s.slice(0, 10).map(q4G).join(', ') + ', … , ' + s.slice(-5).map(q4G).join(', ')) + '.', 'Mean = sum ÷ count = ' + q4G(sum) + ' ÷ ' + n + ' = ' + q4G(mean) + '. The median is the middle value of the sorted list: ' + q4G(q.q2) + '.', 'Sum of squared deviations = ' + q4G(ss) + '. Sample variance = ' + q4G(ss) + ' ÷ (n − 1) = ' + q4G(vs) + ', so s = ' + q4G(Math.sqrt(vs)) + '. Population variance divides by n instead: ' + q4G(vp) + '.', 'Quartiles use the median of the lower and upper halves: Q1 = ' + q4G(q.q1) + ', Q3 = ' + q4G(q.q3) + ', so IQR = ' + q4G(q.q3 - q.q1) + '.'] };
  }
  function votePercentCalc(v) {
    var lines = String(v.list || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean), rows = [];
    for (var i = 0; i < lines.length; i++) {
      var m = /^(.*?)[\s,:;=\-]+([\d,]+(?:\.\d+)?)$/.exec(lines[i]);
      if (!m) return err('Each line should look like "Name, 5200" (a name, then the number of votes).');
      var votes = Number(m[2].replace(/,/g, '')); if (!isFinite(votes) || votes < 0) return err('Vote counts must be 0 or more.');
      rows.push({ name: m[1].trim() || 'Candidate ' + (i + 1), votes: votes });
    }
    if (rows.length < 2 || rows.length > 30) return err('Enter 2 to 30 lines, one candidate or option per line.');
    var total = rows.reduce(function (a, r) { return a + r.votes; }, 0);
    if (total <= 0) return err('The total number of votes must be more than 0.');
    var sorted = rows.slice().sort(function (a, b) { return b.votes - a.votes; }), w = sorted[0], second = sorted[1];
    var pct = function (x) { return q4G(Math.round(x / total * 10000) / 100) + '%'; };
    var answers = rows.map(function (r) { return { label: r.name + ':', value: pct(r.votes) + ' (' + q4Commas(r.votes) + ' votes)' }; });
    answers.push({ label: 'Total votes:', value: q4Commas(total) });
    answers.push({ label: w.votes === second.votes ? 'Result:' : 'Leader:', value: w.votes === second.votes ? 'Tie between ' + w.name + ' and ' + second.name : w.name + ' with ' + pct(w.votes) });
    answers.push({ label: 'Margin between 1st and 2nd:', value: q4Commas(w.votes - second.votes) + ' votes (' + q4G(Math.round((w.votes - second.votes) / total * 10000) / 100) + ' points)' });
    answers.push({ label: 'Votes needed for a majority:', value: q4Commas(Math.floor(total / 2) + 1) });
    return { answers: answers, steps: ['Add all the votes to get the total: ' + rows.map(function (r) { return q4Commas(r.votes); }).join(' + ') + ' = ' + q4Commas(total) + '.', 'Each percentage is the candidate\'s votes ÷ total votes × 100, for example ' + w.name + ': ' + q4Commas(w.votes) + ' ÷ ' + q4Commas(total) + ' × 100 = ' + pct(w.votes) + '.', 'The margin is the difference between the top two candidates, and a majority is more than half of all votes cast: ' + q4Commas(Math.floor(total / 2) + 1) + '.'] };
  }
  function oddsFromProbCalc(v) {
    var p = v.p;
    if (!q4N(p) || p <= 0 || p >= 100) return err('Enter a probability above 0% and below 100%.');
    var n = Math.round(p * 100), d = 10000 - n, g = gcd(n, d), fa = n / g, fb = d / g;
    var ml = p >= 50 ? '−' + q4G(Math.round(p / (100 - p) * 10000) / 100) : '+' + q4G(Math.round((100 - p) / p * 10000) / 100);
    return { answers: [{ label: 'Odds in favor:', value: fa + ' : ' + fb }, { label: 'Odds against:', value: fb + ' : ' + fa }, { label: 'Decimal odds (1 ÷ p):', value: q4G(100 / p) }, { label: 'American (moneyline) odds:', value: ml }, { label: 'Probability as a decimal:', value: q4G(p / 100) }],
      steps: ['Odds in favor = probability ÷ (1 − probability) = ' + q4G(p) + '% ÷ ' + q4G(100 - p) + '% = ' + fa + ' : ' + fb + ' in lowest terms.', 'Odds against are the reverse: ' + fb + ' : ' + fa + '.', 'Decimal odds = 1 ÷ ' + q4G(p / 100) + ' = ' + q4G(100 / p) + '. Odds describe a chance as wins to losses; probability describes it as wins out of all outcomes.'] };
  }
  function probFromOddsCalc(v) {
    var a = v.a, b = v.b, t = v.type;
    if (!q4N(a) || !q4N(b) || a < 0 || b < 0 || a + b === 0) return err('Enter the two numbers of the odds (0 or more, not both 0).');
    var p = t === 'against' ? b / (a + b) : a / (a + b), other = 1 - p;
    return { answers: [{ label: 'Probability of the event:', value: q4G(Math.round(p * 1e6) / 1e4) + '%' }, { label: 'As a decimal:', value: q4G(p) }, { label: 'Probability it does not happen:', value: q4G(Math.round(other * 1e6) / 1e4) + '%' }, { label: 'As a fraction:', value: (function () { var n = t === 'against' ? b : a, g = gcd(n, a + b) || 1; return (n / g) + '/' + ((a + b) / g); })() }],
      steps: [t === 'against' ? 'Odds of ' + q4G(a) + ' : ' + q4G(b) + ' against mean ' + q4G(a) + ' chances it does not happen for every ' + q4G(b) + ' chances it does.' : 'Odds of ' + q4G(a) + ' : ' + q4G(b) + ' in favor mean ' + q4G(a) + ' chances it happens for every ' + q4G(b) + ' chances it does not.', 'Probability = favorable chances ÷ total chances = ' + q4G(t === 'against' ? b : a) + ' ÷ ' + q4G(a + b) + ' = ' + q4G(p) + '.', 'As a percent that is ' + q4G(Math.round(p * 1e6) / 1e4) + '%.'] };
  }

  function q4Rand(n) {
    var c = (typeof globalThis !== 'undefined' && globalThis.crypto) || (typeof window !== 'undefined' && (window.crypto || window.msCrypto));
    if (c && c.getRandomValues) { var lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do { c.getRandomValues(a); } while (a[0] >= lim); return a[0] % n; }
    return Math.floor(Math.random() * n);
  }
  function passwordGenCalc(v) {
    var len = v.len, cnt = v.count;
    if (!q4Int(len) || len < 4 || len > 128) return err('Choose a length from 4 to 128 characters.');
    if (!q4Int(cnt) || cnt < 1 || cnt > 20) return err('Choose how many passwords to make, from 1 to 20.');
    var sets = [];
    if (v.upper !== 'n') sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
    if (v.lower !== 'n') sets.push('abcdefghijkmnopqrstuvwxyz');
    if (v.digits !== 'n') sets.push('23456789');
    if (v.symbols !== 'n') sets.push('!@#$%^&*-_=+?');
    if (!sets.length) return err('Turn on at least one kind of character.');
    if (len < sets.length) return err('The length must be at least ' + sets.length + ' to include one of each chosen kind.');
    var pool = sets.join(''), out = [];
    for (var k = 0; k < cnt; k++) {
      var ch = sets.map(function (s) { return s[q4Rand(s.length)]; });
      while (ch.length < len) ch.push(pool[q4Rand(pool.length)]);
      for (var i = ch.length - 1; i > 0; i--) { var j = q4Rand(i + 1), t = ch[i]; ch[i] = ch[j]; ch[j] = t; }
      out.push(ch.join(''));
    }
    var bits = len * Math.log(pool.length) / Math.LN2, strength = bits < 40 ? 'Weak' : bits < 60 ? 'Fair' : bits < 80 ? 'Strong' : 'Very strong';
    var answers = out.map(function (p, i) { return { label: cnt > 1 ? 'Password ' + (i + 1) + ':' : 'Your password:', value: p }; });
    answers.push({ label: 'Strength:', value: strength + ' (about ' + Math.round(bits) + ' bits of entropy)' });
    return { answers: answers, steps: ['Each password is built from a pool of ' + pool.length + ' characters (look-alike characters such as 0, O, 1 and l are left out), picked with your browser\'s secure random number generator.', 'At least one character from each selected kind is included, then the characters are shuffled.', 'Entropy = length × log₂(pool size) = ' + len + ' × ' + q4G(Math.log(pool.length) / Math.LN2) + ' = ' + Math.round(bits) + ' bits. Passwords are made on your device and are not sent anywhere.'] };
  }
  function pinGenCalc(v) {
    var d = v.digits, cnt = v.count, mode = v.mode;
    if (!q4Int(d) || d < 3 || d > 12) return err('Choose a PIN length from 3 to 12 digits.');
    if (!q4Int(cnt) || cnt < 1 || cnt > 20) return err('Choose how many PINs to make, from 1 to 20.');
    var out = [], guard = 0;
    while (out.length < cnt && guard++ < 5000) {
      var s = ''; for (var i = 0; i < d; i++) s += q4Rand(10);
      if (mode === 'norepeat') { var ok = true; for (var a = 0; a < d - 1; a++) if (s[a] === s[a + 1]) ok = false; if (!ok) continue; }
      if (mode === 'strong') { var bad = false; for (var b = 0; b < d - 1; b++) { if (s[b] === s[b + 1]) bad = true; if (Math.abs(s[b + 1] - s[b]) === 1 && b < d - 2 && s[b + 2] - s[b + 1] === s[b + 1] - s[b]) bad = true; } if (bad) continue; }
      if (out.indexOf(s) < 0) out.push(s);
    }
    var answers = out.map(function (p, i) { return { label: cnt > 1 ? 'PIN ' + (i + 1) + ':' : 'Your PIN:', value: p }; });
    answers.push({ label: 'Possible ' + d + '-digit PINs:', value: q4Commas(Math.pow(10, d)) });
    return { answers: answers, steps: ['Each digit is chosen at random from 0 to 9 using your browser\'s secure random number generator.', mode === 'norepeat' ? 'PINs with the same digit twice in a row were skipped.' : mode === 'strong' ? 'PINs with repeated digits or runs like 123 and 321 were skipped, because they are the easiest to guess.' : 'Any combination of digits is allowed.', 'A ' + d + '-digit PIN has ' + q4Commas(Math.pow(10, d)) + ' possible combinations. PINs are made on your device and are not sent anywhere.'] };
  }
  function lotteryGenCalc(v) {
    var pick = v.pick, mx = v.max, sets = v.sets, bonusMax = isNum(v.bonus) ? v.bonus : 0;
    if (!q4Int(pick) || !q4Int(mx) || pick < 1 || pick > 20 || mx < pick || mx > 100) return err('Pick between 1 and 20 numbers from a range with a top number of at most 100.');
    if (!q4Int(sets) || sets < 1 || sets > 20) return err('Choose how many sets of numbers to make, from 1 to 20.');
    if (bonusMax !== 0 && (!q4Int(bonusMax) || bonusMax < 1 || bonusMax > 100)) return err('The bonus ball range must be 0 (none) or a whole number up to 100.');
    var out = [];
    for (var k = 0; k < sets; k++) {
      var pool = []; for (var i = 1; i <= mx; i++) pool.push(i);
      var chosen = []; for (var j = 0; j < pick; j++) { var idx = q4Rand(pool.length); chosen.push(pool[idx]); pool.splice(idx, 1); }
      chosen.sort(function (a, b) { return a - b; });
      out.push(chosen.map(function (x) { return (x < 10 ? ' ' : '') + x; }).join('  ').replace(/ {2,}/g, ' ').trim() + (bonusMax ? '  +  bonus ' + (1 + q4Rand(bonusMax)) : ''));
    }
    var comb = BigInt(1); for (var q = 1; q <= pick; q++) comb = comb * BigInt(mx - pick + q) / BigInt(q);
    if (bonusMax) comb *= BigInt(bonusMax);
    var answers = out.map(function (p, i) { return { label: sets > 1 ? 'Set ' + (i + 1) + ':' : 'Your numbers:', value: p }; });
    answers.push({ label: 'Odds of matching all numbers:', value: '1 in ' + q4BigText(comb) });
    return { answers: answers, steps: ['Each set picks ' + pick + ' different numbers from 1 to ' + mx + ' at random and sorts them' + (bonusMax ? ', plus one bonus number from 1 to ' + bonusMax : '') + '.', 'The number of possible combinations is C(' + mx + ', ' + pick + ')' + (bonusMax ? ' × ' + bonusMax : '') + ' = ' + q4BigText(comb) + ', so your chance of hitting the jackpot is 1 in that number.', 'Every combination is equally likely to win. This tool is for entertainment and cannot improve your chances.'] };
  }

  /* ---- physics ---- */
  function displacementCalc(v) {
    var x1 = v.x1, y1 = v.y1, x2 = v.x2, y2 = v.y2;
    if (![x1, y1, x2, y2].every(q4N)) return err('Enter the starting and ending coordinates.');
    var dx = x2 - x1, dy = y2 - y1, m = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    var answers = [{ label: 'Displacement (magnitude):', value: q4G(m) }, { label: 'Δx (horizontal):', value: q4G(dx) }, { label: 'Δy (vertical):', value: q4G(dy) }];
    if (m > 0) answers.push({ label: 'Direction (from the +x axis):', value: q4G(ang) + '°' });
    return { answers: answers, steps: ['Displacement is the straight-line change in position: Δx = x₂ − x₁ = ' + q4G(x2) + ' − ' + q4G(x1) + ' = ' + q4G(dx) + ' and Δy = ' + q4G(y2) + ' − ' + q4G(y1) + ' = ' + q4G(dy) + '.', 'Magnitude = √(Δx² + Δy²) = √(' + q4G(dx * dx) + ' + ' + q4G(dy * dy) + ') = ' + q4G(m) + '.', m > 0 ? 'Direction = tan⁻¹(Δy ÷ Δx) = ' + q4G(ang) + '° measured counterclockwise from the positive x-axis.' : 'The start and end points are the same, so the displacement is zero even if the object travelled a long way.'] };
  }
  function elasticPECalc(v) {
    var k = v.k, x = v.x;
    if (!q4N(k) || !q4N(x) || k <= 0) return err('Enter a positive spring constant and the stretch or compression distance.');
    var u = 0.5 * k * x * x, f = k * x;
    return { answers: [{ label: 'Elastic potential energy:', value: q4G(u) + ' J' }, { label: 'Spring force at that distance (kx):', value: q4G(Math.abs(f)) + ' N' }, { label: 'Work needed to stretch it:', value: q4G(u) + ' J' }],
      steps: ['Elastic potential energy U = ½ k x², with k = ' + q4G(k) + ' N/m and x = ' + q4G(x) + ' m.', 'U = 0.5 × ' + q4G(k) + ' × ' + q4G(x) + '² = ' + q4G(u) + ' J.', 'Doubling the stretch makes the stored energy 4 times larger, because x is squared.'] };
  }
  function q4Hooke(v, solve) {
    var F = v.f, k = v.k, x = v.x;
    if (solve === 'f') { if (!q4N(k) || !q4N(x)) return err('Enter the spring constant and the displacement.'); var f = k * x; return { answers: [{ label: 'Spring force F = kx:', value: q4G(f) + ' N' }, { label: 'Elastic energy ½kx²:', value: q4G(0.5 * k * x * x) + ' J' }], steps: ['Hooke\'s law: F = k × x = ' + q4G(k) + ' N/m × ' + q4G(x) + ' m = ' + q4G(f) + ' N.', 'The spring pushes back with this force in the direction opposite to the stretch.', 'Energy stored in the spring = ½ k x² = ' + q4G(0.5 * k * x * x) + ' J.'] }; }
    if (solve === 'k') { if (!q4N(F) || !q4N(x) || x === 0) return err('Enter the force and a displacement that is not 0.'); var kk = F / x; return { answers: [{ label: 'Spring constant k = F ÷ x:', value: q4G(kk) + ' N/m' }, { label: 'Elastic energy ½kx²:', value: q4G(0.5 * kk * x * x) + ' J' }], steps: ['Rearrange Hooke\'s law F = kx to k = F ÷ x.', 'k = ' + q4G(F) + ' N ÷ ' + q4G(x) + ' m = ' + q4G(kk) + ' N/m.', 'A larger k means a stiffer spring that needs more force for the same stretch.'] }; }
    if (!q4N(F) || !q4N(k) || k === 0) return err('Enter the force and a spring constant that is not 0.'); var xx = F / k;
    return { answers: [{ label: 'Displacement x = F ÷ k:', value: q4G(xx) + ' m' }, { label: 'Elastic energy ½kx²:', value: q4G(0.5 * k * xx * xx) + ' J' }], steps: ['Rearrange Hooke\'s law F = kx to x = F ÷ k.', 'x = ' + q4G(F) + ' N ÷ ' + q4G(k) + ' N/m = ' + q4G(xx) + ' m.', 'This is how far the spring stretches or compresses under that force, as long as it stays within its elastic limit.'] };
  }
  function hookesForce(v) { return q4Hooke(v, 'f'); }
  function hookesConstant(v) { return q4Hooke(v, 'k'); }
  function hookesStretch(v) { return q4Hooke(v, 'x'); }

  function impulseForceCalc(v) {
    var F = v.f, t = v.t;
    if (!q4N(F) || !q4N(t) || t < 0) return err('Enter the force and the time it acts (0 or more).');
    var J = F * t;
    return { answers: [{ label: 'Impulse J = F × t:', value: q4G(J) + ' N·s' }, { label: 'Change in momentum:', value: q4G(J) + ' kg·m/s' }], steps: ['Impulse is force multiplied by the time it acts: J = F × Δt = ' + q4G(F) + ' N × ' + q4G(t) + ' s = ' + q4G(J) + ' N·s.', 'By the impulse-momentum theorem, impulse equals the change in momentum, so Δp = ' + q4G(J) + ' kg·m/s.', 'N·s and kg·m/s are the same unit.'] };
  }
  function impulseMomentumCalc(v) {
    var m = v.m, vi = v.vi, vf = v.vf, t = v.t;
    if (!q4N(m) || !q4N(vi) || !q4N(vf) || m <= 0) return err('Enter a positive mass and the starting and ending velocities.');
    var dp = m * (vf - vi), answers = [{ label: 'Impulse J = m(v_f − v_i):', value: q4G(dp) + ' N·s' }, { label: 'Change in velocity:', value: q4G(vf - vi) + ' m/s' }];
    var steps = ['Change in momentum = m × (v_f − v_i) = ' + q4G(m) + ' × (' + q4G(vf) + ' − ' + q4G(vi) + ') = ' + q4G(dp) + ' kg·m/s.', 'Impulse equals the change in momentum, so J = ' + q4G(dp) + ' N·s.'];
    if (q4N(t) && t > 0) { answers.push({ label: 'Average force J ÷ t:', value: q4G(dp / t) + ' N' }); steps.push('Average force = impulse ÷ time = ' + q4G(dp) + ' ÷ ' + q4G(t) + ' = ' + q4G(dp / t) + ' N.'); }
    return { answers: answers, steps: steps };
  }

  function q4Uam(a, rows, steps) { return { answers: rows.map(function (r) { return { label: r[0], value: q4G(r[1]) + ' ' + r[2] }; }), steps: steps }; }
  function uamVat(v) {
    var u = v.u, a = v.a, t = v.t;
    if (!q4N(u) || !q4N(a) || !q4N(t) || t < 0) return err('Enter the starting velocity, acceleration and a time of 0 or more.');
    var vf = u + a * t, s = u * t + 0.5 * a * t * t;
    return q4Uam(0, [['Final velocity v:', vf, 'm/s'], ['Displacement s:', s, 'm'], ['Average velocity:', t > 0 ? s / t : u, 'm/s']], ['v = u + at = ' + q4G(u) + ' + ' + q4G(a) + ' × ' + q4G(t) + ' = ' + q4G(vf) + ' m/s.', 's = ut + ½at² = ' + q4G(u) + ' × ' + q4G(t) + ' + 0.5 × ' + q4G(a) + ' × ' + q4G(t) + '² = ' + q4G(s) + ' m.', 'These equations apply when acceleration is constant.']);
  }
  function uamVvt(v) {
    var u = v.u, vf = v.v, t = v.t;
    if (!q4N(u) || !q4N(vf) || !q4N(t) || t <= 0) return err('Enter the starting velocity, final velocity and a time above 0.');
    var a = (vf - u) / t, s = (u + vf) / 2 * t;
    return q4Uam(0, [['Acceleration a:', a, 'm/s²'], ['Displacement s:', s, 'm'], ['Average velocity:', (u + vf) / 2, 'm/s']], ['a = (v − u) ÷ t = (' + q4G(vf) + ' − ' + q4G(u) + ') ÷ ' + q4G(t) + ' = ' + q4G(a) + ' m/s².', 's = ½(u + v)t = 0.5 × (' + q4G(u) + ' + ' + q4G(vf) + ') × ' + q4G(t) + ' = ' + q4G(s) + ' m.', 'With constant acceleration, the average velocity is the mean of the starting and final velocities.']);
  }
  function uamVas(v) {
    var u = v.u, a = v.a, s = v.s;
    if (!q4N(u) || !q4N(a) || !q4N(s)) return err('Enter the starting velocity, acceleration and displacement.');
    var d = u * u + 2 * a * s;
    if (d < 0) return err('With these numbers the object never reaches that displacement (v² would be negative).');
    var vf = Math.sqrt(d), t = a === 0 ? (u === 0 ? NaN : s / u) : (vf - u) / a;
    var rows = [['Final velocity v:', vf, 'm/s']]; if (isFinite(t) && t >= 0) rows.push(['Time t:', t, 's']);
    return q4Uam(0, rows, ['v² = u² + 2as = ' + q4G(u) + '² + 2 × ' + q4G(a) + ' × ' + q4G(s) + ' = ' + q4G(d) + ', so v = ' + q4G(vf) + ' m/s (taking the positive root).', isFinite(t) && t >= 0 ? 'Time t = (v − u) ÷ a = ' + q4G(t) + ' s.' : 'The time cannot be found for these values, or the positive root does not match the motion direction.', 'Use a negative acceleration for slowing down.']);
  }
  function uamVva(v) {
    var u = v.u, vf = v.v, a = v.a;
    if (!q4N(u) || !q4N(vf) || !q4N(a) || a === 0) return err('Enter the starting velocity, final velocity and an acceleration that is not 0.');
    var t = (vf - u) / a, s = (vf * vf - u * u) / (2 * a);
    if (t < 0) return err('These values give a negative time, so the acceleration has the wrong sign for going from u to v.');
    return q4Uam(0, [['Time t:', t, 's'], ['Displacement s:', s, 'm']], ['t = (v − u) ÷ a = (' + q4G(vf) + ' − ' + q4G(u) + ') ÷ ' + q4G(a) + ' = ' + q4G(t) + ' s.', 's = (v² − u²) ÷ 2a = (' + q4G(vf * vf) + ' − ' + q4G(u * u) + ') ÷ ' + q4G(2 * a) + ' = ' + q4G(s) + ' m.', 'Check: ½(u + v) × t = ' + q4G((u + vf) / 2 * t) + ' m.']);
  }

  function avgVelDs(v) {
    var d = v.d, t = v.t;
    if (!q4N(d) || !q4N(t) || t <= 0) return err('Enter the displacement and a time above 0.');
    var a = d / t;
    return { answers: [{ label: 'Average velocity:', value: q4G(a) + ' m/s' }, { label: 'In km/h:', value: q4G(a * 3.6) }, { label: 'In mph:', value: q4G(a * 2.236936) }], steps: ['Average velocity = displacement ÷ time = ' + q4G(d) + ' m ÷ ' + q4G(t) + ' s = ' + q4G(a) + ' m/s.', 'Multiply m/s by 3.6 for km/h (' + q4G(a * 3.6) + ') or by 2.236936 for mph (' + q4G(a * 2.236936) + ').', 'Velocity uses displacement (straight-line change in position), while average speed uses total distance travelled.'] };
  }
  function avgVelVv(v) {
    var u = v.u, vf = v.v;
    if (!q4N(u) || !q4N(vf)) return err('Enter the starting and final velocities.');
    var a = (u + vf) / 2;
    return { answers: [{ label: 'Average velocity (u + v) ÷ 2:', value: q4G(a) + ' m/s' }, { label: 'Change in velocity:', value: q4G(vf - u) + ' m/s' }], steps: ['For constant acceleration, average velocity = (initial velocity + final velocity) ÷ 2.', '(' + q4G(u) + ' + ' + q4G(vf) + ') ÷ 2 = ' + q4G(a) + ' m/s.', 'This shortcut only works if the acceleration is constant.'] };
  }
  function wavelengthFromSpeed(v) {
    var s = v.speed, f = v.freq;
    if (!q4N(s) || !q4N(f) || s <= 0 || f <= 0) return err('Enter a wave speed and a frequency above 0.');
    var l = s / f;
    return { answers: [{ label: 'Wavelength λ = v ÷ f:', value: q4G(l) + ' m' }, { label: 'Period T = 1 ÷ f:', value: q4G(1 / f) + ' s' }, { label: 'Wavelength in cm:', value: q4G(l * 100) }], steps: ['Wavelength = wave speed ÷ frequency = ' + q4G(s) + ' m/s ÷ ' + q4G(f) + ' Hz = ' + q4G(l) + ' m.', 'The period (time for one wave) is 1 ÷ ' + q4G(f) + ' = ' + q4G(1 / f) + ' s.', 'Light travels at about 299,792,458 m/s and sound in air at about 343 m/s at 20 °C.'] };
  }
  function frequencyFromWavelength(v) {
    var s = v.speed, l = v.wl;
    if (!q4N(s) || !q4N(l) || s <= 0 || l <= 0) return err('Enter a wave speed and a wavelength above 0.');
    var f = s / l;
    return { answers: [{ label: 'Frequency f = v ÷ λ:', value: q4G(f) + ' Hz' }, { label: 'Period T = 1 ÷ f:', value: q4G(1 / f) + ' s' }], steps: ['Frequency = wave speed ÷ wavelength = ' + q4G(s) + ' m/s ÷ ' + q4G(l) + ' m = ' + q4G(f) + ' Hz.', 'The period is 1 ÷ ' + q4G(f) + ' = ' + q4G(1 / f) + ' s.', 'Higher frequency means a shorter wavelength when the speed stays the same.'] };
  }
  function weightCalc(v) {
    var m = v.mass, g = Number(v.body), u = v.unit;
    if (!q4N(m) || m < 0 || !(g > 0)) return err('Enter a mass of 0 or more and choose where you are.');
    var kg = u === 'lb' ? m * 0.45359237 : m, W = kg * g, lbf = W * 0.224808943;
    var names = { '9.80665': 'Earth', '1.62': 'the Moon', '3.71': 'Mars', '8.87': 'Venus', '24.79': 'Jupiter', '10.44': 'Saturn', '274': 'the Sun', '3.7': 'Mercury', '8.87 ': 'Venus' };
    return { answers: [{ label: 'Weight (force):', value: q4G(W) + ' N' }, { label: 'Weight in pounds-force:', value: q4G(lbf) + ' lbf' }, { label: 'Mass in kg:', value: q4G(kg) }, { label: 'Gravity used:', value: q4G(g) + ' m/s²' }],
      steps: ['Weight = mass × gravitational acceleration. ' + (u === 'lb' ? 'Convert the mass first: ' + q4G(m) + ' lb × 0.45359237 = ' + q4G(kg) + ' kg.' : 'Mass = ' + q4G(kg) + ' kg.'), 'W = m × g = ' + q4G(kg) + ' kg × ' + q4G(g) + ' m/s² = ' + q4G(W) + ' N.', 'In pounds-force that is ' + q4G(W) + ' × 0.224809 = ' + q4G(lbf) + ' lbf. Mass stays the same everywhere, but weight changes with gravity.'] };
  }
  function centripetalLinear(v) {
    var m = v.m, s = v.v, r = v.r;
    if (!q4N(m) || !q4N(s) || !q4N(r) || m <= 0 || r <= 0) return err('Enter a positive mass, speed and radius.');
    var a = s * s / r, F = m * a;
    return { answers: [{ label: 'Centripetal force F = mv² ÷ r:', value: q4G(F) + ' N' }, { label: 'Centripetal acceleration v² ÷ r:', value: q4G(a) + ' m/s²' }, { label: 'In g-forces:', value: q4G(a / 9.80665) + ' g' }], steps: ['Centripetal acceleration a = v² ÷ r = ' + q4G(s) + '² ÷ ' + q4G(r) + ' = ' + q4G(a) + ' m/s².', 'Force F = m × a = ' + q4G(m) + ' kg × ' + q4G(a) + ' = ' + q4G(F) + ' N, directed toward the center of the circle.', 'Doubling the speed makes the force 4 times larger; halving the radius doubles it.'] };
  }
  function centripetalAngular(v) {
    var m = v.m, w = v.w, r = v.r;
    if (!q4N(m) || !q4N(w) || !q4N(r) || m <= 0 || r <= 0) return err('Enter a positive mass and radius, and the angular velocity.');
    var F = m * w * w * r, lin = w * r;
    return { answers: [{ label: 'Centripetal force F = mω²r:', value: q4G(F) + ' N' }, { label: 'Linear speed v = ωr:', value: q4G(Math.abs(lin)) + ' m/s' }, { label: 'Centripetal acceleration ω²r:', value: q4G(w * w * r) + ' m/s²' }], steps: ['Linear speed v = ω × r = ' + q4G(w) + ' × ' + q4G(r) + ' = ' + q4G(lin) + ' m/s.', 'Force F = m × ω² × r = ' + q4G(m) + ' × ' + q4G(w) + '² × ' + q4G(r) + ' = ' + q4G(F) + ' N.', 'To convert revolutions per minute to rad/s, multiply by 2π ÷ 60 (about 0.10472).'] };
  }

  /* ---- time ---- */
  function q4SubYMD(d, y, m, dd) {
    var yr = d.getUTCFullYear() - y, mo = d.getUTCMonth() - m, day = d.getUTCDate();
    while (mo < 0) { mo += 12; yr--; }
    var last = new Date(Date.UTC(yr, mo + 1, 0)).getUTCDate();
    var r = new Date(Date.UTC(yr, mo, Math.min(day, last)));
    return new Date(r.getTime() - dd * 86400000);
  }
  function dobRangeCalc(v) {
    var d = parseISODate(v.asof), age = v.age;
    if (!d) return err('Enter a valid date for "as of".');
    if (!q4Int(age) || age < 0 || age > 150) return err('Enter an age in whole years from 0 to 150.');
    var latest = q4SubYMD(d, age, 0, 0), earliest = new Date(q4SubYMD(d, age + 1, 0, 0).getTime() + 86400000);
    return { answers: [{ label: 'Earliest possible birth date:', value: fmtDateLong(earliest) }, { label: 'Latest possible birth date:', value: fmtDateLong(latest) }, { label: 'Birth year (one of):', value: earliest.getUTCFullYear() === latest.getUTCFullYear() ? String(latest.getUTCFullYear()) : earliest.getUTCFullYear() + ' or ' + latest.getUTCFullYear() }],
      steps: ['A person who is ' + age + ' on ' + fmtDateShort(d) + ' had their ' + age + 'th birthday between that date and one year earlier.', 'The latest they could have been born is exactly ' + age + ' years before: ' + fmtDateShort(latest) + '.', 'The earliest is one day after the date ' + (age + 1) + ' years before: ' + fmtDateShort(earliest) + '. So the date of birth falls somewhere in that range.'] };
  }
  function dobExactCalc(v) {
    var d = parseISODate(v.asof), y = v.years, m = isNum(v.months) ? v.months : 0, dd = isNum(v.days) ? v.days : 0;
    if (!d) return err('Enter a valid date for "as of".');
    if (!q4Int(y) || y < 0 || y > 150 || !q4Int(m) || m < 0 || m > 11 || !q4Int(dd) || dd < 0 || dd > 31) return err('Enter years (0–150), months (0–11) and days (0–31) as whole numbers.');
    var b = q4SubYMD(d, y, m, dd);
    return { answers: [{ label: 'Date of birth:', value: fmtDateLong(b) }, { label: 'Day of the week born:', value: WEEKDAYS[b.getUTCDay()] }, { label: 'Total days alive:', value: commas(daysBetweenUTC(b, d)) }],
      steps: ['Start at ' + fmtDateShort(d) + ' and subtract ' + y + ' years, ' + m + ' months and ' + dd + ' days.', 'Years and months are subtracted first (keeping the day of the month, or the last day if the month is shorter), then the days.', 'The result is ' + fmtDateShort(b) + ', which is ' + commas(daysBetweenUTC(b, d)) + ' days before the "as of" date.'] };
  }
  function decimalToTimeCalc(v) {
    var x = v.x, u = v.unit;
    if (!q4N(x) || x < 0 || x > 1e7) return err('Enter a decimal number of 0 or more.');
    var secs = Math.round(x * (u === 'min' ? 60 : u === 'day' ? 86400 : 3600)), h = Math.floor(secs / 3600), m = Math.floor(secs % 3600 / 60), s = secs % 60;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var days = Math.floor(h / 24);
    return { answers: [{ label: 'Time (h:mm:ss):', value: h + ':' + p(m) + ':' + p(s) }, { label: 'In words:', value: h + ' hour' + (h === 1 ? '' : 's') + ', ' + m + ' minute' + (m === 1 ? '' : 's') + ', ' + s + ' second' + (s === 1 ? '' : 's') }, { label: 'Total minutes:', value: q4G(secs / 60) }, { label: 'Total seconds:', value: q4Commas(secs) }].concat(h >= 24 ? [{ label: 'As days and hours:', value: days + ' day' + (days === 1 ? '' : 's') + ' ' + (h % 24) + ' hour' + (h % 24 === 1 ? '' : 's') }] : []),
      steps: ['Convert the decimal to seconds: ' + q4G(x) + ' ' + (u === 'min' ? 'minutes × 60' : u === 'day' ? 'days × 86,400' : 'hours × 3,600') + ' = ' + q4Commas(secs) + ' seconds.', 'Hours = ' + h + ', then the leftover ' + q4Commas(secs - h * 3600) + ' seconds make ' + m + ' minutes and ' + s + ' seconds.', 'Answer: ' + h + ':' + p(m) + ':' + p(s) + '.'] };
  }
  function hoursToDaysCalc(v) {
    var h = v.hours;
    if (!q4N(h) || h < 0) return err('Enter a number of hours of 0 or more.');
    var d = Math.floor(h / 24), r = h - d * 24;
    return { answers: [{ label: 'Days (decimal):', value: q4G(h / 24) }, { label: 'Days and hours:', value: d + ' day' + (d === 1 ? '' : 's') + ' and ' + q4G(r) + ' hour' + (r === 1 ? '' : 's') }, { label: 'Weeks:', value: q4G(h / 168) }, { label: 'Minutes:', value: q4Commas(q4G(h * 60)) }],
      steps: ['There are 24 hours in a day, so days = hours ÷ 24 = ' + q4G(h) + ' ÷ 24 = ' + q4G(h / 24) + '.', 'Whole days = ' + d + ' and the remainder is ' + q4G(h) + ' − ' + d + ' × 24 = ' + q4G(r) + ' hours.', 'Weeks = hours ÷ 168 = ' + q4G(h / 168) + '.'] };
  }
  function minutesToHoursCalc(v) {
    var m = v.min;
    if (!q4N(m) || m < 0) return err('Enter a number of minutes of 0 or more.');
    var h = Math.floor(m / 60), r = m - h * 60;
    return { answers: [{ label: 'Hours (decimal):', value: q4G(m / 60) }, { label: 'Hours and minutes:', value: h + ' hour' + (h === 1 ? '' : 's') + ' ' + q4G(r) + ' minute' + (r === 1 ? '' : 's') }, { label: 'Days:', value: q4G(m / 1440) }, { label: 'Seconds:', value: q4Commas(q4G(m * 60)) }],
      steps: ['There are 60 minutes in an hour, so hours = minutes ÷ 60 = ' + q4G(m) + ' ÷ 60 = ' + q4G(m / 60) + '.', 'Whole hours = ' + h + ' with ' + q4G(r) + ' minutes left over.', 'Days = minutes ÷ 1,440 = ' + q4G(m / 1440) + '.'] };
  }

  /* ---- conversions ---- */
  function q4Convert(v, table, names, kind) {
    var x = v.x, f = v.from, t = v.to;
    if (!q4N(x)) return err('Enter a number to convert.');
    if (!table[f] || !table[t]) return err('Choose both units.');
    var base = x * table[f], r = base / table[t];
    var all = Object.keys(table).filter(function (k) { return k !== f; }).slice(0, 5).map(function (k) { return q4G(base / table[k]) + ' ' + names[k]; });
    return { answers: [{ label: q4G(x) + ' ' + names[f] + ' =', value: q4G(r) + ' ' + names[t] }, { label: '1 ' + names[t] + ' =', value: q4G(table[t] / table[f]) + ' ' + names[f] }],
      steps: ['Convert to the base unit first: ' + q4G(x) + ' ' + names[f] + ' × ' + q4G(table[f]) + ' = ' + q4G(base) + ' ' + kind + '.', 'Then convert to the target unit: ' + q4G(base) + ' ÷ ' + q4G(table[t]) + ' = ' + q4G(r) + ' ' + names[t] + '.', 'Same value in other units: ' + all.join('; ') + '.'] };
  }
  var q4AccT = { ms2: 1, cms2: 0.01, kms2: 1000, fts2: 0.3048, ins2: 0.0254, mis2: 1609.344, g: 9.80665, kmhs: 1 / 3.6, mphs: 0.44704 };
  var q4AccN = { ms2: 'm/s²', cms2: 'cm/s² (gal)', kms2: 'km/s²', fts2: 'ft/s²', ins2: 'in/s²', mis2: 'mi/s²', g: 'g (standard gravity)', kmhs: 'km/h per second', mphs: 'mph per second' };
  function accelConvertCalc(v) { return q4Convert(v, q4AccT, q4AccN, 'm/s²'); }
  var q4DenT = { kgm3: 1, gcm3: 1000, gml: 1000, kgl: 1000, gl: 1, tm3: 1000, lbft3: 16.01846337, lbin3: 27679.9047, lbgal: 119.826427, ozin3: 1729.99404, slugft3: 515.378819 };
  var q4DenN = { kgm3: 'kg/m³', gcm3: 'g/cm³', gml: 'g/mL', kgl: 'kg/L', gl: 'g/L', tm3: 't/m³', lbft3: 'lb/ft³', lbin3: 'lb/in³', lbgal: 'lb/gal (US)', ozin3: 'oz/in³', slugft3: 'slug/ft³' };
  function densityConvertCalc(v) { return q4Convert(v, q4DenT, q4DenN, 'kg/m³'); }

  function ddToDmsCalc(v) {
    var x = v.dd, k = v.kind;
    if (!q4N(x)) return err('Enter the decimal degrees.');
    var ax = Math.abs(x), d = Math.floor(ax), mfull = (ax - d) * 60, m = Math.floor(mfull + 1e-9), s = (mfull - m) * 60;
    s = Math.round(s * 10000) / 10000; if (s >= 60) { s = 0; m += 1; } if (m >= 60) { m = 0; d += 1; }
    var hemi = k === 'lat' ? (x < 0 ? 'S' : 'N') : k === 'lon' ? (x < 0 ? 'W' : 'E') : '';
    var txt = (hemi || x >= 0 ? '' : '−') + d + '° ' + m + '′ ' + q4G(s) + '″' + (hemi ? ' ' + hemi : '');
    return { answers: [{ label: 'Degrees, minutes, seconds:', value: txt }, { label: 'Degrees and decimal minutes:', value: (hemi || x >= 0 ? '' : '−') + d + '° ' + q4G(Math.round(mfull * 10000) / 10000) + '′' + (hemi ? ' ' + hemi : '') }],
      steps: ['The whole number of degrees is ' + d + '.', 'Multiply the decimal part by 60 to get minutes: ' + q4G(ax - d) + ' × 60 = ' + q4G(Math.round(mfull * 10000) / 10000) + '. The whole number of minutes is ' + m + '.', 'Multiply the leftover decimal minutes by 60 to get seconds: ' + q4G(s) + '″. Result: ' + txt + '.'] };
  }
  function dmsToDdCalc(v) {
    var d = v.d, m = isNum(v.m) ? v.m : 0, s = isNum(v.s) ? v.s : 0, h = v.hemi;
    if (!q4N(d) || m < 0 || m >= 60 || s < 0 || s >= 60) return err('Enter degrees, minutes (0–59) and seconds (0–59.99).');
    var sign = (h === 'S' || h === 'W' || d < 0) ? -1 : 1, dd = sign * (Math.abs(d) + m / 60 + s / 3600);
    return { answers: [{ label: 'Decimal degrees:', value: q4G(Math.round(dd * 1e8) / 1e8) + '°' }, { label: 'Radians:', value: q4G(dd * Math.PI / 180) }],
      steps: ['Decimal degrees = degrees + minutes ÷ 60 + seconds ÷ 3600.', '= ' + q4G(Math.abs(d)) + ' + ' + q4G(m) + ' ÷ 60 + ' + q4G(s) + ' ÷ 3600 = ' + q4G(Math.abs(dd)) + '.', sign < 0 ? 'South and west coordinates (and negative degrees) are written as negative numbers, so the answer is ' + q4G(Math.round(dd * 1e8) / 1e8) + '°.' : 'North and east coordinates are positive.'] };
  }
  function areaFtM(v) {
    var x = v.x, dir = v.dir;
    if (!q4N(x)) return err('Enter a number.');
    var f = 0.09290304, r = dir === 'm2ft2' ? x / f : x * f;
    return { answers: [dir === 'm2ft2' ? { label: q4G(x) + ' square meters =', value: q4G(r) + ' square feet' } : { label: q4G(x) + ' square feet =', value: q4G(r) + ' square meters' }, { label: 'Also in acres:', value: q4G((dir === 'm2ft2' ? x / f : x) / 43560) }, { label: 'Also in square yards:', value: q4G((dir === 'm2ft2' ? x / f : x) / 9) }],
      steps: ['One square foot is exactly 0.09290304 square meters, because 1 foot = 0.3048 meters and 0.3048² = 0.09290304.', dir === 'm2ft2' ? 'Square feet = square meters ÷ 0.09290304 = ' + q4G(x) + ' ÷ 0.09290304 = ' + q4G(r) + '.' : 'Square meters = square feet × 0.09290304 = ' + q4G(x) + ' × 0.09290304 = ' + q4G(r) + '.', 'A quick estimate: 1 m² ≈ 10.764 ft², so multiply by about 10.76 to go from m² to ft².'] };
  }
  function fahrenheitCelsiusCalc(v) {
    var x = v.x, dir = v.dir;
    if (!q4N(x)) return err('Enter a temperature.');
    var c = dir === 'c2f' ? x : (x - 32) * 5 / 9, f = dir === 'c2f' ? x * 9 / 5 + 32 : x, k = c + 273.15;
    if (c < -273.15) return err('That is below absolute zero (−273.15 °C or −459.67 °F).');
    return { answers: [dir === 'c2f' ? { label: q4G(x) + ' °C =', value: q4G(Math.round(f * 1e4) / 1e4) + ' °F' } : { label: q4G(x) + ' °F =', value: q4G(Math.round(c * 1e4) / 1e4) + ' °C' }, { label: 'Kelvin:', value: q4G(Math.round(k * 1e4) / 1e4) + ' K' }],
      steps: [dir === 'c2f' ? '°F = °C × 9/5 + 32 = ' + q4G(x) + ' × 1.8 + 32 = ' + q4G(Math.round(f * 1e4) / 1e4) + '.' : '°C = (°F − 32) × 5/9 = (' + q4G(x) + ' − 32) × 0.5556 = ' + q4G(Math.round(c * 1e4) / 1e4) + '.', 'Kelvin = °C + 273.15 = ' + q4G(Math.round(k * 1e4) / 1e4) + ' K.', 'Handy checks: water freezes at 0 °C = 32 °F and boils at 100 °C = 212 °F; −40 is the same in both scales.'] };
  }
  function inchesCmCalc(v) {
    var x = v.x, dir = v.dir;
    if (!q4N(x)) return err('Enter a length.');
    var inch = dir === 'cm2in' ? x / 2.54 : x, cm = dir === 'cm2in' ? x : x * 2.54, ft = Math.floor(inch / 12 + 1e-12), rem = inch - ft * 12;
    return { answers: [dir === 'cm2in' ? { label: q4G(x) + ' cm =', value: q4G(Math.round(inch * 1e6) / 1e6) + ' inches' } : { label: q4G(x) + ' inches =', value: q4G(Math.round(cm * 1e6) / 1e6) + ' cm' }, { label: 'In millimeters:', value: q4G(cm * 10) + ' mm' }, { label: 'In feet and inches:', value: ft + ' ft ' + q4G(Math.round(rem * 1e4) / 1e4) + ' in' }, { label: 'In meters:', value: q4G(cm / 100) + ' m' }],
      steps: ['One inch is exactly 2.54 centimeters.', dir === 'cm2in' ? 'Inches = centimeters ÷ 2.54 = ' + q4G(x) + ' ÷ 2.54 = ' + q4G(Math.round(inch * 1e6) / 1e6) + '.' : 'Centimeters = inches × 2.54 = ' + q4G(x) + ' × 2.54 = ' + q4G(Math.round(cm * 1e6) / 1e6) + '.', 'In feet and inches: ' + q4G(inch) + ' in ÷ 12 = ' + ft + ' ft with ' + q4G(Math.round(rem * 1e4) / 1e4) + ' in left over.'] };
  }

  /* ---- construction ---- */
  function q4FtIn(total) {
    var neg = total < 0, a = Math.abs(total), s16 = Math.round(a * 16), ft = Math.floor(s16 / 192), r16 = s16 - ft * 192, inch = Math.floor(r16 / 16), fr = r16 % 16, g = fr ? gcd(fr, 16) : 1;
    return (neg ? '−' : '') + ft + '′ ' + inch + (fr ? ' ' + (fr / g) + '/' + (16 / g) : '') + '″';
  }
  function q4FiAnswers(t, steps) {
    return { answers: [{ label: 'Result in feet and inches:', value: q4FtIn(t) }, { label: 'Total inches:', value: q4G(Math.round(t * 1e6) / 1e6) + ' in' }, { label: 'Decimal feet:', value: q4G(Math.round(t / 12 * 1e6) / 1e6) + ' ft' }, { label: 'Metric:', value: q4G(Math.round(t * 2.54 * 1e4) / 1e4) + ' cm (' + q4G(Math.round(t * 0.0254 * 1e5) / 1e5) + ' m)' }], steps: steps };
  }
  function feetInchesAddSub(v) {
    var f1 = v.f1, i1 = v.i1, f2 = v.f2, i2 = v.i2, op = v.op;
    if (![f1, i1, f2, i2].every(q4N) || f1 < 0 || i1 < 0 || f2 < 0 || i2 < 0) return err('Enter feet and inches of 0 or more for both measurements.');
    var a = f1 * 12 + i1, b = f2 * 12 + i2, t = op === 'sub' ? a - b : a + b;
    return q4FiAnswers(t, ['Change each length to inches (feet × 12 + inches): ' + q4G(f1) + '′ ' + q4G(i1) + '″ = ' + q4G(a) + ' in and ' + q4G(f2) + '′ ' + q4G(i2) + '″ = ' + q4G(b) + ' in.', (op === 'sub' ? 'Subtract: ' + q4G(a) + ' − ' + q4G(b) : 'Add: ' + q4G(a) + ' + ' + q4G(b)) + ' = ' + q4G(t) + ' inches.', 'Change back: ' + q4G(t) + ' ÷ 12 gives feet and the remainder is the inches, rounded to the nearest 1/16 inch: ' + q4FtIn(t) + '.']);
  }
  function feetInchesMulDiv(v) {
    var f1 = v.f1, i1 = v.i1, n = v.n, op = v.op;
    if (![f1, i1, n].every(q4N) || f1 < 0 || i1 < 0 || n <= 0) return err('Enter a length of 0 or more and a number above 0.');
    var a = f1 * 12 + i1, t = op === 'div' ? a / n : a * n;
    return q4FiAnswers(t, ['Change the length to inches: ' + q4G(f1) + '′ ' + q4G(i1) + '″ = ' + q4G(a) + ' in.', (op === 'div' ? 'Divide by ' + q4G(n) + ': ' + q4G(a) + ' ÷ ' + q4G(n) : 'Multiply by ' + q4G(n) + ': ' + q4G(a) + ' × ' + q4G(n)) + ' = ' + q4G(Math.round(t * 1e6) / 1e6) + ' inches.', 'Change back to feet and inches, rounded to the nearest 1/16 inch: ' + q4FtIn(t) + '.']);
  }
  function roadBaseCalc(v) {
    var L = v.len, W = v.wid, D = v.depth, comp = isNum(v.comp) ? v.comp : 0, den = isNum(v.dens) && v.dens > 0 ? v.dens : 1.4, price = v.price;
    if (!q4N(L) || !q4N(W) || !q4N(D) || L <= 0 || W <= 0 || D <= 0) return err('Enter the length, width and depth of the road or driveway.');
    if (comp < 0 || comp > 50) return err('Enter a compaction allowance between 0% and 50%.');
    var cuft = L * W * D / 12, cy = cuft / 27, cyAdj = cy * (1 + comp / 100), tons = cyAdj * den;
    var answers = [{ label: 'Cubic yards needed:', value: q4G(Math.round(cyAdj * 100) / 100) }, { label: 'Tons needed:', value: q4G(Math.round(tons * 100) / 100) }, { label: 'Area covered:', value: q4Commas(Math.round(L * W)) + ' sq ft' }, { label: 'Dump truck loads (10 yd³):', value: q4G(Math.ceil(cyAdj / 10 * 10) / 10) }];
    var steps = ['Volume = length × width × depth = ' + q4G(L) + ' × ' + q4G(W) + ' × (' + q4G(D) + ' ÷ 12) = ' + q4G(Math.round(cuft * 10) / 10) + ' cubic feet = ' + q4G(Math.round(cy * 100) / 100) + ' cubic yards.', 'Add ' + q4G(comp) + '% extra because the base gets compacted: ' + q4G(Math.round(cy * 100) / 100) + ' × ' + q4G(1 + comp / 100) + ' = ' + q4G(Math.round(cyAdj * 100) / 100) + ' cubic yards.', 'Crushed stone weighs about ' + q4G(den) + ' tons per cubic yard, so ' + q4G(Math.round(cyAdj * 100) / 100) + ' × ' + q4G(den) + ' = ' + q4G(Math.round(tons * 100) / 100) + ' tons.'];
    if (q4N(price) && price > 0) { answers.push({ label: 'Estimated material cost:', value: usd(tons * price) }); steps.push('Cost = tons × price per ton = ' + q4G(Math.round(tons * 100) / 100) + ' × ' + usd(price) + ' = ' + usd(tons * price) + ' (delivery not included).'); }
    return { answers: answers, steps: steps };
  }

  var api = {
    percentOf: percentOf, percentIs: percentIs, percentChange: percentChange, percentUp: percentUp, percentDown: percentDown,
    fraction: fraction, linear: linear, quadratic: quadratic,
    pythagHyp: pythagHyp, pythagLeg: pythagLeg, slope: slope,
    gcdlcm: gcdlcm, stats: stats, trig: trig, trigAngle: trigAngle,
    derivative: derivative, integral: integral,
    inflationCpi: inflationCpi, inflationRate: inflationRate, cToF: cToF, fToC: fToC, timeCalc: timeCalc, hoursShift: hoursShift, hoursWeek: hoursWeek, parseClock: parseClock, minToDec: minToDec, hmToDec: hmToDec, decToHm: decToHm,
    toRoman: toRoman, fromRoman: fromRoman, primeFactorization: primeFactorization, primeCheck: primeCheck, factorialCalc: factorialCalc, permCalc: permCalc, combCalc: combCalc, moduloCalc: moduloCalc, fibonacciCalc: fibonacciCalc, sciStdToSci: sciStdToSci, sciPartsToStd: sciPartsToStd, roundingCalc: roundingCalc, sigFigsCalc: sigFigsCalc, simplifyFrac: simplifyFrac, ratioSimplify: ratioSimplify,
    longDivision: longDivision, longMultiplication: longMultiplication, mixedNumCalc: mixedNumCalc, fracToDec: fracToDec, decToFrac: decToFrac, fracToPercent: fracToPercent, percentToFrac: percentToFrac, proportionSolve: proportionSolve, factorQuadratic: factorQuadratic, exponentsCalc: exponentsCalc, rootsCalc: rootsCalc, logCalc: logCalc, foilCalc: foilCalc, completeSquare: completeSquare, systemSolve: systemSolve, matrix2Add: matrix2Add, matrix2Sub: matrix2Sub, matrix2Mul: matrix2Mul, matrix2Det: matrix2Det, complexAdd: complexAdd, complexSub: complexSub, complexMul: complexMul, complexDiv: complexDiv,
    circleFromRadius: circleFromRadius, circleFromDiameter: circleFromDiameter, circleFromArea: circleFromArea, circleFromCircumference: circleFromCircumference, sphereCalc: sphereCalc, cylinderCalc: cylinderCalc, tankHoriz: tankHoriz, tankVert: tankVert, coneCalc: coneCalc, frustumCalc: frustumCalc, pyramidCalc: pyramidCalc, rectPrismCalc: rectPrismCalc, triPrismCalc: triPrismCalc, capsuleCalc: capsuleCalc, tubeCalc: tubeCalc, trapezoidCalc: trapezoidCalc, parallelogramCalc: parallelogramCalc, rhombusCalc: rhombusCalc, regularPolygonCalc: regularPolygonCalc, stadiumCalc: stadiumCalc, triangleSSS: triangleSSS, triangleSAS: triangleSAS, equilateralCalc: equilateralCalc, isoscelesCalc: isoscelesCalc, distance2D: distance2D, distance3D: distance3D, midpoint2D: midpoint2D, midpoint3D: midpoint3D,
    stdDevPop: stdDevPop, stdDevSamp: stdDevSamp, variancePop: variancePop, varianceSamp: varianceSamp, quartilesCalc: quartilesCalc, fiveNumberCalc: fiveNumberCalc, boxPlotCalc: boxPlotCalc, stemLeafCalc: stemLeafCalc, zScoreCalc: zScoreCalc, percentileCalc: percentileCalc, skewKurtCalc: skewKurtCalc, weightedAvgCalc: weightedAvgCalc, geoMeanCalc: geoMeanCalc, harmonicMeanCalc: harmonicMeanCalc, probabilitySingle: probabilitySingle, probabilityCombo: probabilityCombo, binomialCalc: binomialCalc, normalDistCalc: normalDistCalc,
    molecularWeightCalc: molecularWeightCalc, densityCalc_density: densityCalc_density, densityCalc_mass: densityCalc_mass, densityCalc_volume: densityCalc_volume, molarityCalc_m: molarityCalc_m, molarityCalc_moles: molarityCalc_moles, molarityCalc_volume: molarityCalc_volume, speedCalc: speedCalc, distanceCalc: distanceCalc, timeFromSpeedCalc: timeFromSpeedCalc, velocityCalc: velocityCalc, accelerationCalc: accelerationCalc, forceCalc_f: forceCalc_f, forceCalc_m: forceCalc_m, forceCalc_a: forceCalc_a, momentumCalc_p: momentumCalc_p, momentumCalc_m: momentumCalc_m, momentumCalc_v: momentumCalc_v, kineticEnergyCalc_ke: kineticEnergyCalc_ke, kineticEnergyCalc_m: kineticEnergyCalc_m, kineticEnergyCalc_v: kineticEnergyCalc_v, potentialEnergyCalc_pe: potentialEnergyCalc_pe, potentialEnergyCalc_m: potentialEnergyCalc_m, potentialEnergyCalc_h: potentialEnergyCalc_h, workCalc: workCalc, powerCalc: powerCalc, frictionCalc_f: frictionCalc_f, frictionCalc_mu: frictionCalc_mu, frictionCalc_n: frictionCalc_n, pressureCalc_p: pressureCalc_p, pressureCalc_f: pressureCalc_f, pressureCalc_a: pressureCalc_a, idealGasCalc_p: idealGasCalc_p, idealGasCalc_v: idealGasCalc_v, idealGasCalc_n: idealGasCalc_n, idealGasCalc_t: idealGasCalc_t, ohmsLawCalc_v: ohmsLawCalc_v, ohmsLawCalc_i: ohmsLawCalc_i, ohmsLawCalc_r: ohmsLawCalc_r,
    dateDiffCalc: dateDiffCalc, dateAddCalc: dateAddCalc, ageCalc: ageCalc, militaryTimeCalc_to24: militaryTimeCalc_to24, militaryTimeCalc_to12: militaryTimeCalc_to12, timeZoneCalc: timeZoneCalc, sunriseSunsetCalc: sunriseSunsetCalc, bmiCalc: bmiCalc, heartRateCalc: heartRateCalc, dueDateCalc: dueDateCalc,
    acresToSqftCalc: acresToSqftCalc, amortizationCalc: amortizationCalc, annulusCalc: annulusCalc, areaCircle: areaCircle, areaConvert: areaConvert, areaEllipse: areaEllipse, areaParallelogram: areaParallelogram, areaRect: areaRect, areaTrapezoid: areaTrapezoid, areaTriangle: areaTriangle, aspectRatioResize: aspectRatioResize, aspectRatioSimplify: aspectRatioSimplify, businessDaysAdd: businessDaysAdd, businessDaysBetween: businessDaysBetween, cmToInchesCalc: cmToInchesCalc, cubeFromSide: cubeFromSide, cubeFromVolume: cubeFromVolume, cubeRootCalc: cubeRootCalc, cuftToCuydCalc: cuftToCuydCalc, cuydToCuftCalc: cuydToCuftCalc, dayOfWeekCalc: dayOfWeekCalc, daysUntilCalc: daysUntilCalc, decimalToFraction: decimalToFraction, feetToMetersCalc: feetToMetersCalc, finalGradeCalc: finalGradeCalc, gpaCalc: gpaCalc, heightCmToFtIn: heightCmToFtIn, heightFtInToCm: heightFtInToCm, houseAffordCalc: houseAffordCalc, inchesToCmCalc: inchesToCmCalc, kgToLbCalc: kgToLbCalc, lawCosSAS: lawCosSAS, lawCosSSS: lawCosSSS, lawSinesAAS: lawSinesAAS, lawSinesSSA: lawSinesSSA, lbToKgCalc: lbToKgCalc, lengthConvert: lengthConvert, metersToFeetCalc: metersToFeetCalc, paceFromTime: paceFromTime, percentDiffCalc: percentDiffCalc, percentErrorCalc: percentErrorCalc, randomNamePick: randomNamePick, rectangleCalc: rectangleCalc, rectangleFromArea: rectangleFromArea, sqftToAcresCalc: sqftToAcresCalc, sqrtCalc: sqrtCalc, squareCalc: squareCalc, squareFromArea: squareFromArea, temperatureConvert: temperatureConvert, timeFromPace: timeFromPace, timeUnitConvert: timeUnitConvert, trigFunctions: trigFunctions, volumeConvert: volumeConvert, weightedGradeCalc: weightedGradeCalc,
    speedConvert: speedConvert, weightConvert: weightConvert, pressureConvert: pressureConvert, energyConvert: energyConvert, powerConvert: powerConvert, forceConvert: forceConvert, dataStorageConvert: dataStorageConvert, bandwidthConvert: bandwidthConvert, angleConvert: angleConvert, cookingConvert: cookingConvert, fuelEconomyConvert: fuelEconomyConvert, shoeSizeConvert: shoeSizeConvert, randomNumberCalc: randomNumberCalc, diceRollCalc: diceRollCalc, coinFlipCalc: coinFlipCalc, wordCharCountCalc: wordCharCountCalc, battingAverageCalc: battingAverageCalc, eraCalc: eraCalc,
    mortgagePayoffCalc: mortgagePayoffCalc, refinanceCalc: refinanceCalc, studentLoanCalc: studentLoanCalc, debtSnowballCalc: debtSnowballCalc, debtToIncomeCalc: debtToIncomeCalc, creditUtilCalc: creditUtilCalc, balloonCalc: balloonCalc, interestRateCalc: interestRateCalc, loanTermCalc: loanTermCalc, carLeaseCalc: carLeaseCalc, carAffordCalc: carAffordCalc, helocCalc: helocCalc, biweeklyCalc: biweeklyCalc, loanCompareCalc: loanCompareCalc, rentVsBuyCalc: rentVsBuyCalc, rentFromIncome: rentFromIncome, incomeFromRent: incomeFromRent, downPaymentCalc: downPaymentCalc, closingCostsCalc: closingCostsCalc, pmiCalc: pmiCalc, mortgagePointsCalc: mortgagePointsCalc, homeSaleCalc: homeSaleCalc, futureValueCalc: futureValueCalc, apyFromRate: apyFromRate, aprFromApy: aprFromApy, continuousCalc: continuousCalc, sinkingFundCalc: sinkingFundCalc, k401Calc: k401Calc, rothIraCalc: rothIraCalc, rothVsTradCalc: rothVsTradCalc, retirementCalc: retirementCalc, fireCalc: fireCalc, savingsRateCalc: savingsRateCalc, emergencyFundCalc: emergencyFundCalc, netWorthCalc: netWorthCalc, dividendCalc: dividendCalc, stockProfitCalc: stockProfitCalc, stockAverageCalc: stockAverageCalc, bondYieldCalc: bondYieldCalc, irrCalc: irrCalc, paybackCalc: paybackCalc, realRateCalc: realRateCalc, lumpVsAnnuityCalc: lumpVsAnnuityCalc, collegeCalc: collegeCalc, latteCalc: latteCalc, subscriptionCalc: subscriptionCalc, investFeeCalc: investFeeCalc, paycheckCalc: paycheckCalc, salaryFromAnnual: salaryFromAnnual, salaryFromHourly: salaryFromHourly, overtimeCalc: overtimeCalc, raiseFromPct: raiseFromPct, raiseFromNew: raiseFromNew, bonusTaxCalc: bonusTaxCalc, commissionFlat: commissionFlat, commissionTiered: commissionTiered, selfEmploymentCalc: selfEmploymentCalc, freelanceRateCalc: freelanceRateCalc, mileageCalc: mileageCalc, taxBracketCalc: taxBracketCalc, capitalGainsCalc: capitalGainsCalc, unitPriceCalc: unitPriceCalc, vatAdd: vatAdd, vatRemove: vatRemove, billSplitCalc: billSplitCalc, proratedRentCalc: proratedRentCalc, budget503020Calc: budget503020Calc, groceryBudgetCalc: groceryBudgetCalc, weddingBudgetCalc: weddingBudgetCalc, zeroBasedCalc: zeroBasedCalc, vacationBudgetCalc: vacationBudgetCalc, carOwnershipCalc: carOwnershipCalc, purchasingPowerCalc: purchasingPowerCalc, contributionMarginCalc: contributionMarginCalc, cogsCalc: cogsCalc, clvCalc: clvCalc,
    ddbDepreciationCalc: ddbDepreciationCalc, realEstateDepCalc: realEstateDepCalc, fvAnnuityCalc: fvAnnuityCalc, pvAnnuityCalc: pvAnnuityCalc, emiCalc: emiCalc, equalPrincipalCalc: equalPrincipalCalc, equivalentRateCalc: equivalentRateCalc, loanAffordCalc: loanAffordCalc, pitiCalc: pitiCalc, investmentCalc: investmentCalc, layawayCalc: layawayCalc, marginFromPrice: marginFromPrice, priceFromMargin: priceFromMargin, markdownCalc: markdownCalc, profitCalc: profitCalc, sellingPriceCalc: sellingPriceCalc, grossPayHourly: grossPayHourly, grossPaySalary: grossPaySalary, timeCardCalc: timeCardCalc, liquidityCalc: liquidityCalc, profitabilityCalc: profitabilityCalc, debtRatioCalc: debtRatioCalc, stockRatiosCalc: stockRatiosCalc, gstAdd: gstAdd, gstRemove: gstRemove, deferredAnnuityCalc: deferredAnnuityCalc, pvCashFlowsCalc: pvCashFlowsCalc, fvCashFlowsCalc: fvCashFlowsCalc,
    cubicEquationCalc: cubicEquationCalc, diffSquaresAB: diffSquaresAB, diffSquaresN: diffSquaresN, dotProductCalc: dotProductCalc, inequalityCalc: inequalityCalc, largeExponentCalc: largeExponentCalc, percentToleranceCalc: percentToleranceCalc, simplifyRadicalsCalc: simplifyRadicalsCalc, absoluteValueCalc: absoluteValueCalc, absoluteDifferenceCalc: absoluteDifferenceCalc, pascalsTriangleCalc: pascalsTriangleCalc, combWithRepCalc: combWithRepCalc, multifactorialCalc: multifactorialCalc, circularPermCalc: circularPermCalc, commonFactorsCalc: commonFactorsCalc, factorsCalc: factorsCalc, multiplesCalc: multiplesCalc, lcdCalc: lcdCalc, euclidCalc: euclidCalc, goldenRatioCalc: goldenRatioCalc, decimalToPercentCalc: decimalToPercentCalc, percentToDecimalCalc: percentToDecimalCalc, mixedToDecimalCalc: mixedToDecimalCalc, mixedToImproperCalc: mixedToImproperCalc, improperToMixedCalc: improperToMixedCalc, compareFractionsCalc: compareFractionsCalc, equivalentFractionsCalc: equivalentFractionsCalc, orderFractionsCalc: orderFractionsCalc, expandedFormCalc: expandedFormCalc, placeValueCalc: placeValueCalc, roundToMultipleCalc: roundToMultipleCalc, longAdditionCalc: longAdditionCalc, longSubtractionCalc: longSubtractionCalc, diamondProblemCalc: diamondProblemCalc, inverseTrigCalc: inverseTrigCalc, sumListCalc: sumListCalc,
    hemisphereCalc: hemisphereCalc, frustumPyramidCalc: frustumPyramidCalc, descriptiveStatsCalc: descriptiveStatsCalc, votePercentCalc: votePercentCalc, oddsFromProbCalc: oddsFromProbCalc, probFromOddsCalc: probFromOddsCalc, passwordGenCalc: passwordGenCalc, pinGenCalc: pinGenCalc, lotteryGenCalc: lotteryGenCalc, displacementCalc: displacementCalc, elasticPECalc: elasticPECalc, hookesForce: hookesForce, hookesConstant: hookesConstant, hookesStretch: hookesStretch, impulseForceCalc: impulseForceCalc, impulseMomentumCalc: impulseMomentumCalc, uamVat: uamVat, uamVvt: uamVvt, uamVas: uamVas, uamVva: uamVva, avgVelDs: avgVelDs, avgVelVv: avgVelVv, wavelengthFromSpeed: wavelengthFromSpeed, frequencyFromWavelength: frequencyFromWavelength, weightCalc: weightCalc, centripetalLinear: centripetalLinear, centripetalAngular: centripetalAngular, dobRangeCalc: dobRangeCalc, dobExactCalc: dobExactCalc, decimalToTimeCalc: decimalToTimeCalc, hoursToDaysCalc: hoursToDaysCalc, minutesToHoursCalc: minutesToHoursCalc, accelConvertCalc: accelConvertCalc, densityConvertCalc: densityConvertCalc, ddToDmsCalc: ddToDmsCalc, dmsToDdCalc: dmsToDdCalc, areaFtM: areaFtM, fahrenheitCelsiusCalc: fahrenheitCelsiusCalc, inchesCmCalc: inchesCmCalc, feetInchesAddSub: feetInchesAddSub, feetInchesMulDiv: feetInchesMulDiv, roadBaseCalc: roadBaseCalc
  };
  root.CalcMath = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
