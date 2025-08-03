import React, { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";
import { apiClient } from "../utils/FetchHandlers";
import API_ENDPOINTS from "../config/api.js";

const Web3Context = createContext();

const Web3Provider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [network, setNetwork] = useState(null);
    const [balance, setBalance] = useState("0");
    const [error, setError] = useState(null);

    // Check if MetaMask is installed
    const checkIfWalletIsConnected = async () => {
        try {
            if (typeof window.ethereum !== "undefined") {
                const accounts = await window.ethereum.request({
                    method: "eth_accounts",
                });

                if (accounts.length > 0) {
                    await connectWallet();
                }
            }
        } catch (error) {
            console.error("Error checking wallet connection:", error);
            setError("Failed to check wallet connection");
        }
    };

    // Connect to MetaMask
    const connectWallet = async () => {
        setIsConnecting(true);
        setError(null);

        try {
            if (typeof window.ethereum === "undefined") {
                throw new Error("MetaMask is not installed");
            }

            // Request account access
            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts",
            });

            const account = accounts[0];
            setAccount(account);

            // Create provider and signer
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            
            setProvider(provider);
            setSigner(signer);

            // Get network information
            const network = await provider.getNetwork();
            setNetwork(network);

            // Get account balance
            const balance = await provider.getBalance(account);
            setBalance(ethers.formatEther(balance));

            setIsConnected(true);

            // Listen for account changes
            window.ethereum.on("accountsChanged", handleAccountsChanged);
            window.ethereum.on("chainChanged", handleChainChanged);

        } catch (error) {
            console.error("Error connecting wallet:", error);
            setError(error.message);
            setIsConnected(false);
        } finally {
            setIsConnecting(false);
        }
    };

    // Disconnect wallet
    const disconnectWallet = () => {
        setAccount(null);
        setProvider(null);
        setSigner(null);
        setIsConnected(false);
        setNetwork(null);
        setBalance("0");
        setError(null);

        // Remove event listeners
        if (window.ethereum) {
            window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
            window.ethereum.removeListener("chainChanged", handleChainChanged);
        }
    };

    // Handle account changes
    const handleAccountsChanged = async (accounts) => {
        if (accounts.length === 0) {
            disconnectWallet();
        } else {
            setAccount(accounts[0]);
            if (provider) {
                const balance = await provider.getBalance(accounts[0]);
                setBalance(ethers.formatEther(balance));
            }
        }
    };

    // Handle chain changes
    const handleChainChanged = async () => {
        window.location.reload();
    };

    // Switch network
    const switchNetwork = async (chainId) => {
        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: `0x${chainId.toString(16)}` }],
            });
            
            // Update network information after switching
            const provider = new ethers.BrowserProvider(window.ethereum);
            const network = await provider.getNetwork();
            setNetwork(network);
            
            // Update balance for new network
            if (account) {
                const balance = await provider.getBalance(account);
                setBalance(ethers.formatEther(balance));
            }
        } catch (error) {
            console.error("Error switching network:", error);
            if (error.code === 4902) {
                // Network not added to MetaMask
                try {
                    const networkConfig = {
                        1: {
                            chainName: "Ethereum Mainnet",
                            rpcUrls: ["https://mainnet.infura.io/v3/YOUR_PROJECT_ID"],
                            blockExplorerUrls: ["https://etherscan.io"],
                        },
                        11155111: {
                            chainName: "Sepolia Testnet",
                            rpcUrls: ["https://sepolia.infura.io/v3/YOUR_PROJECT_ID"],
                            blockExplorerUrls: ["https://sepolia.etherscan.io"],
                        },
                    };

                    const config = networkConfig[chainId];
                    if (!config) {
                        throw new Error(`Unsupported network with chain ID: ${chainId}`);
                    }

                    await window.ethereum.request({
                        method: "wallet_addEthereumChain",
                        params: [{
                            chainId: `0x${chainId.toString(16)}`,
                            chainName: config.chainName,
                            nativeCurrency: {
                                name: "ETH",
                                symbol: "ETH",
                                decimals: 18,
                            },
                            rpcUrls: config.rpcUrls,
                            blockExplorerUrls: config.blockExplorerUrls,
                        }],
                    });
                } catch (addError) {
                    setError("Failed to add network to MetaMask. Please configure your RPC URLs.");
                }
            } else {
                setError("Failed to switch network");
            }
        }
    };

    // Send payment transaction
    const sendPayment = async (toAddress, amount, paymentType = "job_posting") => {
        try {
            if (!signer || !isConnected) {
                throw new Error("Wallet not connected");
            }

            // Get payment request from backend
            const response = await apiClient.get(
                `${API_ENDPOINTS.PAYMENTS.REQUEST}?paymentType=${paymentType}&network=sepolia`
            );

            const paymentRequest = response.data.data;
            const paymentAmount = ethers.parseEther(paymentRequest.amount);

            // Create transaction
            const tx = {
                to: paymentRequest.toAddress,
                value: paymentAmount,
            };

            // Send transaction
            const transaction = await signer.sendTransaction(tx);
            
            // Wait for transaction to be mined
            const receipt = await transaction.wait();

            return {
                success: true,
                transactionHash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
            };

        } catch (error) {
            console.error("Error sending payment:", error);
            throw error;
        }
    };

    // Verify payment with backend
    const verifyPayment = async (transactionHash, amount, paymentType, jobId = null) => {
        try {
            const response = await apiClient.post(
                API_ENDPOINTS.PAYMENTS.VERIFY,
                {
                    transactionHash,
                    fromAddress: account,
                    amount,
                    paymentType,
                    network: "sepolia",
                    jobId,
                }
            );

            return response.data;
        } catch (error) {
            console.error("Error verifying payment:", error);
            throw error;
        }
    };

    // Get payment status
    const getPaymentStatus = async (transactionHash) => {
        try {
            const response = await apiClient.get(
                API_ENDPOINTS.PAYMENTS.STATUS(transactionHash)
            );

            return response.data;
        } catch (error) {
            console.error("Error getting payment status:", error);
            throw error;
        }
    };

    // Get user's payment history
    const getPaymentHistory = async () => {
        try {
            const response = await apiClient.get(
                API_ENDPOINTS.PAYMENTS.HISTORY
            );

            return response.data;
        } catch (error) {
            console.error("Error getting payment history:", error);
            throw error;
        }
    };

    // Check if user has paid for a specific job
    const checkJobPaymentStatus = async (jobId) => {
        try {
            const response = await apiClient.get(
                API_ENDPOINTS.PAYMENTS.JOB_STATUS(jobId)
            );

            return response.data;
        } catch (error) {
            console.error("Error checking job payment status:", error);
            throw error;
        }
    };

    // Initialize wallet connection on component mount
    useEffect(() => {
        checkIfWalletIsConnected();

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
                window.ethereum.removeListener("chainChanged", handleChainChanged);
            }
        };
    }, []);

    const value = {
        account,
        provider,
        signer,
        isConnected,
        isConnecting,
        network,
        balance,
        error,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        sendPayment,
        verifyPayment,
        getPaymentStatus,
        getPaymentHistory,
        checkJobPaymentStatus,
    };

    return (
        <Web3Context.Provider value={value}>
            {children}
        </Web3Context.Provider>
    );
};

const useWeb3 = () => {
    const context = useContext(Web3Context);
    if (!context) {
        throw new Error("useWeb3 must be used within a Web3Provider");
    }
    return context;
};

export { Web3Provider, useWeb3 }; 