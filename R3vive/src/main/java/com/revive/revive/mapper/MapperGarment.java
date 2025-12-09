package com.revive.revive.mapper;

import com.revive.revive.garment.Garment;
import com.revive.revive.garment.GarmentDTO;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {TypeMapperHelper.class})
public interface MapperGarment {

    Garment toEntity(GarmentDTO dto);

    void updatePartial(@MappingTarget Garment entity, GarmentDTO dto);
}


