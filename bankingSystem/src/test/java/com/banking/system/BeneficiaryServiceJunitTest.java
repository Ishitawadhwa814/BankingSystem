
package com.banking.system.service;

import com.banking.system.dto.AddBeneficiaryDTO;
import com.banking.system.dto.BeneficiaryDTO;
import com.banking.system.entity.Account;
import com.banking.system.entity.Beneficiary;
import com.banking.system.entity.Customer;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.BeneficiaryRepository;
import com.banking.system.repository.CustomerRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BeneficiaryServiceJunitTest {

    @Mock
    private BeneficiaryRepository beneficiaryRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private AccountService accountService;

    @InjectMocks
    private BeneficiaryService beneficiaryService;

    // Tests successful beneficiary addition.
    @Test
    void testAddBeneficiarySuccess() {

        Customer customer = mock(Customer.class);
        Customer beneficiaryOwner = mock(Customer.class);
        Account account = mock(Account.class);

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(accountRepository.findByAccountNumber("ACC1002")).thenReturn(Optional.of(account));
        when(account.getStatus()).thenReturn("ACTIVE");
        when(account.getCustomer()).thenReturn(beneficiaryOwner);
        when(beneficiaryOwner.getId()).thenReturn(2L);
        when(account.getId()).thenReturn(2L);
        when(beneficiaryRepository.findByCustomer_IdAndBeneficiaryAccount_Id(1L, 2L))
                .thenReturn(Optional.empty());
        when(account.getAccountNumber()).thenReturn("ACC1002");
        when(beneficiaryOwner.getName()).thenReturn("Test User");

        when(beneficiaryRepository.save(any(Beneficiary.class)))
                .thenAnswer(invocation -> {
                    Beneficiary beneficiary = invocation.getArgument(0);
                    beneficiary.setId(1L);
                    return beneficiary;
                });

        AddBeneficiaryDTO dto = new AddBeneficiaryDTO();
        dto.setAccountNumber("ACC1002");

        BeneficiaryDTO result = beneficiaryService.addBeneficiary(1L, dto);

        assertEquals("ACC1002", result.getAccountNumber());
        assertEquals("Test User", result.getAccountHolderName());
        assertEquals("ACTIVE", result.getStatus());

        verify(beneficiaryRepository).save(any(Beneficiary.class));
    }

    // Tests prevention of duplicate beneficiaries.
    @Test
    void testAddDuplicateBeneficiary() {

        Customer customer = mock(Customer.class);
        Customer beneficiaryOwner = mock(Customer.class);
        Account account = mock(Account.class);
        Beneficiary beneficiary = new Beneficiary();

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(accountRepository.findByAccountNumber("ACC1002")).thenReturn(Optional.of(account));
        when(account.getStatus()).thenReturn("ACTIVE");
        when(account.getCustomer()).thenReturn(beneficiaryOwner);
        when(beneficiaryOwner.getId()).thenReturn(2L);
        when(account.getId()).thenReturn(2L);
        when(beneficiaryRepository.findByCustomer_IdAndBeneficiaryAccount_Id(1L, 2L))
                .thenReturn(Optional.of(beneficiary));

        beneficiary.setStatus("ACTIVE");

        AddBeneficiaryDTO dto = new AddBeneficiaryDTO();
        dto.setAccountNumber("ACC1002");

        assertThrows(RuntimeException.class,
                () -> beneficiaryService.addBeneficiary(1L, dto));

        verify(beneficiaryRepository, never()).save(any(Beneficiary.class));
    }

    // Tests reactivation of an inactive beneficiary.
    @Test
    void testReactivateBeneficiary() {

        Customer customer = mock(Customer.class);
        Customer beneficiaryOwner = mock(Customer.class);
        Account account = mock(Account.class);
        Beneficiary beneficiary = new Beneficiary();

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(accountRepository.findByAccountNumber("ACC1002")).thenReturn(Optional.of(account));
        when(account.getStatus()).thenReturn("ACTIVE");
        when(account.getCustomer()).thenReturn(beneficiaryOwner);
        when(beneficiaryOwner.getId()).thenReturn(2L);
        when(account.getId()).thenReturn(2L);

        when(beneficiaryRepository.findByCustomer_IdAndBeneficiaryAccount_Id(1L, 2L))
                .thenReturn(Optional.of(beneficiary));

        beneficiary.setBeneficiaryAccount(account);
        beneficiary.setStatus("INACTIVE");

        when(account.getAccountNumber()).thenReturn("ACC1002");
        when(beneficiaryOwner.getName()).thenReturn("Test User");

        when(beneficiaryRepository.save(beneficiary)).thenReturn(beneficiary);

        AddBeneficiaryDTO dto = new AddBeneficiaryDTO();
        dto.setAccountNumber("ACC1002");

        BeneficiaryDTO result = beneficiaryService.addBeneficiary(1L, dto);

        assertEquals("ACTIVE", result.getStatus());
        verify(beneficiaryRepository).save(beneficiary);
    }

    // Tests fetching only active beneficiaries.
    @Test
    void testGetActiveBeneficiaries() {

        Customer customer = mock(Customer.class);
        Account account = mock(Account.class);
        Beneficiary active = new Beneficiary();
        Beneficiary inactive = new Beneficiary();

        when(account.getAccountNumber()).thenReturn("ACC1002");
        when(account.getCustomer()).thenReturn(customer);
        when(customer.getName()).thenReturn("Test User");

        active.setId(1L);
        active.setBeneficiaryAccount(account);
        active.setStatus("ACTIVE");

        inactive.setId(2L);
        inactive.setBeneficiaryAccount(account);
        inactive.setStatus("INACTIVE");

        when(beneficiaryRepository.findByCustomer_Id(1L))
                .thenReturn(List.of(active, inactive));

        List<BeneficiaryDTO> result = beneficiaryService.getBeneficiaries(1L);

        assertEquals(1, result.size());
        assertEquals("ACTIVE", result.get(0).getStatus());
        assertEquals("ACC1002", result.get(0).getAccountNumber());
    }

    // Tests soft deletion of a beneficiary.
    @Test
    void testDeleteBeneficiary() {

        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setStatus("ACTIVE");

        when(beneficiaryRepository.findByIdAndCustomer_Id(1L, 1L))
                .thenReturn(Optional.of(beneficiary));

        when(beneficiaryRepository.save(beneficiary)).thenReturn(beneficiary);

        beneficiaryService.deleteBeneficiary(1L, 1L);

        assertEquals("INACTIVE", beneficiary.getStatus());

        verify(beneficiaryRepository).save(beneficiary);
    }
}
