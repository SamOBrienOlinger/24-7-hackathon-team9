const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../assets/js/app.js'), 'utf8');
const markup = readFileSync(path.join(__dirname, '../quiz.html'), 'utf8');

// Run the actual browser script with just the DOM and storage APIs it uses.
// A deterministic clock tests countdowns without waiting or making requests.
class TestElement {
  constructor() {
    this.style = {};
    this.classList = { remove() {} };
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.textContent = '';
    this.html = '';
  }
  set innerHTML(value) {
    this.html = String(value);
    if (value === '') this.children = [];
  }
  get innerHTML() { return this.html; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(event, handler, options) {
    this.listeners.set(event, { handler, once: options?.once });
  }
  appendChild(child) { this.children.push(child); }
  click() {
    const listener = this.listeners.get('click');
    if (!listener) return;
    if (listener.once) this.listeners.delete('click');
    listener.handler({ target: this, currentTarget: this });
  }
}

function createQuiz() {
  const elements = new Map();
  for (const match of markup.matchAll(/\bid="([^"]+)"/g)) {
    elements.set(match[1], new TestElement());
  }
  const element = id => elements.get(id) ?? null;
  let time = 0;
  let randomIndex = 0;
  const timers = [];
  const storage = new Map();
  const math = Object.create(Math);
  // Select distinct real questions in a predictable order.
  math.random = () => ((randomIndex++ % 20) + 0.1) / 20;
  const context = vm.createContext({
    document: {
      getElementById: element,
      createElement: () => new TestElement(),
    },
    Math: math,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
    },
    setTimeout: (callback, delay) => timers.push({ callback, at: time + delay }),
  });
  const read = expression => vm.runInContext(expression, context);
  vm.runInContext(source, context);
  function advance(ms) {
    const end = time + ms;
    while (true) {
      timers.sort((a, b) => a.at - b.at);
      if (!timers.length || timers[0].at > end) break;
      const next = timers.shift();
      time = next.at;
      next.callback();
    }
    time = end;
  }
  const choice = correct => {
    const answer = read('jsonData[randomQuestion].answer');
    return element('choices').children.find(
      child => (child.getAttribute('data-choiceID') === answer) === correct
    );
  };
  return {
    element, read, advance, choice,
    click: correct => choice(correct).click(),
    score: () => read('correctAnswers'),
    number: () => read('questionNumber'),
    feedback: () => element('feedback-text').textContent,
  };
}

test('a second different answer cannot overwrite correct feedback or skip question 2', () => {
  const quiz = createQuiz();
  quiz.click(true);
  quiz.click(false);
  assert.equal(quiz.feedback(), 'Correct!');
  assert.equal(quiz.score(), 1);
  quiz.advance(1999);
  assert.equal(quiz.number(), 1);
  quiz.advance(1);
  assert.equal(quiz.number(), 2);
  quiz.advance(2000);
  assert.equal(quiz.number(), 2, 'no extra pending question transition');
});

test('a correct answer after an incorrect answer cannot add a point', () => {
  const quiz = createQuiz();
  quiz.click(false);
  const feedback = quiz.feedback();
  quiz.click(true);
  assert.equal(quiz.feedback(), feedback);
  assert.equal(quiz.score(), 0);
  quiz.advance(2000);
  assert.equal(quiz.number(), 2);
});

test('clicking every choice repeatedly schedules only one transition', () => {
  const quiz = createQuiz();
  const allChoices = [...quiz.element('choices').children];
  for (let i = 0; i < 3; i++) {
    for (const choice of allChoices) choice.click();
  }
  quiz.advance(2000);
  assert.equal(quiz.number(), 2);
  assert.equal(quiz.score(), 0, 'only the first choice (incorrect) counts');
  quiz.advance(2000);
  assert.equal(quiz.number(), 2);
});

test('the lock is exposed while feedback is visible and cleared on the next question', () => {
  const quiz = createQuiz();
  assert.equal(quiz.element('choices').getAttribute('aria-disabled'), 'false');
  quiz.click(true);
  assert.equal(quiz.element('choices').getAttribute('aria-disabled'), 'true');
  quiz.advance(2000);
  assert.equal(quiz.element('choices').getAttribute('aria-disabled'), 'false');
  assert.equal(quiz.feedback(), '');
  quiz.click(true);
  assert.equal(quiz.score(), 2);
  quiz.advance(2000);
  assert.equal(quiz.number(), 3);
});

test('repeated clicks on the same answer do not duplicate points or advance early', () => {
  const quiz = createQuiz();
  const correct = quiz.choice(true);
  correct.click();
  correct.click();
  assert.equal(quiz.score(), 1);
  quiz.advance(2000);
  assert.equal(quiz.number(), 2);
});

test('an old answer element cannot affect a newly rendered question', () => {
  const quiz = createQuiz();
  const oldWrong = quiz.choice(false);
  quiz.click(true);
  quiz.advance(2000);
  oldWrong.click();
  assert.equal(quiz.feedback(), '');
  assert.equal(quiz.score(), 1);
  quiz.advance(2000);
  assert.equal(quiz.number(), 2);
});

for (const expected of [0, 5, 10]) {
  test(`normal play completes ten unique questions and scores ${expected}/10`, () => {
    const quiz = createQuiz();
    for (let i = 0; i < 10; i++) {
      assert.equal(quiz.number(), i + 1);
      quiz.click(i < expected);
      quiz.advance(2000);
    }
    assert.equal(quiz.element('finalScore').innerHTML, String(expected));
    assert.equal(quiz.element('final-score-display').style.display, 'block');
    assert.equal(quiz.read('new Set(questionsAsked).size'), 10);
    quiz.advance(3000);
    assert.equal(quiz.element('rainbow-overlay').style.transform, `rotate(${-180 + expected * 18}deg)`);
  });
}

test('the last question also accepts only one answer and displays the result once', () => {
  const quiz = createQuiz();
  for (let i = 0; i < 9; i++) {
    quiz.click(true);
    quiz.advance(2000);
  }
  quiz.click(false);
  quiz.click(true);
  assert.equal(quiz.score(), 9);
  quiz.advance(2000);
  assert.equal(quiz.element('finalScore').innerHTML, '9');
  assert.equal(quiz.number(), 10);
  quiz.advance(5000);
  assert.equal(quiz.number(), 10);
  assert.equal(quiz.element('finalScore').innerHTML, '9');
});

test('a fresh quiz starts unlocked with question one and no score', () => {
  const quiz = createQuiz();
  quiz.click(true);
  quiz.advance(2000);
  const replay = createQuiz();
  assert.equal(replay.number(), 1);
  assert.equal(replay.score(), 0);
  replay.click(true);
  assert.equal(replay.score(), 1);
});

test('rapid mixed clicks on all ten questions cannot skip a question or inflate the result', () => {
  const quiz = createQuiz();
  for (let i = 0; i < 10; i++) {
    assert.equal(quiz.number(), i + 1);
    const shouldScore = i % 2 === 0;
    quiz.click(shouldScore);
    for (const choice of quiz.element('choices').children) {
      choice.click();
      choice.click();
    }
    assert.equal(quiz.score(), Math.ceil((i + 1) / 2));
    quiz.advance(2000);
  }
  assert.equal(quiz.number(), 10);
  assert.equal(quiz.read('new Set(questionsAsked).size'), 10);
  assert.equal(quiz.element('finalScore').innerHTML, '5');
  assert.equal(quiz.element('final-score-display').style.display, 'block');
  quiz.advance(5000);
  assert.equal(quiz.element('finalScore').innerHTML, '5');
});
