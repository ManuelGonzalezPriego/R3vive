package com.revive.revive.type;

import com.revive.revive.garment.Garment;
import jakarta.persistence.*;
import lombok.*;

@Entity(name = "types" )
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString
public class Type {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;
}
