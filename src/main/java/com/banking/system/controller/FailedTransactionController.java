package com.banking.system.controller;

import com.banking.system.entity.FailedTransaction;
import com.banking.system.service.FailedTransactionService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/failed-transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class FailedTransactionController {

    private final FailedTransactionService failedTransactionService;

    public FailedTransactionController(FailedTransactionService failedTransactionService) {
        this.failedTransactionService = failedTransactionService;
    }

    @GetMapping
    public List<FailedTransaction> getAllFailedTransactions(){
        return failedTransactionService.getAllFailedTransactions();
    }
}
