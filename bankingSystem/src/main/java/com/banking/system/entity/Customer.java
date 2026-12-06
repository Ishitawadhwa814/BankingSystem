package com.banking.system.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="customers")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 10)
    private String contact;

    @Column(name = "password_hash")
    private String passHash;

    @Column(name="pinhash")
    private String pinHash;

    @Column(name="activation_code_hash")
    private String activationCodeHash;

    @Column(name="activation_code_expiry")
    private LocalDateTime activationCodeExpiry;

    @Column(nullable = false)
    private boolean activated = false;

    public Customer() {

    }

    public Customer(String name, String contact) {
        this.name = name;
        this.contact = contact;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public String getPassHash() {
        return passHash;
    }

    public void setPassHash(String passHash) {
        this.passHash = passHash;
    }

    public String getActivationCodeHash() {
        return activationCodeHash;
    }

    public void setActivationCodeHash(String activationCodeHash) {
        this.activationCodeHash = activationCodeHash;
    }

    public LocalDateTime getActivationCodeExpiry() {
        return activationCodeExpiry;
    }

    public void setActivationCodeExpiry(LocalDateTime activationCodeExpiry) {
        this.activationCodeExpiry = activationCodeExpiry;
    }

    public boolean isActivated() {
        return activated;
    }

    public void setActivated(boolean activated) {
        this.activated = activated;
    }

    public String getPinHash() {
        return pinHash;
    }

    public void setPinHash(String pinHash) {
        this.pinHash = pinHash;
    }
}
