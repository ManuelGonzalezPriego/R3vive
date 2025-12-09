package com.revive.revive.mapper;

import com.revive.revive.outfit.Outfit;
import com.revive.revive.outfit.OutfitDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MapperOutfit {
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "garmentList", ignore = true)
    Outfit toEntity(OutfitDto dto);
}
