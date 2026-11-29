package com.banking.system.controller;

import com.banking.system.entity.Customer;
import com.banking.system.service.CustomerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService){
        this.customerService=customerService;
    }

    @PostMapping
    public Customer createCustomer(@RequestBody Customer customer){

        return customerService.createCustomer(customer.getName(),customer.getContact());
    }

    @GetMapping
    public List<Customer> getAllCustomers(){
        return customerService.getAllCustomers();
    }
}
