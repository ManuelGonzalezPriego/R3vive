package com.revive.revive.post;

import com.revive.revive.outfit.Outfit;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "posts")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Post {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(nullable = false)
    private LocalDate date;

    @OneToOne(cascade = CascadeType.REMOVE)
    @JoinColumn(name = "outfit_id")
    private Outfit outfit;

    private Long likes;

    @Override
    public String toString(){
        return "Post{title='" + title + "'}";
    }
}
