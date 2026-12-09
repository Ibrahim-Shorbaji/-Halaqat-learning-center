package com.qurancenter.quran_center.service;

import com.qurancenter.quran_center.dto.request.CreateStudentRequest;
import com.qurancenter.quran_center.dto.request.UpdateStudentRequest;
import com.qurancenter.quran_center.dto.response.StudentResponse;
import com.qurancenter.quran_center.entity.Halqa;
import com.qurancenter.quran_center.entity.Sheikh;
import com.qurancenter.quran_center.entity.Student;
import com.qurancenter.quran_center.entity.User;
import com.qurancenter.quran_center.enums.EnrollmentStatus;
import com.qurancenter.quran_center.enums.Role;
import com.qurancenter.quran_center.exception.BusinessException;
import com.qurancenter.quran_center.exception.ResourceNotFoundException;
import com.qurancenter.quran_center.repository.AttendanceRepository;
import com.qurancenter.quran_center.repository.HalqaRepository;
import com.qurancenter.quran_center.repository.StudentRepository;
import com.qurancenter.quran_center.repository.TasmeeReportRepository;
import com.qurancenter.quran_center.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final HalqaRepository halqaRepository;
    private final TasmeeReportRepository tasmeeReportRepository;
    private final AttendanceRepository attendanceRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<StudentResponse> getAllStudents() {
        StudentStats stats = loadStats();
        return studentRepository.findAll()
                .stream()
                .map(student -> mapToResponse(student, stats))
                .collect(Collectors.toList());
    }

    @Override
    public List<StudentResponse> getStudentsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        List<Student> students = user.getRole() == Role.SHEIKH
                ? studentRepository.findByHalqaSheikhUserUsername(username)
                : studentRepository.findAll();

        StudentStats stats = loadStats();
        return students.stream()
                .map(student -> mapToResponse(student, stats))
                .collect(Collectors.toList());
    }

    @Override
    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        return mapToResponse(student);
    }

    @Override
    @Transactional
    public StudentResponse createStudent(CreateStudentRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Username already exists: " + request.getUsername());
        }

        // 1. Create User
        User user = User.builder()
                .fullName(request.getFullName())
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.STUDENT)
                .active(true)
                .build();
        userRepository.save(user);

        // 2. Get Halqa if provided
        Halqa halqa = null;
        if (request.getHalqaId() != null) {
            halqa = halqaRepository.findById(request.getHalqaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Halqa not found with id: " + request.getHalqaId()));
        }

        // 3. Create Student
        Student student = Student.builder()
                .user(user)
                .age(request.getAge())
                .dateOfBirth(request.getDateOfBirth())
                .address(request.getAddress())
                .guardianName(request.getGuardianName())
                .guardianPhone(request.getGuardianPhone())
                .enrollmentStatus(request.getEnrollmentStatus() != null
                        ? request.getEnrollmentStatus()
                        : EnrollmentStatus.ACTIVE)
                .halqa(halqa)
                .juzMemorized(request.getJuzMemorized() != null ? request.getJuzMemorized() : new ArrayList<>())
                .build();
        studentRepository.save(student);

        return mapToResponse(student);
    }

    @Override
    @Transactional
    public StudentResponse updateStudent(Long id, UpdateStudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));

        User user = student.getUser();
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        userRepository.save(user);

        if (request.getAge() != null) student.setAge(request.getAge());
        if (request.getDateOfBirth() != null) student.setDateOfBirth(request.getDateOfBirth());
        if (request.getAddress() != null) student.setAddress(request.getAddress());
        if (request.getGuardianName() != null) student.setGuardianName(request.getGuardianName());
        if (request.getGuardianPhone() != null) student.setGuardianPhone(request.getGuardianPhone());
        if (request.getEnrollmentStatus() != null) student.setEnrollmentStatus(request.getEnrollmentStatus());
        if (request.getHalqaId() != null) {
            Halqa halqa = halqaRepository.findById(request.getHalqaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Halqa not found with id: " + request.getHalqaId()));
            student.setHalqa(halqa);
        }
        if(request.getJuzMemorized() != null) student.setJuzMemorized(request.getJuzMemorized());
        studentRepository.save(student);

        return mapToResponse(student);
    }

    @Override
    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        studentRepository.delete(student);
    }

    @Override
    public List<StudentResponse> getStudentsByHalqa(Long halqaId) {
        StudentStats stats = loadStats();
        return studentRepository.findByHalqaId(halqaId)
                .stream()
                .map(student -> mapToResponse(student, stats))
                .collect(Collectors.toList());
    }

    // ── Helper ─────────────────────────────────────────────────────────────
    private record StudentStats(Map<Long, Double> averageGrades, Map<Long, Double> attendanceRates) {}

    // One grouped query per table, so a list of N students costs two queries, not 2N
    private StudentStats loadStats() {
        Map<Long, Double> averageGrades = new HashMap<>();
        for (Object[] row : tasmeeReportRepository.averageGradePerStudent()) {
            averageGrades.put((Long) row[0], round1(((Number) row[1]).doubleValue()));
        }

        Map<Long, Double> attendanceRates = new HashMap<>();
        for (Object[] row : attendanceRepository.attendanceTallyPerStudent()) {
            long attended = ((Number) row[1]).longValue();
            long total = ((Number) row[2]).longValue();
            if (total > 0) attendanceRates.put((Long) row[0], round1(attended * 100.0 / total));
        }

        return new StudentStats(averageGrades, attendanceRates);
    }

    private static double round1(double value) {
        return Math.round(value * 10) / 10.0;
    }

    private StudentResponse mapToResponse(Student student) {
        return mapToResponse(student, loadStats());
    }

    private StudentResponse mapToResponse(Student student, StudentStats stats) {
        Halqa halqa = student.getHalqa();
        Sheikh sheikh = halqa != null ? halqa.getSheikh() : null;
        return StudentResponse.builder()
                .id(student.getId())
                .userId(student.getUser().getId())
                .fullName(student.getUser().getFullName())
                .username(student.getUser().getUsername())
                .phone(student.getUser().getPhone())
                .age(student.getAge())
                .dateOfBirth(student.getDateOfBirth())
                .address(student.getAddress())
                .guardianName(student.getGuardianName())
                .guardianPhone(student.getGuardianPhone())
                .enrollmentStatus(student.getEnrollmentStatus())
                .halqaId(student.getHalqa() != null ? student.getHalqa().getId() : null)
                .halqaName(student.getHalqa() != null ? student.getHalqa().getName() : null)
                .createdAt(student.getCreatedAt())
                .juzMemorized(student.getJuzMemorized() != null ? student.getJuzMemorized() : new ArrayList<>())
                .averageGrade(stats.averageGrades().get(student.getId()))
                .attendanceRate(stats.attendanceRates().get(student.getId()))
                .sheikhId(sheikh != null ? sheikh.getId() : null)
                .sheikhName(sheikh != null ? sheikh.getUser().getFullName() : null)
                .build();
    }
}