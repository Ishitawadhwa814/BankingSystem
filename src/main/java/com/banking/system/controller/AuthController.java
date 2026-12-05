package com.banking.system.controller;

import com.banking.system.dto.CustomerActivationRequest;
import com.banking.system.dto.CustomerLoginDTO;
import com.banking.system.dto.CustomerLoginRequest;
import com.banking.system.entity.Customer;
import com.banking.system.service.CustomerService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final CustomerService customerService;

    public AuthController(CustomerService customerService){
        this.customerService = customerService;
    }

    @PostMapping("/activate")
    public CustomerLoginDTO activateCustomer(@RequestBody CustomerActivationRequest request){
        return customerService.activateCustomer(request.accoutnNumber(),request.activationCode(),request.password());
    }
    @PostMapping("/customer-login")
    public CustomerLoginDTO loginCustomer(@RequestBody CustomerLoginRequest request){
        return customerService.loginCustomer(request.accountNumber(), request.password());
    }

}
