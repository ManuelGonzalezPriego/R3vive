package com.revive.revive.garment;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class GarmentContextDTO {
    private Long id;
    private String name;
    private String size;
    private boolean available=false;
    private List<Long> types;
    private Float price;
    private Long userId;
    private List<String> imageUrls = new ArrayList<>();
}
