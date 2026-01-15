/**
 * テスト画面のメインロジック
 */

let testState = {
    bookData: null,
    vocabData: null,
    questionCount: 10,
    currentQuestion: 0,
    questions: [],
    answers: [],
    correctCount: 0,
    startTime: null
};

document.addEventListener('DOMContentLoaded', () => {
    initTestPage();
});

/**
 * テストページの初期化
 */
function initTestPage() {
    // 選択された単語帳情報を取得
    const selectedBook = localStorage.getItem('selectedBook');

    if (!selectedBook) {
        alert('単語帳が選択されていません');
        window.location.href = '/index.html';
        return;
    }

    testState.bookData = JSON.parse(selectedBook);
    document.getElementById('bookTitle').textContent = testState.bookData.bookTitle;

    // 単語データを読み込み
    loadVocabData();
}

/**
 * 単語データを読み込み
 */
async function loadVocabData() {
    try {
        const book = BOOKS_DATA.books.find(b => b.book_id === testState.bookData.bookId);
        if (!book) {
            throw new Error('単語帳が見つかりません');
        }

        const response = await fetch(`/data/${book.data_file}`);
        const data = await response.json();
        testState.vocabData = data.words;

    } catch (error) {
        console.error('単語データの読み込みエラー:', error);
        alert('単語データの読み込みに失敗しました');
        window.location.href = '/index.html';
    }
}

/**
 * 問題数を設定
 */
function setQuestionCount(count) {
    testState.questionCount = count;

    // ボタンのスタイルを更新
    document.querySelectorAll('.question-count-btn').forEach(btn => {
        btn.classList.remove('active', 'bg-emerald-500', 'text-white');
        btn.classList.add('bg-emerald-100', 'text-emerald-700');
    });

    event.target.classList.remove('bg-emerald-100', 'text-emerald-700');
    event.target.classList.add('active', 'bg-emerald-500', 'text-white');
}

/**
 * テストを開始
 */
function startTest() {
    if (!testState.vocabData || testState.vocabData.length === 0) {
        alert('単語データが読み込まれていません');
        return;
    }

    // 画面切り替え
    document.getElementById('setupScreen').classList.add('hidden');
    document.getElementById('testScreen').classList.remove('hidden');

    // 問題を生成
    generateQuestions();

    // テスト開始時刻を記録
    testState.startTime = Date.now();
    testState.currentQuestion = 0;
    testState.correctCount = 0;
    testState.answers = [];

    // 最初の問題を表示
    showQuestion();
}

/**
 * 問題を生成
 */
function generateQuestions() {
    // 単語をシャッフルして必要数を抽出
    const shuffled = [...testState.vocabData].sort(() => Math.random() - 0.5);
    testState.questions = shuffled.slice(0, testState.questionCount);
}

/**
 * 問題を表示
 */
function showQuestion() {
    const question = testState.questions[testState.currentQuestion];

    // 進捗を更新
    const progress = ((testState.currentQuestion + 1) / testState.questionCount) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
    document.getElementById('progressText').textContent =
        `問題 ${testState.currentQuestion + 1} / ${testState.questionCount}`;
    document.getElementById('scoreText').textContent = `正解: ${testState.correctCount}`;

    // 問題の単語を表示
    document.getElementById('questionWord').textContent = question.term;

    // 選択肢を生成
    generateChoices(question);
}

/**
 * 選択肢を生成
 */
function generateChoices(correctQuestion) {
    const choices = [correctQuestion];

    // ランダムに3つの不正解を追加
    const otherWords = testState.vocabData.filter(w => w.id !== correctQuestion.id);
    const shuffled = otherWords.sort(() => Math.random() - 0.5);

    for (let i = 0; i < 3 && i < shuffled.length; i++) {
        choices.push(shuffled[i]);
    }

    // 選択肢をシャッフル
    choices.sort(() => Math.random() - 0.5);

    // 選択肢をHTMLで表示
    const choicesContainer = document.getElementById('choicesContainer');
    choicesContainer.innerHTML = choices.map((choice, index) => {
        const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-amber-500'];
        return `
      <button onclick="selectAnswer(${choice.id}, ${correctQuestion.id})" 
              class="choice-btn ${colors[index]} text-white py-5 px-6 rounded-3xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all w-full text-left">
        ${choice.meaning_ja}
      </button>
    `;
    }).join('');
}

/**
 * 答えを選択
 */
function selectAnswer(selectedId, correctId) {
    const isCorrect = selectedId === correctId;

    // 答えを記録
    testState.answers.push({
        question: testState.questions[testState.currentQuestion],
        selectedId,
        isCorrect
    });

    if (isCorrect) {
        testState.correctCount++;
    }

    // フィードバック表示
    showFeedback(isCorrect);

    // 次の問題へ
    setTimeout(() => {
        testState.currentQuestion++;

        if (testState.currentQuestion < testState.questionCount) {
            showQuestion();
        } else {
            showResult();
        }
    }, 800);
}

/**
 * フィードバックを表示
 */
function showFeedback(isCorrect) {
    const choicesContainer = document.getElementById('choicesContainer');

    if (isCorrect) {
        choicesContainer.innerHTML = `
      <div class="bg-emerald-500 text-white py-8 px-6 rounded-3xl text-center animate-bounce">
        <div class="text-5xl mb-2">✅</div>
        <div class="text-2xl font-bold">正解！</div>
      </div>
    `;
    } else {
        const correctAnswer = testState.questions[testState.currentQuestion].meaning_ja;
        choicesContainer.innerHTML = `
      <div class="bg-red-500 text-white py-8 px-6 rounded-3xl text-center">
        <div class="text-5xl mb-2">❌</div>
        <div class="text-2xl font-bold mb-2">不正解...</div>
        <div class="text-lg">正解: ${correctAnswer}</div>
      </div>
    `;
    }
}

/**
 * 結果を表示
 */
function showResult() {
    // 画面切り替え
    document.getElementById('testScreen').classList.add('hidden');
    document.getElementById('resultScreen').classList.remove('hidden');

    // スコア計算
    const score = Math.round((testState.correctCount / testState.questionCount) * 100);
    const duration = Math.round((Date.now() - testState.startTime) / 1000);

    // 結果を表示
    document.getElementById('finalScore').textContent = `${score}%`;
    document.getElementById('finalDetail').textContent =
        `${testState.questionCount}問中 ${testState.correctCount}問正解`;
    document.getElementById('correctCount').textContent = testState.correctCount;
    document.getElementById('wrongCount').textContent = testState.questionCount - testState.correctCount;

    // 絵文字を選択
    let emoji = '🎉';
    if (score === 100) emoji = '🏆';
    else if (score >= 80) emoji = '🎉';
    else if (score >= 60) emoji = '😊';
    else emoji = '💪';
    document.getElementById('resultEmoji').textContent = emoji;

    // 間違えた単語を表示
    const wrongAnswers = testState.answers.filter(a => !a.isCorrect);
    if (wrongAnswers.length > 0) {
        document.getElementById('wrongWordsSection').classList.remove('hidden');
        document.getElementById('wrongWordsList').innerHTML = wrongAnswers.map(a => `
      <div class="bg-red-50 border-l-4 border-red-500 p-3 rounded">
        <div class="font-bold text-gray-800">${a.question.term}</div>
        <div class="text-sm text-gray-600">${a.question.meaning_ja}</div>
      </div>
    `).join('');
    }

    // 結果を保存
    Storage.saveTestResult({
        bookId: testState.bookData.bookId,
        bookTitle: testState.bookData.bookTitle,
        totalQuestions: testState.questionCount,
        correctAnswers: testState.correctCount,
        score: score,
        wrongWords: wrongAnswers.map(a => a.question),
        duration: duration
    });
}

/**
 * テストをやり直し
 */
function retryTest() {
    window.location.reload();
}

/**
 * ホームに戻る
 */
function goHome() {
    window.location.href = '/index.html';
}

/**
 * 前の画面に戻る
 */
function goBack() {
    if (confirm('テストを中断しますか？')) {
        window.location.href = '/index.html';
    }
}
