package com.revive.revive.mapper;
import org.mapstruct.Mapper;
import com.revive.revive.user.User;
import com.revive.revive.user.UserDTO;

@Mapper(componentModel = "spring")
public interface MapperUser {
    public User toDto(UserDTO user);
}
