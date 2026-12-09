package com.qurancenter.quran_center.dto.request;

import com.qurancenter.quran_center.dto.ScheduleSlotDto;
import com.qurancenter.quran_center.enums.HalqaFocus;
import jakarta.validation.Valid;
import lombok.Data;

import java.util.List;

@Data
public class UpdateHalqaRequest {
    private String name;

    @Valid
    private List<ScheduleSlotDto> schedule;

    private Integer maxStudents;
    private Long sheikhId;
    private HalqaFocus focus;
}
