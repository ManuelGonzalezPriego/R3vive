package com.revive.revive.securitydemo.controller;

import com.revive.revive.mapper.MapperUserContext;
import com.revive.revive.securitydemo.jwt.JwtUtil;
import com.revive.revive.user.UserDTO;
import com.revive.revive.user.UserContextDTO;
import com.revive.revive.user.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("api/v1/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserService userService;
    private final MapperUserContext mapperUserContext;

    public AuthController(AuthenticationManager authenticationManager, JwtUtil jwtUtil, UserService userService, MapperUserContext mapperUserContext) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userService=userService;
        this.mapperUserContext=mapperUserContext;
    }

    @GetMapping("/me")
    public ResponseEntity<UserContextDTO> me(Authentication authentication) {
<<<<<<< HEAD
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(
                this.mapperUserContext.toDTO(userService.getUserByName(authentication.getName()))
        );
=======
        return ResponseEntity.ok(this.mapperUserContext.toDTO(userService.getUserByEmail(authentication.getName())));
>>>>>>> origin/feature/dev
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        // Si no lanza excepción, autenticación correcta
        String token = jwtUtil.generateToken(request.email());
        return ResponseEntity.ok(new LoginResponse(token));
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> login(@RequestBody RegisterRequest dto) {
        Long role=2L;
        this.userService.createUser(new UserDTO(dto.username, dto.email(), dto.password(), dto.avatar(),role));
        return this.login(new LoginRequest(dto.email(), dto.password()));
    }

    public record LoginRequest(String email, String password) {}
    public record RegisterRequest ( String username, String email, String password, String avatar) {}
    public record LoginResponse(String token) {}
}
