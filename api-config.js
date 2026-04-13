// API configuration
// Automatically routes to local backend in dev, Railway backend in production

const API_BASE_URL = (() => {
    const hostname = window.location.hostname;
    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:4000';
    }
    // Production – Railway backend
    return 'https://portfolio-production-d2eb.up.railway.app';
})();
