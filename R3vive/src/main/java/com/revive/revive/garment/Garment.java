package com.revive.revive.garment;

import com.revive.revive.outfit.Outfit;
import com.revive.revive.user.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "clothes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Garment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private float price;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "outfit_id")
    private Outfit outfit;

    @Override
    public String toString(){
        return "Garment{name=" + name + "}";
    }
}
