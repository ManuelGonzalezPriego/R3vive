package com.R3vive.R3vive.outfit;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "outfits")

public class OutfitModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Lista de ROPA no sé como hacerlo
    @Column(nullable = false)
    private String name;
    // Tipos heredados de manolo

}
