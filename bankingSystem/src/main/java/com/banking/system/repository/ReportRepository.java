
package com.banking.system.repository;

import com.banking.system.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReportRepository extends JpaRepository<Account, Long> {

    @Query(value = """
        SELECT
            a.account_number,
            c.name AS customer_name,
            COUNT(DISTINCT t.id) AS transaction_count,
            SUM(t.amount) AS total_transaction_amount
        FROM accounts a
        JOIN customers c
            ON a.customer_id = c.id
        JOIN transactions t
            ON a.id = t.account_id
            OR a.id = t.receiver_id
        WHERE t.status = 'SUCCESS'
        GROUP BY a.id, a.account_number, c.name
        ORDER BY transaction_count DESC
        LIMIT 10
        """, nativeQuery = true)
    List<Object[]> getTopAccounts();


    @Query(value = """
    SELECT
        f.reason,
        COUNT(*) AS failed_transaction_count,
        SUM(t.amount) AS total_failed_amount
    FROM failed_transactions f
    LEFT JOIN transactions t
        ON f.transaction_id = t.id
    GROUP BY f.reason
    ORDER BY failed_transaction_count DESC
    """, nativeQuery = true)
    List<Object[]> getFailedTransactionsByReason();


    @Query(value = """
        SELECT
            DATE(timestamp) AS transaction_date,
            type AS transaction_type,
            COUNT(*) AS transaction_count,
            SUM(amount) AS total_amount
        FROM transactions
        WHERE status = 'SUCCESS'
        GROUP BY DATE(timestamp), type
        ORDER BY transaction_date DESC, transaction_type
        """, nativeQuery = true)
    List<Object[]> getDailyTransactionSummary();


    @Query(value = """
        SELECT
            a.account_number,
            c.name AS customer_name,
            COUNT(DISTINCT t.id) AS transaction_count
        FROM accounts a
        JOIN customers c
            ON a.customer_id = c.id
        JOIN transactions t
            ON a.id = t.account_id
            OR a.id = t.receiver_id
        GROUP BY a.id, a.account_number, c.name
        HAVING COUNT(DISTINCT t.id) > :minTransactions
        ORDER BY transaction_count DESC
        """, nativeQuery = true)
    List<Object[]> getHighActivityAccounts(
            @Param("minTransactions") int minTransactions
    );


    @Query(value = """
    SELECT
        c.name AS customer_name,
        a.account_number,
        t.transaction_id,
        t.type,
        t.amount,
        t.status,
        t.failure_reason,
        t.timestamp
    FROM customers c
    JOIN accounts a
        ON c.id = a.customer_id
    JOIN transactions t
        ON a.id = t.account_id
        OR a.id = t.receiver_id
    WHERE CAST(c.id AS TEXT) = :searchValue
       OR a.account_number = :searchValue
    ORDER BY t.timestamp DESC
    """, nativeQuery = true)
    List<Object[]> getCustomerTransactionHistory(
            @Param("searchValue") String searchValue
    );
}

