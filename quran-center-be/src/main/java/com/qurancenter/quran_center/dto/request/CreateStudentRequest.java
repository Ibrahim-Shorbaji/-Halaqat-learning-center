package com.qurancenter.quran_center.dto.request;

import com.qurancenter.quran_center.enums.EnrollmentStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class CreateStudentRequest {

    @NotBlank
    private String fullName;

    @NotBlank
    private String username;

    @NotBlank
    private String password;

    private String phone;
    private Integer age;
    private LocalDate dateOfBirth;
    private String address;
    private String guardianName;
    private String guardianPhone;
    private Long halqaId;
    private EnrollmentStatus enrollmentStatus;
    private List<@Min(1)@Max(30) Integer>juzMemorized;
}