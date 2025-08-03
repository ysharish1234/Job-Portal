# Job Portal Setup Instructions

## Critical Issues Fixed

The following critical errors have been identified and fixed:

### 1. Backend Model Issues
- **Fixed:** Multiple typos "requried" → "required" in JobModel.js
- **Fixed:** Typo "comapny" → "company" in JobController.js
- **Fixed:** Missing ethers import in PaymentController.js

### 2. Frontend Integration Issues
- **Fixed:** Job posting now properly integrates payment verification
- **Fixed:** Payment information is now included in job creation
- **Fixed:** Better error handling in payment flow

### 3. Web3 Integration Issues
- **Fixed:** Network switching now properly updates state
- **Fixed:** Added automatic network addition to MetaMask
- **Fixed:** Better error handling for wallet connections

## Environment Configuration

Create a `.env` file in the server directory with the following variables:

```env
# Database Configuration
DB_STRING=mongodb://localhost:27017/job-portal

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
COOKIE_NAME=job-portal-token
COOKIE_SECRET=your-cookie-secret-here

# Blockchain Configuration
ADMIN_WALLET_ADDRESS=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

## Installation Steps

### Backend Setup
1. Navigate to `full-stack-job-portal-server-main`
2. Install dependencies: `npm install`
3. Create `.env` file with above configuration
4. Start server: `npm run dev`

### Frontend Setup
1. Navigate to `full-stack-job-portal-client-main`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`

## Blockchain Setup

1. **MetaMask Configuration:**
   - Install MetaMask browser extension
   - Add Sepolia testnet network
   - Get test ETH from Sepolia faucet

2. **Infura Setup:**
   - Create account at infura.io
   - Create new project
   - Get project ID and update RPC URLs

3. **Admin Wallet:**
   - Set up admin wallet address in environment
   - Ensure wallet has sufficient balance for testing

## Testing the Application

1. **User Registration/Login:**
   - Register new user account
   - Login with credentials

2. **Wallet Connection:**
   - Click "Connect Wallet" in navbar
   - Approve MetaMask connection
   - Switch to Sepolia network if needed

3. **Job Posting:**
   - Navigate to "Add Job" (requires recruiter role)
   - Fill job details
   - Submit will trigger payment modal
   - Complete blockchain payment
   - Job will be posted after payment verification

4. **Payment Verification:**
   - All payments are verified on-chain
   - Transaction hashes are stored in database
   - Payment status is tracked per job

## Known Limitations

1. **Testnet Only:** Currently configured for Sepolia testnet
2. **Admin Wallet:** Requires manual setup of admin wallet address
3. **Infura Dependency:** Requires Infura project ID for RPC access

## Security Considerations

1. **Environment Variables:** Never commit `.env` files
2. **JWT Secrets:** Use strong, unique secrets
3. **Admin Wallet:** Secure admin wallet private keys
4. **CORS:** Configure CORS properly for production

## Production Deployment

1. **Environment:** Set NODE_ENV=production
2. **Database:** Use production MongoDB instance
3. **Blockchain:** Switch to mainnet networks
4. **SSL:** Enable HTTPS for all endpoints
5. **Monitoring:** Add logging and monitoring 