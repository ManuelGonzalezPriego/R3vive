package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "outfit_tags")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class OutfitTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "outfit_id")
    private Outfit outfit;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "garment_id")
    private Garment garment;

    private Double x;
    private Double y;
}