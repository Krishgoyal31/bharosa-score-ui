/**
 * @file js/utils.js
 * @description Provides a set of utility functions for common tasks like showing toast messages
 *              and interacting with localStorage.
 */

/**
 * Displays a toast notification message to the user.
 * The toast appears at the top-right of the screen and automatically fades out.
 *
 * @param {string} message - The message to display in the toast.
 * @param {'success'|'error'|'info'} type - The type of toast (determines styling, e.g., 'success', 'error', 'info').
 * @param {number} duration - Optional. How long the toast should be visible in milliseconds (default: 5000ms).
 */
export function showToast(message, type = 'info', duration = 5000) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        console.error("Toast container not found. Please add <div id='toast-container'></div> to your HTML.");
        return;
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // Force reflow for animation to work
    void toast.offsetWidth;

    // Animation is now handled purely by CSS `animation` property in `components.css`
    // This JS timeout simply removes the element after the CSS animation completes.
    setTimeout(() => {
        toast.remove();
    }, duration + 500); // Remove after animation + fade out duration
}

/**
 * Saves a key-value pair to localStorage.
 * Automatically stringifies non-string values (objects/arrays).
 *
 * @param {string} key - The key under which to store the data.
 * @param {any} value - The data to store.
 */
export function saveToLocalStorage(key, value) {
    try {
        const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
        localStorage.setItem(key, serializedValue);
    } catch (e) {
        console.error(`Error saving to localStorage for key "${key}":`, e);
        showToast('Failed to save data locally.', 'error');
    }
}

/**
 * Retrieves data from localStorage by key.
 * Automatically parses JSON strings.
 *
 * @param {string} key - The key of the data to retrieve.
 * @returns {any | null} The retrieved data, or null if not found/error.
 */
export function getFromLocalStorage(key) {
    try {
        const serializedValue = localStorage.getItem(key);
        if (serializedValue === null) {
            return null;
        }
        try {
            return JSON.parse(serializedValue);
        } catch (e) {
            // If it's not a JSON string, return as is
            return serializedValue;
        }
    } catch (e) {
        console.error(`Error retrieving from localStorage for key "${key}":`, e);
        showToast('Failed to retrieve local data.', 'error');
        return null;
    }
}

/**
 * Removes data from localStorage by key.
 *
 * @param {string} key - The key of the data to remove.
 */
export function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (e) {
        console.error(`Error removing from localStorage for key "${key}":`, e);
        showToast('Failed to clear local data.', 'error');
    }
}

/**
 * Clears all data from localStorage.
 */
export function clearLocalStorage() {
    try {
        localStorage.clear();
        showToast('All local data cleared.', 'info');
    } catch (e) {
        console.error('Error clearing localStorage:', e);
        showToast('Failed to clear all local data.', 'error');
    }
}

/**
 * Logs out the user by clearing local storage and redirecting to the landing page.
 */
export function logoutUser() {
    clearLocalStorage();
    showToast('You have been logged out.', 'info');
    // Using window.navigateTo for consistent SPA routing
    window.navigateTo('#landing'); // Assuming navigateTo is globally available
}

/**
 * Formats a given date string or Date object into a readable 'YYYY-MM-DD' format.
 *
 * @param {string|Date} dateInput - The date string or Date object to format.
 * @returns {string} The formatted date string (e.g., '2023-10-27').
 */
export function formatDate(dateInput) {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
        return 'Invalid Date';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Formats a number as currency.
 *
 * @param {number} amount - The numeric amount to format.
 * @param {string} currency - The currency code (e.g., 'INR', 'USD').
 * @param {string} locale - The locale string (e.g., 'en-IN', 'en-US').
 * @returns {string} The formatted currency string.
 */
export function formatCurrency(amount, currency = 'INR', locale = 'en-IN') {
    if (typeof amount !== 'number' || isNaN(amount)) {
        return 'N/A';
    }
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}