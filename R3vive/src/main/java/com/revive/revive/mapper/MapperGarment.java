package com.revive.revive.mapper;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentContextDTO;
import com.revive.revive.garment.GarmentDTO;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {TypeMapperHelper.class})
public interface MapperGarment {

    Garment toEntity(GarmentDTO dto);

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "outfitId", ignore = true)
    @Mapping(target = "types", ignore = true)
    GarmentContextDTO toDTO(Garment garment);

    void updatePartial(@MappingTarget Garment entity, GarmentDTO dto);
}


