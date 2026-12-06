const keys = document.querySelector('#keys');
const clear = document.querySelector('#clear');
const expression = document.querySelector('#expr');
const result = document.querySelector('#result');
const history = document.querySelector('#history');
const emptyHistory = document.querySelector('#empty-history');

function evaluate(source) {
  const tokens = source.match(/\d*\.?\d+|[+*/()-]/g) || [];
  let index = 0;
  if (tokens.join('') !== source) throw Error('Invalid characters');
  function atom() {
    const token = tokens[index++];
    if (token === '-') return -atom();
    if (token === '(') {
      const value = sum();
      if (tokens[index++] !== ')') throw Error('Missing closing parenthesis');
      return value;
    }
    if (!token || !/^\d*\.?\d+$/.test(token)) throw Error('Expected a number');
    return Number(token);
  }
  function product() {
    let value = atom();
    while (['*', '/'].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = atom();
      value = operator === '*' ? value * right : value / right;
    }
    return value;
  }
  function sum() {
    let value = product();
    while (['+', '-'].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = product();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }
  const value = sum();
  if (index !== tokens.length || !Number.isFinite(value)) throw Error('Invalid result');
  return value;
}

function updateHistory() {
  const isEmpty = !history.childElementCount;
  emptyHistory.hidden = !isEmpty;
  clear.disabled = isEmpty;
}

function key(value) {
  if (value === 'C') {
    expression.value = '';
    result.textContent = '0';
  } else if (value === 'DEL') {
    expression.value = expression.value.slice(0, -1);
  } else if (value === '=') {
    try {
      const answer = evaluate(expression.value);
      const entry = document.createElement('li');
      entry.textContent = expression.value + ' = ' + answer;
      history.prepend(entry);
      result.textContent = answer;
      updateHistory();
    } catch {
      result.textContent = 'Invalid expression';
    }
  } else if (expression.value.length < 150) {
    expression.value += value;
  }
}

for (const value of ['C', 'DEL', '(', ')', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+']) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = ({'*':'×', '/':'÷', '-':'−'})[value] ?? value;
  if (value === '=') button.className = 'equals';
  else if ('+*/-'.includes(value)) button.className = 'operator';
  else if (['C','DEL','(',')'].includes(value)) button.className = 'utility';
  button.addEventListener('click', () => key(value));
  keys.append(button);
}
clear.addEventListener('click', () => {
  history.replaceChildren();
  updateHistory();
});
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^[0-9.+*/()-]$/.test(event.key)) key(event.key);
  else if (event.key === 'Enter' && event.target.tagName !== 'BUTTON') key('=');
  else if (event.key === 'Backspace') {
    event.preventDefault();
    key('DEL');
  } else if (event.key === 'Escape') key('C');
});
