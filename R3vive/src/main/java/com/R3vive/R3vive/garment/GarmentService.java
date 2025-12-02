package com.R3vive.R3vive.garment;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GarmentService {
    private GarmentRepository garmentRepository;

    public GarmentService(GarmentRepository garmentRepository){
        this.garmentRepository = garmentRepository;
    }

    public GarmentModel getGarmentById(Long id) {
        return garmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Garment not found"));
    }

    public List<GarmentModel> getAllGarments() {
        return garmentRepository.findAll();
    }
    public GarmentModel createGarment(GarmentModel garment) {
        return garmentRepository.save(garment);
    }
    public List<GarmentModel> getByName(String name){
        return garmentRepository.findAllByName(name);
    }

}
