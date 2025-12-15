package com.revive.revive.user;

import com.revive.revive.mapper.MapperUserContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/user")
public class UserController {
    private final UserService userService;
    private final MapperUserContext mapperUserContext;

    public UserController(UserService userService,MapperUserContext mapperUserContext) {
        this.userService = userService;
        this.mapperUserContext=mapperUserContext;
    }

    @GetMapping("/context")
    public List<UserContextDTO> getUsersContext() {
        return userService.getAllUsers()
                .stream()
                .map(mapperUserContext::toDTO)
                .toList();
    }

    @GetMapping
    public List<User> getUsers(){
        return this.userService.getAllUsers();
    }

    @GetMapping("id/{id}")
    public User getUserById(@PathVariable Long id){
        return this.userService.getUserById(id);
    }

    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody UserDTO user) {
        User newUser = this.userService.createUser(user);
        return ResponseEntity.ok(newUser);
    }

    @GetMapping("name/{name}")
    public User getUserByName(@PathVariable String name){
        return this.userService.getUserByName(name);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id,@RequestBody UserDTO user) {
        User updatedUser = this.userService.updateUser(id, user);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id){
        this.userService.deleteUser(id);
    }
}
