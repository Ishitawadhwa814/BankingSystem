package com.banking.system.repository;

import com.banking.system.entity.FailedTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FailedTransactionRepository extends JpaRepository<FailedTransaction,Long>, JpaSpecificationExecutor<FailedTransaction> {

    @Query("""
      SELECT DISTINCT f
             FROM FailedTransaction f
             LEFT JOIN f.transaction t
             LEFT JOIN t.account a
             LEFT JOIN t.receiverAccount r
             WHERE f.requestedAccountId IN :accountIds
                OR f.requestedReceiverAccountId IN :accountIds
                OR t.requestedAccountId IN :accountIds
                OR a.id IN :accountIds
                OR r.id IN :accountIds
""")

    List<FailedTransaction> findByAccountIds(@Param("accountIds") List<Long> accountIds);
}
