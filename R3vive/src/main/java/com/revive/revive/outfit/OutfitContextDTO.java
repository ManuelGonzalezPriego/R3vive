package com.revive.revive.outfit;

import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class OutfitContextDTO {
    private Long id;
    private String name;
    private Long userId;
    private List<Long> garmentIds;
    private List<TagDTO> tags;
    private List<String> imageUrls = new ArrayList<>();
}