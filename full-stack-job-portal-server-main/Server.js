const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const app = require("./App");

// Validate environment variables
const { validateEnvironment } = require("./Utils/BlockchainUtils");
validateEnvironment();

// DB Connection
const DBConnectionHandler = require("./Utils/DBconnect");
DBConnectionHandler();

const port = process.env.PORT || 3000;

// Root endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Job Portal API is running!",
        version: "1.0.0",
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
    });
});

// 404 Error handler
app.use("*", (req, res) => {
    res.status(404).json({ 
        message: "Route not found",
        path: req.originalUrl,
        method: req.method
    });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    
    if (res.headersSent) {
        return next(err);
    }
    
    // Handle CORS errors
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({
            message: 'CORS policy violation',
            error: 'Origin not allowed'
        });
    }
    
    // Handle rate limit errors
    if (err.status === 429) {
        return res.status(429).json({
            message: 'Too many requests',
            error: 'Rate limit exceeded'
        });
    }
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            message: 'Validation Error',
            error: err.message
        });
    }
    
    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            message: 'Invalid token',
            error: 'Authentication failed'
        });
    }
    
    // Handle MongoDB errors
    if (err.name === 'MongoError' || err.name === 'MongoServerError') {
        return res.status(500).json({
            message: 'Database error',
            error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
        });
    }
    
    // Default error response
    const statusCode = err.status || 500;
    const message = err.message || 'Something went wrong';
    
    res.status(statusCode).json({
        message: process.env.NODE_ENV === 'production' ? 'Internal server error' : message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});

app.listen(port, () => {
    console.log(`🚀 Server is running on port ${port}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📊 Health check: http://localhost:${port}/health`);
});
