package com.R3vive.R3vive.garment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface GarmentRepository extends JpaRepository<GarmentModel,Long> {
    List<GarmentModel> findAllByName(String name);


}
