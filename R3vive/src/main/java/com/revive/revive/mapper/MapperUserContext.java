package com.revive.revive.mapper;

import com.revive.revive.user.User;
import com.revive.revive.user.UserContextDTO;
import com.revive.revive.user.UserDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MapperUserContext {
    UserContextDTO toDTO(User user);
}
