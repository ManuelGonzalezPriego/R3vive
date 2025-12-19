package com.revive.revive.post;

import lombok.*;

import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class PostContextDTO {
    private Long id;
    private String title;
    private String description;
    private LocalDate date;
    private Long outfitId;
    private Long likes;

}
