package com.banking.system.service;

import com.banking.system.entity.FailedTransaction;
import com.banking.system.entity.Transaction;
import com.banking.system.repository.FailedTransactionRepository;
import com.banking.system.repository.TransactionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.criteria.Predicate;

@Service
public class FailedTransactionService {

    private final FailedTransactionRepository failedTransactionRepository;
    private final TransactionRepository transactionRepository;

    public FailedTransactionService(FailedTransactionRepository failedTransactionRepository, TransactionRepository transactionRepository){
        this.failedTransactionRepository=failedTransactionRepository;
        this.transactionRepository=transactionRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveFailed(FailedTransaction failedTransaction) {

        if (failedTransaction.getTransaction() != null) {
            Transaction saved = transactionRepository.save(failedTransaction.getTransaction());
            failedTransaction.setTransaction(saved);
        }
            failedTransactionRepository.save(failedTransaction);
    }

    public Page<FailedTransaction> getAllFailedTransactions(
            int page, int size, String searchTerm, String errorCodeFilter) {

        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Invalid page or page size");
        }

        String search = searchTerm == null ? "" : searchTerm.trim().toLowerCase();

        String errorCode = errorCodeFilter == null ? "ALL" : errorCodeFilter.trim();

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "time"));

        Specification<FailedTransaction> specification = (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            if (!search.isEmpty()) {

                String pattern = "%" + search + "%";

                Predicate transactionIdMatch = cb.like(cb.lower(root.get("requestTransactionId")), pattern);

                Predicate errorMatch = cb.like(cb.lower(root.get("error")), pattern);

                Predicate reasonMatch = cb.like(cb.lower(root.get("reason")), pattern);

                List<Predicate> searchPredicates = new ArrayList<>();

                searchPredicates.add(transactionIdMatch);
                searchPredicates.add(errorMatch);
                searchPredicates.add(reasonMatch);

                try {
                    Long id = Long.valueOf(search);
                    searchPredicates.add(cb.equal(root.get("id"), id));

                } catch (NumberFormatException ignored) {

                }

                predicates.add(
                        cb.or(searchPredicates.toArray(new Predicate[0]))
                );
            }

            if (!errorCode.equalsIgnoreCase("ALL")) {
                predicates.add(cb.equal(root.get("error"), errorCode));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return failedTransactionRepository.findAll(specification, pageable);
    }

    public List<FailedTransaction> getFailedTransactionsByAccountIds(List<Long> accountIds) {

        if (accountIds == null || accountIds.isEmpty()) {
            return List.of();
        }

        return failedTransactionRepository.findByAccountIds(accountIds);
    }
}