/**
 * @file js/auth.js
 * @description Handles authentication-related logic, including signup, OTP verification,
 *              and KYC form submission for the Bharosa Score application.
 */

import { showToast, saveToLocalStorage, getFromLocalStorage } from './utils.js';
import { mockSendOtp, mockVerifyOtp, mockSubmitKyc } from './api.js'; // Using mock APIs for frontend only

/**
 * Initializes the signup page by setting up event listeners for phone number input
 * and OTP verification.
 */
export function initSignupPage() {
    // Dynamically loaded content, so elements are guaranteed to exist after fragment load
    const phoneInput = document.getElementById('phone');
    let sendOtpBtn = document.getElementById('sendOtpBtn');
    const otpInput = document.getElementById('otp');
    let verifyOtpBtn = document.getElementById('verifyOtpBtn');
    let resendOtpBtn = document.getElementById('resendOtpBtn');
    const phoneInputSection = document.getElementById('phone-input-section');
    const otpInputSection = document.getElementById('otp-input-section');
    const displayedPhone = document.getElementById('displayed-phone');

    // Remove existing event listeners before re-adding to prevent duplicates
    const cloneAndReattach = (element) => {
        const newElement = element.cloneNode(true);
        element.replaceWith(newElement);
        return newElement;
    };

    sendOtpBtn = cloneAndReattach(sendOtpBtn);
    verifyOtpBtn = cloneAndReattach(verifyOtpBtn);
    resendOtpBtn = cloneAndReattach(resendOtpBtn);

    let currentPhoneNumber = '';

    const storedPhoneNumber = getFromLocalStorage('phone_number');
    if (storedPhoneNumber) {
        phoneInput.value = storedPhoneNumber;
        currentPhoneNumber = storedPhoneNumber;
    }

    if (currentPhoneNumber && getFromLocalStorage('authToken')) {
         window.navigateTo('#dashboard');
         return;
    } else if (currentPhoneNumber) {
        phoneInputSection.style.display = 'none';
        otpInputSection.style.display = 'flex';
        displayedPhone.textContent = currentPhoneNumber;
        showToast('Please enter OTP to continue.', 'info');
    } else {
        phoneInputSection.style.display = 'flex';
        otpInputSection.style.display = 'none';
    }

    const handleSendOtp = async () => {
        const phoneNumber = phoneInput.value.trim();
        if (!phoneNumber) {
            showToast('Please enter your phone number.', 'error');
            return;
        }
        if (!/^\+?\d{7,15}$/.test(phoneNumber.replace(/\s/g, ''))) {
            showToast('Please enter a valid phone number (7-15 digits).', 'error');
            return;
        }

        sendOtpBtn.disabled = true;
        sendOtpBtn.textContent = 'Sending OTP...';

        try {
            const response = await mockSendOtp(phoneNumber);
            if (response.success) {
                currentPhoneNumber = phoneNumber;
                displayedPhone.textContent = phoneNumber;
                phoneInputSection.style.display = 'none';
                otpInputSection.style.display = 'flex';
                showToast(response.message, 'success');
                saveToLocalStorage('phone_number', phoneNumber);
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Failed to send OTP. Please try again.', 'error');
            console.error('Send OTP error:', error);
        } finally {
            sendOtpBtn.disabled = false;
            sendOtpBtn.textContent = 'Send OTP';
        }
    };
    sendOtpBtn.addEventListener('click', handleSendOtp);

    const handleVerifyOtp = async () => {
        const otp = otpInput.value.trim();
        if (!otp || !/^\d{4}$/.test(otp)) {
            showToast('Please enter the 4-digit OTP.', 'error');
            return;
        }

        verifyOtpBtn.disabled = true;
        verifyOtpBtn.textContent = 'Verifying...';

        try {
            const response = await mockVerifyOtp(currentPhoneNumber, otp);
            if (response.success) {
                showToast(response.message, 'success');
                saveToLocalStorage('user_id', response.userId);
                saveToLocalStorage('authToken', response.token);
                setTimeout(() => {
                    window.navigateTo('#kyc');
                }, 800);
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Failed to verify OTP. Please try again.', 'error');
            console.error('Verify OTP error:', error);
        } finally {
            verifyOtpBtn.disabled = false;
            verifyOtpBtn.textContent = 'Verify OTP';
        }
    };
    verifyOtpBtn.addEventListener('click', handleVerifyOtp);

    const handleResendOtp = async () => {
        if (!currentPhoneNumber) {
            showToast('No phone number available to resend OTP.', 'error');
            return;
        }

        resendOtpBtn.disabled = true;
        resendOtpBtn.textContent = 'Resending...';

        try {
            const response = await mockSendOtp(currentPhoneNumber);
            if (response.success) {
                showToast(`OTP re-sent to ${currentPhoneNumber.slice(-4)}`, 'success');
                otpInput.value = '';
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Failed to resend OTP. Please try again.', 'error');
            console.error('Resend OTP error:', error);
        } finally {
            resendOtpBtn.disabled = false;
            resendOtpBtn.textContent = 'Resend OTP';
        }
    };
    resendOtpBtn.addEventListener('click', handleResendOtp);
}

/**
 * Initializes the KYC-lite page by setting up event listeners for the form submission.
 */
export function initKycPage() {
    const originalKycForm = document.getElementById('kycForm');
    const kycConfirmation = document.getElementById('kycConfirmation');
    let continueToDataLinkBtn = document.getElementById('continueToDataLinkBtn');

    if (!originalKycForm) return;

    // Clone form to remove all previous listeners
    originalKycForm.replaceWith(originalKycForm.cloneNode(true));
    const kycForm = document.getElementById('kycForm'); // Get the newly cloned form

    // Clone and re-attach continue button
    if (continueToDataLinkBtn) {
        continueToDataLinkBtn.replaceWith(continueToDataLinkBtn.cloneNode(true));
        continueToDataLinkBtn = document.getElementById('continueToDataLinkBtn');
        continueToDataLinkBtn.addEventListener('click', () => {
            window.navigateTo('#data');
        });
    }

    const kycCompleted = getFromLocalStorage('kyc_completed');
    if (kycCompleted) {
        kycForm.style.display = 'none';
        kycConfirmation.style.display = 'block';
        showToast('KYC already completed.', 'info');
    } else {
        kycForm.style.display = 'flex';
        kycConfirmation.style.display = 'none';
    }

    const handleSubmitKyc = async (event) => {
        event.preventDefault();

        const userId = getFromLocalStorage('user_id');
        if (!userId) {
            showToast('User not authenticated. Please sign up again.', 'error');
            window.navigateTo('#signup');
            return;
        }

        const fullName = document.getElementById('fullName').value.trim();
        const dob = document.getElementById('dob').value;
        const address = document.getElementById('address').value.trim();
        const photoUpload = document.getElementById('photoUpload').files[0];

        if (!fullName || !dob || !address) {
            showToast('Please fill in all required fields.', 'error');
            return;
        }

        const submitBtn = kycForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        const kycData = {
            fullName,
            dob,
            address,
            photoUploaded: !!photoUpload,
            photoFileName: photoUpload ? photoUpload.name : null,
        };

        try {
            const response = await mockSubmitKyc(userId, kycData);
            if (response.success) {
                showToast(response.message, 'success');
                kycForm.style.display = 'none';
                kycConfirmation.style.display = 'block';
                saveToLocalStorage('kyc_completed', true);
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Failed to submit KYC. Please try again.', 'error');
            console.error('KYC submission error:', error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit KYC';
        }
    };
    kycForm.addEventListener('submit', handleSubmitKyc);
}