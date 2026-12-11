# Multi-Threaded Banking Transaction Processing System

A full-stack banking application developed using **Java 21, Spring Boot, React 19 and PostgreSQL 18**. The application provides separate Admin and Customer Panels for managing customers, bank accounts and banking transactions.

Administrators can create customers and bank accounts, monitor transactions, view failed transactions and access reports. Customers can activate their accounts, log in, view linked bank accounts and perform banking operations such as deposits, withdrawals and fund transfers.

The application also supports **Beneficiary Management**, allowing customers to save other customers' bank accounts, manage saved beneficiaries and transfer money directly to them.

The system focuses on reliable transaction processing using database transactions, pessimistic locking, duplicate transaction prevention, audit logging, concurrency handling and performance testing.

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
| API Testing | Postman |
| IDE | IntelliJ IDEA |
| Security | Spring Security and BCrypt Password Encoder |
| Testing Framework | JUnit 5 and Spring Boot Test |

---

## Features Implemented

### 1. Admin Panel

- **Admin Dashboard:** Displays statistics including total customers, total accounts, total transactions, successful transactions and failed transactions.
- **Customer Creation:** Admin can create new customers by entering their personal details.
- **Automatic Account Generation:** The system automatically creates the customer's first bank account when a new customer is created.
- **Account Number Generation:** A unique account number is generated automatically.
- **Activation Code Generation:** A unique 6-digit activation code is generated for the customer.
- **Customer Credentials:** The Admin Panel displays the generated account number and activation code.
- **Additional Account Creation:** Admin can create additional accounts for existing customers.
- **Customer Management:** View customer information and associated account details.
- **Account Management:** View account numbers, balances and account status.
- **Transaction Management:** View all banking transactions and their details.
- **Failed Transactions:** View unsuccessful transaction attempts and their failure reasons.
- **Reports and Analytics:** Access five reports to analyze account activity, transaction trends and customer transaction history.

### 2. Customer Authentication

- **First-Time Account Activation:** Customers activate their accounts using their account number and the activation code provided by the admin.
- **Password Setup:** Customers set their password during account activation.
- **Activation Code Expiry:** The activation code is valid for 24 hours and can only be used once.
- **Customer Login:** After activation, customers can log in using their account number and password.
- **Password Security:** Passwords and activation codes are stored as BCrypt hashes.

### 3. Customer Panel

- **Account Overview:** View linked bank accounts, account numbers, available balances and account status.
- **Deposit:** Add money to an active bank account.
- **Withdrawal:** Withdraw money after validating the account status and available balance.
- **Fund Transfer:** Transfer money from one bank account to another using the receiver's account number.
- **Transaction History:** View transaction records for the selected account, including deposits, withdrawals and transfers.

### 4. Beneficiary Management

- **Add Beneficiary:** Customers can add another customer's bank account as a beneficiary using the account number.
- **Account Validation:** The system verifies that the beneficiary account exists and is active before adding it.
- **Self-Account Validation:** Customers cannot add their own bank accounts as beneficiaries.
- **Duplicate Prevention:** Prevents customers from adding the same active beneficiary more than once.
- **View Beneficiaries:** Customers can view their saved beneficiaries, including account numbers, account holder names and beneficiary status.
- **Delete Beneficiary:** Customers can remove a saved beneficiary using soft deletion. The record is retained in the database with an INACTIVE status.
- **Beneficiary Reactivation:** Previously deleted beneficiaries can be added again. The existing record is reactivated instead of creating a duplicate record.
- **Transfer to Beneficiary:** Customers can transfer money directly to a saved beneficiary without manually entering the receiver's account number again.
- **Beneficiary Ownership Validation:** The system verifies that the selected beneficiary belongs to the logged-in customer before processing a transfer.
- **Account Status Validation:** Both sender and receiver accounts are checked before processing a beneficiary transfer.

### 5. Reports and Analytics

The Admin Panel provides five reports:

1. **Top 10 Accounts by Transaction Volume:** Displays the top 10 accounts ranked by transaction count, along with customer names and total transaction amounts.
2. **Failed Transactions Grouped by Reason:** Displays failed transaction counts and total failed amounts grouped by failure reason.
3. **Daily Transaction Summary:** Displays daily successful transaction counts and amounts grouped by transaction type.
4. **High Activity Accounts:** Identifies accounts with more than a specified number of transactions. The minimum transaction count can be adjusted using a filter.
5. **Customer Transaction History:** Retrieves transaction records using a Customer ID or Account Number, including transaction type, amount, status, failure reason and timestamp.

### 6. Transaction Reliability and Concurrency Handling

- **Duplicate Transaction Prevention:** Prevents the same transaction ID from being processed more than once.
- **Pessimistic Database Locking:** Uses database-level locking to prevent conflicting simultaneous updates to account balances.
- **Transactional Management:** Uses Spring's `@Transactional` annotation to maintain consistency during banking operations.
- **Transfer Lock Ordering:** Locks sender and receiver accounts in ascending account ID order during fund transfers.
- **Failed Transaction Tracking:** Records unsuccessful transaction attempts and their failure details.
- **Audit Logging:** Maintains transaction audit information, including timestamps, thread details and execution duration.
- **Error Handling:** Uses Spring's `ResponseStatusException` to return appropriate HTTP status codes for errors such as missing resources, duplicate transactions, invalid requests and authentication failures.

### 7. Automated Testing

The project uses JUnit 5 and Spring Boot Test for automated testing.

The test suite includes:

- **Deposit Concurrency Test:** Tests simultaneous deposit operations on an account.
- **Withdrawal Concurrency Test:** Tests simultaneous withdrawals and validates account balance consistency.
- **Transfer Concurrency Test:** Tests simultaneous fund transfers between accounts.
- **Duplicate Transaction Test:** Verifies that duplicate transaction IDs are rejected for deposits, withdrawals and transfers.
- **Rollback Test:** Tests transaction rollback behaviour during banking operations.
- **Application Context Test:** Verifies that the Spring Boot application context loads successfully.

### 8. Performance Testing

The project includes a dedicated performance test implemented in `BankingPerformanceTest.java` to evaluate the system under a workload of 50,000 banking transactions.

**Transaction Workload:**

| Transaction Type | Number of Transactions |
|---|---:|
| Deposits | 20,000 |
| Withdrawals | 15,000 |
| Fund Transfers | 15,000 |
| **Total** | **50,000** |

**Performance Test Configuration:**

- Multiple worker threads are used to execute transactions concurrently.
- Tests are performed using all four tested thread configurations.
- Batch Size: 500
- Test Accounts: 100
- Transaction Amount: ₹10.00
- Initial Test Account Balance: ₹1,00,000.00 per account
- Separate Performance Database Configuration: `banking_performance_db`

**Performance Metrics:**

- Total number of attempted transactions.
- Number of successful transactions.
- Number of failed transactions.
- Total execution time.
- Attempted Transactions Per Second (TPS).
- Successful Transactions Per Second (TPS).
- Failure reasons.

The performance test prints execution results and transaction statistics for the tested thread configurations in the test console.

---

## Project Architecture

The backend follows a layered architecture:

1. **Configuration Layer:** Contains application and security configuration.
2. **Controller Layer:** Handles incoming REST API requests.
3. **Service Layer:** Contains business logic, authentication, beneficiary management and transaction processing.
4. **Repository Layer:** Communicates with PostgreSQL through Spring Data JPA.
5. **Entity Layer:** Represents database tables and their relationships.
6. **DTO Layer:** Transfers data between API requests and responses.

The frontend is developed using React and communicates with the backend through REST APIs.

---

## Beneficiary API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/beneficiaries` | Add a beneficiary |
| GET | `/api/beneficiaries` | Retrieve the logged-in customer's beneficiaries |
| DELETE | `/api/beneficiaries/{beneficiaryId}` | Delete a beneficiary using soft deletion |
| POST | `/api/beneficiaries/transfer` | Transfer money to a saved beneficiary |

Customer authentication is handled through the existing HTTP session. The beneficiary endpoints use the logged-in customer's session to identify and authorize beneficiary operations.

---

## Database Design

The application uses PostgreSQL as its relational database.

The database contains entities for customers, accounts, transactions and beneficiaries, along with their associated relationships.

## Database Tables

The application uses PostgreSQL to store customer information, bank accounts, transaction records, beneficiary details, failed transaction information and audit logs.

| Table Name | Description |
|---|---|
| `customers` | Stores customer details and authentication-related information. |
| `accounts` | Stores bank account details, account numbers, balances and account statuses. |
| `transactions` | Stores deposit, withdrawal and fund transfer records, including transaction status and details. |
| `failed_transactions` | Stores unsuccessful transaction attempts along with their failure reasons and related transaction details. |
| `beneficiaries` | Stores the relationship between a customer and another customer's bank account, including beneficiary status and creation date. |
| `transactions_audits` | Stores transaction audit information such as timestamps, thread details and execution duration. |

### Beneficiary Table

| Column | Description |
|---|---|
| `id` | Primary key |
| `customer_id` | Customer who added the beneficiary |
| `beneficiary_account_id` | Beneficiary's bank account reference |
| `status` | Beneficiary status (ACTIVE / INACTIVE) |
| `created_at` | Date and time when the beneficiary was added |

### Failed Transactions

Stores information about unsuccessful banking transactions, helping administrators identify and investigate transaction failures.

### Transactions Audit Table

Maintains audit information for transaction processing, including timestamps, thread details and execution duration.

### Database Relationships

- One customer can have multiple bank accounts.
- One customer can have multiple beneficiaries.
- Each beneficiary record belongs to one customer and references one bank account.
- Failed transaction records are associated with unsuccessful transaction attempts.
- Audit records maintain information about transaction execution and processing.



### Beneficiary Relationships

- A customer can have multiple saved beneficiaries.
- A bank account can be referenced by multiple customers as a beneficiary.
- Each beneficiary record belongs to one customer and references one bank account.
- Deleting a beneficiary changes its status to INACTIVE instead of permanently removing the database record.

The ER diagram and SQL schema should include the Beneficiary entity and its relationships.

---

## Project Structure

```text
MultiThreadedBankingSystem/
│
├── bankingSystem/                         # Spring Boot Backend
│   │
│   ├── src/
│   │   │
│   │   ├── main/
│   │   │   │
│   │   │   ├── java/com/banking/system/
│   │   │   │   │
│   │   │   │   ├── config/
│   │   │   │   │   └── SecurityConfig.java
│   │   │   │   │
│   │   │   │   ├── controller/
│   │   │   │   │   ├── AdminController.java
│   │   │   │   │   ├── AuthController.java
│   │   │   │   │   ├── AccountController.java
│   │   │   │   │   ├── TransactionController.java
│   │   │   │   │   ├── CustomerController.java
│   │   │   │   │   ├── BeneficiaryController.java
│   │   │   │   │   └── ...
│   │   │   │   │
│   │   │   │   ├── dto/
│   │   │   │   │   ├── AddBeneficiaryDTO.java
│   │   │   │   │   ├── BeneficiaryDTO.java
│   │   │   │   │   ├── BeneficiaryTransferDTO.java
│   │   │   │   │   └── ...
│   │   │   │   │
│   │   │   │   ├── entity/
│   │   │   │   │   ├── Customer.java
│   │   │   │   │   ├── Account.java
│   │   │   │   │   ├── Transaction.java
│   │   │   │   │   ├── Beneficiary.java
│   │   │   │   │   └── ...
│   │   │   │   │
│   │   │   │   ├── repository/
│   │   │   │   │   ├── CustomerRepository.java
│   │   │   │   │   ├── AccountRepository.java
│   │   │   │   │   ├── TransactionRepository.java
│   │   │   │   │   ├── BeneficiaryRepository.java
│   │   │   │   │   └── ...
│   │   │   │   │
│   │   │   │   ├── service/
│   │   │   │   │   ├── CustomerService.java
│   │   │   │   │   ├── AccountService.java
│   │   │   │   │   ├── TransactionService.java
│   │   │   │   │   ├── BeneficiaryService.java
│   │   │   │   │   └── ...
│   │   │   │   │
│   │   │   │   └── BankingSystemApplication.java
│   │   │   │
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── application-example.properties
│   │   │
│   │   ├── test/
│   │   │   │
│   │   │   ├── java/com/banking/system/
│   │   │   │   ├── BankingPerformanceTest.java
│   │   │   │   ├── BankingSystemApplicationTests.java
│   │   │   │   ├── DepositConcurrencyTest.java
│   │   │   │   ├── WithdrawalConcurrencyTest.java
│   │   │   │   ├── TransferConcurrencyTest.java
│   │   │   │   ├── DuplicateTransactionTest.java
│   │   │   │   └── RollbackTest.java
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application-Test.properties
│   │   │
│   │   └── pom.xml
│   │
│   └── ...
│
├── frontend/                               # React Frontend
│   │
│   ├── src/
│   │   │
│   │   ├── components/
│   │   │   └── ...
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── CustomerLogin.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── Customers.jsx
│   │   │   ├── Accounts.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── FailedTransactions.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── ...
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── ...
│   │
│   ├── package.json
│   └── ...
│
├── README.md
└── ...
```

---

## Database Setup and Configuration

### 1. Install PostgreSQL

Install PostgreSQL 18 and make sure the PostgreSQL service is running.

### 2. Create the Main Database

Open pgAdmin's Query Tool or psql and execute:

```sql
CREATE DATABASE banking_db;
```

If the database already exists, skip this step.

### 3. Configure the Backend Connection

In the backend project's `src/main/resources/` directory, copy `application-example.properties` and name the copy `application.properties`.

Update the username and password for your local PostgreSQL installation.

Example configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/banking_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Set the `DB_USERNAME` and `DB_PASSWORD` environment variables before starting the backend.

The `application.properties` file should remain local and should not be committed to Git.

### 4. Database Schema

Hibernate's `ddl-auto=update` setting can automatically create or update tables based on the entity classes.

If the project also maintains separate SQL schema or database setup files, update those files to include the Beneficiary table and its foreign-key relationships.

---

## Running the Application

### Backend

1. Open the `bankingSystem` backend project in IntelliJ IDEA.
2. Configure the PostgreSQL connection.
3. Make sure the database is running.
4. Run `BankingSystemApplication.java`.

Backend URL:

`http://localhost:8080`

### Frontend

1. Open a terminal inside the `frontend/` directory.
2. Install the dependencies:

```bash
npm install
```

3. Start the React development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

---


