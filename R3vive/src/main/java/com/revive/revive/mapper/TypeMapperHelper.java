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
        return typeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Type not found: " + id));
    }

    public List<Type> map(List<Long> ids) {
        return ids.stream().map(this::map).toList();
    }
}

