package com.banking.system.controller;

import com.banking.system.dto.DepositDTO;
import com.banking.system.dto.TransactionDTO;
import com.banking.system.entity.Account;
import com.banking.system.dto.TransferDTO;
import com.banking.system.repository.AccountRepository;
import com.banking.system.service.AccountService;
import jakarta.servlet.http.HttpSession;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private static final String CUSTOMER_ID = "CUSTOMER_ID";
    private final AccountService accountService;
    private final AccountRepository accountRepository;

    public TransactionController(AccountService accountService,AccountRepository accountRepository){
        this.accountService=accountService;
        this.accountRepository=accountRepository;
    }

    private Long getLoggedInCustomerId(HttpSession session) {

        Long customerId = (Long) session.getAttribute(CUSTOMER_ID);

        if (customerId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please login first");
        }

        return customerId;
    }

    private void verifyAccountOwnership(Long accountId, Long customerId) {

        Account account = accountRepository.findById(accountId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));

        if (account.getCustomer() == null || !Objects.equals(account.getCustomer().getId(), customerId)) {

            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another customer's account");
        }
    }

    @PostMapping("/{accountId}/deposit")
    public Account deposit(
            @PathVariable Long accountId,
            @RequestBody DepositDTO request,
            HttpSession session) {

        Long customerId = getLoggedInCustomerId(session);
        verifyAccountOwnership(accountId, customerId);

        return accountService.deposit(
                accountId,
                request.getTransactionId(),
                request.getAmount(),
                request.getTransactionPin()
        );
    }

    @PostMapping("/{accountId}/withdrawal")
    public Account withdrawal(
            @PathVariable Long accountId,
            @RequestBody DepositDTO request,
            HttpSession session) {

        Long customerId = getLoggedInCustomerId(session);
        verifyAccountOwnership(accountId, customerId);

        return accountService.withdrawal(
                accountId,
                request.getTransactionId(),
                request.getAmount(),
                request.getTransactionPin()
        );
    }

    @PostMapping("/transfer")
    public String transfer(
            @RequestBody TransferDTO request,
            HttpSession session) {

        Long customerId = getLoggedInCustomerId(session);
        verifyAccountOwnership(request.getSenderId(), customerId);

        accountService.transfer(
                request.getTransactionId(),
                request.getSenderId(),
                request.getReceiverId(),
                request.getAmount(),
                request.getTransactionPin()
        );

        return "Transfer successful";
    }

    @GetMapping("/account/{accountId}/transfers")
    public List<TransactionDTO> getTransferHistory(
            @PathVariable Long accountId,
            HttpSession session) {

        Long customerId = getLoggedInCustomerId(session);
        verifyAccountOwnership(accountId, customerId);

        return accountService.getTransferHistory(accountId);
    }

    @GetMapping("/account/{accountId}")
    public List<TransactionDTO> getTransactionHistory(
            @PathVariable Long accountId,
            HttpSession session) {

        Long customerId = getLoggedInCustomerId(session);
        verifyAccountOwnership(accountId, customerId);

        return accountService.getTransactionHistory(accountId);
    }

    @GetMapping
    public Page<TransactionDTO> getAllTransactions(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10")int size,
                                                  @RequestParam(defaultValue = "ALL")String type, @RequestParam(defaultValue ="")
                                                  String search, @RequestParam(defaultValue="ALL")String status){

        return accountService.getAllTransactionHistory(page, size, search, status, type);
    }
}

