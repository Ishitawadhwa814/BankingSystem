package com.banking.system.dto;

public record CustomerActivationRequest(

    String accountNumber,
    String activationCode
    ){

}
