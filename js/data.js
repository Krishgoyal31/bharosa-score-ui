/**
 * @file js/data.js
 * @description Handles data linking functionality, including transaction CSV file uploads
 *              and subsequent redirection for the Bharosa Score application.
 */

import { showToast, saveToLocalStorage, getFromLocalStorage } from './utils.js';
import { mockUploadTransactions } from './api.js'; // Using mock API for frontend only

/**
 * Initializes the data linking page by setting up event listeners for file input
 * and form submission.
 */
export function initDataLinkingPage() {
    const originalDataLinkForm = document.getElementById('dataLinkForm');
    const uploadConfirmation = document.getElementById('uploadConfirmation');
    let goToDashboardBtn = document.getElementById('goToDashboardBtn');

    if (!originalDataLinkForm) return;

    // Clone form to remove all previous listeners
    originalDataLinkForm.replaceWith(originalDataLinkForm.cloneNode(true));
    const dataLinkForm = document.getElementById('dataLinkForm');

    // Get references to elements *within the new form*
    const transactionCsvInput = dataLinkForm.querySelector('#transactionCsv');
    const fileNameSpan = dataLinkForm.querySelector('#fileName');
    const submitBtn = dataLinkForm.querySelector('button[type="submit"]');


    // Clone and re-attach goToDashboardBtn
    if (goToDashboardBtn) {
        goToDashboardBtn.replaceWith(goToDashboardBtn.cloneNode(true));
        goToDashboardBtn = document.getElementById('goToDashboardBtn'); // Update reference
        goToDashboardBtn.addEventListener('click', () => {
            window.navigateTo('#dashboard');
        });
    }

    const dataUploaded = getFromLocalStorage('data_uploaded');
    if (dataUploaded) {
        dataLinkForm.style.display = 'none';
        uploadConfirmation.style.display = 'block';
        showToast('Financial data already linked.', 'info');
    } else {
        dataLinkForm.style.display = 'flex';
        uploadConfirmation.style.display = 'none';
    }

    /**
     * Updates the displayed file name when a file is selected.
     */
    transactionCsvInput.addEventListener('change', () => {
        if (transactionCsvInput.files.length > 0) {
            fileNameSpan.textContent = transactionCsvInput.files[0].name;
            fileNameSpan.style.color = 'var(--color-text-dark)';
        } else {
            fileNameSpan.textContent = 'No file chosen';
            fileNameSpan.style.color = 'var(--color-text-light)';
        }
    });

    /**
     * Handles the form submission for CSV file upload.
     * Calls the mock API and handles success/error.
     */
    const handleDataUpload = async (event) => {
        event.preventDefault();

        const userId = getFromLocalStorage('user_id');
        if (!userId) {
            showToast('User not authenticated. Please sign up first.', 'error');
            window.navigateTo('#signup');
            return;
        }

        const file = transactionCsvInput.files[0];
        if (!file) {
            showToast('Please select a CSV file to upload.', 'error');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Uploading...';

        try {
            const response = await mockUploadTransactions(userId, file);
            if (response.success) {
                showToast(response.message, 'success');
                saveToLocalStorage('bharosa_score', response.score);
                dataLinkForm.style.display = 'none';
                uploadConfirmation.style.display = 'block';
                saveToLocalStorage('data_uploaded', true);
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Failed to upload data. Please try again.', 'error');
            console.error('Data upload error:', error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Upload Data';
        }
    };
    dataLinkForm.addEventListener('submit', handleDataUpload);
}