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
    speedConvert: speedConvert, weightConvert: weightConvert, pressureConvert: pressureConvert, energyConvert: energyConvert, powerConvert: powerConvert, forceConvert: forceConvert, dataStorageConvert: dataStorageConvert, bandwidthConvert: bandwidthConvert, angleConvert: angleConvert, cookingConvert: cookingConvert, fuelEconomyConvert: fuelEconomyConvert, shoeSizeConvert: shoeSizeConvert, randomNumberCalc: randomNumberCalc, diceRollCalc: diceRollCalc, coinFlipCalc: coinFlipCalc, wordCharCountCalc: wordCharCountCalc, battingAverageCalc: battingAverageCalc, eraCalc: eraCalc
  };
  root.CalcMath = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
