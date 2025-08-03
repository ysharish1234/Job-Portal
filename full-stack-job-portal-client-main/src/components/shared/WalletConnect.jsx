import React, { useState } from "react";
import styled from "styled-components";
import { useWeb3 } from "../../context/Web3Context";
import { FaWallet, FaCopy, FaExternalLinkAlt } from "react-icons/fa";
import { MdAccountBalanceWallet } from "react-icons/md";
import Swal from "sweetalert2";

const WalletConnect = () => {
    const {
        account,
        isConnected,
        isConnecting,
        balance,
        network,
        error,
        connectWallet,
        disconnectWallet,
        switchNetwork,
    } = useWeb3();

    const [showDropdown, setShowDropdown] = useState(false);

    const handleConnect = async () => {
        try {
            await connectWallet();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Connection Failed",
                text: error.message,
            });
        }
    };

    const handleDisconnect = () => {
        disconnectWallet();
        setShowDropdown(false);
        Swal.fire({
            icon: "success",
            title: "Wallet Disconnected",
            text: "Your wallet has been disconnected successfully.",
        });
    };

    const copyAddress = async () => {
        try {
            await navigator.clipboard.writeText(account);
            Swal.fire({
                icon: "success",
                title: "Address Copied!",
                text: "Wallet address copied to clipboard",
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Failed to copy address:", error);
        }
    };

    const openExplorer = () => {
        if (network && account) {
            const explorerUrl = network.name === "Sepolia" 
                ? `https://sepolia.etherscan.io/address/${account}`
                : `https://etherscan.io/address/${account}`;
            window.open(explorerUrl, "_blank");
        }
    };

    const switchToSepolia = async () => {
        try {
            await switchNetwork(11155111); // Sepolia chain ID
            setShowDropdown(false);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Network Switch Failed",
                text: error.message,
            });
        }
    };

    const formatAddress = (address) => {
        if (!address) return "";
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const formatBalance = (balance) => {
        const num = parseFloat(balance);
        if (num < 0.001) {
            return num.toFixed(6);
        }
        return num.toFixed(4);
    };

    if (isConnecting) {
        return (
            <Wrapper>
                <button className="connect-btn loading" disabled>
                    <div className="spinner"></div>
                    Connecting...
                </button>
            </Wrapper>
        );
    }

    if (!isConnected) {
        return (
            <Wrapper>
                <button className="connect-btn" onClick={handleConnect}>
                    <FaWallet />
                    Connect Wallet
                </button>
                {error && <div className="error-message">{error}</div>}
            </Wrapper>
        );
    }

    return (
        <Wrapper>
            <div className="wallet-container">
                <button
                    className="wallet-btn"
                    onClick={() => setShowDropdown(!showDropdown)}
                >
                    <MdAccountBalanceWallet />
                    <span className="address">{formatAddress(account)}</span>
                    <span className="balance">{formatBalance(balance)} ETH</span>
                </button>

                {showDropdown && (
                    <div className="dropdown">
                        <div className="dropdown-header">
                            <h4>Wallet Connected</h4>
                            <span className="network-badge">
                                {network?.name || "Unknown Network"}
                            </span>
                        </div>

                        <div className="account-info">
                            <div className="info-row">
                                <span>Address:</span>
                                <div className="address-container">
                                    <span>{formatAddress(account)}</span>
                                    <button onClick={copyAddress} className="icon-btn">
                                        <FaCopy />
                                    </button>
                                    <button onClick={openExplorer} className="icon-btn">
                                        <FaExternalLinkAlt />
                                    </button>
                                </div>
                            </div>
                            <div className="info-row">
                                <span>Balance:</span>
                                <span className="balance-text">
                                    {formatBalance(balance)} ETH
                                </span>
                            </div>
                        </div>

                        <div className="dropdown-actions">
                            {network?.chainId !== 11155111 && (
                                <button
                                    className="action-btn switch-network"
                                    onClick={switchToSepolia}
                                >
                                    Switch to Sepolia
                                </button>
                            )}
                            <button
                                className="action-btn disconnect"
                                onClick={handleDisconnect}
                            >
                                Disconnect
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </Wrapper>
    );
};

const Wrapper = styled.div`
    position: relative;

    .connect-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 14px;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        &.loading {
            opacity: 0.7;
            cursor: not-allowed;
        }

        .spinner {
            width: 16px;
            height: 16px;
            border: 2px solid transparent;
            border-top: 2px solid white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    }

    .wallet-container {
        position: relative;
    }

    .wallet-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 14px;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(79, 172, 254, 0.4);
        }

        .address {
            font-family: 'Courier New', monospace;
            font-size: 13px;
        }

        .balance {
            background: rgba(255, 255, 255, 0.2);
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
    }

    .dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        margin-top: 8px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        border: 1px solid #e1e5e9;
        min-width: 280px;
        z-index: 1000;
        overflow: hidden;

        .dropdown-header {
            padding: 16px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;

            h4 {
                margin: 0 0 8px 0;
                font-size: 16px;
            }

            .network-badge {
                background: rgba(255, 255, 255, 0.2);
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 12px;
                font-weight: 500;
            }
        }

        .account-info {
            padding: 16px;

            .info-row {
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
                    font-size: 14px;
                }

                .address-container {
                    display: flex;
                    align-items: center;
                    gap: 4px;

                    span {
                        font-family: 'Courier New', monospace;
                        font-size: 13px;
                        color: #333;
                    }

                    .icon-btn {
                        background: none;
                        border: none;
                        color: #666;
                        cursor: pointer;
                        padding: 4px;
                        border-radius: 4px;
                        transition: all 0.2s ease;

                        &:hover {
                            background: #f5f5f5;
                            color: #333;
                        }
                    }
                }

                .balance-text {
                    font-weight: 600;
                    color: #333;
                    font-size: 14px;
                }
            }
        }

        .dropdown-actions {
            padding: 16px;
            border-top: 1px solid #e1e5e9;
            display: flex;
            flex-direction: column;
            gap: 8px;

            .action-btn {
                padding: 10px 16px;
                border: none;
                border-radius: 6px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
                font-size: 14px;

                &.switch-network {
                    background: #f0f8ff;
                    color: #0066cc;
                    border: 1px solid #0066cc;

                    &:hover {
                        background: #0066cc;
                        color: white;
                    }
                }

                &.disconnect {
                    background: #fff5f5;
                    color: #dc2626;
                    border: 1px solid #dc2626;

                    &:hover {
                        background: #dc2626;
                        color: white;
                    }
                }
            }
        }
    }

    .error-message {
        margin-top: 8px;
        color: #dc2626;
        font-size: 12px;
        text-align: center;
    }

    @media (max-width: 768px) {
        .wallet-btn {
            padding: 8px 12px;
            font-size: 13px;

            .address {
                display: none;
            }
        }

        .dropdown {
            min-width: 260px;
            right: -20px;
        }
    }
`;

export default WalletConnect; 