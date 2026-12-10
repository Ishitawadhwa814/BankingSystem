
package com.banking.system.service;

import com.banking.system.dto.AddBeneficiaryDTO;
import com.banking.system.dto.BeneficiaryDTO;
import com.banking.system.entity.Account;
import com.banking.system.entity.Beneficiary;
import com.banking.system.entity.Customer;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.BeneficiaryRepository;
import com.banking.system.repository.CustomerRepository;
import com.banking.system.dto.BeneficiaryTransferDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final AccountService accountService;

    public BeneficiaryService(
            BeneficiaryRepository beneficiaryRepository,
            AccountRepository accountRepository,
            CustomerRepository customerRepository,
            AccountService accountService) {

        this.beneficiaryRepository = beneficiaryRepository;
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
        this.accountService = accountService;
    }


    @Transactional
    public BeneficiaryDTO addBeneficiary(Long customerId, AddBeneficiaryDTO dto) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (dto.getAccountNumber() == null || dto.getAccountNumber().isBlank()) {
            throw new RuntimeException("Account number is required");
        }

        Account account = accountRepository
                .findByAccountNumber(dto.getAccountNumber())
                .orElseThrow(() -> new RuntimeException("Account not found"));

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            throw new RuntimeException("Beneficiary account is not active");
        }

        if (account.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("You cannot add your own account as beneficiary");
        }

        Optional<Beneficiary> existingBeneficiary =
                beneficiaryRepository.findByCustomer_IdAndBeneficiaryAccount_Id(
                        customerId, account.getId()
                );

        if (existingBeneficiary.isPresent()) {

            Beneficiary beneficiary = existingBeneficiary.get();

            if ("ACTIVE".equalsIgnoreCase(beneficiary.getStatus())) {
                throw new RuntimeException("Beneficiary already exists");
            }

            beneficiary.setStatus("ACTIVE");

            Beneficiary reactivated = beneficiaryRepository.save(beneficiary);

            return convertToDTO(reactivated);
        }

        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setCustomer(customer);
        beneficiary.setBeneficiaryAccount(account);
        beneficiary.setStatus("ACTIVE");
        beneficiary.setCreatedAt(LocalDateTime.now());

        Beneficiary saved = beneficiaryRepository.save(beneficiary);

        return convertToDTO(saved);
    }


    public List<BeneficiaryDTO> getBeneficiaries(Long customerId) {

        return beneficiaryRepository.findByCustomer_Id(customerId)
                .stream()
                .filter(b -> "ACTIVE".equalsIgnoreCase(b.getStatus()))
                .map(this::convertToDTO)
                .toList();
    }

    private BeneficiaryDTO convertToDTO(Beneficiary beneficiary) {

        Account account = beneficiary.getBeneficiaryAccount();

        return new BeneficiaryDTO(
                beneficiary.getId(),
                account.getAccountNumber(),
                account.getCustomer().getName(),
                beneficiary.getStatus()
        );
    }

    @Transactional
    public void deleteBeneficiary(Long beneficiaryId, Long customerId) {

        Beneficiary beneficiary = beneficiaryRepository
                .findByIdAndCustomer_Id(beneficiaryId, customerId)
                .orElseThrow(() -> new RuntimeException("Beneficiary not found"));

        beneficiary.setStatus("INACTIVE");

        beneficiaryRepository.save(beneficiary);
    }

    @Transactional
    public void transferToBeneficiary(
            Long customerId,
            BeneficiaryTransferDTO dto) {

        Beneficiary beneficiary = beneficiaryRepository
                .findByIdAndCustomer_Id(
                        dto.getBeneficiaryId(), customerId)
                .orElseThrow(() ->
                        new RuntimeException("Beneficiary not found"));

        if (!"ACTIVE".equalsIgnoreCase(beneficiary.getStatus())) {
            throw new RuntimeException("Beneficiary is inactive");
        }

        Long receiverId = beneficiary.getBeneficiaryAccount().getId();

        Account receiver = accountRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver account not found"));

        if (!"ACTIVE".equalsIgnoreCase(receiver.getStatus())) {
            throw new RuntimeException("Receiver account is inactive");
        }

        Account sender = accountRepository.findById(dto.getSenderId())
                .orElseThrow(() -> new RuntimeException("Sender account not found"));

        if (!sender.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Unauthorized sender account");
        }

        accountService.transfer(
                dto.getTransactionId(),
                dto.getSenderId(),
                receiverId,
                dto.getAmount(),
                dto.getTransactionPin()
        );
    }
}
