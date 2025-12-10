package com.revive.revive.garment;

import lombok.*;

import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class GarmentDTO {
    private String name;
    private String sizi;
    private List<Long> types;
    private Float price;
    private Long userId;
}
