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

    @PatchMapping("/{id}")
    public ResponseEntity<Garment> updateGarment(@PathVariable Long id, @RequestBody GarmentDTO garmentDTO){
        return ResponseEntity.ok(garmentService.updateGarment(id, garmentDTO));
    }

    @DeleteMapping("/{id}")
    public void deleteGarment(@PathVariable Long id){
        garmentService.deleteGarment(id);
    }
}
