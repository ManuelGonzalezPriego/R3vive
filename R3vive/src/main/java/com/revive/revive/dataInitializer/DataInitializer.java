package com.revive.revive.dataInitializer;

import com.revive.revive.garment.GarmentRepository;
import com.revive.revive.role.Role;
import com.revive.revive.role.RoleRepository;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

@Configuration
public class DataInitializer {

    @Bean
    @Transactional
        // Útil para mantener la sesión abierta si hay relaciones complejas
    CommandLineRunner initData(
            RoleRepository roleRepository,
            UserRepository userRepository,
            GarmentRepository garmentRepository,
            PasswordEncoder passwordEncoder // ¡Para encriptar las contraseñas de los usuarios de prueba!
    ) {
        return args -> {
            // ---------------------------------------------------
            // PASO 1: ROLES (Lo primero siempre, no dependen de nadie)
            // ---------------------------------------------------
            Role roleAdmin = roleRepository.findByRole("ADMIN").orElseGet(() -> {
                Role r = new Role();
                r.setRole("ADMIN");
                return roleRepository.save(r);
            });

            Role roleUser = roleRepository.findByRole("USER").orElseGet(() -> {
                Role r = new Role();
                r.setRole("USER");
                return roleRepository.save(r);
            });

            // ---------------------------------------------------
            // PASO 2: USUARIOS (Dependen de los Roles)
            // ---------------------------------------------------
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@revive.com");
                admin.setPassword(passwordEncoder.encode("1234")); // ¡IMPORTANTE ENCRIPTAR!
                admin.setRole(roleAdmin); // Asignamos el rol creado arriba
                admin.setAvatar("https://i.pravatar.cc/150?u=admin");
                userRepository.save(admin);
            }

            if (userRepository.findByUsername("usuario1").isEmpty()) {
                User user = new User();
                user.setUsername("usuario1");
                user.setEmail("user1@revive.com");
                user.setPassword(passwordEncoder.encode("1234"));
                user.setRole(roleUser);
                user.setAvatar("https://i.pravatar.cc/150?u=user1");
                userRepository.save(user);
            }
        };
    }
}
