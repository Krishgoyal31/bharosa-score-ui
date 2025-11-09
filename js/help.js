/**
 * @file js/help.js
 * @description Manages the help and consent page functionality, including
 *              displaying user consents, handling revocation, and FAQ toggles.
 */

import { showToast, getFromLocalStorage } from './utils.js';
import { mockGetConsents, mockRevokeConsent } from './api.js'; // Using mock APIs for frontend only

/**
 * Renders the list of user consents.
 *
 * @param {Array<object>} consents - An array of consent objects { id, description, granted }.
 */
function renderConsents(consents) {
    const consentList = document.getElementById('consentList');
    if (!consentList) return;

    consentList.innerHTML = ''; // Clear existing consents

    if (consents && consents.length > 0) {
        consents.forEach(consent => {
            const consentItem = document.createElement('div');
            consentItem.className = 'consent-item d-flex justify-between align-center';
            consentItem.innerHTML = `
                <span>${consent.description}</span>
                <button class="btn btn-danger btn-small" data-consent-id="${consent.id}" ${!consent.granted ? 'disabled' : ''}>
                    ${consent.granted ? 'Revoke' : 'Revoked'}
                </button>
            `;
            consentList.appendChild(consentItem);
        });
    } else {
        consentList.innerHTML = '<p class="text-center text-light p-sm">No consents found.</p>';
    }

    // Re-attach event listeners for revoke buttons (essential in SPA context)
    // First, remove all existing listeners by cloning and replacing the buttons
    consentList.querySelectorAll('.btn-danger').forEach(button => {
        const newButton = button.cloneNode(true);
        button.replaceWith(newButton);
    });
    // Then, add new listeners to the new buttons
    consentList.querySelectorAll('.btn-danger').forEach(button => {
        button.addEventListener('click', handleRevokeConsent);
    });
}

/**
 * Handles the click event for revoking a consent.
 *
 * @param {Event} event - The click event object.
 */
async function handleRevokeConsent(event) {
    const button = event.target;
    const consentId = button.dataset.consentId;

    if (!consentId || button.disabled) return;

    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        showToast('User not authenticated. Please sign up.', 'error');
        window.navigateTo('#signup');
        return;
    }

    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = 'Revoking...';
    button.classList.add('btn-secondary'); // Temporarily change style to indicate processing
    button.classList.remove('btn-danger');

    try {
        const response = await mockRevokeConsent(userId, consentId);
        if (response.success) {
            showToast(response.message, 'success');
            fetchAndRenderConsents(); // Re-fetch and re-render consents to update UI
        } else {
            showToast(response.message || 'Failed to revoke consent.', 'error');
            button.classList.remove('btn-secondary');
            button.classList.add('btn-danger'); // Restore original danger style
            button.disabled = false;
            button.textContent = originalText; // Restore original text
        }
    } catch (error) {
        console.error('Error revoking consent:', error);
        showToast('Failed to revoke consent. Please try again.', 'error');
        button.classList.remove('btn-secondary');
        button.classList.add('btn-danger'); // Restore original danger style
        button.disabled = false;
        button.textContent = originalText; // Restore original text
    }
}

/**
 * Fetches consents from the API and renders them.
 */
async function fetchAndRenderConsents() {
    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        // Not showing toast here as it might be called on page load before auth check.
        // The SPA router handles overall redirection for unauthenticated access.
        renderConsents([]); // Render empty list or a message
        return;
    }

    try {
        const data = await mockGetConsents(userId);
        if (data.success) {
            renderConsents(data.consents);
        } else {
            showToast(data.message || 'Failed to load consents.', 'error');
            renderConsents([]);
        }
    } catch (error) {
        console.error('Error fetching consents:', error);
        showToast('Failed to load consents. Please check your network.', 'error');
        renderConsents([]);
    }
}

/**
 * Sets up event listeners for FAQ question toggles.
 */
function setupFaqToggles() {
    const faqQuestions = document.querySelectorAll('.faq-question');

    // Remove existing event listeners by cloning and replacing elements for SPA context
    faqQuestions.forEach(question => {
        const newQuestion = question.cloneNode(true);
        question.replaceWith(newQuestion);
    });

    // Re-get elements after cloning to ensure event listeners are attached to new elements
    const newFaqQuestions = document.querySelectorAll('.faq-question');

    newFaqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling; // The FAQ answer is the next sibling element
            if (answer && answer.classList.contains('faq-answer')) {
                question.classList.toggle('active'); // Toggle 'active' class on the question
                answer.classList.toggle('active'); // Toggle 'active' class on the answer

                // The CSS will now handle the max-height, opacity, and padding transitions
                // Ensure max-height is correctly reset on activation for smooth transition
                if (answer.classList.contains('active')) {
                    // Temporarily set max-height to 'none' to calculate natural scrollHeight
                    // This is a common pattern to ensure correct height for transition if not using a fixed large value
                    answer.style.maxHeight = 'none';
                    const scrollHeight = answer.scrollHeight;
                    answer.style.maxHeight = '0'; // Reset to 0 before setting to actual height
                    // Request an animation frame to ensure the browser registers the 0 height before animating
                    requestAnimationFrame(() => {
                        answer.style.maxHeight = scrollHeight + 'px';
                    });
                } else {
                    answer.style.maxHeight = '0';
                }
            }
        });
    });
}

/**
 * Initializes the help page.
 */
export function initHelpPage() {
    fetchAndRenderConsents();
    setupFaqToggles();
}