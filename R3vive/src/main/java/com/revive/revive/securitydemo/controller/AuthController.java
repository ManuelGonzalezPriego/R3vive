package com.revive.revive.securitydemo.controller;

import com.revive.revive.securitydemo.jwt.JwtUtil;
import com.revive.revive.user.User;
import com.revive.revive.user.UserDTO;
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

    public AuthController(AuthenticationManager authenticationManager, JwtUtil jwtUtil, UserService userService) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userService=userService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email(),
                        request.password()
                )
        );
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
