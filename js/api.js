/**
 * @file js/api.js
 * @description Centralized module for making API calls to the backend.
 *              Provides helper functions for GET, POST, PUT, DELETE requests.
 */

import { showToast, getFromLocalStorage } from './utils.js';

const BASE_URL = 'http://localhost:8000/api/v1'; // Replace with your actual backend URL

/**
 * Generic function to make an authenticated API request.
 * Handles headers, JSON body, and error responses.
 *
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE).
 * @param {string} endpoint - The API endpoint relative to BASE_URL.
 * @param {object} [data=null] - The request body data (for POST, PUT).
 * @param {boolean} [requiresAuth=true] - Whether the request requires an authentication token.
 * @returns {Promise<object>} A promise that resolves with the JSON response data.
 * @throws {Error} Throws an error if the request fails or returns a non-OK status.
 */
async function request(method, endpoint, data = null, requiresAuth = true) {
    const headers = {
        'Content-Type': 'application/json',
    };

    if (requiresAuth) {
        const token = getFromLocalStorage('authToken');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        } else {
            // Optionally redirect to login if auth is required but token is missing
            showToast('Authentication required. Please log in.', 'error');
            window.navigateTo('#signup'); // Use SPA router for redirection
            throw new Error('Authentication token missing.');
        }
    }

    const config = {
        method: method,
        headers: headers,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
        config.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, config);

        if (!response.ok) {
            let errorData = {};
            try {
                errorData = await response.json();
            } catch (jsonError) {
                // If response is not JSON, use status text
                errorData = { message: response.statusText || `Request failed with status ${response.status}` };
            }
            const errorMessage = errorData.message || `API Error: ${response.status} - ${endpoint}`;
            showToast(errorMessage, 'error');
            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        console.error(`API Call Failed (${method} ${endpoint}):`, error);
        if (!error.message.includes("API Error") && !error.message.includes("Authentication required")) {
            showToast('Network error or server unreachable.', 'error');
        }
        throw error; // Re-throw to be handled by the calling function
    }
}

/**
 * Performs a GET request.
 *
 * @param {string} endpoint - The API endpoint.
 * @param {boolean} [requiresAuth=true] - Whether auth token is required.
 * @returns {Promise<object>}
 */
export async function get(endpoint, requiresAuth = true) {
    return request('GET', endpoint, null, requiresAuth);
}

/**
 * Performs a POST request.
 *
 * @param {string} endpoint - The API endpoint.
 * @param {object} data - The request body.
 * @param {boolean} [requiresAuth=true] - Whether auth token is required.
 * @returns {Promise<object>}
 */
export async function post(endpoint, data, requiresAuth = true) {
    return request('POST', endpoint, data, requiresAuth);
}

/**
 * Performs a PUT request.
 *
 * @param {string} endpoint - The API endpoint.
 * @param {object} data - The request body.
 * @param {boolean} [requiresAuth=true] - Whether auth token is required.
 * @returns {Promise<object>}
 */
export async function put(endpoint, data, requiresAuth = true) {
    return request('PUT', endpoint, data, requiresAuth);
}

/**
 * Performs a DELETE request.
 *
 * @param {string} endpoint - The API endpoint.
 * @param {boolean} [requiresAuth=true] - Whether auth token is required.
 * @returns {Promise<object>}
 */
export async function _delete(endpoint, requiresAuth = true) {
    return request('DELETE', endpoint, null, requiresAuth);
}

// --- Mock API Functions for Frontend Testing ---
// These functions simulate backend responses and can be used when the actual backend is not available.
// In a real application, you'd replace calls to these with calls to `post`, `get`, etc.
const MOCK_API_DELAY = 800; // milliseconds

// Module-level mock state for consents
let mockConsentsData = [
    { id: '1', description: 'Data Sharing for Score Calculation', granted: true },
    { id: '2', description: 'Marketing Communications', granted: true },
    { id: '3', description: 'Third-Party Product Offers', granted: true },
    { id: '4', description: 'Feedback and Surveys', granted: false },
];

/**
 * Mock function to simulate user signup and OTP generation.
 * @param {string} phoneNumber - The user's phone number.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockSendOtp(phoneNumber) {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (phoneNumber && phoneNumber.length > 5 && !phoneNumber.includes('111111')) { // Basic mock failure for a specific number
                showToast(`OTP sent to ${phoneNumber.slice(-4)}`, 'success');
                resolve({ success: true, message: 'OTP sent successfully', otp: '1234' }); // Mock OTP
            } else {
                showToast('Invalid phone number or failed to send OTP.', 'error');
                resolve({ success: false, message: 'Invalid phone number or system error' });
            }
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate OTP verification.
 * @param {string} phoneNumber - The user's phone number.
 * @param {string} otp - The OTP entered by the user.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockVerifyOtp(phoneNumber, otp) {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (otp === '1234') { // Mock OTP verification
                const userId = `user_${Date.now()}`;
                const authToken = `mock_token_${userId}`;
                showToast('OTP verified successfully!', 'success');
                resolve({ success: true, message: 'OTP verified', userId: userId, token: authToken });
            } else {
                showToast('Invalid OTP. Please try again.', 'error');
                resolve({ success: false, message: 'Invalid OTP' });
            }
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate KYC submission.
 * @param {string} userId - The user's ID.
 * @param {object} kycData - KYC form data.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockSubmitKyc(userId, kycData) {
    console.log(`Mock KYC submission for ${userId}:`, kycData);
    return new Promise((resolve) => {
        setTimeout(() => {
            if (kycData.fullName.toLowerCase().includes('fail')) { // Simulate failure
                showToast('KYC submission failed. Please check details.', 'error');
                resolve({ success: false, message: 'Failed to process KYC data.' });
            } else {
                showToast('KYC details submitted successfully!', 'success');
                resolve({ success: true, message: 'KYC submitted' });
            }
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate transaction CSV upload.
 * @param {string} userId - The user's ID.
 * @param {File} file - The CSV file.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockUploadTransactions(userId, file) {
    console.log(`Mock transaction upload for ${userId}:`, file ? file.name : 'No file');
    return new Promise((resolve) => {
        setTimeout(() => {
            if (file) {
                // Simulate score computation and setting a score
                const randomScore = Math.floor(Math.random() * 50) + 50; // Score between 50-100
                showToast('Transactions uploaded & score computed!', 'success');
                resolve({ success: true, message: 'Transactions uploaded', score: randomScore });
            } else {
                showToast('No file selected for upload.', 'error');
                resolve({ success: false, message: 'No file' });
            }
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate fetching dashboard data.
 * @param {string} userId - The user's ID.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockGetDashboardData(userId) {
    console.log(`Mock fetching dashboard data for ${userId}`);
    return new Promise((resolve) => {
        setTimeout(() => {
            const score = getFromLocalStorage('bharosa_score') || (Math.floor(Math.random() * 50) + 50); // Use stored or random
            const drivers = [
                { type: 'positive', description: 'Consistent repayment history' },
                { type: 'negative', description: 'Recent credit inquiries' },
                { type: 'positive', description: 'Long-term banking relationship' },
                { type: 'positive', description: 'Low credit utilization' },
                { type: 'negative', description: 'High debt-to-income ratio' },
            ];
            showToast('Dashboard data loaded.', 'info');
            resolve({ success: true, score, drivers });
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate fetching product eligibility.
 * @param {string} userId - The user's ID.
 * @param {string} productType - Type of product (e.g., 'nano-loan', 'save-the-change').
 * @returns {Promise<object>} Mock API response.
 */
export async function mockGetProductEligibility(userId, productType) {
    console.log(`Mock fetching eligibility for ${productType} for ${userId}`);
    return new Promise((resolve) => {
        setTimeout(() => {
            const userScore = getFromLocalStorage('bharosa_score') || 70; // Assume a default score
            let eligibility;
            if (productType === 'nano-loan') {
                if (userScore >= 65) {
                    eligibility = {
                        eligible: true,
                        amount: 10000 + (userScore - 65) * 200, // Higher score, slightly higher amount
                        interestRate: `${(2.5 - (userScore * 0.01)).toFixed(1)}% monthly`, // Lower rate for higher score
                        tenure: '3 months',
                        monthlyPayment: Math.round((10000 + (userScore - 65) * 200) * (1 + (2.5 - (userScore * 0.01)) / 100) / 3),
                        message: 'You are eligible for a Nano-Loan!',
                    };
                } else {
                    eligibility = {
                        eligible: false,
                        amount: 0, interestRate: 'N/A', tenure: 'N/A', monthlyPayment: 'N/A',
                        message: 'Your current score is too low for this loan. Improve your score by consistently making payments.',
                    };
                }
            } else if (productType === 'save-the-change') {
                eligibility = {
                    eligible: true,
                    plan: 'Round up to nearest 10, save daily.',
                    benefits: 'Build savings effortlessly and earn 5% annual bonus.',
                    message: 'Sign up for Save-the-Change to start building your savings.',
                };
            } else {
                eligibility = { eligible: false, message: 'Unknown product type.' };
            }
            showToast(`${productType} eligibility loaded.`, 'info');
            resolve({ success: true, productType, eligibility });
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate applying for a product.
 * @param {string} userId - The user's ID.
 * @param {string} productType - Type of product.
 * @param {object} applicationData - Application details.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockApplyProduct(userId, productType, applicationData) {
    console.log(`Mock applying for ${productType} for ${userId}:`, applicationData);
    return new Promise((resolve) => {
        setTimeout(() => {
            showToast(`Application for ${productType} submitted successfully!`, 'success');
            resolve({ success: true, message: `Application for ${productType} submitted.` });
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate fetching score history and transactions.
 * @param {string} userId - The user's ID.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockGetHistoryData(userId) {
    console.log(`Mock fetching history for ${userId}`);
    return new Promise((resolve) => {
        setTimeout(() => {
            const scoreHistory = [
                { date: '2023-01-01', score: 65 },
                { date: '2023-02-01', score: 68 },
                { date: '2023-03-01', score: 72 },
                { date: '2023-04-01', score: 70 },
                { date: '2023-05-01', score: 75 },
                { date: '2023-06-01', score: 78 },
                { date: '2023-07-01', score: 80 },
                { date: '2023-08-01', score: 79 },
                { date: '2023-09-01', score: 82 },
                { date: '2023-10-01', score: 85 },
            ];
            const transactions = [
                { id: 1, date: '2023-10-25', description: 'Grocery Shopping', amount: -500, type: 'Debit' },
                { id: 2, date: '2023-10-20', description: 'Salary Deposit', amount: 30000, type: 'Credit' },
                { id: 3, date: '2023-10-15', description: 'Loan EMI Payment', amount: -2500, type: 'Debit' },
                { id: 4, date: '2023-10-10', description: 'Online Purchase', amount: -1200, type: 'Debit' },
                { id: 5, date: '2023-10-05', description: 'Mobile Recharge', amount: -299, type: 'Debit' },
                { id: 6, date: '2023-09-30', description: 'Freelance Income', amount: 8000, type: 'Credit' },
                { id: 7, date: '2023-09-25', description: 'Rent Payment', amount: -10000, type: 'Debit' },
                { id: 8, date: '2023-09-20', description: 'Utility Bill', amount: -750, type: 'Debit' },
            ];
            showToast('History data loaded.', 'info');
            resolve({ success: true, scoreHistory, transactions });
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate fetching user consents.
 * @param {string} userId - The user's ID.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockGetConsents(userId) {
    console.log(`Mock fetching consents for ${userId}`);
    return new Promise((resolve) => {
        setTimeout(() => {
            // Return a deep copy to prevent direct modification outside this module
            showToast('Consents loaded.', 'info');
            resolve({ success: true, consents: JSON.parse(JSON.stringify(mockConsentsData)) });
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate revoking a consent.
 * @param {string} userId - The user's ID.
 * @param {string} consentId - The ID of the consent to revoke.
 * @returns {Promise<object>} Mock API response.
 */
export async function mockRevokeConsent(userId, consentId) {
    console.log(`Mock revoking consent ${consentId} for ${userId}`);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const consentIndex = mockConsentsData.findIndex(c => c.id === consentId);
            if (consentIndex > -1) {
                if (mockConsentsData[consentIndex].id === '1') { // Simulate critical consent cannot be revoked easily
                    showToast('This consent is essential for score calculation and cannot be revoked.', 'error');
                    resolve({ success: false, message: 'Essential consent cannot be revoked.' });
                } else if (mockConsentsData[consentIndex].granted) {
                    mockConsentsData[consentIndex].granted = false; // Update the state
                    showToast(`Consent ${consentId} revoked successfully!`, 'success');
                    resolve({ success: true, message: `Consent ${consentId} revoked.` });
                } else {
                    showToast('Consent already revoked.', 'info');
                    resolve({ success: false, message: 'Consent already revoked.' });
                }
            } else {
                showToast('Consent not found.', 'error');
                resolve({ success: false, message: 'Consent not found.' });
            }
        }, MOCK_API_DELAY);
    });
}

/**
 * Mock function to simulate AI chatbot response.
 * @param {string} message - User's message to the chatbot.
 * @returns {Promise<object>} Mock API response with AI's message.
 */
export async function mockChatbotResponse(message) {
    console.log(`Mock chatbot received message: "${message}"`);
    return new Promise((resolve) => {
        setTimeout(() => {
            let aiMessage = "I'm still learning, but I can help you with general advice. Try asking about 'improve score', 'loan tips', or 'saving'.";
            const lowerCaseMessage = message.toLowerCase();

            if (lowerCaseMessage.includes('improve score')) {
                aiMessage = "To improve your Bharosa score, focus on consistent repayment of any loans, keeping your credit utilization low, and maintaining a long-term banking relationship. Uploading more transaction data can also help us provide a more accurate score!";
            } else if (lowerCaseMessage.includes('loan tips')) {
                aiMessage = "When applying for a loan, ensure your Bharosa Score is healthy. Lenders look for stability. Always repay on time and avoid multiple loan applications simultaneously.";
            } else if (lowerCaseMessage.includes('saving')) {
                aiMessage = "Saving regularly, even small amounts, can positively impact your financial habits and indirectly your score. Consider using features like 'Save-the-Change' to build up your savings effortlessly.";
            } else if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
                aiMessage = "Hello there! How can I assist you with your Bharosa Score today?";
            } else if (lowerCaseMessage.includes('thank you') || lowerCaseMessage.includes('thanks')) {
                aiMessage = "You're welcome! I'm here to help whenever you need.";
            } else if (lowerCaseMessage.includes('score')) {
                aiMessage = "Your Bharosa Score reflects your financial identity. Keep an eye on your Score Drivers on the dashboard to understand how to maintain or improve it!";
            } else if (lowerCaseMessage.includes('who are you')) {
                aiMessage = "I am the Bharosa AI Assistant, designed to help you understand and improve your financial identity score.";
            } else if (lowerCaseMessage.includes('products')) {
                aiMessage = "We offer products like Nano-Loans and Save-the-Change plans. You can explore them on your dashboard.";
            } else if (lowerCaseMessage.includes('contact')) {
                aiMessage = "For direct support, you can email support@bharosascore.com or call +9118001234567. You can find these details on the Help & Support page.";
            } else if (lowerCaseMessage.includes('data safe')) {
                aiMessage = "Yes, your data is protected with industry-standard encryption and security measures. We only use your data to compute your score and for products you apply for.";
            }

            resolve({ success: true, message: aiMessage });
        }, MOCK_API_DELAY + 200); // Slightly longer delay for chatbot for effect
    });
}