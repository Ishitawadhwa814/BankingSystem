

-- 1. TOP 10 ACCOUNTS BY TRANSACTION VOLUME

SELECT
    a.account_number,
    c.name AS customer_name,
    COUNT(DISTINCT t.id) AS transaction_count,
    COALESCE(SUM(t.amount), 0) AS total_transaction_amount
FROM public.accounts a
         JOIN public.customers c
              ON a.customer_id = c.id
         JOIN public.transactions t
              ON a.id = t.account_id
                  OR a.id = t.receiver_id
WHERE t.status = 'SUCCESS'
GROUP BY a.id, a.account_number, c.name
ORDER BY transaction_count DESC
    LIMIT 10;


-- 2. FAILED TRANSACTIONS GROUPED BY REASON

SELECT
    f.reason,
    COUNT(*) AS failed_transaction_count
FROM public.failed_transactions f
GROUP BY f.reason
ORDER BY failed_transaction_count DESC;


-- 3. DAILY TRANSACTION AMOUNT BY TYPE

SELECT
    DATE(t."timestamp") AS transaction_date,
    t.type AS transaction_type,
    COUNT(*) AS transaction_count,
    SUM(t.amount) AS total_amount
FROM public.transactions t
WHERE t.status = 'SUCCESS'
GROUP BY DATE(t."timestamp"), t.type
ORDER BY transaction_date DESC, transaction_type;


-- 4. ACCOUNTS WITH MORE THAN 5 TRANSACTIONS

SELECT
    a.account_number,
    c.name AS customer_name,
    COUNT(DISTINCT t.id) AS transaction_count
FROM public.accounts a
         JOIN public.customers c
              ON a.customer_id = c.id
         JOIN public.transactions t
              ON a.id = t.account_id
                  OR a.id = t.receiver_id
GROUP BY a.id, a.account_number, c.name
HAVING COUNT(DISTINCT t.id) > 5
ORDER BY transaction_count DESC;


-- 5. CUSTOMER TRANSACTION HISTORY

SELECT
    c.name AS customer_name,
    a.account_number,
    t.transaction_id,
    t.type,
    t.amount,
    t.status,
    t.failure_reason,
    t."timestamp"
FROM public.customers c
         JOIN public.accounts a
              ON c.id = a.customer_id
         JOIN public.transactions t
              ON a.id = t.account_id
                  OR a.id = t.receiver_id
WHERE c.id = 1
   OR a.account_number = 'DEMO-ACC-001'
ORDER BY t."timestamp" DESC;
