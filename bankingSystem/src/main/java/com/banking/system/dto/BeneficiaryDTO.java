
package com.banking.system.dto;

public class BeneficiaryDTO {

    private Long id;
    private String accountNumber;
    private String accountHolderName;
    private String status;

    public BeneficiaryDTO() {
    }

    public BeneficiaryDTO(Long id, String accountNumber,
                          String accountHolderName, String status) {
        this.id = id;
        this.accountNumber = accountNumber;
        this.accountHolderName = accountHolderName;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getAccountHolderName() {
        return accountHolderName;
    }

    public String getStatus() {
        return status;
    }
}
