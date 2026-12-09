package com.qurancenter.quran_center.service;

import com.qurancenter.quran_center.dto.ScheduleSlotDto;
import com.qurancenter.quran_center.dto.request.CreateHalqaRequest;
import com.qurancenter.quran_center.dto.request.UpdateHalqaRequest;
import com.qurancenter.quran_center.dto.response.HalqaResponse;
import com.qurancenter.quran_center.entity.Halqa;
import com.qurancenter.quran_center.entity.HalqaScheduleSlot;
import com.qurancenter.quran_center.entity.Sheikh;
import com.qurancenter.quran_center.entity.User;
import com.qurancenter.quran_center.enums.Role;
import com.qurancenter.quran_center.enums.WeekDay;
import com.qurancenter.quran_center.exception.BusinessException;
import com.qurancenter.quran_center.exception.ResourceNotFoundException;
import com.qurancenter.quran_center.repository.HalqaRepository;
import com.qurancenter.quran_center.repository.SheikhRepository;
import com.qurancenter.quran_center.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HalqaServiceImpl implements HalqaService {

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    private final HalqaRepository halqaRepository;
    private final SheikhRepository sheikhRepository;
    private final UserRepository userRepository;

    @Override
    public List<HalqaResponse> getHalqasForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        List<Halqa> halqas;
        if (user.getRole() == Role.SHEIKH) {
            Sheikh sheikh = sheikhRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Sheikh not found for user: " + username));
            halqas = halqaRepository.findBySheikhId(sheikh.getId());
        } else {
            halqas = halqaRepository.findAll();
        }

        return halqas.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public HalqaResponse getHalqaById(Long id) {
        Halqa halqa = halqaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Halqa not found with id: " + id));
        return mapToResponse(halqa);
    }

    @Override
    @Transactional
    public HalqaResponse createHalqa(CreateHalqaRequest request) {
        Sheikh sheikh = sheikhRepository.findById(request.getSheikhId())
                .orElseThrow(() -> new ResourceNotFoundException("Sheikh not found with id: " + request.getSheikhId()));

        Halqa halqa = Halqa.builder()
                .name(request.getName())
                .schedule(toSlots(request.getSchedule()))
                .maxStudents(request.getMaxStudents())
                .sheikh(sheikh)
                .active(true)
                .focus(request.getFocus())
                .build();

        halqaRepository.save(halqa);
        return mapToResponse(halqa);
    }

    @Override
    @Transactional
    public HalqaResponse updateHalqa(Long id, UpdateHalqaRequest request) {
        Halqa halqa = halqaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Halqa not found with id: " + id));

        if (request.getName() != null) halqa.setName(request.getName());
        if (request.getSchedule() != null) {
            // Mutate the managed collection in place rather than swapping the reference.
            halqa.getSchedule().clear();
            halqa.getSchedule().addAll(toSlots(request.getSchedule()));
        }
        if (request.getMaxStudents() != null) halqa.setMaxStudents(request.getMaxStudents());
        if (request.getSheikhId() != null) {
            Sheikh sheikh = sheikhRepository.findById(request.getSheikhId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sheikh not found with id: " + request.getSheikhId()));
            halqa.setSheikh(sheikh);
        }
        if (request.getFocus() != null) halqa.setFocus(request.getFocus());

        halqaRepository.save(halqa);
        return mapToResponse(halqa);
    }

    @Override
    @Transactional
    public void deleteHalqa(Long id) {
        Halqa halqa = halqaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Halqa not found with id: " + id));
        halqaRepository.delete(halqa);
    }

    /**
     * Converts incoming slots to entity slots: drops incomplete entries, rejects a
     * bad time range or a day given twice, and sorts them Saturday-first.
     */
    private List<HalqaScheduleSlot> toSlots(List<ScheduleSlotDto> slots) {
        if (slots == null) return new ArrayList<>();

        List<ScheduleSlotDto> complete = slots.stream()
                .filter(s -> s.getDay() != null && s.getStartTime() != null && s.getEndTime() != null)
                .collect(Collectors.toList());

        Set<WeekDay> seen = EnumSet.noneOf(WeekDay.class);
        for (ScheduleSlotDto slot : complete) {
            validateSlot(slot);
            if (!seen.add(slot.getDay())) {
                throw new BusinessException(
                        slot.getDay().getShortLabel() + " is listed twice — a circle meets at most once a day");
            }
        }

        return complete.stream()
                .map(s -> HalqaScheduleSlot.builder()
                        .day(s.getDay())
                        .startTime(s.getStartTime())
                        .endTime(s.getEndTime())
                        .build())
                .sorted(Comparator.comparing(HalqaScheduleSlot::getDay))
                .collect(Collectors.toCollection(ArrayList::new));
    }

    private List<ScheduleSlotDto> toSlotDtos(List<HalqaScheduleSlot> slots) {
        if (slots == null) return List.of();

        return slots.stream()
                .sorted(Comparator.comparing(HalqaScheduleSlot::getDay))
                .map(s -> ScheduleSlotDto.builder()
                        .day(s.getDay())
                        .startTime(s.getStartTime())
                        .endTime(s.getEndTime())
                        .build())
                .collect(Collectors.toList());
    }

    /** Rejects a slot whose end time is not after its start time. */
    private void validateSlot(ScheduleSlotDto slot) {
        if (!slot.getEndTime().isAfter(slot.getStartTime())) {
            throw new BusinessException(
                    slot.getDay().getShortLabel() + ": end time must be after start time");
        }
    }

    /** "Sat 5:00 PM - 6:30 PM, Mon 12:00 PM - 3:00 PM" — null when nothing is scheduled. */
    public static String formatSchedule(List<HalqaScheduleSlot> slots) {
        if (slots == null || slots.isEmpty()) return null;

        return slots.stream()
                .sorted(Comparator.comparing(HalqaScheduleSlot::getDay))
                .map(s -> s.getDay().getShortLabel() + " " + formatSlotTime(s))
                .collect(Collectors.joining(", "));
    }

    /** "5:00 PM - 6:30 PM" — one slot's times, without the day. */
    public static String formatSlotTime(HalqaScheduleSlot slot) {
        return TIME_FORMAT.format(slot.getStartTime()) + " - " + TIME_FORMAT.format(slot.getEndTime());
    }

    private HalqaResponse mapToResponse(Halqa halqa) {
        return HalqaResponse.builder()
                .id(halqa.getId())
                .name(halqa.getName())
                .schedule(toSlotDtos(halqa.getSchedule()))
                .scheduleText(formatSchedule(halqa.getSchedule()))
                .maxStudents(halqa.getMaxStudents())
                .currentStudents(halqa.getStudents() != null ? halqa.getStudents().size() : 0)
                .sheikhId(halqa.getSheikh() != null ? halqa.getSheikh().getId() : null)
                .sheikhName(halqa.getSheikh() != null ? halqa.getSheikh().getUser().getFullName() : null)
                .active(halqa.isActive())
                .createdAt(halqa.getCreatedAt())
                .focus(halqa.getFocus())
                .build();
    }
}