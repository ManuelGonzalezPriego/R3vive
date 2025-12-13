package com.revive.revive.post;

import lombok.*;

import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @ToString
public class PostDTO {

    private String title;
    private String description;
    private LocalDate date;
    private Long outfitId;
    private Long likes;

}
