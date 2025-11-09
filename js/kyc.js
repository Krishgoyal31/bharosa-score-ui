/**
 * @file kyc.js
 * @description Handles the KYC (Know Your Customer) form submission for the kyc.html page.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check and redirect authentication flow. This ensures the user is logged in
    // and on the correct step of the onboarding process.
    checkAndRedirectAuthFlow();

    const kycForm = document.getElementById('kycForm');
    const fullNameInput = document.getElementById('fullName');
    const dobInput = document.getElementById('dob');
    const addressInput = document.getElementById('address');
    const photoUploadInput = document.getElementById('photoUpload');
    const submitBtn = kycForm.querySelector('button[type="submit"]');

    // Populate fields if data exists in mock state for demonstration purposes
    const currentUserState = lsGet('currentUserState');
    if (currentUserState && currentUserState.kycComplete) {
        fullNameInput.value = "Demo User Name";
        dobInput.value = "1990-01-01";
        addressInput.value = "123 Demo Street, Demo City, MH, 400001";
        // Optionally disable form fields if already completed
        fullNameInput.disabled = true;
        dobInput.disabled = true;
        addressInput.disabled = true;
        photoUploadInput.disabled = true;
        submitBtn.textContent = 'KYC Completed';
        submitBtn.disabled = true;
    }

    /**
     * Submits the KYC form data to the backend.
     * Mocks a successful submission and redirects to the data linking page.
     * @param {Event} event - The form submission event.
     */
    async function handleKycSubmission(event) {
        event.preventDefault();

        const currentUserState = lsGet('currentUserState');
        const userId = currentUserState ? currentUserState.userId : null;

        if (!userId) {
            showToast('User not authenticated. Please sign up again.', 'error');
            redirectTo('signup.html');
            return;
        }

        const fullName = fullNameInput.value;
        const dob = dobInput.value;
        const address = addressInput.value;
        const photoUpload = photoUploadInput.files[0]; // File object

        // Basic validation for demo purposes - ensure fields are not empty
        if (!fullName.trim() || !dob.trim() || !address.trim()) {
            showToast('Please fill in all required KYC fields.', 'error');
            return;
        }

        const kycData = {
            fullName,
            dob,

            address,
            photoUploaded: !!photoUpload // Just acknowledge if a file was selected
        };

        try {
            await apiRequest(`/users/${userId}/kyc`, 'POST', kycData);
            showToast('KYC details submitted successfully! Redirecting to data linking.', 'success');
            redirectTo('data.html');
        } catch (error) {
            console.error('Error submitting KYC:', error);
            // Error message handled by api.js
        }
    }

    // Event Listener
    if (kycForm) {
        kycForm.addEventListener('submit', handleKycSubmission);
    }
});