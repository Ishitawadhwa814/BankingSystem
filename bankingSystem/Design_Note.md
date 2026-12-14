# Design Note
## Multi-Threaded Banking Transaction Processing System

### 1. Overview

The Multi-Threaded Banking Transaction Processing System is developed using Java, Spring Boot, Spring Data JPA, and PostgreSQL. It supports essential banking operations such as deposits, withdrawals, and fund transfers while maintaining data consistency during concurrent transaction processing.

The system also includes customer authentication, transaction PIN verification, beneficiary management, transaction monitoring, and administrative reports.

### 2. Transaction Management

The system uses Spring's `@Transactional` annotation to manage database transactions.

Deposit, withdrawal, and fund transfer operations are executed within database transactions. This ensures that related database changes are committed together. If an error occurs during processing, the transaction is rolled back to prevent partial updates.

This approach helps maintain consistency between account balances and transaction records.

### 3. Concurrency Control and Locking Strategy

The system uses pessimistic write locking through JPA's `PESSIMISTIC_WRITE` lock strategy.

The `AccountRepository` locks account records before their balances are modified. This prevents multiple concurrent transactions from modifying the same account balance simultaneously.

For fund transfers, both sender and receiver accounts are locked in ascending account ID order. Using a consistent locking order helps reduce the possibility of deadlocks when multiple transfers execute concurrently.

This strategy was selected to prioritize data consistency and prevent incorrect balance updates during concurrent operations.

### 4. Idempotency and Duplicate Transaction Prevention

Each transaction is identified using a unique transaction ID.

Before processing a transaction, the system checks whether the transaction ID has already been used. Duplicate transaction IDs are rejected to prevent the same financial operation from being applied multiple times.

Database-level unique constraints provide an additional layer of protection against duplicate transaction records.

### 5. Validation and Exception Handling

The system performs validations before processing banking operations. These include:

- Checking whether the requested account exists and is active.
- Validating transaction amounts.
- Checking sufficient balance before withdrawals and transfers.
- Verifying the transaction PIN.
- Checking for duplicate transaction IDs.

Custom exceptions are used to handle conditions such as insufficient balance, duplicate transactions, invalid requests, and missing resources.

Failed transactions are recorded to support tracking and investigation of unsuccessful operations.

### 6. Database Design and Auditability

PostgreSQL is used as the relational database, with Spring Data JPA handling database interactions.

The database contains tables for customers, accounts, transactions, failed transactions, transaction audits, and beneficiaries.

Primary keys, foreign keys, unique constraints, and balance validation constraints help maintain data integrity.

The transaction and audit records provide a history of banking operations. SQL queries are also provided for administrative reporting and transaction analysis.

### 7. Logging and Testing

SLF4J-based application logging is implemented in the `AccountService` to capture important transaction-processing information, including transaction details and processing outcomes.

A separate `test_logs.txt` file stores test execution output.

The project includes JUnit tests covering concurrent deposits, withdrawals, and transfers, duplicate transaction prevention, transaction PIN validation, and rollback scenarios.

These tests are designed to verify transaction reliability and data consistency under different conditions.

### 8. Performance Analysis

The system was evaluated using a workload of 50,000 transactions consisting of:

- 20,000 deposits
- 15,000 withdrawals
- 15,000 fund transfers

The workload was executed using four different thread configurations.

| Threads | Execution Time (ms) | Throughput (TPS) |
|---:|---:|---:|
| 1 | 77,293 | 646.89 |
| 5 | 29,738 | 1,681.34 |
| 10 | 25,803 | 1,937.73 |
| 20 | 31,712 | 1,576.66 |

All 50,000 transactions completed successfully with zero failures in the recorded performance results.

The highest throughput was achieved with 10 threads at 1,937.73 transactions per second. Increasing the thread count to 20 reduced throughput, suggesting that additional concurrency introduced overhead and did not improve overall performance.

Therefore, 10 threads provided the best performance among the tested configurations.

### 9. Conclusion

The system combines Spring transaction management, pessimistic locking, duplicate transaction prevention, input validation, exception handling, and audit records to support reliable banking operations.

Concurrency testing and performance evaluation demonstrate how the system handles multiple transactions while maintaining data consistency. The performance results also highlight the importance of selecting an appropriate thread count for efficient transaction processing.