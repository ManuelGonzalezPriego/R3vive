package com.revive.revive.mapper;
import org.mapstruct.Mapper;
import com.revive.revive.user.User;
import com.revive.revive.user.UserDTO;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MapperUser {
    User toDto(UserDTO user);
}
