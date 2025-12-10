package com.revive.revive.garment;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GarmentRepository extends JpaRepository<Garment, Long> {
    Optional<Garment> findByName(String name);
}
