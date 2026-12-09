package com.qurancenter.quran_center.entity;

import com.qurancenter.quran_center.enums.WeekDay;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.*;

import java.time.LocalTime;

/**
 * One meeting slot of a halqa: which day it meets on, and the start/end time
 * on that day. Every day carries its own times — Monday 12:00–15:00 and
 * Saturday 17:00–18:30 are two independent slots of the same halqa.
 * Stored in the {@code halqa_schedule} collection table.
 */
@Embeddable
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode
public class HalqaScheduleSlot {

    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", nullable = false, length = 20)
    private WeekDay day;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;
}
