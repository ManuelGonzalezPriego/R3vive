package com.revive.revive.garment;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.type.Type;
import com.revive.revive.user.User;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clothes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor

@JsonIdentityInfo(
        generator = ObjectIdGenerators.PropertyGenerator.class,
        property = "id" // Usa el ID del Garment como referencia
)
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

    @ElementCollection
    @CollectionTable(name = "garment_images", joinColumns = @JoinColumn(name = "garment_id"))
    @Column(name = "image_url")
    private List<String> imageUrls = new ArrayList<>();

    @Column(length = 8)
    private String size;

    private boolean available;

    @ManyToMany(cascade = CascadeType.REMOVE)
    @JoinTable(
            name = "garment_type_join",
            joinColumns = @JoinColumn(name = "garment_id"),
            inverseJoinColumns = @JoinColumn(name = "type_id")
    )
    private List<Type> types;


    @Override
    public String toString(){
        return "Garment{name=" + name + "}";
    }
}
