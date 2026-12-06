package com.banking.system.controller;

import com.banking.system.entity.FailedTransaction;
import com.banking.system.service.FailedTransactionService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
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
    public Page<FailedTransaction> getAllFailedTransactions(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10")int size, @RequestParam(defaultValue = "")String search, @RequestParam(defaultValue = "ALL")String reason){

        return failedTransactionService.getAllFailedTransactions(page, size,search, reason);
    }
}
