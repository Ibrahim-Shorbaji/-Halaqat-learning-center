package com.qurancenter.quran_center.dto.request;

import com.qurancenter.quran_center.enums.Riwayah;
import lombok.Data;

@Data
public class UpdateSheikhRequest {
    private String fullName;
    private String phone;
    private String email;
    private Riwayah ijazah;
    private Boolean onLeave;
}
