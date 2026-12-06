# Multi-Threaded Banking Transaction Processing System

A full-stack banking application developed using Java, Spring Boot, React and PostgreSQL. The application provides separate Admin and Customer Panels for managing customers, bank accounts and banking transactions.

Administrators can create customers and bank accounts, monitor all transactions, view failed transactions and access reports. Customers can activate their accounts, log in, view their linked bank accounts and perform banking operations such as deposits, withdrawals and fund transfers.

The system focuses on reliable transaction processing using database transactions, pessimistic locking, duplicate transaction prevention, audit logging, concurrency handling and performance testing.

**Project Status:** Work in Progress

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

## Features Implemented

### 1. Admin Panel

- **Admin Dashboard:** Displays statistics including total customers, total accounts, total transactions, successful transactions and failed transactions.
- **Customer Creation:** Admin can create new customers by entering their personal details.
- **Automatic Account Generation:** The system automatically creates the customer's first bank account when a new customer is created.
- **Account Number Generation:** A unique account number is generated automatically during customer creation.
- **Activation Code Generation:** A unique 6-digit activation code is generated for the customer at the same time.
- **Customer Credentials:** The Admin Panel displays the generated account number and activation code so the admin can share them with the customer.
- **Additional Account Creation:** Admin can create additional accounts for existing customers without generating another activation code.
- **Customer Management:** View customer information and associated account details.
- **Account Management:** View account numbers, balances and account status.
- **Transaction Management:** View all banking transactions and their details.
- **Failed Transactions:** View unsuccessful transaction attempts, including their failure reasons and related details.
- **Reports and Analytics:** Access five reports to analyze account activity, transaction trends and customer transaction history.

### 2. Customer Authentication

- **First-Time Account Activation:** Customers activate their accounts using their account number and the activation code provided by the admin.
- **Password Setup:** Customers set their password during the account activation process.
- **Activation Code Expiry:** The activation code is valid for 24 hours and can only be used once.
- **Customer Login:** After activation, customers can log in using their account number and password.
- **Password Security:** Passwords and activation codes are stored as BCrypt hashes.

### 3. Customer Panel

- **Account Overview:** View linked bank accounts, account numbers, available balances and account status.
- **Deposit:** Add money to an active bank account.
- **Withdrawal:** Withdraw money after validating the account status and available balance.
- **Fund Transfer:** Transfer money from one bank account to another using the receiver's account number.
- **Transaction History:** View transaction records for the selected account, including deposits, withdrawals and transfers.

### 4. Reports and Analytics

The Admin Panel provides five reports:

1. **Top 10 Accounts by Transaction Volume:** Displays the top 10 accounts ranked by transaction count, along with customer names and total transaction amounts.
2. **Failed Transactions Grouped by Reason:** Displays failed transaction counts and total failed amounts grouped by failure reason.
3. **Daily Transaction Summary:** Displays daily successful transaction counts and amounts grouped by transaction type.
4. **High Activity Accounts:** Identifies accounts with more than a specified number of transactions. The minimum transaction count can be adjusted using a filter.
5. **Customer Transaction History:** Retrieves transaction records using a Customer ID or Account Number, including transaction type, amount, status, failure reason and timestamp.

### 5. Transaction Reliability and Concurrency Handling

- **Duplicate Transaction Prevention:** Prevents the same transaction ID from being processed more than once.
- **Pessimistic Database Locking:** Uses database-level locking to prevent conflicting simultaneous updates to account balances.
- **Transactional Management:** Uses Spring's @Transactional annotation to maintain consistency during banking operations.
- **Transfer Lock Ordering:** Locks sender and receiver accounts in ascending account ID order during fund transfers.
- **Failed Transaction Tracking:** Records unsuccessful transaction attempts and their failure details.
- **Audit Logging:** Maintains transaction audit information, including timestamps, thread details and execution duration.
- **Error Handling:** Uses Spring's ResponseStatusException to return appropriate HTTP status codes for errors such as missing resources, duplicate transactions, invalid requests and authentication failures.

### 6. Automated Testing

The project uses JUnit 5 and Spring Boot Test for automated testing.

The test suite includes:

- **Deposit Concurrency Test:** Tests simultaneous deposit operations on an account.
- **Withdrawal Concurrency Test:** Tests simultaneous withdrawals and validates account balance consistency.
- **Transfer Concurrency Test:** Tests simultaneous fund transfers between accounts.
- **Duplicate Transaction Test:** Verifies that duplicate transaction IDs are rejected for deposits, withdrawals and transfers.
- **Rollback Test:** Tests transaction rollback behaviour during banking operations.
- **Application Context Test:** Verifies that the Spring Boot application context loads successfully.

### 7. Performance Testing

The project includes a dedicated performance test implemented in BankingPerformanceTest.java to evaluate the system under a workload of 50,000 banking transactions.

**Transaction Workload:**

| Transaction Type | Number of Transactions |
|---|---:|
| Deposits | 20,000 |
| Withdrawals | 15,000 |
| Fund Transfers | 15,000 |
| **Total** | **50,000** |

**Performance Test Configuration:**

- Worker Threads: 20
- Batch Size: 500
- Test Accounts: 100
- Transaction Amount: ₹10.00
- Initial Test Account Balance: ₹1,00,000.00 per account
- Separate performance database configuration: banking_performance_db

**Performance Metrics:**

- Total number of attempted transactions.
- Number of successful transactions.
- Number of failed transactions.
- Total execution time.
- Attempted Transactions Per Second (TPS).
- Successful Transactions Per Second (TPS).
- Failure reasons.

The performance test prints execution results and transaction statistics in the test console.

## Project Architecture

The backend follows a layered architecture:

1. **Configuration Layer:** Contains application and security configuration.
2. **Controller Layer:** Handles incoming REST API requests.
3. **Service Layer:** Contains business logic, authentication and transaction processing.
4. **Repository Layer:** Communicates with PostgreSQL through Spring Data JPA.
5. **Entity Layer:** Represents database tables.
6. **DTO Layer:** Transfers data between API requests and responses.

The frontend is developed using React and communicates with the backend through REST APIs.

## Project Structure

The ZIP contains an older backend source tree at the outer project level and a more complete Spring Boot backend inside the nested bankingSystem/ directory. The nested backend contains the authentication, reports, dashboard and performance-testing implementation.

```text
bankingSystem/
│
├── bankingSystem/                         # Updated Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/banking/system/
│   │   │   │   ├── config/
│   │   │   │   │   └── SecurityConfig.java
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   │
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── application-example.properties
│   │   │
│   │   └── test/
│   │       ├── java/com/banking/system/
│   │       │   ├── BankingPerformanceTest.java
│   │       │   ├── BankingSystemApplicationTests.java
│   │       │   ├── DepositConcurrencyTest.java
│   │       │   ├── WithdrawalConcurrencyTest.java
│   │       │   ├── TransferConcurrencyTest.java
│   │       │   ├── DuplicateTransactionTest.java
│   │       │   └── RollbackTest.java
│   │       │
│   │       └── resources/
│   │           └── application-Test.properties
│   │
│   └── pom.xml
│
├── frontend/                               # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── Dashboard.jsx
│   │   ├── pages/
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── CustomerLogin.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── Customers.jsx
│   │   │   ├── Accounts.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── FailedTransactions.jsx
│   │   │   └── Reports.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│

```

### Database Setup and Configuration
Follow these steps to set up the database on a local machine.

**1. Install and start PostgreSQL**

Install PostgreSQL 18 and make sure the PostgreSQL service is running. The connection settings used by the application point to localhost on the default PostgreSQL port 5432.

**2. Create the main database**

Open pgAdmin's Query Tool (or psql) and create the database:
CREATE DATABASE banking_db;
If banking_db already exists, you can skip this step.



**3.Configure the backend connection**

In the backend project's src/main/resources/ directory, copy application-example.properties and name the copy application.properties. Update the username and password for your local PostgreSQL installation.

The example configuration uses environment variables so that credentials do not need to be stored in the example file:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/banking_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
  ```

Run the backend from the same terminal session so it can read these variables. Alternatively, enter your local username and password directly in your local application.properties file. Do not put real credentials in application-example.properties or in this README.

The real application.properties file is excluded by .gitignore, so it should remain local and should not be committed to Git.

## Running the Application

### Backend

1. Open the updated backend project located inside the bankingSystem/ directory.
2. Configure the PostgreSQL database connection in src/main/resources/application.properties.
3. Open the backend project in IntelliJ IDEA.
4. Run the BankingSystemApplication.java class.

The backend runs on:

http://localhost:8080

### Frontend

1. Open a terminal inside the frontend/ directory.
2. Install the dependencies:

```bash
npm install
```

3. Start the React development server:

```bash
npm run dev
```

The frontend runs on:

http://localhost:5173



