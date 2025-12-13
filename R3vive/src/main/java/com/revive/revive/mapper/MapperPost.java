package com.revive.revive.mapper;

import com.revive.revive.like.LikeRepository;
import com.revive.revive.outfit.Outfit;
import com.revive.revive.post.Post;
import com.revive.revive.post.PostContextDTO;
import com.revive.revive.post.PostDTO;
import org.mapstruct.*;
import org.springframework.beans.factory.annotation.Autowired;

@Mapper(componentModel = "spring")
public abstract class MapperPost {

    @Autowired
    protected LikeRepository likeRepository;

    @Mapping(target = "outfit", source = "outfitId", qualifiedByName = "idToOutfit") // Usamos el helper específico
    @Mapping(target = "likes", ignore = true) // Los likes no se pasan al crear/editar (se calculan o son 0)
    public abstract Post toEntity(PostDTO dto);

    @Mapping(target = "outfitId", source = "outfit.id")
    @Mapping(target = "likes", ignore = true)
    public abstract PostContextDTO toDTO(Post post);


    @AfterMapping
    protected void calculateLikes(Post post, @MappingTarget PostContextDTO dto) {
        // Esto se ejecuta manualmente DESPUÉS de que MapStruct haya copiado los IDs
        if (post.getId() != null) {
            long count = likeRepository.countByPostId(post.getId());
            dto.setLikes(count);
        } else {
            dto.setLikes(0L);
        }
    }

    @Named("idToOutfit")
    protected Outfit mapOutfitFromId(Long id) {
        if (id == null) return null;
        Outfit outfit = new Outfit();
        outfit.setId(id);
        return outfit;
    }
}