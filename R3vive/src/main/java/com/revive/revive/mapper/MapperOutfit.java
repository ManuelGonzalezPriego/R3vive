package com.revive.revive.mapper;

import com.revive.revive.outfit.Outfit;
import com.revive.revive.outfit.OutfitDto;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface MapperOutfit {
    Outfit toEntity(OutfitDto dto);
}
