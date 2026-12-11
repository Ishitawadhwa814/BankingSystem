package com.banking.system.service;

import com.banking.system.dto.CustomerCreationDTO;
import com.banking.system.dto.CustomerLoginDTO;
import com.banking.system.entity.Account;
import com.banking.system.entity.Customer;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.CustomerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.banking.system.exception.AuthenticationException;
import com.banking.system.exception.InvalidRequestException;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;



@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    private static final SecureRandom SECURE_RANDOM= new SecureRandom();

    public CustomerService(CustomerRepository customerRepository, AccountRepository accountRepository, PasswordEncoder passwordEncoder){
        this.customerRepository=customerRepository;
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public CustomerCreationDTO createCustomer(String name, String contact){

        if(name==null || name.isBlank()){
            throw new InvalidRequestException("Customer name cannot be empty");
        }
        name = name.trim();

        if(!name.matches("[\\p{L}][\\p{L} . '-]*")){
            throw new InvalidRequestException("Customer name can contain only letters, spaces, hyphens, apostrophes and periods");
        }

        if(contact == null || !contact.matches("\\d{10}")){
            throw new InvalidRequestException("Contact must contain exactly 10 digits");
        }

        Customer customer = new Customer(name,contact);
        Customer savedCustomer = customerRepository.save(customer);

        String accountNumber = generateAccountNumber();

        Account account = new Account(accountNumber, BigDecimal.ZERO,"ACTIVE");
        account.setCustomer(savedCustomer);

        Account saved = accountRepository.save(account);

        String activationCode = generateActivationCode();

         savedCustomer.setActivationCodeHash(passwordEncoder.encode(activationCode));

         savedCustomer.setActivationCodeExpiry(LocalDateTime.now().plusHours(24));
         savedCustomer.setActivated(false);

         customerRepository.save(savedCustomer);

         return new CustomerCreationDTO(savedCustomer.getId(),savedCustomer.getName(),saved.getAccountNumber(),activationCode);
    }

     @Transactional
     public CustomerLoginDTO activateCustomer(String accountNumber, String activationCode){

        if(accountNumber==null || accountNumber.isBlank() || activationCode==null || activationCode.isBlank()){
            throw new InvalidRequestException("Account number and activation code are required");
        }

        Account account = accountRepository.findByAccountNumber(accountNumber.trim()).orElseThrow(()-> new AuthenticationException("Invalid account number or activation code"));

        Customer customer = account.getCustomer();
         if (customer == null || customer.isActivated()){
           throw new InvalidRequestException("Customer is already activated or invalid");

         }
         if(customer.getActivationCodeHash()==null || customer.getActivationCodeExpiry()==null || customer.getActivationCodeExpiry().isBefore(LocalDateTime.now())){

             throw new AuthenticationException("Activation code has expired");
         }
         if(!passwordEncoder.matches(activationCode,customer.getActivationCodeHash())){
             throw new AuthenticationException("Invalid account number or activation code");
         }
         customer.setActivated(true);
         customer.setActivationCodeHash(null);
         customer.setActivationCodeExpiry(null);
         customerRepository.save(customer);

         return getCustomerLoginDetails(customer);
     }

     private CustomerLoginDTO getCustomerLoginDetails(Customer customer){

        List<CustomerLoginDTO.CustomerAccountDTO> accounts = accountRepository.findByCustomer_Id(customer.getId()).stream().map(a-> new CustomerLoginDTO.CustomerAccountDTO(a.getId(),a.getAccountNumber(),a.getBalance(),a.getStatus())).toList();

        boolean pinSet = customer.getPinHash()!=null && !customer.getPinHash().isBlank();

        return new CustomerLoginDTO(customer.getId(),customer.getName(),accounts, pinSet);
     }

    public CustomerLoginDTO getCustomerLoginDetailsById(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new InvalidRequestException("Customer not found"));

        return getCustomerLoginDetails(customer);
    }

    public CustomerLoginDTO loginCustomer(String accountNumber, String password){

        if(accountNumber == null || accountNumber.isBlank() || password == null || password.isBlank()){
            throw new InvalidRequestException("Account number and password are required");
        }

        Account account = accountRepository.findByAccountNumber(accountNumber.trim())
                .orElseThrow(() -> new AuthenticationException("Invalid account number or password"));

        Customer customer = account.getCustomer();

        if(customer == null || !customer.isActivated() || customer.getPassHash() == null
                || !passwordEncoder.matches(password, customer.getPassHash())){
            throw new AuthenticationException("Invalid account number or password");
        }

        if("INACTIVE".equalsIgnoreCase(account.getStatus())){
            throw new AuthenticationException(
                    "Your account has been deactivated by the bank administrator. Please contact the bank."
            );
        }

        return getCustomerLoginDetails(customer);
    }

    @Transactional
    public void setTransactionPin(Long customerId, String transactionPin) {

        if (transactionPin == null || !transactionPin.matches("\\d{6}")) {
            throw new InvalidRequestException("Transaction PIN must contain exactly 6 digits");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new InvalidRequestException("Customer not found"));

        if (!customer.isActivated()) {
            throw new InvalidRequestException("Please activate your account first");
        }

        if (customer.getPassHash() == null || customer.getPassHash().isBlank()) {
            throw new InvalidRequestException("Please create your login password first");
        }

        if (customer.getPinHash() != null && !customer.getPinHash().isBlank()) {
            throw new InvalidRequestException("Transaction PIN is already set");
        }

        customer.setPinHash(passwordEncoder.encode(transactionPin));
        customerRepository.save(customer);
    }

    @Transactional
    public void createInitialPassword(Long customerId, String password) {

        if (password == null || password.isBlank() || password.length() < 8) {
            throw new InvalidRequestException(
                    "Password must contain at least 8 characters"
            );
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new InvalidRequestException(
                        "Customer not found"
                ));

        if (!customer.isActivated()) {
            throw new InvalidRequestException(
                    "Please activate your account first"
            );
        }

        if (customer.getPassHash() != null &&
                !customer.getPassHash().isBlank()) {
            throw new InvalidRequestException(
                    "Password has already been created"
            );
        }

        customer.setPassHash(passwordEncoder.encode(password));
        customerRepository.save(customer);
    }

    private String generateAccountNumber(){

        Long nextNumber = accountRepository.getNextAccountNumberSequence();
                return "ACC" + nextNumber;
    }

    private String generateActivationCode(){
        return String.format("%06d",SECURE_RANDOM.nextInt(1_000_000));
    }

    public Page<Customer> getAllCustomers(
            int page, int size, String search, String searchType) {

        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Invalid page or page size");
        }

        String keyword = search == null ? "" : search.trim();
        String type = searchType == null ? "name" : searchType.trim().toLowerCase();

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")
        );

        Specification<Customer> specification = (root, query, cb) -> {

            if (keyword.isEmpty()) {
                return cb.conjunction();
            }

            switch (type) {
                case "id":
                    return cb.like(root.get("id").as(String.class), "%" + keyword + "%");

                case "name":
                    return cb.like(cb.lower(root.get("name")), "%" + keyword.toLowerCase() + "%");

                case "contact":
                    return cb.like(root.get("contact").as(String.class), "%" + keyword + "%");

                default:
                    return cb.conjunction();
            }
        };

        return customerRepository.findAll(specification, pageable);
    }
}
