package com.banking.system.dto;

public record CustomerCreationDTO(
        Long customerId,String customerName,String accountNumber,String activationCode
){

}