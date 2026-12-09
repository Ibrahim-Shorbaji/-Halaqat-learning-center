package com.qurancenter.quran_center.controller;

import com.qurancenter.quran_center.dto.request.RecordAttendanceRequest;
import com.qurancenter.quran_center.dto.response.AttendanceResponse;
import com.qurancenter.quran_center.dto.response.HalqaRollResponse;
import com.qurancenter.quran_center.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SHEIKH') and @access.canTeachAll(#request.attendances, authentication)")
    public ResponseEntity<List<AttendanceResponse>> recordAttendance(
            @Valid @RequestBody RecordAttendanceRequest request) {
        return ResponseEntity.ok(attendanceService.recordAttendance(request));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("@access.canViewStudent(#studentId, authentication)")
    public ResponseEntity<List<AttendanceResponse>> getAttendanceByStudent(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(attendanceService.getAttendanceByStudent(studentId));
    }

    @GetMapping("/halqa/{halqaId}")
    @PreAuthorize("@access.canViewHalqa(#halqaId, authentication)")
    public ResponseEntity<HalqaRollResponse> getRollByHalqa(
            @PathVariable Long halqaId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(attendanceService.getRollByHalqa(halqaId, date));
    }
}