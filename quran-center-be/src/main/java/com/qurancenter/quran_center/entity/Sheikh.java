package com.qurancenter.quran_center.entity;

import com.qurancenter.quran_center.enums.Riwayah;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "sheikhs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Sheikh {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    private Riwayah ijazah;

    // The column default backfills existing rows when ddl-auto adds it.
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean onLeave;

    @OneToMany(mappedBy = "sheikh")
    private List<Halqa> halqas;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}