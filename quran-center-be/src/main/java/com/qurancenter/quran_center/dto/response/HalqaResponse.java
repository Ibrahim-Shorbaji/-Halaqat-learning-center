package com.qurancenter.quran_center.dto.response;

import com.qurancenter.quran_center.dto.ScheduleSlotDto;
import com.qurancenter.quran_center.enums.HalqaFocus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class HalqaResponse {
    private Long id;
    private String name;

    private List<ScheduleSlotDto> schedule;

    private String scheduleText;

    private Integer maxStudents;
    private Integer currentStudents;
    private Long sheikhId;
    private String sheikhName;
    private boolean active;
    private LocalDateTime createdAt;
    private HalqaFocus focus;
}
