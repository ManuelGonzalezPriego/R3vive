package com.revive.revive.garment;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/garment")
public class GarmentController {

    private final GarmentService garmentService;

    public GarmentController(GarmentService garmentService){
        this.garmentService = garmentService;
    }

    @GetMapping
    public List<Garment> getClothes(){
        return garmentService.getAllClothes();
    }

    @GetMapping("/{id}")
    public Garment getGarmentById(@PathVariable Long id){
        return garmentService.getGarmentById(id);
    }

    @GetMapping("/name/{name}")
    public Garment getGarmentByName(@PathVariable String name){
        return garmentService.getGarmentByName(name);
    }

    @PostMapping
    public ResponseEntity<Garment> createGarment(@RequestBody GarmentDTO garment){
        return ResponseEntity.ok(garmentService.createGarment(garment));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Garment> replaceGarment(
            @PathVariable Long id,
            @RequestBody GarmentDTO dto) {
        return ResponseEntity.ok(garmentService.replaceGarment(id, dto));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Garment> patchGarment(
            @PathVariable Long id,
            @RequestBody GarmentDTO dto) {
        return ResponseEntity.ok(garmentService.patchGarment(id, dto));
    }


    @DeleteMapping("/{id}")
    public void deleteGarment(@PathVariable Long id){
        garmentService.deleteGarment(id);
    }
}
