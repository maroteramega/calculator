/* Scientific calculator engine — Casio fx-991ES PLUS style
   Pure JS, no DOM. Exposed as window.Calc and module.exports. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.Calc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PI = Math.PI;

  /* ---------------- 40 scientific constants (Casio fx-991ES PLUS table) --------------- */
  var CONSTANTS = [
    { n: 1,  sym: 'mₚ',    ar: 'كتلة البروتون',              v: 1.672621637e-27,  u: 'kg' },
    { n: 2,  sym: 'mₙ',    ar: 'كتلة النيوترون',             v: 1.674927211e-27,  u: 'kg' },
    { n: 3,  sym: 'mₑ',    ar: 'كتلة الإلكترون',             v: 9.10938215e-31,   u: 'kg' },
    { n: 4,  sym: 'mμ',    ar: 'كتلة الميون',                v: 1.88353130e-28,   u: 'kg' },
    { n: 5,  sym: 'a₀',    ar: 'نصف قطر بور',                v: 5.291772109e-11,  u: 'm' },
    { n: 6,  sym: 'h',     ar: 'ثابت بلانك',                 v: 6.62606896e-34,   u: 'J·s' },
    { n: 7,  sym: 'μₙ',    ar: 'المغناطيسون النووي',         v: 5.05078324e-27,   u: 'J/T' },
    { n: 8,  sym: 'μ_B',   ar: 'مغناطيس بور',                v: 9.27400915e-24,   u: 'J/T' },
    { n: 9,  sym: 'ħ',     ar: 'ثابت بلانك المخفض',          v: 1.054571628e-34,  u: 'J·s' },
    { n: 10, sym: 'α',     ar: 'ثابت البناء الدقيق',         v: 7.2973525376e-3,  u: '' },
    { n: 11, sym: 'rₑ',    ar: 'نصف قطر الإلكترون الكلاسيكي', v: 2.8179402894e-15, u: 'm' },
    { n: 12, sym: 'λ_c',   ar: 'طول موجة كومبتون',           v: 2.4263102175e-12, u: 'm' },
    { n: 13, sym: 'γₚ',    ar: 'النسبة الجيرومغناطيسية للبروتون', v: 2.675222099e8, u: 's⁻¹T⁻¹' },
    { n: 14, sym: 'λ_c,p', ar: 'طول موجة كومبتون للبروتون',  v: 1.3214098446e-15, u: 'm' },
    { n: 15, sym: 'λ_c,n', ar: 'طول موجة كومبتون للنيوترون', v: 1.3195909069e-15, u: 'm' },
    { n: 16, sym: 'R∞',    ar: 'ثابت ريدبرج',                v: 10973731.568527,  u: 'm⁻¹' },
    { n: 17, sym: 'u',     ar: 'وحدة الكتلة الذرية',         v: 1.660538782e-27,  u: 'kg' },
    { n: 18, sym: 'μₚ',    ar: 'العزم المغناطيسي للبروتون',  v: 1.410606662e-26,  u: 'J/T' },
    { n: 19, sym: 'μₑ',    ar: 'العزم المغناطيسي للإلكترون', v: -9.28476377e-24,  u: 'J/T' },
    { n: 20, sym: 'μₙ',    ar: 'العزم المغناطيسي للنيوترون', v: -9.662364e-27,    u: 'J/T' },
    { n: 21, sym: 'μ_μ',   ar: 'العزم المغناطيسي للميون',    v: -4.49044799e-26,  u: 'J/T' },
    { n: 22, sym: 'F',     ar: 'ثابت فاراداي',               v: 96485.3399,       u: 'C/mol' },
    { n: 23, sym: 'e',     ar: 'شحنة الإلكترون الأولية',     v: 1.602176487e-19,  u: 'C' },
    { n: 24, sym: 'N_A',   ar: 'عدد أفوجادرو',               v: 6.02214179e23,    u: 'mol⁻¹' },
    { n: 25, sym: 'k',     ar: 'ثابت بولتزمان',              v: 1.3806504e-23,    u: 'J/K' },
    { n: 26, sym: 'V_m',   ar: 'الحجم المولي للغاز المثالي', v: 22.4139966e-3,    u: 'm³/mol' },
    { n: 27, sym: 'R',     ar: 'ثابت الغازات العام',         v: 8.314472,         u: 'J/(mol·K)' },
    { n: 28, sym: 'c₀',    ar: 'سرعة الضوء في الفراغ',       v: 299792458,        u: 'm/s' },
    { n: 29, sym: 'C₁',    ar: 'ثابت الإشعاع الأول',         v: 3.74177118e-16,   u: 'W·m²' },
    { n: 30, sym: 'C₂',    ar: 'ثابت الإشعاع الثاني',        v: 1.4387752e-2,     u: 'm·K' },
    { n: 31, sym: 'σ',     ar: 'ثابت ستيفان-بولتزمان',       v: 5.670400e-8,      u: 'W/(m²K⁴)' },
    { n: 32, sym: 'ε₀',    ar: 'ثابت السماحية الكهربائية',   v: 8.854187817e-12,  u: 'F/m' },
    { n: 33, sym: 'μ₀',    ar: 'ثابت النفاذية المغناطيسية',  v: 1.2566370614e-6,  u: 'N/A²' },
    { n: 34, sym: 'φ₀',    ar: 'كمّ التدفق المغناطيسي',      v: 2.067833667e-15,  u: 'Wb' },
    { n: 35, sym: 'g',     ar: 'عجلة الجذب القياسية',        v: 9.80665,          u: 'm/s²' },
    { n: 36, sym: 'G₀',    ar: 'كمّ التوصيل',                v: 7.7480917004e-5,  u: 'S' },
    { n: 37, sym: 'Z₀',    ar: 'معاوقة الفراغ المميزة',      v: 376.730313461,    u: 'Ω' },
    { n: 38, sym: 't',     ar: 'درجة حرارة الصفر المئوي',    v: 273.15,           u: 'K' },
    { n: 39, sym: 'G',     ar: 'ثابت الجذب العام',           v: 6.67428e-11,      u: 'm³/(kg·s²)' },
    { n: 40, sym: 'atm',   ar: 'الضغط الجوي القياسي',        v: 101325,           u: 'Pa' }
  ];

  /* ---------------- 40 unit conversions (Casio fx-991ES PLUS table) --------------- */
  var CONVERSIONS = [
    { n: 1,  ar: 'بوصة ← سم',            f: 2.54 },
    { n: 2,  ar: 'سم ← بوصة',            f: 1 / 2.54 },
    { n: 3,  ar: 'قدم ← متر',            f: 0.3048 },
    { n: 4,  ar: 'متر ← قدم',            f: 1 / 0.3048 },
    { n: 5,  ar: 'يارد ← متر',           f: 0.9144 },
    { n: 6,  ar: 'متر ← يارد',           f: 1 / 0.9144 },
    { n: 7,  ar: 'ميل ← كم',             f: 1.609344 },
    { n: 8,  ar: 'كم ← ميل',             f: 1 / 1.609344 },
    { n: 9,  ar: 'ميل بحري ← متر',       f: 1852 },
    { n: 10, ar: 'متر ← ميل بحري',       f: 1 / 1852 },
    { n: 11, ar: 'فدان ← متر²',          f: 4046.8564224 },
    { n: 12, ar: 'متر² ← فدان',          f: 1 / 4046.8564224 },
    { n: 13, ar: 'جالون أمريكي ← لتر',   f: 3.785411784 },
    { n: 14, ar: 'لتر ← جالون أمريكي',   f: 1 / 3.785411784 },
    { n: 15, ar: 'جالون بريطاني ← لتر',  f: 4.54609 },
    { n: 16, ar: 'لتر ← جالون بريطاني',  f: 1 / 4.54609 },
    { n: 17, ar: 'فرسخ فلكي ← كم',       f: 3.0856776e13 },
    { n: 18, ar: 'كم ← فرسخ فلكي',       f: 1 / 3.0856776e13 },
    { n: 19, ar: 'كم/س ← م/ث',           f: 1 / 3.6 },
    { n: 20, ar: 'م/ث ← كم/س',           f: 3.6 },
    { n: 21, ar: 'أونصة ← جرام',         f: 28.349523125 },
    { n: 22, ar: 'جرام ← أونصة',         f: 1 / 28.349523125 },
    { n: 23, ar: 'باوند ← كجم',          f: 0.45359237 },
    { n: 24, ar: 'كجم ← باوند',          f: 1 / 0.45359237 },
    { n: 25, ar: 'ضغط جوي ← باسكال',     f: 101325 },
    { n: 26, ar: 'باسكال ← ضغط جوي',     f: 1 / 101325 },
    { n: 27, ar: 'مم زئبق ← باسكال',     f: 133.322387415 },
    { n: 28, ar: 'باسكال ← مم زئبق',     f: 1 / 133.322387415 },
    { n: 29, ar: 'حصان ← كيلوواط',       f: 0.745699872 },
    { n: 30, ar: 'كيلوواط ← حصان',       f: 1 / 0.745699872 },
    { n: 31, ar: 'كجم/سم² ← باسكال',     f: 98066.5 },
    { n: 32, ar: 'باسكال ← كجم/سم²',     f: 1 / 98066.5 },
    { n: 33, ar: 'كجم·متر ← جول',        f: 9.80665 },
    { n: 34, ar: 'جول ← كجم·متر',        f: 1 / 9.80665 },
    { n: 35, ar: 'باوند/بوصة² ← كيلوباسكال', f: 6.894757293 },
    { n: 36, ar: 'كيلوباسكال ← باوند/بوصة²', f: 1 / 6.894757293 },
    { n: 37, ar: 'فهرنهايت ← مئوية',     fn: function (x) { return (x - 32) * 5 / 9; } },
    { n: 38, ar: 'مئوية ← فهرنهايت',     fn: function (x) { return x * 9 / 5 + 32; } },
    { n: 39, ar: 'جول ← كالوري',         f: 1 / 4.184 },
    { n: 40, ar: 'كالوري ← جول',         f: 4.184 }
  ];

  /* English unit strings for the conversion list (kept with the symbols) */
  var CONV_UNITS = ['in→cm', 'cm→in', 'ft→m', 'm→ft', 'yd→m', 'm→yd', 'mile→km', 'km→mile',
    'n mile→m', 'm→n mile', 'acre→m²', 'm²→acre', 'gal(US)→ℓ', 'ℓ→gal(US)', 'gal(UK)→ℓ',
    'ℓ→gal(UK)', 'pc→km', 'km→pc', 'km/h→m/s', 'm/s→km/h', 'oz→g', 'g→oz', 'lb→kg', 'kg→lb',
    'atm→Pa', 'Pa→atm', 'mmHg→Pa', 'Pa→mmHg', 'hp→kW', 'kW→hp', 'kgf/cm²→Pa', 'Pa→kgf/cm²',
    'kgf·m→J', 'J→kgf·m', 'lbf/in²→kPa', 'kPa→lbf/in²', '°F→°C', '°C→°F', 'J→cal', 'cal→J'];
  CONVERSIONS.forEach(function (c, i) { c.unit = CONV_UNITS[i]; });

  function CalcError(msg) { this.message = msg; this.name = 'CalcError'; }
  CalcError.prototype = Object.create(Error.prototype);

  /* ------------------------------- tokenizer ------------------------------- */
  var FUNCS = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1,
    log: 2, ln: 1, sqrt: 1, cbrt: 1, abs: 1, exp: 1, '√': 1, '∛': 1
  };
  var FUNC_NAMES = Object.keys(FUNCS).sort(function (a, b) { return b.length - a.length; });

  function tokenize(src) {
    var toks = [], i = 0, c, j, num;
    while (i < src.length) {
      c = src[i];
      if (c === ' ') { i++; continue; }
      if (c >= '0' && c <= '9' || c === '.') {
        j = i; var dot = false;
        while (j < src.length && ((src[j] >= '0' && src[j] <= '9') || (src[j] === '.' && !dot))) {
          if (src[j] === '.') dot = true;
          j++;
        }
        num = parseFloat(src.slice(i, j));
        if (isNaN(num)) throw new CalcError('Syntax ERROR');
        toks.push({ t: 'num', v: num }); i = j; continue;
      }
      if (c === 'π') { toks.push({ t: 'num', v: PI }); i++; continue; }
      if (src.substr(i, 3) === 'Ans') { toks.push({ t: 'ans' }); i += 3; continue; }
      var matched = null;
      for (var k = 0; k < FUNC_NAMES.length; k++) {
        var nm = FUNC_NAMES[k];
        if (src.substr(i, nm.length) === nm) { matched = nm; break; }
      }
      if (matched) { toks.push({ t: 'fn', v: matched }); i += matched.length; continue; }
      if (/[A-Za-z]/.test(c)) {
        if (c === 'e') { toks.push({ t: 'num', v: Math.E }); i++; continue; }
        if ('ABCDEFXYM'.indexOf(c) >= 0) { toks.push({ t: 'var', v: c }); i++; continue; }
        throw new CalcError('Syntax ERROR');
      }
      if ('+-*/^!%(),°×÷√∛'.indexOf(c) >= 0) {
        var op = c;
        if (c === '*') op = '×';
        if (c === '/') op = '÷';
        toks.push({ t: 'op', v: op }); i++; continue;
      }
      throw new CalcError('Syntax ERROR');
    }
    toks.push({ t: 'end' });
    return toks;
  }

  /* -------------------------------- parser -------------------------------- */
  function evaluate(expr, opts) {
    opts = opts || {};
    var angle = (opts.angle || 'DEG').toUpperCase();
    var vars = opts.vars || {};
    var ans = typeof opts.ans === 'number' ? opts.ans : 0;
    var src = String(expr == null ? '' : expr).replace(/\s+/g, '');
    if (!src) throw new CalcError('Syntax ERROR');
    var toks = tokenize(src), p = 0;

    function peek() { return toks[p]; }
    function next() { return toks[p++]; }
    function eat(v) {
      if (toks[p].t === 'op' && toks[p].v === v) { p++; return true; }
      return false;
    }

    function toRad(x) { return angle === 'DEG' ? x * PI / 180 : x; }
    function fromRad(x) { return angle === 'DEG' ? x * 180 / PI : x; }

    function callFn(name, args) {
      switch (name) {
        case 'sin': return Math.sin(toRad(args[0]));
        case 'cos': return Math.cos(toRad(args[0]));
        case 'tan': {
          var r = toRad(args[0]);
          var cv = Math.cos(r);
          if (Math.abs(cv) < 1e-15) throw new CalcError('Math ERROR');
          return Math.sin(r) / cv;
        }
        case 'asin': return fromRad(Math.asin(args[0]));
        case 'acos': return fromRad(Math.acos(args[0]));
        case 'atan': return fromRad(Math.atan(args[0]));
        case 'sinh': return Math.sinh(args[0]);
        case 'cosh': return Math.cosh(args[0]);
        case 'tanh': return Math.tanh(args[0]);
        case 'asinh': return Math.asinh(args[0]);
        case 'acosh': return Math.acosh(args[0]);
        case 'atanh': return Math.atanh(args[0]);
        case 'ln': return Math.log(args[0]);
        case 'log':
          if (args.length === 2) return Math.log(args[1]) / Math.log(args[0]);
          return Math.log(args[0]) / Math.LN10;
        case 'sqrt': case '√':
          if (args[0] < 0) throw new CalcError('Math ERROR');
          return Math.sqrt(args[0]);
        case 'cbrt': case '∛': return Math.cbrt(args[0]);
        case 'abs': return Math.abs(args[0]);
        case 'exp': return Math.exp(args[0]);
      }
      throw new CalcError('Syntax ERROR');
    }

    function factorial(n) {
      if (n < 0 || Math.abs(n - Math.round(n)) > 1e-12) throw new CalcError('Math ERROR');
      n = Math.round(n);
      if (n > 170) throw new CalcError('Math ERROR');
      var r = 1;
      for (var i = 2; i <= n; i++) r *= i;
      return r;
    }

    function parseExpr() {
      var v = parseTerm();
      while (peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = next().v;
        var rhs = parseTerm();
        v = op === '+' ? v + rhs : v - rhs;
      }
      return v;
    }

    function startsPrimary(tok) {
      return tok.t === 'num' || tok.t === 'var' || tok.t === 'fn' || tok.t === 'ans' ||
        (tok.t === 'op' && (tok.v === '(' || tok.v === '√' || tok.v === '∛'));
    }

    function parseTerm() {
      var v = parseUnary();
      for (;;) {
        var tok = peek();
        if (tok.t === 'op' && (tok.v === '×' || tok.v === '÷')) {
          next();
          var rhs = parseUnary();
          if (tok.v === '÷') {
            if (rhs === 0) throw new CalcError('Math ERROR');
            v = v / rhs;
          } else v = v * rhs;
        } else if (startsPrimary(tok)) {
          // implicit multiplication: 2π, 2(3+4), 3sin(30)
          v = v * parseUnary();
        } else return v;
      }
    }

    function parseUnary() {
      var tok = peek();
      if (tok.t === 'op' && tok.v === '-') { next(); return -parseUnary(); }
      if (tok.t === 'op' && tok.v === '+') { next(); return parseUnary(); }
      return parsePower();
    }

    function parsePower() {
      var base = parsePostfix();
      if (peek().t === 'op' && peek().v === '^') {
        next();
        var exp = parseUnary();
        var r = Math.pow(base, exp);
        if (isNaN(r) && !isNaN(base)) throw new CalcError('Math ERROR');
        return r;
      }
      return base;
    }

    function parsePostfix() {
      var v = parsePrimary();
      for (;;) {
        var tok = peek();
        if (tok.t === 'op' && tok.v === '!') { next(); v = factorial(v); }
        else if (tok.t === 'op' && tok.v === '%') { next(); v = v / 100; }
        else if (tok.t === 'op' && tok.v === '°') {
          next();
          v = angle === 'DEG' ? v : v * PI / 180;
        } else return v;
      }
    }

    function parsePrimary() {
      var tok = next();
      if (tok.t === 'num') return tok.v;
      if (tok.t === 'ans') return ans;
      if (tok.t === 'var') {
        if (tok.v === 'M') return typeof vars.M === 'number' ? vars.M : 0;
        return typeof vars[tok.v] === 'number' ? vars[tok.v] : 0;
      }
      if (tok.t === 'fn') {
        var name = tok.v;
        if (peek().t === 'op' && peek().v === '(') {
          next();
          var args = [parseExpr()];
          while (eat(',')) args.push(parseExpr());
          if (!eat(')')) throw new CalcError('Syntax ERROR');
          return callFn(name, args);
        }
        // function without parentheses: sin30, √9
        return callFn(name, [parsePower()]);
      }
      if (tok.t === 'op' && tok.v === '(') {
        var v = parseExpr();
        if (!eat(')')) throw new CalcError('Syntax ERROR');
        return v;
      }
      if (tok.t === 'op' && (tok.v === '√' || tok.v === '∛')) {
        return callFn(tok.v, [parsePower()]);
      }
      throw new CalcError('Syntax ERROR');
    }

    var out = parseExpr();
    if (peek().t !== 'end') throw new CalcError('Syntax ERROR');
    if (!isFinite(out)) throw new CalcError('Math ERROR');
    return out;
  }

  /* ------------------------------- formatting ------------------------------- */
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '' };

  function sup(n) {
    return String(n).split('').map(function (c) { return SUP[c] || c; }).join('');
  }

  function trimZeros(s) {
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }

  function fmt(n, sig) {
    sig = sig || 10;
    if (typeof n !== 'number' || isNaN(n)) return 'Math ERROR';
    if (!isFinite(n)) return n > 0 ? '∞' : '-∞';
    if (n === 0) return '0';
    var a = Math.abs(n);
    if (a >= 1e10 || a < 1e-9) {
      var parts = n.toExponential(sig - 1).split('e');
      var mant = trimZeros(parts[0]);
      var e = parseInt(parts[1], 10);
      return mant + '×10' + sup(e);
    }
    return trimZeros(n.toPrecision(sig));
  }

  /* exact-ish fraction of a decimal value (continued fractions) */
  function toFraction(x, maxDen) {
    maxDen = maxDen || 1e6;
    if (!isFinite(x)) return null;
    var sign = x < 0 ? -1 : 1;
    var a = Math.abs(x);
    if (a === Math.round(a)) return { n: sign * Math.round(a), d: 1 };
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1, b = a, guard = 0;
    while (guard++ < 64) {
      var ai = Math.floor(b);
      var h = ai * h1 + h2, k = ai * k1 + k2;
      if (k > maxDen) break;
      h2 = h1; h1 = h; k2 = k1; k1 = k;
      if (Math.abs(a - h1 / k1) <= Math.abs(a) * 1e-12) break;
      var frac = b - ai;
      if (frac < 1e-13) break;
      b = 1 / frac;
    }
    if (k1 === 0) return null;
    if (Math.abs(a - h1 / k1) > Math.max(1e-10, Math.abs(a) * 1e-10)) return null;
    return { n: sign * h1, d: k1 };
  }

  function fracString(x, mixed) {
    var f = toFraction(x);
    if (!f) return null;
    if (f.d === 1) return String(f.n);
    if (!mixed) return f.n + '/' + f.d;
    var sign = f.n < 0 ? '-' : '';
    var whole = Math.floor(Math.abs(f.n) / f.d);
    var rem = Math.abs(f.n) % f.d;
    if (whole === 0) return sign + rem + '/' + f.d;
    return sign + whole + ' ' + rem + '/' + f.d;
  }

  function applyConversion(index, value) {
    var c = CONVERSIONS[index];
    if (!c) throw new CalcError('Syntax ERROR');
    if (typeof value !== 'number' || isNaN(value)) throw new CalcError('Math ERROR');
    return c.fn ? c.fn(value) : value * c.f;
  }

  return {
    CONSTANTS: CONSTANTS,
    CONVERSIONS: CONVERSIONS,
    evaluate: evaluate,
    fmt: fmt,
    toFraction: toFraction,
    fracString: fracString,
    applyConversion: applyConversion,
    CalcError: CalcError,
    sup: sup
  };
});
