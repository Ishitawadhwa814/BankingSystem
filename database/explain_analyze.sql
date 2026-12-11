-- 1. TOP 10 ACCOUNTS BY TRANSACTION VOLUME

EXPLAIN (ANALYZE, BUFFERS)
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

EXPLAIN (ANALYZE, BUFFERS)
SELECT
    f.reason,
    COUNT(*) AS failed_transaction_count
FROM public.failed_transactions f
GROUP BY f.reason
ORDER BY failed_transaction_count DESC;


-- 3. CUSTOMER TRANSACTION HISTORY

EXPLAIN (ANALYZE, BUFFERS)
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