package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import com.revive.revive.user.User;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "outfits")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Outfit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;


    @OneToMany(
            mappedBy = "outfit",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<Garment> garmentList = new ArrayList<>();

    public void addGarment(Garment garment) {
        garmentList.add(garment);
        garment.setOutfit(this);
    }

    public void removeGarment(Garment garment) {
        garmentList.remove(garment);
        garment.setOutfit(null);
    }

    @Override
    public String toString(){
        return "Outfit{name='" + name + "'}";
    }
}
