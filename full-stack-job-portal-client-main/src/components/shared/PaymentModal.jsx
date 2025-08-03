import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useWeb3 } from "../../context/Web3Context";
import { FaEthereum, FaCheckCircle, FaTimesCircle, FaSpinner } from "react-icons/fa";
import { MdPayment, MdReceipt } from "react-icons/md";
import Swal from "sweetalert2";

const PaymentModal = ({ isOpen, onClose, onSuccess, jobData = null, paymentType = "job_posting" }) => {
    const {
        isConnected,
        account,
        balance,
        sendPayment,
        verifyPayment,
        getPaymentStatus,
    } = useWeb3();

    const [paymentStep, setPaymentStep] = useState("details"); // details, processing, success, error
    const [transactionHash, setTransactionHash] = useState("");
    const [paymentAmount, setPaymentAmount] = useState("0.001");
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState("");

    const paymentFees = {
        job_posting: "0.001",
        premium_subscription: "0.005",
        featured_listing: "0.01",
    };

    useEffect(() => {
        if (paymentType && paymentFees[paymentType]) {
            setPaymentAmount(paymentFees[paymentType]);
        }
    }, [paymentType]);

    const handlePayment = async () => {
        if (!isConnected) {
            setError("Please connect your wallet first");
            return;
        }

        if (parseFloat(balance) < parseFloat(paymentAmount)) {
            setError("Insufficient balance in your wallet");
            return;
        }

        setIsProcessing(true);
        setError("");
        setPaymentStep("processing");

        try {
            // Send payment transaction
            const paymentResult = await sendPayment(
                null, // toAddress will be fetched from backend
                paymentAmount,
                paymentType
            );

            setTransactionHash(paymentResult.transactionHash);

            // Verify payment with backend
            const verificationResult = await verifyPayment(
                paymentResult.transactionHash,
                paymentAmount,
                paymentType,
                jobData?._id
            );

            if (verificationResult.status) {
                setPaymentStep("success");
                onSuccess?.(verificationResult);
                
                Swal.fire({
                    icon: "success",
                    title: "Payment Successful!",
                    text: "Your payment has been verified and processed successfully.",
                });
            } else {
                throw new Error(verificationResult.message || "Payment verification failed");
            }

        } catch (error) {
            console.error("Payment error:", error);
            setError(error.message);
            setPaymentStep("error");
            
            Swal.fire({
                icon: "error",
                title: "Payment Failed",
                text: error.message,
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const checkTransactionStatus = async () => {
        if (!transactionHash) return;

        try {
            const status = await getPaymentStatus(transactionHash);
            // Transaction status checked successfully
        } catch (error) {
            console.error("Error checking transaction status:", error);
        }
    };

    const openExplorer = () => {
        if (transactionHash) {
            const explorerUrl = `https://sepolia.etherscan.io/tx/${transactionHash}`;
            window.open(explorerUrl, "_blank");
        }
    };

    const formatAddress = (address) => {
        if (!address) return "";
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    if (!isOpen) return null;

    return (
        <ModalOverlay onClick={onClose}>
            <ModalContent onClick={(e) => e.stopPropagation()}>
                <ModalHeader>
                    <h2>
                        <MdPayment />
                        Blockchain Payment
                    </h2>
                    <button className="close-btn" onClick={onClose}>
                        <FaTimesCircle />
                    </button>
                </ModalHeader>

                <ModalBody>
                    {paymentStep === "details" && (
                        <PaymentDetails>
                            <div className="payment-info">
                                <h3>Payment Details</h3>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <span>Payment Type:</span>
                                        <span className="value">{paymentType.replace("_", " ").toUpperCase()}</span>
                                    </div>
                                    <div className="info-item">
                                        <span>Amount:</span>
                                        <span className="value amount">
                                            <FaEthereum />
                                            {paymentAmount} ETH
                                        </span>
                                    </div>
                                    <div className="info-item">
                                        <span>Network:</span>
                                        <span className="value">Sepolia Testnet</span>
                                    </div>
                                    {jobData && (
                                        <div className="info-item">
                                            <span>Job:</span>
                                            <span className="value">{jobData.position} at {jobData.company}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="wallet-info">
                                <h3>Wallet Information</h3>
                                <div className="wallet-details">
                                    <div className="wallet-item">
                                        <span>Connected Address:</span>
                                        <span className="address">{formatAddress(account)}</span>
                                    </div>
                                    <div className="wallet-item">
                                        <span>Balance:</span>
                                        <span className="balance">
                                            <FaEthereum />
                                            {parseFloat(balance).toFixed(4)} ETH
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {error && <div className="error-message">{error}</div>}

                            <div className="payment-actions">
                                <button
                                    className="pay-btn"
                                    onClick={handlePayment}
                                    disabled={!isConnected || isProcessing}
                                >
                                    {isProcessing ? (
                                        <>
                                            <FaSpinner className="spinner" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <MdPayment />
                                            Pay {paymentAmount} ETH
                                        </>
                                    )}
                                </button>
                                <button className="cancel-btn" onClick={onClose}>
                                    Cancel
                                </button>
                            </div>
                        </PaymentDetails>
                    )}

                    {paymentStep === "processing" && (
                        <ProcessingStep>
                            <div className="processing-content">
                                <FaSpinner className="spinner large" />
                                <h3>Processing Payment</h3>
                                <p>Please wait while we process your blockchain transaction...</p>
                                {transactionHash && (
                                    <div className="transaction-info">
                                        <span>Transaction Hash:</span>
                                        <span className="hash">{formatAddress(transactionHash)}</span>
                                        <button onClick={openExplorer} className="explorer-btn">
                                            View on Explorer
                                        </button>
                                    </div>
                                )}
                            </div>
                        </ProcessingStep>
                    )}

                    {paymentStep === "success" && (
                        <SuccessStep>
                            <div className="success-content">
                                <FaCheckCircle className="success-icon" />
                                <h3>Payment Successful!</h3>
                                <p>Your payment has been verified and processed successfully.</p>
                                
                                <div className="transaction-details">
                                    <h4>Transaction Details</h4>
                                    <div className="detail-item">
                                        <span>Transaction Hash:</span>
                                        <span className="hash">{formatAddress(transactionHash)}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span>Amount:</span>
                                        <span className="amount">
                                            <FaEthereum />
                                            {paymentAmount} ETH
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span>Status:</span>
                                        <span className="status success">Confirmed</span>
                                    </div>
                                </div>

                                <div className="success-actions">
                                    <button onClick={openExplorer} className="explorer-btn">
                                        <MdReceipt />
                                        View on Explorer
                                    </button>
                                    <button onClick={onClose} className="close-btn">
                                        Close
                                    </button>
                                </div>
                            </div>
                        </SuccessStep>
                    )}

                    {paymentStep === "error" && (
                        <ErrorStep>
                            <div className="error-content">
                                <FaTimesCircle className="error-icon" />
                                <h3>Payment Failed</h3>
                                <p>{error}</p>
                                
                                {transactionHash && (
                                    <div className="transaction-info">
                                        <span>Transaction Hash:</span>
                                        <span className="hash">{formatAddress(transactionHash)}</span>
                                        <button onClick={openExplorer} className="explorer-btn">
                                            View on Explorer
                                        </button>
                                    </div>
                                )}

                                <div className="error-actions">
                                    <button onClick={() => setPaymentStep("details")} className="retry-btn">
                                        Try Again
                                    </button>
                                    <button onClick={onClose} className="close-btn">
                                        Close
                                    </button>
                                </div>
                            </div>
                        </ErrorStep>
                    )}
                </ModalBody>
            </ModalContent>
        </ModalOverlay>
    );
};

const ModalOverlay = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
`;

const ModalContent = styled.div`
    background: white;
    border-radius: 16px;
    max-width: 500px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

const ModalHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px;
    border-bottom: 1px solid #e1e5e9;

    h2 {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 20px;
        color: #333;
    }

    .close-btn {
        background: none;
        border: none;
        color: #666;
        cursor: pointer;
        padding: 8px;
        border-radius: 8px;
        transition: all 0.2s ease;

        &:hover {
            background: #f5f5f5;
            color: #333;
        }
    }
`;

const ModalBody = styled.div`
    padding: 24px;
`;

const PaymentDetails = styled.div`
    .payment-info, .wallet-info {
        margin-bottom: 24px;

        h3 {
            margin: 0 0 16px 0;
            font-size: 16px;
            color: #333;
        }

        .info-grid, .wallet-details {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .info-item, .wallet-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 8px;

            span:first-child {
                font-weight: 600;
                color: #666;
            }

            .value, .address, .balance {
                font-weight: 600;
                color: #333;
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .amount {
                color: #0066cc;
            }
        }
    }

    .error-message {
        background: #fff5f5;
        color: #dc2626;
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 16px;
        font-size: 14px;
    }

    .payment-actions {
        display: flex;
        gap: 12px;

        .pay-btn, .cancel-btn {
            flex: 1;
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        .pay-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            }

            &:disabled {
                opacity: 0.6;
                cursor: not-allowed;
            }

            .spinner {
                animation: spin 1s linear infinite;
            }
        }

        .cancel-btn {
            background: #f1f3f4;
            color: #666;

            &:hover {
                background: #e8eaed;
                color: #333;
            }
        }
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;

const ProcessingStep = styled.div`
    text-align: center;
    padding: 40px 20px;

    .processing-content {
        .spinner.large {
            font-size: 48px;
            color: #667eea;
            margin-bottom: 16px;
            animation: spin 1s linear infinite;
        }

        h3 {
            margin: 0 0 12px 0;
            color: #333;
        }

        p {
            color: #666;
            margin-bottom: 24px;
        }

        .transaction-info {
            background: #f8f9fa;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;

            span {
                display: block;
                margin-bottom: 8px;
                font-weight: 600;
                color: #666;
            }

            .hash {
                font-family: 'Courier New', monospace;
                color: #333;
                margin-bottom: 12px;
            }

            .explorer-btn {
                background: #0066cc;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;

                &:hover {
                    background: #0052a3;
                }
            }
        }
    }
`;

const SuccessStep = styled.div`
    text-align: center;
    padding: 40px 20px;

    .success-content {
        .success-icon {
            font-size: 64px;
            color: #10b981;
            margin-bottom: 16px;
        }

        h3 {
            margin: 0 0 12px 0;
            color: #333;
        }

        p {
            color: #666;
            margin-bottom: 32px;
        }

        .transaction-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 24px;
            text-align: left;

            h4 {
                margin: 0 0 16px 0;
                color: #333;
                text-align: center;
            }

            .detail-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;

                &:last-child {
                    margin-bottom: 0;
                }

                span:first-child {
                    font-weight: 600;
                    color: #666;
                }

                .hash {
                    font-family: 'Courier New', monospace;
                    color: #333;
                }

                .amount {
                    color: #0066cc;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .status.success {
                    color: #10b981;
                    font-weight: 600;
                }
            }
        }

        .success-actions {
            display: flex;
            gap: 12px;

            .explorer-btn, .close-btn {
                flex: 1;
                padding: 12px 24px;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
            }

            .explorer-btn {
                background: #0066cc;
                color: white;

                &:hover {
                    background: #0052a3;
                }
            }

            .close-btn {
                background: #f1f3f4;
                color: #666;

                &:hover {
                    background: #e8eaed;
                    color: #333;
                }
            }
        }
    }
`;

const ErrorStep = styled.div`
    text-align: center;
    padding: 40px 20px;

    .error-content {
        .error-icon {
            font-size: 64px;
            color: #dc2626;
            margin-bottom: 16px;
        }

        h3 {
            margin: 0 0 12px 0;
            color: #333;
        }

        p {
            color: #666;
            margin-bottom: 24px;
        }

        .transaction-info {
            background: #fff5f5;
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 24px;

            span {
                display: block;
                margin-bottom: 8px;
                font-weight: 600;
                color: #666;
            }

            .hash {
                font-family: 'Courier New', monospace;
                color: #333;
                margin-bottom: 12px;
            }

            .explorer-btn {
                background: #dc2626;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;

                &:hover {
                    background: #b91c1c;
                }
            }
        }

        .error-actions {
            display: flex;
            gap: 12px;

            .retry-btn, .close-btn {
                flex: 1;
                padding: 12px 24px;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            .retry-btn {
                background: #0066cc;
                color: white;

                &:hover {
                    background: #0052a3;
                }
            }

            .close-btn {
                background: #f1f3f4;
                color: #666;

                &:hover {
                    background: #e8eaed;
                    color: #333;
                }
            }
        }
    }
`;

export default PaymentModal; 