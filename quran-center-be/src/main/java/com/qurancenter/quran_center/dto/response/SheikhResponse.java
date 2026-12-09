package com.qurancenter.quran_center.dto.response;

import com.qurancenter.quran_center.enums.Riwayah;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class SheikhResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String username;
    private String phone;
    private String email;
    private int halqaCount;
    private LocalDateTime createdAt;
    private Riwayah ijazah;
    private boolean onLeave;
    private List<String> halqaNames;
    private int studentCount;
    private Double averageGrade;    // mean grade of the tasmee this sheikh heard, null when none
}
