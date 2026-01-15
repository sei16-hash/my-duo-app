/**
 * ホーム画面のメインロジック
 */

document.addEventListener('DOMContentLoaded', () => {
    initHomePage();
});

/**
 * ホーム画面の初期化
 */
function initHomePage() {
    renderTodayStats();
    renderBookList();
}

/**
 * 今日の学習統計を表示
 */
function renderTodayStats() {
    const today = new Date().toISOString().split('T')[0];
    const history = Storage.getTestHistory();

    // 今日のテストをフィルタ
    const todayTests = history.filter(test => {
        const testDate = new Date(test.timestamp).toISOString().split('T')[0];
        return testDate === today;
    });

    // 統計を計算
    const todayTestCount = todayTests.length;
    const todayQuestions = todayTests.reduce((sum, test) => sum + test.totalQuestions, 0);
    const todayCorrect = todayTests.reduce((sum, test) => sum + test.correctAnswers, 0);
    const todayScore = todayQuestions > 0 ? Math.round((todayCorrect / todayQuestions) * 100) : 0;

    // DOMに反映
    document.getElementById('todayStreak').textContent = `${todayTestCount}回`;
    document.getElementById('todayTests').textContent = todayTestCount;
    document.getElementById('todayQuestions').textContent = todayQuestions;
    document.getElementById('todayScore').textContent = `${todayScore}%`;
}

/**
 * 単語帳リストを表示
 */
function renderBookList() {
    const bookListEl = document.getElementById('bookList');

    if (!BOOKS_DATA || !BOOKS_DATA.books) {
        bookListEl.innerHTML = '<p class="text-gray-500">単語帳データが見つかりません</p>';
        return;
    }

    const books = BOOKS_DATA.books;
    const colors = [
        { bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600', text: 'text-white', emoji: '🌟' },
        { bg: 'bg-gradient-to-br from-blue-400 to-blue-600', text: 'text-white', emoji: '🚀' },
        { bg: 'bg-gradient-to-br from-purple-400 to-purple-600', text: 'text-white', emoji: '💎' },
        { bg: 'bg-gradient-to-br from-pink-400 to-pink-600', text: 'text-white', emoji: '🌸' },
        { bg: 'bg-gradient-to-br from-amber-400 to-amber-600', text: 'text-white', emoji: '⭐' },
        { bg: 'bg-gradient-to-br from-red-400 to-red-600', text: 'text-white', emoji: '🔥' }
    ];

    bookListEl.innerHTML = books.map((book, index) => {
        const color = colors[index % colors.length];
        const wordCount = book.max_id - book.min_id + 1;

        return `
      <div class="book-card ${color.bg} ${color.text} rounded-3xl shadow-lg p-6 cursor-pointer transform transition-all hover:scale-105 active:scale-95"
           onclick="selectBook('${book.book_id}', '${book.title}', ${book.min_id}, ${book.max_id})">
        <div class="flex items-center justify-between mb-3">
          <span class="text-4xl">${color.emoji}</span>
          <span class="bg-white bg-opacity-30 px-3 py-1 rounded-full text-sm font-bold">
            ${wordCount}語
          </span>
        </div>
        <h3 class="text-xl font-bold mb-1">${book.title}</h3>
        <p class="text-sm opacity-90">${book.category}</p>
      </div>
    `;
    }).join('');
}

/**
 * 単語帳を選択してテスト画面へ遷移
 */
function selectBook(bookId, bookTitle, minId, maxId) {
    // 選択した単語帳情報を保存
    const bookData = {
        bookId,
        bookTitle,
        minId,
        maxId
    };

    localStorage.setItem('selectedBook', JSON.stringify(bookData));

    // テスト画面へ遷移
    window.location.href = '/test.html';
}
