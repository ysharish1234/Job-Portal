// API Configuration for different environments
const API_CONFIG = {
    development: {
        baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
        apiURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
    },
    staging: {
        baseURL: import.meta.env.VITE_API_URL || 'https://your-staging-api.vercel.app',
        apiURL: import.meta.env.VITE_API_BASE_URL || `${import.meta.env.VITE_API_URL || 'https://your-staging-api.vercel.app'}/api/v1`,
    },
    production: {
        baseURL: import.meta.env.VITE_API_URL || 'https://full-stack-job-portal-server.vercel.app',
        apiURL: import.meta.env.VITE_API_BASE_URL || `${import.meta.env.VITE_API_URL || 'https://full-stack-job-portal-server.vercel.app'}/api/v1`,
    },
};

// Get current environment
const getEnvironment = () => {
    if (import.meta.env.MODE === 'production') {
        return 'production';
    }
    if (import.meta.env.MODE === 'staging') {
        return 'staging';
    }
    return 'development';
};

const currentEnv = getEnvironment();
const config = API_CONFIG[currentEnv];

// API Endpoints
export const API_ENDPOINTS = {
    // Auth endpoints
    AUTH: {
        LOGIN: `${config.apiURL}/auth/login`,
        REGISTER: `${config.apiURL}/auth/register`,
        LOGOUT: `${config.apiURL}/auth/logout`,
        ME: `${config.apiURL}/auth/me`,
    },
    
    // Job endpoints
    JOBS: {
        ALL: `${config.apiURL}/jobs`,
        SINGLE: (id) => `${config.apiURL}/jobs/${id}`,
        MY_JOBS: `${config.apiURL}/jobs/my-jobs`,
        CREATE: `${config.apiURL}/jobs`,
        UPDATE: (id) => `${config.apiURL}/jobs/${id}`,
        DELETE: (id) => `${config.apiURL}/jobs/${id}`,
    },
    
    // User endpoints
    USERS: {
        ALL: `${config.apiURL}/users`,
        UPDATE: `${config.apiURL}/users`,
        SINGLE: (id) => `${config.apiURL}/users/${id}`,
    },
    
    // Admin endpoints
    ADMIN: {
        INFO: `${config.apiURL}/admin/info`,
        STATS: `${config.apiURL}/admin/stats`,
        UPDATE_ROLE: `${config.apiURL}/admin/update-role`,
    },
    
    // Application endpoints
    APPLICATIONS: {
        APPLY: `${config.apiURL}/application/apply`,
        APPLICANT_JOBS: `${config.apiURL}/application/applicant-jobs`,
        RECRUITER_JOBS: `${config.apiURL}/application/recruiter-jobs`,
        UPDATE: (id) => `${config.apiURL}/application/${id}`,
        DELETE: (id) => `${config.apiURL}/application/${id}`,
    },
    
    // Payment endpoints
    PAYMENTS: {
        VERIFY: `${config.apiURL}/payments/verify`,
        STATUS: (hash) => `${config.apiURL}/payments/status/${hash}`,
        HISTORY: `${config.apiURL}/payments/history`,
        REQUEST: `${config.apiURL}/payments/request`,
        NETWORKS: `${config.apiURL}/payments/networks`,
        FEES: `${config.apiURL}/payments/fees`,
        JOB_STATUS: (jobId) => `${config.apiURL}/payments/job/${jobId}`,
        STATS: `${config.apiURL}/payments/stats`,
    },
};

// Axios configuration
export const axiosConfig = {
    baseURL: config.baseURL,
    timeout: 30000, // 30 seconds
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
};

export default API_ENDPOINTS; 