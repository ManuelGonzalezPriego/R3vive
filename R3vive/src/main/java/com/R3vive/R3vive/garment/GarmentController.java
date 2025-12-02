package com.R3vive.R3vive.garment;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/garment")
public class GarmentController {
    private final GarmentService garmentService;

    public GarmentController(GarmentService garmentService){
        this.garmentService=garmentService;
    }
    @GetMapping("/{id}")
    public GarmentModel getGarmentById(@PathVariable Long id){
        return garmentService.getGarmentById(id);
    }

    @PostMapping
    public ResponseEntity<GarmentModel> crearGarment(@RequestBody GarmentModel garmentModel){
        GarmentModel newGarment = garmentService.createGarment(garmentModel);
        URI location = URI.create("/api/v1/garment" + newGarment.getId());
        return ResponseEntity.created(location).body(newGarment);
    }


}
