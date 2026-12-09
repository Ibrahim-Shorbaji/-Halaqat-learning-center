package com.qurancenter.quran_center.dto.response;

import com.qurancenter.quran_center.enums.AttendanceStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class HalqaRollResponse {
    private Long halqaId;
    private LocalDate sessionDate;
    private boolean saved;
    private long present;
    private long late;
    private long absent;
    private long excused;
    private int total;
    private List<Entry> entries;

    @Data
    @Builder
    public static class Entry {
        private Long studentId;
        private AttendanceStatus status;
        private String notes;
    }
}
