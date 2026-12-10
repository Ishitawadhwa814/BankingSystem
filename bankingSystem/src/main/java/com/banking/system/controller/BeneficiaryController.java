
package com.banking.system.controller;

import com.banking.system.dto.AddBeneficiaryDTO;
import com.banking.system.dto.BeneficiaryDTO;
import com.banking.system.dto.BeneficiaryTransferDTO;
import com.banking.system.service.BeneficiaryService;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beneficiaries")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;

    public BeneficiaryController(BeneficiaryService beneficiaryService) {
        this.beneficiaryService = beneficiaryService;
    }

    @PostMapping
    public ResponseEntity<BeneficiaryDTO> addBeneficiary(
            @RequestBody AddBeneficiaryDTO dto,
            HttpSession session) {

        Long customerId = (Long) session.getAttribute("CUSTOMER_ID");

        if (customerId == null) {
            return ResponseEntity.status(401).build();
        }

        BeneficiaryDTO beneficiary =
                beneficiaryService.addBeneficiary(customerId, dto);

        return ResponseEntity.ok(beneficiary);
    }

    @GetMapping
    public ResponseEntity<List<BeneficiaryDTO>> getBeneficiaries(
            HttpSession session) {

        Long customerId = (Long) session.getAttribute("CUSTOMER_ID");

        if (customerId == null) {
            return ResponseEntity.status(401).build();
        }

        return ResponseEntity.ok(
                beneficiaryService.getBeneficiaries(customerId)
        );
    }

    @DeleteMapping("/{beneficiaryId}")
    public ResponseEntity<String> deleteBeneficiary(
            @PathVariable Long beneficiaryId,
            HttpSession session) {

        Long customerId = (Long) session.getAttribute("CUSTOMER_ID");

        if (customerId == null) {
            return ResponseEntity.status(401).body("Please login first");
        }

        beneficiaryService.deleteBeneficiary(beneficiaryId, customerId);

        return ResponseEntity.ok("Beneficiary deleted successfully");
    }


    @PostMapping("/transfer")
    public ResponseEntity<String> transferToBeneficiary(
            @RequestBody BeneficiaryTransferDTO dto,
            HttpSession session) {

        Long customerId = (Long) session.getAttribute("CUSTOMER_ID");

        if (customerId == null) {
            return ResponseEntity.status(401).body("Please login first");
        }

        beneficiaryService.transferToBeneficiary(customerId, dto);

        return ResponseEntity.ok("Transfer successful");
    }

}
