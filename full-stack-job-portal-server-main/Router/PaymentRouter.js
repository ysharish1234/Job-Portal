const express = require("express");
const PaymentRouter = express.Router();

const {
    authenticateUser,
} = require("./../Middleware/UserAuthenticationMiddleware");

const {
    userAuthorizationHandler,
} = require("./../Middleware/UserAuthorizationMiddleware");

// Controllers
const PaymentController = require("../Controller/PaymentController");

// Payment verification and processing
PaymentRouter.post(
    "/verify",
    authenticateUser,
    PaymentController.verifyPayment
);

// Get payment status
PaymentRouter.get(
    "/status/:transactionHash",
    authenticateUser,
    PaymentController.getPaymentStatus
);

// Get user's payment history
PaymentRouter.get(
    "/history",
    authenticateUser,
    PaymentController.getUserPaymentHistory
);

// Generate payment request for frontend
PaymentRouter.get(
    "/request",
    authenticateUser,
    PaymentController.generatePaymentRequest
);

// Get available networks
PaymentRouter.get(
    "/networks",
    PaymentController.getNetworks
);

// Get platform fees
PaymentRouter.get(
    "/fees",
    PaymentController.getPlatformFees
);

// Check job payment status
PaymentRouter.get(
    "/job/:jobId",
    authenticateUser,
    PaymentController.checkJobPaymentStatus
);

// Get payment statistics (admin only)
PaymentRouter.get(
    "/stats",
    authenticateUser,
    userAuthorizationHandler("admin"),
    PaymentController.getPaymentStats
);

module.exports = PaymentRouter; 