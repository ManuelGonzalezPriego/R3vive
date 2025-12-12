package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentRepository;
import com.revive.revive.mapper.MapperOutfit;
import com.revive.revive.service.FileStorageService;
import com.revive.revive.user.User;
import com.revive.revive.user.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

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

    public List<Outfit> getAllOutfits(){
        return outfitRepository.findAll();
    }

    public Outfit getOutfitById(Long id){
        return outfitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Outfit not found"));
    }

    public Outfit getOutfitByName(String name){
        return outfitRepository.findOutfitByName(name)
                .orElseThrow(() -> new RuntimeException("Outfit not found"));
    }

    public Outfit createOutfit(OutfitDto dto, List<MultipartFile> images){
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

        return outfitRepository.save(outfit);
    }


    public Outfit updateOutfit(Long id, OutfitDto dto){
        Outfit outfit = getOutfitById(id);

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

        return outfitRepository.save(outfit);
    }


    public void deleteOutfit(Long id, Authentication auth) {
        Outfit outfit = getOutfitById(id);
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

            outfitRepository.delete(outfit);
        }
    }
}
