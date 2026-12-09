package com.banking.system.controller;

import com.banking.system.dto.CustomerCreationDTO;
import com.banking.system.entity.Customer;
import com.banking.system.service.CustomerService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:5173")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService){
        this.customerService=customerService;
    }

    @PostMapping
    public CustomerCreationDTO createCustomer(@RequestBody Customer customer){
        return customerService.createCustomer(customer.getName(),customer.getContact());
    }

    @GetMapping
    public Page<Customer> getAllCustomers(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20")int size, @RequestParam(defaultValue = "")String search, @RequestParam(name = "searchType", defaultValue = "name")String searchTye){
        return customerService.getAllCustomers(page,size, search, searchTye);
    }
}
