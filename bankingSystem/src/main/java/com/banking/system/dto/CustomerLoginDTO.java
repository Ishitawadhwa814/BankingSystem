package com.banking.system.dto;

import java.math.BigDecimal;
import java.util.List;

public record CustomerLoginDTO(Long customerId, String customerName, List<CustomerAccountDTO> accounts, boolean transactionPinSet){

        public record CustomerAccountDTO(Long accountId, String accountNumber, BigDecimal balance, String status){

    }
}
