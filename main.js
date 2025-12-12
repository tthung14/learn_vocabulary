// Parse input
const input = document.getElementById('input');
const parseBtn = document.getElementById('parseBtn');
const listArea = document.getElementById('listArea');
const meta = document.getElementById('meta');
const startFlash = document.getElementById('startFlash');
const startQuiz = document.getElementById('startQuiz');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');

let vocab = [];

function parseInput() {
  const raw = input.value.split('\n').map(l => l.trim()).filter(Boolean);
  const parsed = [];

  for (const line of raw) {
    const idx = line.indexOf(':') >= 0 ? line.indexOf(':') : (line.indexOf('-') >= 0 ? line.indexOf('-') : -1);
    if (idx > 0) parsed.push({ word: line.slice(0, idx).trim(), meaning: line.slice(idx + 1).trim() });
  }

  vocab = parsed;
  renderList();
  meta.textContent = `Đã nhập ${vocab.length} mục`;
  saveToLocal();
  startFlash.classList.remove('ghost');
  startQuiz.classList.remove('ghost');
}

function renderList() {
  if (vocab.length === 0) return listArea.innerHTML = '';
  listArea.innerHTML = '<ul>' + vocab.map(v => `<li>${v.word} → ${v.meaning}</li>`).join('') + '</ul>';
}

// Local storage
function saveToLocal() {
  localStorage.setItem('vocab_study', JSON.stringify(vocab));
}
function loadFromLocal() {
  const s = localStorage.getItem('vocab_study');
  if (s) {
    vocab = JSON.parse(s);
    renderList();
    meta.textContent = `Đã nạp ${vocab.length} mục từ bộ nhớ`;
    startFlash.classList.remove('ghost');
    startQuiz.classList.remove('ghost');
  }
}

parseBtn.addEventListener('click', parseInput);
exportBtn.addEventListener('click', () => saveToLocal());
clearBtn.addEventListener('click', () => {
  vocab = [];
  input.value = '';
  renderList();
  meta.textContent = '';
  localStorage.removeItem('vocab_study');
});

// Flashcards
const flash = document.getElementById('flash');
const quiz = document.getElementById('quiz');
const emptyMsg = document.getElementById('emptyMsg');
const cardFront = document.getElementById('cardFront');
const flipBtn = document.getElementById('flipBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const knownBtn = document.getElementById('knownBtn');
const flashMeta = document.getElementById('flashMeta');

let index = 0;
let showingFront = true;

startFlash.addEventListener('click', () => {
  if (vocab.length === 0) return;
  index = 0;
  showingFront = true;
  stage('flash');
  renderCard();
});

function stage(s) {
  emptyMsg.style.display = 'none';
  flash.style.display = 'none';
  quiz.style.display = 'none';
  document.getElementById(s).style.display = 'block';
}

function renderCard() {
  const v = vocab[index];
  cardFront.textContent = showingFront ? v.word : v.meaning;
  flashMeta.textContent = `Thẻ ${index + 1}/${vocab.length}`;
}

flipBtn.addEventListener('click', () => {
  showingFront = !showingFront;
  renderCard();
});
prevBtn.addEventListener('click', () => {
  index = (index - 1 + vocab.length) % vocab.length;
  showingFront = true;
  renderCard();
});
nextBtn.addEventListener('click', () => {
  index = (index + 1) % vocab.length;
  showingFront = true;
  renderCard();
});
knownBtn.addEventListener('click', () => {
  vocab.splice(index, 1);
  saveToLocal();
  renderList();
  if (vocab.length === 0) stage('emptyMsg');
  else renderCard();
});

// Keyboard
document.addEventListener('keydown', e => {
  if (flash.style.display === 'block') {
    if (e.code === 'Space') { e.preventDefault(); flipBtn.click(); }
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'ArrowLeft') prevBtn.click();
  }
});

// Quiz mode
const optionsEl = document.getElementById('options');
const quizQ = document.getElementById('quizQ');
const quizMeta = document.getElementById('quizMeta');
let quizPool = [], currentQuiz = null, score = 0, qIndex = 0;

startQuiz.addEventListener('click', () => {
  quizPool = shuffle(vocab.map((v, i) => ({ id: i, ...v })));
  score = 0; qIndex = 0;
  stage('quiz');
  nextQuiz();
});

function nextQuiz() {
  if (quizPool.length === 0) {
    quizQ.textContent = 'Hoàn thành!';
    optionsEl.innerHTML = '';
    quizMeta.textContent = `Điểm: ${score}`;
    return;
  }

  currentQuiz = quizPool.pop();
  qIndex++;

  const wrongs = shuffle(vocab.filter((_, i) => i !== currentQuiz.id)).slice(0, 3).map(x => x.meaning);
  const opts = shuffle([currentQuiz.meaning, ...wrongs]);

  quizQ.textContent = `Câu ${qIndex}: Ý nghĩa của "${currentQuiz.word}" là gì?`;
  optionsEl.innerHTML = '';

  opts.forEach(o => {
    const div = document.createElement('div');
    div.className = 'option';
    div.textContent = o;
    div.onclick = () => choose(div, o);
    optionsEl.appendChild(div);
  });

  quizMeta.textContent = `Còn ${quizPool.length} câu`;
}

function choose(el, text) {
  const correct = text === currentQuiz.meaning;
  if (correct) score++, el.classList.add('correct');
  else {
    el.classList.add('wrong');
    Array.from(optionsEl.children).forEach(c => {
      if (c.textContent === currentQuiz.meaning) c.classList.add('correct');
    });
  }
  Array.from(optionsEl.children).forEach(c => c.style.pointerEvents = 'none');
  setTimeout(nextQuiz, 800);
}

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Load saved
document.addEventListener('DOMContentLoaded', loadFromLocal);
