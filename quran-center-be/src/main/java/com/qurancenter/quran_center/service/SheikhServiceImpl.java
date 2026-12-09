package com.qurancenter.quran_center.service;

import com.qurancenter.quran_center.dto.request.CreateSheikhRequest;
import com.qurancenter.quran_center.dto.request.UpdateSheikhRequest;
import com.qurancenter.quran_center.dto.response.SheikhResponse;
import com.qurancenter.quran_center.entity.Halqa;
import com.qurancenter.quran_center.entity.Sheikh;
import com.qurancenter.quran_center.entity.User;
import com.qurancenter.quran_center.enums.Role;
import com.qurancenter.quran_center.exception.BusinessException;
import com.qurancenter.quran_center.exception.ResourceNotFoundException;
import com.qurancenter.quran_center.repository.SheikhRepository;
import com.qurancenter.quran_center.repository.TasmeeReportRepository;
import com.qurancenter.quran_center.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SheikhServiceImpl implements SheikhService {

    private final SheikhRepository sheikhRepository;
    private final UserRepository userRepository;
    private final TasmeeReportRepository tasmeeReportRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<SheikhResponse> getAllSheikhs() {
        Map<Long, Double> averageGrades = loadAverageGrades();
        return sheikhRepository.findAll()
                .stream()
                .map(sheikh -> mapToResponse(sheikh, averageGrades))
                .collect(Collectors.toList());
    }

    @Override
    public SheikhResponse getSheikhById(Long id) {
        Sheikh sheikh = sheikhRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sheikh not found with id: " + id));
        return mapToResponse(sheikh);
    }

    @Override
    @Transactional
    public SheikhResponse createSheikh(CreateSheikhRequest request) {
        // 1. Check username not taken
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Username already exists: " + request.getUsername());
        }

        // 2. Create User
        User user = User.builder()
                .fullName(request.getFullName())
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .email(request.getEmail())
                .role(Role.SHEIKH)
                .active(true)
                .build();
        userRepository.save(user);

        // 3. Create Sheikh
        Sheikh sheikh = Sheikh.builder()
                .user(user)
                .ijazah(request.getIjazah())
                .build();
        sheikhRepository.save(sheikh);

        return mapToResponse(sheikh);
    }

    @Override
    @Transactional
    public SheikhResponse updateSheikh(Long id, UpdateSheikhRequest request) {
        Sheikh sheikh = sheikhRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sheikh not found with id: " + id));

        User user = sheikh.getUser();
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        userRepository.save(user);

        if (request.getIjazah() != null) sheikh.setIjazah(request.getIjazah());
        if (request.getOnLeave() != null) sheikh.setOnLeave(request.getOnLeave());
        sheikhRepository.save(sheikh);

        return mapToResponse(sheikh);
    }

    @Override
    @Transactional
    public void deleteSheikh(Long id) {
        Sheikh sheikh = sheikhRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sheikh not found with id: " + id));
        sheikhRepository.delete(sheikh);
    }

    // One grouped query, so listing N sheikhs costs one query, not N
    private Map<Long, Double> loadAverageGrades() {
        Map<Long, Double> averageGrades = new HashMap<>();
        for (Object[] row : tasmeeReportRepository.averageGradePerSheikh()) {
            double average = ((Number) row[1]).doubleValue();
            averageGrades.put((Long) row[0], Math.round(average * 10) / 10.0);
        }
        return averageGrades;
    }

    private SheikhResponse mapToResponse(Sheikh sheikh) {
        return mapToResponse(sheikh, loadAverageGrades());
    }

    private SheikhResponse mapToResponse(Sheikh sheikh, Map<Long, Double> averageGrades) {
        List<Halqa> halqas = sheikh.getHalqas() != null ? sheikh.getHalqas() : List.of();
        return SheikhResponse.builder()
                .id(sheikh.getId())
                .userId(sheikh.getUser().getId())
                .fullName(sheikh.getUser().getFullName())
                .username(sheikh.getUser().getUsername())
                .phone(sheikh.getUser().getPhone())
                .email(sheikh.getUser().getEmail())
                .halqaCount(halqas.size())
                .createdAt(sheikh.getCreatedAt())
                .ijazah(sheikh.getIjazah())
                .onLeave(sheikh.isOnLeave())
                .halqaNames(halqas.stream().map(Halqa::getName).collect(Collectors.toList()))
                .studentCount(halqas.stream()
                        .mapToInt(h -> h.getStudents() != null ? h.getStudents().size() : 0)
                        .sum())
                .averageGrade(averageGrades.get(sheikh.getId()))
                .build();
    }
}