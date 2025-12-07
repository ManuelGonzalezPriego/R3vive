package com.revive.revive.mapper;


import com.revive.revive.type.Type;
import com.revive.revive.type.TypeDTO;
import org.mapstruct.Mapper;
@Mapper(componentModel = "spring")
public interface MapperType {
    Type toEntity(TypeDTO dto);

}

