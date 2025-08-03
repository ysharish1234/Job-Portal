# 🚀 Deployment Guide - Job Portal with Blockchain Integration

This guide provides step-by-step instructions for deploying the Job Portal application to production with proper configurations and security measures.

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB Atlas** account (or self-hosted MongoDB)
- **Vercel** account (or alternative hosting platform)
- **Infura/Alchemy** account for blockchain RPC endpoints
- **MetaMask** wallet for testing

## 🔧 Environment Configuration

### Backend Environment Variables

Create a `.env` file in the `full-stack-job-portal-server-main` directory:

```env
# Database Configuration
DB_STRING=mongodb+srv://username:password@cluster.mongodb.net/job-portal

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
COOKIE_SECRET=your-cookie-secret-key-here-make-it-long-and-random
COOKIE_NAME=job-portal-token

# Blockchain Configuration
ADMIN_WALLET_ADDRESS=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# Server Configuration
PORT=3000
NODE_ENV=production

# Frontend URL (for CORS)
FRONTEND_URL=https://your-frontend-domain.vercel.app
```

### Frontend Environment Variables

Create a `.env` file in the `full-stack-job-portal-client-main` directory:

```env
# API Configuration
VITE_API_URL=https://your-backend-api.vercel.app
VITE_API_BASE_URL=https://your-backend-api.vercel.app/api/v1

# Environment
NODE_ENV=production
```

## 🚀 Deployment Steps

### 1. Backend Deployment (Vercel)

1. **Prepare the Backend**:
   ```bash
   cd full-stack-job-portal-server-main
   npm install
   ```

2. **Deploy to Vercel**:
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel --prod
   ```

3. **Set Environment Variables in Vercel Dashboard**:
   - Go to your Vercel project dashboard
   - Navigate to Settings > Environment Variables
   - Add all the backend environment variables listed above

### 2. Frontend Deployment (Vercel)

1. **Prepare the Frontend**:
   ```bash
   cd full-stack-job-portal-client-main
   npm install
   ```

2. **Update API URLs**:
   - Update the `VITE_API_URL` in your `.env` file to point to your deployed backend

3. **Deploy to Vercel**:
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables in Vercel Dashboard**:
   - Add the frontend environment variables

### 3. Database Setup (MongoDB Atlas)

1. **Create MongoDB Atlas Cluster**:
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a new cluster
   - Set up database access (username/password)
   - Set up network access (IP whitelist)

2. **Get Connection String**:
   - Copy the connection string from Atlas
   - Replace `<username>`, `<password>`, and `<dbname>` with your values
   - Update the `DB_STRING` in your backend environment variables

### 4. Blockchain Configuration

1. **Infura Setup**:
   - Sign up at [Infura](https://infura.io)
   - Create a new project
   - Get your project ID
   - Update the RPC URLs in your backend environment variables

2. **Admin Wallet**:
   - Set up a secure admin wallet
   - Update the `ADMIN_WALLET_ADDRESS` in your environment variables
   - Ensure the wallet has sufficient funds for gas fees

## 🔒 Security Checklist

### Backend Security
- [ ] Strong JWT secrets (32+ characters, random)
- [ ] Secure cookie configuration
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Helmet security headers
- [ ] Input validation on all endpoints
- [ ] Environment variables not exposed in logs

### Frontend Security
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] No sensitive data in client-side code
- [ ] Proper error handling
- [ ] Input sanitization

### Database Security
- [ ] MongoDB Atlas with proper access controls
- [ ] Network access restricted
- [ ] Database user with minimal required permissions
- [ ] Regular backups enabled

### Blockchain Security
- [ ] Admin wallet properly secured
- [ ] RPC endpoints using HTTPS
- [ ] Transaction validation implemented
- [ ] Payment verification on-chain

## 🧪 Testing Deployment

### 1. Health Check
```bash
curl https://your-backend-api.vercel.app/health
```

### 2. API Endpoints
```bash
# Test root endpoint
curl https://your-backend-api.vercel.app/

# Test authentication
curl -X POST https://your-backend-api.vercel.app/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"Test123!"}'
```

### 3. Frontend Testing
- [ ] Load the frontend application
- [ ] Test user registration/login
- [ ] Test wallet connection
- [ ] Test job posting with payment
- [ ] Test payment verification

## 📊 Monitoring & Maintenance

### 1. Logs
- Monitor Vercel function logs
- Set up error tracking (Sentry recommended)
- Monitor database performance

### 2. Performance
- Monitor API response times
- Check database query performance
- Monitor blockchain transaction success rates

### 3. Security
- Regular security audits
- Update dependencies regularly
- Monitor for suspicious activities

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Check CORS configuration in backend
   - Verify frontend URL is in allowed origins

2. **Database Connection Issues**:
   - Verify MongoDB connection string
   - Check network access settings
   - Ensure database user has proper permissions

3. **Blockchain Payment Failures**:
   - Verify RPC URLs are correct
   - Check admin wallet has sufficient funds
   - Ensure network configuration is correct

4. **Environment Variables**:
   - Verify all required variables are set
   - Check variable names match exactly
   - Restart deployment after adding variables

### Debug Commands

```bash
# Check backend logs
vercel logs

# Check frontend build
npm run build

# Test API locally
curl http://localhost:3000/health

# Check environment variables
echo $NODE_ENV
```

## 🔄 CI/CD Setup (Optional)

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          working-directory: ./full-stack-job-portal-server-main

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.FRONTEND_PROJECT_ID }}
          working-directory: ./full-stack-job-portal-client-main
```

## 📈 Scaling Considerations

### Backend Scaling
- Use Vercel's auto-scaling
- Consider database read replicas
- Implement caching (Redis)

### Frontend Scaling
- Use CDN for static assets
- Implement lazy loading
- Optimize bundle size

### Blockchain Scaling
- Consider Layer 2 solutions
- Implement payment batching
- Monitor gas prices

## 🆘 Support

For deployment issues:
1. Check the troubleshooting section
2. Review Vercel documentation
3. Check MongoDB Atlas status
4. Verify blockchain network status
5. Contact support with detailed error logs

---

**Note**: This deployment guide assumes Vercel as the hosting platform. For other platforms, adjust the deployment steps accordingly while maintaining the same security and configuration principles. 