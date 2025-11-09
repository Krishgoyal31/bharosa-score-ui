/**
 * @file js/history.js
 * @description Manages the history page functionality, including drawing a score history chart
 *              and rendering recent transactions.
 */

import { showToast, getFromLocalStorage, formatDate, formatCurrency } from './utils.js';
import { mockGetHistoryData } from './api.js'; // Using mock API for frontend only

let scoreHistoryChartInstance = null; // Variable to hold Chart.js instance

/**
 * Draws a professional line chart using Chart.js on a canvas element.
 *
 * @param {HTMLCanvasElement} canvas - The canvas element to draw on.
 * @param {Array<object>} data - An array of objects with 'date' and 'score' properties.
 */
function drawScoreHistoryChart(canvas, data) {
    if (!canvas) {
        console.error('Canvas element not found for chart.');
        return;
    }

    if (scoreHistoryChartInstance) {
        scoreHistoryChartInstance.destroy(); // Destroy previous chart instance if it exists
    }

    if (!data || data.length === 0) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px Poppins';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('No score history available.', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Sort data by date
    data.sort((a, b) => new Date(a.date) - new Date(b.date));

    const dates = data.map(item => formatDate(item.date));
    const scores = data.map(item => item.score);

    scoreHistoryChartInstance = new Chart(canvas, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Bharosa Score',
                data: scores,
                borderColor: 'var(--color-secondary)', // Teal line color
                backgroundColor: 'rgba(56, 178, 172, 0.2)', // Light teal fill
                fill: true,
                tension: 0.4, // Smooth curve
                pointBackgroundColor: 'var(--color-primary)', // Darker blue points
                pointBorderColor: 'var(--color-white)', // White border for points
                pointBorderWidth: 2,
                pointRadius: 5,
                hoverBackgroundColor: 'var(--color-accent)',
                hoverBorderColor: 'var(--color-primary)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Allow canvas to resize freely within its container
            plugins: {
                legend: {
                    display: false,
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Poppins',
                            size: 14,
                            weight: '600'
                        },
                        color: 'var(--color-text-dark)'
                    }
                },
                tooltip: {
                    callbacks: {
                        title: function(context) {
                            return `Date: ${context[0].label}`;
                        },
                        label: function(context) {
                            return `Score: ${context.parsed.y}`;
                        }
                    },
                    bodyFont: {
                        family: 'Poppins',
                        size: 14
                    },
                    titleFont: {
                        family: 'Poppins',
                        size: 14,
                        weight: 'bold'
                    },
                    backgroundColor: 'var(--color-primary)',
                    titleColor: 'var(--color-white)',
                    bodyColor: 'var(--color-white)',
                    padding: 10,
                    cornerRadius: 8
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Date',
                        font: {
                            family: 'Poppins',
                            size: 14,
                            weight: '600'
                        },
                        color: 'var(--color-text-dark)'
                    },
                    ticks: {
                        font: {
                            family: 'Poppins',
                            size: 12
                        },
                        color: 'var(--color-text-light)'
                    },
                    grid: {
                        display: false // Hide x-axis grid lines
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Score',
                        font: {
                            family: 'Poppins',
                            size: 14,
                            weight: '600'
                        },
                        color: 'var(--color-text-dark)'
                    },
                    min: Math.min(...scores) - (scores.length > 1 ? 10 : 0), // Adjust y-axis range dynamically
                    max: Math.max(...scores) + (scores.length > 1 ? 10 : 0),
                    ticks: {
                        beginAtZero: false,
                        stepSize: 5, // Score increments of 5
                        font: {
                            family: 'Poppins',
                            size: 12
                        },
                        color: 'var(--color-text-light)'
                    },
                    grid: {
                        color: '#ebf4ff' // Lighter y-axis grid lines
                    }
                }
            }
        }
    });
}

/**
 * Renders recent transactions into a table.
 *
 * @param {Array<object>} transactions - An array of transaction objects.
 */
function renderTransactions(transactions) {
    const tableBody = document.getElementById('transactionsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = ''; // Clear existing rows

    if (transactions && transactions.length > 0) {
        transactions.forEach(transaction => {
            const row = tableBody.insertRow();
            row.innerHTML = `
                <td>${formatDate(transaction.date)}</td>
                <td>${transaction.description}</td>
                <td class="${transaction.amount < 0 ? 'text-danger' : 'text-success'}">${formatCurrency(transaction.amount)}</td>
                <td>${transaction.type}</td>
            `;
        });
    } else {
        const row = tableBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 4;
        cell.className = 'text-center text-light p-md';
        cell.textContent = 'No recent transactions found.';
    }
}

/**
 * Fetches history data (score and transactions) and renders them.
 */
async function fetchAndRenderHistoryData() {
    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        showToast('User not authenticated. Please sign up.', 'error');
        window.navigateTo('#signup');
        return;
    }

    try {
        const data = await mockGetHistoryData(userId);
        if (data.success) {
            drawScoreHistoryChart(document.getElementById('scoreHistoryChart'), data.scoreHistory);
            renderTransactions(document.getElementById('transactionsTableBody'), data.transactions);
        } else {
            showToast(data.message || 'Failed to load history data.', 'error');
            drawScoreHistoryChart(document.getElementById('scoreHistoryChart'), []);
            renderTransactions(document.getElementById('transactionsTableBody'), []);
        }
    } catch (error) {
        console.error('Error fetching history data:', error);
        showToast('Failed to load history. Please check your network.', 'error');
        drawScoreHistoryChart(document.getElementById('scoreHistoryChart'), []);
        renderTransactions(document.getElementById('transactionsTableBody'), []);
    }
}

/**
 * Initializes the history page.
 */
export function initHistoryPage() {
    // Clear the canvas when initializing to prevent ghosting issues
    const canvas = document.getElementById('scoreHistoryChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    fetchAndRenderHistoryData();
}