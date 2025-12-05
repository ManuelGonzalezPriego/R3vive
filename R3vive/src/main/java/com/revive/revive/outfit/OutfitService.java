package com.revive.revive.outfit;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentRepository;
import com.revive.revive.mapper.MapperOutfit;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OutfitService {

    private final MapperOutfit mapperOutfit;
    private final OutfitRepository outfitRepository;
    private final GarmentRepository garmentRepository;

    public OutfitService(MapperOutfit mapperOutfit, OutfitRepository outfitRepository, GarmentRepository garmentRepository) {
        this.mapperOutfit = mapperOutfit;
        this.outfitRepository = outfitRepository;
        this.garmentRepository = garmentRepository;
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

    public Outfit createOutfit(OutfitDto dto){
        Outfit outfit = mapperOutfit.toEntity(dto);

        for (Long garmentId : dto.getGarmentIds()) {
            Garment garment = garmentRepository.findById(garmentId)
                    .orElseThrow(() -> new RuntimeException("Garment not found"));
            outfit.addGarment(garment);
        }

        return outfitRepository.save(outfit);
    }

    public Outfit updateOutfit(Long id, OutfitDto dto){
        Outfit outfit = getOutfitById(id);

        outfit.setName(dto.getName());
        outfit.getGarmentList().clear();

        for (Long garmentId : dto.getGarmentIds()) {
            Garment garment = garmentRepository.findById(garmentId)
                    .orElseThrow(() -> new RuntimeException("Garment not found"));
            outfit.addGarment(garment);
        }

        return outfitRepository.save(outfit);
    }

    public void deleteOutfit(Long id){
        outfitRepository.delete(getOutfitById(id));
    }

}
