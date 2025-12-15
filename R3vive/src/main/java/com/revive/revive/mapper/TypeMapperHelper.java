package com.revive.revive.mapper;

import com.revive.revive.type.Type;
import com.revive.revive.type.TypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class TypeMapperHelper {

    private final TypeRepository typeRepository;

    public Type map(Long id) {
        if (id == null) {
            return null; // Evita NullPointer
        }

        return typeRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid type ID: " + id)); // 400 en lugar de 500
    }

    public List<Type> map(List<Long> ids) {

        if (ids == null) {
            return null; // PATCH: no tocar types si vienen null
        }

        if (ids.isEmpty()) {
            return List.of(); // PATCH: borrar types si vienen []
        }

        return ids.stream()
                .map(this::map)
                .toList();
    }
}


