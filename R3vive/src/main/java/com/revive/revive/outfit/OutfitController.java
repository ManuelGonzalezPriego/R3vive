package com.revive.revive.outfit;

import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/outfit")
public class OutfitController {

    private final OutfitService outfitService;

    public OutfitController(OutfitService outfitService){
        this.outfitService = outfitService;
    }

    @GetMapping
    public List<OutfitContextDTO> getOutfits(){
        return outfitService.getAllOutfits();
    }

    @GetMapping("/{id}")
    public OutfitContextDTO getOutfitById(@PathVariable Long id){
        return outfitService.getOutfitById(id);
    }

    @GetMapping("/name/{name}")
    public OutfitContextDTO getOutfitByName(@PathVariable String name){
        return outfitService.getOutfitByName(name);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<OutfitContextDTO> createOutfit(
            @Parameter(content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE))
            @RequestPart("outfit") OutfitDto dto,
            @RequestPart(value = "images", required = false) List<MultipartFile> images
    ){
        return ResponseEntity.ok(outfitService.createOutfit(dto,images));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<OutfitContextDTO> updateOutfit(
            @PathVariable Long id,
            @RequestBody OutfitDto dto
    ){
        return ResponseEntity.ok(outfitService.updateOutfit(id, dto));
    }

    @DeleteMapping("/{id}")
    public void deleteOutfit(@PathVariable Long id,Authentication auth){
        outfitService.deleteOutfit(id,auth);
    }
}
