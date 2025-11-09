/**
 * @file js/product.js
 * @description Manages the product page functionality, including fetching eligibility,
 *              displaying product details, and handling product application.
 */

import { showToast, getFromLocalStorage } from './utils.js';
import { mockGetProductEligibility, mockApplyProduct } from './api.js'; // Using mock APIs for frontend only
import { formatCurrency } from './utils.js';

/**
 * Fetches and displays eligibility information for a given product type.
 *
 * @param {string} productType - The type of product (e.g., 'nano-loan', 'save-the-change').
 */
async function fetchAndDisplayEligibility(productType) {
    console.log(`[Product Page - fetchAndDisplayEligibility] Fetching eligibility for: ${productType}`);
    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        showToast('User not authenticated. Please sign up.', 'error');
        window.navigateTo('#signup');
        return;
    }

    const productTitle = document.getElementById('productTitle');
    const productDescription = document.getElementById('productDescription');
    const loanAmountElement = document.getElementById('loanAmount');
    const interestRateElement = document.getElementById('interestRate');
    const loanTenureElement = document.getElementById('loanTenure');
    const monthlyPaymentElement = document.getElementById('monthlyPayment');
    const eligibilityMessage = document.getElementById('eligibilityMessage');
    const eligibilityInfoList = document.getElementById('eligibilityInfo');
    
    // Ensure applyNowBtn is selected from the *current* DOM state after fragment load
    let applyNowBtn = document.getElementById('applyNowBtn'); 

    if (!productTitle || !productDescription || !eligibilityMessage || !applyNowBtn) {
        console.error('[Product Page - fetchAndDisplayEligibility] Missing essential DOM elements. Cannot proceed.');
        showToast('Page elements not fully loaded. Please try refreshing.', 'error');
        return;
    }

    const eligibilityInfoListItems = eligibilityInfoList ? eligibilityInfoList.querySelectorAll('li') : [];


    productTitle.textContent = productType.replace(/-/g, ' ').toUpperCase();
    productDescription.textContent = `Loading eligibility for ${productType}...`;
    applyNowBtn.disabled = true; // Disable immediately
    applyNowBtn.textContent = 'Loading...'; // Indicate loading state
    applyNowBtn.classList.remove('btn-primary', 'btn-danger'); // Remove any previous styling
    applyNowBtn.classList.add('btn-secondary'); // Default to secondary/disabled look


    // Reset visibility and values for all list items
    eligibilityInfoListItems.forEach(li => {
        li.style.display = 'flex'; // Default to flex
        const strong = li.querySelector('strong');
        const span = li.querySelector('span');
        if (strong && span) {
            // Restore original text from dataset if it was changed
            strong.textContent = strong.dataset.originalText || strong.textContent;
            span.textContent = 'N/A';
        }
    });

    try {
        const response = await mockGetProductEligibility(userId, productType);
        console.log('[Product Page - fetchAndDisplayEligibility] Eligibility response:', response);
        if (response.success && response.eligibility) {
            const { eligible, message, amount, interestRate: rate, tenure, monthlyPayment: payment, plan, benefits } = response.eligibility;

            if (productType === 'nano-loan') {
                productDescription.textContent = 'Quick, small loans to help you manage immediate needs.';
                if (loanAmountElement) loanAmountElement.textContent = eligible ? formatCurrency(amount) : 'N/A';
                if (interestRateElement) interestRateElement.textContent = eligible ? rate : 'N/A';
                if (loanTenureElement) loanTenureElement.textContent = eligible ? tenure : 'N/A';
                if (monthlyPaymentElement) monthlyPaymentElement.textContent = eligible ? formatCurrency(payment) : 'N/A';
            } else if (productType === 'save-the-change') {
                productDescription.textContent = 'Start saving effortlessly by rounding up your everyday transactions.';
                
                // Repurpose/hide loan-specific fields for 'save-the-change'
                eligibilityInfoListItems.forEach(li => {
                    const strong = li.querySelector('strong');
                    if (strong) {
                        const strongText = strong.textContent;
                        // Store original text if not already stored, then modify
                        if (!strong.dataset.originalText) {
                            strong.dataset.originalText = strongText; // Use dataset for storing original text
                        }

                        if (strongText.includes('Loan Amount') || strong.dataset.originalText.includes('Loan Amount')) {
                            strong.textContent = 'Plan:'; // Repurpose label
                            if (loanAmountElement) loanAmountElement.textContent = eligible ? (plan || 'N/A') : 'N/A';
                        } else if (strongText.includes('Interest Rate') || strong.dataset.originalText.includes('Interest Rate')) {
                            strong.textContent = 'Benefits:'; // Repurpose label
                            if (interestRateElement) interestRateElement.textContent = eligible ? (benefits || 'N/A') : 'N/A';
                        } else if (strongText.includes('Tenure') || strong.dataset.originalText.includes('Tenure') || 
                                   strongText.includes('Monthly Payment') || strong.dataset.originalText.includes('Monthly Payment')) {
                            li.style.display = 'none'; // Hide other loan-specific items
                        }
                    }
                });
            }

            eligibilityMessage.textContent = message;

            if (eligible) {
                applyNowBtn.disabled = false;
                applyNowBtn.textContent = `Accept & Apply for ${productType.replace(/-/g, ' ')}`;
                applyNowBtn.classList.remove('btn-secondary', 'btn-danger');
                applyNowBtn.classList.add('btn-primary');
            } else {
                applyNowBtn.disabled = true;
                applyNowBtn.textContent = `Not Eligible for ${productType.replace(/-/g, ' ')}`;
                applyNowBtn.classList.remove('btn-primary');
                applyNowBtn.classList.add('btn-secondary', 'btn-danger'); // Add btn-danger for ineligible
            }
        } else {
            showToast(response.message || 'Failed to load product eligibility.', 'error');
            productDescription.textContent = 'Could not load product details.';
            eligibilityMessage.textContent = 'Please try again later.';
            applyNowBtn.disabled = true;
            applyNowBtn.textContent = `Error loading ${productType.replace(/-/g, ' ')}`;
            applyNowBtn.classList.remove('btn-primary');
            applyNowBtn.classList.add('btn-secondary', 'btn-danger');
        }
    } catch (error) {
        console.error('[Product Page - fetchAndDisplayEligibility] Error fetching product eligibility:', error);
        showToast('Failed to load product details. Please check your network.', 'error');
        productDescription.textContent = 'Failed to load product details.';
        eligibilityMessage.textContent = 'Please try again later.';
        applyNowBtn.disabled = true;
        applyNowBtn.textContent = `Error loading ${productType.replace(/-/g, ' ')}`;
        applyNowBtn.classList.remove('btn-primary');
        applyNowBtn.classList.add('btn-secondary', 'btn-danger');
    }
}

/**
 * Handles the product application process.
 *
 * @param {string} productType - The type of product being applied for.
 */
async function handleApplyProduct(productType) {
    console.log(`[Product Page - handleApplyProduct] Entering handleApplyProduct for ${productType}`);
    const userId = getFromLocalStorage('user_id');
    if (!userId) {
        showToast('User not authenticated. Please sign up.', 'error');
        window.navigateTo('#signup');
        return;
    }

    let applyNowBtn = document.getElementById('applyNowBtn');
    if (!applyNowBtn) {
        console.error('[Product Page - handleApplyProduct] Apply button not found during application attempt.');
        showToast('Application button missing. Please refresh.', 'error');
        return;
    }

    applyNowBtn.disabled = true;
    const originalText = applyNowBtn.textContent;
    applyNowBtn.textContent = 'Applying...';
    console.log(`[Product Page - handleApplyProduct] Button disabled, text changed to: ${applyNowBtn.textContent}`);

    try {
        const applicationData = {
            productType,
            // Add any other specific application data required by the backend
        };
        const response = await mockApplyProduct(userId, productType, applicationData);
        console.log('[Product Page - handleApplyProduct] Apply product response:', response);

        if (response.success) {
            showToast(response.message, 'success');
            setTimeout(() => {
                console.log('[Product Page - handleApplyProduct] Application successful, navigating to dashboard.');
                window.navigateTo('#dashboard');
            }, 1000);
        } else {
            showToast(response.message || 'Product application failed.', 'error');
            applyNowBtn.disabled = false;
            applyNowBtn.textContent = originalText; // Restore original text
            console.log(`[Product Page - handleApplyProduct] Application failed, button re-enabled, text restored.`);
        }
    } catch (error) {
        console.error('[Product Page - handleApplyProduct] Error applying for product:', error);
        showToast('Failed to apply for product. Please try again.', 'error');
        applyNowBtn.disabled = false;
        applyNowBtn.textContent = originalText; // Restore original text
        console.log(`[Product Page - handleApplyProduct] Error in application, button re-enabled, text restored.`);
    }
}

/**
 * Initializes the product page.
 * Extracts product type from URL and sets up event listeners.
 */
export function initProductPage(params = {}) {
    const productType = params.type;
    console.log(`[Product Page - initProductPage] Initializing Product Page for product type: ${productType}`);

    if (!productType) {
        showToast('No product specified.', 'error');
        window.navigateTo('#dashboard');
        return;
    }

    // Ensure initial state is clean before fetching and displaying
    const productDetailCard = document.querySelector('.product-detail-card');
    if (productDetailCard) {
        // Explicitly get elements from the loaded fragment
        const productTitle = productDetailCard.querySelector('#productTitle');
        const productDescription = productDetailCard.querySelector('#productDescription');
        const eligibilityMessage = productDetailCard.querySelector('#eligibilityMessage');
        const eligibilityListItems = productDetailCard.querySelectorAll('.eligibility-list li');
        let applyNowBtn = productDetailCard.querySelector('#applyNowBtn');
        let cancelBtn = productDetailCard.querySelector('#cancelBtn');

        if (productTitle) productTitle.textContent = 'Product Details';
        if (productDescription) productDescription.textContent = 'Loading product information...';
        if (eligibilityMessage) eligibilityMessage.textContent = '';
        
        eligibilityListItems.forEach(li => {
            li.style.display = 'flex'; // Reset display
            const strong = li.querySelector('strong');
            if (strong) {
                // If original text was stored in dataset, restore it. Otherwise, rely on initial HTML.
                if (strong.dataset.originalText) {
                    strong.textContent = strong.dataset.originalText;
                }
            }
            const span = li.querySelector('span');
            if (span) span.textContent = 'N/A';
        });

        if (applyNowBtn) {
            applyNowBtn.disabled = true;
            applyNowBtn.textContent = 'Accept & Apply';
            applyNowBtn.classList.remove('btn-primary', 'btn-danger'); // Remove both primary and danger
            applyNowBtn.classList.add('btn-secondary'); // Default to secondary/disabled look
            console.log('[Product Page - initProductPage] Reset apply button state.');
        }
    } else {
        console.error('[Product Page - initProductPage] Product Detail Card not found.');
    }


    // Fetch and display eligibility first
    fetchAndDisplayEligibility(productType).then(() => {
        // After eligibility is displayed and button state is updated, attach event listeners.
        // This ensures the button is in its final state (enabled/disabled) before listener is added.

        // Re-attach event listeners for Apply and Cancel buttons using the robust cloning method
        let applyNowBtnElement = document.getElementById('applyNowBtn');
        let cancelBtnElement = document.getElementById('cancelBtn');

        if (applyNowBtnElement) {
            console.log('[Product Page - initProductPage] Re-attaching listener for Apply Now button.');
            const newApplyNowBtn = applyNowBtnElement.cloneNode(true);
            applyNowBtnElement.replaceWith(newApplyNowBtn);
            applyNowBtnElement = newApplyNowBtn; // Update reference to the new element
            applyNowBtnElement.addEventListener('click', () => {
                console.log(`[Product Page - initProductPage] Apply button clicked for ${productType}!`);
                handleApplyProduct(productType);
            });
        } else {
            console.warn('[Product Page - initProductPage] Apply Now button not found after eligibility check.');
        }

        if (cancelBtnElement) {
            console.log('[Product Page - initProductPage] Re-attaching listener for Cancel button.');
            const newCancelBtn = cancelBtnElement.cloneNode(true);
            cancelBtnElement.replaceWith(newCancelBtn);
            cancelBtnElement = newCancelBtn; // Update reference to the new element
            cancelBtnElement.addEventListener('click', () => {
                console.log('[Product Page - initProductPage] Cancel button clicked, navigating to dashboard.');
                window.navigateTo('#dashboard');
            });
        } else {
            console.warn('[Product Page - initProductPage] Cancel button not found.');
        }
        console.log('[Product Page - initProductPage] Event listeners re-attached.');
    });
}