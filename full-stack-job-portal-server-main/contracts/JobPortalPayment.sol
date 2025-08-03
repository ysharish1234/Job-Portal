// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract JobPortalPayment {
    address public admin;
    mapping(bytes32 => bool) public processedPayments;
    mapping(address => uint256) public userPaymentCount;
    
    event PaymentReceived(
        address indexed from,
        uint256 amount,
        bytes32 indexed paymentId,
        string paymentType,
        uint256 timestamp
    );
    
    event PaymentVerified(
        bytes32 indexed paymentId,
        address indexed user,
        bool success,
        uint256 timestamp
    );
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }
    
    constructor() {
        admin = msg.sender;
    }
    
    // Function to receive ETH payments
    receive() external payable {
        require(msg.value > 0, "Payment amount must be greater than 0");
        
        bytes32 paymentId = keccak256(abi.encodePacked(
            msg.sender,
            msg.value,
            block.timestamp
        ));
        
        processedPayments[paymentId] = true;
        userPaymentCount[msg.sender]++;
        
        emit PaymentReceived(
            msg.sender,
            msg.value,
            paymentId,
            "job_posting",
            block.timestamp
        );
    }
    
    // Function to verify payment
    function verifyPayment(
        address user,
        uint256 amount,
        uint256 timestamp,
        string memory paymentType
    ) external onlyAdmin returns (bool) {
        bytes32 paymentId = keccak256(abi.encodePacked(
            user,
            amount,
            timestamp
        ));
        
        bool isValid = processedPayments[paymentId];
        
        emit PaymentVerified(
            paymentId,
            user,
            isValid,
            block.timestamp
        );
        
        return isValid;
    }
    
    // Function to check if payment exists
    function checkPaymentExists(bytes32 paymentId) external view returns (bool) {
        return processedPayments[paymentId];
    }
    
    // Function to get user payment count
    function getUserPaymentCount(address user) external view returns (uint256) {
        return userPaymentCount[user];
    }
    
    // Function to withdraw funds (admin only)
    function withdrawFunds() external onlyAdmin {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(admin).transfer(balance);
    }
    
    // Function to get contract balance
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // Function to change admin (admin only)
    function changeAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "Invalid admin address");
        admin = newAdmin;
    }
} 