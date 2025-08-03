// Validation utilities for forms and blockchain operations

/**
 * Validate Ethereum address format
 */
export const isValidEthereumAddress = (address) => {
    if (!address) return false;
    return /^0x[a-fA-F0-9]{40}$/.test(address);
};

/**
 * Validate transaction hash format
 */
export const isValidTransactionHash = (hash) => {
    if (!hash) return false;
    return /^0x[a-fA-F0-9]{64}$/.test(hash);
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const isValidPassword = (password) => {
    if (!password) return false;
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
};

/**
 * Validate job data before submission
 */
export const validateJobData = (jobData) => {
    const errors = {};

    if (!jobData.company || jobData.company.trim().length < 3) {
        errors.company = "Company name must be at least 3 characters long";
    }

    if (!jobData.position || jobData.position.trim().length < 3) {
        errors.position = "Position must be at least 3 characters long";
    }

    if (!jobData.jobLocation || jobData.jobLocation.trim().length < 2) {
        errors.jobLocation = "Location is required";
    }

    if (!jobData.jobVacancy || jobData.jobVacancy.trim().length === 0) {
        errors.jobVacancy = "Vacancy information is required";
    }

    if (!jobData.jobSalary || jobData.jobSalary.trim().length === 0) {
        errors.jobSalary = "Salary information is required";
    }

    if (!jobData.jobDescription || jobData.jobDescription.trim().length < 10) {
        errors.jobDescription = "Description must be at least 10 characters long";
    }

    if (!jobData.jobSkills || jobData.jobSkills.length === 0) {
        errors.jobSkills = "At least one skill is required";
    }

    if (!jobData.jobFacilities || jobData.jobFacilities.length === 0) {
        errors.jobFacilities = "At least one facility is required";
    }

    if (!jobData.jobContact || jobData.jobContact.trim().length === 0) {
        errors.jobContact = "Contact information is required";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate payment data
 */
export const validatePaymentData = (paymentData) => {
    const errors = {};

    if (!paymentData.transactionHash || !isValidTransactionHash(paymentData.transactionHash)) {
        errors.transactionHash = "Valid transaction hash is required";
    }

    if (!paymentData.fromAddress || !isValidEthereumAddress(paymentData.fromAddress)) {
        errors.fromAddress = "Valid sender address is required";
    }

    if (!paymentData.amount || parseFloat(paymentData.amount) <= 0) {
        errors.amount = "Valid payment amount is required";
    }

    if (!paymentData.paymentType || !["job_posting", "premium_subscription", "featured_listing"].includes(paymentData.paymentType)) {
        errors.paymentType = "Valid payment type is required";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate user registration data
 */
export const validateRegistrationData = (userData) => {
    const errors = {};

    if (!userData.username || userData.username.trim().length < 3) {
        errors.username = "Username must be at least 3 characters long";
    }

    if (!userData.email || !isValidEmail(userData.email)) {
        errors.email = "Valid email address is required";
    }

    if (!userData.password || !isValidPassword(userData.password)) {
        errors.password = "Password must be at least 8 characters with uppercase, lowercase, and number";
    }

    if (userData.password !== userData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate user login data
 */
export const validateLoginData = (userData) => {
    const errors = {};

    if (!userData.email || !isValidEmail(userData.email)) {
        errors.email = "Valid email address is required";
    }

    if (!userData.password || userData.password.length === 0) {
        errors.password = "Password is required";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Format error message for display
 */
export const formatErrorMessage = (error) => {
    if (typeof error === 'string') {
        return error;
    }
    
    if (error?.response?.data?.message) {
        return error.response.data.message;
    }
    
    if (error?.message) {
        return error.message;
    }
    
    return "An unexpected error occurred. Please try again.";
};

/**
 * Sanitize input data
 */
export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, ''); // Remove event handlers
}; 