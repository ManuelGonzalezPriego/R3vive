package com.revive.revive.garment;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class GarmentDTO {
    private String name;
    private Float price;
    private Long userId;
}
