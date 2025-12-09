package com.revive.revive.mapper;

import com.revive.revive.post.Post;
import com.revive.revive.post.PostDTO;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface MapperPost {
    Post toEntity(PostDTO dto);
}
