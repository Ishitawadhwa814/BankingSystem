package com.banking.system.controller;

import com.banking.system.entity.Account;
import com.banking.system.service.AccountService;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController{

    private final AccountService accountService;

    public AccountController(AccountService accountService){
        this.accountService=accountService;
    }

    @PostMapping
    public Account createAccount(@RequestParam Long customerId,@RequestBody Account account){
        return accountService.createAccount(customerId);
    }

    @GetMapping
    public List<Account> getAllAccounts(){

        return accountService.getAllAccounts();
    }

    @GetMapping("/customer/{customerId}")
    public List<Account> getAccountsByCustomerId(@PathVariable Long customerId){
        return accountService.getAccountsByCustomerId(customerId);
    }

    @GetMapping("/number/{accountNumber}")
    public Account getAccountByNumber(@PathVariable String accountNumber) {
        return accountService.getAccountByNumber(accountNumber);
    }

}
