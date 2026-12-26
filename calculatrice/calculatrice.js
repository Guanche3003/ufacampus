(function () {
  'use strict';

  var root = document.getElementById('calculatrice');
  if (!root) return;

  var resultElement = document.getElementById('calculatrice-resultat');
  var expressionElement = document.getElementById('calculatrice-expression');
  var display = '0';
  var expression = '';
  var firstOperand = null;
  var operator = null;
  var waitingForOperand = false;
  var hasError = false;

  function parseDisplay() {
    return Number.parseFloat(display.replace(',', '.'));
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) return 'Erreur';
    var rounded = Number.parseFloat(value.toPrecision(12));
    return String(rounded).replace('.', ',');
  }

  function symbolFor(value) {
    return { '+': '+', '-': '−', '*': '×', '/': '÷' }[value] || value;
  }

  function compute(a, b, op) {
    var result;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '*') result = a * b;
    else if (op === '/') {
      if (b === 0) return null;
      result = a / b;
    } else return null;
    return Number.isFinite(result) ? result : null;
  }

  function render() {
    resultElement.textContent = display;
    expressionElement.textContent = expression;
  }

  function reset() {
    display = '0';
    expression = '';
    firstOperand = null;
    operator = null;
    waitingForOperand = false;
    hasError = false;
  }

  function showError(message) {
    display = 'Erreur';
    expression = message;
    firstOperand = null;
    operator = null;
    waitingForOperand = true;
    hasError = true;
  }

  function startFreshIfNeeded() {
    if (hasError) reset();
  }

  function inputDigit(digit) {
    startFreshIfNeeded();
    if (waitingForOperand) {
      if (!operator) expression = '';
      display = digit;
      waitingForOperand = false;
      return;
    }
    if (display === '0') display = digit;
    else if (display === '-0') display = '-' + digit;
    else if (display.replace('-', '').replace(',', '').length < 12) display += digit;
  }

  function inputDecimal() {
    startFreshIfNeeded();
    if (waitingForOperand) {
      if (!operator) expression = '';
      display = '0,';
      waitingForOperand = false;
      return;
    }
    if (display.indexOf(',') === -1) display += ',';
  }

  function chooseOperator(nextOperator) {
    startFreshIfNeeded();
    if (hasError) return;
    if (operator && waitingForOperand) {
      operator = nextOperator;
      expression = formatNumber(firstOperand) + ' ' + symbolFor(operator);
      return;
    }
    var inputValue = parseDisplay();
    if (!Number.isFinite(inputValue)) {
      showError('Nombre invalide');
      return;
    }
    if (firstOperand === null) firstOperand = inputValue;
    else if (operator) {
      var result = compute(firstOperand, inputValue, operator);
      if (result === null) {
        showError('Division par zéro');
        return;
      }
      firstOperand = result;
      display = formatNumber(result);
    }
    operator = nextOperator;
    waitingForOperand = true;
    expression = formatNumber(firstOperand) + ' ' + symbolFor(operator);
  }

  function equals() {
    startFreshIfNeeded();
    if (hasError || firstOperand === null || !operator) return;
    var inputValue = waitingForOperand ? firstOperand : parseDisplay();
    if (!Number.isFinite(inputValue)) {
      showError('Nombre invalide');
      return;
    }
    var result = compute(firstOperand, inputValue, operator);
    if (result === null) {
      showError('Division par zéro');
      return;
    }
    expression = formatNumber(firstOperand) + ' ' + symbolFor(operator) + ' ' + formatNumber(inputValue) + ' =';
    display = formatNumber(result);
    firstOperand = null;
    operator = null;
    waitingForOperand = true;
  }

  function deleteLast() {
    startFreshIfNeeded();
    if (hasError || waitingForOperand) return;
    if (display.length <= 1 || (display.length === 2 && display.charAt(0) === '-')) display = '0';
    else display = display.slice(0, -1);
  }

  function percent() {
    startFreshIfNeeded();
    if (hasError || (waitingForOperand && operator)) return;
    var value = parseDisplay();
    if (!Number.isFinite(value)) return;
    waitingForOperand = false;
    display = formatNumber(value / 100);
  }

  function handleAction(action, value) {
    if (action === 'digit') inputDigit(value);
    else if (action === 'decimal') inputDecimal();
    else if (action === 'operator') chooseOperator(value);
    else if (action === 'equals') equals();
    else if (action === 'clear') reset();
    else if (action === 'delete') deleteLast();
    else if (action === 'percent') percent();
  }

  root.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-action]');
    if (!button || !root.contains(button)) return;
    handleAction(button.getAttribute('data-action'), button.getAttribute('data-value'));
    if (event.detail !== 0) button.blur();
    render();
  });

  document.addEventListener('keydown', function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.tagName === 'BUTTON' && event.key === 'Enter') return;
    var key = event.key;
    if (/^[0-9]$/.test(key)) inputDigit(key);
    else if (key === '.' || key === ',') inputDecimal();
    else if (key === '+' || key === '-' || key === '*' || key === '/') chooseOperator(key);
    else if (key === 'Enter' || key === '=') equals();
    else if (key === 'Escape' || key === 'Delete') reset();
    else if (key === 'Backspace') deleteLast();
    else if (key === '%') percent();
    else return;
    event.preventDefault();
    render();
  });

  render();
})();
