// ============== 페이지 전환 ==============
const navButtons = document.querySelectorAll('nav button');
const goButtons = document.querySelectorAll('[data-go]');
const pages = {
  home: document.getElementById('page-home'),
  learning: document.getElementById('page-learning'),
  quiz: document.getElementById('page-quiz'),
  wordgame: document.getElementById('page-wordgame'),
};

function showPage(name) {
  Object.keys(pages).forEach((key) => {
    pages[key].classList.toggle('hidden', key !== name);
  });
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});

goButtons.forEach((btn) => {
  btn.addEventListener('click', () => showPage(btn.dataset.go));
});

// ============== 학습 화면 ==============
const charGrid = document.getElementById('charGrid');
const tabBtns = document.querySelectorAll('.tab-btn');
let currentCharset = 'hiragana';

function renderChars() {
  const data = CHAR_SETS[currentCharset];
  charGrid.innerHTML = '';
  data.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `
      <div class="char">${item.char}</div>
      <div class="romaji">${item.romaji}</div>
    `;
    charGrid.appendChild(card);
  });
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentCharset = btn.dataset.charset;
    renderChars();
  });
});

// ============== 퀴즈 ==============
const quizArea = document.getElementById('quizArea');
const quizResult = document.getElementById('quizResult');

function startQuiz() {
  const data = CHAR_SETS[currentCharset];
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  const total = Math.min(shuffled.length, 10);

  let correct = 0;
  let index = 0;

  function showQuestion() {
    if (index >= total) {
      finishQuiz(correct, total);
      return;
    }

    const target = shuffled[index];
    const options = makeOptions(target, shuffled, total);

    quizArea.innerHTML = `
      <div class="quiz-box">
        <p>문제 ${index + 1} / ${total}</p>
        <div class="quiz-char">${target.char}</div>
        <p class="quiz-prompt">이 문자의 로마자 표기는?</p>
        <div class="quiz-options">
          ${options.map((opt) => `
            <button class="quiz-opt" data-answer="${opt}">${opt}</button>
          `).join('')}
        </div>
        <div id="quizFeedback"></div>
      </div>
    `;

    document.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fb = document.getElementById('quizFeedback');
        if (btn.dataset.answer === target.romaji) {
          correct++;
          fb.textContent = '정답!';
          fb.style.color = 'green';
        } else {
          fb.textContent = `틀렸어요. 정답: ${target.romaji}`;
          fb.style.color = 'red';
        }
        fb.style.fontWeight = 'bold';
        index++;
        setTimeout(showQuestion, 1000);
      });
    });
  }

  function makeOptions(target, pool, total) {
    const others = pool
      .filter((item) => item.romaji !== target.romaji)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((item) => item.romaji);
    const options = [target.romaji, ...others];
    return options.sort(() => Math.random() - 0.5);
  }

  function finishQuiz(correct, total) {
    quizArea.classList.add('hidden');
    quizResult.classList.remove('hidden');
    quizResult.innerHTML = `
      <h2>퀴즈 종료</h2>
      <p>정답: ${correct} / ${total}</p>
      <button id="retryQuiz">다시 풀기</button>
      <button id="homeFromQuiz">홈으로</button>
    `;
    document.getElementById('retryQuiz').addEventListener('click', () => {
      quizResult.classList.add('hidden');
      quizArea.classList.remove('hidden');
      startQuiz();
    });
    document.getElementById('homeFromQuiz').addEventListener('click', () => {
      showPage('home');
    });
  }

  quizArea.classList.remove('hidden');
  quizResult.classList.add('hidden');
  showQuestion();
}

// 학습 페이지에서 퀴즈 시작 버튼 추가
const learningSection = document.getElementById('page-learning');
const startQuizBtn = document.createElement('button');
startQuizBtn.textContent = '문자 퀴즈 시작하기';
startQuizBtn.style.marginTop = '16px';
startQuizBtn.style.padding = '10px 16px';
learningSection.appendChild(startQuizBtn);

startQuizBtn.addEventListener('click', startQuiz);

// ============== 단어 게임 ==============
const wordGameArea = document.getElementById('wordGameArea');

function startWordGame() {
  const shuffled = [...WORDS].sort(() => Math.random() - 0.5);
  let current = 0;
  let score = 0;

  function showCard() {
    if (current >= shuffled.length) {
      finishWordGame(score, shuffled.length);
      return;
    }

    const word = shuffled[current];

    wordGameArea.innerHTML = `
      <div class="quiz-box">
        <p>단어 ${current + 1} / ${shuffled.length}</p>
        <div class="quiz-char" style="font-size:3rem;">${word.jp}</div>
        <p class="quiz-prompt">이 단어의 뜻은?</p>
        <div class="quiz-options">
          ${makeWordOptions(word, shuffled).map((opt) => `
            <button class="quiz-opt" data-answer="${opt}">${opt}</button>
          `).join('')}
        </div>
        <div id="wordFeedback"></div>
      </div>
    `;

    document.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fb = document.getElementById('wordFeedback');
        if (btn.dataset.answer === word.meaning) {
          score++;
          fb.textContent = '정답!';
          fb.style.color = 'green';
        } else {
          fb.textContent = `틀렸어요. 정답: ${word.meaning}`;
          fb.style.color = 'red';
        }
        fb.style.fontWeight = 'bold';
        current++;
        setTimeout(showCard, 1000);
      });
    });
  }

  function makeWordOptions(word, pool) {
    const others = pool
      .filter((item) => item.meaning !== word.meaning)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((item) => item.meaning);
    const options = [word.meaning, ...others];
    return options.sort(() => Math.random() - 0.5);
  }

  function finishWordGame(score, total) {
    wordGameArea.innerHTML = `
      <div class="quiz-box">
        <h2>단어 게임 종료</h2>
        <p>정답: ${score} / ${total}</p>
        <button id="retryWord">다시 하기</button>
        <button id="homeFromWord">홈으로</button>
      </div>
    `;
    document.getElementById('retryWord').addEventListener('click', startWordGame);
    document.getElementById('homeFromWord').addEventListener('click', () => {
      showPage('home');
    });
  }

  showCard();
}

const wordGameSection = document.getElementById('page-wordgame');
const startWordBtn = document.createElement('button');
startWordBtn.textContent = '단어 게임 시작하기';
startWordBtn.style.padding = '10px 16px';
wordGameSection.appendChild(startWordBtn);

startWordBtn.addEventListener('click', startWordGame);
