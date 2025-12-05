package com.revive.revive.outfit;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/outfit")
public class OutfitController {

    private final OutfitService outfitService;

    public OutfitController(OutfitService outfitService){
        this.outfitService = outfitService;
    }

    @GetMapping
    public List<Outfit> getOutfits(){
        return outfitService.getAllOutfits();
    }

    @GetMapping("/{id}")
    public Outfit getOutfitById(@PathVariable Long id){
        return outfitService.getOutfitById(id);
    }

    @GetMapping("/name/{name}")
    public Outfit getOutfitByName(@PathVariable String name){
        return outfitService.getOutfitByName(name);
    }

    @PostMapping
    public ResponseEntity<Outfit> createOutfit(@RequestBody OutfitDto dto){
        return ResponseEntity.ok(outfitService.createOutfit(dto));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Outfit> updateOutfit(
            @PathVariable Long id,
            @RequestBody OutfitDto dto
    ){
        return ResponseEntity.ok(outfitService.updateOutfit(id, dto));
    }

    @DeleteMapping("/{id}")
    public void deleteOutfit(@PathVariable Long id){
        outfitService.deleteOutfit(id);
    }
}
