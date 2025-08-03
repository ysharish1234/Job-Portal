const { ethers } = require("ethers");
const PaymentModel = require("../Model/PaymentModel");

// Validate required environment variables
const validateEnvironment = () => {
    const requiredVars = ['ADMIN_WALLET_ADDRESS'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        console.warn(`Warning: Missing environment variables: ${missingVars.join(', ')}`);
    }
};

// Network configurations
const NETWORKS = {
    ethereum: {
        name: "Ethereum Mainnet",
        rpcUrl: process.env.ETHEREUM_RPC_URL || "https://mainnet.infura.io/v3/YOUR_PROJECT_ID",
        chainId: 1,
        blockExplorer: "https://etherscan.io",
    },
    polygon: {
        name: "Polygon Mainnet",
        rpcUrl: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
        chainId: 137,
        blockExplorer: "https://polygonscan.com",
    },
    sepolia: {
        name: "Sepolia Testnet",
        rpcUrl: process.env.SEPOLIA_RPC_URL || "https://sepolia.infura.io/v3/YOUR_PROJECT_ID",
        chainId: 11155111,
        blockExplorer: "https://sepolia.etherscan.io",
    },
    mumbai: {
        name: "Mumbai Testnet",
        rpcUrl: process.env.MUMBAI_RPC_URL || "https://rpc-mumbai.maticvigil.com",
        chainId: 80001,
        blockExplorer: "https://mumbai.polygonscan.com",
    },
};

// Platform fee configuration
const PLATFORM_FEES = {
    job_posting: ethers.parseEther("0.001"), // 0.001 ETH
    premium_subscription: ethers.parseEther("0.005"), // 0.005 ETH
    featured_listing: ethers.parseEther("0.01"), // 0.01 ETH
};

// Admin wallet address (should be set in environment variables)
const ADMIN_WALLET_ADDRESS = process.env.ADMIN_WALLET_ADDRESS || "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"; // Default test address

/**
 * Get provider for specified network
 */
const getProvider = (network = "sepolia") => {
    const networkConfig = NETWORKS[network];
    if (!networkConfig) {
        throw new Error(`Unsupported network: ${network}`);
    }
    
    // Check if RPC URL contains placeholder
    if (networkConfig.rpcUrl.includes("YOUR_PROJECT_ID")) {
        throw new Error(`RPC URL not configured for ${network}. Please set ${network.toUpperCase()}_RPC_URL environment variable.`);
    }
    
    return new ethers.JsonRpcProvider(networkConfig.rpcUrl);
};

/**
 * Verify transaction on blockchain
 */
const verifyTransaction = async (transactionHash, network = "sepolia") => {
    try {
        const provider = getProvider(network);
        const tx = await provider.getTransaction(transactionHash);
        
        if (!tx) {
            throw new Error("Transaction not found");
        }

        const receipt = await provider.getTransactionReceipt(transactionHash);
        
        return {
            success: receipt.status === 1,
            blockNumber: receipt.blockNumber,
            gasUsed: receipt.gasUsed.toString(),
            gasPrice: tx.gasPrice.toString(),
            from: tx.from,
            to: tx.to,
            value: tx.value.toString(),
            status: receipt.status === 1 ? "confirmed" : "failed",
        };
    } catch (error) {
        console.error("Error verifying transaction:", error);
        throw error;
    }
};

/**
 * Check if payment amount is correct
 */
const validatePaymentAmount = (amount, paymentType) => {
    const expectedAmount = PLATFORM_FEES[paymentType];
    const receivedAmount = ethers.parseEther(amount);
    
    return {
        isValid: receivedAmount >= expectedAmount,
        expected: ethers.formatEther(expectedAmount),
        received: amount,
        difference: ethers.formatEther(receivedAmount - expectedAmount),
    };
};

/**
 * Verify payment and update database
 */
const processPayment = async (paymentData) => {
    try {
        const {
            transactionHash,
            fromAddress,
            amount,
            paymentType = "job_posting",
            network = "sepolia",
            jobId,
            userId,
        } = paymentData;

        // Verify transaction on blockchain
        const txVerification = await verifyTransaction(transactionHash, network);
        
        if (!txVerification.success) {
            throw new Error("Transaction failed on blockchain");
        }

        // Validate payment amount
        const amountValidation = validatePaymentAmount(amount, paymentType);
        if (!amountValidation.isValid) {
            throw new Error(`Insufficient payment amount. Expected: ${amountValidation.expected} ETH, Received: ${amountValidation.received} ETH`);
        }

        // Verify sender address
        if (txVerification.from.toLowerCase() !== fromAddress.toLowerCase()) {
            throw new Error("Sender address mismatch");
        }

        // Verify recipient address (admin wallet)
        if (!ADMIN_WALLET_ADDRESS) {
            throw new Error("Admin wallet address not configured");
        }
        if (txVerification.to.toLowerCase() !== ADMIN_WALLET_ADDRESS.toLowerCase()) {
            throw new Error("Invalid recipient address");
        }

        // Create or update payment record
        const paymentRecord = await PaymentModel.findOneAndUpdate(
            { transactionHash },
            {
                userId,
                jobId,
                amount,
                transactionHash,
                fromAddress,
                toAddress: ADMIN_WALLET_ADDRESS,
                network,
                status: "confirmed",
                blockNumber: txVerification.blockNumber,
                gasUsed: txVerification.gasUsed,
                gasPrice: txVerification.gasPrice,
                paymentType,
                metadata: {
                    verification: txVerification,
                    amountValidation,
                },
            },
            { upsert: true, new: true }
        );

        return {
            success: true,
            payment: paymentRecord,
            verification: txVerification,
        };
    } catch (error) {
        console.error("Error processing payment:", error);
        throw error;
    }
};

/**
 * Get payment status
 */
const getPaymentStatus = async (transactionHash) => {
    try {
        const payment = await PaymentModel.findOne({ transactionHash });
        if (!payment) {
            return { status: "not_found" };
        }
        return { status: payment.status, payment };
    } catch (error) {
        console.error("Error getting payment status:", error);
        throw error;
    }
};

/**
 * Get user's payment history
 */
const getUserPayments = async (userId) => {
    try {
        const payments = await PaymentModel.find({ userId })
            .populate("jobId", "company position")
            .sort({ createdAt: -1 });
        return payments;
    } catch (error) {
        console.error("Error getting user payments:", error);
        throw error;
    }
};

/**
 * Generate payment request data for frontend
 */
const generatePaymentRequest = (paymentType, network = "sepolia") => {
    const amount = PLATFORM_FEES[paymentType];
    const networkConfig = NETWORKS[network];
    
    return {
        amount: ethers.formatEther(amount),
        currency: "ETH",
        toAddress: ADMIN_WALLET_ADDRESS,
        network: networkConfig.name,
        chainId: networkConfig.chainId,
        blockExplorer: networkConfig.blockExplorer,
        paymentType,
    };
};

module.exports = {
    getProvider,
    verifyTransaction,
    validatePaymentAmount,
    processPayment,
    getPaymentStatus,
    getUserPayments,
    generatePaymentRequest,
    PLATFORM_FEES,
    NETWORKS,
    ADMIN_WALLET_ADDRESS,
    validateEnvironment,
}; 