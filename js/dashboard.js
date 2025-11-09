/**
 * @file js/dashboard.js
 * @description Manages the dashboard page functionality, including displaying
 *              the Bharosa Score with animation, score drivers, product CTAs,
 *              and the AI Chatbot.
 */

import { showToast, getFromLocalStorage, saveToLocalStorage } from './utils.js';
import { mockGetDashboardData, mockChatbotResponse } from './api.js'; // Using mock API for frontend only

/**
 * Animates the circular progress bar for the Bharosa Score.
 *
 * @param {number} score - The current Bharosa Score (0-100).
 * @param {HTMLElement} progressBarElement - The DOM element representing the progress bar.
 * @param {HTMLElement} scoreValueElement - The DOM element displaying the score number.
 */
function animateScore(score, progressBarElement, scoreValueElement) {
    if (!progressBarElement || !scoreValueElement) {
        console.error('Progress bar or score value element not found.');
        return;
    }

    const maxScore = 100;
    const percentage = score / maxScore;
    const angle = percentage * 360;

    let startColor = 'var(--color-accent)';
    let midColor;
    let endColor;

    if (score < 50) {
        midColor = '#ff6347';
        endColor = 'var(--color-danger)';
    } else if (score < 70) {
        midColor = 'var(--color-accent)';
        endColor = 'var(--color-primary)';
    } else {
        midColor = 'var(--color-secondary)';
        endColor = 'var(--color-success)';
    }

    progressBarElement.style.background = `conic-gradient(
        ${startColor} 0deg,
        ${midColor} ${angle / 2}deg,
        ${endColor} ${angle}deg,
        #e2e8f0 ${angle}deg 360deg
    )`;
    progressBarElement.style.transition = 'background 1.5s ease-out';

    let currentScore = 0;
    const animationDuration = 1000;
    const stepTime = 10;
    const steps = animationDuration / stepTime;
    const scoreIncrement = score / steps;

    const interval = setInterval(() => {
        currentScore += scoreIncrement;
        if (currentScore >= score) {
            currentScore = score;
            clearInterval(interval);
        }
        scoreValueElement.textContent = Math.floor(currentScore);
    }, stepTime);
}


/**
 * Renders the score drivers (positive/negative indicators) on the dashboard.
 *
 * @param {Array<object>} drivers - An array of driver objects { type: 'positive'|'negative', description: string }.
 */
function renderScoreDrivers(drivers) {
    const driversList = document.getElementById('scoreDriversList');
    if (!driversList) return;

    driversList.innerHTML = '';

    if (drivers && drivers.length > 0) {
        drivers.forEach(driver => {
            const driverItem = document.createElement('div');
            driverItem.className = `driver-item ${driver.type} d-flex align-center`;
            const icon = driver.type === 'positive' ? '✅' : '❌';
            driverItem.innerHTML = `
                <span class="driver-icon">${icon}</span>
                <p class="driver-text">${driver.description}</p>
            `;
            driversList.appendChild(driverItem);
        });
    } else {
        driversList.innerHTML = '<p class="text-center">No specific score drivers available yet.</p>';
    }
}

/**
 * Sets up event listeners for the product call-to-action buttons.
 */
function setupProductCTAs() {
    console.log('[Dashboard] Setting up Product CTAs...');
    let nanoLoanBtn = document.getElementById('nanoLoanBtn');
    let saveTheChangeBtn = document.getElementById('saveTheChangeBtn');

    if (!nanoLoanBtn) {
        console.warn('[Dashboard] Nano Loan button not found!');
    }
    if (!saveTheChangeBtn) {
        console.warn('[Dashboard] Save-the-Change button not found!');
    }

    // Remove existing event listeners before re-adding to prevent duplicates in SPA
    if (nanoLoanBtn) {
        console.log('[Dashboard] Re-attaching listener for Nano Loan button.');
        // Clone the button to remove existing listeners, then replace it
        const newNanoLoanBtn = nanoLoanBtn.cloneNode(true);
        nanoLoanBtn.replaceWith(newNanoLoanBtn);
        nanoLoanBtn = newNanoLoanBtn; // Update reference to the new element
        nanoLoanBtn.addEventListener('click', () => {
            console.log('[Dashboard] Nano Loan button clicked! Navigating to product page.');
            window.navigateTo('#product', { type: 'nano-loan' });
        });
    }
    if (saveTheChangeBtn) {
        console.log('[Dashboard] Re-attaching listener for Save-the-Change button.');
        // Clone the button to remove existing listeners, then replace it
        const newSaveTheChangeBtn = saveTheChangeBtn.cloneNode(true);
        saveTheChangeBtn.replaceWith(newSaveTheChangeBtn);
        saveTheChangeBtn = newSaveTheChangeBtn; // Update reference to the new element
        saveTheChangeBtn.addEventListener('click', () => {
            console.log('[Dashboard] Save-the-Change button clicked! Navigating to product page.');
            window.navigateTo('#product', { type: 'save-the-change' });
        });
    }
    console.log('[Dashboard] Product CTAs setup complete.');
}

/**
 * Initializes the AI Chatbot functionality. This function is called once when the main `index.html` loads,
 * and its visibility is controlled by the main router, while its internal state is managed here.
 */
export function initChatbot() {
    console.log('[Chatbot] Initializing Chatbot...');
    const chatbotToggleBtn = document.getElementById('chatbotToggleBtn');
    const chatbotContainer = document.getElementById('chatbotContainer');
    const closeChatbotBtn = document.getElementById('closeChatbotBtn');
    const chatbotMessages = document.getElementById('chatbotMessages');
    const chatbotInput = document.getElementById('chatbotInput');
    let chatbotSendBtn = document.getElementById('chatbotSendBtn');

    if (!chatbotToggleBtn || !chatbotContainer || !closeChatbotBtn || !chatbotMessages || !chatbotInput || !chatbotSendBtn) {
        console.error('[Chatbot] Chatbot DOM elements not found or not loaded.');
        return; // Exit if elements are missing
    }

    // Ensure listeners are only attached once for global elements
    // This is crucial because initChatbot might be called multiple times by initDashboard
    // if the dashboard fragment is reloaded, but the floating chatbot elements are in index.html.
    // We check if listeners are already added by inspecting a custom property or if cloning is effective.
    if (chatbotToggleBtn.__chatbotListenerAdded) {
        console.log('[Chatbot] Listeners already added. Skipping re-attachment.');
        return;
    }

    // Clone and re-attach send button to prevent multiple listeners if somehow re-called
    const newChatbotSendBtn = chatbotSendBtn.cloneNode(true);
    chatbotSendBtn.replaceWith(newChatbotSendBtn);
    chatbotSendBtn = newChatbotSendBtn; // Update reference

    const appendMessage = (message, type) => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${type}-message`;
        const p = document.createElement('p');
        p.textContent = message;
        messageDiv.appendChild(p);
        chatbotMessages.appendChild(messageDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight; // Auto-scroll to bottom
    };

    const handleSendMessage = async () => {
        const userMessage = chatbotInput.value.trim();
        if (userMessage === '') return;

        appendMessage(userMessage, 'user');
        chatbotInput.value = '';
        chatbotSendBtn.disabled = true;

        try {
            const response = await mockChatbotResponse(userMessage);
            if (response.success) {
                appendMessage(response.message, 'ai');
            } else {
                appendMessage("Sorry, I'm having trouble responding right now.", 'ai');
            }
        } catch (error) {
            console.error('Chatbot error:', error);
            appendMessage("Oops! Something went wrong while connecting to the assistant.", 'ai');
        } finally {
            chatbotSendBtn.disabled = false;
        }
    };

    const toggleChatbot = () => {
        const isHidden = chatbotContainer.style.display === 'none';
        chatbotContainer.style.display = isHidden ? 'flex' : 'none';
        if (isHidden) {
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight; // Scroll to bottom when opening
            chatbotInput.focus(); // Focus input when opened
        }
    };

    // Attach event listeners
    chatbotToggleBtn.addEventListener('click', toggleChatbot);
    closeChatbotBtn.addEventListener('click', toggleChatbot);
    chatbotSendBtn.addEventListener('click', handleSendMessage);
    chatbotInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault(); // Prevent new line in input
            handleSendMessage();
        }
    });

    // Mark that listeners have been added
    chatbotToggleBtn.__chatbotListenerAdded = true;

    // Ensure scroll to bottom on initial load if container is visible
    if (chatbotContainer.style.display !== 'none') {
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
    console.log('[Chatbot] Chatbot initialization complete, listeners attached.');
}

/**
 * Fetches dashboard data from the API and updates the UI.
 */
async function fetchAndRenderDashboardData() {
    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        showToast('User not authenticated. Please sign up.', 'error');
        window.navigateTo('#signup');
        return;
    }

    const scoreValueElement = document.getElementById('bharosaScoreValue');
    const progressBarElement = document.getElementById('scoreProgressBar');

    if (scoreValueElement) scoreValueElement.textContent = '--';
    if (progressBarElement) progressBarElement.style.background = 'conic-gradient(#ebf4ff 0deg, #e2e8f0 360deg)';


    try {
        const data = await mockGetDashboardData(userId);
        if (data.success) {
            const { score, drivers } = data;
            saveToLocalStorage('bharosa_score', score);
            animateScore(score, progressBarElement, scoreValueElement);
            renderScoreDrivers(drivers);
        } else {
            showToast(data.message || 'Failed to load dashboard data.', 'error');
        }
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        showToast('Failed to load dashboard. Please try again.', 'error');
        const defaultScore = getFromLocalStorage('bharosa_score') || 60;
        animateScore(defaultScore, progressBarElement, scoreValueElement);
        renderScoreDrivers([
            { type: 'positive', description: 'No outstanding debts' },
            { type: 'info', description: 'Upload more data to improve accuracy' }
        ]);
    }
}

/**
 * Initializes the dashboard page.
 */
export function initDashboard() {
    console.log('[Dashboard] Initializing Dashboard...');
    fetchAndRenderDashboardData();
    setupProductCTAs();
    // initChatbot is now called once at DOMContentLoaded in index.html
    // and its visibility is controlled by updateChatbotVisibility in index.html
    console.log('[Dashboard] Dashboard initialization complete.');
}