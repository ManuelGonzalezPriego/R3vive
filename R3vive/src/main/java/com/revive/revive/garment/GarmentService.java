package com.revive.revive.garment;

import com.revive.revive.mapper.MapperGarment;
import com.revive.revive.type.Type;
import com.revive.revive.type.TypeRepository;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class GarmentService {

    private final GarmentRepository garmentRepository;
    private final MapperGarment mapperGarment;
    private final UserRepository userRepository;
    private final TypeRepository typeRepository;

    public GarmentService(GarmentRepository garmentRepository, MapperGarment mapperGarment, UserRepository userRepository, TypeRepository typeRepository) {
        this.garmentRepository = garmentRepository;
        this.typeRepository= typeRepository;
        this.mapperGarment = mapperGarment;
        this.userRepository = userRepository;
    }

    public List<Garment> getAllClothes(){
        return garmentRepository.findAll();
    }

    public Garment getGarmentById(Long id){
        return garmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Garment not found"));
    }

    public Garment getGarmentByName(String name){
        return garmentRepository.findByName(name)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Garment not found"));
    }

    public Garment createGarment(GarmentDTO dto){
        List<Type> types= new ArrayList<>();
        Type type;
        Garment garment = mapperGarment.toEntity(dto);
        garment.setUser(userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found")));
        for (Long typeId : dto.getTypes()){
            type=typeRepository.findById(typeId).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Type not found"));
            types.add(type);
        }
        garment.setTypes(types);
        return garmentRepository.save(garment);
    }

    public Garment updateGarment(Long id, GarmentDTO dto){
        List<Type> types= new ArrayList<>();
        Type type;
        Garment garment = mapperGarment.toEntity(dto);
        Garment existingGarment = this.garmentRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Garment not found"));
        garment.setId(id);
        garment.setUser(userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found")));
        for (Long typeId : dto.getTypes()){
            type=typeRepository.findById(typeId).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Type not found"));
            types.add(type);
        }
        garment.setTypes(types);
        return garmentRepository.save(garment);
    }

    public void deleteGarment(Long id){
        Garment garment = getGarmentById(id);
        garmentRepository.delete(garment);
    }
}
