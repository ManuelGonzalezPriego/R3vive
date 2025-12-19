package com.revive.revive.user;

import com.revive.revive.mapper.MapperUser;
import com.revive.revive.mapper.MapperUserContext;
import com.revive.revive.role.RoleRepository;
import com.revive.revive.role.RoleService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    private final UserRepository repository;
    private final MapperUser mapperUser;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final MapperUserContext mapperUserContext;

    public UserService(UserRepository repository,
                       MapperUser mapperUser, RoleService roleService,
                       RoleRepository roleRepository,PasswordEncoder passwordEncoder,
                       MapperUserContext mapperUserContext) {
        this.repository = repository;
        this.mapperUser= mapperUser;
        this.roleRepository= roleRepository;
        this.passwordEncoder=passwordEncoder;
        this.mapperUserContext=mapperUserContext;
    }

    public List<UserGetDTO> getAllUsers(){
        return this.repository.findAll().stream()
                .map(mapperUser::toDTO)
                .collect(Collectors.toList());
    }

    public List<UserContextDTO> getAllContext(){
        return this.repository.findAll().stream()
                .map(mapperUserContext::toDTO)
                .toList();
    }

    public UserGetDTO getUserById(Long id){
        return this.mapperUser.toDTO(this.repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found")));
    }

    public UserGetDTO getUserByName(String name){
        return this.mapperUser.toDTO(this.repository.findByUsername(name).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found")));
    }

    public User getUserByMe(String name){
        return this.repository.findByUsername(name).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
    }

    public User getUserByEmail(String email){
        return this.repository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"User not found"));
    }

    public UserGetDTO createUser(UserDTO dto){
        User user=this.mapperUser.toEntity(dto);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(this.roleRepository.findById(dto.getRoleId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Role not found")));
        return this.mapperUser.toDTO(this.repository.save(user));
    }

    public UserGetDTO updateUser(Long id, UserDTO dto) {
        User existingUser = this.repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (existingUser.getRole().getRole().equals("ADMIN")) {
            long adminCount = repository.findAll().stream()
                    .filter(u -> u.getRole().getRole().equals("ADMIN"))
                    .count();

            boolean changingToNotAdmin = !this.roleRepository.findById(dto.getRoleId())
                    .map(r -> r.getRole().equals("ADMIN"))
                    .orElse(false);

            if (adminCount <= 1 && changingToNotAdmin) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "No se puede cambiar el rol del último administrador del sistema.");
            }
        }

        existingUser.setUsername(dto.getUsername());
        existingUser.setEmail(dto.getEmail());
        existingUser.setAvatar(dto.getAvatar());

        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            existingUser.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        existingUser.setRole(this.roleRepository.findById(dto.getRoleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role not found")));

        return this.mapperUser.toDTO(this.repository.save(existingUser));
    }

    public void deleteUser(Long id) {
        User user = this.repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole().getRole().equals("ADMIN")) {
            long adminCount = repository.findAll().stream()
                    .filter(u -> u.getRole().getRole().equals("ADMIN"))
                    .count();

            if (adminCount <= 1) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "No se puede eliminar al único administrador del sistema.");
            }
        }
        this.repository.delete(user);
    }
}
