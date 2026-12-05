-- 1. Insert Sample Customer

INSERT INTO customers (name, contact, activated)
SELECT 'Demo Customer', '9876482219', false
    WHERE NOT EXISTS (
    SELECT 1
    FROM customers
    WHERE name = 'Demo Customer'
      AND contact = '9876482219'
);


-- 2. Insert Sample Bank Account

INSERT INTO accounts (account_number, balance, status, customer_id)
SELECT 'DEMO-ACC-001', 0.00, 'ACTIVE', c.id
FROM customers c
WHERE c.id = (
    SELECT id
    FROM customers
    WHERE name = 'Demo Customer'
      AND contact = '9876482219'
    ORDER BY id DESC
    LIMIT 1
    )
  AND NOT EXISTS (
SELECT 1
FROM accounts
WHERE account_number = 'DEMO-ACC-001'
    );


-- 3. Insert Sample Deposit Transaction

INSERT INTO transactions
(amount, status, "timestamp", transaction_id, type, account_id)

SELECT
    500.00,
    'SUCCESS',
    CURRENT_TIMESTAMP,
    'SEED-TXN-001',
    'DEPOSIT',
    a.id
FROM accounts a
WHERE a.account_number = 'DEMO-ACC-001'
  AND NOT EXISTS (
    SELECT 1
    FROM transactions
    WHERE transaction_id = 'SEED-TXN-001'
);


-- 4. Update Account Balance After Deposit

UPDATE accounts a
SET balance = 500.00
WHERE a.account_number = 'DEMO-ACC-001'
  AND a.balance = 0.00
  AND EXISTS (
    SELECT 1
    FROM transactions t
    WHERE t.transaction_id = 'SEED-TXN-001'
      AND t.account_id = a.id
      AND t.status = 'SUCCESS'
      AND t.type = 'DEPOSIT'
);


-- 5. Insert Transaction Audit Record

INSERT INTO transaction_audit
(duration, thread, "timestamp", transaction_id)

SELECT
    10,
    'seed-data',
    CURRENT_TIMESTAMP,
    t.id
FROM transactions t
WHERE t.transaction_id = 'SEED-TXN-001'
  AND NOT EXISTS (
    SELECT 1
    FROM transaction_audit
    WHERE transaction_id = t.id
);


-- 6. Insert Sample Failed Transaction

INSERT INTO failed_transactions
(error, reason, "time", request_transaction_id, requested_account_id)

SELECT
    'DUPLICATE_TRANSACTION_ID',
    'Duplicate transaction ID found',
    CURRENT_TIMESTAMP,
    'SEED-TXN-001',
    a.id
FROM accounts a
WHERE a.account_number = 'DEMO-ACC-001'
  AND NOT EXISTS (
    SELECT 1
    FROM failed_transactions
    WHERE request_transaction_id = 'SEED-TXN-001'
      AND error = 'DUPLICATE_TRANSACTION_ID'
);