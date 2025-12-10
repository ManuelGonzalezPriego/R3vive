package com.R3vive.R3vive.outfit;

import com.R3vive.R3vive.garment.GarmentModel;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/v1/outfit")
public class OutfitController {
    private final OutfitService outfitService;
    public OutfitController(OutfitService outfitService){
        this.outfitService=outfitService;
    }

    @GetMapping("/{id}")
    public OutfitModel getOutFitById(@PathVariable Long id){
        return outfitService.getOutFitById(id);
    }
    @GetMapping("name/{name}")
    public ResponseEntity<OutfitModel> getOutfitByName(@PathVariable String name){
        OutfitModel outfit = outfitService.getOutfitByName(name);
        return ResponseEntity.ok(outfit);
    }
    @PostMapping
    public ResponseEntity<OutfitModel> createOutfit(@RequestBody OutfitModel outfitModel){
        OutfitModel newOutfitModel = outfitService.createOutfit(outfitModel);
        URI location = URI.create("api/v1/outfits" + newOutfitModel.getId());
        return ResponseEntity.created(location).body(newOutfitModel);
    }




}
