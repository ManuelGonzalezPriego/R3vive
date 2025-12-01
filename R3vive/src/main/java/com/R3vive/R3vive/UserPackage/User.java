package com.R3vive.R3vive.UserPackage;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.context.annotation.Role;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name="user_name", unique = true, nullable = false)
    private String userName;

    @Column(nullable = false)
    private String email;

    private String avatar;

    @OneToMany(fetch = FetchType.LAZY)
    @JoinColumn(nullable = false)
    private Role role;
}
