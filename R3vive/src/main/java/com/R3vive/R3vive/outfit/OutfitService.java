package com.R3vive.R3vive.outfit;

import com.R3vive.R3vive.garment.GarmentModel;
import org.springframework.stereotype.Service;

@Service
public class OutfitService {
    private final OutfitRepository outfitRepository;
    public OutfitService(OutfitRepository outfitRepository){
        this.outfitRepository=outfitRepository;
    }
    public OutfitModel getOutFitById(Long id){
        return outfitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Outfit not Found"));
    }
    public OutfitModel getOutfitByName(String name){
        return outfitRepository.findByName(name).orElseThrow(() -> new RuntimeException("Outfit not Found"));
    }
    public OutfitModel createOutfit(OutfitModel outfitModel){
        return outfitRepository.save(outfitModel);
    }

}
