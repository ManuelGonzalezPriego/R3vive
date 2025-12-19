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
        // 1. Mapeo inicial
        Outfit outfit = mapperOutfit.toEntity(dto);

        // 2. Asignar Usuario
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        outfit.setUser(user);

        // 3. Procesar Tags y Ropa (Sincronización de ambas listas)
        if (dto.getTags() != null) {
            for (TagDTO tagDto : dto.getTags()) {
                Garment garment = garmentRepository.findById(tagDto.getGarmentId())
                        .orElseThrow(() -> new RuntimeException("Garment not found ID: " + tagDto.getGarmentId()));

                // Creamos el tag con coordenadas
                OutfitTag newTag = new OutfitTag();
                newTag.setGarment(garment);
                newTag.setX(tagDto.getX());
                newTag.setY(tagDto.getY());

                // ✅ USAMOS TUS MÉTODOS DE LA ENTIDAD OUTFIT
                outfit.addTag(newTag);      // Guarda en outfit_tags con outfit_id
                outfit.addGarment(garment); // Actualiza la tabla garments poniendo el outfit_id
            }
        }

        // 4. Procesar imágenes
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

        // 5. Guardar todo
        Outfit savedOutfit = outfitRepository.save(outfit);

        // 6. Preparar DTO de salida
        OutfitContextDTO responseDTO = mapperOutfit.toDTO(savedOutfit);

        // Rellenamos garmentIds para que el front lo reciba sí o sí
        List<Long> ids = savedOutfit.getTags().stream()
                .map(tag -> tag.getGarment().getId())
                .collect(Collectors.toList());
        responseDTO.setGarmentIds(ids);

        return responseDTO;
    }

    @Transactional
    public OutfitContextDTO updateOutfit(Long id, OutfitDto dto) {
        Outfit outfit = outfitRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));

        outfit.setName(dto.getName());

        // Limpiamos relaciones actuales para no duplicar
        outfit.getTags().clear();
        outfit.getGarmentList().forEach(g -> g.setOutfit(null));
        outfit.getGarmentList().clear();

        if (dto.getTags() != null) {
            for (TagDTO tagDto : dto.getTags()) {
                Garment garment = garmentRepository.findById(tagDto.getGarmentId())
                        .orElseThrow(() -> new RuntimeException("Garment not found"));

                OutfitTag newTag = new OutfitTag();
                newTag.setGarment(garment);
                newTag.setX(tagDto.getX());
                newTag.setY(tagDto.getY());

                outfit.addTag(newTag);
                outfit.addGarment(garment);
            }
        }

        Outfit savedOutfit = outfitRepository.save(outfit);
        OutfitContextDTO responseDTO = mapperOutfit.toDTO(savedOutfit);

        List<Long> ids = savedOutfit.getTags().stream()
                .map(tag -> tag.getGarment().getId())
                .collect(Collectors.toList());
        responseDTO.setGarmentIds(ids);

        return responseDTO;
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