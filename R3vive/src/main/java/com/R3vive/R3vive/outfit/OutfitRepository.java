package com.R3vive.R3vive.outfit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OutfitRepository extends JpaRepository<OutfitModel,Long> {
    Optional<OutfitModel> findByName(String name);
}
