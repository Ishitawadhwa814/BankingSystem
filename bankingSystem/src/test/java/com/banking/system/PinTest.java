package com.banking.system;

import com.banking.system.entity.Account;
import com.banking.system.entity.Customer;
import com.banking.system.repository.CustomerRepository;
import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@SpringBootTest
abstract class PinTest {

    protected static final String TEST_PIN = "123456";

    @Autowired
    protected CustomerRepository customerRepository;

    @Autowired
    protected PasswordEncoder passwordEncoder;

    private final Map<Long, String> originalPins = new HashMap<>();

    protected void prepareTransactionPin(Account account) {

        Customer customer = account.getCustomer();

        if (customer == null) {
            throw new IllegalStateException("Account has no customer");
        }
        Long customerId = customer.getId();

        if(!originalPins.containsKey(customerId)){
            originalPins.put(customer.getId(), customer.getPinHash());
        }

        customer.setPinHash(passwordEncoder.encode(TEST_PIN));

        customerRepository.saveAndFlush(customer);
    }

    @AfterEach
    void restoreOriginalPins() {

        originalPins.forEach((customerId, originalPin) -> {

            Customer customer = customerRepository.findById(customerId).orElseThrow();

            customer.setPinHash(originalPin);
            customerRepository.saveAndFlush(customer);
        });
    }
}