package com.banking.system.controller;

import com.banking.system.dto.*;
import com.banking.system.exception.ResourceNotFoundException;
import com.banking.system.service.CustomerService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;


@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class AuthController {

    private static final String PENDING_PASSWORD_CUSTOMER_ID = "PENDING_PASSWORD_CUSTOMER_ID";
    private static final String CUSTOMER_ID = "CUSTOMER_ID";
    private final CustomerService customerService;

    public AuthController(CustomerService customerService){
        this.customerService = customerService;
    }

    @PostMapping("/activate")
    public CustomerLoginDTO activateCustomer(@RequestBody CustomerActivationRequest request, HttpSession session) {

        CustomerLoginDTO customer = customerService.activateCustomer(request.accountNumber(), request.activationCode());

        session.setAttribute(PENDING_PASSWORD_CUSTOMER_ID, customer.customerId());

        return customer;
    }
    @PostMapping("/create-password")
    public String createPassword(@RequestBody CreatePassword request, HttpSession session) {

        Long customerId = (Long) session.getAttribute(PENDING_PASSWORD_CUSTOMER_ID);

        if (customerId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please activate your account first"
            );
        }

        customerService.createInitialPassword(customerId, request.password());

        session.removeAttribute(PENDING_PASSWORD_CUSTOMER_ID);

        return "Password created successfully. Please login.";
    }

    @PostMapping("/customer-login")
    public CustomerLoginDTO loginCustomer(@RequestBody CustomerLoginRequest request,HttpSession session){

        CustomerLoginDTO customer = customerService.loginCustomer(request.accountNumber(), request.password());
        session.setAttribute(CUSTOMER_ID,customer.customerId());
        return customer;
    }
    @PostMapping("/set-transaction-pin")
    public String setTransactionPin(@RequestBody SetTransactionPin request,HttpSession session) {

        Long loggedInCustomerId = (Long) session.getAttribute(CUSTOMER_ID);

        if(loggedInCustomerId==null){

            throw new ResourceNotFoundException("Please login before setting your transaction PIN");
        }

        customerService.setTransactionPin(loggedInCustomerId,request.transactionPin());
        return "Transaction PIN set successfully";
    }

    @PostMapping("/logout")
    public String logout(HttpSession session){
        session.invalidate();

        return "Logged out successfully";
    }

}
