const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        jobId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: false, // Made optional since not all payment types require a job ID
        },
        amount: {
            type: String,
            required: true,
        },
        currency: {
            type: String,
            default: "ETH",
        },
        transactionHash: {
            type: String,
            required: true,
            unique: true,
        },
        fromAddress: {
            type: String,
            required: true,
        },
        toAddress: {
            type: String,
            required: true,
        },
        network: {
            type: String,
            default: "ethereum",
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "failed"],
            default: "pending",
        },
        blockNumber: {
            type: Number,
        },
        gasUsed: {
            type: String,
        },
        gasPrice: {
            type: String,
        },
        paymentType: {
            type: String,
            enum: ["job_posting", "premium_subscription", "featured_listing"],
            default: "job_posting",
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

// Index for faster queries
PaymentSchema.index({ userId: 1, status: 1 });
PaymentSchema.index({ transactionHash: 1 });
PaymentSchema.index({ jobId: 1 });

const PaymentModel = mongoose.model("Payment", PaymentSchema);
module.exports = PaymentModel; 