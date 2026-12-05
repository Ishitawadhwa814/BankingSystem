package com.banking.system.dto;

public record CustomerActivationRequest(

    String accoutnNumber,
    String activationCode,
    String password){

}
