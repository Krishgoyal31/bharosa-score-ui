/**
 * @file signup.js
 * @description Handles user signup, OTP sending, and verification logic for the signup.html page.
 */

document.addEventListener('DOMContentLoaded', () => {
    const phoneNumberInput = document.getElementById('phoneNumber');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const otpInput = document.getElementById('otp');
    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    const phoneInputSection = document.getElementById('phone-input-section');
    const otpInputSection = document.getElementById('otp-input-section');

    // Restore state if user is midway through signup (phone submitted, but OTP not verified)
    // This needs to happen BEFORE checkAndRedirectAuthFlow might redirect.
    const currentUserState = lsGet('currentUserState');
    if (currentUserState && currentUserState.phoneNumber && !currentUserState.authToken) {
        phoneNumberInput.value = currentUserState.phoneNumber;
        phoneInputSection.style.display = 'none';
        otpInputSection.style.display = 'block';
    }

    // Now, after potentially restoring state, check and redirect if fully onboarded
    checkAndRedirectAuthFlow(true);


    /**
     * Handles the "Send OTP" button click.
     * Mocks sending an OTP and transitions to the OTP input section.
     */
    async function handleSendOtp() {
        const phoneNumber = phoneNumberInput.value;
        // For demo: require exactly 10 characters for phone number.
        if (!phoneNumber || phoneNumber.length !== 10) {
            showToast('Please enter a 10-digit phone number (e.g., 9876543210) to proceed.', 'error');
            return;
        }

        try {
            // The API call will update currentUserState in local storage
            const response = await apiRequest('/users/signup', 'POST', { phoneNumber }, false);
            if (response.userId) {
                // UI update: hide phone input, show OTP input
                phoneInputSection.style.display = 'none';
                otpInputSection.style.display = 'block';
                // The showToast message is now handled by api.js
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            // Error message handled by api.js
        }
    }

    /**
     * Handles the "Verify OTP" button click.
     * Mocks OTP verification and, on success, redirects to the KYC page.
     */
    async function handleVerifyOtp() {
        const otp = otpInput.value;
        const currentUserState = lsGet('currentUserState'); // Re-fetch current state
        const userIdForOtp = currentUserState ? currentUserState.userId : null;

        // For demo: require exactly 6 characters for OTP.
        if (!otp || otp.length !== 6) {
            showToast('Please enter a 6-digit OTP (e.g., 123456) to verify.', 'error');
            return;
        }
        if (!userIdForOtp) {
            showToast('User ID missing from session. Please go back and enter your phone number again.', 'error');
            redirectTo('signup.html'); // Force restart the flow if userId is lost
            return;
        }

        try {
            // The API call will update currentUserState in local storage with authToken
            const response = await apiRequest('/users/verify-otp', 'POST', { userId: userIdForOtp, otp }, false);
            if (response.token) {
                showToast('OTP verified successfully! Redirecting to KYC.', 'success');
                redirectTo('kyc.html'); // Redirect to the next step
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            // Error message handled by api.js
        }
    }

    // Event Listeners
    if (sendOtpBtn) {
        sendOtpBtn.addEventListener('click', handleSendOtp);
    }
    if (verifyOtpBtn) {
        verifyOtpBtn.addEventListener('click', handleVerifyOtp);
    }
});