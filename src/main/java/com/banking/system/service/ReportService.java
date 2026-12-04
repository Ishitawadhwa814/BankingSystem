package com.banking.system.service;

import com.banking.system.repository.ReportRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportService {

    private final ReportRepository reportRepository;

    public ReportService(ReportRepository reportRepository){
        this.reportRepository=reportRepository;
    }

    public List<Object[]> getTopAccounts(){
        return reportRepository.getTopAccounts();
    }
    public List<Object[]> getFailedTransactionsByReason() {
        return reportRepository.getFailedTransactionsByReason();
    }

    public List<Object[]> getDailyTransactionSummary() {
        return reportRepository.getDailyTransactionSummary();
    }

    public List<Object[]> getHighActivityAccounts(int minTransactions) {
        return reportRepository.getHighActivityAccounts(minTransactions);
    }

    public List<Object[]> getCustomerTransactionHistory(String searchValue) {
        return reportRepository.getCustomerTransactionHistory(searchValue);
    }
}
