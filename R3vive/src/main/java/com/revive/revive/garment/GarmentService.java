package com.revive.revive.garment;

import com.revive.revive.mapper.MapperGarment;
import com.revive.revive.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GarmentService {

    private final GarmentRepository garmentRepository;
    private final MapperGarment mapperGarment;
    private final UserRepository userRepository;

    public GarmentService(GarmentRepository garmentRepository, MapperGarment mapperGarment, UserRepository userRepository) {
        this.garmentRepository = garmentRepository;
        this.mapperGarment = mapperGarment;
        this.userRepository = userRepository;
    }

    public List<Garment> getAllClothes(){
        return garmentRepository.findAll();
    }

    public Garment getGarmentById(Long id){
        return garmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Garment not found"));
    }

    public Garment getGarmentByName(String name){
        return garmentRepository.findByName(name)
                .orElseThrow(() -> new RuntimeException("Garment not found"));
    }

    public Garment createGarment(GarmentDTO dto){
        Garment garment = mapperGarment.toEntity(dto);
        garment.setUser(userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found")));
        return garmentRepository.save(garment);
    }

    public Garment updateGarment(Long id, GarmentDTO dto){
        Garment garment = mapperGarment.toEntity(dto);
        garment.setId(id);
        garment.setUser(userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found")));
        return garmentRepository.save(garment);
    }

    public void deleteGarment(Long id){
        Garment garment = getGarmentById(id);
        garmentRepository.delete(garment);
    }
}
