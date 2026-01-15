/**
 * localStorage管理モジュール
 * 学習履歴、統計データの保存と取得を管理
 */

const Storage = {
    /**
     * テスト結果を保存
     * @param {Object} result - テスト結果データ
     * @param {string} result.bookId - 単語帳ID
     * @param {string} result.bookTitle - 単語帳タイトル
     * @param {number} result.totalQuestions - 総問題数
     * @param {number} result.correctAnswers - 正解数
     * @param {number} result.score - 正答率 (%)
     * @param {Array} result.wrongWords - 間違えた単語リスト
     * @param {number} result.duration - 所要時間 (秒)
     * @param {string} result.timestamp - タイムスタンプ
     */
    saveTestResult(result) {
        const history = this.getTestHistory();
        history.push({
            ...result,
            timestamp: result.timestamp || new Date().toISOString()
        });
        localStorage.setItem('testHistory', JSON.stringify(history));
    },

    /**
     * テスト履歴を取得
     * @returns {Array} テスト履歴の配列
     */
    getTestHistory() {
        const history = localStorage.getItem('testHistory');
        return history ? JSON.parse(history) : [];
    },

    /**
     * 統計データを計算して取得
     * @returns {Object} 統計データ
     */
    getStats() {
        const history = this.getTestHistory();

        if (history.length === 0) {
            return {
                totalTests: 0,
                totalQuestions: 0,
                totalCorrect: 0,
                averageScore: 0,
                totalTime: 0,
                recentWeekData: []
            };
        }

        // 全体統計
        const totalTests = history.length;
        const totalQuestions = history.reduce((sum, test) => sum + test.totalQuestions, 0);
        const totalCorrect = history.reduce((sum, test) => sum + test.correctAnswers, 0);
        const averageScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
        const totalTime = history.reduce((sum, test) => sum + (test.duration || 0), 0);

        // 直近7日間のデータ
        const recentWeekData = this.getRecentWeekData(history);

        return {
            totalTests,
            totalQuestions,
            totalCorrect,
            averageScore,
            totalTime,
            recentWeekData
        };
    },

    /**
     * 直近7日間のデータを取得
     * @param {Array} history - テスト履歴
     * @returns {Array} 日付ごとの学習時間データ
     */
    getRecentWeekData(history) {
        const today = new Date();
        const weekData = [];

        // 過去7日分の日付を生成
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            weekData.push({
                date: dateStr,
                label: this.formatDateLabel(date),
                timeSpent: 0,
                tests: 0
            });
        }

        // 履歴から該当日のデータを集計
        history.forEach(test => {
            const testDate = new Date(test.timestamp).toISOString().split('T')[0];
            const dayData = weekData.find(d => d.date === testDate);

            if (dayData) {
                dayData.timeSpent += test.duration || 0;
                dayData.tests += 1;
            }
        });

        return weekData;
    },

    /**
     * 日付ラベルをフォーマット
     * @param {Date} date - 日付オブジェクト
     * @returns {string} フォーマット済みラベル (例: "1/15")
     */
    formatDateLabel(date) {
        return `${date.getMonth() + 1}/${date.getDate()}`;
    },

    /**
     * 全データをクリア
     */
    clearAll() {
        if (confirm('すべての学習履歴を削除しますか？この操作は取り消せません。')) {
            localStorage.removeItem('testHistory');
            location.reload();
        }
    },

    /**
     * 現在進行中のテストを保存
     * @param {Object} testState - テスト状態
     */
    saveCurrentTest(testState) {
        localStorage.setItem('currentTest', JSON.stringify(testState));
    },

    /**
     * 現在進行中のテストを取得
     * @returns {Object|null} テスト状態
     */
    getCurrentTest() {
        const test = localStorage.getItem('currentTest');
        return test ? JSON.parse(test) : null;
    },

    /**
     * 現在進行中のテストをクリア
     */
    clearCurrentTest() {
        localStorage.removeItem('currentTest');
    }
};

// グローバルに公開
window.Storage = Storage;
