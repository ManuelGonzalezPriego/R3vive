package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentRepository;
import com.revive.revive.mapper.MapperOutfit;
import com.revive.revive.service.FileStorageService;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OutfitService {

    private final MapperOutfit mapperOutfit;
    private final OutfitRepository outfitRepository;
    private final GarmentRepository garmentRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    public OutfitService(MapperOutfit mapperOutfit, OutfitRepository outfitRepository, GarmentRepository garmentRepository, UserRepository userRepository, FileStorageService fileStorageService) {
        this.mapperOutfit = mapperOutfit;
        this.outfitRepository = outfitRepository;
        this.garmentRepository = garmentRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public List<OutfitContextDTO> getAllOutfits() {
        return outfitRepository.findAll().stream()
                .map(mapperOutfit::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OutfitContextDTO getOutfitById(Long id) {
        return outfitRepository.findById(id)
                .map(mapperOutfit::toDTO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));
    }

    @Transactional(readOnly = true)
    public OutfitContextDTO getOutfitByName(String name) {
        return outfitRepository.findOutfitByName(name)
                .map(mapperOutfit::toDTO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));
    }

    @Transactional
    public OutfitContextDTO createOutfit(OutfitDto dto, List<MultipartFile> images) {
        // 1. Mapeo básico (nombre, etc)
        Outfit outfit = mapperOutfit.toEntity(dto);

        // 2. Asignar Usuario
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        outfit.setUser(user);

        // 3. PROCESAR TAGS (Puntos + Prendas)
        if (dto.getTags() != null) {
            for (TagDTO tagDto : dto.getTags()) {
                Garment garment = garmentRepository.findById(tagDto.getGarmentId())
                        .orElseThrow(() -> new RuntimeException("Garment not found with ID: " + tagDto.getGarmentId()));

                // Crear la relación intermedia
                OutfitTag newTag = new OutfitTag();
                newTag.setGarment(garment);
                newTag.setX(tagDto.getX());
                newTag.setY(tagDto.getY());

                outfit.addTag(newTag);
            }
        }

        List<String> imageUrls = new ArrayList<>();
        if (images != null && !images.isEmpty()) {
            for (MultipartFile file : images) {
                if (!file.isEmpty()) {
                    String url = fileStorageService.store(file);
                    imageUrls.add(url);
                }
            }
        }
        outfit.setImageUrls(imageUrls);

        Outfit savedOutfit = outfitRepository.save(outfit);
        return mapperOutfit.toDTO(savedOutfit);
    }

    @Transactional
    public OutfitContextDTO updateOutfit(Long id, OutfitDto dto) {
        Outfit outfit = outfitRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));

        // 1. Actualizar campos básicos
        outfit.setName(dto.getName());

        // 2. Validar Usuario (opcional si no permites cambiar de dueño)
        if (!outfit.getUser().getId().equals(dto.getUserId())) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            outfit.setUser(user);
        }
        outfit.getTags().clear();

        // Añadimos los nuevos
        if (dto.getTags() != null) {
            for (TagDTO tagDto : dto.getTags()) {
                Garment garment = garmentRepository.findById(tagDto.getGarmentId())
                        .orElseThrow(() -> new RuntimeException("Garment not found ID: " + tagDto.getGarmentId()));

                OutfitTag newTag = new OutfitTag();
                newTag.setGarment(garment);
                newTag.setX(tagDto.getX());
                newTag.setY(tagDto.getY());

                outfit.addTag(newTag);
            }
        }

        Outfit savedOutfit = outfitRepository.save(outfit);
        return mapperOutfit.toDTO(savedOutfit);
    }

    @Transactional
    public void deleteOutfit(Long id, Authentication auth) {
        Outfit outfit = outfitRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));

        if (!outfit.getUser().getUsername().equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para borrar este outfit");
        }

        if (outfit.getGarmentList() != null) {
            List<Garment> garmentsToUnlink = new ArrayList<>(outfit.getGarmentList());

            for (Garment garment : garmentsToUnlink) {
                garment.setOutfit(null); // Aquí rompemos el vínculo: Ropa -> null
                garmentRepository.save(garment); // Guardamos la prenda "liberada"
            }
            // Limpiamos la lista local del outfit para evitar confusión a Hibernate
            outfit.getGarmentList().clear();
        }


        if (outfit.getImageUrls() != null) {
            for (String url : outfit.getImageUrls()) {
                try {
                    fileStorageService.delete(url);
                } catch (Exception e) {
                    // Solo logueamos el error, no paramos el borrado por una foto que no existe
                    System.err.println("No se pudo borrar la imagen: " + url);
                }
            }
        }

        outfitRepository.delete(outfit);
    }
}