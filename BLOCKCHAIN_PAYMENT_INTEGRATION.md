# 🔗 Blockchain Payment Integration

This document outlines the blockchain payment integration implemented in the Job Portal application, enabling secure cryptocurrency payments for job postings and premium features.

## 🏗️ Architecture Overview

The blockchain payment system consists of:

- **Frontend**: React components for wallet connection and payment processing
- **Backend**: Node.js/Express API for payment verification and transaction management
- **Blockchain**: Ethereum/Sepolia testnet integration using ethers.js
- **Database**: MongoDB for storing payment records and transaction history
- **Smart Contract**: Optional Solidity contract for on-chain payment verification

## 🚀 Features

### ✅ Implemented Features

1. **MetaMask Wallet Integration**
   - Connect/disconnect wallet functionality
   - Account balance display
   - Network switching (Sepolia testnet)
   - Transaction signing

2. **Payment Processing**
   - Job posting fees (0.001 ETH)
   - Premium subscription fees (0.005 ETH)
   - Featured listing fees (0.01 ETH)
   - Real-time transaction verification

3. **Payment Verification**
   - On-chain transaction verification
   - Payment amount validation
   - Sender/recipient address verification
   - Transaction status tracking

4. **User Interface**
   - Wallet connection component
   - Payment modal with step-by-step process
   - Transaction status indicators
   - Payment history tracking

## 📋 Prerequisites

### Environment Variables

Add the following environment variables to your `.env` file:

```env
# Blockchain Configuration
ADMIN_WALLET_ADDRESS=0xYourAdminWalletAddress
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
COOKIE_SECRET=your_cookie_secret

# Database
DB_STRING=your_mongodb_connection_string
```

### Dependencies

#### Backend Dependencies
```json
{
  "ethers": "^6.8.1",
  "web3": "^4.2.2",
  "crypto-js": "^4.2.0"
}
```

#### Frontend Dependencies
```json
{
  "ethers": "^6.8.1",
  "wagmi": "^1.4.7",
  "viem": "^1.19.9",
  "@wagmi/core": "^1.4.7"
}
```

## 🔧 Installation & Setup

### 1. Install Dependencies

```bash
# Backend
cd full-stack-job-portal-server-main
npm install

# Frontend
cd full-stack-job-portal-client-main
npm install
```

### 2. Configure Environment Variables

Set up your environment variables as specified in the Prerequisites section.

### 3. Deploy Smart Contract (Optional)

```bash
# Using Hardhat
npx hardhat compile
npx hardhat deploy --network sepolia

# Or using Remix IDE
# 1. Open Remix IDE
# 2. Create new file: JobPortalPayment.sol
# 3. Copy the smart contract code
# 4. Compile and deploy to Sepolia testnet
```

### 4. Update Admin Wallet Address

After deploying the smart contract, update the `ADMIN_WALLET_ADDRESS` in your environment variables.

## 📡 API Endpoints

### Payment Endpoints

#### 1. Generate Payment Request
```http
GET /api/v1/payments/request?paymentType=job_posting&network=sepolia
```

**Response:**
```json
{
  "status": true,
  "data": {
    "amount": "0.001",
    "currency": "ETH",
    "toAddress": "0xAdminWalletAddress",
    "network": "Sepolia Testnet",
    "chainId": 11155111,
    "blockExplorer": "https://sepolia.etherscan.io",
    "paymentType": "job_posting"
  }
}
```

#### 2. Verify Payment
```http
POST /api/v1/payments/verify
Content-Type: application/json

{
  "transactionHash": "0x...",
  "fromAddress": "0x...",
  "amount": "0.001",
  "paymentType": "job_posting",
  "network": "sepolia",
  "jobId": "job_id_here"
}
```

#### 3. Get Payment Status
```http
GET /api/v1/payments/status/:transactionHash
```

#### 4. Get User Payment History
```http
GET /api/v1/payments/history
```

#### 5. Check Job Payment Status
```http
GET /api/v1/payments/job/:jobId
```

#### 6. Get Available Networks
```http
GET /api/v1/payments/networks
```

#### 7. Get Platform Fees
```http
GET /api/v1/payments/fees
```

#### 8. Get Payment Statistics (Admin Only)
```http
GET /api/v1/payments/stats
```

## 🎯 Usage Examples

### Frontend Integration

#### 1. Wallet Connection
```jsx
import { useWeb3 } from '../context/Web3Context';
import WalletConnect from '../components/shared/WalletConnect';

function App() {
  const { isConnected, account, balance } = useWeb3();
  
  return (
    <div>
      <WalletConnect />
      {isConnected && (
        <div>
          <p>Connected: {account}</p>
          <p>Balance: {balance} ETH</p>
        </div>
      )}
    </div>
  );
}
```

#### 2. Payment Processing
```jsx
import { useWeb3 } from '../context/Web3Context';
import PaymentModal from '../components/shared/PaymentModal';

function JobPosting() {
  const { sendPayment, verifyPayment } = useWeb3();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  const handleJobPost = async (jobData) => {
    setShowPaymentModal(true);
  };
  
  const handlePaymentSuccess = async (paymentResult) => {
    // Post job after successful payment
    await postJob(jobData);
  };
  
  return (
    <div>
      <form onSubmit={handleJobPost}>
        {/* Job form fields */}
        <button type="submit">Post Job (0.001 ETH)</button>
      </form>
      
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        jobData={jobData}
        paymentType="job_posting"
      />
    </div>
  );
}
```

### Backend Integration

#### 1. Payment Verification
```javascript
const { processPayment } = require('../Utils/BlockchainUtils');

const verifyPayment = async (req, res) => {
  try {
    const paymentResult = await processPayment({
      transactionHash: req.body.transactionHash,
      fromAddress: req.body.fromAddress,
      amount: req.body.amount,
      paymentType: req.body.paymentType,
      network: req.body.network,
      jobId: req.body.jobId,
      userId: req.user._id,
    });
    
    res.status(200).json({
      status: true,
      message: "Payment verified successfully",
      data: paymentResult,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};
```

## 🔒 Security Features

### 1. Transaction Verification
- On-chain transaction verification
- Payment amount validation
- Sender address verification
- Recipient address verification

### 2. Payment Validation
- Minimum payment amount checks
- Network validation
- Transaction status verification
- Duplicate payment prevention

### 3. User Authentication
- JWT-based authentication
- Role-based access control
- Secure cookie handling

## 🧪 Testing

### Test Networks

1. **Sepolia Testnet** (Recommended for development)
   - Chain ID: 11155111
   - RPC URL: https://sepolia.infura.io/v3/YOUR_PROJECT_ID
   - Explorer: https://sepolia.etherscan.io

2. **Mumbai Testnet** (Polygon)
   - Chain ID: 80001
   - RPC URL: https://rpc-mumbai.maticvigil.com
   - Explorer: https://mumbai.polygonscan.com

### Test Transactions

1. **Get Test ETH**
   - Sepolia Faucet: https://sepoliafaucet.com/
   - Mumbai Faucet: https://faucet.polygon.technology/

2. **Test Payment Flow**
   ```javascript
   // 1. Connect wallet
   await connectWallet();
   
   // 2. Send payment
   const result = await sendPayment(null, "0.001", "job_posting");
   
   // 3. Verify payment
   const verification = await verifyPayment(
     result.transactionHash,
     "0.001",
     "job_posting",
     jobId
   );
   ```

## 📊 Monitoring & Analytics

### Payment Statistics
- Total payments processed
- Revenue by payment type
- User payment history
- Transaction success rates

### Blockchain Monitoring
- Transaction confirmation times
- Gas fee tracking
- Network congestion monitoring
- Failed transaction analysis

## 🚨 Error Handling

### Common Errors

1. **Insufficient Balance**
   ```json
   {
     "error": "Insufficient balance in your wallet"
   }
   ```

2. **Transaction Failed**
   ```json
   {
     "error": "Transaction failed on blockchain"
   }
   ```

3. **Invalid Payment Amount**
   ```json
   {
     "error": "Insufficient payment amount. Expected: 0.001 ETH, Received: 0.0005 ETH"
   }
   ```

4. **Network Mismatch**
   ```json
   {
     "error": "Please switch to Sepolia testnet"
   }
   ```

### Error Recovery

1. **Retry Failed Transactions**
   - Implement retry logic for failed payments
   - Provide clear error messages to users
   - Offer alternative payment methods

2. **Transaction Monitoring**
   - Monitor pending transactions
   - Auto-retry failed transactions
   - Notify users of transaction status

## 🔄 Future Enhancements

### Planned Features

1. **Multi-Chain Support**
   - Polygon mainnet integration
   - BSC (Binance Smart Chain) support
   - Layer 2 solutions (Optimism, Arbitrum)

2. **Advanced Payment Features**
   - Recurring payments
   - Payment plans
   - Refund mechanisms
   - Dispute resolution

3. **Smart Contract Enhancements**
   - Automated payment verification
   - Escrow functionality
   - Multi-signature wallets
   - Payment splitting

4. **Analytics & Reporting**
   - Real-time payment dashboards
   - Revenue analytics
   - User behavior tracking
   - Performance metrics

## 📞 Support

For technical support or questions about the blockchain payment integration:

1. **Documentation**: Check this README and inline code comments
2. **Issues**: Create an issue in the repository
3. **Discussions**: Use GitHub Discussions for questions

## 📄 License

This blockchain payment integration is part of the Job Portal project and follows the same license terms.

---

**Note**: This integration is designed for educational and demonstration purposes. For production use, ensure proper security audits and compliance with relevant regulations. 