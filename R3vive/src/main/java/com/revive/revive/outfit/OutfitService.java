package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentRepository;
import com.revive.revive.mapper.MapperOutfit;
import com.revive.revive.service.FileStorageService;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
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
        this.userRepository=userRepository;
        this.fileStorageService=fileStorageService;
    }

    public List<OutfitContextDTO> getAllOutfits(){
        return outfitRepository.findAll().stream()
                .map(mapperOutfit::toDTO)
                .collect(Collectors.toList());
    }

    public OutfitContextDTO getOutfitById(Long id){
        return outfitRepository.findById(id)
                .map(mapperOutfit::toDTO) // 1. Si existe, lo convierte a DTO
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Outfit not found"));
    }

    public OutfitContextDTO getOutfitByName(String name){
        return this.mapperOutfit.toDTO(outfitRepository.findOutfitByName(name)
                .orElseThrow(() -> new RuntimeException("Outfit not found")));
    }

    public OutfitContextDTO createOutfit(OutfitDto dto, List<MultipartFile> images){
        Outfit outfit = mapperOutfit.toEntity(dto);
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        outfit.setUser(user);
        for (Long garmentId : dto.getGarmentIds()) {
            Garment garment = garmentRepository.findById(garmentId)
                    .orElseThrow(() -> new RuntimeException("Garment not found"));
            outfit.addGarment(garment);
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

        Outfit savedOutfit=outfitRepository.save(outfit);
        return mapperOutfit.toDTO(savedOutfit);
    }


    public OutfitContextDTO updateOutfit(Long id, OutfitDto dto){
        Outfit outfit = outfitRepository.findById(id).orElseThrow(() -> new RuntimeException("Garment not found"));

        outfit.setName(dto.getName());
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        outfit.setUser(user);
        outfit.getGarmentList().clear();

        for (Long garmentId : dto.getGarmentIds()) {
            Garment garment = garmentRepository.findById(garmentId)
                    .orElseThrow(() -> new RuntimeException("Garment not found"));
            outfit.addGarment(garment);
        }

        Outfit savedOutfit=outfitRepository.save(outfit);
        return mapperOutfit.toDTO(savedOutfit);
    }

    public void deleteOutfit(Long id, Authentication auth) {
        Outfit outfit = outfitRepository.findById(id).orElseThrow(() -> new RuntimeException("Outfit not found"));

        if (outfit.getUser().getUsername().equals(auth.getName())) {

            List<String> allUrlsToDelete = new ArrayList<>();
            if (outfit.getImageUrls() != null) {
                allUrlsToDelete.addAll(outfit.getImageUrls());
            }

            if (!allUrlsToDelete.isEmpty()) {
                for (String url : allUrlsToDelete) {
                    fileStorageService.delete(url);
                }
            }

            if (outfit.getGarmentList() != null && !outfit.getGarmentList().isEmpty()) {

                List<Garment> garmentsToUnlink = new ArrayList<>(outfit.getGarmentList());

                for (Garment garment : garmentsToUnlink) {
                    garment.setOutfit(null);
                    garmentRepository.save(garment);
                }
            }
            outfitRepository.delete(outfit);
        } else {
            throw new RuntimeException("You do not have permission to delete this outfit");
        }
    }
}
