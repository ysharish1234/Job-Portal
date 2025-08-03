import axios from "axios";
import { axiosConfig } from "../config/api.js";

// Create axios instance with configuration
const apiClient = axios.create(axiosConfig);

// Request interceptor for adding auth headers
apiClient.interceptors.request.use(
    (config) => {
        // Add any additional headers here if needed
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // Handle common errors
        if (error.response?.status === 401) {
            // Unauthorized - redirect to login
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const getAllHandler = async (url) => {
    const res = await apiClient.get(url);
    return res.data;
};

export const getSingleHandler = async (url) => {
    const res = await apiClient.get(url);
    return res?.data?.result;
};

export const postHandler = async ({ url, body }) => {
    return await apiClient.post(url, body);
};

export const updateHandler = async ({ url, body }) => {
    const res = await apiClient.patch(url, body);
    return res?.data?.result;
};

export const updateHandlerPut = async ({ url, body }) => {
    return await apiClient.put(url, body);
};

export const deleteHandler = async (url) => {
    return await apiClient.delete(url);
};

// Export the configured axios instance
export { apiClient };
