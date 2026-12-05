-- 1. Top 10 Accounts by Transaction Volume
-- Analyze query execution time and buffer usage

EXPLAIN (ANALYZE, BUFFERS)
SELECT
    a.account_number,
    COUNT(DISTINCT t.id) AS transaction_count
FROM public.accounts a
         JOIN public.transactions t
              ON a.id = t.account_id
                  OR a.id = t.receiver_id
WHERE t.status = 'SUCCESS'
GROUP BY a.id, a.account_number
ORDER BY transaction_count DESC
    LIMIT 10;