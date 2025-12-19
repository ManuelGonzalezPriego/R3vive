package com.revive.revive.garment;

import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/garment")
public class GarmentController {

    private final GarmentService garmentService;

    public GarmentController(GarmentService garmentService){
        this.garmentService = garmentService;
    }

    @GetMapping
    public List<GarmentContextDTO> getClothes(){
        return garmentService.getAllClothes();
    }

    @GetMapping("/{id}")
    public GarmentContextDTO getGarmentById(@PathVariable Long id){
        return garmentService.getGarmentById(id);
    }

    @GetMapping("/name/{name}")
    public GarmentContextDTO getGarmentByName(@PathVariable String name){
        return garmentService.getGarmentByName(name);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<GarmentContextDTO> createGarment(
            @Parameter(content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE))
            @RequestPart("garment") GarmentDTO garmentDTO,
            @RequestPart(value = "images", required = false) List<MultipartFile> images){
        return ResponseEntity.ok(garmentService.createGarment(garmentDTO, images));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GarmentContextDTO> replaceGarment(
            @PathVariable Long id,
            @RequestBody GarmentDTO dto) {
        return ResponseEntity.ok(garmentService.replaceGarment(id, dto));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<GarmentContextDTO> patchGarment(
            @PathVariable Long id,
            @RequestBody GarmentDTO dto) {
        return ResponseEntity.ok(garmentService.patchGarment(id, dto));
    }


    @DeleteMapping("/{id}")
    public void deleteGarment(@PathVariable Long id){
        garmentService.deleteGarment(id);
    }
}
