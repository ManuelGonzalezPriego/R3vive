package com.revive.revive.type;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/type")
public class TypeController {
    private final TypeService typeService;

    public TypeController(TypeService typeService) {
        this.typeService = typeService;
    }

    @GetMapping()
    public List<Type> getAllTypes(){
        return this.typeService.getAllTypes();
    }

    @GetMapping("/{id}")
    public Type getTypeById(@PathVariable Long id){
        return this.typeService.getTypeById(id);
    }

    @PostMapping()
    public Type createType(@RequestBody String type){
        return this.typeService.createType(type);
    }

    @DeleteMapping("/{id}")
    public void deleteType(@PathVariable Long id){
        this.typeService.deleteType(id);
    }


}
