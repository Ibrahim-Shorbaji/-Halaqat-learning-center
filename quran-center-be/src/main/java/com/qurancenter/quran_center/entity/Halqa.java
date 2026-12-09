package com.qurancenter.quran_center.entity;

import com.qurancenter.quran_center.enums.HalqaFocus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "halqas")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Halqa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "halqa_schedule",
            joinColumns = @JoinColumn(name = "halqa_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"halqa_id", "day_of_week"})
    )
    @Builder.Default
    private List<HalqaScheduleSlot> schedule = new ArrayList<>();

    private Integer maxStudents;

    @ManyToOne
    @JoinColumn(name = "sheikh_id")
    private Sheikh sheikh;

    @OneToMany(mappedBy = "halqa")
    private List<Student> students;

    private boolean active = true;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HalqaFocus focus;
}