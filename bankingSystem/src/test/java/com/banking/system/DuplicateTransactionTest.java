package com.banking.system;

import com.banking.system.entity.Account;
import com.banking.system.repository.AccountRepository;
import com.banking.system.service.AccountService;
import org.apache.tomcat.util.http.parser.TE;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import com.banking.system.exception.DuplicateTransactionException;
import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
public class DuplicateTransactionTest extends PinTest{

    @Autowired
    private AccountService accountService;

    @Autowired
    private AccountRepository accountRepository;

    @Test
    void testDuplicateDepositTransactionId(){

        Account account = accountRepository.findById(4L).orElseThrow(()-> new RuntimeException("Account not found"));

        prepareTransactionPin(account);

        account.setBalance(new BigDecimal("10000"));
        accountRepository.saveAndFlush(account);

        String transactionId = "DUP-" + UUID.randomUUID();

        accountService.deposit(4L,transactionId,new BigDecimal("2000"),TEST_PIN);

        assertThrows(DuplicateTransactionException.class,()->{
            accountService.deposit(4L,transactionId,new BigDecimal("2000"),TEST_PIN);
        });

        Account updated = accountRepository.findById(4L).orElseThrow(()-> new RuntimeException("Account not found"));

        BigDecimal expectedBalance = new BigDecimal("12000");

        System.out.println("Transaction ID: "+ transactionId);
        System.out.println("Expected balance: " + expectedBalance);
        System.out.println("Actual balance: " + updated.getBalance());

        assertEquals(0,updated.getBalance().compareTo(expectedBalance),"Duplicate transaction must not update balance twice");
    }

    @Test
    void testDuplicateWithdrawalTransactionId(){

        Account account = accountRepository.findById(4L).orElseThrow(()-> new RuntimeException("Account not found"));

        prepareTransactionPin(account);

        account.setBalance(new BigDecimal("10000"));
        accountRepository.saveAndFlush(account);

        String transactionId = "DUP-W-" + UUID.randomUUID();

        accountService.withdrawal(4L,transactionId,new BigDecimal("2000"),TEST_PIN);

        assertThrows(DuplicateTransactionException.class,()->{
            accountService.withdrawal(4L,transactionId,new BigDecimal("2000"), TEST_PIN);
        });

        Account updated = accountRepository.findById(4L).orElseThrow(()-> new RuntimeException("Account not found"));

        BigDecimal expectedBalance = new BigDecimal("8000");

        assertEquals(0,updated.getBalance().compareTo(expectedBalance),"Duplicate withdrawal must not update balance twice");
    }

    @Test
    void testDuplicateTransferTransactionId(){
        Account sender = accountRepository.findById(4L).orElseThrow(()-> new RuntimeException("Sender not found"));

        Account receiver = accountRepository.findById(5L).orElseThrow(()-> new RuntimeException("Receiver not found"));

        prepareTransactionPin(sender);

        sender.setBalance(new BigDecimal("10000"));
        receiver.setBalance(new BigDecimal("5000"));

        accountRepository.saveAndFlush(sender);
        accountRepository.saveAndFlush(receiver);

        String transactionId = "DUP-T-" + UUID.randomUUID();

        accountService.transfer(transactionId,4L,5L,new BigDecimal("2000"),TEST_PIN);

        assertThrows(DuplicateTransactionException.class,()->{
            accountService.transfer(transactionId,4L,5L,new BigDecimal("2000"),TEST_PIN);
        });

        Account updatedsender = accountRepository.findById(4L).orElseThrow();
        Account updatedreceiver = accountRepository.findById(5L).orElseThrow();

        assertEquals(0,updatedsender.getBalance().compareTo(new BigDecimal("8000")),"Duplicate transfer must not deduct sender balance twice");
        assertEquals(0,updatedreceiver.getBalance().compareTo(new BigDecimal("7000")),"Duplicate transfer must not credit receiver balance twice");
    }
}
