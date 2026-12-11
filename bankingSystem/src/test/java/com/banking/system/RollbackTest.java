
package com.banking.system;

import com.banking.system.entity.Account;
import com.banking.system.entity.TransactionAudit;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.TransactionRepository;
import com.banking.system.repository.TransactionAuditRepository;
import com.banking.system.service.AccountService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.TestMethodOrder;
import org.junit.jupiter.api.MethodOrderer;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;

@SpringBootTest
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class RollbackTest extends PinTest{

    @Autowired
    private AccountService accountService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @MockitoSpyBean
    private TransactionAuditRepository transactionAuditRepository;

    @PersistenceContext
    private EntityManager entityManager;

    private final BigDecimal AMOUNT = new BigDecimal("1.00");

    private Account findEligibleAccount() {
        return accountRepository.findAll().stream()
                .filter(account ->
                        "ACTIVE".equalsIgnoreCase(account.getStatus())
                                && account.getBalance() != null
                                && account.getBalance().compareTo(AMOUNT) >= 0
                                && account.getCustomer() != null)
                .findFirst()
                .orElseThrow(() -> new AssertionError("No eligible active account with customer found"));
    }

    private void simulateAuditFailure() {

        doAnswer(invocation -> {

            entityManager.flush();

            throw new RuntimeException("Simulated audit failure");

        }).when(transactionAuditRepository).save(any(TransactionAudit.class));
    }

    private BigDecimal getBalance(Long accountId) {

        return accountRepository.findById(accountId).orElseThrow().getBalance();
    }

    private void verifyNoPartialTransaction(
            String transactionId,
            long transactionCountBefore,
            long auditCountBefore) {

        assertFalse(transactionRepository.existsByTransactionId(transactionId), "Transaction record should have been rolled back");
        assertEquals(transactionCountBefore, transactionRepository.count(), "Transaction count should remain unchanged");
        assertEquals(auditCountBefore, transactionAuditRepository.count(), "Audit count should remain unchanged");
    }

    @Test
    @Order(1)
    void testDepositRollback() {

        Account account = findEligibleAccount();

        prepareTransactionPin(account);

        Long accountId = account.getId();

        BigDecimal originalBalance = getBalance(accountId);

        String transactionId = "ROLLBACK-DEP-" + UUID.randomUUID();

        long transactionCountBefore = transactionRepository.count();
        long auditCountBefore = transactionAuditRepository.count();

        simulateAuditFailure();

        assertThrows(RuntimeException.class, () -> accountService.deposit(accountId, transactionId, AMOUNT,TEST_PIN)
        );

        assertEquals(0, getBalance(accountId).compareTo(originalBalance), "Deposit balance change should have been rolled back");

        verifyNoPartialTransaction(transactionId, transactionCountBefore, auditCountBefore);
    }

    @Test
    @Order(2)
    void testWithdrawalRollback() {

        Account account = findEligibleAccount();

        prepareTransactionPin(account);

        Long accountId = account.getId();

        BigDecimal originalBalance = getBalance(accountId);

        String transactionId = "ROLLBACK-WD-" + UUID.randomUUID();

        long transactionCountBefore = transactionRepository.count();
        long auditCountBefore = transactionAuditRepository.count();

        simulateAuditFailure();

        assertThrows(RuntimeException.class, () -> accountService.withdrawal(accountId, transactionId, AMOUNT,TEST_PIN));

        assertEquals(0, getBalance(accountId).compareTo(originalBalance), "Withdrawal balance change should have been rolled back"
        );

        verifyNoPartialTransaction(transactionId, transactionCountBefore, auditCountBefore);
    }

    @Test
    @Order(3)
    void testTransferRollback() {

        List<Account> eligibleAccounts = accountRepository.findAll().stream()
                .filter(account ->
                        "ACTIVE".equalsIgnoreCase(account.getStatus())
                                && account.getBalance() != null
                                && account.getBalance().compareTo(AMOUNT) >= 0
                                && account.getCustomer() != null)
                .limit(2)
                .toList();
        assertTrue(eligibleAccounts.size() >= 2, "At least two active accounts with sufficient balance are required"
        );

        Account sender = eligibleAccounts.get(0);
        Account receiver = eligibleAccounts.get(1);

        prepareTransactionPin(sender);

        Long senderId = sender.getId();
        Long receiverId = receiver.getId();

        BigDecimal senderOriginalBalance = getBalance(senderId);
        BigDecimal receiverOriginalBalance = getBalance(receiverId);

        String transactionId = "ROLLBACK-TR-" + UUID.randomUUID();

        long transactionCountBefore = transactionRepository.count();
        long auditCountBefore = transactionAuditRepository.count();

        simulateAuditFailure();

        assertThrows(RuntimeException.class, () -> accountService.transfer(transactionId, senderId, receiverId, AMOUNT,TEST_PIN));

        assertEquals(0, getBalance(senderId).compareTo(senderOriginalBalance), "Sender balance should have been restored");

        assertEquals(0, getBalance(receiverId).compareTo(receiverOriginalBalance), "Receiver balance should have been restored");

        verifyNoPartialTransaction(transactionId, transactionCountBefore, auditCountBefore);
    }
}
