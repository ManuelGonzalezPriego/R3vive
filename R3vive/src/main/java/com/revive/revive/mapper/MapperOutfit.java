package com.revive.revive.mapper;

import com.revive.revive.outfit.*; // Importa Outfit, OutfitDto, OutfitContextDTO, OutfitTag, TagDTO
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface MapperOutfit {

    // 1. DTO -> Entity
    // Ignoramos 'tags' aquí porque la lógica de buscar la prenda en DB
    // y crear el OutfitTag se hace mejor en el Service.
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "tags", ignore = true)
    @Mapping(target = "imageUrls", ignore = true)
    Outfit toEntity(OutfitDto dto);

    // 2. Entity -> DTO
    // Mapeamos la lista de 'OutfitTag' (entidad) a 'TagDTO' (json)
    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "tags", source = "tags", qualifiedByName = "mapEntityTagsToDtos")
    OutfitContextDTO toDTO(Outfit outfit);

    // 3. Helper para convertir la lista
    @Named("mapEntityTagsToDtos")
    default List<TagDTO> mapEntityTagsToDtos(List<OutfitTag> outfitTags) {
        if (outfitTags == null) {
            return Collections.emptyList();
        }

        return outfitTags.stream()
                .map(tag -> new TagDTO(
                        tag.getId(),              // ID del tag (opcional, útil para updates)
                        tag.getGarment().getId(), // ID de la prenda
                        tag.getX(),               // Coordenada X
                        tag.getY()                // Coordenada Y
                ))
                .collect(Collectors.toList());
    }
}