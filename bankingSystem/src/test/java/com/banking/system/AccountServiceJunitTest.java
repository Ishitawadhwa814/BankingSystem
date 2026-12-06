
package com.banking.system.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import com.banking.system.entity.Account;
import com.banking.system.entity.Customer;
import com.banking.system.entity.Transaction;
import com.banking.system.entity.TransactionAudit;
import com.banking.system.exception.AuthenticationException;
import com.banking.system.exception.InsufficientBalanceException;
import com.banking.system.exception.InvalidRequestException;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.TransactionRepository;
import com.banking.system.repository.CustomerRepository;
import com.banking.system.repository.TransactionAuditRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private FailedTransactionService failedTransactionService;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private TransactionAuditRepository transactionAuditRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AccountService accountService;

    @Test
    void testDepositSuccess() {

        Customer customer = new Customer("Test User", "9876543210");
        customer.setPinHash("encodedPin");

        Account account = new Account(
                "ACC1001",
                new BigDecimal("1000.00"),
                "ACTIVE"
        );

        account.setCustomer(customer);

        when(transactionRepository.existsByTransactionId("DEP-101"))
                .thenReturn(false);

        when(accountRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(account));

        when(passwordEncoder.matches("123456", "encodedPin"))
                .thenReturn(true);

        when(accountRepository.save(any(Account.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(transactionRepository.save(any(Transaction.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Account result = accountService.deposit(
                1L,
                "DEP-101",
                new BigDecimal("500.00"),
                "123456"
        );

        assertEquals(
                new BigDecimal("1500.00"),
                result.getBalance()
        );

        verify(accountRepository).save(account);
        verify(transactionRepository).save(any(Transaction.class));
        verify(transactionAuditRepository).save(any(TransactionAudit.class));

        verify(failedTransactionService, never())
                .saveFailed(any());
    }

    @Test
    void testWithdrawalWithInsufficientBalance() {

        Customer customer = new Customer("Test user", "9785639212");
        customer.setPinHash("pinEncode");

        Account account = new Account("ACC1001", new BigDecimal("100.00"), "ACTIVE");

        account.setCustomer(customer);

        when(transactionRepository.existsByTransactionId("WDL-101")).thenReturn(false);

        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(account));

        when(passwordEncoder.matches("123456", "pinEncode")).thenReturn(true);

        assertThrows(InsufficientBalanceException.class, () -> accountService.withdrawal(1L, "WDL-101", new BigDecimal("1500.00"), "123456"));

        assertEquals(new BigDecimal("100.00"), account.getBalance());

        verify(failedTransactionService).saveFailed(any());

        verify(failedTransactionService).saveFailed(any());

        verify(accountRepository, never()).save(any(Account.class));

        verify(transactionRepository, never()).save(any(Transaction.class));

        verify(transactionAuditRepository, never()).save(any(TransactionAudit.class));
    }

    @Test
    void testWithdrawalWithIncorrectPin() {

        Customer customer = new Customer("Test User", "9775493928");
        customer.setPinHash("pinEncode");

        Account account = new Account("ACC1001", new BigDecimal("1000.00"),"ACTIVE");

        account.setCustomer(customer);

        when(transactionRepository.existsByTransactionId("WDL-102")).thenReturn(false);

        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(account));

        when(passwordEncoder.matches("111111", "pinEncode")).thenReturn(false);

        assertThrows(AuthenticationException.class,()-> accountService.withdrawal(1L, "WDL-102", new BigDecimal("500.00"),"111111"));

        assertEquals(new BigDecimal("1000.00"), account.getBalance());

        verify(accountRepository, never()).save(any(Account.class));

        verify(transactionRepository, never()).save(any(Transaction.class));

        verify(transactionAuditRepository, never()).save(any(TransactionAudit.class));
    }

    @Test
    void testWithdrawalWithZeroAmount() {

        Customer customer = new Customer("Test User", "9778193928");
        customer.setPinHash("pinEncode");

        Account account = new Account("ACC1001", new BigDecimal("1000.00"),"ACTIVE");

        account.setCustomer(customer);

        when(transactionRepository.existsByTransactionId("WDL-103")).thenReturn(false);

        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(account));

        when(passwordEncoder.matches("123456", "pinEncode")).thenReturn(true);

        assertThrows(InvalidRequestException.class,()-> accountService.withdrawal(1L, "WDL-103", BigDecimal.ZERO,"123456"));

        assertEquals(new BigDecimal("1000.00"), account.getBalance());

        verify(failedTransactionService).saveFailed(any());

        verify(accountRepository, never()).save(any(Account.class));

        verify(transactionRepository, never()).save(any(Transaction.class));

        verify(transactionAuditRepository, never()).save(any(TransactionAudit.class));
    }

}

