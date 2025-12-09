package com.revive.revive.mapper;

import com.revive.revive.like.Like;
import com.revive.revive.like.LikeDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MapperLike {

    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "post.id", target = "postId")
    LikeDTO toDto(Like like);
}
