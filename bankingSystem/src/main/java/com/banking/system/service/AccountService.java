package com.banking.system.service;

import com.banking.system.dto.TransactionDTO;
import com.banking.system.entity.*;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.CustomerRepository;
import com.banking.system.repository.TransactionAuditRepository;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;
import com.banking.system.exception.ResourceNotFoundException;
import com.banking.system.exception.DuplicateTransactionException;
import com.banking.system.exception.InsufficientBalanceException;
import com.banking.system.exception.InvalidRequestException;
import org.springframework.stereotype.Service;
import com.banking.system.repository.TransactionRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.banking.system.exception.AuthenticationException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


@Service
public class AccountService {

    private static final Logger logger = LoggerFactory.getLogger(AccountService.class);
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final FailedTransactionService failedTransactionService;
    private final CustomerRepository customerRepository;
    private final TransactionAuditRepository transactionAuditRepository;
    private final PasswordEncoder passwordEncoder;

    // Initializes all required repositories and services.
    public AccountService(AccountRepository accountRepository, TransactionRepository transactionRepository, FailedTransactionService failedTransactionService, CustomerRepository customerRepository, TransactionAuditRepository transactionAuditRepository, PasswordEncoder passwordEncoder) {

        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.failedTransactionService = failedTransactionService;
        this.customerRepository = customerRepository;
        this.transactionAuditRepository = transactionAuditRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Saves details of a rejected transaction attempt.

    private void saveRejectedAttempt(String transactionId, Long accountId, Long receiverAccountId, String error, String reason){

        FailedTransaction failed = new FailedTransaction();

        failed.setRequestTransactionId(transactionId);
        failed.setRequestedAccountId(accountId);

        if(receiverAccountId!=null){
            failed.setRequestedReceiverAccountId(receiverAccountId);
        }

        failed.setError(error);
        failed.setReason(reason);
        failed.setTime(LocalDateTime.now());

        failedTransactionService.saveFailed(failed);
    }
    // Verifies the customer's transaction PIN.

    private void verifyTransactionPin(Account account, String transactionPin){

        Customer customer = account.getCustomer();

        if(customer==null || customer.getPinHash()==null || customer.getPinHash().isBlank()) {

            throw new InvalidRequestException("Transaction PIN is not set.Please set your PIN first");
        }
            if(transactionPin==null || !transactionPin.matches("\\d{6}")){
                throw new InvalidRequestException("Transaction PIN must contain exactly 6 digits");
            }

            if(!passwordEncoder.matches(transactionPin,customer.getPinHash())){
                throw new AuthenticationException("Incorrect transaction PIN");
        }
    }

    //Account Creation

    @Transactional
    public Account createAccount(Long customerId) {

        Customer customer = customerRepository.findById(customerId).orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Long nextnumber = accountRepository.getNextAccountNumberSequence();

        String accountNumber = "ACC" + nextnumber;

        Account account = new Account(accountNumber, BigDecimal.ZERO, "ACTIVE");
        account.setCustomer(customer);
        return accountRepository.save(account);
    }

    // Deposit

    @Transactional
    public Account deposit(Long accountId, String transactionId, BigDecimal amount, String transactionPin) {

        long start = System.nanoTime();

        logger.info("Deposit request received | Transaction ID: {} | Account ID: {} | Amount: {} | Thread: {}", transactionId, accountId, amount, Thread.currentThread().getName());

        if (transactionRepository.existsByTransactionId(transactionId)) {

            saveRejectedAttempt(transactionId,accountId,null,"DUPLICATE_TRANSACTION_ID","Duplicate deposit transaction ID");

            throw new DuplicateTransactionException("Duplicate transaction ID");
        }

        Account account = accountRepository.findByIdForUpdate(accountId).orElse(null);

        if (account == null) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, null, null, "Deposit", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);
            transaction.setRequestedAccountId(accountId);
            transaction.setFailureReason("Account not found");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_NOT_FOUND", "Account does not exist", now);

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Deposit rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "ACCOUNT_NOT_FOUND", Thread.currentThread().getName());
            throw new ResourceNotFoundException("Account not found");
        }

        try {
            verifyTransactionPin(account, transactionPin);
        }catch(InvalidRequestException | AuthenticationException ex){

            saveRejectedAttempt(transactionId,accountId,null,"PIN_VALIDATION_FAILED",ex.getMessage());

            throw ex;
        }

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, account, null, "Deposit", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);
            transaction.setFailureReason("Account is inactive");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_INACTIVE", "Cannot deposit into an inactive account", now);

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Deposit rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "ACCOUNT_INACTIVE", Thread.currentThread().getName());

            throw new InvalidRequestException("Account is inactive");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, account, null, "Deposit", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);
            transaction.setFailureReason("Invalid deposit amount");

            FailedTransaction failedTransaction = new FailedTransaction(
                    transaction,
                    "INVALID_AMOUNT", "Deposit amount must be greater than zero",
                    now
            );
            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Deposit rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "INVALID_AMOUNT", Thread.currentThread().getName());

            throw new InvalidRequestException("Deposit amount must be greater than zero");
        }


        BigDecimal updateBalance = account.getBalance().add(amount);

        account.setBalance(updateBalance);

        Account saved = accountRepository.save(account);

        Transaction transaction = new Transaction(transactionId, saved, null, "Deposit", amount, "SUCCESS", LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);
        long duration = (System.nanoTime() - start) / 1_000_000;

        TransactionAudit audit = new TransactionAudit(savedTransaction, LocalDateTime.now(), Thread.currentThread().getName(), duration);
        transactionAuditRepository.save(audit);

        logger.info("Deposit completed | Transaction ID: {} | Account ID:{} | Amount: {} | Result: SUCCESS | Duration: {} ms | Thread: {}", transactionId, accountId, amount, duration, Thread.currentThread().getName());
        return saved;
    }

    // Withdrawal

    @Transactional
    public Account withdrawal(Long accountId, String transactionId, BigDecimal amount, String transactionPin) {

        long start = System.nanoTime();

        logger.info("Withdrawal request received | Transaction ID: {} | Account ID:{} | Amount: {} | Thread: {}", transactionId, accountId, amount, Thread.currentThread().getName());

        if (transactionRepository.existsByTransactionId(transactionId)) {

            saveRejectedAttempt(transactionId,accountId,null,"DUPLICATE_TRANSACTION_ID","Duplicate withdrawal transaction ID");

            throw new DuplicateTransactionException("Duplicate transaction ID");
        }
        Account account = accountRepository.findByIdForUpdate(accountId).orElse(null);

        if (account == null) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, null, null, "Withdrawal", amount == null ? BigDecimal.ZERO : amount, "FAILED", now
            );

            transaction.setRequestedAccountId(accountId);
            transaction.setFailureReason("Account not found");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_NOT_FOUND", "Account does not exist", now
            );

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Withdrawal rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "ACCOUNT_NOT_FOUND", Thread.currentThread().getName());

            throw new ResourceNotFoundException("Account not found");
        }

        try {
            verifyTransactionPin(account, transactionPin);
        }catch(InvalidRequestException | AuthenticationException ex){

            saveRejectedAttempt(transactionId,accountId,null,"PIN_VALIDATION_FAILED",ex.getMessage());

            throw ex;
        }

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, account, null, "Withdrawal", amount == null ? BigDecimal.ZERO : amount, "FAILED", now
            );

            transaction.setFailureReason("Account is inactive");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_INACTIVE", "Cannot withdraw from an inactive account", now
            );

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Withdrawal rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "ACCOUNT_INACTIVE", Thread.currentThread().getName());
            throw new InvalidRequestException("Account is inactive");
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, account, null, "Withdrawal", amount == null ? BigDecimal.ZERO : amount, "FAILED", now
            );

            transaction.setFailureReason("Invalid withdrawal amount");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "INVALID_AMOUNT", "Withdrawal amount must be greater than zero", now);

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Withdrawal rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "INVALID_AMOUNT", Thread.currentThread().getName());

            throw new InvalidRequestException("Withdrawal amount must be greater than zero");

        }

        if (account.getBalance().compareTo(amount) < 0) {
            LocalDateTime now = LocalDateTime.now();

            Transaction transaction = new Transaction(transactionId, account, null, "Withdrawal", amount, "FAILED", now
            );
            transaction.setRequestedAccountId(accountId);
            transaction.setFailureReason("Insufficient balance");
            FailedTransaction failedTransaction = new FailedTransaction(transaction, "INSUFFICIENT_BALANCE", "Insufficient balance in account", now
            );

            failedTransaction.setRequestedAccountId(accountId);
            failedTransaction.setRequestTransactionId(transactionId);

            failedTransactionService.saveFailed(failedTransaction);
            logger.warn("Withdrawal rejected | Transaction ID: {} | Account ID: {} | Reason: {} | Thread: {}", transactionId, accountId, "INSUFFICIENT_BALANCE", Thread.currentThread().getName());

            throw new InsufficientBalanceException("Insufficient balance");
        }

        BigDecimal updateBalance = account.getBalance().subtract(amount);
        account.setBalance(updateBalance);

        Account saved = accountRepository.save(account);

        Transaction transaction = new Transaction(transactionId, saved, null, "Withdrawal", amount, "SUCCESS", LocalDateTime.now()
        );
        Transaction savedTransaction = transactionRepository.save(transaction);
        long duration = (System.nanoTime() - start) / 1_000_000;

        TransactionAudit audit = new TransactionAudit(savedTransaction, LocalDateTime.now(), Thread.currentThread().getName(), duration);
        transactionAuditRepository.save(audit);

        logger.info("Withdrawal completed | Transaction ID: {} | Account ID: {} | Amount: {} | Result: SUCCESS | Duration: {} ms | Thread: {}", transactionId, accountId, amount,duration, Thread.currentThread().getName());
        return saved;
    }

    // Fetches all transactions associated with an account.
    public List<TransactionDTO> getTransactionHistory(Long accountId) {

        List<Transaction> transactions = transactionRepository.findByAccount_IdOrReceiverAccount_Id(accountId, accountId);
        List<TransactionDTO> history = new ArrayList<>();

        for (Transaction transaction : transactions) {

            String accountNumber;
            String debitOrCredit;

            if (transaction.getAccount() != null && transaction.getAccount().getId().equals(accountId)) {

                accountNumber = transaction.getAccount().getAccountNumber();
            } else if (transaction.getReceiverAccount() != null) {
                accountNumber = transaction.getReceiverAccount().getAccountNumber();
            } else {
                continue;
            }
            if ("Deposit".equalsIgnoreCase(transaction.getType())) {
                debitOrCredit = "CREDIT";
            } else if ("Withdrawal".equalsIgnoreCase(transaction.getType())) {
                debitOrCredit = "DEBIT";
            } else if ("Transfer".equalsIgnoreCase((transaction.getType()))) {
                if (transaction.getAccount() != null && transaction.getAccount().getId().equals(accountId)) {
                    debitOrCredit = "DEBIT";
                } else {
                    debitOrCredit = "CREDIT";
                }
            } else {
                debitOrCredit = "UNKNOWN";
            }
            TransactionDTO dto = new TransactionDTO(transaction.getTransactionId(), accountNumber, transaction.getType(), transaction.getAmount(), transaction.getStatus(), transaction.getTimestamp(), debitOrCredit
            );
            history.add(dto);
        }
        return history;
    }

    // Fetches only transfer transactions associated with an account.
    public List<TransactionDTO> getTransferHistory(Long accountId) {
        List<Transaction> transactions = transactionRepository.findByAccount_IdAndTypeIgnoreCaseOrReceiverAccount_IdAndTypeIgnoreCase(accountId, "TRANSFER", accountId, "TRANSFER");

        List<TransactionDTO> history = new ArrayList<>();

        for (Transaction transaction : transactions) {
            String accountNumber;
            String debitOrCredit;

            if (transaction.getAccount() != null && transaction.getAccount().getId().equals(accountId)) {
                accountNumber = transaction.getAccount().getAccountNumber();
                debitOrCredit = "DEBIT";
            } else if (transaction.getReceiverAccount() != null && transaction.getReceiverAccount().getId().equals(accountId)) {
                accountNumber = transaction.getReceiverAccount().getAccountNumber();
                debitOrCredit = "CREDIT";
            } else {
                continue;
            }

            TransactionDTO dto = new TransactionDTO(transaction.getTransactionId(), accountNumber, transaction.getType(), transaction.getAmount(), transaction.getStatus(), transaction.getTimestamp(), debitOrCredit);
            history.add(dto);
        }
        return history;
    }

    @Transactional
    public void transfer(String transactionId, Long senderId, Long receiverId, BigDecimal amount, String transactionPin) {

        if (transactionId == null || transactionId.isBlank()) {
            throw new InvalidRequestException("Transaction ID cannot be empty");
        }

        if (senderId == null || receiverId == null) {
            throw new InvalidRequestException("Sender ID and receiver ID cannot be null");
        }

        long start = System.nanoTime();

        logger.info("Transfer request received | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Thread: {}", transactionId, senderId, receiverId, Thread.currentThread().getName());

        if (transactionRepository.existsByTransactionId(transactionId)) {
            LocalDateTime now = LocalDateTime.now();
            FailedTransaction failed = new FailedTransaction();
            failed.setRequestTransactionId(transactionId);
            failed.setError("DUPLICATE_TRANSACTION_ID");
            failed.setReason("Duplicate transaction ID found");
            failed.setTime(now);
            failedTransactionService.saveFailed(failed);

            logger.warn("Transfer rejected | Transaction ID: {} | Reason: {} | Thread: {}", transactionId, "DUPLICATE_TRANSACTION_ID", Thread.currentThread().getName());

            throw new DuplicateTransactionException("Duplicate Transaction ID found");

        }

        if (senderId.equals(receiverId)) {
            LocalDateTime now = LocalDateTime.now();
            Transaction transaction = new Transaction(transactionId, null, null, "TRANSFER", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);

            transaction.setFailureReason("Sender and receiver accounts are same");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "SAME_ACCOUNT_NUMBER", "Cannot transfer money to same account", now);
            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Transferrejected | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Reason: {} | Thread: {}", transactionId, senderId, receiverId, "SAME_ACCOUNT_TRANSFER", Thread.currentThread().getName());

            throw new InvalidRequestException("Cannot transfer to same account");
        }
        Account sender;
        Account receiver;

        if (senderId < receiverId) {
            sender = accountRepository.findByIdForUpdate(senderId).orElse(null);
            receiver = accountRepository.findByIdForUpdate(receiverId).orElse(null);
        } else {
            receiver = accountRepository.findByIdForUpdate(receiverId).orElse(null);
            sender = accountRepository.findByIdForUpdate(senderId).orElse(null);
        }
        if (sender == null || receiver == null) {

            LocalDateTime now = LocalDateTime.now();
            Transaction transaction = new Transaction(transactionId, sender, receiver, "TRANSFER", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);

            transaction.setRequestedAccountId(sender == null ? senderId : receiverId);

            transaction.setFailureReason("Sender or receiver account not found");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_NOT_FOUND", "Sender or receiver account does not exist", now);
            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Transfer rejected | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Reason:{} | Thread: {}", transactionId, senderId, receiverId, "ACCOUNT_NOT_FOUND", Thread.currentThread().getName());

            throw new ResourceNotFoundException("Sender or receiver account not found");
        }

        try {
            verifyTransactionPin(sender, transactionPin);
        }catch(InvalidRequestException | AuthenticationException ex){

            saveRejectedAttempt(transactionId,senderId,receiverId,"PIN_VALIDATION_FAILED",ex.getMessage());

            throw ex;
        }

        if (!"ACTIVE".equalsIgnoreCase(sender.getStatus()) || !"ACTIVE".equalsIgnoreCase(receiver.getStatus())) {

            LocalDateTime now = LocalDateTime.now();
            Transaction transaction = new Transaction(transactionId, sender, receiver, "TRANSFER", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);

            transaction.setFailureReason("Sender or receiver account is inactive");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "ACCOUNT_INACTIVE", "Both accounts must be active for a transfer", now);
            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Transfer rejected | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Reason:{} | Thread: {}", transactionId, senderId, receiverId, "ACCOUNT_INACTIVE", Thread.currentThread().getName());

            throw new InvalidRequestException("Both accounts must be active");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            LocalDateTime now = LocalDateTime.now();
            Transaction transaction = new Transaction(transactionId, sender, receiver, "TRANSFER", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);

            transaction.setFailureReason("Invalid transfer amount");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "INVALID_AMOUNT", "Transfer amount must be greater than zero", now);
            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Transfer rejected | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Reason:{} | Thread: {}", transactionId, senderId, receiverId, "INVALID_AMOUNT", Thread.currentThread().getName());

            throw new InvalidRequestException("Transfer amount must be greater than zero");
        }
        if (sender.getBalance().compareTo(amount) < 0) {

            LocalDateTime now = LocalDateTime.now();
            Transaction transaction = new Transaction(transactionId, sender, receiver, "TRANSFER", amount == null ? BigDecimal.ZERO : amount, "FAILED", now);

            transaction.setFailureReason("Insufficient balance");

            FailedTransaction failedTransaction = new FailedTransaction(transaction, "INSUFFICIENT_BALANCE", "Insufficient balance in sender account", now);

            failedTransaction.setRequestedAccountId(senderId);
            failedTransaction.setRequestedReceiverAccountId(receiverId);

            failedTransactionService.saveFailed(failedTransaction);

            logger.warn("Transfer rejected | Transaction ID: {} | Sender ID: {} | Receiver ID: {} | Reason:{} | Thread: {}", transactionId, senderId, receiverId, "INSUFFICIENT_BALANCE", Thread.currentThread().getName());

            throw new InsufficientBalanceException("Insufficient balance");
        }
        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        accountRepository.save(sender);
        accountRepository.save(receiver);

        Transaction transaction = new Transaction(transactionId, sender, receiver, "TRANSFER", amount, "SUCCESS", LocalDateTime.now());

        Transaction savedTransaction = transactionRepository.save(transaction);
        long duration = (System.nanoTime() - start) / 1_000_000;

        TransactionAudit audit = new TransactionAudit(savedTransaction, LocalDateTime.now(), Thread.currentThread().getName(), duration);
        transactionAuditRepository.save(audit);


        logger.info("Transfer completed | Transaction ID: {} | Amount: {} | Result: SUCCESS | Duration: {} ms | Thread: {}", transactionId, amount, duration, Thread.currentThread().getName());

    }

    public Page<TransactionDTO> getAllTransactionHistory(
            int page, int size, String searchTerm, String statusFilter, String typeFilter) {

        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Invalid page or page size");
        }

        Pageable pageable = PageRequest.of(page, size);

        String search = searchTerm == null ? "" : searchTerm.trim().toLowerCase();
        String status = statusFilter == null ? "ALL" : statusFilter.trim().toUpperCase();
        String type = typeFilter == null ? "ALL" : typeFilter.trim().toUpperCase();

        if (!status.equals("ALL") && !status.equals("SUCCESS") && !status.equals("FAILED")) {
            throw new InvalidRequestException("Status filter must be ALL, SUCCESS or FAILED");
        }

        if (!type.equals("ALL") && !type.equals("DEPOSIT")
                && !type.equals("WITHDRAWAL") && !type.equals("TRANSFER")) {
            throw new InvalidRequestException("Invalid transaction type filter");
        }

        List<Transaction> allTransactions =
                transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "timestamp"));

        List<Transaction> filteredTransactions = allTransactions.stream()
                .filter(transaction -> {

                    String transactionId = transaction.getTransactionId() == null
                            ? "" : transaction.getTransactionId().toLowerCase();

                    String accountNumber = "";

                    if (transaction.getAccount() != null) {
                        accountNumber = transaction.getAccount().getAccountNumber();
                    } else if (transaction.getReceiverAccount() != null) {
                        accountNumber = transaction.getReceiverAccount().getAccountNumber();
                    }

                    String transactionType = transaction.getType() == null
                            ? "" : transaction.getType().toUpperCase();

                    String transactionStatus = transaction.getStatus() == null
                            ? "" : transaction.getStatus().toUpperCase();

                    boolean matchesSearch = search.isEmpty()
                            || transactionId.contains(search)
                            || (accountNumber != null && accountNumber.toLowerCase().contains(search))
                            || transactionType.toLowerCase().contains(search)
                            || transactionStatus.toLowerCase().contains(search);

                    boolean matchesStatus = status.equals("ALL")
                            || transactionStatus.equals(status);

                    boolean matchesType = type.equals("ALL")
                            || transactionType.equals(type);

                    return matchesSearch && matchesStatus && matchesType;
                })
                .toList();

        List<TransactionDTO> result = filteredTransactions.stream()
                .skip((long) page * size)
                .limit(size)
                .map(transaction -> {

                    String accountNumber;
                    String debitOrCredit;

                    if (transaction.getAccount() != null) {
                        accountNumber = transaction.getAccount().getAccountNumber();
                        debitOrCredit = "DEBIT";
                    } else if (transaction.getReceiverAccount() != null) {
                        accountNumber = transaction.getReceiverAccount().getAccountNumber();
                        debitOrCredit = "CREDIT";
                    } else {
                        accountNumber = "N/A";
                        debitOrCredit = "UNKNOWN";
                    }

                    return new TransactionDTO(
                            transaction.getTransactionId(),
                            accountNumber,
                            transaction.getType(),
                            transaction.getAmount(),
                            transaction.getStatus(),
                            transaction.getTimestamp(),
                            debitOrCredit
                    );
                })
                .toList();

        return new PageImpl<>(result, pageable, filteredTransactions.size());
    }

    public Page<Account> getAllAccounts(int page, int size, String searchTerm, String searchType, String statusFilter) {

        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Invalid page or page size");
        }

        String search = searchTerm == null ? "" : searchTerm.trim().toLowerCase();
        String type = searchType == null ? "accountNumber" : searchType.trim();
        String status = statusFilter == null ? "ALL" : statusFilter.trim().toUpperCase();

        if (!status.equals("ALL") && !status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new InvalidRequestException("Status filter must be ALL, ACTIVE or INACTIVE");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));

        Specification<Account> specification = (root, query, cb) -> {

            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();

            if (!search.isEmpty()) {

                String pattern = "%" + search + "%";

                switch (type) {

                    case "id":
                        try {
                            Long accountId = Long.valueOf(search);
                            predicates.add(cb.equal(root.get("id"), accountId));
                        } catch (NumberFormatException e) {
                            predicates.add(cb.disjunction());
                        }
                        break;

                    case "accountNumber":
                        predicates.add(cb.like(cb.lower(root.get("accountNumber")), pattern));
                        break;

                    default:
                        break;
                }
            }

            if (!status.equals("ALL")) {
                predicates.add(cb.equal(cb.upper(root.get("status")), status));
            }

            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        return accountRepository.findAll(specification, pageable);
    }

    public List<Account> getAccountsByCustomerId(Long customerId) {
        return accountRepository.findByCustomer_Id(customerId);
    }

    public List<FailedTransaction> getFailedTransactionByCustomerId(Long customerId) {

        List<Account> accounts = accountRepository.findByCustomer_Id(customerId);

        List<Long> accountIds = accounts.stream().map(Account::getId).toList();

        return failedTransactionService.getFailedTransactionsByAccountIds(accountIds);
    }

    public Account getAccountByNumber(String accountNumber) {

        return accountRepository.findByAccountNumber(accountNumber).orElseThrow(() -> new ResourceNotFoundException("Account not found"
        ));
    }

    @Transactional
    public Account updateAccountStatus(Long accountId, String status){

        if(status == null || (!status.equalsIgnoreCase("ACTIVE") && !status.equalsIgnoreCase("INACTIVE"))){

            throw new InvalidRequestException("Status must be ACTIVE or INACTIVE");
        }

        Account account = accountRepository.findById(accountId).orElseThrow(()-> new ResourceNotFoundException("Account not found"));

        account.setStatus(status.toUpperCase());

        return accountRepository.save(account);
    }
}



