import React, { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "../utils/FetchHandlers";
import API_ENDPOINTS from "../config/api.js";

const UserContext = createContext();

const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);
            setUser(response.data.result);
        } catch (error) {
            console.error("Error checking user:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const value = {
        user,
        setUser,
        loading,
        checkUser,
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
};

export { UserProvider, useUser };
