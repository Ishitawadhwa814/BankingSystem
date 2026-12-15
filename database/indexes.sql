-- Indexes for transaction joins, history lookups and reports

CREATE INDEX IF NOT EXISTS idx_transactions_account_id
    ON public.transactions (account_id);

CREATE INDEX IF NOT EXISTS idx_transactions_receiver_id
    ON public.transactions (receiver_id);

CREATE INDEX IF NOT EXISTS idx_accounts_customer_id
    ON public.accounts (customer_id);

CREATE INDEX IF NOT EXISTS idx_transactions_timestamp
    ON public.transactions ("timestamp" DESC);

CREATE INDEX IF NOT EXISTS idx_failed_transactions_reason
    ON public.failed_transactions (reason);

ANALYZE public.transactions;
ANALYZE public.accounts;
ANALYZE public.failed_transactions;