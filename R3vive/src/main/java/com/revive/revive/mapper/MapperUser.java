package com.revive.revive.mapper;
import com.revive.revive.garment.Garment;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.user.UserGetDTO;
import org.mapstruct.Mapper;
import com.revive.revive.user.User;
import com.revive.revive.user.UserDTO;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MapperUser {
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "id", ignore = true)
    User toEntity(UserDTO dto);

    @Mapping(target = "garments", source = "garments", qualifiedByName = "mapGarmentsToIds")
    @Mapping(target = "outfits", source = "outfits", qualifiedByName = "mapOutfitsToIds")
    UserGetDTO toDTO(User user);

    @Named("mapGarmentsToIds")
    default Long[] mapGarmentsToIds(List<Garment> garments) {
        if (garments == null) return null;
        return garments.stream()
                .map(Garment::getId) // Asumiendo que Garment tiene un método getId()
                .toArray(Long[]::new);
    }

    @Named("mapOutfitsToIds")
    default Long[] mapOutfitsToIds(List<Outfit> outfits) {
        if (outfits == null) return null;
        return outfits.stream()
                .map(Outfit::getId) // Asumiendo que Outfit tiene un método getId()
                .toArray(Long[]::new);
    }
}
