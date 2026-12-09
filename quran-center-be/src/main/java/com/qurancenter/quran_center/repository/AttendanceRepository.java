package com.qurancenter.quran_center.repository;

import com.qurancenter.quran_center.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudentIdOrderBySessionDateDesc(Long studentId);
    List<Attendance> findBySheikhIdAndSessionDate(Long sheikhId, LocalDate date);
    Optional<Attendance> findByStudentIdAndSessionDate(Long studentId, LocalDate sessionDate);
    List<Attendance> findBySessionDateBetween(LocalDate from, LocalDate to);
    List<Attendance> findBySheikhIdAndSessionDateBetween(Long sheikhId, LocalDate from, LocalDate to);
    List<Attendance> findByStudentHalqaIdAndSessionDate(Long halqaId, LocalDate sessionDate);
    @Query("select a.student.id, " +
            "sum(case when a.status in (PRESENT, LATE) then 1 else 0 end), " +
            "count(a) from Attendance a group by a.student.id")
    List<Object[]> attendanceTallyPerStudent();

}