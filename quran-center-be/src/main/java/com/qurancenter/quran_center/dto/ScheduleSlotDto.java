package com.qurancenter.quran_center.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.qurancenter.quran_center.enums.WeekDay;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

/**
 * One "day + start/end time" entry of a halqa schedule. Each day carries its
 * own times, so a halqa can meet Mon 12:00–15:00 and Sat 17:00–18:30.
 * Times travel over JSON as "HH:mm" (e.g. "17:30").
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleSlotDto {

    @NotNull(message = "Day is required")
    private WeekDay day;

    @NotNull(message = "Start time is required")
    @JsonFormat(pattern = "HH:mm")
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    @JsonFormat(pattern = "HH:mm")
    private LocalTime endTime;
}
