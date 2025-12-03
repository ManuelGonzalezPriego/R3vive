package com.revive.revive.user;

import com.revive.revive.mapper.MapperUser;
import com.revive.revive.role.Role;
import com.revive.revive.role.RoleService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    private final UserRepository repository;
    private final MapperUser mapperUser;
    private final RoleService roleService;

    public UserService(UserRepository repository,MapperUser mapperUser, RoleService roleService) {
        this.repository = repository;
        this.mapperUser= mapperUser;
        this.roleService= roleService;
    }

    public List<User> getAllUsers(){
        return this.repository.findAll();
    }

    public Optional<User> getUserById(Long id){
        return this.repository.findById(id);
    }

    public Optional<User> getUserByName(String name){
        return this.repository.findByUsername(name);
    }

    public User createUser(UserDTO dto){
        Role role=this.roleService.getRollById(dto.getRoleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role dont found"));
        User user=this.mapperUser.toDto(dto);
        user.setRole(role);
        System.out.println(user.toString());
        return this.repository.save(user);
    }

    public User updateUser(Long id,UserDTO dto){
        User existingUser = this.repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Role role=this.roleService.getRollById(dto.getRoleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role dont found"));
        User user = this.mapperUser.toDto(dto);
        user.setRole(role);
        user.setId(id);
        return this.repository.save(user);
    }

    public void deleteUser(Long id){
        User user = this.repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        this.repository.delete(user);
    }
}
