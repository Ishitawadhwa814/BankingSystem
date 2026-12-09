package com.banking.system.controller;

import com.banking.system.dto.AccountVerificationDTO;
import com.banking.system.entity.Account;
import com.banking.system.service.AccountService;
import jakarta.servlet.http.HttpSession;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;


@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class AccountController{

    private static final String CUSTOMER_ID = "CUSTOMER_ID";

    private static final String ADMIN_AUTHENTICATED = "ADMIN_AUTHENTICATED";

    private void checkAdmin(HttpSession session){
        Boolean isAdmin = (Boolean) session.getAttribute(ADMIN_AUTHENTICATED);

        if(!Boolean.TRUE.equals(isAdmin)){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Admin Login required");
        }
    }
    private final AccountService accountService;

    public AccountController(AccountService accountService){
        this.accountService=accountService;
    }

    private Long getLoggedInCustomerId(HttpSession session){
        Long customerId = (Long) session.getAttribute(CUSTOMER_ID);

        if(customerId==null){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Please login first");
        }
        return customerId;
    }
    @PostMapping
    public Account createAccount(@RequestParam Long customerId, HttpSession session){

        checkAdmin(session);
        return accountService.createAccount(customerId);
    }

    @GetMapping
    public Page<Account> getAllAccounts(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10")int size, @RequestParam(defaultValue = "")String search, @RequestParam(defaultValue = "accountNumber")String searchType,
            @RequestParam(defaultValue="ALL") String statusFilter, HttpSession session){

        checkAdmin(session);
        return accountService.getAllAccounts(page,size,search,searchType,statusFilter);
    }

    @GetMapping("/customer/{customerId}")
    public List<Account> getAccountsByCustomerId(@PathVariable Long customerId,HttpSession session){

        Long loggedInCustomerId = getLoggedInCustomerId(session);

        if(!Objects.equals(loggedInCustomerId, customerId)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You cannot access another customer's accounts");
        }

        return accountService.getAccountsByCustomerId(customerId);
    }

    @GetMapping("/number/{accountNumber}")
    public AccountVerificationDTO getAccountByNumber(@PathVariable String accountNumber,HttpSession session) {

        getLoggedInCustomerId(session);
        Account account = accountService.getAccountByNumber(accountNumber);

        return new AccountVerificationDTO(account.getId(),account.getAccountNumber(),account.getStatus());
    }

       @PutMapping("/admin/{accountId}/status")
        public Account updateAccountStatus(@PathVariable Long accountId, @RequestParam String status, HttpSession session){

            checkAdmin(session);
            return accountService.updateAccountStatus(accountId, status);
        }
    }

