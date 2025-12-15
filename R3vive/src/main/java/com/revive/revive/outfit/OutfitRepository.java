package com.revive.revive.outfit;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OutfitRepository extends JpaRepository<Outfit, Long> {
    Optional<Outfit> findOutfitByName(String name);
}
