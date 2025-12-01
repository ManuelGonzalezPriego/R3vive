package com.R3vive.R3vive.garment;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "clothes")
@NoArgsConstructor
@AllArgsConstructor
public class GarmentModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private boolean en_venta;

    private float price;
    //@ManyToOne(fetch = FetchType.LAZY)
    //@JoinColumn(name = "user_id", nullable = true)
    //private User user
//    @OneToMany(fetch = FetchType.LAZY)
//    @JoinColumn(name = "tag",nullable = true)
//    private Type type;
    @Column(nullable = false)
    private String name;


    @Override
    public String toString() {
        return name;
    }


}
