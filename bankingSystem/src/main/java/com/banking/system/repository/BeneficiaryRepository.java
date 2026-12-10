
package com.banking.system.repository;

import com.banking.system.entity.Beneficiary;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {

    List<Beneficiary> findByCustomer_Id(Long customerId);

    Optional<Beneficiary> findByIdAndCustomer_Id(Long id, Long customerId);

    Optional<Beneficiary> findByCustomer_IdAndBeneficiaryAccount_Id(
            Long customerId,
            Long accountId
    );
}
