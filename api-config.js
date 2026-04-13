// API configuration
// After deploying the backend to Railway, replace RAILWAY_BACKEND_URL
// with your actual Railway service URL, e.g.:
// https://farukportfolio-backend-production.up.railway.app

const API_BASE_URL = (() => {
    const hostname = window.location.hostname;
    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:4000';
    }
    // Production – set your Railway backend URL here
    return 'https://RAILWAY_BACKEND_URL';
})();
