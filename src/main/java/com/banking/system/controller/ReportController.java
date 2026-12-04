package com.banking.system.controller;


import com.banking.system.service.ReportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins="http://localhost:5173")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService){
        this.reportService=reportService;
    }
    @GetMapping("/top-accounts")
    public List<Object[]> testReport(){
        return reportService.getTopAccounts();
    }
    @GetMapping("/failed-by-reason")
    public List<Object[]> getFailedTransactionsByReason() {
        return reportService.getFailedTransactionsByReason();
    }

    @GetMapping("/daily-summary")
    public List<Object[]> getDailyTransactionSummary() {
        return reportService.getDailyTransactionSummary();
    }

    @GetMapping("/high-activity")
    public List<Object[]> getHighActivityAccounts(
            @RequestParam(defaultValue = "5") int minTransactions) {

        return reportService.getHighActivityAccounts(minTransactions);
    }

    @GetMapping("/customer-history")
    public List<Object[]> getCustomerTransactionHistory(
            @RequestParam String searchValue) {

        return reportService.getCustomerTransactionHistory(searchValue);
    }
}

