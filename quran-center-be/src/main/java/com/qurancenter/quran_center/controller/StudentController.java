package com.qurancenter.quran_center.controller;

import com.qurancenter.quran_center.dto.request.CreateStudentRequest;
import com.qurancenter.quran_center.dto.request.UpdateStudentRequest;
import com.qurancenter.quran_center.dto.response.StudentResponse;
import com.qurancenter.quran_center.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    // A sheikh gets only the students in their own circles.
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SHEIKH')")
    public ResponseEntity<List<StudentResponse>> getAllStudents(Authentication authentication) {
        return ResponseEntity.ok(studentService.getStudentsForUser(authentication.getName()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("@access.canViewStudent(#id, authentication)")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentResponse> createStudent(@Valid @RequestBody CreateStudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.createStudent(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentResponse> updateStudent(@PathVariable Long id,
                                                        @Valid @RequestBody UpdateStudentRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/halqa/{halqaId}")
    @PreAuthorize("@access.canViewHalqa(#halqaId, authentication)")
    public ResponseEntity<List<StudentResponse>> getStudentsByHalqa(@PathVariable Long halqaId) {
        return ResponseEntity.ok(studentService.getStudentsByHalqa(halqaId));
    }
}