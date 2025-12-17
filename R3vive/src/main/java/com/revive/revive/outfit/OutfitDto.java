package com.revive.revive.outfit;

import lombok.*;

import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class OutfitDto {
    private String name;
    private List<Long> garmentIds;
    private Long userId;
    private List<TagDTO> tags;
}
