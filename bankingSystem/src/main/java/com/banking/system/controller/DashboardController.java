package com.banking.system.controller;

import com.banking.system.dto.DashboardDTO;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.CustomerRepository;
import com.banking.system.repository.FailedTransactionRepository;
import com.banking.system.repository.TransactionRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final FailedTransactionRepository failedTransactionRepository;

    public DashboardController(CustomerRepository customerRepository, AccountRepository accountRepository, TransactionRepository transactionRepository, FailedTransactionRepository failedTransactionRepository) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.failedTransactionRepository = failedTransactionRepository;
    }

    @GetMapping("/stats")
    public DashboardDTO getDashboardStats(){
        return new DashboardDTO(customerRepository.count(),accountRepository.count(),transactionRepository.count(),transactionRepository.countByStatus("SUCCESS"),failedTransactionRepository.count());
    }
}
