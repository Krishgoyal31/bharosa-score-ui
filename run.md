# Bharosa Score Frontend Setup and Run Instructions

This project is a static frontend application built with HTML, CSS, and Vanilla JavaScript. It simulates interactions with a backend using mock API functions provided in `js/api.js`.

## Project Structure

```
bharosa-score-frontend/
├── index.html            # Landing page
├── signup.html           # Signup & OTP verification page
├── kyc.html              # KYC-lite form page
├── data.html             # Data linking / CSV upload page
├── dashboard.html        # User dashboard with score and drivers
├── product.html          # Product details and application page
├── history.html          # Score timeline and transaction history
├── help.html             # Help, consents, and FAQs page
├── components/
│   └── _navbar.html      # Reusable navigation bar component
├── css/
│   ├── global.css        # Global styles, variables, resets
│   ├── layout.css        # Flexbox and responsive layout rules
│   └── components.css    # Styles for UI components (buttons, cards, toasts, etc.)
├── js/
│   ├── utils.js          # Utility functions (toast messages, localStorage, logout)
│   ├── api.js            # Mock API interactions (replace with real fetch calls for backend)
│   ├── auth.js           # Signup, OTP, KYC logic
│   ├── data.js           # Data linking logic
│   ├── dashboard.js      # Dashboard score animation and data rendering
│   ├── product.js        # Product eligibility and application logic
│   ├── history.js        # Score chart and transaction table logic
│   └── help.js           # Consents and FAQ logic
└── img/
    └── bharosa-logo.svg  # Placeholder logo (replace with actual logo)
└── run.md                # This instruction file
```

## How to Run the Project

Since this is a static frontend, you only need a local web server to serve the HTML, CSS, and JavaScript files. You do *not* need a Python backend running for this frontend to function with its mock API calls.

### Method 1: Using Python's Built-in HTTP Server (Recommended)

1.  **Navigate to the project directory:**
    Open your terminal or command prompt and change your current directory to the `bharosa-score-frontend` folder where `index.html` is located.

    ```bash
    cd path/to/bharosa-score-frontend
    ```

2.  **Start the server:**
    Run one of the following commands:

    *   For Python 3:
        ```bash
        python -m http.server 8000
        ```
    *   For Python 2 (less common now):
        ```bash
        python -m SimpleHTTPServer 8000
        ```
    You should see a message indicating the server is running, usually on `http://localhost:8000`.

3.  **Open in browser:**
    Open your web browser and go to:
    `http://localhost:8000/`

### Method 2: Using Node.js `serve` package (if you have Node.js installed)

1.  **Install `serve` (if you haven't already):**
    ```bash
    npm install -g serve
    ```

2.  **Navigate to the project directory:**
    ```bash
    cd path/to/bharosa-score-frontend
    ```

3.  **Start the server:**
    ```bash
    serve .
    ```
    This will usually start the server on `http://localhost:3000` or a similar port.

4.  **Open in browser:**
    Open your web browser and go to the address provided by the `serve` command.

### Method 3: Using a VS Code Extension (e.g., Live Server)

If you use Visual Studio Code:

1.  **Install "Live Server" extension:**
    Search for "Live Server" by Ritwick Dey in the VS Code Extensions view and install it.

2.  **Open the project folder:**
    Open the `bharosa-score-frontend` folder in VS Code.

3.  **Go Live:**
    Right-click on `index.html` in the Explorer pane and select "Open with Live Server", or click the "Go Live" button in the bottom-right status bar.

    This will open the project in your default browser, usually on `http://127.0.0.1:5500/index.html`.

## Project Navigation

*   The application starts on `index.html`.
*   Click "Check Your Bharosa Score" to go to `signup.html`.
*   Follow the flow: `signup.html` -> `kyc.html` -> `data.html` -> `dashboard.html`.
*   From `dashboard.html`, you can navigate to `product.html` (for Nano-Loan or Save-the-Change), `history.html`, or `help.html` via the embedded navbar.
*   A "Logout" button is available in the navbar on authenticated pages (dashboard, history, help) which clears your session and redirects to the landing page.

## Mock API Interaction

*   All API calls in `js/api.js` are currently directed to `mock*` functions (e.g., `mockSendOtp`, `mockVerifyOtp`, etc.). These functions simulate backend responses using `setTimeout` and `Promise.resolve/reject` without needing an actual backend.
*   Data like `user_id`, `authToken`, `phone_number`, `bharosa_score`, `kyc_completed`, and `data_uploaded` are stored in `localStorage` to simulate session persistence across pages.
*   The `BASE_URL` constant in `js/api.js` is set to `http://localhost:8000/api/v1`. To integrate with a real backend, you would uncomment the `request` function and its wrappers (`get`, `post`, `put`, `_delete`) and replace calls to `mock*` functions with these real API calls.

Enjoy exploring the Bharosa Score frontend!