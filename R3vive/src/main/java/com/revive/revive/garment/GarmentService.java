package com.revive.revive.garment;

import com.revive.revive.mapper.MapperGarment;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.service.FileStorageService;
import com.revive.revive.type.Type;
import com.revive.revive.type.TypeRepository;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class GarmentService {

    private final GarmentRepository garmentRepository;
    private final MapperGarment mapperGarment;
    private final UserRepository userRepository;
    private final TypeRepository typeRepository;
    private final FileStorageService fileStorageService;

    public GarmentService(GarmentRepository garmentRepository, MapperGarment mapperGarment, UserRepository userRepository, TypeRepository typeRepository, FileStorageService fileStorageService) {
        this.garmentRepository = garmentRepository;
        this.typeRepository= typeRepository;
        this.mapperGarment = mapperGarment;
        this.userRepository = userRepository;
        this.fileStorageService=fileStorageService;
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

    public Garment createGarment(GarmentDTO dto, List<MultipartFile> images) {
        Garment garment = mapperGarment.toEntity(dto);
        garment.setUser(userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "User not found")));
        List<Type> types = new ArrayList<>();
        if (dto.getTypes() != null) {
            for (Long typeId : dto.getTypes()) {
                Type type = typeRepository.findById(typeId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type not found"));
                types.add(type);
            }
        }
        garment.setTypes(types);
        List<String> imageUrls = new ArrayList<>();
        if (images != null && !images.isEmpty()) {
            for (MultipartFile file : images) {
                if (!file.isEmpty()) {
                    String url = fileStorageService.store(file);
                    imageUrls.add(url);
                }
            }
        }

        garment.setImageUrls(imageUrls);
        return garmentRepository.save(garment);
    }



    public Garment replaceGarment(Long id, GarmentDTO dto) {
        Garment updated = mapperGarment.toEntity(dto);
        updated.setId(id);

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
        updated.setUser(user);

        List<Type> types = typeRepository.findAllById(dto.getTypes());
        if (types.size() != dto.getTypes().size())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type not found");
        updated.setTypes(types);

        return garmentRepository.save(updated);
    }



    public Garment patchGarment(Long id, GarmentDTO dto) {
        Garment existing = garmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Garment not found"));

        // MapStruct actualiza solo campos no nulos
        mapperGarment.updatePartial(existing, dto);

        // --- Relaciones manuales que NO debe tocar el mapper ---
        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "User not found"));
            existing.setUser(user);
        }

        if (dto.getTypes() != null) {
            List<Type> types = typeRepository.findAllById(dto.getTypes());
            if (types.size() != dto.getTypes().size())
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type not found");
            existing.setTypes(types);
        }

        return garmentRepository.save(existing);
    }



    public void deleteGarment(Long id){
        Garment garment = getGarmentById(id);
        List<String> imageUrls = garment.getImageUrls();
        for (String url : imageUrls) {
            // Llamar al servicio de almacenamiento para eliminar el archivo
            fileStorageService.delete(url);
        }
        garmentRepository.delete(garment);
    }
}
