const display = document.querySelector('#display');
const history = document.querySelector('#history');
let current = '0';
let stored = null;
let operator = null;
let fresh = false;

function render() {
  display.textContent = current;
  history.textContent = operator ? `${stored} ${operator.replace('*', '×').replace('/', '÷')}` : '';
}
function digit(value) {
  if (current === 'Error' || fresh) { current = value; fresh = false; }
  else current = current === '0' ? value : current.length < 16 ? current + value : current;
  render();
}
function decimal() {
  if (fresh || current === 'Error') { current = '0'; fresh = false; }
  if (!current.includes('.')) current += '.';
  render();
}
function calculate(left, right, op) {
  const a = Number(left), b = Number(right);
  const value = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : b === 0 ? NaN : a / b;
  return Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Error';
}
function chooseOperator(next) {
  if (current === 'Error') return;
  if (operator && !fresh) current = calculate(stored, current, operator);
  if (current === 'Error') { stored = null; operator = null; }
  else { stored = current; operator = next; fresh = true; }
  render();
}
function equals() {
  if (!operator || fresh) return;
  current = calculate(stored, current, operator);
  stored = null; operator = null; fresh = true; render();
}
function action(name) {
  if (name === 'clear') { current = '0'; stored = null; operator = null; fresh = false; }
  if (name === 'sign' && current !== 'Error' && current !== '0') current = String(-Number(current));
  if (name === 'percent' && current !== 'Error') current = String(Number(current) / 100);
  if (name === 'backspace') current = current.length > 1 && current !== 'Error' ? current.slice(0, -1) : '0';
  if (name === 'decimal') decimal();
  if (name === 'equals') equals();
  render();
}
document.querySelector('#keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.digit) digit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else action(button.dataset.action);
});
document.addEventListener('keydown', (event) => {
  if (/^\d$/.test(event.key)) digit(event.key);
  else if (['+', '-', '*', '/'].includes(event.key)) { event.preventDefault(); chooseOperator(event.key); }
  else if (event.key === '.') decimal();
  else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); equals(); }
  else if (event.key === 'Backspace') action('backspace');
  else if (event.key === 'Escape') action('clear');
});
