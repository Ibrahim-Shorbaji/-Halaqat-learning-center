package com.qurancenter.quran_center.security;

import com.qurancenter.quran_center.dto.request.RecordAttendanceRequest;
import com.qurancenter.quran_center.entity.Halqa;
import com.qurancenter.quran_center.entity.Sheikh;
import com.qurancenter.quran_center.entity.Student;
import com.qurancenter.quran_center.repository.HalqaRepository;
import com.qurancenter.quran_center.repository.SheikhRepository;
import com.qurancenter.quran_center.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Record-level checks for @PreAuthorize, used as {@code @access.canViewStudent(#id, authentication)}.
 * Role checks alone let a sheikh read every circle and a student read every student,
 * so these tie each request to the records the caller actually owns.
 *
 * A missing record answers true, so the service still returns its normal 404.
 */
@Component("access")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccessGuard {

    private final StudentRepository studentRepository;
    private final HalqaRepository halqaRepository;
    private final SheikhRepository sheikhRepository;

    /** Admin: anyone. Sheikh: students in their circles. Student: themselves. */
    public boolean canViewStudent(Long studentId, Authentication auth) {
        if (studentId == null) return true; // bean validation answers 400
        if (hasRole(auth, "ADMIN")) return true;

        Student student = studentRepository.findById(studentId).orElse(null);
        if (student == null) return true;

        if (hasRole(auth, "STUDENT")) {
            return student.getUser() != null
                    && auth.getName().equals(student.getUser().getUsername());
        }
        if (hasRole(auth, "SHEIKH")) {
            return teaches(student.getHalqa(), auth);
        }
        return false;
    }

    /** Recording for a student: admin, or the sheikh whose circle they are in. */
    public boolean canTeachStudent(Long studentId, Authentication auth) {
        return !hasRole(auth, "STUDENT") && canViewStudent(studentId, auth);
    }

    /** A roll may only mark students the caller teaches. */
    public boolean canTeachAll(List<RecordAttendanceRequest.StudentAttendanceItem> items, Authentication auth) {
        if (items == null) return true; // bean validation answers 400
        return items.stream().allMatch(item -> canTeachStudent(item.getStudentId(), auth));
    }

    /** Admin: any circle. Sheikh: their own. */
    public boolean canViewHalqa(Long halqaId, Authentication auth) {
        if (hasRole(auth, "ADMIN")) return true;
        if (!hasRole(auth, "SHEIKH")) return false;

        Halqa halqa = halqaRepository.findById(halqaId).orElse(null);
        return halqa == null || teaches(halqa, auth);
    }

    /**
     * The circle itself (name, schedule, sheikh) — admin, its sheikh, or a student enrolled in it.
     * Not for the circle's roster: that stays on canViewHalqa, so classmates' details stay private.
     */
    public boolean canViewHalqaDetails(Long halqaId, Authentication auth) {
        if (!hasRole(auth, "STUDENT")) return canViewHalqa(halqaId, auth);

        return studentRepository.findByUserUsername(auth.getName())
                .map(student -> student.getHalqa() != null && student.getHalqa().getId().equals(halqaId))
                .orElse(false);
    }

    /** Admin: any sheikh. Sheikh: only their own record. */
    public boolean isSheikhSelf(Long sheikhId, Authentication auth) {
        if (hasRole(auth, "ADMIN")) return true;
        if (!hasRole(auth, "SHEIKH")) return false;

        Sheikh sheikh = sheikhRepository.findById(sheikhId).orElse(null);
        return sheikh == null || isUser(sheikh, auth);
    }

    private boolean teaches(Halqa halqa, Authentication auth) {
        return halqa != null && halqa.getSheikh() != null && isUser(halqa.getSheikh(), auth);
    }

    private boolean isUser(Sheikh sheikh, Authentication auth) {
        return sheikh.getUser() != null && auth.getName().equals(sheikh.getUser().getUsername());
    }

    private boolean hasRole(Authentication auth, String role) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role));
    }
}
