package com.revive.revive.user;

import com.revive.revive.mapper.MapperUserContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/user")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/context")
    public List<UserContextDTO> getUsersContext() {
        return userService.getAllContext();
    }

    @GetMapping
    public List<UserGetDTO> getUsers(){
        return this.userService.getAllUsers();
    }

    @GetMapping("id/{id}")
    public UserGetDTO getUserById(@PathVariable Long id){
        return this.userService.getUserById(id);
    }

    @PostMapping
    public ResponseEntity<UserGetDTO> createUser(@RequestBody UserDTO user) {
        UserGetDTO newUser = this.userService.createUser(user);
        return ResponseEntity.ok(newUser);
    }

    @GetMapping("name/{name}")
    public UserGetDTO getUserByName(@PathVariable String name){
        return this.userService.getUserByName(name);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("@securityUtils.isOwnerOrAdmin(authentication, #id)")
    public ResponseEntity<UserGetDTO> updateUser(@PathVariable Long id,@RequestBody UserDTO user) {
        UserGetDTO updatedUser = this.userService.updateUser(id, user);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id){
        this.userService.deleteUser(id);
    }
}
