package com.banking.system.dto;

public record DashboardDTO(
    long totalCustomers,
    long totalAccounts,
    long totalTransactions,
    long successfulTransactions,
    long failedTransactions){
}
