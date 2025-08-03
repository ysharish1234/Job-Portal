const PaymentModel = require("../Model/PaymentModel");
const JobModel = require("../Model/JobModel");
const createError = require("http-errors");
const { ethers } = require("ethers");
const {
    processPayment,
    getPaymentStatus,
    getUserPayments,
    generatePaymentRequest,
    PLATFORM_FEES,
    NETWORKS,
} = require("../Utils/BlockchainUtils");

/**
 * Verify payment and process job posting
 */
exports.verifyPayment = async (req, res, next) => {
    try {
        const {
            transactionHash,
            fromAddress,
            amount,
            paymentType = "job_posting",
            network = "sepolia",
            jobId,
        } = req.body;

        if (!transactionHash || !fromAddress || !amount) {
            return next(createError(400, "Missing required payment information"));
        }

        // Validate payment type
        if (!["job_posting", "premium_subscription", "featured_listing"].includes(paymentType)) {
            return next(createError(400, "Invalid payment type"));
        }

        // Validate network
        if (!["ethereum", "polygon", "sepolia", "mumbai"].includes(network)) {
            return next(createError(400, "Unsupported network"));
        }

        // Process payment verification
        const paymentResult = await processPayment({
            transactionHash,
            fromAddress,
            amount,
            paymentType,
            network,
            jobId,
            userId: req.user._id,
        });

        // If payment is successful and it's for job posting, update job status
        if (paymentResult.success && paymentType === "job_posting" && jobId) {
            await JobModel.findByIdAndUpdate(jobId, {
                paymentStatus: "paid",
                paymentTransactionHash: transactionHash,
            });
        }

        res.status(200).json({
            status: true,
            message: "Payment verified successfully",
            data: paymentResult,
        });
    } catch (error) {
        console.error("Payment verification error:", error);
        next(createError(500, `Payment verification failed: ${error.message}`));
    }
};

/**
 * Get payment status by transaction hash
 */
exports.getPaymentStatus = async (req, res, next) => {
    try {
        const { transactionHash } = req.params;

        if (!transactionHash) {
            return next(createError(400, "Transaction hash is required"));
        }

        // Validate transaction hash format
        if (!/^0x[a-fA-F0-9]{64}$/.test(transactionHash)) {
            return next(createError(400, "Invalid transaction hash format"));
        }

        const status = await getPaymentStatus(transactionHash);

        res.status(200).json({
            status: true,
            data: status,
        });
    } catch (error) {
        console.error("Error getting payment status:", error);
        next(createError(500, `Error getting payment status: ${error.message}`));
    }
};

/**
 * Get user's payment history
 */
exports.getUserPaymentHistory = async (req, res, next) => {
    try {
        const payments = await getUserPayments(req.user._id);

        res.status(200).json({
            status: true,
            data: payments,
        });
    } catch (error) {
        next(createError(500, `Error getting payment history: ${error.message}`));
    }
};

/**
 * Generate payment request for frontend
 */
exports.generatePaymentRequest = async (req, res, next) => {
    try {
        const { paymentType = "job_posting", network = "sepolia" } = req.query;

        if (!PLATFORM_FEES[paymentType]) {
            return next(createError(400, "Invalid payment type"));
        }

        // Validate network
        if (!["ethereum", "polygon", "sepolia", "mumbai"].includes(network)) {
            return next(createError(400, "Unsupported network"));
        }

        const paymentRequest = generatePaymentRequest(paymentType, network);

        res.status(200).json({
            status: true,
            data: paymentRequest,
        });
    } catch (error) {
        console.error("Error generating payment request:", error);
        next(createError(500, `Error generating payment request: ${error.message}`));
    }
};

/**
 * Get available networks
 */
exports.getNetworks = async (req, res, next) => {
    try {
        const networks = Object.keys(NETWORKS).map(key => ({
            id: key,
            name: NETWORKS[key].name,
            chainId: NETWORKS[key].chainId,
            blockExplorer: NETWORKS[key].blockExplorer,
        }));

        res.status(200).json({
            status: true,
            data: networks,
        });
    } catch (error) {
        next(createError(500, `Error getting networks: ${error.message}`));
    }
};

/**
 * Get platform fees
 */
exports.getPlatformFees = async (req, res, next) => {
    try {
        const fees = Object.keys(PLATFORM_FEES).map(key => ({
            type: key,
            amount: PLATFORM_FEES[key].toString(),
            amountEth: ethers.formatEther(PLATFORM_FEES[key]),
        }));

        res.status(200).json({
            status: true,
            data: fees,
        });
    } catch (error) {
        next(createError(500, `Error getting platform fees: ${error.message}`));
    }
};

/**
 * Check if user has paid for job posting
 */
exports.checkJobPaymentStatus = async (req, res, next) => {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return next(createError(400, "Job ID is required"));
        }

        // Validate job ID format
        if (!/^[0-9a-fA-F]{24}$/.test(jobId)) {
            return next(createError(400, "Invalid job ID format"));
        }

        const payment = await PaymentModel.findOne({
            jobId,
            userId: req.user._id,
            paymentType: "job_posting",
            status: "confirmed",
        });

        res.status(200).json({
            status: true,
            data: {
                hasPaid: !!payment,
                payment: payment || null,
            },
        });
    } catch (error) {
        console.error("Error checking payment status:", error);
        next(createError(500, `Error checking payment status: ${error.message}`));
    }
};

/**
 * Get payment statistics (admin only)
 */
exports.getPaymentStats = async (req, res, next) => {
    try {
        const totalPayments = await PaymentModel.countDocuments({ status: "confirmed" });
        const totalRevenue = await PaymentModel.aggregate([
            { $match: { status: "confirmed" } },
            { $group: { _id: null, total: { $sum: { $toDouble: "$amount" } } } },
        ]);

        const paymentsByType = await PaymentModel.aggregate([
            { $match: { status: "confirmed" } },
            { $group: { _id: "$paymentType", count: { $sum: 1 }, total: { $sum: { $toDouble: "$amount" } } } },
        ]);

        const recentPayments = await PaymentModel.find({ status: "confirmed" })
            .populate("userId", "username email")
            .populate("jobId", "company position")
            .sort({ createdAt: -1 })
            .limit(10);

        res.status(200).json({
            status: true,
            data: {
                totalPayments,
                totalRevenue: totalRevenue[0]?.total || 0,
                paymentsByType,
                recentPayments,
            },
        });
    } catch (error) {
        console.error("Error getting payment stats:", error);
        next(createError(500, `Error getting payment stats: ${error.message}`));
    }
}; 