#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Job Portal Setup Verification\n');

// Check if required directories exist
const directories = [
    'full-stack-job-portal-server-main',
    'full-stack-job-portal-client-main'
];

console.log('📁 Checking project structure...');
directories.forEach(dir => {
    if (fs.existsSync(dir)) {
        console.log(`✅ ${dir} - Found`);
    } else {
        console.log(`❌ ${dir} - Missing`);
    }
});

// Check if package.json files exist
console.log('\n📦 Checking package files...');
const packageFiles = [
    'full-stack-job-portal-server-main/package.json',
    'full-stack-job-portal-client-main/package.json'
];

packageFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - Found`);
    } else {
        console.log(`❌ ${file} - Missing`);
    }
});

// Check if node_modules exist
console.log('\n🔧 Checking dependencies...');
const nodeModules = [
    'full-stack-job-portal-server-main/node_modules',
    'full-stack-job-portal-client-main/node_modules'
];

nodeModules.forEach(dir => {
    if (fs.existsSync(dir)) {
        console.log(`✅ ${dir} - Installed`);
    } else {
        console.log(`❌ ${dir} - Not installed`);
    }
});

// Check if environment files exist
console.log('\n⚙️ Checking environment files...');
const envFiles = [
    'full-stack-job-portal-server-main/.env',
    'full-stack-job-portal-client-main/.env'
];

envFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - Found`);
    } else {
        console.log(`⚠️  ${file} - Not found (use env.example as template)`);
    }
});

console.log('\n📋 Setup Instructions:');
console.log('1. Copy env.example to .env in both directories');
console.log('2. Configure your environment variables');
console.log('3. Start backend: cd full-stack-job-portal-server-main && npm run dev');
console.log('4. Start frontend: cd full-stack-job-portal-client-main && npm run dev');
console.log('\n🌐 For production deployment, see DEPLOYMENT_GUIDE.md');

console.log('\n✅ Setup verification complete!'); 