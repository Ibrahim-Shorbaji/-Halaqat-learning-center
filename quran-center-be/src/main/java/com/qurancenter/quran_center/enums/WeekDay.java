package com.qurancenter.quran_center.enums;

import java.time.DayOfWeek;

/**
 * Days a halqa can meet on. Declared Saturday-first so the natural enum order
 * matches how the week is displayed in the UI.
 */
public enum WeekDay {
    SATURDAY("Sat"),
    SUNDAY("Sun"),
    MONDAY("Mon"),
    TUESDAY("Tue"),
    WEDNESDAY("Wed"),
    THURSDAY("Thu"),
    FRIDAY("Fri");

    private final String shortLabel;

    WeekDay(String shortLabel) {
        this.shortLabel = shortLabel;
    }

    public String getShortLabel() {
        return shortLabel;
    }

    public static WeekDay from(DayOfWeek dayOfWeek) {
        return valueOf(dayOfWeek.name());
    }
}
