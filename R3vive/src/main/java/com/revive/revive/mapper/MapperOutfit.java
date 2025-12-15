package com.revive.revive.mapper;

import com.revive.revive.garment.Garment;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.outfit.OutfitContextDTO;
import com.revive.revive.outfit.OutfitDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface MapperOutfit {
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "garmentList", ignore = true)
    Outfit toEntity(OutfitDto dto);

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "garmentIds", source = "garmentList", qualifiedByName = "mapGarmentsToIds")
    OutfitContextDTO toDTO(Outfit outfit);

    @Named("mapGarmentsToIds")
    default List<Long> mapGarmentsToIds(List<Garment> garments) {
        if (garments == null) {
            return Collections.emptyList();
        }
        // Extraemos solo el ID de cada prenda
        return garments.stream()
                .map(Garment::getId)
                .collect(Collectors.toList());
    }
}
