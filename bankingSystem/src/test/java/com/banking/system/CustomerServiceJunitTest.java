
package com.banking.system.service;

import com.banking.system.dto.CustomerCreationDTO;
import com.banking.system.dto.CustomerLoginDTO;
import com.banking.system.entity.Account;
import com.banking.system.entity.Customer;
import com.banking.system.exception.AuthenticationException;
import com.banking.system.exception.InvalidRequestException;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.CustomerRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomerServiceJunitTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private CustomerService customerService;

    // Tests successful customer creation.
    @Test
    void testCreateCustomerSuccess() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);

        when(customerRepository.save(any(Customer.class))).thenReturn(customer);
        when(accountRepository.getNextAccountNumberSequence()).thenReturn(1001L);
        when(accountRepository.save(any(Account.class))).thenReturn(account);
        when(passwordEncoder.encode(anyString())).thenReturn("hashedCode");

        when(customer.getId()).thenReturn(1L);
        when(customer.getName()).thenReturn("Test User");
        when(account.getAccountNumber()).thenReturn("ACC1001");

        CustomerCreationDTO result =
                customerService.createCustomer("Test User", "9876543210");

        assertNotNull(result);
        assertEquals(1L, result.customerId());
        assertEquals("Test User", result.customerName());
        assertEquals("ACC1001", result.accountNumber());
        assertNotNull(result.activationCode());

        verify(customerRepository, times(2)).save(any(Customer.class));
        verify(accountRepository).save(any(Account.class));
    }

    // Tests customer creation with invalid contact.
    @Test
    void testCreateCustomerInvalidContact() {

        assertThrows(InvalidRequestException.class,
                () -> customerService.createCustomer("Test User", "12345"));

        verify(customerRepository, never()).save(any(Customer.class));
    }

    // Tests successful customer activation.
    @Test
    void testActivateCustomerSuccess() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);

        when(accountRepository.findByAccountNumber("ACC1001"))
                .thenReturn(Optional.of(account));

        when(account.getCustomer()).thenReturn(customer);
        when(customer.isActivated()).thenReturn(false);
        when(customer.getActivationCodeHash()).thenReturn("hashedCode");
        when(customer.getActivationCodeExpiry())
                .thenReturn(LocalDateTime.now().plusHours(1));

        when(passwordEncoder.matches("123456", "hashedCode")).thenReturn(true);

        when(customer.getId()).thenReturn(1L);
        when(customer.getName()).thenReturn("Test User");
        when(customer.getPinHash()).thenReturn(null);

        when(accountRepository.findByCustomer_Id(1L)).thenReturn(List.of());

        CustomerLoginDTO result =
                customerService.activateCustomer("ACC1001", "123456");

        assertNotNull(result);
        assertEquals(1L, result.customerId());
        assertEquals("Test User", result.customerName());

        verify(customerRepository).save(customer);
    }

    // Tests activation with an incorrect code.
    @Test
    void testActivateCustomerInvalidCode() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);

        when(accountRepository.findByAccountNumber("ACC1001"))
                .thenReturn(Optional.of(account));

        when(account.getCustomer()).thenReturn(customer);
        when(customer.isActivated()).thenReturn(false);
        when(customer.getActivationCodeHash()).thenReturn("hashedCode");
        when(customer.getActivationCodeExpiry())
                .thenReturn(LocalDateTime.now().plusHours(1));

        when(passwordEncoder.matches("111111", "hashedCode")).thenReturn(false);

        assertThrows(AuthenticationException.class,
                () -> customerService.activateCustomer("ACC1001", "111111"));

        verify(customerRepository, never()).save(customer);
    }

    // Tests successful customer login.
    @Test
    void testLoginCustomerSuccess() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);

        when(accountRepository.findByAccountNumber("ACC1001"))
                .thenReturn(Optional.of(account));

        when(account.getCustomer()).thenReturn(customer);
        when(account.getStatus()).thenReturn("ACTIVE");

        when(customer.isActivated()).thenReturn(true);
        when(customer.getPassHash()).thenReturn("hashedPassword");
        when(customer.getId()).thenReturn(1L);
        when(customer.getName()).thenReturn("Test User");
        when(customer.getPinHash()).thenReturn(null);

        when(passwordEncoder.matches("password123", "hashedPassword"))
                .thenReturn(true);

        when(accountRepository.findByCustomer_Id(1L)).thenReturn(List.of());

        CustomerLoginDTO result =
                customerService.loginCustomer("ACC1001", "password123");

        assertNotNull(result);
        assertEquals(1L, result.customerId());
        assertEquals("Test User", result.customerName());
    }

    // Tests login with an incorrect password.
    @Test
    void testLoginCustomerWrongPassword() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);

        when(accountRepository.findByAccountNumber("ACC1001"))
                .thenReturn(Optional.of(account));

        when(account.getCustomer()).thenReturn(customer);
        when(customer.isActivated()).thenReturn(true);
        when(customer.getPassHash()).thenReturn("hashedPassword");

        when(passwordEncoder.matches("wrongpass", "hashedPassword"))
                .thenReturn(false);

        assertThrows(AuthenticationException.class,
                () -> customerService.loginCustomer("ACC1001", "wrongpass"));
    }

    // Tests successful initial password creation.
    @Test
    void testCreateInitialPasswordSuccess() {

        Customer customer = mock(Customer.class);

        when(customerRepository.findById(1L))
                .thenReturn(Optional.of(customer));

        when(customer.isActivated()).thenReturn(true);
        when(customer.getPassHash()).thenReturn(null);

        when(passwordEncoder.encode("password123"))
                .thenReturn("hashedPassword");

        customerService.createInitialPassword(1L, "password123");

        verify(customer).setPassHash("hashedPassword");
        verify(customerRepository).save(customer);
    }

    // Tests successful transaction PIN setup.
    @Test
    void testSetTransactionPinSuccess() {

        Customer customer = mock(Customer.class);

        when(customerRepository.findById(1L))
                .thenReturn(Optional.of(customer));

        when(customer.isActivated()).thenReturn(true);
        when(customer.getPassHash()).thenReturn("hashedPassword");
        when(customer.getPinHash()).thenReturn(null);

        when(passwordEncoder.encode("123456"))
                .thenReturn("hashedPin");

        customerService.setTransactionPin(1L, "123456");

        verify(customer).setPinHash("hashedPin");
        verify(customerRepository).save(customer);
    }

    // Tests customer details retrieval.
    @Test
    void testGetCustomerLoginDetailsById() {

        Customer customer = mock(Customer.class);

        when(customerRepository.findById(1L))
                .thenReturn(Optional.of(customer));

        when(customer.getId()).thenReturn(1L);
        when(customer.getName()).thenReturn("Test User");
        when(customer.getPinHash()).thenReturn("hashedPin");

        when(accountRepository.findByCustomer_Id(1L)).thenReturn(List.of());

        CustomerLoginDTO result =
                customerService.getCustomerLoginDetailsById(1L);

        assertNotNull(result);
        assertEquals(1L, result.customerId());
        assertEquals("Test User", result.customerName());
        assertTrue(result.transactionPinSet());
        assertTrue(result.accounts().isEmpty());
    }
}
