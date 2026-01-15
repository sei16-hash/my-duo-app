/**
 * 統計画面のメインロジック
 */

let accuracyChart = null;
let weeklyChart = null;

document.addEventListener('DOMContentLoaded', () => {
    initStatsPage();
});

/**
 * 統計画面の初期化
 */
function initStatsPage() {
    const stats = Storage.getStats();

    renderSummary(stats);
    renderAccuracyChart(stats);
    renderWeeklyChart(stats);
    renderHistory();
}

/**
 * 統計サマリーを表示
 */
function renderSummary(stats) {
    document.getElementById('totalTests').textContent = stats.totalTests;
    document.getElementById('totalQuestions').textContent = stats.totalQuestions;
    document.getElementById('totalTime').textContent = `${Math.round(stats.totalTime / 60)}分`;
    document.getElementById('averageScore').textContent = `${stats.averageScore}%`;
}

/**
 * 正答率ドーナツグラフを表示
 */
function renderAccuracyChart(stats) {
    const ctx = document.getElementById('accuracyChart').getContext('2d');

    const correctRate = stats.averageScore;
    const incorrectRate = 100 - correctRate;

    if (accuracyChart) {
        accuracyChart.destroy();
    }

    accuracyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['正解', '不正解'],
            datasets: [{
                data: [correctRate, incorrectRate],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',  // emerald-500
                    'rgba(239, 68, 68, 0.8)'     // red-500
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 14,
                            weight: 'bold'
                        },
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

/**
 * 直近7日間の学習時間棒グラフを表示
 */
function renderWeeklyChart(stats) {
    const ctx = document.getElementById('weeklyChart').getContext('2d');

    const labels = stats.recentWeekData.map(d => d.label);
    const data = stats.recentWeekData.map(d => Math.round(d.timeSpent / 60)); // 秒 → 分

    if (weeklyChart) {
        weeklyChart.destroy();
    }

    weeklyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '学習時間 (分)',
                data: data,
                backgroundColor: 'rgba(16, 185, 129, 0.6)',
                borderColor: 'rgba(16, 185, 129, 1)',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 5,
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 12
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.parsed.y + '分';
                        }
                    }
                }
            }
        }
    });
}

/**
 * 学習履歴を表示
 */
function renderHistory() {
    const history = Storage.getTestHistory();
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = `
      <div class="text-center text-gray-400 py-8">
        <div class="text-4xl mb-2">📝</div>
        <p>まだテスト履歴がありません</p>
        <p class="text-sm mt-1">テストを受けて記録を残しましょう！</p>
      </div>
    `;
        return;
    }

    // 新しい順に並び替え
    const sortedHistory = [...history].reverse();

    historyList.innerHTML = sortedHistory.map(test => {
        const date = new Date(test.timestamp);
        const dateStr = formatDate(date);
        const timeStr = formatTime(date);
        const scoreColor = getScoreColor(test.score);

        return `
      <div class="bg-gradient-to-r from-gray-50 to-white rounded-2xl p-4 border-l-4 ${scoreColor.border}">
        <div class="flex justify-between items-start mb-2">
          <div>
            <div class="font-bold text-gray-800">${test.bookTitle}</div>
            <div class="text-xs text-gray-500">${dateStr} ${timeStr}</div>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold ${scoreColor.text}">${test.score}%</div>
            <div class="text-xs text-gray-500">${test.correctAnswers}/${test.totalQuestions}問</div>
          </div>
        </div>
        ${test.duration ? `
          <div class="text-xs text-gray-600 flex items-center">
            <span class="mr-2">⏱️</span>
            <span>${Math.round(test.duration / 60)}分 ${test.duration % 60}秒</span>
          </div>
        ` : ''}
      </div>
    `;
    }).join('');
}

/**
 * 日付をフォーマット
 */
function formatDate(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
}

/**
 * 時刻をフォーマット
 */
function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * スコアに応じた色を取得
 */
function getScoreColor(score) {
    if (score >= 90) {
        return { text: 'text-emerald-600', border: 'border-emerald-500' };
    } else if (score >= 70) {
        return { text: 'text-blue-600', border: 'border-blue-500' };
    } else if (score >= 50) {
        return { text: 'text-amber-600', border: 'border-amber-500' };
    } else {
        return { text: 'text-red-600', border: 'border-red-500' };
    }
}

/**
 * 履歴をクリア
 */
function clearHistory() {
    Storage.clearAll();
}
