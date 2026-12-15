# Multi-Threaded Banking Transaction Processing System

A full-stack banking application developed using **Java, Spring Boot, React, and PostgreSQL**. The system provides separate Admin and Customer panels for managing customers, bank accounts, and banking transactions.

Administrators can create customers and accounts, monitor transactions, view failed transactions, and access reports. Customers can activate their accounts, log in, view their linked accounts, and perform deposits, withdrawals, and fund transfers.

The project focuses on reliable transaction processing through database transactions, pessimistic locking, duplicate transaction prevention, audit logging, concurrency testing, and performance evaluation.

---

## Tech Stack

| Component | Technology |
|---|---|
| Programming Language | Java 21 |
| Backend Framework | Spring Boot |
| Frontend | React 19 |
| Database | PostgreSQL 18 |
| ORM | Spring Data JPA / Hibernate |
| Build Tool | Maven |
| Frontend Build Tool | Vite |
| Security | Spring Security, BCrypt Password Encoder |
| Testing | JUnit 5, Spring Boot Test |
| API Testing | Postman |

---

## Features

### 1. Admin Panel

- Admin dashboard displaying customer, account, and transaction statistics.
- Create new customers and automatically generate their first bank account.
- Generate unique account numbers and customer activation codes.
- Create additional accounts for existing customers.
- View customer information and associated accounts.
- Monitor account balances and account status.
- View all banking transactions.
- View failed transactions and their failure reasons.
- Access five reports for transaction analysis.

### 2. Customer Authentication

- First-time account activation using an account number and activation code.
- Password setup during account activation.
- Activation codes have a 24-hour validity period and can only be used once.
- Customer login using an account number and password.
- Passwords are protected using BCrypt hashing.

### 3. Customer Panel

- View linked bank accounts and available balances.
- Deposit money into an active account.
- Withdraw money after account and balance validation.
- Transfer funds to another bank account.
- View transaction history for selected accounts.
- Set and verify a transaction PIN for banking operations.

### 4. Reports and Analytics

The Admin Panel provides five reports:

1. **Top 10 Accounts by Transaction Activity:** Displays accounts ranked by successful transaction count and total transaction amount.
2. **Failed Transactions by Reason:** Groups failed transactions according to their failure reasons.
3. **Daily Transaction Summary:** Displays daily transaction counts and amounts grouped by transaction type.
4. **High Activity Accounts:** Identifies accounts with more than five transactions.
5. **Customer Transaction History:** Retrieves transaction details using a Customer ID or Account Number.

### 5. Transaction Reliability and Concurrency

- **Duplicate Transaction Prevention:** Prevents duplicate transaction IDs from being processed more than once.
- **Pessimistic Locking:** Uses database-level locks to protect account balances during concurrent operations.
- **Transactional Management:** Uses Spring's `@Transactional` annotation to maintain consistency during banking operations.
- **Consistent Lock Ordering:** Locks sender and receiver accounts in ascending account ID order during transfers to reduce deadlock risk.
- **Failed Transaction Tracking:** Stores unsuccessful transaction attempts and their failure details.
- **Audit Logging:** Maintains transaction audit information.
- **Exception Handling:** Uses custom exceptions and centralized exception handling for application errors.

---

## Project Architecture

The application follows a layered backend architecture.

| Layer | Responsibility |
|---|---|
| Configuration | Application and security configuration |
| Controllers | Handles incoming REST API requests |
| DTOs | Transfers request and response data |
| Entities | Represents database tables |
| Repositories | Database operations using Spring Data JPA |
| Services | Business logic, authentication, and transaction processing |

**Application flow:**

`React Frontend → Spring Boot REST APIs → Service Layer → Repository Layer → PostgreSQL`

---

## Project Structure

The project is organized into a Spring Boot backend, React frontend, and a separate database directory containing SQL scripts and execution screenshots.

```text
bankingSystem/
│
├── bankingSystem/                     # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/banking/system/
│   │   │   │   ├── config/
│   │   │   │   │   └── SecurityConfig.java
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application-example.properties
│   │   │
│   │   └── test/
│   │       └── java/com/banking/system/
│   │           ├── AccountServiceJunitTest.java
│   │           ├── BeneficiaryServiceJunitTest.java
│   │           ├── CustomerServiceJunitTest.java
│   │           ├── BankingPerformanceTest.java
│   │           ├── DepositConcurrencyTest.java
│   │           ├── WithdrawalConcurrencyTest.java
│   │           ├── TransferConcurrencyTest.java
│   │           ├── DuplicateTransactionTest.java
│   │           ├── RollbackTest.java
│   │           └── PinTest.java
│   │
│   ├── docs/                          # ER and architecture diagrams
│   │   ├── er-diagram.png
│   │   └── system-architecture.png
│   ├── Design_Note.md
│   ├── README.md
│   ├── test_logs.txt
│   └── pom.xml
│
├── frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── database/                           # Database Scripts and Evidence
│   ├── screenshots/
│   │   ├── explain_analyze.png
│   │   ├── explain_analyze_results.txt
│   │   ├── report1.png
│   │   ├── report2.png
│   │   ├── report3.png
│   │   ├── report4.png
│   │   ├── report5.png
│   │   ├── schema_execution.png
│   │   └── seed_data_execution.png
│   │
│   ├── create_database.sql
│   ├── explain_analyze.sql
│   ├── indexes.sql
│   ├── reports.sql
│   ├── schema.sql
│   └── seed_data.sql
```

---

## Database Design

PostgreSQL is used to store customer information, account details, transaction records, failed transactions, and audit information.

The database contains six main tables:

| Table | Purpose |
|---|---|
| `customers` | Stores customer information and authentication details |
| `accounts` | Stores account numbers, balances, and account status |
| `transactions` | Stores successful transaction records |
| `failed_transactions` | Stores unsuccessful transaction attempts and reasons |
| `transaction_audit` | Stores transaction audit information |
| `beneficiaries` | Stores customer beneficiary details |

The database uses primary keys, foreign keys, unique constraints, and a non-negative balance constraint to maintain data integrity.

---

## SQL and Query Analysis

The project includes SQL scripts for:

- Database creation.
- Table and schema creation.
- Seed data insertion.
- Five reporting queries.
- Query execution analysis using PostgreSQL `EXPLAIN ANALYZE`.

The `database/explain_analyze.sql` file contains queries used to examine query execution plans and performance.

Database execution screenshots and query analysis evidence are available in:

`database/screenshots/`

---

## Database Setup

### Prerequisites

- Java 21
- PostgreSQL 18
- Node.js and npm
- IntelliJ IDEA or another Java IDE

### 1. Create the Main Database

Open pgAdmin or the PostgreSQL terminal and execute:

```sql
CREATE DATABASE banking_db;
```

Connect to `banking_db` before executing the next commands.

### 2. Create the Account Number Sequence

Execute:

```sql
CREATE SEQUENCE IF NOT EXISTS account_number_seq
    START WITH 1001
    INCREMENT BY 1;
```

This sequence is used by the backend when generating account numbers.

### 3. Execute Database Scripts

The SQL scripts are located inside the `database/` directory.

Execute the relevant scripts against `banking_db`:

- `database/schema.sql`
- `database/indexes.sql`
- `database/seed_data.sql`
- `database/reports.sql`
- `database/explain_analyze.sql` when performing query analysis.

The `create_database.sql` file contains the database creation script.

### 4. Configure Backend Database Credentials

Inside the backend project's `src/main/resources/` directory:

1. Copy `application-example.properties`.
2. Rename the copy to `application.properties`.
3. Configure your local PostgreSQL username and password.

Example configuration:

```properties
spring.application.name=bankingSystem
spring.datasource.url=jdbc:postgresql://localhost:5432/banking_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

For PowerShell, set the environment variables before starting the backend:

```powershell
$env:DB_USERNAME = "your_postgres_username"
$env:DB_PASSWORD = "your_postgres_password"
$env:ADMIN_USERNAME = "admin"
$env:ADMIN_PASSWORD = "choose_an_admin_password"
```

Log in to the Admin Panel using `ADMIN_USERNAME` (default `admin`) and the `ADMIN_PASSWORD` you set.

The application uses Hibernate's `ddl-auto=update` setting for entity-mapped tables. The account number sequence must also exist as shown above.

**Important:** Keep your local `application.properties` and database credentials out of the Git repository.

### 5. Performance Test Database

The performance test uses a separate database named `banking_performance_db`.

Create it if you intend to run the performance test:

```sql
CREATE DATABASE banking_performance_db;
```

Ensure the performance-test configuration uses the correct database and valid PostgreSQL credentials.

---

## Running the Application

### Backend

1. Open the nested `bankingSystem/` backend project in IntelliJ IDEA.
2. Configure the PostgreSQL connection.
3. Make sure the required database and account number sequence exist.
4. Run `BankingSystemApplication.java`.

The backend runs at:

`http://localhost:8080`

### Frontend

Open a terminal in the `frontend/` directory.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

---

## Automated Testing

The project uses JUnit 5 and Spring Boot Test.

Before running the tests, make sure `database/schema.sql` and `database/seed_data.sql` have been executed on `banking_db`. Some tests use seeded accounts (for example, account ID 4).

The test suite covers:

| Test | Purpose |
|---|---|
| `AccountServiceJunitTest` | Tests account service operations |
| `CustomerServiceJunitTest` | Tests customer service operations |
| `BeneficiaryServiceJunitTest` | Tests beneficiary service operations |
| `DepositConcurrencyTest` | Tests simultaneous deposits |
| `WithdrawalConcurrencyTest` | Tests simultaneous withdrawals and balance consistency |
| `TransferConcurrencyTest` | Tests concurrent fund transfers |
| `DuplicateTransactionTest` | Tests duplicate transaction ID prevention |
| `RollbackTest` | Tests transaction rollback behaviour |
| `PinTest` | Tests transaction PIN setup and verification |
| `BankingSystemApplicationTests` | Tests application context loading |
| `BankingPerformanceTest` | Evaluates performance under a large transaction workload |

### Recorded Test Results

The latest recorded automated test execution on December 14, 2026, completed successfully.

| Metric | Result |
|---|---:|
| Tests executed | 28 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |
| Build status | BUILD SUCCESS |

The recorded 28-test execution excluded `BankingPerformanceTest`, which is a separate performance test.

The `test_logs.txt` file in the backend folder (`bankingSystem/bankingSystem/`) contains the recorded test execution output.

### Running the Tests

From the backend folder (`bankingSystem/bankingSystem/`):

```bash
./mvnw test "-Dtest=!BankingPerformanceTest"
```

On Windows, use `mvnw.cmd` instead of `./mvnw`. The command above runs all tests except the performance test, which is run separately (below) because it takes several minutes.

To run the mandatory scenarios individually:

```bash
./mvnw test -Dtest=WithdrawalConcurrencyTest
./mvnw test -Dtest=DuplicateTransactionTest
```

To run the performance test:

```bash
./mvnw test -Dtest=BankingPerformanceTest#testBankingPerformance
```

The performance test uses `banking_performance_db` and runs the thread counts listed in the `threadCounts` array of `BankingPerformanceTest.java` (1, 5, 10 and 20 workers).

---

## Performance Testing

The project includes `BankingPerformanceTest.java`, which evaluates the system using a workload of 50,000 banking transactions.

### Transaction Workload

| Transaction Type | Number of Transactions |
|---|---:|
| Deposits | 20,000 |
| Withdrawals | 15,000 |
| Fund Transfers | 15,000 |
| **Total** | **50,000** |

### Performance Test Configuration

- Total transactions: 50,000
- Test accounts: 100
- Transaction amount: ₹10
- Initial balance per test account: ₹1,00,000
- Batch size: 500
- Separate performance database: `banking_performance_db`

### Recorded Performance Results

| Worker Threads | Total Time | Successful | Failed | Throughput (TPS) |
|---:|---:|---:|---:|---:|
| 1 | 77.293 s | 50,000 | 0 | 646.89 |
| 5 | 29.738 s | 50,000 | 0 | 1,681.34 |
| 10 | 25.803 s | 50,000 | 0 | 1,937.73 |
| 20 | 31.712 s | 50,000 | 0 | 1,576.66 |

TPS = 50,000 transactions ÷ total time in seconds. All four runs used the same workload (same transaction mix, amounts and 100 test accounts), so the results are directly comparable. Every run completed all 50,000 transactions with zero failures.

### Performance Analysis

- Increasing the worker threads from 1 to 5 and then 10 improved transaction throughput.
- The best recorded throughput was achieved with 10 worker threads at approximately 1,937.73 transactions per second.
- Increasing the worker count to 20 reduced throughput compared with 10 threads.

This indicates that adding more threads does not always improve performance. Likely reasons for the drop at 20 threads:

- **Connection pool limit:** Spring Boot's default HikariCP pool holds 10 database connections. With 20 worker threads, about half of them wait for a free connection instead of doing work.
- **Row locks:** every deposit, withdrawal and transfer locks account rows (`PESSIMISTIC_WRITE`). With only 100 accounts, more threads means more of them waiting on the same rows.
- **Disk I/O:** each transaction commits several rows (transaction, audit, balance update), and commits are written to disk, which caps the useful parallelism.
- **Coordination overhead:** more threads add context switching and waiting without adding database capacity.

Running the same test with a larger connection pool would confirm the connection-pool effect.

---

## Logging and Exception Handling

The backend uses SLF4J logging in the transaction service layer to record transaction-related events.

The logs include relevant information such as transaction identifiers, account identifiers, operation details, thread information, results, and execution duration where recorded.

All unsuccessful outcomes, whether a rejected request (for example insufficient balance, invalid amount, inactive account, duplicate ID or wrong PIN) or a system error, are recorded with status `FAILED`. The specific cause is stored in the failure reason, so the two kinds can still be told apart.

The application also uses exception handling to manage errors such as:

- Insufficient account balance.
- Invalid transaction requests.
- Duplicate transaction IDs.
- Missing accounts or resources.
- Authentication failures.

The project includes a `test_logs.txt` file containing recorded test execution output.

---

## Design Documentation

The `Design_Note.md` file explains the main implementation decisions, including:

- Transaction boundaries using `@Transactional`.
- Pessimistic locking for concurrent account updates.
- Consistent account lock ordering during transfers.
- Duplicate transaction prevention.
- Validation and exception handling.
- Database design and auditability.
- Testing and performance observations.

---

## Project Deliverables

- Complete Spring Boot backend source code.
- React frontend.
- PostgreSQL database scripts.
- Seed data and reporting SQL queries.
- Query execution analysis.
- Database execution screenshots.
- Automated unit and concurrency tests.
- Sample test logs.
- Performance test results.
- Design documentation.