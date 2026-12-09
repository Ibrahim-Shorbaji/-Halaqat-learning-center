package com.qurancenter.quran_center.dto.request;

import com.qurancenter.quran_center.dto.ScheduleSlotDto;
import com.qurancenter.quran_center.enums.HalqaFocus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CreateHalqaRequest {

    @NotBlank
    private String name;

    @Valid
    private List<ScheduleSlotDto> schedule;

    private Integer maxStudents;

    @NotNull
    private Long sheikhId;

    @NotNull
    private HalqaFocus focus;
}