package com.revive.revive.outfit;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.revive.revive.garment.Garment;
import com.revive.revive.user.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.sql.Delete;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "outfits")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor

@JsonIdentityInfo(
        generator = ObjectIdGenerators.PropertyGenerator.class,
        property = "id" // Usa el ID del Outfit como referencia
)
public class Outfit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;


    @OneToMany(mappedBy = "outfit", cascade = {CascadeType.PERSIST, CascadeType.MERGE})
    private List<Garment> garmentList = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "outfit_images", joinColumns = @JoinColumn(name = "outfit_id"))
    @Column(name = "image_url")
    private List<String> imageUrls = new ArrayList<>();

    public void addGarment(Garment garment) {
        garmentList.add(garment);
        garment.setOutfit(this);
    }

    public void removeGarment(Garment garment) {
        garmentList.remove(garment);
        garment.setOutfit(null);
    }

    @OneToMany(mappedBy = "outfit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OutfitTag> tags = new ArrayList<>();

    public void addTag(OutfitTag tag) {
        tags.add(tag);
        tag.setOutfit(this);
    }

    public void removeTag(OutfitTag tag) {
        tags.remove(tag);
        tag.setOutfit(null);
    }

    @Override
    public String toString(){
        return "Outfit{name='" + name + "'}";
    }
}
