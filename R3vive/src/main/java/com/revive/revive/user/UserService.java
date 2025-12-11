package com.revive.revive.user;

import com.revive.revive.mapper.MapperUser;
import com.revive.revive.role.RoleRepository;
import com.revive.revive.role.RoleService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserService {
    private final UserRepository repository;
    private final MapperUser mapperUser;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repository,
                       MapperUser mapperUser, RoleService roleService,
                       RoleRepository roleRepository,PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.mapperUser= mapperUser;
        this.roleRepository= roleRepository;
        this.passwordEncoder=passwordEncoder;
    }

    public List<User> getAllUsers(){
        return this.repository.findAll();
    }

    public User getUserById(Long id){
        return this.repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
    }

    public User getUserByName(String name){
        return this.repository.findByUsername(name).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
    }

    public User getUserByEmail(String email){
        return this.repository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
    }

    public User createUser(UserDTO dto){
        User user=this.mapperUser.toEntity(dto);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(this.roleRepository.findById(dto.getRoleId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Role not found")));
        return this.repository.save(user);
    }

    public User updateUser(Long id,UserDTO dto){
        User existingUser = this.repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
        User user = this.mapperUser.toEntity(dto);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(this.roleRepository.findById(dto.getRoleId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Role not found")));
        user.setId(id);
        return this.repository.save(user);
    }

    public void deleteUser(Long id){
        User user = this.repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
        this.repository.delete(user);
    }
}
