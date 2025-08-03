import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import './App.css'
import router from "./Router/Routes";
import { RouterProvider } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { UserProvider } from "./context/UserContext";
import { Web3Provider } from "./context/Web3Context";
import ErrorBoundary from "./utils/ErrorBoundary";
import { apiClient } from "./utils/FetchHandlers";

// Configure axios defaults
apiClient.defaults.withCredentials = true;

// Create a client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 3,
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
            staleTime: 5 * 60 * 1000, // 5 minutes
        },
    },
});

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <Web3Provider>
                    <UserProvider>
                        <RouterProvider router={router}></RouterProvider>
                    </UserProvider>
                </Web3Provider>
            </QueryClientProvider>
        </ErrorBoundary>
    </React.StrictMode>
);
