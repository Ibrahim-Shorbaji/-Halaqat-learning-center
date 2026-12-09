package com.qurancenter.quran_center.dto.request;

import com.qurancenter.quran_center.enums.EnrollmentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class UpdateStudentRequest {
    private String fullName;
    private String phone;
    private Integer age;
    private LocalDate dateOfBirth;
    private String address;
    private String guardianName;
    private String guardianPhone;
    private Long halqaId;
    private EnrollmentStatus enrollmentStatus;
    private List<@Min(1)@Max(30) Integer> juzMemorized;
}